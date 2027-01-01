"""The game's own look of dug ground, in Python: paintHoles() of burrow/game/engine/view.js ported to numpy,
plus the bowls that Thump leaves and the two composites the mock-ups need. Positions are in level units (480 x 1040)."""
import json
import numpy as np
from PIL import Image

LEVELS = '/home/claude/studio/burrow/game/levels'
LW, LH = 480, 1040
RIM = 7


def smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def soften(src, r):
    """view.js soften(): each sample becomes the mean of those within r of it (only those inside), across then down."""
    a = src.astype(np.float64)
    for axis in (1, 0):
        n = a.shape[axis]
        c = np.cumsum(a, axis=axis)
        c = np.concatenate([np.zeros_like(np.take(c, [0], axis=axis)), c], axis=axis)
        lo = np.clip(np.arange(n) - r, 0, n)
        hi = np.clip(np.arange(n) + r + 1, 0, n)
        shape = [1, 1, 1]
        shape[axis] = n
        a = (np.take(c, hi, axis=axis) - np.take(c, lo, axis=axis)) / (hi - lo).reshape(shape)
    return np.clip(np.rint(a), 0, 255)


class Level:
    def __init__(self, name):
        self.name = name
        info = json.load(open(f'{LEVELS}/{name}/level.json'))
        self.pic = Image.open(f'{LEVELS}/{name}/start.jpg').convert('RGB')
        self.PX = info['pictureWidth'] / LW
        m = np.fromfile(f'{LEVELS}/{name}/mask.bin', np.uint8).reshape(LH, LW)
        self.solid = (m & 1) > 0
        self.hard = (m & 2) > 0
        self.earth = (m & 8) > 0
        self.has_earth = bool(self.earth.any())
        self.dug = np.zeros((LH, LW), bool)

    # ------------------------------------------------------------- reading
    def surface(self, x, near):
        """y of the floor's surface in column x: the first solid cell under open air, looking down from `near` - 25."""
        i = int(x)
        j = int(near) - 25
        while self.solid[j, i]:
            j -= 1
        while not self.solid[j, i]:
            j += 1
        return j

    def face(self, y0, y1, start=30):
        """x of a wall's face: the first solid cell to the right of `start`, the median over rows y0..y1."""
        out = []
        for j in range(int(y0), int(y1)):
            i = start
            while i < LW - 1 and not self.solid[j, i]:
                i += 1
            out.append(i)
        return float(np.median(out))

    # ------------------------------------------------------------- digging
    def bowl(self, x, w=36, d=20, near=440):
        """Take away the soft solid cells inside the half ellipse under the surface at column x, and the soft cells above
        them up to the open air. Hard cells stay, and nothing under a hard cell goes. Returns (surface y, bottom y at x)."""
        y0 = self.surface(x, near)
        bottom = y0
        for i in range(int(x - w / 2), int(x + w / 2) + 1):
            u = (i + 0.5 - x) / (w / 2)
            if abs(u) > 1:
                continue
            deep = d * (1 - u * u) ** 0.5
            j = self.surface(i, y0)
            # the picture's snow rim stands a few units over the mask's floor: it goes with the bite, so no crust hangs
            if j + 0.5 - y0 <= deep:
                if not hasattr(self, 'light'):
                    self.light = np.asarray(self.pic.resize((LW, LH), Image.BILINEAR).convert('L')) > 200
                k = j - 1
                while k >= j - RIM and self.light[k, i]:
                    self.dug[k, i] = True
                    k -= 1
            while j + 0.5 - y0 <= deep:
                if self.solid[j, i]:
                    if self.hard[j, i]:
                        break
                    self.solid[j, i] = False
                    self.dug[j, i] = True
                    if i == int(x):
                        bottom = max(bottom, j + 1)
                j += 1
        return y0, bottom

    def paint(self):
        """The level picture with the holes painted as the page paints them."""
        pic = self.pic.copy()
        js, is_ = np.nonzero(self.dug & ~self.solid)
        if len(js) == 0:
            return pic
        PX, P, R = self.PX, 30, 28
        soft = soften(np.asarray(self.pic.resize((LW, LH), Image.LANCZOS)), 3) / 255
        i0, j0 = max(0, is_.min() - P), max(0, js.min() - P)
        i1, j1 = min(LW - 1, is_.max() + P), min(LH - 1, js.max() + P)
        w, h = i1 - i0 + 1, j1 - j0 + 1
        scratch = np.zeros((h, w, 4))          # premultiplied
        solid = self.solid
        for j, i in zip(js, is_):
            dl = dr = up = dn = 0
            while dl < R and i - dl - 1 >= 0 and not solid[j, i - dl - 1]:
                dl += 1
            while dr < R and i + dr + 1 < LW and not solid[j, i + dr + 1]:
                dr += 1
            while up < R and j - up - 1 >= 0 and not solid[j - up - 1, i]:
                up += 1
            while dn < R and j + dn + 1 < LH and not solid[j + dn + 1, i]:
                dn += 1
            pr, pg, pb = soft[j, i]
            soil = bool(self.earth[j, i]) if self.has_earth else pr - pb > 0.10
            wide, tall = dl + dr + 1, up + dn + 1
            sh = smooth(0.7, 1.4, tall / wide)
            t, v = dl / max(1, wide - 1), up / max(1, tall - 1)
            if not soil:
                m = (1 - 0.03 * t) * sh + (1 - 0.13 * v) * (1 - sh)
                lf = 0.62 * sh * (1 - smooth(0, 0.3, t))
                r, g, b = pr * 0.823 * m, pg * 0.861 * m, pb * 0.905 * m
                r, g, b = r + (0.84 - r) * lf, g + (0.855 - g) * lf, b + (0.865 - b) * lf
                if dn <= 2:
                    f = (0.9, 0.6, 0.28)[dn]
                    r, g, b = r + (0.874 - r) * f, g + (0.886 - g) * f, b + (0.90 - b) * f
            else:
                m = (0.84 + 0.5 * smooth(0.5, 0.9, t)) * sh + (1 - 0.1 * v) * (1 - sh)
                r, g, b = min(0.44, pr * 0.68) * m, min(0.30, pg * 0.58) * m, min(0.17, pb * 0.43) * m
                if dn <= 2:
                    f = (0.8, 0.5, 0.22)[dn]
                    r += (min(0.62, pr * 1.02) - r) * f
                    g += (min(0.45, pg * 0.96) - g) * f
                    b += (min(0.30, pb * 0.9) - b) * f
            scratch[j - j0, i - i0] = (min(1, max(0, r)), min(1, max(0, g)), min(1, max(0, b)), 1)

        # nine copies, each a fraction of a unit off and a ninth as strong, drawn at picture scale
        m = 4
        X0, Y0 = round((i0 + m) * PX), round((j0 + m) * PX)
        X1, Y1 = X0 + round((w - 2 * m) * PX), Y0 + round((h - 2 * m) * PX)
        xs = (np.arange(X0, X1) + 0.5) / PX - i0 - 0.5
        ys = (np.arange(Y0, Y1) + 0.5) / PX - j0 - 0.5
        layer = np.zeros((Y1 - Y0, X1 - X0, 4))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                u = np.clip(xs - dx * 0.62, 0, w - 1)
                v = np.clip(ys - dy * 0.62, 0, h - 1)
                a, b = np.floor(u).astype(int), np.floor(v).astype(int)
                a2, b2 = np.minimum(a + 1, w - 1), np.minimum(b + 1, h - 1)
                fu, fv = (u - a)[None, :, None], (v - b)[:, None, None]
                top = scratch[b][:, a] * (1 - fu) + scratch[b][:, a2] * fu
                bot = scratch[b2][:, a] * (1 - fu) + scratch[b2][:, a2] * fu
                layer += (top * (1 - fv) + bot * fv) / 9
        base = np.asarray(pic.crop((X0, Y0, X1, Y1))) / 255
        out = layer[..., :3] + base * (1 - layer[..., 3:])
        pic.paste(Image.fromarray(np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8)), (X0, Y0))
        return pic

    # ------------------------------------------------------------- composites
    def paste_patch(self, other, box, at, alpha_of, feather=0.8):
        """Lay the units box (x0, y0, x1, y1) of another level's picture here with its top-left at `at`. alpha_of is a
        boolean LH x LW map of the other level: where the patch is opaque; its edge is softened by `feather` units."""
        from PIL import ImageFilter
        PX = self.PX
        x0, y0, x1, y1 = box
        size = (round((x1 - x0) * PX), round((y1 - y0) * PX))
        src = other.pic.resize(size, Image.BICUBIC, box=(x0 * PX, y0 * PX, x1 * PX, y1 * PX))
        al = Image.fromarray((alpha_of[y0:y1, x0:x1] * 255).astype(np.uint8)).resize(size, Image.BILINEAR)
        al = al.filter(ImageFilter.GaussianBlur(feather * PX))
        # the patch's own outer border fades too, so a box cut through the picture leaves no hard line
        yy, xx = np.mgrid[0:size[1], 0:size[0]]
        edge = np.minimum.reduce([xx, size[0] - 1 - xx, yy, size[1] - 1 - yy]) / (2 * PX)
        al = Image.fromarray((np.asarray(al) * np.clip(edge, 0, 1)).astype(np.uint8))
        self.pic.paste(src, (round(at[0] * PX), round(at[1] * PX)), al)


def ice_under_snow(x=200, depth=10, near=440):
    """hold-the-line with the ice slab of home-before-dark (its lowest left snow cave) laid `depth` units under the
    snow floor, centred on column x, in the picture and in the collision map. A composite: no level has this."""
    level, other = Level('hold-the-line'), Level('home-before-dark')
    ice = other.hard & ~other.earth
    keep = np.zeros_like(ice)
    keep[570:596, 98:205] = ice[570:596, 98:205]
    box = (97, 568, 207, 598)                      # the slab with a little of what is round it
    top = level.surface(x, near) + depth
    dx, dy = int(x - 152), int(top - 574)
    grown = keep.copy()
    grown[:-2] |= keep[2:]                         # 2 units of the slab's soft upper edge
    grown[2:] |= keep[:-2]
    level.paste_patch(other, box, (box[0] + dx, box[1] + dy), grown, feather=0.9)
    js, is_ = np.nonzero(keep)
    level.hard[js + dy, is_ + dx] = True
    level.solid[js + dy, is_ + dx] = True
    return level
