
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
from models.user_model import UserModel


class AuthService:

    @staticmethod
    def register(name, email, password, phone=None):

        # Periksa apakah email sudah terdaftar
        existing_user = UserModel.get_user_by_email(email)

        if existing_user:
            return {
                "success": False,
                "message": "Email sudah terdaftar"
            }

        # Hash password sebelum disimpan
        hashed_password = generate_password_hash(password)

        # Simpan pengguna ke database
        user_id = UserModel.create_user(
            name,
            email,
            hashed_password,
            phone
        )

        if not user_id:
            return {
                "success": False,
                "message": "Registrasi gagal"
            }

        return {
            "success": True,
            "message": "Registrasi berhasil",
            "user_id": user_id
        }

    @staticmethod
    def login(email, password):

        # Cari pengguna berdasarkan email
        user = UserModel.get_user_by_email(email)

        if not user:
            return {
                "success": False,
                "message": "Email atau password salah"
            }

        # Verifikasi password
        if not check_password_hash(user["password"], password):
            return {
                "success": False,
                "message": "Email atau password salah"
            }

        # Buat JWT token
        access_token = create_access_token(
            identity=str(user["id"]),
            additional_claims={
                "role": user["role"]
            }
        )

        return {
            "success": True,
            "message": "Login berhasil",
            "access_token": access_token,
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "phone": user["phone"],
                "role": user["role"]
            }
        }
