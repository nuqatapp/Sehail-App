"""Puts the approved photo set into the app.

    python3 build_species.py /path/to/photo-set      (needs pillow)

Reads species.json, credits.json and images/ from the set, and writes:
  data/species.json          the words, always inside the app
  data/photo-credits.json    who took each photo and its licence
  assets/species/            one tiny picture for each, always inside the app
  data/species-thumbs.ts     the list of those tiny pictures
  public/photos/             the full photos, served online and downloaded per trip

Each full photo has a piece of its own checksum in its name. A changed photo gets a
new name, so an old copy on a phone can never be mistaken for the new one.
"""
import hashlib
import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageOps

SET = Path(sys.argv[1])
APP = Path(__file__).resolve().parents[2]
REGION_IDS = {"north": "northern-borders", "jizan": "jazan", "baha": "bahah"}
CHANGES = {"resized": "تصغير", "cropped": "قص", "brightened": "تفتيح"}
THUMB = 192
# Where to centre the tiny picture when the middle of the photo is not the best part.
CENTRE = {"black_scorpion_1": (0.5, 0.45), "handal_1": (0.5, 0.85), "datura_1": (0.5, 0.8), "nicotiana_1": (0.5, 0.75),
          "shark_1": (0.75, 0.5), "sea_snake_1": (0.5, 0.6), "hyena_1": (0.6, 0.45), "horned_viper_1": (0.55, 0.2)}


def fresh(folder):
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)
    return folder


def save_json(path, data):
    rows = ",\n".join(json.dumps(r, ensure_ascii=False) for r in data["species"]) if isinstance(data, dict) else None
    if rows is None:
        path.write_text("[\n"+",\n".join(json.dumps(r, ensure_ascii=False) for r in data)+"\n]\n")
    else:
        path.write_text('{"sources": '+json.dumps(data["sources"], ensure_ascii=False, indent=1)+',\n"species": [\n'+rows+"\n]}\n")


def main():
    photos, thumbs = fresh(APP/"public"/"photos"), fresh(APP/"assets"/"species")
    credits = {c["file"]: c for c in json.loads((SET/"credits.json").read_text())}
    sources, species, credit_rows, thumb_lines = {}, [], [], []

    def source(s):
        for key, known in sources.items():
            if known["url"] == s["url"]:
                return key
        key = f"s{len(sources)+1}"
        sources[key] = {"name": s["ar"], "url": s["url"]}
        return key

    for s in json.loads((SET/"species.json").read_text())["species"]:
        files = []
        for n, p in enumerate(s["photos"]):
            raw = (SET/"images"/p["file"]).read_bytes()
            stem = p["file"].rsplit(".", 1)[0]
            digest = hashlib.md5(raw).hexdigest()
            name = f"{stem}.{digest[:8]}.webp"
            (photos/name).write_bytes(raw)
            image = Image.open(SET/"images"/p["file"]).convert("RGB")
            files.append({"file": name, "bytes": len(raw), "md5": digest, "ratio": round(image.width/image.height, 3)})
            c = credits[p["file"]]
            assert c["licence"] in ("CC BY 4.0", "CC0"), c
            credit_rows.append({"file": name, "species": s["id"], "author": c["author"], "licence": c["licence"],
                                "licenceUrl": c["licence_url"], "page": c["source_page"], "from": c["source"],
                                "changes": [CHANGES[x] for x in c["changes"]]})
            if n == 0:
                tiny = ImageOps.fit(image, (THUMB, THUMB), Image.LANCZOS, centering=CENTRE.get(stem, (0.5, 0.5)))
                tiny.save(thumbs/f"{s['id']}.webp", "WEBP", quality=62, method=6)
                thumb_lines.append(f'  {s["id"]}: require("../assets/species/{s["id"]}.webp"),')
        species.append({
            "id": s["id"], "appId": s["app_id"], "kind": s["kind"], "name": s["name_ar"], "otherName": s["other_name_ar"],
            "scientific": s["scientific"], "habitats": s["habitats"], "regions": [REGION_IDS.get(r, r) for r in s["regions"]],
            "danger": s["danger_level"], "about": s["danger_ar"], "firstStep": s["first_step_ar"], "note": s["note_ar"],
            "sources": [source(x) for x in s["sources"]], "firstStepSources": [source(x) for x in s["first_step_sources"] or []],
            "photos": files})
    save_json(APP/"data"/"species.json", {"sources": sources, "species": species})
    save_json(APP/"data"/"photo-credits.json", credit_rows)
    (APP/"data"/"species-thumbs.ts").write_text(
        "/** Tiny pictures that ship inside the app. Made by scripts/data/build_species.py. */\n"
        "export const SPECIES_THUMBS: Record<string, number | undefined> = {\n"+"\n".join(thumb_lines)+"\n};\n")
    total = lambda folder: sum(f.stat().st_size for f in folder.iterdir())
    print(len(species), "species,", len(credit_rows), "photos,", total(photos), "bytes online,", total(thumbs), "bytes of tiny pictures inside")


if __name__ == "__main__":
    main()
