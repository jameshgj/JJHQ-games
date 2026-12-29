"""Rock skin for the Moon's basalt: one square picture that tiles, made in code (no photograph, no generator).
  python3 skin.py ../game/assets/rock_skin.jpg
Red: how light the rock is.  Green, blue: slope of the surface along the picture's x and y (128 = flat, +-1 rise over run at the ends).
The relief is broken rock: tilted flat facets of three sizes with sharp edges where they meet, a fine grain, small gas pits and a few cracks."""
import sys
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from PIL import Image
N = 1024; rng = np.random.default_rng(5)
yy, xx = np.mgrid[0:N, 0:N] / N; P = np.stack([xx.ravel(), yy.ravel()], 1)


def spectral(power, lo, hi, seed):                          # periodic noise, unit spread
    r = np.random.default_rng(seed); f = np.fft.fftfreq(N) * N; k = np.hypot(*np.meshgrid(f, f)); k[0, 0] = 1
    a = k ** -power * (k >= lo) * (k <= hi); n = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return (n - n.mean()) / n.std()


def facets(n, tilt, seed):                     # lower envelope of tilted planes round scattered points: flat faces, sharp ridges
    r = np.random.default_rng(seed); p = r.random((n, 2)); s = r.normal(0, tilt, (n, 2)); h = r.random(n) * tilt / np.sqrt(n) * .8
    off = [(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1)]; T = np.concatenate([p + o for o in off]); S = np.tile(s, (9, 1)); H = np.tile(h, 9)
    w = .0025 * np.stack([spectral(1.6, 2, 60, seed + 1), spectral(1.6, 2, 60, seed + 2)], -1).reshape(-1, 2) * (40 / n) ** .5
    q = P + w; d, i = cKDTree(T).query(q, k=14); z = H[i] + ((q[:, None] - T[i]) * S[i]).sum(-1) + 1.5 * tilt * d
    return z.min(1).reshape(N, N)


big, mid, small = facets(26, .55, 11), facets(150, .6, 21), facets(1300, .5, 31)
h = big + .8 * mid + .55 * small + .00022 * spectral(1.1, 40, 400, 41) + .0011 * spectral(1.9, 4, 90, 42)
pits = np.zeros((N, N)); q = rng.random((900, 2)) * N
for (x, y), r in zip(q, rng.gamma(2., 1.0, 900) + .8):
    R = int(r * 2 + 2); ix = np.arange(int(x) - R, int(x) + R + 1); iy = np.arange(int(y) - R, int(y) + R + 1)
    d = np.hypot(*np.meshgrid(ix - x, iy - y)) / r; pits[np.ix_(iy % N, ix % N)] = np.maximum(pits[np.ix_(iy % N, ix % N)], np.clip(1 - d * d, 0, 1) * r / 1024 * .45)
h -= pits
a, b = spectral(1.7, 2, 200, 51), spectral(1.5, 2, 30, 52)
crack = np.exp(-(a / .010) ** 2) * np.clip(b * 1.2 - .3, 0, 1); h -= .00018 * gaussian_filter(crack, 1., mode='wrap')
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2
hollow = h - gaussian_filter(h, 14, mode='wrap'); hollow /= hollow.std()
alb = .5 + .045 * spectral(1.4, 2, 300, 61) + .03 * spectral(.4, 60, 500, 62) + .05 * np.clip(hollow, -2.5, 1.5) - .07 * np.clip(crack, 0, 1) - .12 * (pits > .0006)
E = lambda v: np.clip(v * 127.5 / 1.0 + 128, 0, 255)
im = np.stack([np.clip(alb, 0, 1) * 255, E(gx), E(gy)], -1).astype(np.uint8)
gx = 1.6 * np.tanh(gx / 1.6); gy = 1.6 * np.tanh(gy / 1.6); gx -= gx.mean(); gy -= gy.mean(); k = .36 / max(gx.std(), gy.std()); gx *= k; gy *= k
print('slope spread', gx.std().round(3), gy.std().round(3), 'mean', gx.mean().round(4), 'albedo', alb.mean().round(3))
Image.fromarray(im).save(sys.argv[1], quality=86, subsampling=0)
if len(sys.argv) > 2:
    n = np.stack([-gx, -gy, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); l = np.array([-.6, -.5, .62]); l /= np.linalg.norm(l)
    v = np.clip(n @ l, 0, 1) * alb * 2 * 200; Image.fromarray(np.tile(np.clip(v, 0, 255).astype(np.uint8), (2, 2))).resize((1024, 1024)).save(sys.argv[2])
