
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database import get_db_connection

# ==========================================
# IMPORT ROUTES
# ==========================================

# Routes dari anggota kelompok
from routes.mountain_routes import mountain_bp
from routes.trail_routes import trail_bp
from routes.schedule_routes import schedule_bp

# Routes Authentication & User
from routes.auth_routes import auth_bp

# Model JWT Blocklist
from models.token_blocklist_model import TokenBlocklistModel


# ==========================================
# INISIALISASI FLASK
# ==========================================

app = Flask(__name__)

# Memuat konfigurasi aplikasi
app.config.from_object(Config)

# Konfigurasi CORS
CORS(app)

# Inisialisasi JWT Manager
jwt = JWTManager(app)


# ==========================================
# JWT TOKEN BLOCKLIST
# ==========================================

@jwt.token_in_blocklist_loader
def check_if_token_revoked(jwt_header, jwt_payload):

    jti = jwt_payload["jti"]

    return TokenBlocklistModel.is_token_blocklisted(jti)


# ==========================================
# REGISTER BLUEPRINT
# ==========================================

# Authentication & User
app.register_blueprint(
    auth_bp,
    url_prefix="/api/auth"
)

# Mountain Management
app.register_blueprint(mountain_bp)

# Trail Management
app.register_blueprint(trail_bp)

# Schedule Management
app.register_blueprint(schedule_bp)


# ==========================================
# HOME
# ==========================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "success": True,
        "message": "Backend Muncak Jateng berhasil berjalan"
    }), 200


# ==========================================
# HEALTH CHECK
# ==========================================

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "success": True,
        "message": "API berjalan normal"
    }), 200


# ==========================================
# TEST DATABASE
# ==========================================

@app.route("/api/test-db", methods=["GET"])
def test_database():

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "success": False,
            "message": "Koneksi database gagal"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor()

        cursor.execute("SHOW TABLES")

        tables = [
            table[0]
            for table in cursor.fetchall()
        ]

        return jsonify({
            "success": True,
            "message": "Database berhasil terhubung",
            "database": Config.DB_NAME,
            "tables": tables
        }), 200

    except Exception as error:

        print("Test database error:", error)

        return jsonify({
            "success": False,
            "message": "Gagal membaca tabel database"
        }), 500

    finally:

        if cursor:
            cursor.close()

        connection.close()


# ==========================================
# ERROR HANDLER JWT
# ==========================================

@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):

    return jsonify({
        "success": False,
        "message": "Token sudah kedaluwarsa. Silakan login kembali."
    }), 401


@jwt.invalid_token_loader
def invalid_token_callback(error):

    return jsonify({
        "success": False,
        "message": "Token tidak valid"
    }), 401


@jwt.unauthorized_loader
def missing_token_callback(error):

    return jsonify({
        "success": False,
        "message": "Token autentikasi diperlukan"
    }), 401


@jwt.revoked_token_loader
def revoked_token_callback(jwt_header, jwt_payload):

    return jsonify({
        "success": False,
        "message": "Token sudah dicabut. Silakan login kembali."
    }), 401


# ==========================================
# MENJALANKAN SERVER
# ==========================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
