import re
import time
from datetime import datetime, timedelta, timezone
from typing import Any
from fastapi import APIRouter, Body, HTTPException
from fastapi.responses import JSONResponse

from ..security import AuthDep
from ..store import read_db, sanitize_user, write_db

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


def _find_user_index(db: dict[str, Any], user_id: str) -> int:
    return next(
        (i for i, u in enumerate(db["users"]) if u.get("id") == user_id),
        -1,
    )


@router.get("/state")
def get_booking_state(auth: dict[str, Any] = AuthDep):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")
    return {"bookings": db["users"][idx].get("bookings") or None}


@router.put("/settings")
def save_booking_settings(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    bookings.update(
        {
            "settings": payload,
            "hoursConfigured": True,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return {
        "bookings": db["users"][idx]["bookings"],
        "user": sanitize_user(db["users"][idx]),
    }


@router.put("/ai-setup")
def save_ai_setup(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    bookings.update(
        {
            "aiBrandCalls": payload,
            "aiConfigured": bool(payload.get("enabled")),
            "aiSkipped": bool(payload.get("skipped")),
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return {
        "bookings": db["users"][idx]["bookings"],
        "user": sanitize_user(db["users"][idx]),
    }


@router.put("/availability")
def save_availability(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    bookings.update(
        {
            "availabilityConfig": payload,
            "hoursConfigured": True,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return {
        "bookings": db["users"][idx]["bookings"],
        "user": sanitize_user(db["users"][idx]),
    }


@router.post("/requests")
def create_booking_request(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    existing_requests = list(bookings.get("requests") or [])

    tomorrow = datetime.now() + timedelta(days=1)
    default_date_label = tomorrow.strftime("%a, %b ") + str(tomorrow.day)

    new_request = {
        "id": f"req_{int(time.time() * 1000)}",
        "callerName": str(payload.get("callerName") or "Guest Creator").strip(),
        "callerHandle": str(payload.get("callerHandle") or "@guest").strip(),
        "historyNote": "First-time booking",
        "callType": "Voice" if payload.get("callType") == "voice" else "Video",
        "duration": int(payload.get("duration") or 30),
        "dateLabel": str(payload.get("dateLabel") or default_date_label),
        "timeLabel": str(payload.get("timeLabel") or "4:00 – 4:30 PM"),
        "price": float(payload.get("price") or 1500),
        "respondIn": "48h",
        "note": str(payload.get("note") or "").strip(),
        "status": "pending",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }

    bookings.update(
        {
            "requests": [new_request, *existing_requests],
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return JSONResponse(
        status_code=201,
        content={"request": new_request, "bookings": db["users"][idx]["bookings"]},
    )


@router.patch("/requests/{request_id}")
def respond_to_request(
    request_id: str,
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    requests = list(bookings.get("requests") or [])
    upcoming = list(bookings.get("upcomingCalls") or [])

    target = next((r for r in requests if r.get("id") == request_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Booking request not found.")

    action = payload.get("action")
    remaining = [r for r in requests if r.get("id") != request_id]

    if action == "accept":
        date_match = re.match(
            r"^([A-Za-z]{3}).*?(\d{1,2})$", str(target.get("dateLabel") or "")
        )
        next_day = datetime.now() + timedelta(days=1)
        badge_top = (
            date_match.group(1).upper()
            if date_match
            else next_day.strftime("%a").upper()
        )
        badge_num = date_match.group(2) if date_match else str(next_day.day)

        upcoming = [
            {
                "id": f"call_{int(time.time() * 1000)}",
                "callerName": target.get("callerName"),
                "callerHandle": target.get("callerHandle"),
                "callType": target.get("callType"),
                "duration": target.get("duration"),
                "timeRange": target.get("timeLabel"),
                "dateBadgeTop": badge_top,
                "dateBadgeNum": badge_num,
                "price": target.get("price"),
                "timingState": "scheduled",
                "startsInLabel": "Confirmed",
                "note": target.get("note"),
            },
            *upcoming,
        ]

    bookings.update(
        {
            "requests": remaining,
            "upcomingCalls": upcoming,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return {"bookings": db["users"][idx]["bookings"]}


@router.post("/requests/restore")
def restore_request(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    request_item = payload.get("request")
    if not isinstance(request_item, dict) or not request_item.get("id"):
        raise HTTPException(
            status_code=400, detail="Request payload is required."
        )

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    existing = list(bookings.get("requests") or [])
    if not any(r.get("id") == request_item["id"] for r in existing):
        existing = [request_item, *existing]

    bookings.update(
        {
            "requests": existing,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return {"bookings": db["users"][idx]["bookings"]}


@router.post("/upcoming/cancel")
def cancel_upcoming(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    existing = list(bookings.get("upcomingCalls") or [])

    if payload.get("all"):
        next_upcoming = []
    else:
        call_id = payload.get("callId")
        next_upcoming = [c for c in existing if c.get("id") != call_id]

    bookings.update(
        {
            "upcomingCalls": next_upcoming,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return {"bookings": db["users"][idx]["bookings"]}


@router.post("/upcoming/restore")
def restore_upcoming(
    payload: dict[str, Any] = Body(default={}),
    auth: dict[str, Any] = AuthDep,
):
    db = read_db()
    idx = _find_user_index(db, auth["sub"])
    if idx == -1:
        raise HTTPException(status_code=404, detail="User not found.")

    calls = payload.get("calls")
    next_calls = calls if isinstance(calls, list) else []

    current = db["users"][idx]
    bookings = dict(current.get("bookings") or {})
    bookings.update(
        {
            "upcomingCalls": next_calls,
            "updatedAt": datetime.now(timezone.utc).isoformat(),
        }
    )
    db["users"][idx] = {**current, "bookings": bookings}
    write_db(db)

    return {"bookings": db["users"][idx]["bookings"]}
