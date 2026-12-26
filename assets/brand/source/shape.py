import uharfbuzz as hb
def text_path(font,text,wght=None,size=1000,rtl=True):
    """returns list of (d, x, y, gid) glyph svg paths in font-units scaled so em=size, plus advance"""
    face=hb.Face(hb.Blob.from_file_path(font)); f=hb.Font(face)
    if wght: f.set_variations({'wght':wght})
    b=hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(f,b)
    s=size/face.upem; x=0; out=[]
    for i,p in zip(b.glyph_infos,b.glyph_positions):
        cmds=[]
        df=hb.DrawFuncs()
        ox=x+p.x_offset; oy=p.y_offset
        P=lambda a,c:f"{(a+ox)*s:.2f} {-(c+oy)*s:.2f}"
        df.set_move_to_func(lambda a,c,d:cmds.append('M'+P(a,c)))
        df.set_line_to_func(lambda a,c,d:cmds.append('L'+P(a,c)))
        df.set_quadratic_to_func(lambda a,c,e,g,d:cmds.append('Q'+P(a,c)+' '+P(e,g)))
        df.set_cubic_to_func(lambda a,c,e,g,h,k,d:cmds.append('C'+P(a,c)+' '+P(e,g)+' '+P(h,k)))
        df.set_close_path_func(lambda d:cmds.append('Z'))
        f.draw_glyph(i.codepoint,df)
        out.append((' '.join(cmds),i.cluster,i.codepoint)); x+=p.x_advance
    return out,x*s
