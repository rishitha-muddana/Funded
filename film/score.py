"""Soundtrack: narration in front, soft music behind it that dips when she speaks, and small paper sounds on the picture's own times."""
import sys, numpy as np, soundfile as sf
from pathlib import Path
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt
sys.path.insert(0, str(Path(__file__).parent))
import film as F
A, Z = F.A, F.Z
SR, N = 48000, 48000 * F.SECONDS
rng = np.random.default_rng(5); T = lambda d: np.arange(int(d * SR)) / SR; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
class Bus:
    def __init__(s): s.dry, s.wet = np.zeros((N, 2)), np.zeros((N, 2))
    def put(s, x, t, g=1.0, pan=0.0, send=.3):
        i = int(t * SR); x = x[: max(0, N - i)]
        if i < 0 or not len(x): return
        lr = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * g; s.dry[i:i + len(x)] += lr; s.wet[i:i + len(x)] += lr * send
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
def wood(m, d=1.0): t, f = T(d), hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.6) + .28 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 18)) * np.minimum(1, t * 700)
def pluck(m, d=1.4): t, f = T(d), hz(m); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (2.6 + 2.4 * k)) / k ** 1.4 for k in range(1, 7)) * np.minimum(1, t * 500)
def pad(ms, d): t = T(d); e = np.minimum(1, t / .9) * np.minimum(1, (d - t) / 1.1); return sum(np.sin(2 * np.pi * hz(m) * t + .5 * np.sin(2 * np.pi * .2 * t + m)) for m in ms) * e / len(ms)
def tick(lo=2200, hi=8000, d=.035): t = T(d); return band(rng.standard_normal(len(t)), lo, hi) * np.exp(-t * 130)
def slap(): t = T(.22); return band(rng.standard_normal(len(t)), 140, 1700) * np.exp(-t * 34) + .8 * np.sin(2 * np.pi * 92 * t) * np.exp(-t * 22)
def swish(d=.7): t = T(d); return band(rng.standard_normal(len(t)), 1200, 6000) * np.sin(np.pi * t / d) ** 1.5
mu, fx = Bus(), Bus()
CH = [(50, [62, 66, 69, 74]), (55, [62, 67, 71, 74]), (47, [62, 66, 71, 74]), (45, [61, 64, 69, 73])]
B = 60 / 112
for n in range(int((A("l1") - .4) / B * 2)):
    t = n * B / 2; root, ns = CH[int(t // (4 * B)) % 4]; s = n % 8; fast = A("e1") < t < A("h1")
    if fast or s in (0, 2, 3, 5, 6): mu.put(wood(ns[[0, 2, 1, 3, 2, 1, 3, 2][s]]), t, .30 if s else .36, .3 * (-1) ** n)
    if s == 0: mu.put(pluck(root, 1.8), t, .34, 0, .1)
for k in range(int(A("l1") / (4 * B)) + 1): mu.put(pad([m - 12 for m in CH[k % 4][1]], 4 * B + 1), k * 4 * B, .20, 0, .5)
for m, d in ((50, 0), (57, .03), (62, .06), (66, .1), (69, .15), (74, .22)): mu.put(pluck(m, 3.4), A("l1") + d, .30, 0, .7)
mu.put(pad([50, 57, 62, 66], F.SECONDS - A("l1")), A("l1"), .26, 0, .6); mu.put(wood(81, 1.6), A("l2") + .1, .3, 0, .7); mu.put(wood(86, 1.8), A("l2") + .4, .24, 0, .7)
P = fx.put
P(slap(), .15, .3); P(slap(), A("a2"), .3); P(slap(), A("b1"), .5); P(swish(.6), A("b2") - .3, .22)
P(swish(.5), A("c1") + .45, .25); P(slap(), A("c1") + .95, .5); P(swish(.6), A("d2") + .8, .30, -.3); P(slap(), A("d3"), .5, .3); P(swish(.7), A("d4") + .5, .30, -.3); P(slap(), A("d5"), .5, .3)
for i in range(60): P(tick(1500 + 40 * i, 6500), A("e1") + .1 + 1.4 * (i / 60) ** .7, .16, rng.uniform(-.7, .7))
P(slap(), A("e1") + 1.6, .5)
for i in range(10): P(tick(), A("f1") + .4 + i * .05, .28, -.5)
for i in range(7): P(tick(), A("f2") + .3 + i * .05, .28, .5)
for i in range(10): P(tick(), A("g2") + .1 + i * .015, .16, -.4)
for i in range(35): P(tick(1800 + 60 * i, 8000), A("g3") + .1 + i * .03, .20, -.6 + i * .03)
for i in range(2): P(slap(), A("g3") + 2.0 + i * .1, .3, -.5)
P(slap(), A("g4"), .5, .5); P(slap(), A("h1"), .5)
for i in range(50): P(tick(), A("i1") + .1 + i * .018, .12, -.6 + (i % 10) * .13)
P(swish(.5), A("i2"), .25); P(slap(), A("i2") + .4, .4, .4); P(slap(), A("i2") + .8, .4)
for m, d in ((78, 0), (85, .13)): P(pluck(m), A("i3") + 1.5 + d, .30, 0, .6)
for i in range(49): P(wood(74 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 25), .25), A("j1") + .1 + i * .017, .10, -.5 + i * .02)
for i in range(4): P(wood(66, .4), A("j2") + i * .07, .22, .3)
for k in ("k2", "k3", "k4"): P(slap(), A(k) + .1, .42, dict(k2=-.5, k3=0, k4=.5)[k])
t = T(1.6); ir = np.stack([rng.standard_normal(len(t)), rng.standard_normal(len(t))], 1) * np.exp(-t * 4.5)[:, None]; ir = sosfilt(butter(2, [250, 6000], "band", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
room = lambda b: b.dry + np.stack([fftconvolve(b.wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1) * .9
v, vr = sf.read(Path(__file__).parent / "voice/narration.flac"); v = resample_poly(v, SR, vr)[:N]; v = np.pad(v, (0, N - len(v)))
v = sosfilt(butter(2, 75, "high", fs=SR, output="sos"), v); rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > .01] ** 2)); v *= .16 / rms(v)
talk = gaussian_filter1d(maximum_filter1d((np.abs(v[::480]) > .012).astype(float), 34), 9); talk = np.interp(np.arange(N), np.arange(len(talk)) * 480, talk)[:, None]
m, e = room(mu), room(fx); m *= .050 / np.sqrt((m ** 2).mean()); e *= .5 * .16 / np.abs(e).max() * 2.2
MUSIC = m * (1 - .62 * talk) + e * (1 - .45 * talk)
mix = MUSIC + v[:, None]; k = int(1.2 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
MIX = (np.tanh(mix * 1.1) / 1.1).astype(np.float32); MIX /= max(1, np.abs(MIX).max() / .9)
if __name__ == "__main__":
    d = talk[:, 0] > .9; print("voice over music while talking: %.1f dB" % (20 * np.log10(np.sqrt((v[d] ** 2).mean()) / np.sqrt((MUSIC[d] ** 2).mean()))))
