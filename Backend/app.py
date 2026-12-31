from routes.mountain_routes import mountain_bp
from routes.trail_routes import trail_bp
from flask import Flask, jsonify
from flask_cors import CORS
from database import get_db_connection

app = Flask(__name__)

CORS(app)

app.register_blueprint(mountain_bp)
app.register_blueprint(trail_bp)

@app.route("/")
def home():
    return jsonify({
        "success": True,
        "message": "Backend Muncak Jateng berhasil berjalan"
    })


@app.route("/api/test-db")
def test_database():
    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "success": False,
            "message": "Koneksi database gagal"
        }), 500

    try:
        cursor = connection.cursor()
        cursor.execute("SHOW TABLES")

        tables = [table[0] for table in cursor.fetchall()]

        cursor.close()

        return jsonify({
            "success": True,
            "message": "Database berhasil terhubung",
            "database": "muncak_jateng",
            "tables": tables
        })

    finally:
        connection.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)