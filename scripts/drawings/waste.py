"""Draws the five pictures of "what to do with your waste". Plain shapes, one palette."""
import math

SKY, SAND, DUNE, DARK = "#F6D9A6", "#E0B06A", "#CF9750", "#4A2F12"
GREEN, RED, WHITE, BLUE, GREY = "#1D7A4F", "#C0392B", "#FFFDF6", "#4C9DB8", "#8D8A80"
BOX = "0 0 460 320"


def fill(d, colour):
    return dict(d=d, fill=colour)


def line(d, colour, width, cap="round"):
    return dict(d=d, stroke=colour, width=width, cap=cap)


def circle(x, y, r, colour):
    return fill(f"M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z", colour)


def ground(sun=(380, 66)):
    return [fill("M0 0H460V320H0Z", SKY), circle(*sun, 30, "#F2A33C"),
            fill("M0 190C90 140 170 150 250 185C330 218 400 180 460 160V320H0Z", DUNE),
            fill("M0 232C110 205 220 214 310 236C370 250 420 240 460 230V320H0Z", SAND)]


def moved(shapes, dx, dy, scale=1.0):
    return [dict(s, at=[dx, dy, scale]) for s in shapes]


def bag(colour=GREEN):
    """A tied rubbish bag, about 130 wide, standing on y = 0."""
    return [fill("M-58 -6C-74 -52 -48 -98 -14 -112L14 -112C48 -98 74 -52 58 -6C54 4 -54 4 -58 -6Z", colour),
            fill("M-14 -112C-34 -136 -30 -146 -12 -138C-6 -150 6 -150 12 -138C30 -146 34 -136 14 -112Z", colour),
            line("M-16 -112H16", DARK, 6), line("M-30 -78C-38 -58 -40 -40 -36 -24", "#FFFFFF", 5)]


def bottle():
    return [fill("M-13 0V-52C-13 -62 -6 -64 -6 -74V-84H6V-74C6 -64 13 -62 13 -52V0Z", BLUE),
            fill("M-8 -96H8V-84H-8Z", WHITE), fill("M-13 -44H13V-20H-13Z", WHITE)]


def can():
    return [fill("M-15 0V-44L-11 -50H11L15 -44V0Z", RED), fill("M-15 -32H15V-16H-15Z", WHITE), line("M-11 -50H11", GREY, 5)]


def tent():
    return [fill("M-80 0L0 -104L80 0Z", GREEN), fill("M-26 0L0 -104L26 0Z", DARK), line("M0 -104L-96 0M0 -104L96 0", WHITE, 4)]


def fire():
    return [line("M-42 0L42 -18M-42 -18L42 0", "#6B4320", 15),
            fill("M-34 -14C-48 -52 -20 -64 -18 -92C4 -78 6 -62 12 -52C20 -58 20 -68 18 -76C44 -52 42 -26 32 -14Z", "#E8602C"),
            fill("M-16 -14C-24 -34 -6 -42 -4 -58C14 -42 20 -26 14 -14Z", "#F8C445")]


def no(x, y, r):
    k = r*math.sqrt(0.5)
    return [dict(d=f"M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z", stroke=RED, width=16, cap="round"),
            line(f"M{x-k:.0f} {y-k:.0f}L{x+k:.0f} {y+k:.0f}", RED, 16)]


def foot(x, y, turn=0):
    return fill(f"M{x-9} {y}C{x-9} {y-9} {x+9} {y-9} {x+9} {y}C{x+9} {y+6} {x-9} {y+6} {x-9} {y}ZM{x+12} {y-4+turn}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z", DARK)


def bush():
    return [line("M0 0V-40M0 -10L-24 -44M0 -10L24 -46", "#6B4320", 7),
            circle(-30, -54, 26, "#5E7B35"), circle(28, -56, 28, "#5E7B35"), circle(0, -76, 30, "#6F9040")]


def steps():
    one = ground()+moved(bag(), 150, 282, 1.25)+moved(bottle(), 288, 280)+moved(can(), 336, 284)+moved(bottle(), 384, 276, 0.8)
    two = ground((64, 60))+moved(fire(), 230, 276, 1.35)+moved(bottle(), 196, 236, 0.9)+moved(can(), 268, 238, 0.9)+no(230, 200, 104)
    three = ground()+moved(tent(), 104, 262)+moved(bush(), 392, 256, 1.05)
    three += [foot(206+i*26, 264+(8 if i % 2 else -8)) for i in range(6)]
    four = [fill("M0 0H460V320H0Z", SKY), fill("M0 110H460V320H0Z", SAND), fill("M0 110H460V126H0Z", DUNE),
            fill("M170 108H290C290 180 286 250 230 252C174 250 170 180 170 108Z", "#8F602B"),
            fill("M296 110C306 74 372 70 392 110Z", DUNE),
            line("M126 112V250M112 112H140M112 250H140", DARK, 6),
            line("M96 40L66 104", "#6B4320", 13), fill("M72 86L46 102C38 128 46 150 56 158C74 152 88 134 90 108Z", GREY)]
    five = ground((70, 62))+moved(bag("#2F6E8E"), 312, 282, 1.15)
    five += [circle(150, 226, 52, WHITE), circle(150, 226, 18, DARK), circle(150, 226, 13, SAND),
             fill("M150 278H232V262H168Z", WHITE), line("M176 158C196 112 240 100 268 116M268 116L246 104M268 116L250 132", DARK, 7)]
    return [(shapes, BOX) for shapes in (one, two, three, four, five)]
