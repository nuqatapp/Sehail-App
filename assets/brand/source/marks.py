"""Sehail logo directions, drawn as clean vectors on a 1024 square."""
from shape import text_path
import cairosvg
GOLD='url(#g)'
DEFS='''<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBF0C4"/><stop offset=".5" stop-color="#EFCF7E"/><stop offset="1" stop-color="#D9A94A"/></linearGradient>
<linearGradient id="lite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1C2"/><stop offset="1" stop-color="#F0C868"/></linearGradient>
<linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E2B458"/><stop offset="1" stop-color="#B98532"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03150F"/><stop offset=".55" stop-color="#06402A"/><stop offset="1" stop-color="#0B7043"/></linearGradient>
<linearGradient id="green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A7A44"/><stop offset="1" stop-color="#00552B"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F7DC8C" stop-opacity=".38"/><stop offset="1" stop-color="#F7DC8C" stop-opacity="0"/></radialGradient>
</defs>'''
def star(cx,cy,R,tail=0,neck=18,rr=1.26):
    """Four-point star with circular curved-in sides (radius rr*R), as in Areej's drawing.
    tail: length of the long lower ray from the centre (0 = symmetric). neck: half width where the tail starts."""
    r=R*rr
    if not tail:
        return f"M{cx} {cy-R}A{r:.1f} {r:.1f} 0 0 0 {cx+R} {cy}A{r:.1f} {r:.1f} 0 0 0 {cx} {cy+R}A{r:.1f} {r:.1f} 0 0 0 {cx-R} {cy}A{r:.1f} {r:.1f} 0 0 0 {cx} {cy-R}Z"
    # y where the lower arc is `neck` away from the axis: circle centre (k,k), radius r
    import math
    k=(R+math.sqrt(2*r*r-R*R))/2
    y=k-math.sqrt(r*r-(k-neck)**2)
    return (f"M{cx} {cy-R}A{r:.1f} {r:.1f} 0 0 0 {cx+R} {cy}A{r:.1f} {r:.1f} 0 0 0 {cx+neck} {cy+y:.1f}"
            f"L{cx} {cy+tail}L{cx-neck} {cy+y:.1f}A{r:.1f} {r:.1f} 0 0 0 {cx-R} {cy}A{r:.1f} {r:.1f} 0 0 0 {cx} {cy-R}Z")
def glyph(txt,font,w,size,cx,base,fill=GOLD,dx=0):
    g,a=text_path(f'fonts/{font}.ttf',txt,w,size)
    return f'<g transform="translate({cx-a/2+dx:.1f},{base})" fill="{fill}">'+''.join(f'<path d="{d}"/>' for d,_,_ in g)+'</g>'

def A():
    """Her star, kept as she gave it, line made thicker."""
    o=star(512,392,318,0,rr=1.26); i=star(512,392,196,0,rr=1.26)
    t="M494 690H530L512 936Z"
    return (f'<path d="{star(512,392,318,560,20)}{i}" fill="{GOLD}" fill-rule="evenodd" clip-path="url(#ca)"/>'
            '<clipPath id="ca"><path d="M0 0H1024V640H0ZM0 846H1024V1024H0Z"/></clipPath>'
            +glyph('S','Alexandria',700,215,512,819))
def B():
    """Solid star, light and shade like a compass needle, long tail, no letter."""
    cx,cy=512,404
    st=star(cx,cy,330,540,30)
    # facets meet at the centre: each ray has a light and a dark side
    lit=f"M{cx} {cy}L{cx-600} {cy}L{cx} {cy-600}Z M{cx} {cy}L{cx+600} {cy}L{cx} {cy+900}Z"
    return (f'<clipPath id="cb"><path d="{st}"/></clipPath><g clip-path="url(#cb)"><rect width="1024" height="1024" fill="url(#dark)"/>'
            f'<path d="M{cx} {cy}L{cx-400} {cy-400}L{cx} {cy-400}ZM{cx} {cy}L{cx+400} {cy-400}H{cx+400}V{cy}ZM{cx} {cy}L{cx+400} {cy+400}V{cy+700}H{cx}ZM{cx} {cy}L{cx-400} {cy+400}V{cy}Z" fill="url(#lite)"/></g>')
def C():
    """Suhail low on the horizon: the tail points down to the dunes."""
    cx,cy=512,372
    return (f'<circle cx="{cx}" cy="{cy}" r="420" fill="url(#glow)"/>'
     f'<path d="{star(cx,cy,268,430,24)}" fill="{GOLD}"/>'
     '<path d="M0 846C200 730 340 730 512 802C700 880 850 830 1024 742V1024H0Z" fill="#C8963F"/>'
     '<path d="M0 846C200 730 340 730 512 802C440 880 300 930 180 1024H0Z" fill="#F2D07C"/>')
def word_parts(size):
    return text_path('fonts/ReemKufi.ttf','سهيل',600,size)
def D():
    """The name itself: the upright of the lam is the star's long tail."""
    size=430; g,a=word_parts(size); k=size/1000
    xc=(318.33+445)/2*k            # centre of the lam upright
    x0=512-(25+1932)/2*k; base=706
    out=''.join(f'<path d="{d}"/>' for d,_,_ in g)
    lx=x0+xc; top=base-800*k
    return f'<g transform="translate({x0:.1f},{base})" fill="{GOLD}">{out}</g><path d="{star(round(lx,1),round(top-30,1),150,300,27)}" fill="{GOLD}"/>'
def word(size,cx,base,fill=GOLD,font='ReemKufi',w=600):
    """سهيل with the star on the lam: the lam's upright is the star's long tail."""
    g,a=text_path(f'fonts/{font}.ttf','سهيل',w,size)
    return g,a
BG={'A':'#000','B':'url(#green)','C':'url(#night)','D':'url(#green)'}
F={'A':A,'B':B,'C':C,'D':D}
def svg(m,bg,size=1024,extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">{DEFS}'+(f'<rect width="{size}" height="{size}" fill="{bg}"/>' if bg else '')+m+extra+'</svg>'
if __name__=='__main__':
    for n in F:
        open(f'{n}.svg','w').write(svg(F[n](),BG[n])); cairosvg.svg2png(url=f'{n}.svg',write_to=f'{n}.png',output_width=512)
