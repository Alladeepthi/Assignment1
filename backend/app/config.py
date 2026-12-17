import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env", override=True)


class Settings:
    port: int = int(os.getenv("PORT", "5000"))
    frontend_url: str = os.getenv("FRONTEND_URL", "http://localhost:5173")
    jwt_secret: str = os.getenv(
        "JWT_SECRET", "creators_app_local_dev_secret_key_2026_secure"
    )
    jwt_expires_in: str = os.getenv("JWT_EXPIRES_IN", "7d")


settings = Settings()
