"""Tileable lunar-mare ground tile: craters by age, rocks, baked sun shadow.
Heights and distances are in tile units, so the same tile works at any scale
(lunar cratering is close to self-similar).
usage: python3 gen.py <seed> <sun_elev_deg> <out_prefix> [N]
Light travels along +u (the page rotates the tile so +u matches the level's sun).
"""
import sys, math, time
import numpy as np
import cv2

seed = int(sys.argv[1]); elev = float(sys.argv[2]); out = sys.argv[3]
N = int(sys.argv[4]) if len(sys.argv) > 4 else 1024
rng = np.random.default_rng(seed)
t0 = time.time()


def fbm_fft(n, beta, seed, kmin=1.0, kmax=None):
    r = np.random.default_rng(seed)
    kx = np.fft.fftfreq(n) * n
    ky = np.fft.rfftfreq(n) * n
    k = np.sqrt(kx[:, None] ** 2 + ky[None, :] ** 2)
    amp = np.zeros_like(k)
    m = k >= kmin
    if kmax:
        m &= k <= kmax
    amp[m] = k[m] ** (-beta / 2)
    ph = r.random(k.shape) * 2 * math.pi
    f = np.fft.irfft2(amp * np.exp(1j * ph), s=(n, n))
    return (f / f.std()).astype(np.float32)


h = 0.0035 * fbm_fft(N, 3.4, seed + 1, 1, 40)            # gentle swells
alb = 1.0 + 0.05 * fbm_fft(N, 2.6, seed + 2, 1, 24)

# ---- crater population: cumulative N(>D) ~ D^-2 ----
DMIN, DMAX = 0.0065, 0.30
NC = 2300
u = rng.random(NC)
D = (DMIN ** -2 - u * (DMIN ** -2 - DMAX ** -2)) ** -0.5
age = rng.random(NC) ** 0.95                              # craters of every age
age[rng.random(NC) < 0.11] *= 0.10                        # some are fresh, with sharp rims and bright aprons
# big craters are never fresh in a mare plain (keeps the flight corridor gentle)
age = np.where(D > 0.20, np.maximum(age, 0.55), age)
order = np.argsort(-age)                                  # oldest first
cx = rng.random(NC); cy = rng.random(NC)
yy0, xx0 = np.mgrid[0:N, 0:N]
fresh_list = []


def stamp(cxn, cyn, R, a):
    """Stamp one crater (centre in [0,1), radius R in tile units, age a)."""
    global h, alb
    ext = 3.2 if a > 0.15 else 6.0
    rpx = int(math.ceil(R * ext * N)) + 2
    x0 = int(cxn * N) - rpx; y0 = int(cyn * N) - rpx
    xs = np.arange(x0, x0 + 2 * rpx + 1); ys = np.arange(y0, y0 + 2 * rpx + 1)
    dx = (xs + 0.5) / N - cxn; dy = (ys + 0.5) / N - cyn
    DX, DY = np.meshgrid(dx, dy)
    r = np.sqrt(DX * DX + DY * DY) / R
    Dm = 2 * R
    depth = 0.20 * Dm * (1 - 0.82 * a ** 0.7)
    rim = 0.040 * Dm * (1 - 0.88 * a)
    bowl_f = r ** 2.3
    bowl_o = 0.5 - 0.5 * np.cos(np.pi * np.clip(r, 0, 1))
    bowl = bowl_f * (1 - a) + bowl_o * a
    inside = -(depth - rim) + depth * bowl                 # -floor ... +rim at r=1
    outside = rim * np.clip(r, 1, None) ** (-3.0 - 2.0 * a)
    crest = 0.5 + 0.5 * np.tanh((r - 1.0) / (0.045 + 0.10 * a))
    prof = inside * (1 - crest) + outside * crest
    prof *= np.clip((ext - r) / 0.6, 0, 1)
    ix = xs % N; iy = ys % N
    sub = h[np.ix_(iy, ix)]
    er = np.clip((1.25 - r) / 0.35, 0, 1) * (1 - 0.45 * a)
    er = er * er * (3 - 2 * er)
    mean = float((sub * (r < 1.4)).sum() / max((r < 1.4).sum(), 1))
    h[np.ix_(iy, ix)] = sub * (1 - er) + mean * er + prof
    if a < 0.15:                                           # bright young ejecta, rays, clean walls
        k = 1 - a / 0.15
        th = np.arctan2(DY, DX)
        nr = rng.integers(7, 14)
        ray = np.zeros_like(r)
        for j in range(nr):
            t0_ = rng.random() * 2 * math.pi
            wdt = 0.05 + 0.10 * rng.random()
            dth = np.angle(np.exp(1j * (th - t0_)))
            ray = np.maximum(ray, np.exp(-(dth / wdt) ** 2) * (0.5 + 0.5 * rng.random()))
        halo = np.exp(-np.clip(r - 1, 0, None) / 0.55)
        far = np.exp(-np.clip(r - 1, 0, None) / 2.0) * ray
        wall = np.clip(1 - np.abs(r - 0.75) / 0.35, 0, 1) * (r < 1)
        a_sub = alb[np.ix_(iy, ix)]
        alb[np.ix_(iy, ix)] = a_sub + k * (0.24 * halo * (r >= 0.95) + 0.22 * far * (r >= 1) + 0.16 * wall)
        fresh_list.append((cxn, cyn, R))
    elif a < 0.5:
        k = (0.5 - a) / 0.35 * 0.05
        a_sub = alb[np.ix_(iy, ix)]
        alb[np.ix_(iy, ix)] = a_sub + k * np.exp(-np.clip(r - 1, 0, None) / 0.5) * (r > 0.9)


for i in order:
    stamp(cx[i], cy[i], D[i] / 2, float(age[i]))
print('craters', NC, round(time.time() - t0, 1), 's')

# ---- rocks: scattered, plus blocks around young craters ----
rocks = []
for _ in range(900):
    rocks.append((rng.random(), rng.random(), 0.0012 + 0.0022 * rng.random() ** 2.5))
for (fx, fy, R) in fresh_list:
    nb = int(18 + 500 * R)
    for _ in range(nb):
        rr = R * (0.85 + 1.6 * rng.random() ** 1.8); th = rng.random() * 2 * math.pi
        rocks.append(((fx + rr * math.cos(th)) % 1, (fy + rr * math.sin(th)) % 1, 0.0010 + min(0.0045, 0.045 * R) * rng.random() ** 2.2))
rock_mask = np.zeros((N, N), np.float32)
for (rx, ry, rad) in rocks:
    rp = int(math.ceil(rad * N * 1.6)) + 1
    xs = np.arange(int(rx * N) - rp, int(rx * N) + rp + 1); ys = np.arange(int(ry * N) - rp, int(ry * N) + rp + 1)
    DX, DY = np.meshgrid((xs + 0.5) / N - rx, (ys + 0.5) / N - ry)
    q = (DX * DX * (0.7 + 0.6 * rng.random()) + DY * DY) / (rad * rad)
    bump = 0.85 * rad * np.sqrt(np.clip(1 - q, 0, 1))
    ix = xs % N; iy = ys % N
    h[np.ix_(iy, ix)] += bump
    rock_mask[np.ix_(iy, ix)] = np.maximum(rock_mask[np.ix_(iy, ix)], (q < 1).astype(np.float32))
alb = alb * (1 + 0.10 * rock_mask)                        # clean rock faces are a touch brighter
# fine regolith texture
h += 0.00022 * fbm_fft(N, 2.2, seed + 3, 24, None)
alb *= 1.0 + 0.030 * fbm_fft(N, 1.6, seed + 4, 16, None)
print('rocks', len(rocks), round(time.time() - t0, 1), 's')

# ---- slopes ----
su = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * (N / 2.0)
sv = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * (N / 2.0)

# ---- baked shadow: light travels along +u, descending at tan(elev) ----
tan_e = math.tan(math.radians(elev))
drop = tan_e / N
s = np.full(N, -1e9, np.float32)
shadow = np.ones((N, N), np.float32)
soft = 0.9 / N * tan_e + 1e-6
for rep in range(2):
    for j in range(N):
        s = np.maximum(s - drop, h[:, j])
        if rep == 1:
            shadow[:, j] = np.clip(1 - (s - h[:, j]) / (soft * 2.5), 0, 1)
print('shadow frac', float(1 - shadow.mean()), round(time.time() - t0, 1), 's')

SMAX = 2.0
enc = lambda q: 0.5 + 0.5 * np.sign(q) * np.sqrt(np.clip(np.abs(q) / SMAX, 0, 1))
dith = (rng.random((N, N, 3)).astype(np.float32) - 0.5) / 255.0
A = np.stack([shadow, enc(sv), enc(su)], -1) + dith      # BGR -> R=su G=sv B=shadow
cv2.imwrite(out + '_a.png', (np.clip(A, 0, 1) * 255 + 0.5).astype(np.uint8))
hn = (h - h.min()) / (h.max() - h.min())
B = np.stack([rock_mask, hn, np.clip((alb - 0.5), 0, 1)], -1) + dith   # R=albedo-0.5 G=height B=rock
cv2.imwrite(out + '_b.png', (np.clip(B, 0, 1) * 255 + 0.5).astype(np.uint8))
np.save(out + '_h.npy', h.astype(np.float32))
meta = dict(hmin=float(h.min()), hmax=float(h.max()), smax=SMAX, slope_rms=float(np.sqrt((su ** 2 + sv ** 2).mean())), elev=elev)
import json
json.dump(meta, open(out + '_meta.json', 'w'))
print(meta)
# quick top-down preview with the same photometry the page uses
l = np.array([-math.cos(math.radians(elev)), 0, math.sin(math.radians(elev))])
nz = 1 / np.sqrt(su * su + sv * sv + 1)
mu0 = np.clip((-su * l[0] + l[2]) * nz, 0, 1)
mu = nz
I = alb * (0.75 * 2 * mu0 / (mu0 + mu + 1e-4) + 0.25 * mu0) * shadow + 0.012
prev = np.clip(I * 0.62, 0, 1) ** (1 / 2.2)
cv2.imwrite(out + '_prev.jpg', (prev * 255).astype(np.uint8))
print('done', round(time.time() - t0, 1), 's')
