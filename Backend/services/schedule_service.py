from datetime import datetime
from mysql.connector import IntegrityError

from database import get_db_connection


class ScheduleError(Exception):
    """Exception khusus untuk kesalahan pengelolaan jadwal."""

    def __init__(self, message, status_code=400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


# Query utama untuk mengambil jadwal beserta informasi jalur dan gunung.
SCHEDULE_SELECT_QUERY = """
    SELECT
        s.id,
        s.trail_id,
        t.name AS trail_name,
        t.mountain_id,
        m.name AS mountain_name,
        s.hiking_date,
        s.quota,
        s.used_quota,
        CASE
            WHEN s.status = 'closed' THEN 'closed'
            WHEN s.used_quota >= s.quota THEN 'full'
            ELSE 'available'
        END AS status,
        s.created_at,
        s.updated_at
    FROM schedules s
    JOIN trails t ON s.trail_id = t.id
    JOIN mountains m ON t.mountain_id = m.id
"""


def _validate_date(value):
    """Memastikan tanggal menggunakan format YYYY-MM-DD."""

    if not isinstance(value, str):
        raise ScheduleError(
            "Tanggal pendakian wajib menggunakan format YYYY-MM-DD"
        )

    try:
        datetime.strptime(value, "%Y-%m-%d")
    except ValueError:
        raise ScheduleError(
            "Format tanggal tidak valid. Gunakan YYYY-MM-DD"
        )

    return value


def _validate_quota(value):
    """Memastikan kuota berupa bilangan bulat positif."""

    if isinstance(value, bool) or not isinstance(value, int):
        raise ScheduleError(
            "Kuota harus berupa bilangan bulat"
        )

    if value <= 0:
        raise ScheduleError(
            "Kuota harus lebih besar dari 0"
        )

    return value


def _validate_status(value):
    """Status yang dapat diatur secara manual."""

    if value not in ("available", "closed"):
        raise ScheduleError(
            "Status yang dapat diatur adalah available atau closed. "
            "Status full dihitung otomatis berdasarkan kuota."
        )

    return value


def _get_schedule_by_id(cursor, schedule_id):
    """Mengambil satu jadwal berdasarkan ID."""

    cursor.execute(
        SCHEDULE_SELECT_QUERY + """
            WHERE s.id = %s
        """,
        (schedule_id,)
    )

    return cursor.fetchone()


def get_all_schedules():
    """Mengambil seluruh jadwal pendakian."""

    connection = get_db_connection()

    if connection is None:
        raise ScheduleError(
            "Koneksi database gagal",
            500
        )

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            SCHEDULE_SELECT_QUERY + """
                ORDER BY s.hiking_date ASC, s.id DESC
            """
        )

        return cursor.fetchall()

    finally:
        if cursor:
            cursor.close()
        connection.close()


def get_schedule_by_id(schedule_id):
    """Mengambil detail jadwal berdasarkan ID."""

    connection = get_db_connection()

    if connection is None:
        raise ScheduleError(
            "Koneksi database gagal",
            500
        )

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        schedule = _get_schedule_by_id(cursor, schedule_id)

        if schedule is None:
            raise ScheduleError(
                "Jadwal pendakian tidak ditemukan",
                404
            )

        return schedule

    finally:
        if cursor:
            cursor.close()
        connection.close()


def get_schedules_by_trail(trail_id):
    """Mengambil seluruh jadwal berdasarkan ID jalur."""

    connection = get_db_connection()

    if connection is None:
        raise ScheduleError(
            "Koneksi database gagal",
            500
        )

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT id FROM trails WHERE id = %s",
            (trail_id,)
        )

        if cursor.fetchone() is None:
            raise ScheduleError(
                "Data jalur tidak ditemukan",
                404
            )

        cursor.execute(
            SCHEDULE_SELECT_QUERY + """
                WHERE s.trail_id = %s
                ORDER BY s.hiking_date ASC
            """,
            (trail_id,)
        )

        return cursor.fetchall()

    finally:
        if cursor:
            cursor.close()
        connection.close()


def create_schedule(data):
    """Membuat jadwal pendakian baru."""

    trail_id = data.get("trail_id")
    hiking_date = _validate_date(data.get("hiking_date"))
    quota = _validate_quota(data.get("quota"))

    if isinstance(trail_id, bool) or not isinstance(trail_id, int) or trail_id <= 0:
        raise ScheduleError(
            "ID jalur harus berupa bilangan bulat positif"
        )

    connection = get_db_connection()

    if connection is None:
        raise ScheduleError(
            "Koneksi database gagal",
            500
        )

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        # Memastikan jalur tersedia dan aktif.
        cursor.execute(
            """
                SELECT id
                FROM trails
                WHERE id = %s AND is_active = 1
            """,
            (trail_id,)
        )

        if cursor.fetchone() is None:
            raise ScheduleError(
                "Jalur tidak ditemukan atau sedang tidak aktif",
                404
            )

        # Memastikan belum ada jadwal untuk jalur dan tanggal yang sama.
        cursor.execute(
            """
                SELECT id
                FROM schedules
                WHERE trail_id = %s AND hiking_date = %s
            """,
            (trail_id, hiking_date)
        )

        if cursor.fetchone() is not None:
            raise ScheduleError(
                "Jadwal untuk jalur dan tanggal tersebut sudah tersedia",
                409
            )

        cursor.execute(
            """
                INSERT INTO schedules (
                    trail_id,
                    hiking_date,
                    quota,
                    used_quota,
                    status
                )
                VALUES (%s, %s, %s, 0, 'available')
            """,
            (trail_id, hiking_date, quota)
        )

        schedule_id = cursor.lastrowid

        connection.commit()

        return _get_schedule_by_id(cursor, schedule_id)

    except IntegrityError:
        connection.rollback()

        raise ScheduleError(
            "Jadwal gagal ditambahkan karena data duplikat "
            "atau relasi database tidak valid",
            409
        )

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()


def update_schedule(schedule_id, data):
    """Memperbarui jadwal pendakian."""

    allowed_fields = {
        "trail_id",
        "hiking_date",
        "quota",
        "status"
    }

    if not any(field in data for field in allowed_fields):
        raise ScheduleError(
            "Tidak ada data jadwal yang diubah"
        )

    connection = get_db_connection()

    if connection is None:
        raise ScheduleError(
            "Koneksi database gagal",
            500
        )

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        # Mengunci baris jadwal selama proses perubahan.
        cursor.execute(
            """
                SELECT *
                FROM schedules
                WHERE id = %s
                FOR UPDATE
            """,
            (schedule_id,)
        )

        current = cursor.fetchone()

        if current is None:
            raise ScheduleError(
                "Jadwal pendakian tidak ditemukan",
                404
            )

        new_trail_id = current["trail_id"]
        new_hiking_date = current["hiking_date"]
        new_quota = current["quota"]

        if "trail_id" in data:
            trail_id = data["trail_id"]

            if (
                isinstance(trail_id, bool)
                or not isinstance(trail_id, int)
                or trail_id <= 0
            ):
                raise ScheduleError(
                    "ID jalur harus berupa bilangan bulat positif"
                )

            cursor.execute(
                """
                    SELECT id
                    FROM trails
                    WHERE id = %s AND is_active = 1
                """,
                (trail_id,)
            )

            if cursor.fetchone() is None:
                raise ScheduleError(
                    "Jalur tidak ditemukan atau sedang tidak aktif",
                    404
                )

            new_trail_id = trail_id

        if "hiking_date" in data:
            new_hiking_date = _validate_date(
                data["hiking_date"]
            )

        if "quota" in data:
            new_quota = _validate_quota(data["quota"])

        if new_quota < current["used_quota"]:
            raise ScheduleError(
                "Kuota tidak boleh lebih kecil dari jumlah kuota yang sudah digunakan"
            )

        # Memeriksa apakah jadwal sudah digunakan oleh booking.
        cursor.execute(
            """
                SELECT id
                FROM bookings
                WHERE schedule_id = %s
                LIMIT 1
            """,
            (schedule_id,)
        )

        has_bookings = cursor.fetchone() is not None

        # Jalur dan tanggal tidak boleh berubah jika sudah memiliki booking.
        if has_bookings and (
            new_trail_id != current["trail_id"]
            or new_hiking_date != current["hiking_date"]
        ):
            raise ScheduleError(
                "Jalur dan tanggal tidak dapat diubah karena jadwal sudah memiliki booking",
                409
            )

        # Memeriksa jadwal duplikat jika jalur atau tanggal berubah.
        if (
            new_trail_id != current["trail_id"]
            or new_hiking_date != current["hiking_date"]
        ):
            cursor.execute(
                """
                    SELECT id
                    FROM schedules
                    WHERE trail_id = %s
                    AND hiking_date = %s
                    AND id != %s
                """,
                (new_trail_id, new_hiking_date, schedule_id)
            )

            if cursor.fetchone() is not None:
                raise ScheduleError(
                    "Jadwal untuk jalur dan tanggal tersebut sudah tersedia",
                    409
                )

        # Status full tidak dapat diatur manual.
        if "status" in data:
            requested_status = _validate_status(data["status"])
        else:
            requested_status = (
                "closed"
                if current["status"] == "closed"
                else "available"
            )

        cursor.execute(
            """
                UPDATE schedules
                SET
                    trail_id = %s,
                    hiking_date = %s,
                    quota = %s,
                    status = %s
                WHERE id = %s
            """,
            (
                new_trail_id,
                new_hiking_date,
                new_quota,
                requested_status,
                schedule_id
            )
        )

        connection.commit()

        return _get_schedule_by_id(cursor, schedule_id)

    except IntegrityError:
        connection.rollback()

        raise ScheduleError(
            "Perubahan gagal karena jadwal duplikat atau relasi database tidak valid",
            409
        )

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()


def delete_schedule(schedule_id):
    """Menghapus jadwal pendakian."""

    connection = get_db_connection()

    if connection is None:
        raise ScheduleError(
            "Koneksi database gagal",
            500
        )

    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            """
                SELECT id
                FROM schedules
                WHERE id = %s
                FOR UPDATE
            """,
            (schedule_id,)
        )

        if cursor.fetchone() is None:
            raise ScheduleError(
                "Jadwal pendakian tidak ditemukan",
                404
            )

        # Jadwal tidak boleh dihapus jika sudah memiliki booking.
        cursor.execute(
            """
                SELECT id
                FROM bookings
                WHERE schedule_id = %s
                LIMIT 1
            """,
            (schedule_id,)
        )

        if cursor.fetchone() is not None:
            raise ScheduleError(
                "Jadwal tidak dapat dihapus karena sudah memiliki booking",
                409
            )

        cursor.execute(
            """
                DELETE FROM schedules
                WHERE id = %s
            """,
            (schedule_id,)
        )

        connection.commit()

        return True

    except IntegrityError:
        connection.rollback()

        raise ScheduleError(
            "Jadwal tidak dapat dihapus karena masih digunakan oleh data lain",
            409
        )

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor:
            cursor.close()
        connection.close()
