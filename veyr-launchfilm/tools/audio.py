#!/usr/bin/env python3
"""Soundtrack of ENTER, synthesised from nothing (numpy only, no samples, no libraries of others).
Reads out/cues.json (node tools/cues.mjs), writes out/enter-audio.wav (48 kHz stereo, 30.0 s).

Idea: the city is a keyboard, so every tower is a THOCK with a pitch. V-E-Y-R = D F A C, an unfinished chord.
ENTER = the click of a clasp + low D; the reveal resolves to D major. The mug falls into the first frame of the loop.
"""
import json, os, subprocess, sys
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'out')
C = json.load(open(os.path.join(OUT, 'cues.json')))
SR, DUR = 48000, C['duration']
N = SR * DUR
P, EV = C['press'], C['ev']
TAU = 2 * np.pi
R = np.random.default_rng(29)
D2 = 73.42
note = lambda semi: D2 * 2 ** (semi / 12)

# ------------------------------------------------------------------ toolbox
dry, city, room = (np.zeros((N + SR * 4, 2)) for _ in range(3))
tt = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: R.standard_normal(int(d * SR))
def filt(x, lo=None, hi=None, n=2):
    f = np.fft.rfftfreq(len(x), 1 / SR); g = np.ones_like(f)
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * n))
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** (2 * n))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))
def modes(d, fs, decs, amps, bend=0.0):
    t = tt(d); y = np.zeros_like(t)
    for f, k, a in zip(fs, decs, amps):
        ph = TAU * f * (t + bend * 0.02 * (1 - np.exp(-t / 0.02)))
        y += a * np.sin(ph + f) * np.exp(-t / k)
    return y * np.minimum(1, t / 0.0006)
def env(d, pts):
    t = tt(d); xs, ys = zip(*pts); return np.interp(t, xs, ys)
def sweep(d, f_of_u, gain_of_u, width=0.55, bands=16, lo=60, hi=11000):
    """noise whose colour moves in time: f_of_u and gain_of_u take u = 0..1"""
    t = tt(d); u = t / d; y = np.zeros_like(t); fc = np.geomspace(lo, hi, bands); target = np.log(f_of_u(u))
    for f in fc:
        b = filt(noise(d), f / 1.25, f * 1.25, 3); b /= np.std(b) + 1e-9
        y += b * np.exp(-(((np.log(f) - target) / width) ** 2))
    return y * gain_of_u(u) * 0.3
def norm(x, peak=1.0): return x * peak / (np.max(np.abs(x)) + 1e-9)
def put(x, t, g=1.0, pan=0.0, c=0.0, r=0.0, bus=None):
    """pan -1..1 (number or array), c = send to the city reverb, r = send to the room reverb"""
    i = int(round(t * SR)); x = np.asarray(x) * g
    if i < 0: x, i = x[-i:], 0
    x = x[: len(dry) - i]
    p = (np.clip(pan if np.isscalar(pan) else pan[: len(x)], -1, 1) + 1) * np.pi / 4
    st = np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.2
    dry[i:i + len(x)] += st
    if c: city[i:i + len(x)] += st * c
    if r: room[i:i + len(x)] += st * r
smooth = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))

# ------------------------------------------------------------------ instruments
def thock(size=1.0, pitch=None, bright=1.0, d=1.6):
    """giant mechanical key: two-stage switch, wooden body, pitched mallet, sub, falling grit"""
    s = 1 + 0.22 * (size - 1); y = np.zeros(int(d * SR)); t = tt(d)
    click = filt(noise(0.03), 1600, 7000) * np.exp(-tt(0.03) / 0.0024)
    y[:len(click)] += click * 0.36 * bright; o = int(0.011 * SR); y[o:o + len(click)] += click[::1] * 0.6 * bright
    y += np.roll(modes(d, np.array([298, 437, 705, 1120, 1760]) / s, np.array([.075, .06, .04, .024, .013]) * s, [.95, .7, .5, .3 * bright, .16 * bright], bend=2.4), o)
    f = 58 + 120 * np.exp(-t / 0.035); y += 0.95 * np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / (0.15 * s))
    y += 0.62 * np.sin(TAU * 45 / s * t) * np.exp(-t / (0.42 * s)) * np.minimum(1, t / 0.012)
    y += filt(noise(d), 30, 170) * 1.6 * np.exp(-t / (0.34 * s)) * np.minimum(1, t / 0.02) * size * 0.5
    grit = np.zeros_like(y); k = (R.uniform(0.05, min(0.75, d * 0.8), int(70 * size)) ** 1.4 * SR).astype(int); k = k[k < len(y)]; grit[k] = R.standard_normal(len(k)); y += filt(grit, 1100, 5200) * 5.5 * np.exp(-t / 0.3) * size * 0.5
    if pitch: y += 0.5 * modes(d, [pitch, pitch * 2, pitch * 3.98, pitch * 5.9], [.75, .42, .12, .05], [.9, .5, .16, .07])
    return norm(y)
def release(size=1.0):
    y = modes(0.25, np.array([520, 860, 1390, 2600]) / (1 + .2 * (size - 1)), [.03, .022, .014, .006], [.8, .6, .4, .3]); y[:1440] += filt(noise(0.03), 2200, 8000) * np.exp(-tt(0.03) / 0.002) * 0.4; return norm(y)
def tap(f=900, d=0.09, hard=0.4):
    y = modes(d, [f, f * 1.51, f * 2.37], [.016, .011, .006], [.8, .5, .3]); k = int(0.012 * SR); y[:k] += filt(noise(0.012), 2500, 9000) * np.exp(-tt(0.012) / 0.0014) * hard; return norm(y)
def flutter(d, gain, dens=34, lo=1500, hi=7500):
    """paper wings: noise chopped by many random flaps, stereo"""
    out = []
    for _ in range(2):
        m = np.interp(tt(d), np.arange(0, d + 0.1, 1 / dens), R.random(len(np.arange(0, d + 0.1, 1 / dens))) ** 2.2); x = filt(noise(d), lo, hi)
        out.append(x / np.std(x) * m * gain(tt(d) / d))
    return np.stack(out, 1)
def put2(st, t, g=1.0, c=0.0, r=0.0):
    i = int(round(t * SR)); st = st[: len(dry) - i] * g; dry[i:i + len(st)] += st
    if c: city[i:i + len(st)] += st * c
    if r: room[i:i + len(st)] += st * r
def wing(d, rate, f=3000):
    """one butterfly close by"""
    t = tt(d); ph = np.cumsum(rate * (1 + 0.15 * np.sin(TAU * 1.7 * t))) / SR; pulse = np.exp(-((ph % 1) / 0.16) ** 2) + 0.5 * np.exp(-(((ph % 1) - 0.5) / 0.12) ** 2)
    x = filt(noise(d), f * 0.5, f * 1.8); return x / np.std(x) * pulse * 0.25
def murmur(d, f0, f1, rough=27, vow=(620, 1250, 2500)):
    """mrrp? : a big cat asking a question"""
    t = tt(d); u = t / d; f = f0 + (f1 - f0) * u ** 1.7; ph = TAU * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 22)) * (0.55 + 0.45 * np.sin(TAU * rough * t) * (1 - 0.6 * u)) + 0.1 * noise(d)
    y = sum(filt(src, v / 1.18, v * 1.18, 3) * a for v, a in zip(vow, (1, .6, .25))) + 0.5 * filt(src, 90, 420)
    return norm(y * np.sin(np.pi * np.clip(u * 1.02, 0, 1)) ** 0.7)
def pad(d, semis, cutoff, detune=0.006, voices=5, air=0.0):
    t = tt(d); L, Q = np.zeros_like(t), np.zeros_like(t)
    for s in semis:
        for v in range(voices):
            f = note(s) * (1 + detune * (v - (voices - 1) / 2) / voices * 2); ph = R.random() * TAU
            x = sum(np.sin(TAU * f * k * t + ph * k) / k for k in range(1, 13) if f * k < cutoff * 3 and f * k < 9000) / len(semis) ** 0.5
            p = v / max(1, voices - 1); L += x * (1 - p * 0.8); Q += x * (0.2 + p * 0.8)
    st = np.stack([filt(L, 40, cutoff), filt(Q, 40, cutoff)], 1); return st / np.max(np.abs(st))
fade = lambda d, a, b: np.minimum(1, tt(d) / max(a, 1e-3)) * np.minimum(1, (d - tt(d)) / max(b, 1e-3))

# ------------------------------------------------------------------ 0. air: wind over the city, later the quiet of a room
for ch, pn in ((0, -0.8), (1, 0.8)):
    w = filt(noise(DUR), 90, 620); w /= np.std(w); g = np.interp(tt(DUR), np.arange(0, DUR + 1, 0.8), 0.5 + 0.5 * R.random(len(np.arange(0, DUR + 1, 0.8))))
    lvl = np.interp(tt(DUR), [0, 2.2, 4.7, 7.2, 7.5, 8.7, 8.9, 14, 15.9, 17.0, 20.15, 20.3, 20.5, 21, 22.4, 23.4, 24.2, 30], [.8, 1, .8, .5, .22, .2, .7, .5, .55, .4, .35, .06, .06, .7, .5, .1, .06, .05])
    put(w * g * lvl, 0, 0.032, pn)
    h = filt(noise(DUR), 2500, 7000); put(h / np.std(h) * g * lvl, 0, 0.0032, -pn)

# ------------------------------------------------------------------ 1. S1 hook: the mug of the last loop is still falling ... THOCK
fall = lambda u: 3000 * (1 - u) + 380
put(sweep(P['V']['down'] + 0.26, lambda u: fall(u), lambda u: (0.45 + 0.55 * u) * np.minimum(1, (1 - u) / 0.05)), -0.3, 0.34, 0.12, c=0.08) # stops 40 ms before the hit: the gap makes it land
PITCH = {'V': 0, 'E': 3, 'Y': 7, 'R': 10}
put(thock(1.25, note(PITCH['V'] + 12)), P['V']['down'], 1.18, -0.05, c=0.34)
put(release(1.2), P['V']['up'], 0.3, -0.05, c=0.4)
put2(flutter(2.4, lambda u: np.exp(-u * 3.4) * np.minimum(1, u / 0.04) + 0.06), P['V']['down'] + 0.06, 0.13, c=0.35)
for k in range(9): put(wing(0.9, R.uniform(15, 24), R.uniform(2200, 4200)) * fade(0.9, 0.08, 0.5), P['V']['down'] + 0.1 + k * 0.09, 0.16, np.linspace(R.uniform(-1, 1), R.uniform(-1, 1), int(0.9 * SR)), c=0.15)
# window glass rattles
for k in range(26): put(tap(R.uniform(2600, 5600), 0.12, 0.1), P['V']['down'] + 0.03 + R.random() ** 1.6 * 0.55, 0.05, R.uniform(-.8, .8), c=0.3)

# ------------------------------------------------------------------ 2. S2: he is big. steps, low drone, a question
put2(pad(5.6, [-12, 0, 7], 260) * fade(5.6, 1.4, 0.9)[:, None], 1.7, 0.15, c=0.15)
put2(pad(2.6, [12, 19], 900) * fade(2.6, 1.7, 0.7)[:, None], 2.1, 0.035, c=0.4)
def step(t, g, wet=0.0, pan=0.0):
    y = 0.9 * modes(0.7, [52, 78, 131, 240], [.16, .1, .05, .025], [1, .7, .5, .35]) + filt(noise(0.7), 60, 500) * np.exp(-tt(0.7) / 0.06) * 0.7
    put(norm(y), t, g, pan, c=0.35)
    if wet: put(splash(0.5, 26), t + 0.015, g * wet, pan, c=0.25)
def splash(d, n):
    y = filt(noise(d), 700, 5200) * np.exp(-tt(d) / 0.07) * 0.5
    for _ in range(n):
        a = R.uniform(0.0, d * 0.75); l = R.uniform(0.012, 0.04); f = R.uniform(500, 1900); t = tt(l); b = np.sin(TAU * (f * t + f * 9 * t * t)) * np.hanning(len(t)) * R.uniform(.15, .6); i = int(a * SR); b = b[: len(y) - i]; y[i:i + len(b)] += b
    return norm(y)
GAIT = lambda shot: [k['t'] for k in C['steps'] if k['shot'] == shot] # when his paws really touch the ground
for t, g in zip(GAIT('S2'), (.32, .36, .30)): step(t, g, 0.18, -0.2)
put(filt(noise(0.4), 220, 1500) * np.sin(np.pi * tt(0.4) / 0.4) ** 2, 3.02, 0.05, np.linspace(-0.3, 0.2, int(0.4 * SR)), c=0.2) # his head comes round
put(murmur(0.42, 150, 262), EV['headTilt'][0] + 0.03, 0.42, 0.2, c=0.25) # mrrp?
put(murmur(0.2, 215, 330, 24), EV['headTilt'][1] - 0.13, 0.3, 0.2, c=0.25) # mrp? it did it again
for t in C['cursor']:
    if 2.2 <= t < 5 or 15.9 <= t < 20.2: put(tap(1900, 0.05, 0.5), t, 0.2, -0.25, c=0.3)
    elif t > 25.5: put(tap(1900, 0.05, 0.5), t, 0.09, 0.2, r=0.4)

# ------------------------------------------------------------------ 3. S3: dive under his belly, E
put(sweep(1.5, lambda u: 380 + 2600 * np.exp(-((u - 0.62) / 0.2) ** 2), lambda u: np.sin(np.pi * u) ** 1.4), 4.62, 0.5, np.linspace(-0.5, 0.6, int(1.5 * SR)), c=0.2)
for t, g, p in zip(GAIT('S3'), (.30, .40), (-.5, .5)): step(t, g, 0.6, p)
put(sweep(0.46, lambda u: 1800 - 1300 * u, lambda u: u ** 2 * np.minimum(1, (1 - u) / 0.05)), P['E']['down'] - 0.5, 0.3, -0.2, c=0.08)
put(thock(1.35, note(PITCH['E'] + 12), 1.2), P['E']['down'], 1.0, -0.12, c=0.32)
put(splash(1.1, 90), P['E']['down'] + 0.02, 0.36, 0.1, c=0.3); put(splash(0.9, 60), P['E']['down'] + 0.12, 0.22, -0.5, c=0.3)
put2(flutter(1.5, lambda u: np.exp(-u * 3) * np.minimum(1, u / 0.05)), P['E']['down'] + 0.08, 0.13, c=0.3)
put(release(1.3), P['E']['up'], 0.26, -0.2, c=0.35)
put(wing(1.58, 15, 3300) * env(1.58, [(0, 0), (.12, .8), (.9, 1), (1.35, .7), (1.58, 0)]), 5.62, 0.34, np.interp(tt(1.58), [0, .3, .7, 1.1, 1.58], [.05, -.55, .1, -.05, .1]), c=0.25) # the one butterfly that leads the lens through the street
for k in range(9): put(np.sin(TAU * np.cumsum(R.uniform(900, 1700) * (1 + 6 * tt(0.045))) / SR) * np.hanning(int(0.045 * SR)), 5.0 + R.random() * 2.2, 0.03, R.uniform(-.8, .8), c=0.7)

# ------------------------------------------------------------------ 4. S4: everything stops for the wiggle
w0, w1 = EV['wiggle']; T = np.arange(0, w1 - w0, 1 / 2000)
ph = T * (2.6 + 2.0 * np.clip(T / (w1 - w0), 0, 1)); hits = [T[i] for i in range(1, len(T)) if int(ph[i] * 2 + 0.5) != int(ph[i - 1] * 2 + 0.5)]
for i, h in enumerate(hits):
    sh = filt(noise(0.085), 3200, 9500) * np.sin(np.pi * tt(0.085) / 0.085) ** 1.6; put(norm(sh), w0 + h - 0.03, 0.17 + 0.018 * i, 0.35 * (-1) ** i, r=0.15)
    put(modes(0.12, [430 + 34 * i, 1000 + 80 * i], [.02, .01], [1, .4]), w0 + h, 0.17, 0.25 * (-1) ** i, r=0.2)
put(norm(sweep(0.5, lambda u: 260 + 1900 * u ** 1.5, lambda u: np.sin(np.pi * u) ** 1.2)), EV['leap'][0] - 0.05, 0.46, np.linspace(0.3, -0.1, int(0.5 * SR)), c=0.25)

# ------------------------------------------------------------------ 5. S5: lands on Y, stays there
Y = P['Y']['down']
put(thock(1.9, note(PITCH['Y'] + 12)), Y, 1.0, 0.0, c=0.36)
put2(flutter(1.7, lambda u: np.exp(-u * 3) * np.minimum(1, u / 0.05)), Y + 0.08, 0.13, c=0.3)
for k in range(7): put(thock(0.6, None, 0.5, 0.4), 9.5 + k * 0.1 + R.random() * 0.05, 0.11, R.uniform(-.6, .6), c=0.25) # blocks sag under him
put(filt(noise(0.7), 180, 900) * np.sin(np.pi * tt(0.7) / 0.7) ** 2, 9.75, 0.10, 0.0, c=0.2) # content sigh
for i, t in enumerate(C['extraY']): # key repeat: funny because it does not stop
    k = i / len(C['extraY']); put(tap(620 + 520 * k, 0.07, 0.5), t, 0.26 * (1 - 0.45 * k), 0.5 * np.sin(i * 1.9), c=0.12, r=0.1)
    put(modes(0.16, [note(19 + [0, 3, 5, 7, 10][i % 5]) * (2 if k > .55 else 1)], [.05], [1]), t, 0.07, 0.5 * np.sin(i * 1.9), c=0.3)
d = 3.75; t = tt(d); rate = 23 + 2.5 * np.sin(TAU * t / 1.5); pp = np.cumsum(rate) / SR # purr, with enough mids for a phone speaker
pulse = np.exp(-((pp % 1) / 0.2)) ; pur = filt(noise(d), 45, 260) * 2.2 + filt(noise(d), 320, 1100) * 0.65
breath = 0.62 + 0.38 * np.sin(TAU * t / 1.5); put(norm(pur * pulse * breath * fade(d, 0.5, 0.25)), 10.35, 0.34, 0.0, c=0.06)
put2(pad(5.0, [-12, 0, 3, 7], 420) * fade(5.0, 1.2, 0.35)[:, None], 9.4, 0.12, c=0.2)
d = EV['noseLanding'] - 11.0; put(wing(d, 13, 3600) * env(d, [(0, .2), (d * .5, 1), (d, .7)]), 11.0, 0.22, 0.75 * np.sin(np.linspace(-1.5, 6.6, int(d * SR))), r=0.2)
put(modes(0.5, [2637, 5274, 7400], [.12, .06, .03], [1, .4, .2]), EV['noseLanding'], 0.075, 0.05, c=0.5)
put(murmur(0.34, 205, 150, 22), EV['crossEyed'][0] + 0.12, 0.3, 0.0, c=0.2)

# ------------------------------------------------------------------ 6. S6: ah ... ah ... sneeze
def inhale(d, f0, f1):
    t = tt(d); u = t / d; e = np.sin(np.pi * u ** 0.75) ** 0.8; ph = TAU * np.cumsum(f0 + (f1 - f0) * u) / SR
    src = noise(d) * 0.9 + 0.75 * sum(np.sin(k * ph) / k for k in range(1, 18)) * (0.7 + 0.3 * np.sin(TAU * 31 * t))
    return norm(sum(filt(src, f / 1.2, f * 1.2, 3) * a for f, a in ((730, 1), (1180, .8), (2650, .5))) * e)
put(inhale(0.33, 175, 215), EV['ah1'], 0.26, 0, c=0.15); put(inhale(0.42, 190, 265), EV['ah2'], 0.40, 0, c=0.15)
s = EV['sneeze']; d = 0.7; t = tt(d)
burst = filt(noise(d), 1900, 9500) * np.exp(-t / 0.055) * 1.3 + filt(noise(d), 160, 900) * np.exp(-t / 0.13) * 1.2 + 0.9 * np.sin(TAU * np.cumsum(70 + 150 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.12)
put(norm(burst), s, 0.95, 0.0, c=0.4)
put(sweep(0.95, lambda u: 3800 * (1 - u) ** 1.3 + 260, lambda u: np.minimum(1, u / 0.03) * (1 - u) ** 1.2), s + 0.01, 0.62, 0.0, c=0.3)
put2(flutter(1.2, lambda u: np.exp(-u * 3.2), 46), s + 0.02, 0.26, c=0.3)
put(thock(0.85, note(PITCH['R'] + 12), 1.1), P['R']['down'], 0.8, 0.05, c=0.3) # forehead on R
put(modes(0.35, [176, 352, 610], [.09, .05, .02], [1, .5, .3]), P['R']['down'] + 0.004, 0.42, 0.05, c=0.15) # bonk
put(release(1.0), P['R']['up'], 0.22, 0.05, c=0.35); put(release(1.6), P['Y']['up'], 0.16, 0.1, c=0.35)
put2(flutter(1.2, lambda u: np.exp(-u * 3.5) * np.minimum(1, u / 0.05)), P['R']['down'] + 0.08, 0.09, c=0.3)

# ------------------------------------------------------------------ 7. S7: silence, a stare, the wrong end of the cat
put2(pad(4.5, [24, 31], 2600, 0.004, 3) * (np.linspace(0, 1, int(4.5 * SR)) ** 1.6 * fade(4.5, 0.5, 0.03))[:, None], 15.7, 0.036, c=0.5)
put2(pad(4.4, [-12, -5], 200) * (np.linspace(0.3, 1, int(4.4 * SR)) * fade(4.4, 0.6, 0.04))[:, None], 15.8, 0.12, c=0.1)
for t in np.arange(16.0, 18.4, 0.8): # his heart, or yours
    put(modes(0.4, [48, 71, 140], [.09, .06, .03], [1, .6, .35]), t, 0.17, 0); put(modes(0.4, [44, 66, 130], [.08, .05, .025], [1, .6, .3]), t + 0.21, 0.11, 0)
h = filt(noise(0.42), 260, 1900) * np.exp(-tt(0.42) / 0.11) * np.minimum(1, tt(0.42) / 0.012); put(norm(h), EV['turnAway'][0] + 0.04, 0.3, 0.05, c=0.15) # hmpf
d = 5.3; q = np.interp(tt(d) + 15.6, np.arange(len(C['heat'])) / 50 + C['heat0'], C['heat']) # the emblem hums louder the closer he gets
put2(pad(d, [12, 19, 24], 2400, 0.006, 3) * (np.maximum(0, q - 0.25) ** 1.5 * fade(d, 0.2, 0.3) * (tt(d) + 15.6 < P['ENTER']['down']))[:, None], 15.6, 0.085, c=0.35)
for t in EV['pawSteps']: put(modes(0.16, [310, 520], [.03, .015], [1, .4]), t + 0.1, 0.12, 0.05, c=0.2) # the joint creaks: closer, closer
M = EV['tailMiss']; put(sweep(0.5, lambda u: 420 + 1500 * np.sin(np.pi * u), lambda u: np.sin(np.pi * u) ** 1.6), M - 0.22, 0.31, np.linspace(-0.35, 0.45, int(0.5 * SR)), c=0.2) # so close
put(sweep(0.36, lambda u: 500 + 900 * u, lambda u: np.sin(np.pi * u) ** 1.5), EV['tailDrop'] - 0.33, 0.28, np.linspace(-0.2, 0.25, int(0.36 * SR)))
for t in np.arange(18.72, EV['tailDrop'] - 0.1, 0.235): put(modes(0.3, [62, 97, 180, 420], [.07, .045, .025, .012], [1, .7, .4, .15]), t, 0.13 - 0.05 * (t - 18.72) / 1.4, -0.1 - 0.25 * (t - 18.72), c=0.3) # he strolls off, nothing happened
put(murmur(0.17, 250, 390, 26), EV['tailDrop'] + 0.2, 0.55, -0.3, c=0.15) # mrp?!
e = P['ENTER']['down'] # the clasp: two bright metal ticks, a few links settling
for dt, g, k in ((0.0, .8, 1.0), (0.036, 1.0, 1.13)):
    c = modes(0.4, np.array([2350, 3718, 5140, 6893, 9120]) * k, [.055, .04, .03, .021, .013], [1, .8, .7, .5, .35]); c[:480] += filt(noise(0.01), 4000, 12000) * np.exp(-tt(0.01) / 0.001) * 1.4; put(norm(c), e + dt, 0.46 * g, 0.15, c=0.25)
for k in range(7): put(modes(0.12, [R.uniform(4800, 8800)], [.018], [1]), e + 0.07 + R.random() ** 1.5 * 0.2, 0.05, R.uniform(0, .5), c=0.4)
put(thock(2.3, note(0), 1.0, 2.2), e + 0.004, 1.0, 0.1, c=0.3)
for i, k in enumerate(C['wave']): put(tap(420 + 380 * (1 - i / 61) + R.uniform(-40, 40), 0.08, 0.6), k['t'], 0.24, np.clip(k['x'] / 80, -1, 1), c=0.12) # the ring wave plays the whole keyboard

# ------------------------------------------------------------------ 8. S8: megaswarm, one breath backwards
b = EV['swarmErupt']; t = tt(2.6)
put(np.sin(TAU * np.cumsum(33 + 70 * np.exp(-t / 0.09)) / SR) * np.exp(-t / 0.7), b, 0.56, 0)
put(filt(np.tanh(3 * np.sin(TAU * np.cumsum(66 + 60 * np.exp(-t / 0.08)) / SR)), 60, 900) * np.exp(-t / 0.4), b, 0.32, 0, c=0.2) # audible on a phone
d = 3.5; put2(flutter(d, lambda u: np.interp(u, [0, .05, .3, .58, .78, .9, 1], [0, .75, 1, .85, .35, .5, 0]), 52, 900, 8000), b, 0.34, c=0.2)
for p in (-0.9, 0.9): put(sweep(d, lambda u: 420 + 2500 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** 2, lambda u: np.interp(u, [0, .06, .45, .62, 1], [0, .8, 1, .4, 0])), b, 0.42, p, c=0.15)
for k in range(22): put(wing(0.35, R.uniform(17, 27), R.uniform(1600, 3600)) * np.hanning(int(0.35 * SR)), b + 0.15 + R.random() * 1.8, 0.4, np.linspace(-1, 1, int(0.35 * SR)) * R.choice([-1, 1])) # wings past the lens
up = EV['emblemForm'][1] - 20.9; t = tt(up); u = t / up # rise: the unfinished chord climbs
ri = sum(np.sin(TAU * np.cumsum(note(s) * 2 ** (u * 1.0)) / SR * k) / k for s in (0, 3, 7, 10) for k in range(1, 7)); put(norm(filt(ri, 120, 3200) * u ** 2.2 * np.minimum(1, (1 - u) / 0.02)), 20.9, 0.26, 0, c=0.25)
B = EV['emblemForm'][1] # the emblem: D major, open
put2(pad(2.5, [-12, 0, 7, 12, 16, 19, 24], 2600, 0.007, 5) * np.interp(tt(2.5), [0, .03, .5, 1.3, 2.5], [0, 1, .8, .30, 0])[:, None], B, 0.38, c=0.35)
put(modes(2.6, [note(12), note(24), note(28), note(31), note(36), note(40)], [1.1, .9, .7, .6, .4, .3], [1, .7, .5, .45, .3, .16]), B, 0.2, 0, c=0.5)
put(np.sin(TAU * note(-12) * tt(2.2)) * np.exp(-tt(2.2) / 0.8), B, 0.32, 0)
f0, f1 = EV['emblemHold'], EV['urlFill'][0] + 0.2 # red rain into the search field
put(sweep(f1 - f0, lambda u: 3600 * (1 - u) ** 1.2 + 420, lambda u: np.sin(np.pi * u) ** 1.1), f0, 0.42, np.linspace(0.2, -0.35, int((f1 - f0) * SR)), r=0.2)
put2(flutter(1.5, lambda u: np.sin(np.pi * u) ** 1.2, 48), f0, 0.13, r=0.2)
a0, a1 = EV['urlFill']; scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24] # j e w e l r y . c o m
for i in range(11):
    x = a0 + (i + 0.5) / 11 * (a1 - a0); put(tap(980 + 40 * i, 0.07, 0.6), x, 0.44, -0.45 + 0.08 * i, r=0.25); put(modes(0.7, [note(24 + scale[i]), note(36 + scale[i])], [.16, .07], [1, .35]), x, 0.17, -0.45 + 0.08 * i, r=0.5)
for i, s in enumerate((24, 28, 31, 36)): put(modes(1.8, [note(s), note(s + 12), note(s + 12) * 1.503], [.26, .15, .08], [1, .4, .12]), a1 + 0.05 + i * 0.055, 0.17, -0.2 + i * 0.14, r=0.4) # the finished word

# ------------------------------------------------------------------ 9. S9: small paws, a mug, and the stare of S7 once more
T = np.arange(21.7, 24.3, 1 / 1000); st = np.interp(T, [21.7, 22.3, 22.85, 23.25, 23.6, 23.95, 24.25], [0, .7, 1.9, 3, 3.6, 4, 4.2]) * 4 # four paws per stride
for i in np.flatnonzero(np.diff(np.floor(st))):
    x = T[i]; shelf = x > 23.2; put(tap((720 if shelf else 1500) + 160 * R.random(), 0.05, 0.25 if shelf else 0.45), x, 0.05 + 0.05 * smooth(22.8, 23.6, x), np.interp(x, [21.7, 23.4, 24.2], [.35, -.35, -.2]), r=0.3)
put(norm(modes(0.3, [95, 160, 260], [.05, .035, .02], [1, .6, .3]) + filt(noise(0.3), 200, 1200) * np.exp(-tt(0.3) / 0.05) * 0.5), 24.42, 0.16, -0.2, r=0.4) # plop
G = EV['glare']; d = G[1] - G[0]; put2(pad(d, [24, 31], 2600, 0.004, 3) * (np.linspace(0, 1, int(d * SR)) ** 1.4 * fade(d, 0.3, 0.02))[:, None], G[0], 0.032, r=0.5)
put2(pad(d, [-12, -5], 200) * (np.linspace(0.3, 1, int(d * SR)) * fade(d, 0.3, 0.02))[:, None], G[0], 0.10)
def scrape(d, f0, f1):
    """ceramic on wood: stick-slip pulses exciting the cup"""
    t = tt(d); u = t / d; v = np.sin(np.pi * np.clip(u, 0, 1)) ** 0.7; rate = 70 + 60 * v + 25 * np.interp(t, np.arange(0, d + .1, .03), R.random(len(np.arange(0, d + .1, .03))))
    ph = np.cumsum(rate) / SR; ex = np.zeros_like(t); k = np.flatnonzero(np.diff(np.floor(ph))); ex[k] = R.uniform(.5, 1, len(k))
    y = sum(filt(ex, f / 1.07, f * 1.07, 3) * a for f, a in ((f0, 1), (f1, .8), (f0 * 2.76, .5), (f1 * 2.4, .3))); y = y / (np.std(y) + 1e-9) * 0.55
    x = filt(noise(d), 350, 2400); return norm((y + x / np.std(x) * 0.42) * v)
CUP = lambda k=1.0: modes(0.3, np.array([1410, 2320, 3650]) * k, [.05, .035, .015], [1, .6, .3])
put(CUP(0.94), EV['nudges'][0][0] - 0.05, 0.10, 0.36, r=0.5) # paw against the mug
for i, (a, b2) in enumerate(EV['nudges']):
    put(scrape(b2 - a, 640 + 60 * i, 1180 + 90 * i), a, (0.5, 0.58, 0.7)[i], 0.4, r=0.35)
    if i < 2: put(CUP(), b2 + 0.005, 0.2, 0.4, r=0.5)
w, tip = 0.0, EV['tip']; e3 = EV['nudges'][2][1] # half over the edge: it rocks on its foot, every swing smaller and quicker (twin of mugState in src/props.js)
for n in range(1, 40):
    w = (-7.4 + np.sqrt(7.4 ** 2 + 4 * 0.9 * n * np.pi)) / 1.8
    if e3 + w > tip - 0.02: break
    A = (0.17 * np.exp(-0.75 * w) + 0.03) / 0.2; put(norm(CUP(0.86 + 0.05 * (n % 2)) + 0.9 * modes(0.3, [310, 520, 840], [.03, .02, .01], [1, .6, .4])), e3 + w, 0.34 * A ** 1.2, 0.42, r=0.45)

# ------------------------------------------------------------------ 10. S10: he was never there. wet paint, a ring, and gravity
j0, j1 = EV['jump']; put(murmur(0.24, 190, 345, 24), j0 - 0.23, 0.36, -0.1, r=0.35) # mrp!
for k in range(6): put(tap(1900 + 300 * R.random(), 0.04, 0.6), j0 - 0.03 + k * 0.019, 0.12, -0.15, r=0.3) # claws on the shelf
put(sweep(j1 - j0, lambda u: 700 + 2400 * u, lambda u: np.sin(np.pi * u) ** 1.1), j0, 0.30, np.linspace(-0.1, -0.42, int((j1 - j0) * SR)), r=0.2)
sp = filt(noise(0.35), 260, 2600) * np.exp(-tt(0.35) / 0.03) + 0.9 * modes(0.35, [118, 205, 330], [.05, .035, .02], [1, .7, .4]); put(norm(sp), j1, 0.85, -0.42, r=0.45); put(splash(0.45, 22), j1 + 0.02, 0.2, -0.42, r=0.4)
put(modes(1.8, [note(24), note(31), note(36), note(40)], [.7, .5, .35, .25], [1, .5, .35, .2]), j1 + 0.03, 0.14, -0.3, r=0.6) # the picture is complete
METAL = np.array([3140, 5230, 7890, 10400]); tapT = EV['ringTap']
for dt, g in ((0.27, .42), (0.48, .27), (0.59, .18)): put(norm(modes(0.6, METAL, [.12, .09, .06, .03], [1, .8, .5, .3])), j1 + dt, g * 0.95, -0.36, r=0.45)
a0 = j1 + 0.59; d = tapT - a0; t = tt(d); rol = filt(noise(d), 700, 2600); rol = rol / np.std(rol) * (0.6 + 0.4 * np.sin(TAU * 4.6 * t)) + 0.5 * filt(noise(d), 2950, 3350, 3) / 0.12 * 0.35
put(rol * fade(d, 0.08, 0.02), a0, 0.030, np.linspace(-0.32, 0.22, int(d * SR)), r=0.3) # rolls along the shelf
put(norm(modes(0.7, METAL, [.16, .11, .07, .03], [1, .8, .5, .3])), tapT, 0.40, 0.3, r=0.5); put(CUP(), tapT, 0.30, 0.36, r=0.5) # ting
put(modes(0.3, [1290, 2140, 3320], [.06, .04, .02], [1, .7, .4]), tip + 0.05, 0.2, 0.42, r=0.4) # the foot leaves the shelf
d = DUR - tip - 0.3; put(filt(noise(d), 300, 2600) * np.linspace(0.1, 1, int(d * SR)) ** 1.3 * 0.12, tip + 0.3, 1.0, 0.42, r=0.3) # it pours
for k in range(7): put(np.sin(TAU * np.cumsum(R.uniform(380, 760) * (1 + 5 * tt(0.05))) / SR) * np.hanning(int(0.05 * SR)), tip + 0.32 + k * 0.055, 0.13, 0.42, r=0.4)
put(sweep(DUR - tip - 0.1 + 0.3, lambda u: fall(u * 0.4), lambda u: np.clip(u * 1.6, 0, 1) ** 1.5 * 0.55), tip + 0.1, 0.42, 0.3) # falls into the next loop

# ------------------------------------------------------------------ 11. S1 again: the butterfly on his toe lands with the same ping as on his nose in S5
keep = R.bit_generator.state # everything after this keeps its own noise
s0, s1 = EV['toe']; d = s0 - 0.55; put(wing(d, 13, 3600) * env(d, [(0, .2), (d * .5, 1), (d, .6)]), 0.55, 0.16, np.linspace(-0.5, -0.15, int(d * SR)), c=0.2)
put(modes(0.5, [2637, 5274, 7400], [.12, .06, .03], [1, .4, .2]), s0, 0.06, -0.12, c=0.5)
d = 2.2 - s1; put(wing(d, 14, 3400) * env(d, [(0, .3), (d * .8, 1), (d, .9)]), s1, 0.26, np.linspace(-0.1, 0.25, int(d * SR)), c=0.15) # off, past the lens, into the cut
R.bit_generator.state = keep

# ------------------------------------------------------------------ spaces and master
def conv(x, ir):
    n = len(x) + len(ir); m = 1 << (n - 1).bit_length(); return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)]
def ir(d, t60, lo, hi, taps):
    out = []
    for ch in range(2):
        y = filt(noise(d), lo, hi) * 10 ** (-3 * tt(d) / t60) * np.minimum(1, tt(d) / 0.02) * 0.05
        for (a, g) in taps: y[int((a + 0.007 * ch) * SR)] += g
        out.append(filt(y, lo, hi, 1))
    return out
cI, rI = ir(2.6, 2.1, 130, 5200, [(.086, .5), (.151, .34), (.243, .2)]), ir(0.7, 0.42, 200, 7000, [(.011, .4), (.019, .3), (.031, .2)])
mix = dry + np.stack([conv(city[:, c], cI[c]) for c in (0, 1)], 1) * 0.55 + np.stack([conv(room[:, c], rI[c]) for c in (0, 1)], 1) * 0.6
# the room swallows the city: tail of the canyon reverb must not leak into the quiet ending
mix = mix[:N]
mix = np.stack([filt(mix[:, c], 30, 17500, 2) for c in (0, 1)], 1)
mix[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))[:, None] # hard cut, no click
mix = np.tanh(mix * 0.9) / 0.9

def write(path, x):
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(3); w.setframerate(SR)
        v = np.clip(x, -1, 1) * 8388607; i = v.astype('<i4'); b = np.frombuffer(i.tobytes(), np.uint8).reshape(-1, 4)[:, :3]; w.writeframes(b.tobytes())
def measure(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]
    g = lambda k: float(r.split(k)[1].split()[0]); return g('I:'), g('LRA:'), g('Peak:')
def limit(x, ceil):
    """look-ahead peak limiter on 4x oversampled peaks"""
    n = len(x); X = np.fft.rfft(x, axis=0); up = np.fft.irfft(np.concatenate([X, np.zeros((2 * n + 1 - len(X), 2))]), 4 * n, axis=0) * 4
    pk = np.abs(up).max(1).reshape(n, 4).max(1); need = np.minimum(1, ceil / np.maximum(pk, 1e-9)); L = int(0.004 * SR)
    m = need.copy()
    for s in range(L.bit_length()): m = np.minimum(m, np.concatenate([m[1 << s:], np.ones(1 << s)])); m = np.minimum(m, np.concatenate([np.ones(1 << s), m[:-(1 << s)]]))
    k = np.hanning(2 * L + 1); g = np.convolve(np.pad(m, L, mode='edge'), k / k.sum(), 'valid')
    return x * np.minimum(g, 1)[:, None]
raw, wav = os.path.join(OUT, '_raw.wav'), os.path.join(OUT, 'enter-audio.wav')
write(raw, mix / np.max(np.abs(mix)) * 0.7); I, _, _ = measure(raw); y = mix / np.max(np.abs(mix)) * 0.7; gain = 10 ** ((-14 - I) / 20)
for _ in range(5):
    write(wav, limit(y * gain, 10 ** (-1.4 / 20))); I, LRA, TP = measure(wav)
    if abs(I + 14) < 0.15: break
    gain *= 10 ** ((-14 - I) / 20)
os.remove(raw)
print(f'{wav}: {I:.1f} LUFS, LRA {LRA:.1f}, true peak {TP:.1f} dBTP')
x = limit(y * gain, 10 ** (-1.4 / 20))
for s in C['shots']:
    a, b = int(s['start'] * SR), int(s['end'] * SR); seg = x[a:b]; print(f"{s['id']:>4} {s['name']:<7} rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dB  peak {20 * np.log10(np.abs(seg).max() + 1e-9):6.1f} dB")

m = filt(x.mean(1), 350, 14000); w = int(0.04 * SR); lv = lambda t: 20 * np.log10(np.sqrt((m[int(t * SR):int(t * SR) + w] ** 2).mean()) + 1e-9)
print('phone band, level at the event / just before:')
print('  '.join(f"{k} {lv(t + 0.004):.0f}/{lv(max(0, t - 0.06)):.0f}" for k, t in dict(V=P['V']['down'], tilt=EV['headTilt'][0] + .25, E=P['E']['down'], wiggle=w0 + hits[2], Y=P['Y']['down'], key8=C['extraY'][7], purr=11.0, sneeze=EV['sneeze'], R=P['R']['down'], cursor=17.0667, hmpf=EV["turnAway"][0] + .06, miss=EV["tailMiss"], clasp=P['ENTER']['down'], swarm=EV['swarmErupt'], emblem=B, type5=EV['urlFill'][0] + .41, scrape=EV['nudges'][0][0] + .1, wobble=e3 + 0.41, mrp=j0 - .13, splat=j1, ring=j1 + .27, ting=tapT).items()))
