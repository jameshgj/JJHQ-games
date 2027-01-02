"""Shared by the Level 16 picture scripts. Level units: 480 x 1040, y down; picture 1075 x 2329."""
import sys, os, json
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont

LW, LH = 480, 1040
SIZE = (1075, 2329)
P = 1075 / 480
BG, INK = (245, 243, 239), (30, 28, 26)
GAME = '/home/claude/work/critter'

def die(msg):
    print('STOP: ' + msg, file=sys.stderr); sys.exit(1)

def picture(path):
    im = Image.open(path).convert('RGB')
    if im.size != SIZE: die('%s is %d x %d, not %d x %d' % ((path,) + im.size + SIZE))
    return im

def level_json(folder): return json.load(open(os.path.join(folder, 'level.json')))

def mask(folder):
    """mask.bin: one byte a unit; bit 0 solid, 1 hard, 2 water, 3 earth"""
    return np.fromfile(os.path.join(folder, 'mask.bin'), np.uint8).reshape(LH, LW)

def crop(im, x0, y0, x1, y1):
    return im.crop((round(x0 * P), round(y0 * P), round(x1 * P), round(y1 * P)))

def laid(state, base, D, tiles):
    """the picture with the door's tiles laid over, as the page does: 1 ajar (first tile), 2 open (the second over the first)"""
    im = base.convert('RGBA')
    box = (round(D['x'] * P), round(D['y'] * P))
    for k in range(state):
        t = tiles.crop((k * D['tw'], 0, (k + 1) * D['tw'], D['th']))
        w, h = round(D['w'] * P), round(D['h'] * P)
        if (w, h) != t.size: t = t.resize((w, h), Image.LANCZOS)
        im.alpha_composite(t, box)
    return im.convert('RGB')

def font(s, w='Regular'): return ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf' % w, s)

def wrap(d, t, f, w):
    out = ['']
    for word in t.split():
        c = (out[-1] + ' ' + word).strip()
        if d.textlength(c, font=f) <= w or not out[-1]: out[-1] = c
        else: out.append(word)
    return out

def text(d, x, y, t, w, size=14, weight='Regular'):
    """wrapped text in a column w wide; asserts that no line runs over it; returns the y below"""
    f = font(size, weight)
    for line in wrap(d, t, f, w):
        assert d.textlength(line, font=f) <= w, 'text runs over its column (%d px): %r' % (w, line)
        d.text((x, y), line, font=f, fill=INK); y += size + 5
    return y

def text_height(d, t, w, size=14, weight='Regular'):
    return len(wrap(d, t, font(size, weight), w)) * (size + 5)

def save_jpeg(img, path, limit=1000000):
    import io
    for q in range(90, 40, -2):
        b = io.BytesIO(); img.save(b, 'JPEG', quality=q, optimize=True, progressive=True)
        if b.tell() <= limit: break
    assert b.tell() <= limit, 'cannot get %s under %d bytes' % (path, limit)
    open(path, 'wb').write(b.getvalue()); print(path, img.size, 'quality', q, 'bytes', b.tell())
