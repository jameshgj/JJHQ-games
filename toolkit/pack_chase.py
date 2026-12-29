# Packs the baked pieces of the chase demo into web pictures and writes assets/manifest.json for the page.
# Usage: pack_chase.py <bake folder> <page folder>
import sys, os, json, numpy as np
from PIL import Image
SRC, DST = sys.argv[1], os.path.join(sys.argv[2], "assets"); os.makedirs(DST, exist_ok=True); man = {"files": {}}
def pot(v):
    p = 1
    while p < v: p *= 2
    return p
def blue_shadows(im):
    """the shadow a prop casts on the snow comes out of the renderer as black with some transparency; make it the blue of snow in shade"""
    a = np.asarray(im.convert("RGBA")).astype(np.float32) / 255.0; rgb, al = a[..., :3], a[..., 3]
    sh = (rgb.max(-1) < 0.09) & (al < 0.93) & (al > 0.004); rgb[sh] = np.array([0.17, 0.30, 0.55]); al[sh] = np.clip(al[sh] * 0.95, 0, 1)
    return Image.fromarray((np.dstack([rgb, al]) * 255 + 0.5).astype(np.uint8), "RGBA")
def sprite(key, name, width, shadows=True):
    im = Image.open(os.path.join(SRC, name + ".png")).convert("RGBA"); meta = json.load(open(os.path.join(SRC, name + ".json")))
    if shadows: im = blue_shadows(im)
    w0, h0 = im.size; h = max(1, round(h0 * width / w0)); im = im.resize((width, h), Image.LANCZOS); W, H = pot(width), pot(h)
    sheet = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sheet.paste(im, (0, 0)); sheet.save(os.path.join(DST, key + ".webp"), "WEBP", quality=88, method=6)
    man["files"][key] = key + ".webp"; man[key] = dict(file=key, units=meta["units_wide"], aspect=h / width, anchor=meta["anchor"], uv=[0, 0, width / W, h / H])

# ground, trail, sky
for key, name, q in (("ground", "ground", 88), ("trail", "trail", 88), ("backdrop", "backdrop", 90)):
    Image.open(os.path.join(SRC, name + ".png")).convert("RGB").save(os.path.join(DST, key + ".jpg"), quality=q, optimize=True); man["files"][key] = key + ".jpg"
# the run cycle: eight frames in a sheet four across
N, FW = 8, 256; sheet = Image.new("RGBA", (FW * 4, FW * 2), (0, 0, 0, 0)); frames = []
for i in range(N):
    f = Image.open(os.path.join(SRC, "run", "f_%d.png" % i)).convert("RGBA").resize((FW, FW), Image.LANCZOS); x, y = (i % 4) * FW, (i // 4) * FW; sheet.paste(f, (x, y))
    frames.append([(x + 0.5) / (FW * 4), (y + 0.5) / (FW * 2), (x + FW - 0.5) / (FW * 4), (y + FW - 0.5) / (FW * 2)])
sheet.save(os.path.join(DST, "lem.webp"), "WEBP", quality=90, method=6); man["files"]["lem"] = "lem.webp"
# the sprite camera looked at a point 5.3 units above the ground under the middle of the body, from 20 degrees up, 30 units across
man["lem"] = dict(file="lem", units=30.0, aspect=1.0, anchor=[0.5, 0.5 + 5.3 * np.cos(np.radians(20.0)) / 30.0], frames=frames)
for s in (1, 2, 3): sprite("rock%d" % s, "rock%d" % s, 1024)
sprite("stone", "stone", 256, shadows=False); sprite("drift", "drift", 1024)
for s in (1, 2): sprite("sedge%d" % s, "sedge%d" % s, 256)
json.dump(man, open(os.path.join(DST, "manifest.json"), "w"), indent=1)
print({k: round(os.path.getsize(os.path.join(DST, v)) / 1024) for k, v in man["files"].items()})
