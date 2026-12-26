from marks import *
import os
def S(cr=392,flo=574,base=700,R=214,sc=(300,384),steep=62,inner=112,bot=772,out=884,flip=False):
    w=182; xs=[900,900-w,900-2*w]
    def valley(x1):
        x2=x1-w; m=x1-steep if not flip else x2+steep
        if not flip: # steep right at crest x1, gentle rise to x2
            return f"C{x1-6} {cr+100} {x1-26} {flo} {m} {flo}C{m-60} {flo} {x2+18} {cr+110} {x2} {cr}"
        return f"C{x1-18} {cr+110} {m+60} {flo} {m} {flo}C{x2+26} {flo} {x2+6} {cr+100} {x2} {cr}"
    x3=xs[2]
    # even-weight bowl, squared end (so it reads as the letter, not as a crescent)
    p=(f"M{xs[0]} {base}V{cr}"+valley(xs[0])+valley(xs[1])+
       f"V596C{x3} 706 {460} {bot} 350 {bot}C250 {bot} 196 706 196 600V560L84 596V612C84 782 188 {out} 350 {out}C500 {out} 604 806 640 {base}Z")
    return f'<path d="{p}" fill="{GOLD}"/><path d="{star(*sc,R,0)}" fill="{GOLD}"/>'
V=[S(),S(flip=True),S(cr=376,steep=50,R=222,sc=(300,372)),S(flip=True,steep=48,cr=380,base=716,R=222,sc=(298,372))]
if __name__=='__main__':
    for i,m in enumerate(V):
        open('t.svg','w').write(svg(m,'url(#night)')); cairosvg.svg2png(url='t.svg',write_to=f'e{i}.png',output_width=480)
        os.system(f'convert e{i}.png -resize 40x40 -filter point -resize 240x240 -gravity center -background black -extent 480x240 y{i}.png')
