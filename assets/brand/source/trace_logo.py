"""
Turns Areej's logo picture into clean vector shapes, without redrawing it.

It finds the edge of the gold in her picture and fits smooth curves to that edge.
Run it again only if she gives a new picture.

    python3 trace_logo.py     (needs: numpy, pillow, scikit-image, cairosvg)
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from skimage import measure

HERE = Path(__file__).resolve().parent
PICTURE = HERE / "sehail-logo-original.png"
CORNER_DEGREES = 62   # a sharper turn than this is a corner, not a curve
FIT_ERROR = 0.6       # largest allowed distance from her edge, in pixels of 1024


def bezier(c, t):
    t = np.asarray(t)[:, None]
    return (1-t)**3*c[0] + 3*(1-t)**2*t*c[1] + 3*(1-t)*t**2*c[2] + t**3*c[3]


def unit(v):
    n = np.hypot(*v)
    return v/n if n else v


def fit(points, start, end, error):
    """Least-squares cubic curves through points (Schneider's method)."""
    if len(points) == 2:
        d = np.hypot(*(points[1]-points[0]))/3
        return [np.array([points[0], points[0]+start*d, points[1]+end*d, points[1]])]
    u = np.r_[0, np.cumsum(np.hypot(*np.diff(points, axis=0).T))]
    u /= u[-1]
    for _ in range(12):
        b0, b1, b2, b3 = (1-u)**3, 3*u*(1-u)**2, 3*u**2*(1-u), u**3
        a1, a2 = b1[:, None]*start, b2[:, None]*end
        rest = points-((b0+b1)[:, None]*points[0]+(b2+b3)[:, None]*points[-1])
        m = np.array([[np.sum(a1*a1), np.sum(a1*a2)], [np.sum(a1*a2), np.sum(a2*a2)]])
        r = np.array([np.sum(a1*rest), np.sum(a2*rest)])
        length = np.hypot(*(points[-1]-points[0]))
        try:
            l1, l2 = np.linalg.solve(m, r)
        except np.linalg.LinAlgError:
            l1 = l2 = 0
        if l1 < length*1e-3 or l2 < length*1e-3:
            l1 = l2 = length/3
        curve = np.array([points[0], points[0]+start*l1, points[-1]+end*l2, points[-1]])
        gap = np.hypot(*(bezier(curve, u)-points).T)
        if gap.max() < error:
            return [curve]
        d1 = 3*np.diff(curve, axis=0)
        d2 = 2*np.diff(d1, axis=0)
        t = u[:, None]
        p = bezier(curve, u)-points
        v = (1-t)**2*d1[0]+2*(1-t)*t*d1[1]+t**2*d1[2]
        w = (1-t)*d2[0]+t*d2[1]
        bottom = np.sum(v*v, 1)+np.sum(p*w, 1)
        u = np.clip(u-np.where(np.abs(bottom) > 1e-9, np.sum(p*v, 1)/np.where(bottom == 0, 1, bottom), 0), 0, 1)
    k = int(np.clip(gap.argmax(), 1, len(points)-2))
    a, b = max(0, k-6), min(len(points)-1, k+6)
    mid = unit(points[a]-points[b])
    return fit(points[:k+1], start, mid, error)+fit(points[k:], -mid, end, error)


def resample(loop, step=1.0):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(loop, axis=0).T))]
    at = np.linspace(0, s[-1], int(s[-1]/step)+1)[:-1]
    return np.c_[np.interp(at, s, loop[:, 0]), np.interp(at, s, loop[:, 1])]


def corners(p, reach=7):
    a, b = p-np.roll(p, reach, 0), np.roll(p, -reach, 0)-p
    turn = np.degrees(np.abs(np.arctan2(a[:, 0]*b[:, 1]-a[:, 1]*b[:, 0], np.sum(a*b, 1))))
    found = []
    for i in np.argsort(-turn):
        if turn[i] < CORNER_DEGREES:
            break
        if all(min(abs(i-j), len(p)-abs(i-j)) > reach for j in found):
            found.append(i)
    return sorted(found)


def smooth(run, sigma=3.0):
    """Evens out the small steps of the picture's edge. Both ends stay where they are."""
    n = len(run)
    if n < 24:
        return run
    r = 15
    w = np.exp(-0.5*(np.arange(-r, r+1)/sigma)**2)
    w /= w.sum()
    ext = np.vstack([2*run[0]-run[r:0:-1], run, 2*run[-1]-run[-2:-r-2:-1]])
    return np.c_[np.convolve(ext[:, 0], w, "valid"), np.convolve(ext[:, 1], w, "valid")]


def path(loop):
    p = resample(loop)
    marks = corners(p) or [0]
    out, n = [], len(p)
    for a, b in zip(marks, marks[1:]+[marks[0]+n]):
        run = p[np.arange(a, b+1) % n]
        # The few points beside a corner are rounded by the picture's soft edge: skip them.
        pts = np.vstack([run[:1], run[3:-3], run[-1:]]) if len(run) > 16 else run
        pts = smooth(pts)
        k = min(12, len(pts)-1)
        curves = fit(pts, unit(pts[k]-pts[0]), unit(pts[-1-k]-pts[-1]), FIT_ERROR)
        if not out:
            out.append(f"M{curves[0][0][0]:.1f} {curves[0][0][1]:.1f}")
        for c in curves:
            out.append("C"+" ".join(f"{v:.1f}" for v in c[1:].ravel()))
    return "".join(out)+"Z"


def main():
    rgb = np.asarray(Image.open(PICTURE).convert("RGB")).astype(float)
    light = rgb.max(2)
    even = (light+light[:, ::-1])/2      # her star is the same on both sides
    parts = []
    for name, top, bottom, plane, across in (("star", 130, 624, even, False), ("letter", 624, 724, light, True),
                                             ("tail", 724, 860, even, True)):
        only = np.zeros_like(plane)
        only[top:bottom] = plane[top:bottom]
        loops = [l[:, ::-1]+0.5 for l in measure.find_contours(only, 118) if len(l) > 40]
        d = "".join(path(l) for l in loops)
        p0, p1, stops = gold(rgb, top, bottom, across)
        parts.append(dict(name=name, path=d, x1=p0[0], y1=p0[1], x2=p1[0], y2=p1[1], stops=stops))
        print(name, len(loops), "outlines", d.count("C"), "curves", p0, p1, stops)
    (HERE/"logo.json").write_text(json.dumps(parts, indent=1))


def gold(rgb, top, bottom, across):
    """Reads her gold from inside one part: where it starts, where it ends, and five colours between."""
    ys, xs = np.nonzero(rgb[top:bottom].min(2) > 80)
    ys = ys+top
    col = rgb[ys, xs]
    if across:
        way = np.array([1.0, 0.0])
    else:
        A = np.c_[xs, ys, np.ones(len(xs))]
        way = unit(-np.linalg.lstsq(A, col[:, 2], rcond=None)[0][:2])
    s = np.c_[xs, ys] @ way
    lo, hi = np.percentile(s, [2, 98])
    stops = []
    for q in np.linspace(0, 1, 5):
        near = np.abs(s-(lo+q*(hi-lo))) < (hi-lo)*0.06
        stops.append("#%02X%02X%02X" % tuple(int(v) for v in np.median(col[near], 0)))
    mid = np.array([xs.mean(), ys.mean()])
    c = mid @ way
    ends = mid+way*(lo-c), mid+way*(hi-c)
    return [int(round(float(v))) for v in ends[0]], [int(round(float(v))) for v in ends[1]], stops


if __name__ == "__main__":
    main()
