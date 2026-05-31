from flask import Blueprint, request, jsonify
from config import get_db
import bcrypt
from datetime import date

employees_bp = Blueprint('employees', __name__)

# ── POST ajouter employé (admin) ──────────────────────────
@employees_bp.route('/', methods=['POST'])
def add_employee():
    try:
        data      = request.get_json()
        full_name = data.get('full_name')
        email     = data.get('email')
        password  = data.get('password')
        phone     = data.get('phone', '')
        role      = data.get('role', 'employee')

        if not full_name or not email or not password:
            return jsonify({"error": "Nom, email et mot de passe sont obligatoires"}), 400

        conn   = get_db()
        cursor = conn.cursor()

        # Vérifier si l'email existe
        cursor.execute("SELECT id FROM employees WHERE email = %s", (email,))
        if cursor.fetchone():
            return jsonify({"error": "Cet email est déjà utilisé"}), 409

        # Hasher le mot de passe
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

        cursor.execute(
            "INSERT INTO employees (full_name, email, password, phone, role) VALUES (%s, %s, %s, %s, %s)",
            (full_name, email, hashed.decode('utf-8'), phone, role)
        )
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()

        return jsonify({
            "message": "Employé ajouté avec succès !",
            "id": new_id
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── GET tous les employés (admin) ─────────────────────────
@employees_bp.route('/', methods=['GET'])
def get_employees():
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, full_name, email, phone, role, profile_photo, created_at FROM employees"
        )
        employees = cursor.fetchall()
        conn.close()
        return jsonify(employees), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── GET employé par ID ────────────────────────────────────
@employees_bp.route('/<int:id>', methods=['GET'])
def get_employee(id):
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, full_name, email, phone, role, profile_photo FROM employees WHERE id = %s",
            (id,)
        )
        employee = cursor.fetchone()
        conn.close()
        if not employee:
            return jsonify({"error": "Employé non trouvé"}), 404
        return jsonify(employee), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── PUT modifier employé ──────────────────────────────────
@employees_bp.route('/<int:id>', methods=['PUT'])
def update_employee(id):
    try:
        data      = request.get_json()
        full_name = data.get('full_name')
        phone     = data.get('phone')
        role      = data.get('role')

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM employees WHERE id = %s", (id,))
        if not cursor.fetchone():
            return jsonify({"error": "Employé non trouvé"}), 404

        cursor.execute(
            "UPDATE employees SET full_name=%s, phone=%s, role=%s WHERE id=%s",
            (full_name, phone, role, id)
        )
        conn.commit()
        conn.close()

        return jsonify({"message": "Employé modifié avec succès !"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── DELETE supprimer employé ──────────────────────────────
@employees_bp.route('/<int:id>', methods=['DELETE'])
def delete_employee(id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM employees WHERE id = %s", (id,))
        if not cursor.fetchone():
            return jsonify({"error": "Employé non trouvé"}), 404

        cursor.execute("DELETE FROM attendance WHERE employee_id = %s", (id,))
        cursor.execute("DELETE FROM employees WHERE id = %s", (id,))
        conn.commit()
        conn.close()

        return jsonify({"message": "Employé supprimé avec succès !"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── POST login employé ────────────────────────────────────
@employees_bp.route('/login', methods=['POST'])
def employee_login():
    try:
        data     = request.get_json()
        email    = data.get('email')
        password = data.get('password')

        if not email or not password:
            return jsonify({"error": "Email et mot de passe obligatoires"}), 400

        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM employees WHERE email = %s", (email,))
        employee = cursor.fetchone()
        conn.close()

        if not employee:
            return jsonify({"error": "Email ou mot de passe incorrect"}), 401

        if not bcrypt.checkpw(password.encode('utf-8'), employee['password'].encode('utf-8')):
            return jsonify({"error": "Email ou mot de passe incorrect"}), 401

        return jsonify({
            "message": "Connexion réussie !",
            "employee": {
                "id":        employee['id'],
                "full_name": employee['full_name'],
                "email":     employee['email'],
                "role":      employee['role']
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ════════════════════════════════════════════════════════════
#                     PRÉSENCES
# ════════════════════════════════════════════════════════════

# ── POST marquer présence manuellement ───────────────────
@employees_bp.route('/<int:employee_id>/attendance', methods=['POST'])
def mark_attendance(employee_id):
    try:
        data   = request.get_json()
        status = data.get('status', 'present')
        today  = date.today()

        conn   = get_db()
        cursor = conn.cursor()

        # Vérifier si l'employé existe
        cursor.execute("SELECT id FROM employees WHERE id = %s", (employee_id,))
        if not cursor.fetchone():
            return jsonify({"error": "Employé non trouvé"}), 404

        # Vérifier si présence déjà marquée aujourd'hui
        cursor.execute(
            "SELECT id FROM attendance WHERE employee_id = %s AND date = %s",
            (employee_id, today)
        )
        existing = cursor.fetchone()

        if existing:
            # Mettre à jour
            cursor.execute(
                "UPDATE attendance SET status=%s WHERE employee_id=%s AND date=%s",
                (status, employee_id, today)
            )
            message = "Présence mise à jour !"
        else:
            # Créer
            cursor.execute(
                "INSERT INTO attendance (employee_id, date, status, check_in_time) VALUES (%s, %s, %s, CURTIME())",
                (employee_id, today, status)
            )
            message = "Présence marquée avec succès !"

        conn.commit()
        conn.close()

        return jsonify({
            "message":     message,
            "employee_id": employee_id,
            "date":        str(today),
            "status":      status
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── GET présences d'un employé ────────────────────────────
@employees_bp.route('/<int:employee_id>/attendance', methods=['GET'])
def get_attendance(employee_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute(
            "SELECT * FROM attendance WHERE employee_id = %s ORDER BY date DESC",
            (employee_id,)
        )
        attendance = cursor.fetchall()
        conn.close()

        # Convertir les dates en string
        for a in attendance:
            a['date'] = str(a['date'])
            if a['check_in_time']:
                a['check_in_time'] = str(a['check_in_time'])

        return jsonify(attendance), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── GET présences du jour (admin) ─────────────────────────
@employees_bp.route('/attendance/today', methods=['GET'])
def get_today_attendance():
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


# ── GET rapport présences par mois (admin) ────────────────
@employees_bp.route('/attendance/report', methods=['GET'])
def get_attendance_report():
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
            "month":  month,
            "year":   year,
            "report": report
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500