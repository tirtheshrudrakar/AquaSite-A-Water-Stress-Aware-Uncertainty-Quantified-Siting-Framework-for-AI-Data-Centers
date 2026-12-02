#
#  TerraFlow: HydroBASINS data folders

import os
import requests
import subprocess
import zipfile
from collections import Counter

WGET_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/120.0.0.0 Safari/537.36"
)

BASE_PATH = "/Volumes/wsasf/default/wsasf_volume/hydrosheds_data"

DOWNLOAD_DIR = f"{BASE_PATH}/downloads"
EXTRACT_DIR = f"{BASE_PATH}/extracted"

for folder in [DOWNLOAD_DIR, EXTRACT_DIR]:
    os.makedirs(folder, exist_ok=True)

print("Storage ready:", BASE_PATH)
print("Downloads:", DOWNLOAD_DIR)
print("Extracted files:", EXTRACT_DIR)

# Download HydroBASINS ZIP files directly into Databricks




datasets = {
    "north_america": (
        "https://data.hydrosheds.org/file/hydrobasins/standard/"
        "hybas_na_lev01-12_v1c.zip"
    ),
    "north_american_arctic": (
        "https://data.hydrosheds.org/file/hydrobasins/standard/"
        "hybas_ar_lev01-12_v1c.zip"
    ),
}

for name, url in datasets.items():
    zip_path = f"{DOWNLOAD_DIR}/{name}.zip"
    temp_path = zip_path + ".part"

    if os.path.exists(zip_path) and os.path.getsize(zip_path) > 0:
        print(f"Already downloaded: {name}")
        continue

    print(f"\nDownloading: {name}")

    try:
        subprocess.run(
            [
                "wget", "--no-check-certificate", "-q",
                f"--user-agent={WGET_UA}",
                "-O", temp_path,
                url,
            ],
            check=True,
            timeout=1800,
        )

        # Move the completed download into place
        os.replace(temp_path, zip_path)

        size_mb = os.path.getsize(zip_path) / (1024 * 1024)
        print(f"Saved: {zip_path}")
        print(f"Size: {size_mb:.2f} MB")

    except Exception:
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise

print("\nAll downloads finished.")# Download HydroBASINS ZIP files directly into Databricks



datasets = {
    "north_america": (
        "https://data.hydrosheds.org/file/hydrobasins/standard/"
        "hybas_na_lev01-12_v1c.zip"
    ),
    "north_american_arctic": (
        "https://data.hydrosheds.org/file/hydrobasins/standard/"
        "hybas_ar_lev01-12_v1c.zip"
    ),
}

for name, url in datasets.items():
    zip_path = f"{DOWNLOAD_DIR}/{name}.zip"
    temp_path = zip_path + ".part"

    if os.path.exists(zip_path) and os.path.getsize(zip_path) > 0:
        print(f"Already downloaded: {name}")
        continue

    print(f"\nDownloading: {name}")

    try:
        subprocess.run(
            [
                "wget", "--no-check-certificate", "-q",
                f"--user-agent={WGET_UA}",
                "-O", temp_path,
                url,
            ],
            check=True,
            timeout=1800,
        )

        # Move the completed download into place
        os.replace(temp_path, zip_path)

        size_mb = os.path.getsize(zip_path) / (1024 * 1024)
        print(f"Saved: {zip_path}")
        print(f"Size: {size_mb:.2f} MB")

    except Exception:
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise

print("\nAll downloads finished.")

# Extract all files from every downloaded HydroBASINS archive

for name in datasets:
    zip_path = f"{DOWNLOAD_DIR}/{name}.zip"
    output_dir = f"{EXTRACT_DIR}/{name}"
    marker = f"{output_dir}/_EXTRACTION_COMPLETE.txt"

    if os.path.exists(marker):
        print(f"Already extracted: {name}")
        continue

    if not os.path.exists(zip_path):
        raise FileNotFoundError(f"Missing archive: {zip_path}")

    os.makedirs(output_dir, exist_ok=True)

    print(f"\nExtracting: {name}")

    with zipfile.ZipFile(zip_path, "r") as archive:
        bad_file = archive.testzip()

        if bad_file:
            raise RuntimeError(
                f"Archive validation failed: {bad_file}"
            )

        members = archive.infolist()
        print("Items in archive:", len(members))

        # Avoid unsafe paths embedded in ZIP entries
        root = os.path.realpath(output_dir)

        for member in members:
            target = os.path.realpath(
                os.path.join(output_dir, member.filename)
            )

            if not (
                target == root
                or target.startswith(root + os.sep)
            ):
                raise RuntimeError(
                    f"Unsafe path in archive: {member.filename}"
                )

        archive.extractall(output_dir)

    # Create marker only after extraction succeeds
    with open(marker, "w", encoding="utf-8") as file:
        file.write("Extraction completed successfully.")

    print(f"Extracted to: {output_dir}")

print("\nExtraction finished for all archives.")

# Count extracted files and group them by extension

for name in datasets:
    folder = f"{EXTRACT_DIR}/{name}"
    counts = Counter()
    total = 0

    for root, dirs, files in os.walk(folder):
        for filename in files:
            if filename == "_EXTRACTION_COMPLETE.txt":
                continue

            total += 1
            extension = os.path.splitext(filename)[1].lower()
            counts[extension or "[no extension]"] += 1

    print(f"\n{name}")
    print("Total extracted files:", total)

    for extension, count in sorted(counts.items()):
        print(f"{extension}: {count}")
