from deepface import DeepFace
import base64
import os
from config import get_db

FACES_FOLDER = 'static/images/employees'

# ── Sauvegarder image base64 en fichier ──────────────────
def save_base64_image(base64_string, filepath):
    if 'base64,' in base64_string:
        base64_string = base64_string.split('base64,')[1]
    img_data = base64.b64decode(base64_string)
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'wb') as f:
        f.write(img_data)
    return filepath


# ── Enregistrer le visage d'un employé ───────────────────
def register_employee_face(employee_id, base64_image):
    try:
        os.makedirs(FACES_FOLDER, exist_ok=True)
        photo_path = f'{FACES_FOLDER}/employee_{employee_id}.jpg'
        save_base64_image(base64_image, photo_path)

        # Vérifier qu'un visage est détecté
        
        result = DeepFace.extract_faces(img_path=photo_path, enforce_detection=False)

        if not result:
            os.remove(photo_path)
            return False, "Aucun visage détecté dans l'image"

        # Mettre à jour en BD
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE employees SET profile_photo = %s WHERE id = %s",
            (f'/{photo_path}', employee_id)
        )
        conn.commit()
        conn.close()

        return True, "Visage enregistré avec succès ✅"

    except Exception as e:
        return False, f"Erreur : {str(e)}"


# ── Identifier un employé par son visage ─────────────────
def identify_employee(base64_image):
    try:
        # Sauvegarder temporairement l'image inconnue
        temp_path = 'static/images/temp_face.jpg'
        save_base64_image(base64_image, temp_path)

        # Récupérer tous les employés avec photo
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, full_name, email, role, profile_photo FROM employees WHERE profile_photo IS NOT NULL"
        )
        employees = cursor.fetchall()
        conn.close()

        if not employees:
            return None, "Aucun employé enregistré avec un visage"

        # Comparer avec chaque employé
        for employee in employees:
            photo_path = employee['profile_photo'].lstrip('/')

            if not os.path.exists(photo_path):
                continue

            try:
                result = DeepFace.verify(
                    img1_path         = temp_path,
                    img2_path         = photo_path,
                    model_name        = 'VGG-Face',
                    enforce_detection = False
                )

                if result['verified']:
                    if os.path.exists(temp_path):
                        os.remove(temp_path)
                    return {
                        "id":        employee['id'],
                        "full_name": employee['full_name'],
                        "email":     employee['email'],
                        "role":      employee['role'],
                        "distance":  round(result['distance'], 3)
                    }, "Employé reconnu ✅"

            except Exception:
                continue

        if os.path.exists(temp_path):
            os.remove(temp_path)

        return None, "Visage non reconnu ❌"

    except Exception as e:
        return None, f"Erreur : {str(e)}"