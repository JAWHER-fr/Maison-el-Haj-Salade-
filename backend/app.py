from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from routes.auth       import auth_bp
from routes.products   import products_bp
from routes.orders     import orders_bp
from routes.employees  import employees_bp
from routes.attendance import attendance_bp
from routes.salary     import salary_bp

app = Flask(__name__)
CORS(app)

# ── Enregistrer les routes ────────────────────────────────
app.register_blueprint(auth_bp,        url_prefix='/api/auth')
app.register_blueprint(products_bp,    url_prefix='/api/products')
app.register_blueprint(orders_bp,      url_prefix='/api/orders')
app.register_blueprint(employees_bp,   url_prefix='/api/employees')
app.register_blueprint(attendance_bp,  url_prefix='/api/attendance')
app.register_blueprint(salary_bp,      url_prefix='/api/salary')

# ── Route principale ──────────────────────────────────────
@app.route('/')
def home():
    return jsonify({
        "message": "API Salade Project 🥗",
        "routes": [
            "/api/auth",
            "/api/products",
            "/api/orders",
            "/api/employees",
            "/api/attendance",
            "/api/salary"
        ]
    })

@app.route('/static/<path:filename>')
def static_files(filename):
    return send_from_directory('static', filename)

if __name__ == '__main__':
    app.run(debug=True, port=5000)