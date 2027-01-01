#!/usr/bin/env python3
"""A.png (with mound), B.png (without), M.png (mound coverage) -> assets/burrow.webp, burrow.json, check.jpg"""
import json, io, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
O = os.path.dirname(os.path.abspath(__file__)); G = "/home/claude/work/critter/"
PPU = 4.48; VX, VY = -68.0, -44.0; AXW = 1.5          # render window origin and the mouth's middle, level units
load = lambda n: np.asarray(Image.open(os.path.join(O, n)).convert('RGBA'), np.float32) / 255
A, B, M = load('A.png')[..., :3], load('B.png')[..., :3], load('M.png')[..., 3]
H, W = M.shape
yy, xx = np.mgrid[0:H, 0:W]; ux, uy = VX + (xx + .5) / PPU, VY + (yy + .5) / PPU
lum = lambda c: c @ np.array([.3, .59, .11], np.float32)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
heap = ndimage.gaussian_filter(M, 0.6)
# the heap's foot melts into the level's snow instead of ending in a line
foot = 1 - smooth(-1.5, 2.2, uy); ends = smooth(-50, -36, ux) 
thin = ndimage.binary_opening(M > .5, iterations=3)                    # stems are thin: they keep their own edge
heap = np.where(ndimage.binary_dilation(thin, iterations=2), heap * foot * (0.35 + 0.65 * np.maximum(ends, smooth(-4, -12, uy))), heap * (1 - smooth(-.5, .8, uy)))
# take the background out of the edge pixels, so no halo on another level's sky or snow
a = heap[..., None]
F = np.where(a > .12, np.clip((A - (1 - a) * B) / np.maximum(a, .12), 0, 1), A)
F = np.where((M > .97)[..., None], A, F)
# the shadow it throws on the snow, as a thin blue-grey layer
C = np.array([0.40, 0.48, 0.62], np.float32)
d = ndimage.gaussian_filter(lum(B) - lum(A), 1.2)
near = ndimage.gaussian_filter(ndimage.binary_dilation(M > .5, iterations=int(6 * PPU)).astype(np.float32), 6)
sh = np.clip((d - .012) / np.maximum(lum(B) - lum(C[None, None]), .08), 0, .8) * near * (1 - smooth(3, 8, uy))
al = heap + sh * (1 - heap)
col = (F * heap[..., None] + C * (sh * (1 - heap))[..., None]) / np.maximum(al, 1e-4)[..., None]
# window edges
al *= smooth(0, 4, np.minimum(np.minimum(ux - VX, VX + W / PPU - ux), np.minimum(uy - VY, VY + H / PPU - uy)))
al[al < .02] = 0
# tone: bring the render's snow to the levels' snow at the four places
levels = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back']
lv = {n: json.load(open(G + 'levels/%s/level.json' % n)) for n in levels}
def snow(img):
    p = img.reshape(-1, 3); l = lum(p); return np.median(p[(l > np.percentile(l, 50)) & (l < np.percentile(l, 97))], 0)
ratios = []
for n in levels:
    im = Image.open(G + 'levels/%s/start.jpg' % n).convert('RGB'); k = im.width / 480; b = lv[n]['burrow']
    crop = np.asarray(im.crop((int((b['x'] - 30) * k), int((b['y'] - 14) * k), int((b['x'] + 30) * k), int((b['y'] + 10) * k))), np.float32) / 255
    bc = B[int((-14 - VY) * PPU):int((10 - VY) * PPU), int((-30 - VX) * PPU):int((30 - VX) * PPU)]
    ratios.append(snow(crop) / snow(bc))
gain = np.clip(np.median(ratios, 0), .93, 1.05); print('tone ratios', np.round(ratios, 3).tolist(), 'gain', np.round(gain, 3))
col = np.where((lum(col) > .35)[..., None], np.clip(col * gain, 0, 1), col)
# the mouth: the dark opening
dk = (lum(A) < .30) & (M > .9) & (np.abs(ux - AXW) < 22) & (uy < 3)
lab, n_ = ndimage.label(dk); big = lab == 1 + np.argmax(ndimage.sum(dk, lab, range(1, n_ + 1)))
mx0, mx1 = float(ux[big].min()), float(ux[big].max()); my0, my1 = float(uy[big].min()), float(uy[big].max())
# crop
ys, xs = np.nonzero(al > 0); x0, x1, y0, y1 = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2
out = np.dstack([col, al])[y0:y1, x0:x1]
im = Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA')
for q in (92, 88, 84, 80, 75, 70, 62):
    b_ = io.BytesIO(); im.save(b_, 'WEBP', quality=q, alpha_quality=92, method=6)
    if b_.tell() < 60000: break
if not os.environ.get('CHECK_ONLY'): open(G + 'assets/burrow.webp', 'wb').write(b_.getvalue())
ox, oy = VX + x0 / PPU, VY + y0 / PPU
ax = (mx0 + mx1) / 2
r = lambda v: round(float(v), 2)
meta = dict(w=r(im.width / PPU), h=r(im.height / PPU), ax=r(ax - ox), ay=r(-oy), rimY=r(min(my1, 0) - oy),
            mouth=dict(x0=r(mx0 - ox), x1=r(mx1 - ox), y0=r(my0 - oy), y1=r(my1 - oy)))
if not os.environ.get('CHECK_ONLY'): json.dump(meta, open(G + 'assets/burrow.json', 'w'))
h_ = M > .5; print('heap units x %.1f..%.1f  y %.1f..%.1f' % (ux[h_].min() - ax, ux[h_].max() - ax, uy[h_].min(), uy[h_].max()))
print('mouth %.1f x %.1f units' % (mx1 - mx0, my1 - my0), meta, im.size, b_.tell(), 'q', q)
# ---- check sheet: each level at phone scale and 2.4 x that
S = Image.open(io.BytesIO(b_.getvalue())).convert('RGBA'); sheet = Image.open(G + 'assets/lem.webp').convert('RGBA')
def frame(f): return sheet.crop(((f % 8) * 256, f // 8 * 320, (f % 8 + 1) * 256, (f // 8 + 1) * 320))
K = 6.0
def paste(dst, src, x, y, w, h):
    s = src.resize((max(1, round(w * K)), max(1, round(h * K))), Image.LANCZOS)
    lay = Image.new('RGBA', dst.size, (0, 0, 0, 0)); lay.paste(s, (round(x * K), round(y * K))); dst.alpha_composite(lay)
P = 390 / 480; RH = 190
page = Image.new('RGB', (780, 4 * (RH + 18)), (20, 20, 24)); dr = ImageDraw.Draw(page)
for i, n in enumerate(levels):
    b = lv[n]['burrow']; base = Image.open(G + 'levels/%s/start.jpg' % n).convert('RGB')
    base = base.resize((int(480 * K), int(1040 * K)), Image.BICUBIC).convert('RGBA')
    paste(base, S, b['x'] - meta['ax'], b['y'] - meta['ay'], meta['w'], meta['h'])
    lx, ly = b['x'] + 30, b['y']
    paste(base, frame(2), lx - 27.5, ly - 68.75 * .86, 55, 68.75)
    y = i * (RH + 18)
    for col_, (sc_, w_) in enumerate(((P, 480), (P * 2.4, 390 / (P * 2.4)))):
        h_u = RH / sc_; cx = 240 if col_ == 0 else b['x'] + 6
        cx = min(max(cx, w_ / 2), 480 - w_ / 2); top = min(max(b['y'] - h_u * .6, 0), 1040 - h_u)
        c = base.crop((round((cx - w_ / 2) * K), round(top * K), round((cx + w_ / 2) * K), round((top + h_u) * K))).resize((390, RH), Image.LANCZOS)
        page.paste(c.convert('RGB'), (col_ * 390, y + 18))
    dr.text((6, y + 4), '%s   burrow (%g, %g)   left: phone width   right: x2.4' % (n, b['x'], b['y']), fill=(230, 230, 230))
page.save(os.path.join(O, 'check.jpg'), quality=92)
