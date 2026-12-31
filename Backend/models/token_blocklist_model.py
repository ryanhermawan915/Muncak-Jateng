
from database import get_db_connection


class TokenBlocklistModel:

    @staticmethod
    def add_token(jti):
        connection = get_db_connection()

        if connection is None:
            return False

        cursor = None

        try:
            cursor = connection.cursor()

            query = """
                INSERT INTO token_blocklist (jti)
                VALUES (%s)
            """

            cursor.execute(query, (jti,))
            connection.commit()

            return True

        except Exception as error:
            connection.rollback()
            print("Add token blocklist error:", error)
            return False

        finally:
            if cursor:
                cursor.close()
            connection.close()

    @staticmethod
    def is_token_blocklisted(jti):
        connection = get_db_connection()

        # Jika database tidak bisa diakses,
        # token dianggap tidak valid.
        if connection is None:
            return True

        cursor = None

        try:
            cursor = connection.cursor()

            cursor.execute(
                "SELECT id FROM token_blocklist WHERE jti = %s",
                (jti,)
            )

            return cursor.fetchone() is not None

        except Exception as error:
            print("Check token blocklist error:", error)

            # Fail closed: tolak token jika pemeriksaan gagal.
            return True

        finally:
            if cursor:
                cursor.close()
            connection.close()
