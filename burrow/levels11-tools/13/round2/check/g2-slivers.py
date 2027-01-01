# Item 5: slivers, specks, pockets and ledges in the ground, and where the picture and the ground differ.
import numpy as np
from PIL import Image
W, H = 480, 1040
d = '/home/claude/work/critter/levels/step-by-step/'
m = np.fromfile(d + 'mask.bin', dtype=np.uint8).reshape(H, W)
solid = (m & 1) > 0; hard = (m & 2) > 0; water = (m & 4) > 0; earth = (m & 8) > 0
print('water cells', int(water.sum()), '| hard but not solid', int((hard & ~solid).sum()), '| bits', sorted(set(m.ravel().tolist())))
def comps(a):
    lab = np.zeros(a.shape, int); n = 0; out = []
    for y0, x0 in zip(*np.nonzero(a)):
        if lab[y0, x0]: continue
        n += 1; st = [(y0, x0)]; lab[y0, x0] = n; c = 0; bx = [x0, x0, y0, y0]
        while st:
            y, x = st.pop(); c += 1; bx = [min(bx[0], x), max(bx[1], x), min(bx[2], y), max(bx[3], y)]
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                j, i = y + dy, x + dx
                if 0 <= j < H and 0 <= i < W and a[j, i] and not lab[j, i]: lab[j, i] = n; st.append((j, i))
        out.append((c, bx))
    return sorted(out, reverse=True)
print('solid pieces (cells, x0 x1 y0 y1):', comps(solid)[:8])
print('open pieces:', comps(~solid)[:8])
# vertical slivers: solid runs thinner than 10 rows with open above and below; horizontal: solid runs thinner than 6 columns with open both sides
op = ~solid
vs = []; hs = []
for x in range(W):
    col = solid[:, x]; y = 0
    while y < H:
        if col[y]:
            a = y
            while y < H and col[y]: y += 1
            if a > 300 and y < H and y - a < 10: vs.append((x, a, y - a))
        else: y += 1
for y in range(300, H):
    row = solid[y]; x = 0
    while x < W:
        if row[x]:
            a = x
            while x < W and row[x]: x += 1
            if a > 0 and x < W and x - a < 6: hs.append((y, a, x - a))
        else: x += 1
print('thin solid shelves (x, top, thickness):', vs)
print('thin solid walls (y, left, width):', hs[:40], len(hs))
# ledges: places with a floor and 17 rows of room above, joined along x by steps of 9 or less: the floors a walker can use
fl = {}
for x in range(W):
    L = []
    for y in range(300, H - 1):
        if solid[y, x] and not solid[y - 1, x] and not solid[y - 17:y, x].any(): L.append(y)
    fl[x] = L
chains = []
for x in range(W):
    for y in fl[x]:
        for c in chains:
            if c[-1][0] == x - 1 and abs(c[-1][1] - y) <= 9: c.append((x, y)); break
        else: chains.append([(x, y)])
print('floors with room to stand (x0..x1, first and last height, lowest and highest):')
for c in chains: print('  ', c[0][0], '..', c[-1][0], ' y', c[0][1], '->', c[-1][1], ' range', min(p[1] for p in c), max(p[1] for p in c))
print('hard ground along the floor at y 520..524: x', [int(i) for i in np.nonzero(hard[521])[0]][:3], '..', [int(i) for i in np.nonzero(hard[521])[0]][-3:])
# picture against ground: edges of the cave in the picture (strong step in brightness) at a few columns
im = np.asarray(Image.open(d + 'start.jpg').convert('L'), float); k = im.shape[1] / W
def edge(x, y0, y1):
    c = im[int(y0 * k):int(y1 * k), int((x + .5) * k) - 2:int((x + .5) * k) + 3].mean(1); g = np.abs(np.diff(np.convolve(c, np.ones(3) / 3, 'same')))[3:-3]; return round((g.argmax() + 3) / k + y0, 1)
for x, y0, y1, want in [(100, 500, 535, 520), (200, 500, 535, 520), (400, 500, 535, 520), (30, 435, 470, 452), (64, 455, 490, 473), (300, 470, 500, 485), (440, 470, 500, 485), (450, 780, 830, 810)]: print('  picture edge at x', x, 'y', edge(x, y0, y1), 'ground', want)
