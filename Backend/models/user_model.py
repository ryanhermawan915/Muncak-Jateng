
from database import get_db_connection


class UserModel:

    @staticmethod
    def create_user(name, email, password, phone=None):
        connection = get_db_connection()

        if connection is None:
            return None

        try:
            cursor = connection.cursor()

            query = """
                INSERT INTO users (name, email, password, phone, role)
                VALUES (%s, %s, %s, %s, %s)
            """

            cursor.execute(
                query,
                (name, email, password, phone, "user")
            )

            connection.commit()
            return cursor.lastrowid

        except Exception as error:
            connection.rollback()
            print("Create user error:", error)
            return None

        finally:
            cursor.close()
            connection.close()

    @staticmethod
    def get_user_by_email(email):
        connection = get_db_connection()

        if connection is None:
            return None

        try:
            cursor = connection.cursor(dictionary=True)

            cursor.execute(
                "SELECT * FROM users WHERE email = %s",
                (email,)
            )

            return cursor.fetchone()

        except Exception as error:
            print("Get user error:", error)
            return None

        finally:
            cursor.close()
            connection.close()

    @staticmethod
    def get_user_by_id(user_id):
        connection = get_db_connection()

        if connection is None:
            return None

        try:
            cursor = connection.cursor(dictionary=True)

            cursor.execute(
                "SELECT id, name, email, phone, role, created_at, updated_at "
                "FROM users WHERE id = %s",
                (user_id,)
            )

            return cursor.fetchone()

        except Exception as error:
            print("Get user by ID error:", error)
            return None

        finally:
            cursor.close()
            connection.close()
