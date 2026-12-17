import json
import os
from pathlib import Path
from typing import Any

DATA_DIR = Path(
    os.getenv("DATA_DIR") or (Path(__file__).resolve().parent.parent / "data")
)
DB_FILE = DATA_DIR / "db.json"

DEFAULT_DB: dict[str, Any] = {
    "users": [],
    "otps": {},
    "passwordResets": [],
}


def ensure_db_file() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not DB_FILE.exists():
        DB_FILE.write_text(json.dumps(DEFAULT_DB, indent=2), encoding="utf-8")


def read_db() -> dict[str, Any]:
    ensure_db_file()
    try:
        parsed = json.loads(DB_FILE.read_text(encoding="utf-8"))
        return {
            "users": parsed.get("users") if isinstance(parsed.get("users"), list) else [],
            "otps": parsed.get("otps") if isinstance(parsed.get("otps"), dict) else {},
            "passwordResets": (
                parsed.get("passwordResets")
                if isinstance(parsed.get("passwordResets"), list)
                else []
            ),
        }
    except Exception:
        return {
            "users": [],
            "otps": {},
            "passwordResets": [],
        }


def write_db(data: dict[str, Any]) -> None:
    ensure_db_file()
    DB_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


def sanitize_user(user: dict[str, Any] | None) -> dict[str, Any] | None:
    if not user:
        return None
    return {k: v for k, v in user.items() if k != "passwordHash"}
