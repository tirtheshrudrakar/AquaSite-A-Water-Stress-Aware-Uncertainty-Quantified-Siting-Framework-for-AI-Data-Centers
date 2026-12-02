"""Demo auth store for TerraFlow login/register.

Accounts live in ``data/users.json`` inside the app folder — a plain JSON
file, created on first registration. Passwords are never stored in
plaintext: each password is hashed with PBKDF2-HMAC-SHA256 and a random
per-user salt. Sessions are random bearer tokens kept in memory only
(they do not survive an app restart; users simply sign in again).

This is a DEMO, not production auth: no email verification, no password
reset, no rate limiting. Do not use it for real accounts.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
from pathlib import Path

BASE = Path(__file__).parent
DATA_DIR = BASE / "data"
USERS_FILE = DATA_DIR / "users.json"

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")

# token -> {"name": ..., "email": ...}
_sessions: dict[str, dict] = {}


def _load() -> dict:
    try:
        return json.loads(USERS_FILE.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def _save(users: dict) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    tmp = USERS_FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(users, indent=2), encoding="utf-8")
    os.replace(tmp, USERS_FILE)


def _hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000
    ).hex()


def register(name: str, email: str, password: str) -> tuple[dict | None, str | None]:
    """Returns (user, error). user is None when error is set."""
    name, email = (name or "").strip(), (email or "").strip().lower()
    if not name:
        return None, "Please enter your full name."
    if not EMAIL_RE.match(email):
        return None, "Enter a valid email address."
    if len(password) < 8:
        return None, "Password must be at least 8 characters."
    users = _load()
    if email in users:
        return None, "An account with this email already exists. Try signing in instead."
    salt = secrets.token_hex(16)
    users[email] = {
        "name": name,
        "email": email,
        "salt": salt,
        "password_hash": _hash_password(password, salt),
    }
    _save(users)
    return {"name": name, "email": email}, None


def login(email: str, password: str) -> tuple[dict | None, str | None]:
    """Returns (user, error). user is None when error is set."""
    email = (email or "").strip().lower()
    users = _load()
    user = users.get(email)
    if not user or _hash_password(password, user["salt"]) != user["password_hash"]:
        return None, "Email or password is incorrect."
    return {"name": user["name"], "email": user["email"]}, None


def create_session(user: dict) -> str:
    token = secrets.token_urlsafe(32)
    _sessions[token] = user
    return token


def get_session_user(token: str | None) -> dict | None:
    if not token:
        return None
    return _sessions.get(token)
