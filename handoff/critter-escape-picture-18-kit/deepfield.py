"""What --deep will paint, seen in a quarter of a minute and without a render: it runs the render tool's own lines for --deep on a level's
ground, prints the drops they find and draws the dark (the open from white to black; the ground half grey). It works with whatever
patches are in the tool you give it.
Usage: python3 deepfield.py <render_level.py> <level folder's name> <out.png> [the tool's --deep... options]
e.g.   python3 deepfield.py /home/claude/work/critter/tools/render_level.py both-sides a.png --deep-by 230 --deep-at 28,157,422,464"""
import sys, os, json, re, argparse
sys.dont_write_bytecode = True
tool, name, out = sys.argv[1:4]; sys.path.insert(0, os.path.dirname(os.path.abspath(tool)))
import numpy as np, blueprint as BP
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, label, binary_dilation
src = open(tool, encoding='utf-8').read()
ap = argparse.ArgumentParser()
for line in re.findall(r'^ap\.add_argument\("--deep.*$', src, re.M): exec(line)                      # the tool's own --deep options
A = ap.parse_args(sys.argv[4:]); A.deep = True
bp = json.load(open('/home/claude/work/critter/levels/%s/blueprint.json' % name)); LW, LH = bp.get('size', [480, 1040]); GW, GH = LW * 2, LH * 2
mat, back = BP.rasterise(bp, LW, LH, GW, GH)
sky = (mat == BP.AIR) & (back == BP.AIR); water = mat == BP.WATER; air2 = (mat == BP.AIR) & (back != BP.AIR) | water
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def nearest_fill(a, known): _, i = distance_transform_edt(~known, return_indices=True); return a[i[0], i[1]]
ground = nearest_fill(back, (back == BP.SNOW) | (back == BP.SOIL))
exec(src[src.index('\nif A.deep:\n') + 1:src.index('\ndef samp(')])
open_ = air2 & ~water
im = (255 * (1 - DEEP)).astype(np.uint8); im[~open_] = im[~open_] // 3 + 100; Image.fromarray(im).save(out); print('written', out)
