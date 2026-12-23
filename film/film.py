"""Funded, explained for someone who has never heard of it. Made with Cinetic Studio (github.com/Leonxlnx/cinetic).
CINETIC=/path/to/cinetic/skills/cinetic-studio/scripts python film/film.py [still SECONDS...]
The narration sets the timing. Numbers and quotes come from the project's own data."""
import json, math, os, random, sys
from functools import lru_cache
from pathlib import Path
import cv2, numpy as np, skia as sk
sys.path.insert(0, os.environ.get("CINETIC", "cinetic/skills/cinetic-studio/scripts"))
import lettering as lt, stage as st

ROOT = Path(__file__).resolve().parent.parent
FONT = {k: str(ROOT / f"film/fonts/{v}.ttf") for k, v in dict(d="Display", b="Body", s="BodyBold").items()}
S = json.load(open(ROOT / "film/voice/marks.json"))
W, H, FPS = 1920, 1080, 60
SECONDS = math.ceil(S["l2"][1] + 2.0)
WALL, YEL, BLU, INK, INK2, WHITE, SOFT, GREEN, AMBER, MARK = 0x24406A, 0xFFD95A, 0xB9D9FF, 0x16243A, 0x4B5A73, 0xFFFFFF, 0xC9D7EC, 0x2E9E68, 0xE8B008, 0xFF9F5A
A = lambda k: S[k][0]
Z = lambda k: S[k][1]

site = json.load(open(ROOT / "data/site.json"))
rec, run = (json.load(open(ROOT / f"data/tests/records{x}.json")) for x in ("", ".run"))
name = {c["slug"]: c["name"] for c in site["companies"]}
def who(work, side): return sorted({name[e["company"]] for e in site["evidence"] if e["work"] == work and e["side"] == side}, key=str.lower)
HIRE, SELL = who("records", "hiring"), who("records", "building")
T_HIRE, T_SELL = len(who("testing", "hiring")), len(who("testing", "building"))
ADS = site["totals"]["ads"]
ai = {a["id"]: a for a in run["answers"]}
PERSON = [k for k, a in ai.items() if a["answer"] == "person"]
MATCHED = len(rec["payments"]) - len(PERSON); BY_AI = len(ai) - len(PERSON); BY_RULE = MATCHED - BY_AI
# The narration says these out loud, so stop if the data ever changes.
assert (len(HIRE), len(SELL), T_HIRE, T_SELL, ADS, MATCHED, len(PERSON)) == (10, 7, 35, 2, 3565, 46, 4)
AD = ["Lead general ledger accounting, including journal", "entries, account reconciliations, accruals, and", "financial statement preparation"]
assert " ".join(AD) in " ".join(e["quote"] for e in site["evidence"] if e["company"] == "vise")
PAY = "$100,000 - 130,000 per year"  # Stated in the same ad.

def rgba(c, a=1.0): return sk.Color((c >> 16) & 255, (c >> 8) & 255, c & 255, max(0, min(255, round(a * 255))))
def paint(c, a=1.0): return sk.Paint(Color=rgba(c, a), AntiAlias=True)
@lru_cache(4096)
def line(f, s): return lt.shape(FONT[f], s, tracking=-0.012 if f == "d" else 0)
def wide(s, size, f="b"): return line(f, s).width(size)
def text(cv, s, x, y, size, c=WHITE, a=1.0, f="b", align=0.0):
    if a > .004 and s.strip(): cv.drawPath(line(f, s).place(size, x, y, align=align).path, paint(c, a))
def rect(cv, x, y, w, h, c, a=1.0, r=4.0):
    if a > .004 and w > 0 and h > 0: cv.drawRoundRect(sk.Rect.MakeXYWH(x, y, w, h), r, r, paint(c, a))
def box(p, q, k): return tuple(st.mix(a, b, k) for a, b in zip(p, q))
def inn(t, a, d=.4): return st.arrive(t, a, a + d)
def out(t, b, d=.3): return 1 - st.phase(t, b - d, b)
def during(t, a, b, i=.35, o=.25): return min(inn(t, a, i), out(t, b, o)) if a <= t < b else 0
def title(cv, t, a, b, s, y=170, size=84, c=WHITE):
    k = during(t, a, b)
    if k: text(cv, s, W / 2, y + (1 - inn(t, a)) * 24, size, c, k, "d", .5)
@lru_cache(8)
def screen(n): return sk.Image.fromarray(cv2.cvtColor(cv2.imread(str(ROOT / f"film/screens/{n}.jpg")), cv2.COLOR_BGR2RGBA), copy=True)
def page(cv, n, x, y, w, a=1.0):
    """The real website, in a plain browser frame."""
    if a <= .004: return
    im = screen(n); h = w * im.height() / im.width(); bar = max(14, w * .026)
    rect(cv, x - 4, y - bar - 4, w + 8, h + bar + 8, 0x0F1C31, a * .55, 12); rect(cv, x, y - bar, w, bar + 8, 0xE3E9F2, a, 8)
    for i in range(3): cv.drawCircle(x + bar * (.7 + i * .62), y - bar / 2, bar * .17, paint(0x9BA9BF, a))
    cv.drawImageRect(im, sk.Rect.MakeXYWH(x, y, w, h), sk.SamplingOptions(sk.CubicResampler.Mitchell()), sk.Paint(Alphaf=a))
def mark(cv, x, y, s, a=1.0):
    cv.save(); cv.translate(x, y); cv.scale(s, s)
    rect(cv, 0, 0, 190, 146, YEL, a, 0); rect(cv, 30, 38, 130, 18, INK, a, 9); rect(cv, 30, 80, 84, 18, INK, a, 9)
    for n in (0, 1, 3): rect(cv, n * 49, 158, 43, 62, YEL, a, 0)
    cv.restore()

# Three steps along the bottom, so nobody loses the thread.
STEPS = [("1", "Find a problem", A("c1"), A("e1")), ("2", "See who else solves it", A("f1"), A("h1")), ("3", "Test it with AI", A("h1"), A("k1"))]
def steps(cv, t):
    a = min(inn(t, A("c1") + .1), out(t, A("k1") + .1))
    if t < A("c1") or a <= 0: return
    w, g = 500, 14; x0 = (W - 3 * w - 2 * g) / 2; now = 0 if t < A("f1") - .1 else 1 if t < A("h1") - .1 else 2
    for n, (no, s, *_) in enumerate(STEPS):
        x, y = x0 + n * (w + g), 986 + (1 - a) * 90; on = n == now
        rect(cv, x, y, w, 94, YEL if on else 0x35537F, a, 0); c = INK if on else WHITE if n < now else SOFT
        text(cv, no, x + 30, y + 61, 44, c, a, "d"); text(cv, s, x + 76, y + 60, 34, c, a, "s")

def opening(cv, t):
    e = A("b1") - .1
    if t < e + .1:
        k = out(t, e, .25)
        text(cv, "You want to start a business.", W / 2, 440 + (1 - inn(t, .1)) * 24, 104, WHITE, min(inn(t, .1), k), "d", .5)
        text(cv, "But what should you build?", W / 2, 590 + (1 - inn(t, A("a2"))) * 24, 104, YEL, min(inn(t, A("a2")), k), "d", .5)
    if A("b1") - .1 <= t < A("c1") + .3:
        g = out(t, A("c1") - .03, .3); up = st.travel(t, A("b2") - .3, A("b2") + .3, 2.4); s = inn(t, A("b1") - .1, .45)
        size = st.mix(190, 70, up); ww = wide("Funded", size, "d"); m = size / 190; full = (190 + 44) * m + ww; x = W / 2 - full / 2; y = st.mix(400, 40, up)
        mark(cv, x, y - (1 - s) * 60, m, min(s, g)); text(cv, "Funded", x + 234 * m, y + 180 * m - (1 - s) * 60, size, WHITE, min(s, g), "d")
        k = min(inn(t, A("b2") + .1), g); text(cv, "It finds problems companies already pay to fix.", W / 2, 218, 74, YEL, k, "d", .5)
        r = st.arrive(t, A("b2") - .2, A("b2") + .6); page(cv, "home", 380, st.mix(1150, 312, r), 1160, min(1, r * 4) * g)

AX, AY, AW, AH = 150, 268, 930, 640
def the_ad(cv, t):
    if not A("c1") <= t < A("e1"): return
    title(cv, t, A("c1"), A("d2") - .05, "How? It reads job ads."); title(cv, t, A("d2") - .05, A("d4") - .1, "This company has a problem."); title(cv, t, A("d4") - .1, A("e1") - .1, "And it pays to have it solved.")
    p = st.settle(t, A("c1") + .45, A("c1") + 1.2); go = 0
    if t < A("c1") + .45: return
    shift = st.travel(t, A("d2") - .3, A("d2") + .3, 2.4); x = st.mix(W / 2 - AW / 2, AX, shift); y = AY + (1 - p) * 900
    cv.save()
    x = st.mix(x, W / 2 - AW / 2, go); f = 1; rect(cv, x, y, AW, AH, YEL, f, 0)
    text(cv, "Accounting Lead", x + 56, y + 108, 82, INK, f, "d"); text(cv, "Vise, June 4, 2025", x + 56, y + 162, 34, INK, f)
    rect(cv, x + 56, y + 204, AW - 112, 2.5, INK, .3 * f, 0)
    hl = st.travel(t, A("d2") + .8, A("d2") + 1.4, 1.8); pre, key, post = "entries,", "account reconciliations", ", accruals, and"
    kx = x + 56 + wide("entries, a", 34) - wide("a", 34); ww = wide(key, 34, "s"); rect(cv, kx - 7, y + 303, (ww + 14) * hl, 48, WHITE, f, 3)
    text(cv, AD[0], x + 56, y + 282, 34, INK, f); text(cv, pre, x + 56, y + 338, 34, INK, f); text(cv, key, kx, y + 338, 34, INK, f, "s"); text(cv, post, kx + ww, y + 338, 34, INK, f); text(cv, AD[2], x + 56, y + 394, 34, INK, f)
    rect(cv, x + 56, y + 446, AW - 112, 2.5, INK, .3 * f, 0); text(cv, "Salary range", x + 56, y + 510, 33, INK, f)
    h2 = st.travel(t, A("d4") + .5, A("d4") + 1.2, 1.8); rect(cv, x + 50, y + 528, (wide(PAY, 52, "d") + 14) * h2, 66, WHITE, f, 3); text(cv, PAY, x + 56, y + 578, 52, INK, f, "d")
    cv.restore()
    for key, big, small, yy, first in (("d3", "The problem", "Its money records need checking", 420, A("d2") + 1.45), ("d5", "The budget", "At least $100,000 a year", 690, A("d4") + 1.25)):
        k = min(inn(t, first), out(t, A("e1"), .25))
        if t < first: continue
        xx = 1160 + (1 - inn(t, first)) * 60; b = inn(t, A(key) - .05, .3)
        rect(cv, xx - 36, st.mix(yy + 22, yy - 56, b), 8, st.mix(46, 124, b), WHITE, k, 0)
        text(cv, big, xx, yy, 66, YEL, k * b, "d"); text(cv, small, xx, yy + 54, 34, WHITE, k, "s")

R = random.Random(4)
SHEET = [(x, y) for y in range(13) for x in range(30)]; R.shuffle(SHEET)
def cell_of(y, x): return 90 + x * 58.4, 262 + y * 52
def many(cv, t):
    a, b = A("e1"), A("f1")
    if not a <= t < b + .3: return
    mid = a + .1; n = int(len(SHEET) * st.phase(t, mid, mid + 1.4) ** 1.5); g = out(t, b - .02, .3)
    title(cv, t, a, b - .05, "It read thousands of them.")
    for i, (x, y) in enumerate(SHEET[:n]):
        d = st.arrive(t, mid + 1.4 * (i / len(SHEET)) ** (1 / 1.5), mid + 1.4 * (i / len(SHEET)) ** (1 / 1.5) + .22)
        X, Y = 90 + x * 58.4, 262 + y * 52 - (1 - d) * 40; rect(cv, X, Y, 46, 41, YEL, d * g * .55, 0); rect(cv, X + 7, Y + 9, 26, 4, INK, d * g * .5, 0); rect(cv, X + 7, Y + 19, 32, 3, INK, d * g * .3, 0); rect(cv, X + 7, Y + 27, 20, 3, INK, d * g * .3, 0)
    if t < mid + .5:
        z = st.travel(t, mid - .1, mid + .45, 2.4); w, h, X, Y = AW, AH, *cell_of(7, 15)
        if t >= a: x, y, w, h = box((AX, AY, AW, AH), (X, Y, 46, 41), z); rect(cv, x, y, w, h, YEL, 1, 0); u = w / AW; q = 1 - st.phase(z, .5, .9); text(cv, "Accounting Lead", x + 56 * u, y + 108 * u, 82 * u, INK, q, "d"); [rect(cv, x + 56 * u, y + (200 + n * 62) * u, l * u, 16 * u, INK, .35, 0) for n, l in enumerate((760, 690, 540, 720, 600, 430))]
    k = min(inn(t, mid + .2), g); c = int(ADS * st.travel(t, mid + .1, mid + 1.5, 1.7))
    if k: s = f"{c:,} job ads"; w = wide(f"{ADS:,} job ads", 170, "d"); rect(cv, W / 2 - w / 2 - 60, 460, w + 120, 230, INK, k, 6); text(cv, s, W / 2, 632, 170, WHITE, k, "d", .5)

def chips(cv, names, x, y, w, cols, c, t, a, step, g, h=72):
    for i, n in enumerate(names):
        d = inn(t, a + i * step, .3); cw = (w - 14 * (cols - 1)) / cols
        X, Y = x + (i % cols) * (cw + 14), y + (i // cols) * (h + 14) + (1 - d) * 30
        if t >= a + i * step: rect(cv, X, Y, cw, h, c, d * g, 3); text(cv, n, X + 22, Y + h / 2 + 11, min(31, 31 * (cw - 40) / wide(n, 31, "s")), INK, d * g, "s")
def rivals(cv, t):
    a, b, e = A("f1"), A("f2"), A("g2") - .1
    if not a <= t < e: return
    g = out(t, e, .3); title(cv, t, a, A("g1") - .05, "Is it worth building?"); title(cv, t, A("g1") - .05, e, "It's real, but there's competition.")
    k = min(inn(t, a), g); text(cv, "10", 150, 420, 190, YEL, k, "d"); text(cv, "companies pay people", 385, 350, 44, WHITE, k, "s"); text(cv, "to do this work", 385, 406, 44, WHITE, k, "s"); chips(cv, HIRE, 150, 490, 780, 2, YEL, t, a + .3, .05, g)
    k = min(inn(t, b), g) if t >= b else 0; text(cv, "7", 1010, 420, 190, BLU, k, "d"); text(cv, "companies already", 1140, 350, 44, WHITE, k, "s"); text(cv, "sell a fix", 1140, 406, 44, WHITE, k, "s")
    if t >= b: chips(cv, SELL, 1010, 490, 760, 2, BLU, t, b + .2, .05, g)
def compare(cv, t):
    a, e = A("g2") - .1, A("h1") - .1
    if not a <= t < e: return
    g = out(t, e, .3); title(cv, t, a, e, "Compare your ideas.")
    rows = [("Checking money records", 10, 7, "Competition", BLU, a + .05, a + .15, a + .3), ("Testing software", T_HIRE, T_SELL, "More room", YEL, a + .3, A("g3") + .05, A("g3") + 1.95)]
    for n, (nm, h, s, tag, tc, t0, t1, t2) in enumerate(rows):
        y = 330 + n * 330; k = min(inn(t, t0), g) if t >= t0 else 0; text(cv, nm, 150, y, 56, WHITE, k, "d")
        for m, (cnt, c, lab, ts, sp) in enumerate(((h, YEL, "pay people to do it", t1, .03 if n else .015), (s, BLU, "sell a fix" if s != 1 else "sells a fix", t2, .06))):
            yy = y + 36 + m * 88
            for i in range(cnt):
                d = inn(t, ts + i * sp, .22)
                if t >= ts + i * sp: rect(cv, 150 + i * 30, yy + (1 - d) * 24, 24, 68, c, d * g, 1)
            q = min(inn(t, ts + cnt * sp * .8), g) if t >= ts + cnt * sp * .8 else 0; text(cv, f"{cnt} {lab}", 150 + cnt * 30 + 20, yy + 47, 36, WHITE, q, "s")
        tt = A("g4") if n else a + .55
        if t >= tt: d = inn(t, tt, .35); w = wide(tag, 46, "d") + 52; rect(cv, 1770 - w, y - 58, w, 80, tc, d * g, 0); text(cv, tag, 1770 - w + 26, y - 3, 46, INK, d * g, "d")

order = {p["id"]: n for n, p in enumerate(rec["payments"])}; pay = {p["id"]: p for p in rec["payments"]}
def cell(n): return (150 + (n % 10) * 164, 300 + (n // 10) * 126, 148, 108)
def test(cv, t):
    a, e = A("h1") - .05, A("k1") - .05
    if not a <= t < e: return
    k = during(t, a, A("i1") - .1)
    if k: text(cv, "Can AI do the work?", W / 2, 590 + (1 - inn(t, a)) * 24, 150, WHITE, k, "d", .5)
    if t < A("i1") - .1: return
    title(cv, t, A("i1") - .1, A("i2") - .1, "The test: match 50 payments to bills."); title(cv, t, A("i2") - .1, A("i3") - .1, "This one is $15 short. Why?"); title(cv, t, A("i3") - .1, A("j1") - .1, "AI found it: the bank took a fee."); title(cv, t, A("j1") - .1, A("j2") - .05, f"{MATCHED} of 50 solved."); title(cv, t, A("j2") - .05, e, f"{MATCHED} solved. 4 sent to a person.")
    g = out(t, e, .3); f = st.travel(t, A("i2") - .2, A("i2") + .25, 2.4) * (1 - st.travel(t, A("j1") - .45, A("j1") + .1, 2.4)); a0 = A("i1") - .05
    rest = [q for q in order if q != "P14"]; j = A("j1") + .1
    for q, n in order.items():
        x, y, w, h = cell(n); d = inn(t, a0 + .1 + n * .018, .25)
        if t < a0 + .1 + n * .018: continue
        done = t >= j + rest.index(q) * .017 if q != "P14" else t >= A("i3") + 1.5
        amb = q in PERSON; c = WHITE if not done else (AMBER if amb and t >= A("j2") - .05 else WHITE if amb else GREEN)
        if q == "P14" and f > 0: continue
        al = d * g * st.mix(1, .1, f); rect(cv, x, y + (1 - d) * 30, w, h, c, al, 3); tc = WHITE if c == GREEN else INK
        text(cv, f"${pay[q]['amount']:,.2f}", x + w / 2, y + 52 + (1 - d) * 30, 27, tc, al, "s", .5)
        text(cv, "solved" if c == GREEN else "ask a person" if c == AMBER else "payment", x + w / 2, y + 84 + (1 - d) * 30, 20, tc, al, "b", .5)
    text(cv, "Practice records, made up for the test", W / 2, 958, 26, SOFT, min(inn(t, a0 + .8), g) * (1 if t < A("j1") else 0), "b", .5)
    if t >= A("j1") + .3: text(cv, f"{BY_RULE} by simple rules, {BY_AI} by AI, none wrong", W / 2, 960, 40, WHITE, min(inn(t, A("j1") + .3), g), "s", .5)
    if f > 0:
        x, y, w, h = box(cell(order["P14"]), (150, 370, 640, 330), f); ok = t >= A("i3") + 1.5; rect(cv, x, y, w, h, GREEN if ok else WHITE, 1, 4); q = st.phase(f, .8, 1); c, c2 = (WHITE, WHITE) if ok else (INK, INK2)
        text(cv, "Payment received", x + 48, y + 84, 38, c2, q, "s"); text(cv, "$573.31", x + 48, y + 212, 122, c, q, "d"); text(cv, "From Lumen Yoga", x + 48, y + 276, 34, c2, q)
        r = inn(t, A("i2") + .1, .4) * (1 - st.phase(t, A("j1") - .4, A("j1") - .15)); X = 1130 + (1 - inn(t, A("i2") + .1, .4)) * 200; rect(cv, X, 370, 640, 330, GREEN if ok else YEL, r, 4)
        text(cv, "Bill", X + 48, 454, 38, WHITE if ok else INK, r, "s"); text(cv, "$588.31", X + 48, 582, 122, WHITE if ok else INK, r, "d"); text(cv, "For Lumen Yoga", X + 48, 646, 34, WHITE if ok else INK, r)
        u = min(inn(t, A("i2") + .7), out(t, A("j1") - .15, .25)) if t >= A("i2") + .7 else 0
        text(cv, "$15.00", 960, 520, 72, YEL, u, "d", .5); text(cv, "missing" if t < A("i3") + 1.2 else "bank fee", 960, 572, 38, WHITE, u, "s", .5)
        if ok: v = min(inn(t, A("i3") + 1.5), out(t, A("j1") - .15, .25)); text(cv, "It's a match.", W / 2, 840, 64, WHITE, v, "d", .5)

def recap(cv, t):
    a, e = A("k1") - .05, A("l1") - .1
    if not a <= t < e: return
    g = out(t, e, .3); title(cv, t, a, e, "Before you build, you know:")
    for n, (key, pg, s1, s2) in enumerate((("k2", "work", "Who pays", "for it"), ("k3", "wall", "Who you're", "up against"), ("k4", "test", "Whether AI", "can do it"))):
        if t < A(key) - .1: continue
        d = st.settle(t, A(key) - .1, A(key) + .45); x = 110 + n * 580; y = 330 + (1 - d) * 200; k = min(1, d) * g
        page(cv, pg, x, y, 540, k); text(cv, s1, x, y + 400, 66, YEL, k, "d"); text(cv, s2, x, y + 472, 66, YEL, k, "d")
def ending(cv, t):
    a = A("l1") - .1
    if t < a: return
    k = st.settle(t, a, a + .5); size = 230; m = size / 190; full = 234 * m + wide("Funded", size, "d"); x = W / 2 - full / 2
    mark(cv, x, 330 - (1 - k) * 80, m, min(1, k)); text(cv, "Funded", x + 234 * m, 330 + 180 * m - (1 - k) * 80, size, WHITE, min(1, k), "d")
    b = A("l2") - .05; text(cv, "Find out what's worth building.", W / 2, 780 + (1 - inn(t, b)) * 20, 84, YEL, inn(t, b) if t >= b else 0, "d", .5)

surf = sk.Surface(W, H)
def scene(t, i):
    cv = surf.getCanvas(); cv.clear(rgba(WALL))
    for f in (opening, many, the_ad, rivals, compare, test, recap, ending, steps): f(cv, t)
    return cv2.cvtColor(np.asarray(surf.makeImageSnapshot().toarray(colorType=sk.kRGBA_8888_ColorType)), cv2.COLOR_RGBA2RGB)

if __name__ == "__main__":
    o = ROOT / "film/out"; o.mkdir(exist_ok=True)
    for s in map(float, sys.argv[2:]): cv2.imwrite(str(o / f"s{s:05.2f}.jpg"), cv2.cvtColor(scene(s, round(s * FPS)), cv2.COLOR_RGB2BGR), [1, 90])
