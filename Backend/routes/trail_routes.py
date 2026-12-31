
from flask import Blueprint, jsonify, request
from database import get_db_connection
from mysql.connector import IntegrityError

trail_bp = Blueprint("trails", __name__)

# Kolom yang boleh diisi atau diubah
ALLOWED_FIELDS = [
    "mountain_id",
    "name",
    "basecamp",
    "difficulty",
    "duration",
    "quota",
    "distance",
    "elevation_start",
    "posts_count",
    "water_source",
    "terrain",
    "description",
    "is_active"
]


# GET: Menampilkan semua data jalur pendakian
@trail_bp.route("/api/trails", methods=["GET"])
def get_trails():
    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "success": False,
            "message": "Koneksi database gagal"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                t.*,
                m.name AS mountain_name
            FROM trails t
            JOIN mountains m ON t.mountain_id = m.id
            ORDER BY t.id DESC
        """)

        trails = cursor.fetchall()

        return jsonify({
            "success": True,
            "data": trails
        })

    finally:
        if cursor:
            cursor.close()
        connection.close()


# GET: Menampilkan detail jalur berdasarkan ID
@trail_bp.route("/api/trails/<int:trail_id>", methods=["GET"])
def get_trail(trail_id):
    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "success": False,
            "message": "Koneksi database gagal"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                t.*,
                m.name AS mountain_name
            FROM trails t
            JOIN mountains m ON t.mountain_id = m.id
            WHERE t.id = %s
        """, (trail_id,))

        trail = cursor.fetchone()

        if trail is None:
            return jsonify({
                "success": False,
                "message": "Data jalur tidak ditemukan"
            }), 404

        return jsonify({
            "success": True,
            "data": trail
        })

    finally:
        if cursor:
            cursor.close()
        connection.close()


# POST: Menambahkan data jalur pendakian
@trail_bp.route("/api/trails", methods=["POST"])
def create_trail():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data JSON tidak valid"
        }), 400

    if not data.get("mountain_id") or not data.get("name"):
        return jsonify({
            "success": False,
            "message": "ID gunung dan nama jalur wajib diisi"
        }), 400

    fields = [
        field for field in ALLOWED_FIELDS
        if field in data
    ]

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "success": False,
            "message": "Koneksi database gagal"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor()

        # Memastikan gunung yang dipilih tersedia
        cursor.execute(
            "SELECT id FROM mountains WHERE id = %s",
            (data["mountain_id"],)
        )

        if cursor.fetchone() is None:
            return jsonify({
                "success": False,
                "message": "Data gunung tidak ditemukan"
            }), 404

        columns = ", ".join(fields)
        placeholders = ", ".join(["%s"] * len(fields))
        values = [data[field] for field in fields]

        query = f"""
            INSERT INTO trails ({columns})
            VALUES ({placeholders})
        """

        cursor.execute(query, values)

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data jalur berhasil ditambahkan",
            "id": cursor.lastrowid
        }), 201

    except IntegrityError:
        connection.rollback()

        return jsonify({
            "success": False,
            "message": "Data jalur gagal ditambahkan karena relasi database tidak valid"
        }), 409

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()


# PUT: Mengubah data jalur pendakian
@trail_bp.route("/api/trails/<int:trail_id>", methods=["PUT"])
def update_trail(trail_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data JSON tidak valid"
        }), 400

    fields = [
        field for field in ALLOWED_FIELDS
        if field in data
    ]

    if not fields:
        return jsonify({
            "success": False,
            "message": "Tidak ada data yang diubah"
        }), 400

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "success": False,
            "message": "Koneksi database gagal"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM trails WHERE id = %s",
            (trail_id,)
        )

        if cursor.fetchone() is None:
            return jsonify({
                "success": False,
                "message": "Data jalur tidak ditemukan"
            }), 404

        # Memeriksa gunung jika mountain_id ikut diubah
        if "mountain_id" in data:
            cursor.execute(
                "SELECT id FROM mountains WHERE id = %s",
                (data["mountain_id"],)
            )

            if cursor.fetchone() is None:
                return jsonify({
                    "success": False,
                    "message": "Data gunung tidak ditemukan"
                }), 404

        set_clause = ", ".join([
            f"{field} = %s" for field in fields
        ])

        values = [data[field] for field in fields]

        query = f"""
            UPDATE trails
            SET {set_clause}
            WHERE id = %s
        """

        cursor.execute(query, values + [trail_id])

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data jalur berhasil diperbarui"
        })

    except IntegrityError:
        connection.rollback()

        return jsonify({
            "success": False,
            "message": "Perubahan gagal karena relasi database tidak valid"
        }), 409

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()


# DELETE: Menghapus data jalur pendakian
@trail_bp.route("/api/trails/<int:trail_id>", methods=["DELETE"])
def delete_trail(trail_id):
    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "success": False,
            "message": "Koneksi database gagal"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT id FROM trails WHERE id = %s",
            (trail_id,)
        )

        if cursor.fetchone() is None:
            return jsonify({
                "success": False,
                "message": "Data jalur tidak ditemukan"
            }), 404

        # Periksa apakah jalur sudah digunakan pada jadwal
        cursor.execute(
            "SELECT id FROM schedules WHERE trail_id = %s LIMIT 1",
            (trail_id,)
        )

        if cursor.fetchone() is not None:
            return jsonify({
                "success": False,
                "message": "Jalur tidak dapat dihapus karena sudah memiliki jadwal pendakian"
            }), 409

        cursor.execute(
            "DELETE FROM trails WHERE id = %s",
            (trail_id,)
        )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data jalur berhasil dihapus"
        })

    except IntegrityError:
        connection.rollback()

        return jsonify({
            "success": False,
            "message": "Jalur tidak dapat dihapus karena masih digunakan oleh data lain"
        }), 409

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()
