#!/usr/bin/env python3
"""Cut a generated picture off its plain black background and hand it to the sprite pipeline.

  python3 cutout.py in.png out.npy [fill=0.8] [gain=1.0] [lamp=3.0] [check.png] [thresh=0.12]

out.npy is square, linear-light RGBA with colour premultiplied by alpha (what a render gives), ready for
  python3 ../blend/bake_sprite.py out.npy sprite.png 448 hdr 0.6

How the cut is made (ask the generator for "plain flat black background", crisp lamps, no haze):
  * background = the dim area connected to the picture's border, so a black canopy or a dark gap
    inside the craft stays solid.  The threshold is well above black on purpose: a generated picture puts a
    soft glow haze around its lamps, and if that haze is kept it becomes opaque dark discs over the game's
    sky.  Cut it away here and let `bake_sprite.py ... <glow>` put the bloom back, in the game's own light;
  * the edge is pulled in by a pixel and feathered, and edge colours are un-mixed from the black;
  * lamp pixels (bright, and clearly brighter than their surroundings) are lifted above 1.0 so the baked glow
    and the game's bloom treat them as lights.  Bright paint is left alone; white glints get a third of the lift.
  * the craft is centred and scaled so its longer side fills `fill` of the frame.
check.png shows the cut over mid grey and over a bright colour, to spot fringes and holes.
CONTRAST=1.6 in the environment deepens the mid-tones (for glass and crystal shown over a bright ground).
It prints the window it used as BOX=x,y,side.  Give that back in the environment (BOX=...) to cut the other
frames of one animation with the same window, so nothing jumps between frames.
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def srgb2lin(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lin2srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def cut(rgb, t0=0.12):
    """rgb: float sRGB 0..1, HxWx3 -> alpha HxW (0..1) and edge-cleaned rgb."""
    lum = rgb.max(-1)
    dark = lum < t0
    lab, _ = ndi.label(dark)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    fg = ~bg
    lab2, n2 = ndi.label(fg)                                     # keep the craft, drop stray specks
    if n2 > 1:
        sizes = ndi.sum(fg, lab2, range(1, n2 + 1)); big = sizes.max()
        fg = np.isin(lab2, [i + 1 for i, s in enumerate(sizes) if s > 0.002 * big])
    fg = ndi.binary_opening(fg, iterations=2)                    # drop the soft ring left round each lamp
    fg = ndi.binary_fill_holes(ndi.binary_closing(fg, iterations=3))
    core = ndi.binary_erosion(fg, iterations=1)
    a = np.clip(ndi.gaussian_filter(core.astype(np.float32), 0.9) * 1.25, 0, 1)
    # edge pixels were mixed with black: take their colour from the nearest solid pixel instead
    solid = ndi.binary_erosion(fg, iterations=2)
    idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    near = rgb[idx[0], idx[1]]
    w = np.clip((ndi.gaussian_filter(solid.astype(np.float32), 1.2) - 0.35) / 0.5, 0, 1)[..., None]
    return a, rgb * w + near * (1 - w)


def main():
    src, dst = sys.argv[1], sys.argv[2]
    fill = float(sys.argv[3]) if len(sys.argv) > 3 else 0.8
    gain = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
    lamp = float(sys.argv[5]) if len(sys.argv) > 5 else 3.0
    chk = sys.argv[6] if len(sys.argv) > 6 else None
    t0 = float(sys.argv[7]) if len(sys.argv) > 7 else 0.12
    rgb = np.asarray(Image.open(src).convert("RGB")).astype(np.float32) / 255
    a, rgb2 = cut(rgb, t0)
    lin = srgb2lin(rgb2) * gain
    if os.environ.get("CONTRAST"):                              # >1 deepens the mid-tones: clear crystal needs it to read against a bright ground
        lin = np.where(lin < 1, lin ** float(os.environ["CONTRAST"]), lin)
    mx, mn = rgb2.max(-1), rgb2.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1e-4)
    # A lamp is bright AND clearly brighter than what surrounds it; bright paint is not (an orange hull stays paint).
    # Coloured lamps get the full lift, white glints about a third of it.
    loc = mx - ndi.gaussian_filter(mx, 10 * rgb.shape[0] / 768)
    lampm = np.clip((mx - 0.72) / 0.15, 0, 1) * np.clip((loc - 0.16) / 0.12, 0, 1) * np.clip((sat - 0.35) / 0.25, 0.35, 1)
    lampm = ndi.gaussian_filter(lampm, 0.7)
    lin = lin * (1 + (lamp - 1) * lampm[..., None])
    ys, xs = np.where(a > 0.02)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    if os.environ.get("BOX"):                                   # frames of one animation must share one window
        sx0, sy0, side = [int(round(float(v))) for v in os.environ["BOX"].split(",")]
    else:
        side = int(round(max(y1 - y0, x1 - x0) / fill))
        sx0, sy0 = x0 - (side - (x1 - x0)) // 2, y0 - (side - (y1 - y0)) // 2
    out = np.zeros((side, side, 4), np.float32)
    H, W = a.shape
    cx0, cy0, cx1, cy1 = max(sx0, 0), max(sy0, 0), min(sx0 + side, W), min(sy0 + side, H)
    out[cy0 - sy0:cy1 - sy0, cx0 - sx0:cx1 - sx0, :3] = lin[cy0:cy1, cx0:cx1] * a[cy0:cy1, cx0:cx1, None]
    out[cy0 - sy0:cy1 - sy0, cx0 - sx0:cx1 - sx0, 3] = a[cy0:cy1, cx0:cx1]
    np.save(dst, out)
    print("cut", src, "->", dst, out.shape, "craft", x1 - x0, "x", y1 - y0, "px, lamps", int((lampm > 0.5).sum()), "px, BOX=%d,%d,%d" % (sx0, sy0, side))
    if chk:
        tiles = []
        for bgc in ((0.22, 0.22, 0.24), (0.1, 0.55, 0.9)):
            c = lin2srgb(out[..., :3] + srgb2lin(np.array(bgc, np.float32)) * (1 - out[..., 3:]))
            tiles.append((c * 255 + 0.5).astype(np.uint8))
        Image.fromarray(np.concatenate(tiles, 1)).save(chk)


if __name__ == "__main__":
    main()
