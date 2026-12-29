#!/usr/bin/env python3
"""Turn a level's mask.png into mask.bin: one byte per cell, row by row.
bit 0 = solid (red), bit 1 = cannot be dug (green), bit 2 = water (blue),
bit 3 = earth: soil or stone rather than snow or ice (a solid cell whose red is 180 instead of 255).

Usage: python3 tools/mask_to_bin.py levels/level1 [more level folders]
"""
import os
import sys

import numpy as np
from PIL import Image


def convert(folder):
    rgb = np.array(Image.open(os.path.join(folder, "mask.png")).convert("RGB"))
    cells = ((rgb[..., 0] > 127).astype(np.uint8)
             | ((rgb[..., 1] > 127).astype(np.uint8) << 1)
             | ((rgb[..., 2] > 127).astype(np.uint8) << 2)
             | (((rgb[..., 0] > 127) & (rgb[..., 0] < 224)).astype(np.uint8) << 3))
    out = os.path.join(folder, "mask.bin")
    with open(out, "wb") as f:
        f.write(cells.tobytes())
    print(out, rgb.shape[1], "x", rgb.shape[0])


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for folder in sys.argv[1:]:
        convert(folder)
