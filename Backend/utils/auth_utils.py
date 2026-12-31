
from functools import wraps
from flask_jwt_extended import verify_jwt_in_request, get_jwt


# Memastikan pengguna sudah login
def login_required_custom(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        verify_jwt_in_request()

        return function(*args, **kwargs)

    return wrapper


# Memastikan pengguna memiliki role admin
def admin_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        verify_jwt_in_request()

        claims = get_jwt()
        role = claims.get("role")

        if role != "admin":
            from flask import jsonify

            return jsonify({
                "success": False,
                "message": "Akses ditolak. Khusus admin."
            }), 403

        return function(*args, **kwargs)

    return wrapper
