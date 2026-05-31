from flask import Blueprint, request, jsonify
from config import get_db
import bcrypt
import random
import string
from datetime import datetime, timedelta
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

auth_bp = Blueprint('auth', __name__)

# ══════════════════════════════════════════════════════════
#  CONFIG EMAIL — modifie avec ton vrai email Gmail
# ══════════════════════════════════════════════════════════
SMTP_EMAIL    = "dridijawherr@gmail.com"
SMTP_PASSWORD = "tocm wldq vgzm xqpy"  
SMTP_HOST     = "smtp.gmail.com"
SMTP_PORT     = 587

def send_email(to_email, subject, html_body):
    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From']    = SMTP_EMAIL
        msg['To']      = to_email
        msg.attach(MIMEText(html_body, 'html'))
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_EMAIL, SMTP_PASSWORD)
            server.sendmail(SMTP_EMAIL, to_email, msg.as_string())
        return True
    except Exception as e:
        print(f"Email error: {e}")
        return False

def generate_code():
    return ''.join(random.choices(string.digits, k=6))


# ══════════════════════════════════════════════════════════
#  REGISTER CLIENT
# ══════════════════════════════════════════════════════════
@auth_bp.route('/register', methods=['POST'])
def register():
    data      = request.get_json()
    full_name = data.get('full_name')
    email     = data.get('email')
    password  = data.get('password')
    phone     = data.get('phone', '')
    address   = data.get('address', '')

    if not full_name or not email or not password:
        return jsonify({"error": "Nom, email et mot de passe sont obligatoires"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM clients WHERE email = %s", (email,))
        if cursor.fetchone():
            conn.close()
            return jsonify({"error": "Cet email est déjà utilisé"}), 409

        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        cursor.execute(
            "INSERT INTO clients (full_name, email, password, phone, address) VALUES (%s, %s, %s, %s, %s)",
            (full_name, email, hashed.decode('utf-8'), phone, address)
        )
        conn.commit()
        conn.close()
        return jsonify({"message": "Compte créé avec succès !"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  LOGIN CLIENT
# ══════════════════════════════════════════════════════════
@auth_bp.route('/login', methods=['POST'])
def login():
    data     = request.get_json()
    email    = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Email et mot de passe obligatoires"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM clients WHERE email = %s", (email,))
        client = cursor.fetchone()
        conn.close()

        if not client or not bcrypt.checkpw(password.encode('utf-8'), client['password'].encode('utf-8')):
            return jsonify({"error": "Email ou mot de passe incorrect"}), 401

        return jsonify({
            "message": "Connexion réussie !",
            "user": {
                "id":        client['id'],
                "full_name": client['full_name'],
                "email":     client['email'],
                "phone":     client.get('phone', ''),
                "address":   client.get('address', ''),
                "role":      "client"
            }
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  REGISTER ADMIN
# ══════════════════════════════════════════════════════════
@auth_bp.route('/admin/register', methods=['POST'])
def admin_register():
    data      = request.get_json()
    full_name = data.get('full_name')
    email     = data.get('email')
    password  = data.get('password')

    if not full_name or not email or not password:
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM admins WHERE email = %s", (email,))
        if cursor.fetchone():
            conn.close()
            return jsonify({"error": "Cet email est déjà utilisé"}), 409

        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        cursor.execute(
            "INSERT INTO admins (full_name, email, password) VALUES (%s, %s, %s)",
            (full_name, email, hashed.decode('utf-8'))
        )
        conn.commit()
        conn.close()
        return jsonify({"message": "Compte admin créé avec succès !"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  LOGIN ADMIN
# ══════════════════════════════════════════════════════════
@auth_bp.route('/admin/login', methods=['POST'])
def admin_login():
    data     = request.get_json()
    email    = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Email et mot de passe obligatoires"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM admins WHERE email = %s", (email,))
        admin = cursor.fetchone()
        conn.close()

        if not admin or not bcrypt.checkpw(password.encode('utf-8'), admin['password'].encode('utf-8')):
            return jsonify({"error": "Email ou mot de passe incorrect"}), 401

        return jsonify({
            "message": "Connexion admin réussie !",
            "user": {
                "id":        admin['id'],
                "full_name": admin['full_name'],
                "email":     admin['email'],
                "phone":     admin.get('phone', ''),
                "role":      "admin"
            }
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  MOT DE PASSE OUBLIÉ — Étape 1 : envoyer le code
# ══════════════════════════════════════════════════════════
@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    data  = request.get_json()
    email = data.get('email', '').strip()

    if not email:
        return jsonify({"error": "Email obligatoire"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()

        # Chercher dans clients ou admins
        cursor.execute("SELECT id, full_name FROM clients WHERE email = %s", (email,))
        user = cursor.fetchone()
        user_type = 'client'
        if not user:
            cursor.execute("SELECT id, full_name FROM admins WHERE email = %s", (email,))
            user = cursor.fetchone()
            user_type = 'admin'

        if not user:
            conn.close()
            # Réponse volontairement vague pour la sécurité
            return jsonify({"message": "Si cet email existe, un code a été envoyé."}), 200

        # Invalider les anciens codes
        cursor.execute("UPDATE reset_codes SET used=1 WHERE email=%s AND used=0", (email,))

        # Générer nouveau code valable 15 minutes
        code       = generate_code()
        expires_at = datetime.now() + timedelta(minutes=15)
        cursor.execute(
            "INSERT INTO reset_codes (email, code, expires_at) VALUES (%s, %s, %s)",
            (email, code, expires_at)
        )
        conn.commit()
        conn.close()

        # Envoyer l'email
        html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;
                    background: #1c1f1c; border-radius: 16px; padding: 2rem; color: #f0f2ee;">
          <h2 style="color: #a8e063; font-size: 1.5rem; margin-bottom: 0.5rem;">
            🔐 Réinitialisation de mot de passe
          </h2>
          <p style="color: #7a8a7a; margin-bottom: 1.5rem;">
            Bonjour <strong style="color: #f0f2ee;">{user['full_name']}</strong>,
          </p>
          <p style="color: #7a8a7a;">Voici votre code de réinitialisation :</p>
          <div style="background: #0e0f0e; border: 2px solid #a8e063; border-radius: 12px;
                      padding: 1.5rem; text-align: center; margin: 1.5rem 0;">
            <span style="font-size: 2.5rem; font-weight: 800; letter-spacing: 8px;
                         color: #a8e063; font-family: monospace;">{code}</span>
          </div>
          <p style="color: #7a8a7a; font-size: 0.85rem;">
            ⏱️ Ce code expire dans <strong style="color: #f0f2ee;">15 minutes</strong>.
          </p>
          <p style="color: #4a5a4a; font-size: 0.8rem; margin-top: 1.5rem;">
            Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
          </p>
          <hr style="border-color: #2a2f2a; margin: 1.5rem 0;">
          <p style="color: #4a5a4a; font-size: 0.75rem; text-align: center;">
            🥗 Salade Express — Dar El Haj
          </p>
        </div>
        """
        send_email(email, "🔐 Code de réinitialisation — Salade Express", html)

        return jsonify({"message": "Code envoyé ! Vérifiez votre email.", "user_type": user_type}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  MOT DE PASSE OUBLIÉ — Étape 2 : vérifier le code
# ══════════════════════════════════════════════════════════
@auth_bp.route('/verify-code', methods=['POST'])
def verify_code():
    data  = request.get_json()
    email = data.get('email', '').strip()
    code  = data.get('code', '').strip()

    if not email or not code:
        return jsonify({"error": "Email et code obligatoires"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id FROM reset_codes
            WHERE email=%s AND code=%s AND used=0 AND expires_at > NOW()
            ORDER BY created_at DESC LIMIT 1
        """, (email, code))
        row = cursor.fetchone()
        conn.close()

        if not row:
            return jsonify({"error": "Code invalide ou expiré"}), 400

        return jsonify({"message": "Code valide ✅", "valid": True}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  MOT DE PASSE OUBLIÉ — Étape 3 : nouveau mot de passe
# ══════════════════════════════════════════════════════════
@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    data         = request.get_json()
    email        = data.get('email', '').strip()
    code         = data.get('code', '').strip()
    new_password = data.get('new_password', '')

    if not email or not code or not new_password:
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400
    if len(new_password) < 6:
        return jsonify({"error": "Mot de passe trop court (min 6 caractères)"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()

        # Vérifier le code une dernière fois
        cursor.execute("""
            SELECT id FROM reset_codes
            WHERE email=%s AND code=%s AND used=0 AND expires_at > NOW()
            ORDER BY created_at DESC LIMIT 1
        """, (email, code))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return jsonify({"error": "Code invalide ou expiré"}), 400

        # Hasher nouveau mot de passe
        hashed = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

        # Mettre à jour dans clients ou admins
        cursor.execute("SELECT id FROM clients WHERE email=%s", (email,))
        if cursor.fetchone():
            cursor.execute("UPDATE clients SET password=%s WHERE email=%s", (hashed, email))
        else:
            cursor.execute("UPDATE admins SET password=%s WHERE email=%s", (hashed, email))

        # Invalider le code
        cursor.execute("UPDATE reset_codes SET used=1 WHERE email=%s AND code=%s", (email, code))
        conn.commit()
        conn.close()

        return jsonify({"message": "Mot de passe modifié avec succès ! ✅"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  PROFIL — Voir profil client
# ══════════════════════════════════════════════════════════
@auth_bp.route('/profile/client/<int:client_id>', methods=['GET'])
def get_client_profile(client_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, full_name, email, phone, address FROM clients WHERE id=%s", (client_id,))
        client = cursor.fetchone()
        conn.close()
        if not client:
            return jsonify({"error": "Client non trouvé"}), 404
        return jsonify({"profile": client}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  PROFIL — Modifier profil client (sans adresse)
# ══════════════════════════════════════════════════════════
@auth_bp.route('/profile/client/<int:client_id>', methods=['PUT'])
def update_client_profile(client_id):
    data      = request.get_json()
    full_name = data.get('full_name', '').strip()
    email     = data.get('email', '').strip()
    phone     = data.get('phone', '').strip()

    if not full_name or not email:
        return jsonify({"error": "Nom et email obligatoires"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()

        # Vérifier email non pris par un autre
        cursor.execute("SELECT id FROM clients WHERE email=%s AND id != %s", (email, client_id))
        if cursor.fetchone():
            conn.close()
            return jsonify({"error": "Cet email est déjà utilisé"}), 409

        cursor.execute(
            "UPDATE clients SET full_name=%s, email=%s, phone=%s WHERE id=%s",
            (full_name, email, phone, client_id)
        )
        conn.commit()

        cursor.execute("SELECT id, full_name, email, phone, address FROM clients WHERE id=%s", (client_id,))
        updated = cursor.fetchone()
        conn.close()

        return jsonify({"message": "Profil mis à jour ✅", "profile": updated}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  PROFIL — Voir profil admin
# ══════════════════════════════════════════════════════════
@auth_bp.route('/profile/admin/<int:admin_id>', methods=['GET'])
def get_admin_profile(admin_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, full_name, email, phone FROM admins WHERE id=%s", (admin_id,))
        admin = cursor.fetchone()
        conn.close()
        if not admin:
            return jsonify({"error": "Admin non trouvé"}), 404
        return jsonify({"profile": admin}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  PROFIL — Modifier profil admin
# ══════════════════════════════════════════════════════════
@auth_bp.route('/profile/admin/<int:admin_id>', methods=['PUT'])
def update_admin_profile(admin_id):
    data      = request.get_json()
    full_name = data.get('full_name', '').strip()
    email     = data.get('email', '').strip()
    phone     = data.get('phone', '').strip()

    if not full_name or not email:
        return jsonify({"error": "Nom et email obligatoires"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM admins WHERE email=%s AND id != %s", (email, admin_id))
        if cursor.fetchone():
            conn.close()
            return jsonify({"error": "Cet email est déjà utilisé"}), 409

        cursor.execute(
            "UPDATE admins SET full_name=%s, email=%s, phone=%s WHERE id=%s",
            (full_name, email, phone, admin_id)
        )
        conn.commit()

        cursor.execute("SELECT id, full_name, email, phone FROM admins WHERE id=%s", (admin_id,))
        updated = cursor.fetchone()
        conn.close()

        return jsonify({"message": "Profil mis à jour ✅", "profile": updated}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  CHANGER MOT DE PASSE (depuis profil connecté)
# ══════════════════════════════════════════════════════════
@auth_bp.route('/change-password', methods=['POST'])
def change_password():
    data         = request.get_json()
    user_id      = data.get('user_id')
    role         = data.get('role')
    old_password = data.get('old_password', '')
    new_password = data.get('new_password', '')

    if not all([user_id, role, old_password, new_password]):
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400
    if len(new_password) < 6:
        return jsonify({"error": "Nouveau mot de passe trop court (min 6 caractères)"}), 400

    try:
        conn   = get_db()
        cursor = conn.cursor()
        table  = 'clients' if role == 'client' else 'admins'

        cursor.execute(f"SELECT password FROM {table} WHERE id=%s", (user_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return jsonify({"error": "Utilisateur non trouvé"}), 404

        if not bcrypt.checkpw(old_password.encode('utf-8'), row['password'].encode('utf-8')):
            conn.close()
            return jsonify({"error": "Mot de passe actuel incorrect"}), 401

        hashed = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        cursor.execute(f"UPDATE {table} SET password=%s WHERE id=%s", (hashed, user_id))
        conn.commit()
        conn.close()

        return jsonify({"message": "Mot de passe changé avec succès ✅"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500