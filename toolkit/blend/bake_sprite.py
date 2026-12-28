"""Linear float render (.npy, premultiplied RGBA) -> game sprite PNG.
Colour is stored straight (un-premultiplied), bled outward under the edge, and
HDR-encoded as (linear/HDR)^(1/2.2) so glints and hot nozzles keep their headroom.
usage: python3 bake_sprite.py in.npy out.png [size] [hdr] [glow]
"""
import sys, numpy as np, cv2
src, dst = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 0
HDR = float(sys.argv[4]) if len(sys.argv) > 4 else 3.0
a = np.load(src).astype(np.float32)
if size and size != a.shape[0]:
    a = cv2.resize(a, (size, size), interpolation=cv2.INTER_AREA)
GLOW = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
al = np.clip(a[..., 3], 0, 1)
if GLOW > 0:
    # Bake the bloom in: whatever is brighter than white spills light round itself, past the outline too.
    # That is what makes lamps, neon and hard glints read as light and not as paint.
    pm = a[..., :3]; ex = np.maximum(pm - 1.0, 0)
    k = a.shape[0] / 448.0
    halo = sum(wt * cv2.GaussianBlur(ex, (0, 0), sg * k) for wt, sg in ((0.55, 2.2), (0.40, 6.0), (0.30, 15.0))) * GLOW
    pm = pm + halo
    al = np.maximum(al, np.clip(halo.max(-1) / 1.2, 0, 1))
    a = np.concatenate([pm, al[..., None]], -1)
rgb = a[..., :3] / np.maximum(al[..., None], 1e-4)
rgb[al < 1e-3] = 0
# bleed colour into the transparent margin so bilinear filtering never picks up black
m = (al > 0.02).astype(np.float32)
c = rgb * m[..., None]
for _ in range(6):
    cb = cv2.blur(c, (5, 5)); mb = cv2.blur(m, (5, 5))
    fill = cb / np.maximum(mb[..., None], 1e-4)
    c = np.where(m[..., None] > 0, c, fill * (mb[..., None] > 0))
    m = np.maximum(m, (mb > 0).astype(np.float32))
enc = np.clip(c / HDR, 0, 1) ** (1 / 2.2)
out = np.concatenate([enc[..., ::-1], al[..., None]], -1)
cv2.imwrite(dst, (out * 255 + 0.5).astype(np.uint8))
print('sprite', dst, out.shape)
