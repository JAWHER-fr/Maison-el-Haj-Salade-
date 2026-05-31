from flask import Blueprint, request, jsonify
from config import get_db
from datetime import date
import calendar

salary_bp = Blueprint('salary', __name__)


# ══════════════════════════════════════════════════════════════
#  SALAIRE — Calcul complet pour un employé (mois donné)
# ══════════════════════════════════════════════════════════════

@salary_bp.route('/employee/<int:employee_id>', methods=['GET'])
def get_salary(employee_id):
    """
    Retourne pour un employé :
      - Ses infos (nom, daily_rate, total_paid)
      - Jours présents ce mois
      - Détail jour par jour (calendrier)
      - Total avances ce mois
      - Salaire brut, avances déduites, reste à payer
    """
    try:
        month = int(request.args.get('month', date.today().month))
        year  = int(request.args.get('year',  date.today().year))

        conn   = get_db()
        cursor = conn.cursor()

        # ── Infos employé ──────────────────────────────────
        cursor.execute(
            "SELECT id, full_name, role, phone, daily_rate, total_paid FROM employees WHERE id = %s",
            (employee_id,)
        )
        emp = cursor.fetchone()
        if not emp:
            conn.close()
            return jsonify({"error": "Employé non trouvé"}), 404

        # ── Présences du mois ──────────────────────────────
        cursor.execute("""
            SELECT date, status, check_in_time
            FROM attendance
            WHERE employee_id = %s
              AND MONTH(date) = %s
              AND YEAR(date)  = %s
            ORDER BY date
        """, (employee_id, month, year))
        attendance_rows = cursor.fetchall()

        # Convertir en dict {date_str: row}
        att_map = {}
        for a in attendance_rows:
            key = str(a['date'])
            att_map[key] = {
                "status":         a['status'],
                "check_in_time":  str(a['check_in_time']) if a['check_in_time'] else None
            }

        # ── Construire le calendrier complet du mois ───────
        _, days_in_month = calendar.monthrange(year, month)
        calendar_days = []
        jours_present = 0

        for d in range(1, days_in_month + 1):
            day_date = date(year, month, d)
            day_str  = str(day_date)
            weekday  = day_date.strftime('%A')  # Monday, Tuesday...
            is_weekend = day_date.weekday() >= 6  # dimanche uniquement (6)

            if day_str in att_map:
                status = att_map[day_str]['status']
                check_in = att_map[day_str]['check_in_time']
            else:
                status   = 'weekend' if is_weekend else 'absent'
                check_in = None

            if status == 'present':
                jours_present += 1

            calendar_days.append({
                "date":          day_str,
                "day":           d,
                "weekday":       weekday,
                "weekday_fr":    _weekday_fr(day_date.weekday()),
                "is_weekend":    is_weekend,
                "status":        status,
                "check_in_time": check_in,
            })

        # ── Avances du mois ────────────────────────────────
        cursor.execute("""
            SELECT id, amount, note, created_at
            FROM advances
            WHERE employee_id = %s
              AND MONTH(created_at) = %s
              AND YEAR(created_at)  = %s
            ORDER BY created_at DESC
        """, (employee_id, month, year))
        advances = cursor.fetchall()
        for adv in advances:
            adv['created_at'] = str(adv['created_at'])

        total_advances = sum(float(a['amount']) for a in advances)

        # ── Calcul salaire ─────────────────────────────────
        daily_rate   = float(emp['daily_rate'])
        salaire_brut = jours_present * daily_rate
        reste_a_payer = salaire_brut - total_advances

        conn.close()

        return jsonify({
            "employee": {
                "id":         emp['id'],
                "full_name":  emp['full_name'],
                "role":       emp['role'],
                "phone":      emp['phone'],
                "daily_rate": daily_rate,
                "total_paid": float(emp['total_paid']),
            },
            "month": month,
            "year":  year,
            "calendar":       calendar_days,
            "jours_present":  jours_present,
            "jours_absent":   days_in_month - jours_present,
            "salaire_brut":   round(salaire_brut, 2),
            "total_advances": round(total_advances, 2),
            "reste_a_payer":  round(reste_a_payer, 2),
            "advances":       advances,
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════════
#  SALAIRE — Résumé tous les employés (mois donné)
# ══════════════════════════════════════════════════════════════

@salary_bp.route('/all', methods=['GET'])
def get_all_salaries():
    try:
        month = int(request.args.get('month', date.today().month))
        year  = int(request.args.get('year',  date.today().year))

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id, full_name, role, daily_rate, total_paid FROM employees")
        employees = cursor.fetchall()

        result = []
        for emp in employees:
            # Jours présents
            cursor.execute("""
                SELECT COUNT(*) AS cnt
                FROM attendance
                WHERE employee_id = %s
                  AND status = 'present'
                  AND MONTH(date) = %s
                  AND YEAR(date)  = %s
            """, (emp['id'], month, year))
            cnt = cursor.fetchone()['cnt']

            # Avances du mois
            cursor.execute("""
                SELECT COALESCE(SUM(amount), 0) AS total
                FROM advances
                WHERE employee_id = %s
                  AND MONTH(created_at) = %s
                  AND YEAR(created_at)  = %s
            """, (emp['id'], month, year))
            adv_total = float(cursor.fetchone()['total'])

            daily_rate    = float(emp['daily_rate'])
            salaire_brut  = cnt * daily_rate
            reste_a_payer = salaire_brut - adv_total

            result.append({
                "id":             emp['id'],
                "full_name":      emp['full_name'],
                "role":           emp['role'],
                "daily_rate":     daily_rate,
                "jours_present":  cnt,
                "salaire_brut":   round(salaire_brut, 2),
                "total_advances": round(adv_total, 2),
                "reste_a_payer":  round(reste_a_payer, 2),
                "total_paid":     float(emp['total_paid']),
            })

        conn.close()
        return jsonify({"month": month, "year": year, "salaries": result}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════════
#  AVANCES — Ajouter une avance
# ══════════════════════════════════════════════════════════════

@salary_bp.route('/advances', methods=['POST'])
def add_advance():
    try:
        data        = request.get_json()
        employee_id = data.get('employee_id')
        amount      = data.get('amount')
        note        = data.get('note', '')

        if not employee_id or not amount:
            return jsonify({"error": "employee_id et amount obligatoires"}), 400
        if float(amount) <= 0:
            return jsonify({"error": "Le montant doit être positif"}), 400

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM employees WHERE id = %s", (employee_id,))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"error": "Employé non trouvé"}), 404

        cursor.execute(
            "INSERT INTO advances (employee_id, amount, note) VALUES (%s, %s, %s)",
            (employee_id, float(amount), note)
        )
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()

        return jsonify({
            "message": f"Avance de {amount} DT enregistrée ✅",
            "id": new_id
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════════
#  AVANCES — Supprimer une avance
# ══════════════════════════════════════════════════════════════

@salary_bp.route('/advances/<int:advance_id>', methods=['DELETE'])
def delete_advance(advance_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM advances WHERE id = %s", (advance_id,))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"error": "Avance non trouvée"}), 404

        cursor.execute("DELETE FROM advances WHERE id = %s", (advance_id,))
        conn.commit()
        conn.close()

        return jsonify({"message": "Avance supprimée ✅"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════════
#  DAILY RATE — Modifier le tarif journalier d'un employé
# ══════════════════════════════════════════════════════════════

@salary_bp.route('/rate/<int:employee_id>', methods=['PUT'])
def update_daily_rate(employee_id):
    try:
        data       = request.get_json()
        daily_rate = data.get('daily_rate')

        if daily_rate is None or float(daily_rate) < 0:
            return jsonify({"error": "Tarif invalide"}), 400

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM employees WHERE id = %s", (employee_id,))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"error": "Employé non trouvé"}), 404

        cursor.execute(
            "UPDATE employees SET daily_rate = %s WHERE id = %s",
            (float(daily_rate), employee_id)
        )
        conn.commit()
        conn.close()

        return jsonify({"message": f"Tarif mis à jour : {daily_rate} DT/jour ✅"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════════
#  Helper
# ══════════════════════════════════════════════════════════════

def _weekday_fr(weekday_int):
    names = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
    return names[weekday_int]