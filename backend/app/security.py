from datetime import datetime, timedelta, timezone
from typing import Any
import bcrypt
import jwt
from fastapi import Depends, HTTPException, Request

from .config import settings


def hash_password(plain_password: str) -> str:
    salt = bcrypt.gensalt(rounds=10)
    return bcrypt.hashpw(plain_password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"), password_hash.encode("utf-8")
        )
    except Exception:
        return False


def _parse_expiry_delta(expr: str) -> timedelta:
    raw = (expr or "7d").strip().lower()
    if raw.endswith("d") and raw[:-1].isdigit():
        return timedelta(days=int(raw[:-1]))
    if raw.endswith("h") and raw[:-1].isdigit():
        return timedelta(hours=int(raw[:-1]))
    if raw.endswith("m") and raw[:-1].isdigit():
        return timedelta(minutes=int(raw[:-1]))
    return timedelta(days=7)


def sign_auth_token(user: dict[str, Any]) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user["id"],
        "email": user.get("email") or None,
        "phone": user.get("phone") or None,
        "iat": now,
        "exp": now + _parse_expiry_delta(settings.jwt_expires_in),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def require_auth(request: Request) -> dict[str, Any]:
    header = request.headers.get("authorization", "")
    token = header[7:].strip() if header.startswith("Bearer ") else ""

    if not token:
        raise HTTPException(
            status_code=401, detail="Authentication token required."
        )

    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        return payload
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=401, detail="Invalid or expired session token."
        )


AuthDep = Depends(require_auth)
