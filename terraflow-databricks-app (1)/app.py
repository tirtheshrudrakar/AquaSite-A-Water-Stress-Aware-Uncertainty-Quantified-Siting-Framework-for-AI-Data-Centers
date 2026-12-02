"""
TerraFlow — Databricks Apps wrapper (NO Streamlit).

TerraFlow_website.html is a self-contained, frontend-only page:
all CSS is inline, all JS is inline, and the only external calls are
made by the *browser* (not by this server):
  - Leaflet CSS/JS from unpkg.com
  - map tiles from tile.openstreetmap.org
  - place search from nominatim.openstreetmap.org
There is no Python backend logic to port — this FastAPI app simply
serves the exact uploaded HTML file at `/`, plus a health endpoint
Databricks can use to check the app is up.

Run locally:  uvicorn app:app --host 0.0.0.0 --port 8000
Databricks:   app.yaml runs exactly that command (port 8000).

Login/register: /login and /register serve themed auth pages (same
TerraFlow tokens, animated bubble canvas, droplet progress gauge).
POST /api/auth/register and POST /api/auth/login use auth.py — a demo
JSON user store with salted PBKDF2 hashes; sessions are in-memory
bearer tokens. TerraFlow_website.html itself is NOT modified.
"""
from __future__ import annotations

import os
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import auth as auth_store

BASE = Path(__file__).parent
HTML_FILE = BASE / "static" / "TerraFlow_website.html"
LOGIN_FILE = BASE / "static" / "login.html"
REGISTER_FILE = BASE / "static" / "register.html"

app = FastAPI(title="TerraFlow | Environmental Intelligence", version="1.1.0")
app.mount("/static", StaticFiles(directory=BASE / "static"), name="static")


class RegisterBody(BaseModel):
    name: str = ""
    email: str = ""
    password: str = ""
    confirm: str = ""
    terms: bool = False


class LoginBody(BaseModel):
    email: str = ""
    password: str = ""
    remember: bool = False


@app.get("/api/health")
def health():
    return {"ok": True, "page": "TerraFlow", "html_bytes": HTML_FILE.stat().st_size}


@app.post("/api/auth/register")
def api_register(body: RegisterBody):
    if body.password != body.confirm:
        raise HTTPException(status_code=400, detail="Passwords do not match.")
    if not body.terms:
        raise HTTPException(status_code=400, detail="Please accept the terms to create an account.")
    user, error = auth_store.register(body.name, body.email, body.password)
    if error:
        raise HTTPException(status_code=400, detail=error)
    return {"name": user["name"], "email": user["email"], "token": auth_store.create_session(user)}


@app.post("/api/auth/login")
def api_login(body: LoginBody):
    user, error = auth_store.login(body.email, body.password)
    if error:
        raise HTTPException(status_code=401, detail=error)
    return {"name": user["name"], "email": user["email"], "token": auth_store.create_session(user)}


@app.get("/api/auth/me")
def api_me(authorization: str | None = Header(default=None)):
    token = authorization.removeprefix("Bearer ").strip() if authorization else None
    user = auth_store.get_session_user(token)
    if not user:
        raise HTTPException(status_code=401, detail="Not signed in.")
    return user


@app.get("/login")
def login_page():
    return FileResponse(LOGIN_FILE, media_type="text/html")


@app.get("/register")
def register_page():
    return FileResponse(REGISTER_FILE, media_type="text/html")


@app.get("/")
def index():
    # Serves the uploaded file verbatim — no edits, no templating.
    return FileResponse(HTML_FILE, media_type="text/html")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.environ.get("PORT", "8000")))
