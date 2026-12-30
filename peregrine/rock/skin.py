"""Rock skin for the Moon's basalt: one square picture that tiles, made in code (no photograph, no generator).
  python3 skin.py ../game/assets/rock_skin.jpg [look.png]
Red: how light the rock is.  Green, blue: slope of the surface along the picture's x and y (128 = flat, +-1 rise over run at the ends).
The blocks' own flat faces carry the form (kit.py), so the skin only gives them a surface: fine grain, a slow swell too weak to turn a face from the Sun, small gas pits, and a few long cracks.
Long faint streaks run level, as flow layers do.
No facets and no blotches: anything broad and strong here would fight the faces and would be seen to repeat."""
import sys
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
N = 1024; rng = np.random.default_rng(5)


def spectral(power, lo, hi, seed, sx=1., sy=1.):            # periodic noise, unit spread; sx, sy stretch it
    r = np.random.default_rng(seed); f = np.fft.fftfreq(N) * N; X, Y = np.meshgrid(f * sx, f * sy); k = np.hypot(X, Y); k[0, 0] = 1
    a = k ** -power * (k >= lo) * (k <= hi); n = np.fft.ifft2(np.fft.fft2(r.normal(size=(N, N))) * a).real; return (n - n.mean()) / n.std()


h = .00011 * spectral(.9, 60, 420, 41) + .00045 * spectral(1.6, 14, 120, 42) + .0016 * spectral(2.2, 3, 16, 43)
bed = spectral(1.3, 5, 130, 71, 7., 1.); h += .00026 * bed                                # the grain of the flow: long faint streaks along the picture's x, which lies level on every upright face
pits = np.zeros((N, N)); q = rng.random((420, 2)) * N
for (x, y), r in zip(q, rng.gamma(2., .8, 420) + .8):
    R = int(r * 2 + 2); ix = np.arange(int(x) - R, int(x) + R + 1); iy = np.arange(int(y) - R, int(y) + R + 1)
    d = np.hypot(*np.meshgrid(ix - x, iy - y)) / r; pits[np.ix_(iy % N, ix % N)] = np.maximum(pits[np.ix_(iy % N, ix % N)], np.clip(1 - d * d, 0, 1) * r / 1024 * .30)
h -= pits; crack = np.zeros((N, N))
for s, lo, sx, sy, gate, w in ((51, 1.5, 1., .35, .75, 1.5), (57, 1.5, .4, 1., 1.05, 1.2), (63, 3, 1., 1., 1.25, .9)):       # a crack runs along the zero line of a slow noise, where a second noise lets it; w: half its width in pixels
    a = spectral(2.6, lo, 60, s, sx, sy); g = np.hypot((np.roll(a, -1, 1) - np.roll(a, 1, 1)) / 2, (np.roll(a, -1, 0) - np.roll(a, 1, 0)) / 2); d = np.abs(a) / np.maximum(g, 1e-4)
    crack = np.maximum(crack, np.clip(1.6 - d / w, 0, 1) * np.clip((spectral(2.2, 1.5, 9, s + 1) - gate) * 5, 0, 1) * np.clip(g / g.mean(), 0, 1))
h -= .0011 * gaussian_filter(crack, .8, mode='wrap')
gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * N / 2; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * N / 2
gx = .5 * np.tanh(gx / .5); gy = .5 * np.tanh(gy / .5); gx -= gx.mean(); gy -= gy.mean(); k = .10 / max(gx.std(), gy.std()); gx *= k; gy *= k
alb = .5 + .012 * spectral(1.5, 3, 60, 61) + .020 * spectral(.5, 50, 500, 62) + .024 * bed - .26 * np.clip(gaussian_filter(crack, .6, mode='wrap'), 0, 1) - .07 * (pits > .0004)
E = lambda v: np.clip(v * 127.5 + 128, 0, 255)
im = np.stack([np.clip(alb, 0, 1) * 255, E(gx), E(gy)], -1).round().astype(np.uint8)
print('slope spread', gx.std().round(3), gy.std().round(3), 'largest', np.abs(gx).max().round(2), 'lightness', alb.mean().round(3), 'spread', alb.std().round(3), 'cracked', (crack > .3).mean().round(4))
Image.fromarray(im).save(sys.argv[1], quality=90, subsampling=0)
if len(sys.argv) > 2:
    n = np.stack([-gx, -gy, np.ones_like(gx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); l = np.array([-.6, -.5, .62]); l /= np.linalg.norm(l)
    v = np.clip(n @ l, 0, 1) * alb * 2 * 200; Image.fromarray(np.tile(np.clip(v, 0, 255).astype(np.uint8), (2, 2))).resize((1024, 1024)).save(sys.argv[2])
