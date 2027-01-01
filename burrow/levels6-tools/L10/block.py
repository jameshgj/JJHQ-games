# the far-bank ice block in a built mask.bin: top of the ground in every column x 270..380, and the face at x 308
# usage: python3 -I block.py <level folder>     (cell bits: 1 solid, 2 hard, 4 water, 8 the other material of the pair)
import sys
c = open(sys.argv[1] + '/mask.bin', 'rb').read(); W = 480
solid = lambda x, y: c[y * W + x] & 1
kind = lambda x, y: ('ice' if c[y*W+x] & 2 and not c[y*W+x] & 8 else 'stone' if c[y*W+x] & 2 else 'soil' if c[y*W+x] & 8 else 'snow')
def top(x):
    y = 240
    while not solid(x, y): y += 1
    return y, kind(x, y)
runs = []
for x in range(270, 381):
    t = top(x)
    if runs and runs[-1][2] == t: runs[-1][1] = x
    else: runs.append([x, x, t])
print('top of ground, x from..to: y kind')
for a, b, (y, k) in runs: print('  x %d..%d: %d %s' % (a, b, y, k))
face = {}
for y in range(262, 300):
    r = [x for x in range(290, 372) if solid(x, y)]
    face[y] = max(r) if r else None
print('rightmost solid cell (x 290..371) per row 262..299:',
      sorted({(v, min(k for k in face if face[k] == v), max(k for k in face if face[k] == v)) for v in face.values()}, key=str),
      '(value, first row, last row)')
print('face clean (rows 282..299 end at x 307, rows 262..281 empty):',
      all(face[y] == 307 for y in range(282, 300)) and all(face[y] is None for y in range(262, 282)))
