from flask import Blueprint, jsonify, request
from database import get_db_connection
from decimal import Decimal

mountain_bp = Blueprint("mountains", __name__)

# Kolom yang boleh diisi atau diubah
ALLOWED_FIELDS = [
    "name",
    "location",
    "province",
    "height",
    "difficulty",
    "risk_level",
    "grade",
    "permit_posts",
    "status",
    "tektok_price",
    "camp_price",
    "description",
    "image"
]


# GET: Menampilkan semua data gunung
@mountain_bp.route("/api/mountains", methods=["GET"])
def get_mountains():
    connection = get_db_connection()

    if connection is None:
        return jsonify({"success": False, "message": "Koneksi database gagal"}), 500

    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute("SELECT * FROM mountains ORDER BY id DESC")
        mountains = cursor.fetchall()

        for mountain in mountains:
            for key, value in mountain.items():
                if isinstance(value, Decimal):
                    mountain[key] = float(value)

        return jsonify({
            "success": True,
            "data": mountains
        })

    finally:
        cursor.close()
        connection.close()


# GET: Menampilkan detail gunung berdasarkan ID
@mountain_bp.route("/api/mountains/<int:mountain_id>", methods=["GET"])
def get_mountain(mountain_id):
    connection = get_db_connection()

    if connection is None:
        return jsonify({"success": False, "message": "Koneksi database gagal"}), 500

    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            "SELECT * FROM mountains WHERE id = %s",
            (mountain_id,)
        )

        mountain = cursor.fetchone()

        if mountain is None:
            return jsonify({
                "success": False,
                "message": "Data gunung tidak ditemukan"
            }), 404

        for key, value in mountain.items():
            if isinstance(value, Decimal):
                mountain[key] = float(value)

        return jsonify({
            "success": True,
            "data": mountain
        })

    finally:
        cursor.close()
        connection.close()


# POST: Menambahkan data gunung
@mountain_bp.route("/api/mountains", methods=["POST"])
def create_mountain():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data JSON tidak valid"
        }), 400

    if not data.get("name") or not data.get("location"):
        return jsonify({
            "success": False,
            "message": "Nama dan lokasi gunung wajib diisi"
        }), 400

    fields = [field for field in ALLOWED_FIELDS if field in data]

    columns = ", ".join(fields)
    placeholders = ", ".join(["%s"] * len(fields))
    values = [data[field] for field in fields]

    connection = get_db_connection()

    if connection is None:
        return jsonify({"success": False, "message": "Koneksi database gagal"}), 500

    try:
        cursor = connection.cursor()

        query = f"INSERT INTO mountains ({columns}) VALUES ({placeholders})"
        cursor.execute(query, values)

        connection.commit()
        new_id = cursor.lastrowid

        return jsonify({
            "success": True,
            "message": "Data gunung berhasil ditambahkan",
            "id": new_id
        }), 201

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


# PUT: Mengubah data gunung
@mountain_bp.route("/api/mountains/<int:mountain_id>", methods=["PUT"])
def update_mountain(mountain_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data JSON tidak valid"
        }), 400

    fields = [field for field in ALLOWED_FIELDS if field in data]

    if not fields:
        return jsonify({
            "success": False,
            "message": "Tidak ada data yang diubah"
        }), 400

    connection = get_db_connection()

    if connection is None:
        return jsonify({"success": False, "message": "Koneksi database gagal"}), 500

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM mountains WHERE id = %s",
            (mountain_id,)
        )

        if cursor.fetchone() is None:
            return jsonify({
                "success": False,
                "message": "Data gunung tidak ditemukan"
            }), 404

        set_clause = ", ".join([f"{field} = %s" for field in fields])
        values = [data[field] for field in fields]

        query = f"UPDATE mountains SET {set_clause} WHERE id = %s"
        cursor.execute(query, values + [mountain_id])

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data gunung berhasil diperbarui"
        })

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


# DELETE: Menghapus data gunung
@mountain_bp.route("/api/mountains/<int:mountain_id>", methods=["DELETE"])
def delete_mountain(mountain_id):
    connection = get_db_connection()

    if connection is None:
        return jsonify({"success": False, "message": "Koneksi database gagal"}), 500

    try:
        cursor = connection.cursor()

        cursor.execute(
            "DELETE FROM mountains WHERE id = %s",
            (mountain_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "success": False,
                "message": "Data gunung tidak ditemukan"
            }), 404

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data gunung berhasil dihapus"
        })

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()
