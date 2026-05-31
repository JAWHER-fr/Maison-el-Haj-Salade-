from flask import Blueprint, request, jsonify
from config import get_db
import os
from werkzeug.utils import secure_filename

products_bp = Blueprint('products', __name__)

UPLOAD_FOLDER = 'static/images/products'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ── GET tous les produits ─────────────────────────────────
@products_bp.route('/', methods=['GET'])
def get_products():
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM products ORDER BY created_at DESC")
        products = cursor.fetchall()
        conn.close()
        return jsonify(products), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── GET produit par ID ────────────────────────────────────
@products_bp.route('/<int:id>', methods=['GET'])
def get_product(id):
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM products WHERE id = %s", (id,))
        product = cursor.fetchone()
        conn.close()
        if not product:
            return jsonify({"error": "Produit non trouvé"}), 404
        return jsonify(product), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── GET produits par catégorie ────────────────────────────
@products_bp.route('/category/<string:category>', methods=['GET'])
def get_by_category(category):
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM products WHERE category = %s", (category,))
        products = cursor.fetchall()
        conn.close()
        return jsonify(products), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── POST ajouter produit (JSON) ───────────────────────────
@products_bp.route('/', methods=['POST'])
def add_product():
    try:
        # ✅ Accepter JSON
        data = request.get_json()

        name        = data.get('name')
        description = data.get('description', '')
        price       = data.get('price')
        stock       = data.get('stock', 0)
        category    = data.get('category', 'salade')
        image_url   = data.get('image_url', None)

        if not name or price is None:
            return jsonify({"error": "Nom et prix sont obligatoires"}), 400

        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO products (name, description, price, stock, image_url, category) VALUES (%s, %s, %s, %s, %s, %s)",
            (name, description, float(price), int(stock), image_url, category)
        )
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()

        return jsonify({
            "message": "Produit ajouté avec succès !",
            "id": new_id
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── POST ajouter produit avec image (multipart) ───────────
@products_bp.route('/upload', methods=['POST'])
def add_product_with_image():
    try:
        name        = request.form.get('name')
        description = request.form.get('description', '')
        price       = request.form.get('price')
        stock       = request.form.get('stock', 0)
        category    = request.form.get('category', 'salade')

        if not name or not price:
            return jsonify({"error": "Nom et prix sont obligatoires"}), 400

        image_url = None
        if 'image' in request.files:
            file = request.files['image']
            if file and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                os.makedirs(UPLOAD_FOLDER, exist_ok=True)
                file.save(os.path.join(UPLOAD_FOLDER, filename))
                image_url = f'/static/images/products/{filename}'

        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO products (name, description, price, stock, image_url, category) VALUES (%s, %s, %s, %s, %s, %s)",
            (name, description, float(price), int(stock), image_url, category)
        )
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()

        return jsonify({
            "message": "Produit ajouté avec succès !",
            "id": new_id
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── PUT modifier produit ──────────────────────────────────
@products_bp.route('/<int:id>', methods=['PUT'])
def update_product(id):
    try:
        data        = request.get_json()
        name        = data.get('name')
        description = data.get('description')
        price       = data.get('price')
        stock       = data.get('stock')
        category    = data.get('category')

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM products WHERE id = %s", (id,))
        if not cursor.fetchone():
            return jsonify({"error": "Produit non trouvé"}), 404

        cursor.execute(
            "UPDATE products SET name=%s, description=%s, price=%s, stock=%s, category=%s WHERE id=%s",
            (name, description, price, stock, category, id)
        )
        conn.commit()
        conn.close()

        return jsonify({"message": "Produit modifié avec succès !"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ── DELETE supprimer produit ──────────────────────────────
@products_bp.route('/<int:id>', methods=['DELETE'])
def delete_product(id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM products WHERE id = %s", (id,))
        if not cursor.fetchone():
            return jsonify({"error": "Produit non trouvé"}), 404

        cursor.execute("DELETE FROM products WHERE id = %s", (id,))
        conn.commit()
        conn.close()

        return jsonify({"message": "Produit supprimé avec succès !"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ══════════════════════════════════════════════════════════
#  GALERIE — GET toutes les photos d'un produit
# ══════════════════════════════════════════════════════════
@products_bp.route('/<int:product_id>/images', methods=['GET'])
def get_product_images(product_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, image_url, caption, position
            FROM product_images
            WHERE product_id = %s
            ORDER BY position ASC, id ASC
        """, (product_id,))
        images = cursor.fetchall()
        conn.close()
        return jsonify({"images": images}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  GALERIE — POST ajouter une photo (URL)
# ══════════════════════════════════════════════════════════
@products_bp.route('/<int:product_id>/images', methods=['POST'])
def add_product_image(product_id):
    try:
        data      = request.get_json()
        image_url = data.get('image_url', '').strip()
        caption   = data.get('caption', '').strip()
        position  = data.get('position', 0)

        if not image_url:
            return jsonify({"error": "image_url obligatoire"}), 400

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM products WHERE id = %s", (product_id,))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"error": "Produit non trouvé"}), 404

        cursor.execute("""
            INSERT INTO product_images (product_id, image_url, caption, position)
            VALUES (%s, %s, %s, %s)
        """, (product_id, image_url, caption, position))
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()

        return jsonify({"message": "Photo ajoutée ✅", "id": new_id}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  GALERIE — POST upload fichier image
# ══════════════════════════════════════════════════════════
@products_bp.route('/<int:product_id>/images/upload', methods=['POST'])
def upload_product_image(product_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM products WHERE id = %s", (product_id,))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"error": "Produit non trouvé"}), 404

        if 'image' not in request.files:
            conn.close()
            return jsonify({"error": "Aucun fichier"}), 400

        file = request.files['image']
        if not file or not allowed_file(file.filename):
            conn.close()
            return jsonify({"error": "Format invalide (jpg, png, webp)"}), 400

        caption  = request.form.get('caption', '')
        position = int(request.form.get('position', 0))

        import uuid
        ext      = file.filename.rsplit('.', 1)[1].lower()
        filename = f"product_{product_id}_{uuid.uuid4().hex[:8]}.{ext}"
        folder   = f'static/images/products/{product_id}'
        os.makedirs(folder, exist_ok=True)
        filepath = os.path.join(folder, filename)
        file.save(filepath)
        image_url = f'/static/images/products/{product_id}/{filename}'

        cursor.execute("""
            INSERT INTO product_images (product_id, image_url, caption, position)
            VALUES (%s, %s, %s, %s)
        """, (product_id, image_url, caption, position))
        conn.commit()
        new_id = cursor.lastrowid
        conn.close()

        return jsonify({
            "message":   "Photo uploadée ✅",
            "id":        new_id,
            "image_url": image_url
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  GALERIE — DELETE supprimer une photo
# ══════════════════════════════════════════════════════════
@products_bp.route('/<int:product_id>/images/<int:image_id>', methods=['DELETE'])
def delete_product_image(product_id, image_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute(
            "SELECT id, image_url FROM product_images WHERE id = %s AND product_id = %s",
            (image_id, product_id)
        )
        row = cursor.fetchone()
        if not row:
            conn.close()
            return jsonify({"error": "Photo non trouvée"}), 404

        # Supprimer le fichier physique si c'est un upload local
        if row['image_url'].startswith('/static/'):
            path = row['image_url'].lstrip('/')
            if os.path.exists(path):
                os.remove(path)

        cursor.execute("DELETE FROM product_images WHERE id = %s", (image_id,))
        conn.commit()
        conn.close()
        return jsonify({"message": "Photo supprimée ✅"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  GET produit avec toutes ses images
# ══════════════════════════════════════════════════════════
@products_bp.route('/<int:id>/full', methods=['GET'])
def get_product_full(id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM products WHERE id = %s", (id,))
        product = cursor.fetchone()
        if not product:
            conn.close()
            return jsonify({"error": "Produit non trouvé"}), 404

        cursor.execute("""
            SELECT id, image_url, caption, position
            FROM product_images
            WHERE product_id = %s
            ORDER BY position ASC, id ASC
        """, (id,))
        images = cursor.fetchall()
        conn.close()

        return jsonify({**product, "gallery": images}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500