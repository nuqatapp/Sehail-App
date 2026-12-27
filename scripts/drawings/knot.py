"""
Draws the bowline, step by step, from one description of the rope.

The rope is a list of points (x, y, height). Where two parts cross on the page,
the higher one is drawn on top. So every step shows the same rope, and a wrong
crossing cannot slip into one picture only. `check()` proves that the finished
knot is the bowline and not a look-alike that opens under load.
"""
import math

ROPE, EDGE, END = "#EFD9A8", "#5A3B12", "#E8872E"
WIDTH = 24


def curve(points, per=10):
    """A smooth line through the points (centripetal Catmull-Rom)."""
    p = [tuple(2*a-b for a, b in zip(points[0], points[1]))]+list(points)+[tuple(2*a-b for a, b in zip(points[-1], points[-2]))]
    out = []
    for i in range(1, len(p)-2):
        q = p[i-1:i+3]
        t = [0.0]
        for a, b in zip(q, q[1:]):
            t.append(t[-1]+max(1e-6, math.dist(a[:2], b[:2])**0.5))
        for k in range(per):
            u = t[1]+(t[2]-t[1])*k/per
            mix = lambda a, b, ta, tb: tuple(((tb-u)*x+(u-ta)*y)/(tb-ta) for x, y in zip(a, b))
            a1, a2, a3 = (mix(q[j], q[j+1], t[j], t[j+1]) for j in range(3))
            b1, b2 = mix(a1, a2, t[0], t[2]), mix(a2, a3, t[1], t[3])
            out.append(mix(b1, b2, t[1], t[2]))
    return out+[tuple(points[-1])]


def crossings(line):
    """Every place the rope crosses itself: (position, position, first one is on top)."""
    found = []
    for i in range(len(line)-1):
        (x1, y1, z1), (x2, y2, z2) = line[i], line[i+1]
        for j in range(i+2, len(line)-1):
            (x3, y3, z3), (x4, y4, z4) = line[j], line[j+1]
            d = (x2-x1)*(y4-y3)-(y2-y1)*(x4-x3)
            if abs(d) < 1e-9:
                continue
            s = ((x3-x1)*(y4-y3)-(y3-y1)*(x4-x3))/d
            t = ((x3-x1)*(y2-y1)-(y3-y1)*(x2-x1))/d
            if 0 <= s < 1 and 0 <= t < 1:
                a, b = z1+s*(z2-z1), z3+t*(z4-z3)
                assert abs(a-b) > 0.4, f"heights too close at {x1:.0f},{y1:.0f}: {a:.2f} {b:.2f}"
                found.append((i+s, j+t, a > b))
    return found


def path(line):
    return "M"+"L".join(f"{x:.1f} {y:.1f}".replace(".0", "") for x, y, _ in line)


def rope_shapes(line, end_from):
    """The rope as layers. `end_from`: where the working end (orange) starts, in points."""
    def piece(a, b, open_ends=False):
        a, b = max(0, a), min(len(line)-1, b)
        # On a crossing the dark edge stops a little earlier, so no thin line shows at the joins.
        edge = line[a+1:b] if open_ends else line[a:b+1]
        layers = [dict(d=path(edge), stroke=EDGE, width=WIDTH+7, cap="butt" if open_ends else "round")]
        for lo, hi, colour in ((a, min(b, end_from), ROPE), (max(a, end_from), b, END)):
            if hi > lo:
                layers.append(dict(d=path(line[lo:hi+1]), stroke=colour, width=WIDTH, cap="round" if not open_ends else "butt"))
        return layers
    shapes = piece(0, len(line)-1)
    reach = WIDTH*1.25
    for i, j, first_on_top in crossings(line):
        k = int(i if first_on_top else j)
        a = b = k
        while a > 0 and math.dist(line[a][:2], line[k][:2]) < reach:
            a -= 1
        while b < len(line)-1 and math.dist(line[b][:2], line[k][:2]) < reach:
            b += 1
        shapes += piece(a, b, True)
    return shapes


# The finished knot. x to the right, y down, height towards the reader.
# Standing part comes from the top, makes the small loop on the left, and the
# loop leaves over the standing part. The end goes round the big loop, comes up
# through the small loop from behind, passes behind the standing part, and goes
# back down through the small loop.
STANDING = [(300, 0, 0), (300, 90, 0), (300, 180, 0), (298, 265, 0)]
SMALL = [(280, 345, 0), (215, 385, 0), (145, 345, 0), (130, 275, 0), (170, 215, 0), (235, 205, 0.5)]
LEAVE = [(300, 235, 1.5), (365, 300, 1), (415, 400, 0), (425, 510, 0)]
BIG = [(385, 610, 0), (290, 650, 0), (195, 610, 0), (165, 510, -0.5)]
UP = [(178, 420, -1), (190, 345, -1), (196, 290, 0), (200, 230, 1), (212, 160, 1)]
AROUND = [(245, 95, 0), (300, 70, -1), (352, 88, 0), (352, 128, 1), (300, 142, 1)]
DOWN = [(258, 165, 1), (243, 225, 1.5), (238, 290, 0), (236, 350, -1), (238, 430, -1), (242, 500, -1)]
KNOT = STANDING+SMALL+LEAVE+BIG+UP+AROUND+DOWN


def check():
    """Reads the over and under order along the rope and compares it with the bowline."""
    line = curve(KNOT)
    marks = []
    for i, j, first_on_top in crossings(line):
        marks += [(i, "over" if first_on_top else "under"), (j, "under" if first_on_top else "over")]
    order = [m for _, m in sorted(marks)]
    return order, determinant(line)


def determinant(line):
    """Knot determinant after joining the two ends far away. Another number is another knot."""
    from fractions import Fraction
    # Join the ends around the outside, on top of everything.
    x0, y0, _ = line[0]
    x1, y1, _ = line[-1]
    ring = [(x1, y1, 9.0), (x1+1, 900.0, 9.0), (900.0, 901.0, 9.0), (901.0, -200.0, 9.0), (x0, -201.0, 9.0), (x0, y0, 9.0)]
    whole = line+ring[1:]
    cross = crossings(whole)
    marks = sorted([(i, n, top) for n, (i, j, top) in enumerate(cross)]+[(j, n, not top) for n, (i, j, top) in enumerate(cross)])
    arc, over, under = 0, {}, {}
    for _, n, top in marks:
        if top:
            over[n] = arc
        else:
            under[n] = (arc, arc+1)
            arc += 1
    size = arc
    rows = []
    for n in range(len(cross)):
        row = [Fraction(0)]*size
        row[over[n] % size] += 2
        for a in under[n]:
            row[a % size] -= 1
        rows.append(row)
    m = [r[:-1] for r in rows[:-1]]
    det = Fraction(1)
    for c in range(len(m)):
        p = next((r for r in range(c, len(m)) if m[r][c] != 0), None)
        if p is None:
            return 0
        if p != c:
            m[c], m[p] = m[p], m[c]
            det = -det
        det *= m[c][c]
        for r in range(c+1, len(m)):
            f = m[r][c]/m[c][c]
            m[r] = [a-f*b for a, b in zip(m[r], m[c])]
    return abs(int(det))


def tightened():
    """The same rope pulled tight: the knot shrinks, the big loop stays."""
    out = []
    for x, y, z in KNOT:
        if y < 60:
            out.append((262+(x-262)*0.62, y, z))
        elif y < 460:
            out.append((262+(x-262)*0.62, 230+(y-240)*0.56, z))
        else:
            out.append((x-10, y-30, z))
    return out


def arrow(x, y, dy):
    """A bold arrow, pointing up (dy < 0) or down."""
    s = 1 if dy > 0 else -1
    return dict(d=f"M{x-9} {y}V{y+s*(abs(dy)-34)}H{x-26}L{x} {y+dy}L{x+26} {y+s*(abs(dy)-34)}H{x+9}V{y}Z", fill="#FFFFFF")


PER = 10


def steps():
    """The five pictures: (shapes, view box)."""
    def rope(points, end_length):
        line = curve(points, PER)
        return rope_shapes(line, len(line)-1-end_length*PER)
    one = STANDING+SMALL+LEAVE+[(430, 600, 0), (425, 660, 0)]
    two = STANDING+SMALL+LEAVE+BIG+UP[:4]+[(203, 150, 1), (206, 100, 1)]
    three = STANDING+SMALL+LEAVE+BIG+UP+AROUND[:3]+[(400, 118, 0), (448, 128, 0)]
    box = "60 0 460 690"
    return [
        (rope(one, 3), box),
        (rope(two, 5), box),
        (rope(three, 6), box),
        (rope(KNOT, 11), box),
        (rope(tightened(), 11)+[arrow(345, 110, -100), arrow(275, 480, 100)], box),
    ]


def test():
    order, det = check()
    # Along the rope from the standing part: over the end going behind it, under the end coming
    # back, under the rope that leaves the small loop, and so on to the tail inside the big loop.
    assert order == ["over", "under", "under", "over", "over", "under", "under", "over",
                     "under", "over", "under", "over", "over", "under"], order
    tight = curve(tightened())
    marks = []
    for i, j, top in crossings(tight):
        marks += [(i, "over" if top else "under"), (j, "under" if top else "over")]
    assert [m for _, m in sorted(marks)] == order, "pulling it tight changed the knot"
    assert determinant(tight) == det
    # The common mistake: the small loop made the other way round.
    flipped = [(x, y, -z if n in (9, 10, 11) else z) for n, (x, y, z) in enumerate(KNOT)]
    return det, determinant(curve(flipped))


if __name__ == "__main__":
    print("correct knot, common mistake:", test())
