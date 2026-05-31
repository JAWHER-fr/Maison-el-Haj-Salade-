from flask import Blueprint, request, jsonify
from config import get_db
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

orders_bp = Blueprint('orders', __name__)


SMTP_EMAIL    = "votre email"
SMTP_PASSWORD = "xxxx xxxx xxxx xxxx"   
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



@orders_bp.route('/', methods=['POST'])
def create_order():
    try:
        data      = request.get_json()
        client_id = data.get('client_id')
        items     = data.get('items')

        if not client_id or not items:
            return jsonify({"error": "client_id et items sont obligatoires"}), 400

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT id FROM clients WHERE id = %s", (client_id,))
        if not cursor.fetchone():
            return jsonify({"error": "Client non trouvé"}), 404

        total_price = 0
        order_items = []

        for item in items:
            product_id = item.get('product_id')
            quantity   = item.get('quantity', 1)

            cursor.execute("SELECT * FROM products WHERE id = %s", (product_id,))
            product = cursor.fetchone()

            if not product:
                return jsonify({"error": f"Produit {product_id} non trouvé"}), 404
            if product['stock'] < quantity:
                return jsonify({"error": f"Stock insuffisant pour {product['name']}"}), 400

            total_price += product['price'] * quantity
            order_items.append({
                "product_id": product_id,
                "quantity":   quantity,
                "price":      product['price'],
                "name":       product['name']
            })

        cursor.execute(
            "INSERT INTO orders (client_id, total_price, status, payment_status) VALUES (%s, %s, 'pending', 'unpaid')",
            (client_id, total_price)
        )
        order_id = cursor.lastrowid

        for item in order_items:
            cursor.execute(
                "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (%s, %s, %s, %s)",
                (order_id, item['product_id'], item['quantity'], item['price'])
            )
            cursor.execute(
                "UPDATE products SET stock = stock - %s WHERE id = %s",
                (item['quantity'], item['product_id'])
            )

        conn.commit()
        conn.close()

        return jsonify({
            "message":     "Commande créée avec succès !",
            "order_id":    order_id,
            "total_price": total_price,
            "items":       order_items
        }), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  GET — commandes d'un client
# ══════════════════════════════════════════════════════════
@orders_bp.route('/client/<int:client_id>', methods=['GET'])
def get_client_orders(client_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT o.id, o.total_price, o.status, o.payment_status, o.created_at
            FROM orders o
            WHERE o.client_id = %s
            ORDER BY o.created_at DESC
        """, (client_id,))
        orders = cursor.fetchall()

        result = []
        for order in orders:
            cursor.execute("""
                SELECT oi.quantity, oi.price, p.name, p.image_url
                FROM order_items oi
                JOIN products p ON oi.product_id = p.id
                WHERE oi.order_id = %s
            """, (order['id'],))
            items = cursor.fetchall()
            result.append({**order, "items": items})

        conn.close()
        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  GET — toutes les commandes (admin)
# ══════════════════════════════════════════════════════════
@orders_bp.route('/', methods=['GET'])
def get_all_orders():
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT o.id, o.total_price, o.status, o.payment_status,
                   o.created_at, c.full_name, c.phone, c.email
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            ORDER BY o.created_at DESC
        """)
        orders = cursor.fetchall()
        conn.close()
        return jsonify(orders), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  GET — détails commande
# ══════════════════════════════════════════════════════════
@orders_bp.route('/<int:order_id>', methods=['GET'])
def get_order(order_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT o.id, o.total_price, o.status, o.payment_status,
                   o.created_at, c.full_name, c.phone, c.address, c.email
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            WHERE o.id = %s
        """, (order_id,))
        order = cursor.fetchone()

        if not order:
            return jsonify({"error": "Commande non trouvée"}), 404

        cursor.execute("""
            SELECT oi.quantity, oi.price, p.name, p.image_url, p.category
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = %s
        """, (order_id,))
        items = cursor.fetchall()

        conn.close()
        return jsonify({**order, "items": items}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  PUT — mettre à jour le statut (admin)
#  Quand status = 'ready' → notif email au client
# ══════════════════════════════════════════════════════════
@orders_bp.route('/<int:order_id>/status', methods=['PUT'])
def update_status(order_id):
    try:
        data   = request.get_json()
        status = data.get('status')

        valid_statuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered']
        if status not in valid_statuses:
            return jsonify({"error": f"Statut invalide"}), 400

        conn   = get_db()
        cursor = conn.cursor()

        # Récupérer infos commande + client
        cursor.execute("""
            SELECT o.id, o.total_price, c.full_name, c.email,
                   o.status as old_status
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            WHERE o.id = %s
        """, (order_id,))
        order = cursor.fetchone()

        if not order:
            conn.close()
            return jsonify({"error": "Commande non trouvée"}), 404

        cursor.execute(
            "UPDATE orders SET status = %s WHERE id = %s",
            (status, order_id)
        )
        conn.commit()

        # ── Envoyer email si commande prête ──────────────
        if status == 'ready' and order['old_status'] != 'ready':
            html = f"""
            <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto;
                        background: #1c1f1c; border-radius: 16px; padding: 2rem; color: #f0f2ee;">
              <h2 style="color: #a8e063; margin-bottom: 0.5rem;">🎉 Votre commande est prête !</h2>
              <p style="color: #7a8a7a;">
                Bonjour <strong style="color: #f0f2ee;">{order['full_name']}</strong>,
              </p>
              <p style="color: #7a8a7a; margin-bottom: 1.5rem;">
                Votre commande <strong style="color: #f0f2ee;">#{order_id}</strong> est prête.
                Vous pouvez maintenant procéder au paiement en ligne.
              </p>
              <div style="background: #0e0f0e; border: 1px solid #2a2f2a; border-radius: 12px;
                          padding: 1.25rem; margin-bottom: 1.5rem; text-align: center;">
                <div style="color: #7a8a7a; font-size: 0.85rem; margin-bottom: 0.5rem;">Montant à payer</div>
                <div style="font-size: 2rem; font-weight: 800; color: #a8e063;">
                  {float(order['total_price']):.2f} DT
                </div>
              </div>
              <div style="text-align: center; margin-bottom: 1.5rem;">
                <a href="http://localhost:3000/orders"
                   style="background: #a8e063; color: #0e0f0e; text-decoration: none;
                          border-radius: 10px; padding: 12px 28px; font-weight: 700;
                          font-size: 1rem; display: inline-block;">
                  💳 Payer ma commande →
                </a>
              </div>
              <hr style="border-color: #2a2f2a; margin: 1.5rem 0;">
              <p style="color: #4a5a4a; font-size: 0.78rem; text-align: center;">
                🥗 Salade Express — Dar El Haj
              </p>
            </div>
            """
            send_email(
                order['email'],
                f"🎉 Commande #{order_id} prête — Payez maintenant !",
                html
            )

        conn.close()
        return jsonify({"message": f"Statut mis à jour : {status}"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  PUT — client paie sa commande (statut = ready requis)
#  → email de confirmation envoyé au client
# ══════════════════════════════════════════════════════════
@orders_bp.route('/<int:order_id>/pay', methods=['PUT'])
def pay_order(order_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        # Vérifier que la commande est bien "ready"
        cursor.execute("""
            SELECT o.id, o.total_price, o.status, o.payment_status,
                   c.full_name, c.email
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            WHERE o.id = %s
        """, (order_id,))
        order = cursor.fetchone()

        if not order:
            conn.close()
            return jsonify({"error": "Commande non trouvée"}), 404

        if order['status'] != 'ready':
            conn.close()
            return jsonify({"error": "La commande n'est pas encore prête"}), 400

        if order['payment_status'] == 'paid':
            conn.close()
            return jsonify({"error": "Cette commande est déjà payée"}), 400

        # Récupérer les articles
        cursor.execute("""
            SELECT oi.quantity, oi.price, p.name
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = %s
        """, (order_id,))
        items = cursor.fetchall()

        # Marquer comme payée + livrée
        cursor.execute(
            "UPDATE orders SET payment_status = 'paid', status = 'delivered' WHERE id = %s",
            (order_id,)
        )
        conn.commit()
        conn.close()

        # ── Email de confirmation ────────────────────────
        items_html = "".join([
            f"""<tr>
              <td style="padding: 8px 0; color: #f0f2ee; border-bottom: 1px solid #2a2f2a;">
                {item['name']} × {item['quantity']}
              </td>
              <td style="padding: 8px 0; color: #a8e063; text-align: right;
                         border-bottom: 1px solid #2a2f2a; font-weight: 700;">
                {float(item['price']) * item['quantity']:.2f} DT
              </td>
            </tr>"""
            for item in items
        ])

        html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 550px; margin: 0 auto;
                    background: #1c1f1c; border-radius: 16px; padding: 2rem; color: #f0f2ee;">
          <div style="text-align: center; margin-bottom: 1.5rem;">
            <div style="font-size: 3rem;">✅</div>
            <h2 style="color: #63e08a; margin: 0.5rem 0;">Paiement confirmé !</h2>
          </div>
          <p style="color: #7a8a7a;">
            Bonjour <strong style="color: #f0f2ee;">{order['full_name']}</strong>,
          </p>
          <p style="color: #7a8a7a; margin-bottom: 1.5rem;">
            Votre paiement pour la commande
            <strong style="color: #f0f2ee;">#{order_id}</strong> a été reçu avec succès.
            Merci pour votre confiance ! 🥗
          </p>

          <div style="background: #0e0f0e; border-radius: 12px; padding: 1.25rem; margin-bottom: 1.5rem;">
            <div style="color: #7a8a7a; font-size: 0.78rem; text-transform: uppercase;
                        letter-spacing: 1px; margin-bottom: 0.75rem;">Détail commande</div>
            <table style="width: 100%; border-collapse: collapse;">
              {items_html}
              <tr>
                <td style="padding-top: 12px; font-weight: 700; color: #f0f2ee;
                           font-size: 1rem;">Total payé</td>
                <td style="padding-top: 12px; font-weight: 800; color: #a8e063;
                           text-align: right; font-size: 1.2rem;">
                  {float(order['total_price']):.2f} DT
                </td>
              </tr>
            </table>
          </div>

          <hr style="border-color: #2a2f2a; margin: 1.5rem 0;">
          <p style="color: #4a5a4a; font-size: 0.78rem; text-align: center;">
            🥗 Salade Express — Dar El Haj<br>
            Merci de votre confiance !
          </p>
        </div>
        """
        send_email(
            order['email'],
            f"✅ Paiement confirmé — Commande #{order_id} — Salade Express",
            html
        )

        return jsonify({"message": "Paiement effectué ! Email de confirmation envoyé ✅"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  DELETE — annuler commande
# ══════════════════════════════════════════════════════════
@orders_bp.route('/<int:order_id>', methods=['DELETE'])
def cancel_order(order_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM orders WHERE id = %s", (order_id,))
        order = cursor.fetchone()

        if not order:
            return jsonify({"error": "Commande non trouvée"}), 404
        if order['status'] == 'delivered':
            return jsonify({"error": "Impossible d'annuler une commande déjà livrée"}), 400

        cursor.execute("SELECT * FROM order_items WHERE order_id = %s", (order_id,))
        items = cursor.fetchall()
        for item in items:
            cursor.execute(
                "UPDATE products SET stock = stock + %s WHERE id = %s",
                (item['quantity'], item['product_id'])
            )

        cursor.execute("DELETE FROM order_items WHERE order_id = %s", (order_id,))
        cursor.execute("DELETE FROM orders WHERE id = %s", (order_id,))
        conn.commit()
        conn.close()

        return jsonify({"message": "Commande annulée !"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  KONNECT — Initier un paiement
#  POST /orders/<id>/konnect-pay
# ══════════════════════════════════════════════════════════
import requests as http_requests

KONNECT_API_KEY  = "TON_API_KEY_KONNECT"   # ← remplace avec ta clé Konnect
KONNECT_WALLET   = "TON_WALLET_ID"          # ← remplace avec ton wallet ID
KONNECT_BASE_URL = "https://api.konnect.network/api/v2"

@orders_bp.route('/<int:order_id>/konnect-pay', methods=['POST'])
def initiate_konnect_payment(order_id):
    try:
        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT o.id, o.total_price, o.status, o.payment_status,
                   c.full_name, c.email
            FROM orders o
            JOIN clients c ON o.client_id = c.id
            WHERE o.id = %s
        """, (order_id,))
        order = cursor.fetchone()
        conn.close()

        if not order:
            return jsonify({"error": "Commande non trouvée"}), 404
        if order['status'] != 'ready':
            return jsonify({"error": "Commande pas encore prête"}), 400
        if order['payment_status'] == 'paid':
            return jsonify({"error": "Déjà payée"}), 400

        # Montant en millimes (1 DT = 1000 millimes)
        amount_millimes = int(float(order['total_price']) * 1000)

        payload = {
            "receiverWalletId": KONNECT_WALLET,
            "token":            "TND",
            "amount":           amount_millimes,
            "type":             "immediate",
            "description":      f"Commande #{order_id} — Salade Express",
            "acceptedPaymentMethods": ["bank_card", "e-DINAR", "wallet"],
            "lifespan":         30,
            "checkoutForm":     True,
            "addPaymentFeesToAmount": False,
            "firstName":        order['full_name'].split()[0],
            "lastName":         order['full_name'].split()[-1] if len(order['full_name'].split()) > 1 else "",
            "email":            order['email'],
            "orderId":          str(order_id),
            "webhook":          f"http://localhost:5000/api/orders/{order_id}/konnect-webhook",
            "silentWebhook":    True,
            "successUrl":       f"http://localhost:3000/payment-success?order={order_id}",
            "failUrl":          f"http://localhost:3000/payment-fail?order={order_id}",
            "theme":            "light"
        }

        resp = http_requests.post(
            f"{KONNECT_BASE_URL}/payments/init-payment",
            json=payload,
            headers={
                "x-api-key":    KONNECT_API_KEY,
                "Content-Type": "application/json"
            },
            timeout=15
        )

        if resp.status_code != 200:
            return jsonify({"error": f"Konnect error: {resp.text}"}), 500

        data = resp.json()
        return jsonify({
            "payUrl":   data.get("payUrl"),
            "paymentRef": data.get("paymentRef")
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  KONNECT — Webhook (Konnect appelle cette URL après paiement)
#  POST /orders/<id>/konnect-webhook
# ══════════════════════════════════════════════════════════
@orders_bp.route('/<int:order_id>/konnect-webhook', methods=['POST'])
def konnect_webhook(order_id):
    try:
        data   = request.get_json()
        status = data.get("payment", {}).get("status", "")

        if status != "completed":
            return jsonify({"ok": True}), 200

        conn   = get_db()
        cursor = conn.cursor()

        cursor.execute("""
            SELECT o.id, o.total_price, c.full_name, c.email
            FROM orders o JOIN clients c ON o.client_id = c.id
            WHERE o.id = %s
        """, (order_id,))
        order = cursor.fetchone()

        if not order:
            conn.close()
            return jsonify({"ok": True}), 200

        # Marquer payée + livrée
        cursor.execute(
            "UPDATE orders SET payment_status='paid', status='delivered' WHERE id=%s",
            (order_id,)
        )

        # Récupérer les articles
        cursor.execute("""
            SELECT oi.quantity, oi.price, p.name
            FROM order_items oi JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = %s
        """, (order_id,))
        items = cursor.fetchall()
        conn.commit()
        conn.close()

        # Email confirmation
        items_html = "".join([
            f"<tr><td style='padding:8px 0;color:#f0f2ee;border-bottom:1px solid #2a2f2a'>{i['name']} ×{i['quantity']}</td>"
            f"<td style='padding:8px 0;color:#a8e063;text-align:right;border-bottom:1px solid #2a2f2a;font-weight:700'>{float(i['price'])*i['quantity']:.2f} DT</td></tr>"
            for i in items
        ])

        html = f"""
        <div style="font-family:Arial,sans-serif;max-width:550px;margin:0 auto;
                    background:#1c1f1c;border-radius:16px;padding:2rem;color:#f0f2ee;">
          <div style="text-align:center;margin-bottom:1.5rem;">
            <div style="font-size:3rem;">✅</div>
            <h2 style="color:#63e08a;margin:0.5rem 0;">Paiement confirmé !</h2>
          </div>
          <p style="color:#7a8a7a;">Bonjour <strong style="color:#f0f2ee;">{order['full_name']}</strong>,</p>
          <p style="color:#7a8a7a;margin-bottom:1.5rem;">
            Votre paiement pour la commande <strong style="color:#f0f2ee;">#{order_id}</strong>
            a été reçu avec succès via Konnect. Merci ! 🥗
          </p>
          <div style="background:#0e0f0e;border-radius:12px;padding:1.25rem;margin-bottom:1.5rem;">
            <table style="width:100%;border-collapse:collapse;">{items_html}
              <tr>
                <td style="padding-top:12px;font-weight:700;color:#f0f2ee;">Total payé</td>
                <td style="padding-top:12px;font-weight:800;color:#a8e063;text-align:right;font-size:1.2rem;">
                  {float(order['total_price']):.2f} DT
                </td>
              </tr>
            </table>
          </div>
          <hr style="border-color:#2a2f2a;margin:1.5rem 0;">
          <p style="color:#4a5a4a;font-size:0.78rem;text-align:center;">🥗 Salade Express — Dar El Haj</p>
        </div>
        """
        send_email(order['email'], f"✅ Paiement confirmé — Commande #{order_id}", html)

        return jsonify({"ok": True}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ══════════════════════════════════════════════════════════
#  KONNECT — Vérifier statut paiement manuellement
#  GET /orders/<id>/check-payment?ref=PAYMENT_REF
# ══════════════════════════════════════════════════════════
@orders_bp.route('/<int:order_id>/check-payment', methods=['GET'])
def check_payment(order_id):
    try:
        payment_ref = request.args.get('ref', '')
        if not payment_ref:
            return jsonify({"error": "ref obligatoire"}), 400

        resp = http_requests.get(
            f"{KONNECT_BASE_URL}/payments/{payment_ref}",
            headers={"x-api-key": KONNECT_API_KEY},
            timeout=10
        )
        data   = resp.json()
        status = data.get("payment", {}).get("status", "")

        if status == "completed":
            conn   = get_db()
            cursor = conn.cursor()
            cursor.execute(
                "UPDATE orders SET payment_status='paid', status='delivered' WHERE id=%s",
                (order_id,)
            )
            conn.commit()
            conn.close()
            return jsonify({"status": "paid"}), 200

        return jsonify({"status": status}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500