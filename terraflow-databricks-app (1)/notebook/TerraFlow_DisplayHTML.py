# Databricks notebook: TerraFlow — Option B (displayHTML, no server)
# ---------------------------------------------------------------------------
# Fastest way to see the page inside Databricks: run this notebook.
# It reads the uploaded HTML file from the workspace and renders it
# in the notebook output with displayHTML().
#
# SETUP
# 1. Upload the whole `terraflow-databricks-app` folder to your workspace,
#    e.g. /Workspace/Users/<you>/terraflow-databricks-app
# 2. Edit HTML_PATH below to match where you uploaded it.
# 3. Run all cells. The page appears below the cell.
#
# NOTES
# - The page is frontend-only: Leaflet, map tiles and Nominatim search are
#   fetched by your browser from unpkg.com / openstreetmap.org, so those
#   sites must be reachable from your browser (not from the cluster).
# - If the map area is blank, allow databricksusercontent.com in your
#   browser / network, and check that unpkg.com is not blocked.
# - This renders the page for viewing/demo. For a shareable URL that other
#   workspace users can open, use Option A (Databricks Apps) instead.
# ---------------------------------------------------------------------------

# Databricks notebook source
HTML_PATH = "/Workspace/Users/<your-username>/terraflow-databricks-app/static/TerraFlow_website.html"

with open(HTML_PATH, "r", encoding="utf-8") as f:
    html = f.read()

print(f"Loaded {len(html):,} characters from {HTML_PATH}")
displayHTML(html)
