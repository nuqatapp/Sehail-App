"""Builds the four Sehail logo options, all sizes, and the comparison sheet."""
import re,os,math,cairosvg
from shape import text_path
from marks import star,DEFS
import sin3
def shift(d,dx,dy,k=1):
    out=[];i=0
    for t in re.findall(r'[A-Za-z]|-?\d+\.?\d*',d):
        if t.isalpha(): out.append(t); i=0
        else: out.append(f"{float(t)*k+(dx if i%2==0 else dy):.1f}"); i+=1
    return ' '.join(out)
def grad(x0,y0,x1,y1,kind='gold'):
    st={'gold':('#FBF0C4','#EFCF7E','#D9A94A'),'deep':('#C99A3B','#B07F27','#8E6418')}[kind]
    return f'<linearGradient id="G{kind}" gradientUnits="userSpaceOnUse" x1="{x0}" y1="{y0}" x2="{x1}" y2="{y1}"><stop offset="0" stop-color="{st[0]}"/><stop offset=".5" stop-color="{st[1]}"/><stop offset="1" stop-color="{st[2]}"/></linearGradient>'
def txt(s,font,w,size,x,y,fill,anchor='m',op=1):
    g,a=text_path(f'fonts/{font}.ttf',s,w,size)
    x0={'m':x-a/2,'s':x,'e':x-a}[anchor]
    return f'<g fill="{fill}" fill-opacity="{op}">'+''.join(f'<path d="{shift(d,x0,y)}"/>' for d,_,_ in g if d)+'</g>'
# --- marks: each returns inner svg in a 1024 box, using fill F ---
def m1(F):
    o=star(512,392,318,560,20); i=star(512,392,196,0)
    g,a=text_path('fonts/Alexandria.ttf','S',700,215)
    s=shift(g[0][0],512-a/2,819)
    return f'<clipPath id="ca"><path d="M0 0H1024V640H0ZM0 846H1024V1024H0Z"/></clipPath><path clip-path="url(#ca)" d="{o}{i}" fill="{F}" fill-rule="evenodd"/><path d="{s}" fill="{F}"/>'
def m2(F,F2=None):
    cx,cy=512,404; st=star(cx,cy,330,540,30)
    lit=f"M{cx} {cy}L{cx-400} {cy-400}H{cx}ZM{cx} {cy}L{cx+400} {cy-400}V{cy}ZM{cx} {cy}L{cx+400} {cy+400}V{cy+700}H{cx}ZM{cx} {cy}L{cx-400} {cy+400}V{cy}Z"
    if F2 is None: return f'<path d="{st}" fill="{F}"/>'
    return f'<clipPath id="cb"><path d="{st}"/></clipPath><g clip-path="url(#cb)"><rect width="1024" height="1024" fill="{F2}"/><path d="{lit}" fill="{F}"/></g>'
def m3(F):
    s=sin3.S(); return s.replace('url(#g)',F)
def word_d(size,x,base):
    """name in one path: star sits on the lam. x = left edge."""
    g,a=text_path('fonts/ReemKufi.ttf','سهيل',600,1000); k=size/1000
    x0=x-25*k; parts=[]
    for d,_,_ in g: parts.append(shift(d,x0,base,k))
    lx=x0+(318.33+445)/2*k; top=base-800*k; R=150*size/430
    st=star(round(lx,1),round(top-.07*size,1),round(R,1),round(300*size/430,1),round(27*size/430,1))
    w=(1932-25)*k
    return parts+[st], w, top-.07*size-R   # paths, width, top y
def m4(F,size=440):
    p,w,t=word_d(size,512-(1932-25)*size/2000,712)
    return ''.join(f'<path d="{d}" fill="{F}"/>' for d in p)
OPT={1:('Your star','#000',m1),2:('Solid star','url(#green)',m2),3:('Star over the valley','url(#night)',m3),4:('The name','url(#green)',m4)}
def inner(n,mode='gold'):
    F={'gold':'url(#Ggold)','deep':'url(#Gdeep)','white':'#fff','black':'#111','green':'#00552B'}[mode]
    if n==2: 
        if mode=='gold': return m2('url(#lite)','url(#dark)')
        if mode=='deep': return m2('#C99A3B','#8E6418')
        return m2(F)
    return OPT[n][2](F)
DF=lambda:DEFS.replace('</defs>',grad(100,60,924,940)+grad(100,60,924,940,'deep')+'</defs>')
def icon_svg(n,bg=True,scale=1):
    b=f'<rect width="1024" height="1024" fill="{OPT[n][1]}"/>' if bg else ''
    m=inner(n); 
    if scale!=1: m=f'<g transform="translate({512*(1-scale)},{512*(1-scale)}) scale({scale})">{m}</g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DF()}{b}{m}</svg>'
def squircle(s,r=.2237): return f'<rect width="{s}" height="{s}" rx="{s*r}"/>'
os.makedirs('out',exist_ok=True)
if __name__=='__main__':
    for n in OPT:
        open(f'out/icon-{n}.svg','w').write(icon_svg(n)); open(f'out/mark-{n}.svg','w').write(icon_svg(n,False))
        cairosvg.svg2png(url=f'out/icon-{n}.svg',write_to=f'out/icon-{n}.png',output_width=1024)
        cairosvg.svg2png(url=f'out/mark-{n}.svg',write_to=f'out/mark-{n}.png',output_width=1024)
