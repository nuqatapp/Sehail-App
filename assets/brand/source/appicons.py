from final import *
import io
from PIL import Image
A='../..'
N=3
def png(svg,w): return Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(),output_width=w)))
def mark(scale,mode='gold'):
    m=inner(N,mode); return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DF()}<g transform="translate({512*(1-scale)},{512*(1-scale)}) scale({scale})">{m}</g></svg>'
png(icon_svg(N,True,.95),1024).convert('RGB').save(f'{A}/images/icon.png',optimize=True)
png(icon_svg(N,True,.95),48).convert('RGB').save(f'{A}/images/favicon.png',optimize=True)
png(mark(.62),1024).save(f'{A}/images/android-icon-foreground.png',optimize=True)
png(mark(.62,'white'),1024).save(f'{A}/images/android-icon-monochrome.png',optimize=True)
png(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DEFS}<rect width="1024" height="1024" fill="url(#night)"/></svg>',1024).convert('RGB').save(f'{A}/images/android-icon-background.png',optimize=True)
png(mark(.55),1024).save(f'{A}/images/splash-icon.png',optimize=True)
