import re
import time
from datetime import datetime, timezone
from typing import Any
from fastapi import APIRouter, Body, HTTPException
from fastapi.responses import JSONResponse

from ..security import AuthDep, hash_password, sign_auth_token, verify_password
from ..store import read_db, sanitize_user, write_db

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
MOCK_OTP_CODE = "123456"


def create_default_website() -> dict[str, Any]:
    return {
        "accentColor": "#6236FF",
        "font": "Geist",
        "layout": "classic",
        "tagline": "Digital creator, designer & independent publisher.",
    }


def create_default_profile() -> dict[str, Any]:
    return {
        "avatarUrl": "",
        "firstName": "",
        "lastName": "",
        "username": "",
    }


@router.post("/check-email")
def check_email(payload: dict[str, Any] = Body(default={})):
    email = str(payload.get("email") or "").strip().lower()
    if not EMAIL_REGEX.match(email):
        raise HTTPException(status_code=400, detail="Valid email is required.")

    db = read_db()
    exists = any(
        str(u.get("email") or "").lower() == email for u in db["users"]
    )
    return {"exists": exists}


@router.post("/register")
def register_user(payload: dict[str, Any] = Body(default={})):
    email = str(payload.get("email") or "").strip().lower()
    password = str(payload.get("password") or "")

    if not EMAIL_REGEX.match(email):
        raise HTTPException(
            status_code=400, detail="Please enter a valid email address."
        )
    if len(password) < 8:
        raise HTTPException(
            status_code=400, detail="Password must be at least 8 characters."
        )

    db = read_db()
    existing_user = next(
        (u for u in db["users"] if str(u.get("email") or "").lower() == email),
        None,
    )
    if existing_user:
        prov = str(existing_user.get("provider") or "email").lower()
        if not existing_user.get("passwordHash") and prov in ("google", "apple"):
            provider_label = "Google" if prov == "google" else "Apple"
            raise HTTPException(
                status_code=409,
                detail=f"This email is already registered via {provider_label}. Please sign in with {provider_label}.",
            )
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists. Please sign in.",
        )

    new_user = {
        "id": f"usr_{int(time.time() * 1000)}",
        "email": email,
        "phone": "",
        "provider": "email",
        "passwordHash": hash_password(password),
        "profile": create_default_profile(),
        "website": create_default_website(),
        "onboardingComplete": False,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }

    db["users"].append(new_user)
    write_db(db)

    token = sign_auth_token(new_user)
    return JSONResponse(
        status_code=201,
        content={"token": token, "user": sanitize_user(new_user)},
    )


@router.post("/login")
def login_user(payload: dict[str, Any] = Body(default={})):
    email = str(payload.get("email") or "").strip().lower()
    password = str(payload.get("password") or "")

    if not EMAIL_REGEX.match(email) or not password:
        raise HTTPException(
            status_code=400, detail="Email and password are required."
        )

    db = read_db()
    user = next(
        (u for u in db["users"] if str(u.get("email") or "").lower() == email),
        None,
    )
    if not user:
        raise HTTPException(
            status_code=404, detail="No account found with this email address."
        )

    if not user.get("passwordHash"):
        prov = str(user.get("provider") or "email").lower()
        provider_map = {
            "google": "Google",
            "apple": "Apple",
            "phone": "Mobile OTP",
        }
        provider_label = provider_map.get(prov, "social")
        raise HTTPException(
            status_code=400,
            detail=f"This email uses {provider_label} sign-in. Please continue with {provider_label}.",
        )

    if not verify_password(password, user["passwordHash"]):
        raise HTTPException(
            status_code=401, detail="Incorrect password. Please try again."
        )

    token = sign_auth_token(user)
    return {"token": token, "user": sanitize_user(user)}


@router.post("/oauth/{provider}")
def oauth_signin(provider: str):
    prov = provider.strip().lower()
    if prov not in ("google", "apple"):
        raise HTTPException(status_code=400, detail="Unsupported OAuth provider.")

    email = (
        "creator.demo@gmail.com" if prov == "google" else "creator.demo@icloud.com"
    )

    db = read_db()
    user = next(
        (u for u in db["users"] if str(u.get("email") or "").lower() == email),
        None,
    )

    if not user:
        user = {
            "id": f"usr_{prov}_{int(time.time() * 1000)}",
            "email": email,
            "phone": "",
            "provider": prov,
            "profile": create_default_profile(),
            "website": create_default_website(),
            "onboardingComplete": False,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        db["users"].append(user)
        write_db(db)

    token = sign_auth_token(user)
    return {
        "token": token,
        "providerLabel": "Google" if prov == "google" else "Apple",
        "user": sanitize_user(user),
    }


@router.post("/phone/send-otp")
def send_phone_otp(payload: dict[str, Any] = Body(default={})):
    country_code = str(payload.get("countryCode") or "+1").strip()
    phone = str(payload.get("phone") or "").strip()
    digits = re.sub(r"\D", "", phone)

    if len(digits) < 7 or len(digits) > 15:
        raise HTTPException(
            status_code=400, detail="Please enter a valid mobile number."
        )

    target = f"{country_code} {phone}".strip()
    db = read_db()
    db["otps"][target] = {
        "code": MOCK_OTP_CODE,
        "expiresAt": int(time.time() * 1000) + 5 * 60 * 1000,
    }
    write_db(db)

    return {
        "target": target,
        "expiresInSeconds": 30,
        "mockCodeHint": MOCK_OTP_CODE,
    }


@router.post("/phone/verify-otp")
def verify_phone_otp(payload: dict[str, Any] = Body(default={})):
    target = str(payload.get("target") or "").strip()
    code = str(payload.get("code") or "").strip()

    if not target or len(code) != 6:
        raise HTTPException(
            status_code=400, detail="Phone target and 6-digit code are required."
        )

    db = read_db()
    record = db["otps"].get(target)
    expected_code = record.get("code") if isinstance(record, dict) else MOCK_OTP_CODE

    if code != expected_code:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid verification code. Enter {MOCK_OTP_CODE} to verify.",
        )

    db["otps"].pop(target, None)

    user = next((u for u in db["users"] if u.get("phone") == target), None)
    if not user:
        user = {
            "id": f"usr_phone_{int(time.time() * 1000)}",
            "email": "",
            "phone": target,
            "provider": "phone",
            "profile": create_default_profile(),
            "website": create_default_website(),
            "onboardingComplete": False,
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        db["users"].append(user)

    write_db(db)
    token = sign_auth_token(user)
    return {"verified": True, "token": token, "user": sanitize_user(user)}


@router.post("/forgot-password")
def forgot_password(payload: dict[str, Any] = Body(default={})):
    email = str(payload.get("email") or "").strip().lower()
    if not EMAIL_REGEX.match(email):
        raise HTTPException(
            status_code=400, detail="Please enter a valid email address."
        )

    db = read_db()
    db["passwordResets"].append(
        {
            "email": email,
            "requestedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    write_db(db)

    return {"email": email, "sent": True}


@router.get("/me")
def get_current_user(auth: dict[str, Any] = AuthDep):
    db = read_db()
    user = next((u for u in db["users"] if u.get("id") == auth["sub"]), None)
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Session expired. Please sign in again.",
        )
    return {"user": sanitize_user(user)}
