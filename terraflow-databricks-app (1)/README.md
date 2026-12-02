# TerraFlow in Databricks — code + how to run it

Your uploaded file, `TerraFlow_website.html` (27,279 bytes), is the code.
It is a **single, self-contained HTML file**: all CSS and JS are inline.
There is no Python backend in it and none is needed — the calculators
(water, cooling, energy/carbon, basin, Monte Carlo demo), the Leaflet
maps and the page navigation all run in the browser.

This bundle just wraps that exact file — copied verbatim, md5-verified —
so Databricks can serve it. No Streamlit anywhere.

## What is in this bundle

| File | What it is |
|---|---|
| `static/TerraFlow_website.html` | **Your uploaded file, unchanged.** The whole app. |
| `app.py` | Tiny FastAPI server: serves that file at `/`, plus `/api/health`. No logic, no edits to the HTML. Also serves the login/register pages and the demo auth API (see below). |
| `auth.py` | Demo auth store: salted PBKDF2 password hashes in `data/users.json`, in-memory session tokens. |
| `static/login.html` / `static/register.html` | Login and register pages in the exact TerraFlow theme (same colours, Inter, brand). Animated bubble canvas, drifting gradient blobs, droplet gauge that fills as you complete the form, sliding Sign in / Create account tab, floating labels, password strength meter, ripple submit button that morphs into a success check. |
| `static/auth.css` / `static/auth.js` | Shared styles and behaviour for the two auth pages. |
| `app.yaml` | Databricks Apps start command: `uvicorn app:app --host 0.0.0.0 --port 8000` |
| `requirements.txt` | `fastapi==0.115.0`, `uvicorn[standard]==0.30.6` |
| `databricks.yml` | Optional Asset Bundle (edit `host:` and the source path first) |
| `notebook/TerraFlow_DisplayHTML.py` | Option B: render the page inside a notebook with `displayHTML()` |

## What the page does (from the file itself)

10 pages in the left nav: Overview, Global Explorer, Water Intelligence,
Climate & Cooling, Energy & Carbon, Site Optimisation, Uncertainty Lab,
Basin Simulator, Data Sources, Methodology.

- **6 sample sites** (illustrative stress values): Phoenix 0.82, Singapore
  0.68, Stockholm 0.18, Chennai 0.72, Reykjavik 0.12, Cape Town 0.76,
  each with a 12-month stress profile.
- **Calculators (client-side JS):** direct water = IT energy × WUE;
  facility energy = IT energy × PUE; emissions = facility energy × grid
  carbon intensity; basin ratio = (existing + new demand) ÷ capacity.
- **Global Explorer:** search via Nominatim (OpenStreetMap), or click the
  map, or type coordinates; save candidate locations in the browser session.
- **Methodology tabs:** TWCI, WSEI, direct/indirect water, PUE & carbon,
  Pareto, Monte Carlo — formulas shown, with the page itself labelling
  values as illustrative/demo.

## Option A — Databricks Apps (recommended: a real shareable URL)

1. In Databricks, upload this whole `terraflow-databricks-app` folder to
   your workspace, e.g. `/Workspace/Users/<you>/terraflow-databricks-app`
   (or push it to GitHub and use Git folders).
2. Left sidebar → **Compute → Apps → Create app**.
3. Name it `terraflow`, select that folder as the source, click **Deploy**.
   Databricks reads `app.yaml`, installs `requirements.txt`, and runs
   uvicorn on port 8000.
4. Open the app URL Databricks gives you. You should see the TerraFlow
   sidebar and the Overview map.
5. Check health at `<app-url>/api/health` — it should return
   `{"ok": true, "page": "TerraFlow", "html_bytes": 27279}`.

CLI alternative (Databricks CLI configured):

```bash
databricks apps create terraflow
databricks apps deploy terraflow \
  --source-code-path /Workspace/Users/<you>/terraflow-databricks-app
databricks apps get terraflow   # shows the URL
```

## Option B — Notebook displayHTML (fastest, 2 minutes, no server)

1. Upload the folder as in Option A, step 1.
2. In Databricks, create a notebook and paste in
   `notebook/TerraFlow_DisplayHTML.py`.
3. Edit the `HTML_PATH` line to your uploaded path.
4. Run all cells — the TerraFlow page renders in the notebook output.

This is for viewing/demo only. For a URL other people can open, use
Option A.

## Option C — Local test (before uploading)

```bash
cd terraflow-databricks-app
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8000
# open http://localhost:8000
```

Or, with no Python at all, just double-click `TerraFlow_website.html`
in your browser — it works as a plain file, since everything is
client-side.

## What needs the internet (from your browser, not Databricks)

- Leaflet CSS/JS: `unpkg.com/leaflet@1.9.4`
- Map tiles: `tile.openstreetmap.org`
- Place search: `nominatim.openstreetmap.org`

If the map is blank, those sites are blocked from your browser/network.
The calculators and all other pages still work without them.

## Honest limits — read before using this for real decisions

- **All site values are illustrative/demo**, as the page itself says
  ("DEMO ENVIRONMENT", "Sample values are illustrative"). The 6 stress
  numbers, monthly profiles, and the Monte Carlo / optimisation outputs
  are not sampled model results and not real Aqueduct data.
- The "Site Optimisation" page does **not** run a real Pareto optimiser
  — it only records which objectives you ticked. The "Uncertainty Lab"
  Monte Carlo is a fixed ±% band around 1.20 ML, not a simulation.
- The search uses Nominatim with a limit of 1 result and no API key;
  it can be slow or rate-limited on heavy use.
- To make this a real siting tool, replace the 6 hard-coded sample
  sites in the HTML's `samples` array with WRI Aqueduct monthly stress,
  and wire the calculators to the engine in the earlier
  `water-siting-databricks-app` (seasonal stress, TWCI, two-basin
  accounting, real Pareto + Monte Carlo) instead of the demo formulas.

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| App shows 502 / won't start | Check Apps → Logs; usually a bad `app.yaml` indent or missing `requirements.txt`. This bundle was tested locally (see below). |
| Page loads, map is blank | unpkg.com or OSM tiles blocked in your browser/network; allow them, or download Leaflet locally. |
| Search says "unavailable" | Nominatim unreachable / rate-limited — click the map or type coordinates instead. |
| displayHTML shows a blank frame | Allow `databricksusercontent.com`; re-run the cell. |
| File > 10 MB | Not an issue here — the HTML is 27 KB. Keep large GeoJSON/rasters in a Volume, not in the app folder. |

## Login & register (added 2026-11-26)

Open `<app-url>/login` or `<app-url>/register`. They use the same
TerraFlow theme as the main page — same greens, same Inter type, same
brand — and the main page itself is untouched (same file, same md5).

- **Animations:** rising bubble canvas with mouse parallax, drifting
  gradient blobs, a water-droplet gauge that fills as fields are
  completed, staggered card entrance, subtle 3D tilt on the card,
  floating labels, a sliding tab between Sign in / Create account,
  password strength meter, ripple on the submit button that morphs
  into a drawn checkmark on success, shake + toast on errors.
  Respects `prefers-reduced-motion`.
- **API:** `POST /api/auth/register` `{name, email, password, confirm,
  terms}`, `POST /api/auth/login` `{email, password, remember}`,
  `GET /api/auth/me` with `Authorization: Bearer <token>`.
  Wrong password → 401, duplicate email → 400.
- **Storage:** accounts are saved in `data/users.json` inside the app
  folder, created on first registration. Passwords are stored only as
  salted PBKDF2-HMAC-SHA256 hashes — never plaintext. Sessions are
  random tokens kept in memory (they do not survive an app restart;
  users just sign in again).
- **Demo only:** no email verification, no password reset, no rate
  limiting. The "Continue with Google" and "Forgot password?" buttons
  show a toast saying they are not connected. Do not use this for
  real accounts.

## Local test (done 2026-11-10)

`python -m py_compile app.py` OK. Served with uvicorn on
127.0.0.1:8001: `/` returned 200 with the TerraFlow title and the
6 sample sites; `/api/health` returned `ok: true, html_bytes: 27279`.

## Local test — auth (done 2026-11-26)

Same server, port 8001: `/` still returned 200, 27,279 bytes,
md5 `b15adce80bcbcae77dd4e072ed8d3bd0` (unchanged). `/login` and
`/register` returned 200 with their pages; `/static/auth.css` and
`/static/auth.js` returned 200. Register → 200 + token; duplicate
register → 400; login with wrong password → 401; login correct →
200 + token; `/api/auth/me` with token → 200, without → 401.
Stored record contains only `name`, `email`, `salt`,
`password_hash` — no plaintext password. Test account and venv
removed after testing.
