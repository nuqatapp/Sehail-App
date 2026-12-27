"""
Makes every logo file the app needs from Areej's logo.

    python3 trace_logo.py     finds the shapes in her picture, writes logo.json
    python3 make_files.py     writes the vector files, the phone icons and logoPaths.ts

Needs: numpy, pillow, scikit-image, cairosvg.
"""
import io
import json
from pathlib import Path

import cairosvg
from PIL import Image

HERE = Path(__file__).resolve().parent
BRAND = HERE.parent
IMAGES = BRAND.parent / "images"
APP = BRAND.parent.parent
PARTS = json.loads((HERE / "logo.json").read_text())

# The gold drawing sits in this box inside the 1024 x 1024 picture.
LEFT, TOP, RIGHT, BOTTOM = 241, 140, 783, 849
# Her picture has a wide empty border. The app's square cuts some of it, so the star is
# easy to see at icon size. The drawing itself is the same.
SIDE = 880
TILE = (round((LEFT+RIGHT-SIDE)/2), round((TOP+BOTTOM-SIDE)/2), SIDE, SIDE)


def drawing(flat=None):
    """The gold star. `flat` paints it in one colour instead of gold."""
    if flat:
        return "".join(f'<path fill="{flat}" fill-rule="evenodd" d="{p["path"]}"/>' for p in PARTS)
    defs, shapes = "", ""
    for p in PARTS:
        stops = "".join(f'<stop offset="{i/4}" stop-color="{c}"/>' for i, c in enumerate(p["stops"]))
        defs += (f'<linearGradient id="{p["name"]}" gradientUnits="userSpaceOnUse" x1="{p["x1"]}" y1="{p["y1"]}" '
                 f'x2="{p["x2"]}" y2="{p["y2"]}">{stops}</linearGradient>')
        shapes += f'<path fill="url(#{p["name"]})" fill-rule="evenodd" d="{p["path"]}"/>'
    return f"<defs>{defs}</defs>{shapes}"


def svg(inside, box="0 0 1024 1024"):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">{inside}</svg>\n'


def centred(scale, flat=None):
    """The star alone, in the middle of a see-through square."""
    cx, cy = (LEFT+RIGHT)/2, (TOP+BOTTOM)/2
    return svg(f'<g transform="translate({512-cx*scale:.2f} {512-cy*scale:.2f}) scale({scale})">{drawing(flat)}</g>')


def picture(source, size=1024):
    return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=source.encode(), output_width=size, output_height=size)))


def main():
    (BRAND/"sehail-logo.svg").write_text(svg('<rect width="1024" height="1024"/>'+drawing()))
    (BRAND/"sehail-star.svg").write_text(svg(drawing(), f"{LEFT} {TOP} {RIGHT-LEFT} {BOTTOM-TOP}"))

    tile = svg('<rect width="1024" height="1024"/>'+drawing(), " ".join(map(str, TILE)))
    picture(tile).convert("RGB").save(IMAGES/"icon.png", optimize=True)
    picture(tile, 48).convert("RGB").save(IMAGES/"favicon.png", optimize=True)

    # Android cuts icons into circles, so the star stays inside the safe middle.
    picture(centred(0.84)).save(IMAGES/"android-icon-foreground.png", optimize=True)
    picture(centred(0.84, "#FFFFFF")).save(IMAGES/"android-icon-monochrome.png", optimize=True)
    Image.new("RGB", (1024, 1024), "#000000").save(IMAGES/"android-icon-background.png", optimize=True)
    picture(centred(0.7)).save(IMAGES/"splash-icon.png", optimize=True)

    parts = json.dumps(PARTS, indent=2)
    (APP/"components"/"brand"/"logoPaths.ts").write_text(f'''/**
 * Areej's gold star, as vector shapes traced from her own picture.
 * Made by assets/brand/source/make_files.py. Do not edit the numbers by hand.
 */

export interface LogoPart {{
  name: string;
  path: string;
  /** Where this part's gold starts and ends, and its colours in between. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stops: string[];
}}

/** The black square of the app icon, and the smaller box that the star itself fills. */
export const TILE_BOX = {{ x: {TILE[0]}, y: {TILE[1]}, width: {SIDE}, height: {SIDE} }};
export const STAR_BOX = {{ x: {LEFT}, y: {TOP}, width: {RIGHT-LEFT}, height: {BOTTOM-TOP} }};

export const LOGO_PARTS: LogoPart[] = {parts};
''')


if __name__ == "__main__":
    main()
