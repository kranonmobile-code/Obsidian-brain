"""Seamless rising-smoke loop for the Category Rail background (numpy + ffmpeg).

No source footage: the smoke is procedural, so it loops perfectly and costs
nothing. Spatially periodic fbm textures (spectral synthesis) drift upwards at
different speeds through a slowly moving warp field; the loop closes with a
variance-preserving crossfade between field(t) and field(t - T), so contrast
does not dip halfway. The result is white smoke on black, meant to be
screen-blended at low opacity.

usage: python smoke-loop.py OUT.mp4 [--preview SHEET.png] [--poster POSTER.webp]
"""
import subprocess
import sys

import numpy as np

W, H, FPS, T = 432, 768, 24, 10.0
FRAMES = int(FPS * T)
rng = np.random.default_rng(20261210)


def periodic_fbm(h, w, beta, aniso=1.0, cut=0.12):
    """Tileable noise with a k^-beta power spectrum; aniso > 1 stretches it vertically."""
    ky = np.fft.fftfreq(h)[:, None] * aniso
    kx = np.fft.fftfreq(w)[None, :]
    k = np.sqrt(kx * kx + ky * ky)
    k[0, 0] = 1.0
    amp = k ** (-beta / 2.0) * np.exp(-((k / cut) ** 2))
    amp[0, 0] = 0.0
    spec = amp * (rng.standard_normal((h, w)) + 1j * rng.standard_normal((h, w)))
    f = np.real(np.fft.ifft2(spec))
    return ((f - f.mean()) / f.std()).astype(np.float32)


def sample(tex, x, y):
    """Bilinear lookup with wrap-around."""
    h, w = tex.shape
    x0 = np.floor(x)
    y0 = np.floor(y)
    fx = (x - x0).astype(np.float32)
    fy = (y - y0).astype(np.float32)
    x0 = x0.astype(np.int64) % w
    y0 = y0.astype(np.int64) % h
    x1 = (x0 + 1) % w
    y1 = (y0 + 1) % h
    top = tex[y0, x0] * (1 - fx) + tex[y0, x1] * fx
    bot = tex[y1, x0] * (1 - fx) + tex[y1, x1] * fx
    return top * (1 - fy) + bot * fy


A = periodic_fbm(512, 512, 3.2, aniso=1.8)   # big plumes, stretched upwards
B = periodic_fbm(512, 512, 2.6, aniso=1.4)   # finer curls
U = periodic_fbm(256, 256, 3.6)              # warp x
V = periodic_fbm(256, 256, 3.6)              # warp y
S = periodic_fbm(256, 256, 3.8)              # static clearings

Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
CLEAR = 0.45 + 0.55 * np.clip((sample(S, X * 0.35, Y * 0.35) + 1.1) / 2.2, 0, 1)


def field(t):
    # sampling below the pixel as t grows = content rising
    u = sample(U, X * 0.42, (Y + 16 * t) * 0.42)
    v = sample(V, X * 0.42 + 97, (Y + 16 * t) * 0.42)
    xw = X + 48 * u
    yw = Y + 48 * v
    a = sample(A, xw * 0.72, (yw + 26 * t) * 0.72)
    b = sample(B, (xw + 5 * t) * 1.25, (yw + 44 * t) * 1.25)
    return (0.74 * a + 0.46 * b) / np.hypot(0.74, 0.46)


def frame(i):
    t = i / FPS
    th = 0.5 * np.pi * t / T
    n = np.cos(th) * field(t) + np.sin(th) * field(t - T)  # variance-preserving loop
    wisps = np.clip((n + 0.35) / 2.9, 0, 1) ** 1.9           # translucent body, no flat plateaus
    haze = np.clip((n + 2.0) / 4.0, 0, 1) * 0.16              # thin veil between the wisps
    d = (wisps * 0.84 + haze) * CLEAR
    rgb = d[..., None] * np.array([236, 230, 224], np.float32) * 0.85
    rgb += rng.uniform(-0.5, 0.5, rgb.shape).astype(np.float32)  # dither against banding
    return np.clip(rgb, 0, 255).astype(np.uint8)


def main():
    out = sys.argv[1]
    args = sys.argv[2:]
    if "--preview" in args:
        sheet = args[args.index("--preview") + 1]
        tiles = [frame(i) for i in (0, FRAMES // 3, 2 * FRAMES // 3, FRAMES - 1)]
        img = np.concatenate(tiles, axis=1)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                        "-s", f"{img.shape[1]}x{img.shape[0]}", "-i", "-", sheet],
                       input=img.tobytes(), check=True)
        return
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "29",
         "-profile:v", "high", "-pix_fmt", "yuv420p", "-g", str(FPS * 2), "-movflags", "+faststart", out],
        stdin=subprocess.PIPE)
    for i in range(FRAMES):
        enc.stdin.write(frame(i).tobytes())
    enc.stdin.close()
    enc.wait()
    if "--poster" in args:
        poster = args[args.index("--poster") + 1]
        img = frame(0)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                        "-s", f"{W}x{H}", "-i", "-", "-quality", "72", poster],
                       input=img.tobytes(), check=True)


if __name__ == "__main__":
    main()
