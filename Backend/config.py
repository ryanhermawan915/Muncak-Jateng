
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # Konfigurasi Database
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_NAME = os.getenv("DB_NAME", "muncak_jateng")
    DB_PORT = int(os.getenv("DB_PORT", 3306))

    # Konfigurasi Authentication
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-this")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-change-this")
    JWT_ACCESS_TOKEN_EXPIRES = 86400
