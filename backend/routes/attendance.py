from flask import Blueprint, request, jsonify
from config import get_db
from face_recognition_service import register_employee_face, identify_employee
from datetime import date
import os

attendance_bp = Blueprint('attendance', __name__)

# ── POST enregistrer le visage d'un employé ───────────────
@attendance_bp.route('/register-face/<int:employee_id>', methods=['POST'])
def register_face(employee_id):
    try:
        data         = request.get_json()
        base64_image = data.get('image')

        if not base64_image:
            return jsonify({"error": "Image obligatoire"}), 400

        # Vérifier si l'employé existe
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, full_name FROM employees WHERE id = %s", (employee_id,))
        employee = cursor.fetchone()
        conn.close()

        if not employee:
            return jsonify({"error": "Employé non trouvé"}), 404

        # Enregistrer le visage
        success, message = register_employee_face(employee_id, base64_image)

        if not success:
            return jsonify({"error": message}), 400

        return jsonify({
            "message":     f"Visage de {employee['full_name']} enregistré ! ✅",
            "employee_id": employee_id
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── POST pointer présence par reconnaissance faciale ──────
@attendance_bp.route('/check-in', methods=['POST'])
def check_in():
    try:
        data         = request.get_json()
        base64_image = data.get('image')

        if not base64_image:
            return jsonify({"error": "Image obligatoire"}), 400

        # Identifier l'employé
        employee, message = identify_employee(base64_image)

        if employee is None:
            return jsonify({
                "success": False,
                "message": message
            }), 401

        # Marquer la présence
        today  = date.today()
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute(
            "SELECT id FROM attendance WHERE employee_id = %s AND date = %s",
            (employee['id'], today)
        )
        existing = cursor.fetchone()

        if existing:
            conn.close()
            return jsonify({
                "success":  True,
                "message":  f"Bonjour {employee['full_name']} ! Présence déjà marquée ✅",
                "employee": employee,
                "date":     str(today)
            }), 200

        cursor.execute(
            "INSERT INTO attendance (employee_id, date, status, check_in_time) VALUES (%s, %s, 'present', CURTIME())",
            (employee['id'], today)
        )
        conn.commit()
        conn.close()

        return jsonify({
            "success":  True,
            "message":  f"Bonjour {employee['full_name']} ! Présence marquée ✅",
            "employee": employee,
            "date":     str(today)
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── GET présences du jour ─────────────────────────────────
@attendance_bp.route('/today', methods=['GET'])
def today_attendance():
    try:
        today  = date.today()
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT e.id, e.full_name, e.role,
                   COALESCE(a.status, 'absent') AS status,
                   a.check_in_time
            FROM employees e
            LEFT JOIN attendance a
                ON e.id = a.employee_id AND a.date = %s
            ORDER BY e.full_name
        """, (today,))
        result = cursor.fetchall()
        conn.close()

        for r in result:
            if r['check_in_time']:
                r['check_in_time'] = str(r['check_in_time'])

        return jsonify({
            "date":       str(today),
            "attendance": result
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── GET rapport mensuel ───────────────────────────────────
@attendance_bp.route('/report', methods=['GET'])
def attendance_report():
    try:
        month = request.args.get('month', date.today().month)
        year  = request.args.get('year',  date.today().year)

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT e.id, e.full_name,
                   COUNT(CASE WHEN a.status = 'present' THEN 1 END) AS jours_present,
                   COUNT(CASE WHEN a.status = 'absent'  THEN 1 END) AS jours_absent
            FROM employees e
            LEFT JOIN attendance a
                ON e.id = a.employee_id
                AND MONTH(a.date) = %s
                AND YEAR(a.date)  = %s
            GROUP BY e.id, e.full_name
        """, (month, year))
        report = cursor.fetchall()
        conn.close()

        return jsonify({
            "month":  int(month),
            "year":   int(year),
            "report": report
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500