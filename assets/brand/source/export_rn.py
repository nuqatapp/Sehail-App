from final import *
import sin3,re
OUT='../../..'
o1=star(512,392,318,560,20)
def polys():
    i=star(512,392,196,0); g,a=text_path('fonts/Alexandria.ttf','S',700,215); s=shift(g[0][0],512-a/2,819)
    st2=star(512,404,330,540,30)
    v=re.findall(r'd="([^"]+)"',sin3.S())
    w4,_,_=word_d(440,512-(1932-25)*440/2000,712)
    # wide name on its own tight box
    ww,wd,top=word_d(300,0,0)
    return i,s,st2,v,w4,ww,wd,top
i,s,st2,v,w4,ww,wd,top=polys()
wh=round(wd,1); 
import json
ts=f'''/**
 * Sehail logo drawings, as vector paths. Generated from assets/brand/source.
 * Marks are drawn on a 1024 x 1024 square; the name has its own box.
 * Do not edit the numbers by hand: change the source and export again.
 */

export type LogoOption = 1 | 2 | 3 | 4;

/** 1. Areej's star, with a thicker line and the S kept. */
export const STAR_LINE = {json.dumps(o1+i)};
export const STAR_LINE_S = {json.dumps(s)};

/** 2. Solid star with light and dark sides. */
export const STAR_SOLID = {json.dumps(st2)};
export const STAR_SOLID_LIGHT =
  "M512 404L112 4H512ZM512 404L912 4V404ZM512 404L912 804V1104H512ZM512 404L112 804V404Z";

/** 3. The letter sin as dunes and a valley, with Suhail above it. */
export const VALLEY = {json.dumps(v[0])};
export const VALLEY_STAR = {json.dumps(v[1])};

/** 4. The name, with the star on the lam. */
export const NAME_IN_ICON = {json.dumps(' '.join(w4))};

/** The name on its own, for headers and the opening screen. */
export const NAME = {json.dumps(' '.join(ww))};
export const NAME_BOX = {{ x: 0, y: {round(top,1)}, width: {wh}, height: {round(62-top,1)} }};
'''
open(f'{OUT}/components/brand/logoPaths.ts','w').write(ts)
svgtest=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {round(top,1)} {wh} {round(62-top,1)}"><rect y="-400" width="900" height="600" fill="#062A1C"/><path d="{" ".join(ww)}" fill="#EFCF7E"/></svg>'
cairosvg.svg2png(bytestring=svgtest.encode(),write_to='name.png',output_width=700); print(wh,top)
