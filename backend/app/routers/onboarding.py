import re
from typing import Any
from fastapi import APIRouter, Body, HTTPException, Query

from ..security import AuthDep
from ..store import read_db, sanitize_user, write_db

router = APIRouter(prefix="/api/onboarding", tags=["onboarding"])

USERNAME_REGEX = re.compile(r"^[a-zA-Z0-9._]{3,24}$")
RESERVED_USERNAMES = {
    "admin",
    "creators",
    "support",
    "help",
    "official",
    "username",
}


def is_username_taken(
    db: dict[str, Any], username: str, current_user_id: str
) -> bool:
    normalized = username.strip().lstrip("@").lower()
    if not normalized:
        return False
    if normalized in RESERVED_USERNAMES:
        return True
    return any(
        u.get("id") != current_user_id
        and str((u.get("profile") or {}).get("username") or "").lower() == normalized
        for u in db["users"]
    )


@router.get("/check-username")
def check_username(
    username: str = Query(default=""),
    auth: dict[str, Any] = AuthDep,
):
    normalized = username.strip().lstrip("@").lower()
    if not USERNAME_REGEX.match(normalized):
        raise HTTPException(
            status_code=400,
            detail="Use 3–24 letters, numbers, dots, or underscores.",
        )

    db = read_db()
    taken = is_username_taken(db, normalized, auth["sub"])
    return {
        "available": not taken,
        "message": "Username is already taken." if taken else "",
    }


@router.put("/profile")
def update_profile(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = next(
        (i for i, u in enumerate(db["users"]) if u.get("id") == auth["sub"]),
        -1,
    )
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    next_profile = dict(current.get("profile") or {})

    if "avatarUrl" in payload and payload["avatarUrl"] is not None:
        next_profile["avatarUrl"] = str(payload["avatarUrl"])
    if "firstName" in payload and payload["firstName"] is not None:
        next_profile["firstName"] = str(payload["firstName"]).strip()
    if "lastName" in payload and payload["lastName"] is not None:
        next_profile["lastName"] = str(payload["lastName"]).strip()
    if "username" in payload and payload["username"] is not None:
        next_profile["username"] = (
            str(payload["username"]).strip().lstrip("@").lower()
        )

    uname = next_profile.get("username") or ""
    if uname and not USERNAME_REGEX.match(uname):
        raise HTTPException(
            status_code=400,
            detail="Use 3–24 letters, numbers, dots, or underscores for username.",
        )
    if uname and is_username_taken(db, uname, auth["sub"]):
        raise HTTPException(
            status_code=409,
            detail="Username is already taken.",
        )

    db["users"][idx] = {**current, "profile": next_profile}
    write_db(db)

    return {"user": sanitize_user(db["users"][idx])}


@router.put("/website")
def update_website(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = next(
        (i for i, u in enumerate(db["users"]) if u.get("id") == auth["sub"]),
        -1,
    )
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    next_website = dict(current.get("website") or {})

    if payload.get("accentColor"):
        next_website["accentColor"] = str(payload["accentColor"])
    if payload.get("font"):
        next_website["font"] = str(payload["font"])
    if payload.get("layout"):
        next_website["layout"] = str(payload["layout"])
    if "tagline" in payload and payload["tagline"] is not None:
        next_website["tagline"] = str(payload["tagline"])

    db["users"][idx] = {**current, "website": next_website}
    write_db(db)

    return {"user": sanitize_user(db["users"][idx])}


@router.post("/complete")
def complete_onboarding(auth: dict[str, Any] = AuthDep):
    db = read_db()
    idx = next(
        (i for i, u in enumerate(db["users"]) if u.get("id") == auth["sub"]),
        -1,
    )
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    db["users"][idx] = {**db["users"][idx], "onboardingComplete": True}
    write_db(db)

    return {"user": sanitize_user(db["users"][idx])}
