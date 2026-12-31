
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    jwt_required,
    get_jwt_identity,
    get_jwt
)

from services.auth_service import AuthService
from models.user_model import UserModel
from models.token_blocklist_model import TokenBlocklistModel
from utils.auth_utils import admin_required


auth_bp = Blueprint("auth", __name__)


# ==========================================
# REGISTER
# ==========================================

@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data tidak boleh kosong"
        }), 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")

    if not name or not email or not password:
        return jsonify({
            "success": False,
            "message": "Nama, email, dan password wajib diisi"
        }), 400

    if not isinstance(password, str) or len(password) < 8:
        return jsonify({
            "success": False,
            "message": "Password minimal 8 karakter"
        }), 400

    result = AuthService.register(
        name, email, password, phone
    )

    status_code = 201 if result["success"] else 400

    return jsonify(result), status_code


# ==========================================
# LOGIN
# ==========================================

@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data tidak boleh kosong"
        }), 400

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({
            "success": False,
            "message": "Email dan password wajib diisi"
        }), 400

    result = AuthService.login(email, password)

    status_code = 200 if result["success"] else 401

    return jsonify(result), status_code


# ==========================================
# LOGOUT
# ==========================================

@auth_bp.route("/logout", methods=["POST"])
@jwt_required()
def logout():

    # Mengambil ID unik JWT
    jti = get_jwt()["jti"]

    # Menyimpan token ke blocklist
    success = TokenBlocklistModel.add_token(jti)

    if not success:
        return jsonify({
            "success": False,
            "message": "Logout gagal. Silakan coba kembali."
        }), 500

    return jsonify({
        "success": True,
        "message": "Logout berhasil. Token sudah dicabut."
    }), 200


# ==========================================
# CEK USER LOGIN / PROFILE
# ==========================================

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_current_user():

    user_id = get_jwt_identity()

    user = UserModel.get_user_by_id(user_id)

    if not user:
        return jsonify({
            "success": False,
            "message": "Pengguna tidak ditemukan"
        }), 404

    return jsonify({
        "success": True,
        "user": user
    }), 200


# ==========================================
# TEST HAK AKSES ADMIN
# ==========================================

@auth_bp.route("/admin-test", methods=["GET"])
@admin_required
def admin_test():

    claims = get_jwt()

    return jsonify({
        "success": True,
        "message": "Akses berhasil. Kamu adalah Admin.",
        "role": claims.get("role")
    }), 200
