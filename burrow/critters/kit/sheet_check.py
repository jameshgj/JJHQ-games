#!/usr/bin/env python3
"""A sheet for a person to check one coat by eye.  python3 sheet_check.py --sheets SHEETS --coat asnow [--out check.jpg]
Reads lem_N.webp (and hero_N.webp) as the game will.  34 cells with their numbers on mid-grey and on soil, then the close-ups.
Also prints any cell or close-up that is empty or touches its edge (cut off): exit 1 then."""
import argparse, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from frames import FRAMES, HERO, coats

def edges(a):
    al = np.asarray(a)[:, :, 3]
    if al.max() < 40: return "empty"
    hit = [n for n, v in (("top", al[0]), ("bottom", al[-1]), ("left", al[:, 0]), ("right", al[:, -1])) if (v > 40).sum() > 1]
    return "cut at " + "/".join(hit) if hit else ""

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--sheets", required=True); ap.add_argument("--coat", required=True); ap.add_argument("--out")
    a = ap.parse_args(); n, name = coats(a.coat)[0]
    sheet = Image.open(os.path.join(a.sheets, "lem_%d.webp" % n)).convert("RGBA")
    if sheet.size != (2048, 1600): raise SystemExit("lem_%d.webp is %s, not 2048 x 1600" % (n, sheet.size))
    W, H, C = 192, 240, 6; rows = (len(FRAMES) + C - 1) // C
    rg = np.random.default_rng(1); soil = (np.array([122, 86, 56]) + rg.normal(0, 14, (H, W, 1))).clip(0, 255).astype(np.uint8); soil = Image.fromarray(soil)
    grey = Image.new("RGB", (W, H), (128, 128, 128)); font = ImageFont.load_default(14); bad = []
    hpath = os.path.join(a.sheets, "hero_%d.webp" % n); hero = Image.open(hpath).convert("RGBA") if os.path.exists(hpath) else None
    total = 2 * (rows * H + 26) + (2 * 360 if hero else 0)
    out = Image.new("RGB", (W * C, total), (24, 28, 38)); d = ImageDraw.Draw(out); y0 = 0
    for label, ground in (("on mid-grey", grey), ("on soil", soil)):
        d.text((8, y0 + 5), "%s (coat %d), %s" % (name, n, label), fill=(246, 196, 84), font=font); y0 += 26
        for i, (fr, _, _) in enumerate(FRAMES):
            cell = sheet.crop(((i % 8) * 256, (i // 8) * 320, (i % 8) * 256 + 256, (i // 8) * 320 + 320))
            x, y = (i % C) * W, y0 + (i // C) * H; small = cell.resize((W, H), Image.LANCZOS)
            out.paste(ground, (x, y)); out.paste(small, (x, y), small); d.rectangle([x, y, x + W - 1, y + H - 1], outline=(255, 255, 255))
            d.text((x + 5, y + 3), "%d %s" % (i, fr), fill=(255, 255, 255), font=font, stroke_width=1, stroke_fill=(0, 0, 0))
            e = edges(cell)
            if e and ground is grey: bad.append("cell %d %s: %s" % (i, fr, e))
        y0 += rows * H
    if hero:
        for row, ground in enumerate(((198, 208, 224), (122, 86, 56))):
            for i, h in enumerate(HERO):
                c = hero.crop((i * 640, 0, (i + 1) * 640, 800)); small = c.resize((288, 360), Image.LANCZOS); x, y = i * 288, y0 + row * 360
                d.rectangle([x, y, x + 287, y + 359], fill=ground); out.paste(small, (x, y), small); d.text((x + 5, y + 3), "close-up " + h, fill=(0, 0, 0), font=font)
                e = edges(c)
                if e and row == 0: bad.append("close-up %s: %s" % (h, e))
    path = a.out or os.path.join(a.sheets, "check_%d_%s.jpg" % (n, name)); out.save(path, quality=90); print(path, out.size)
    for b in bad: print("LOOK:", b)
    print("no cell is empty or cut off" if not bad else "%d to look at" % len(bad))
    return 1 if bad else 0

if __name__ == "__main__": sys.exit(main())
