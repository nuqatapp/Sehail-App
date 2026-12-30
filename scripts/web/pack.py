"""
Packs the web test version into one zip, ready to drop on Netlify.

Why this is needed:
- Netlify skips every folder called "node_modules", and Expo puts the fonts in
  one. They are moved to "vendor", and the app's code is pointed there.
- The full photos (5 MB) stay out of the zip to keep the upload small. Netlify
  passes them on from this public repo, at one fixed commit, under the test
  site's own address. After changing a photo, push it and pack again.

Use:
  npx expo export -p web --output-dir <export folder>
  python3 scripts/web/pack.py <export folder> <new zip file> <40-letter commit>
"""
import json
import re
import sys
import zipfile
from pathlib import Path

PHOTOS = "https://raw.githubusercontent.com/nuqatapp/sehail-app/{commit}/public/photos/:splat"
MOVED = ("assets/node_modules/", "assets/vendor/")
TEXT_FILES = {".js", ".css", ".html", ".json"}


def main(export: Path, target: Path, commit: str) -> None:
    if not re.fullmatch(r"[0-9a-f]{40}", commit):
        sys.exit("The commit must be the full 40 letters and digits.")
    files: dict[str, bytes] = {}
    for path in sorted(export.rglob("*")):
        name = path.relative_to(export).as_posix()
        if path.is_dir() or name.startswith("photos/"):
            continue
        data = path.read_bytes()
        if path.suffix in TEXT_FILES:
            data = data.replace(MOVED[0].encode(), MOVED[1].encode())
        files[name.replace(*MOVED)] = data

    left = [name for name in files if "node_modules" in name]
    if left:
        sys.exit(f"Netlify would skip these files: {left[:3]}")

    # Small files that public/sw.js saves on the first visit, for use offline.
    offline = [f"/{name}" for name in files if name.startswith("assets/")]
    files["offline-files.json"] = json.dumps(offline).encode()
    files["_redirects"] = (
        f"/photos/* {PHOTOS.format(commit=commit)} 200\n"
        "/* /index.html 200\n"
    ).encode()

    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as out:
        for name, data in files.items():
            out.writestr(name, data)
    print(f"{target}: {len(files)} files, {target.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
