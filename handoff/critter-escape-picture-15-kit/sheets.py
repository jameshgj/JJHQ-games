#!/usr/bin/env python3
"""sheets.py [main] [compare] [page]  (none named: all three). Settings:
  --level DIR  the level folder with the picture (start.jpg, level.json, door.webp)   default out/art15/E/waiting-pit
  --align FILE E_align.json of the render                                            default out/art15/full/E_align.json
  --shots DIR  page shots of shots.mjs                                               default out/art15/shots
  --out DIR    where the sheets go                                                   default out/art15/sheets
The comparison's candidates are the list at the top of this script. Each sheet is at most 1 MB; sizes in captions are read from the files."""
import sys, io, json, os, argparse
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.dont_write_bytecode = True
sys.path.insert(0, '/home/claude/work/critter/tools'); import blueprint as BP
R = '/home/claude/work/out/art15'; L = '/home/claude/work/critter/levels'; NAME = 'waiting-pit'
# ---- the candidates of the comparison sheet (2 or 3): file (absolute, or relative to out/art15), caption
CANDIDATES = [
    ('S/waiting-pit/start.jpg', "S: the standard look, the level's own plan"),
    ('D/waiting-pit/start.jpg', 'D: the way out drawn wider'),
    ('E/waiting-pit/start.jpg', 'E: and less sun, but for the door (taken)'),
]
WALL = (280, 545, 344, 605)     # the ice wall at the foot of the lower slope
WAY = (296, 372, 340, 420)      # the way out under the chute's foot
WIDE = (60, 300, 340, 445)      # the idea of the level: stone, snow patch, ice, hollow, way out
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('which', nargs='*')
ap.add_argument('--level', default=R + '/E/' + NAME); ap.add_argument('--align', default=R + '/full/E_align.json')
ap.add_argument('--shots', default=R + '/shots'); ap.add_argument('--out', default=R + '/sheets')
A = ap.parse_args()
assert set(A.which) <= {'main', 'compare', 'page'}, A.which
os.makedirs(A.out, exist_ok=True)
BG, INK = (244, 243, 239), (30, 30, 30)
def font(s, b=False): return ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-%s.otf' % ('Bold' if b else 'Regular'), s)
TITLE, HEAD, SUB, SMALL = font(30, True), font(15, True), font(15), font(13)
def put(d, xy, t, f, w):
    """text wrapped to w; returns the y below it"""
    x, y = xy; out = ['']
    for word in t.split():
        c = (out[-1] + ' ' + word).strip()
        if d.textlength(c, font=f) <= w or not out[-1]: out[-1] = c
        else: out.append(word)
    for line in out:
        assert d.textlength(line, font=f) <= w + 1, line
        d.text((x, y), line, font=f, fill=INK); y += round(f.size * 1.3)
    return y
def head(d, x, y, t, w):
    assert d.textlength(t, font=HEAD) <= w, ('heading too wide', t)
    d.text((x, y), t, font=HEAD, fill=INK)
def save(img, name):
    for q in range(92, 30, -2):
        b = io.BytesIO(); img.save(b, 'JPEG', quality=q, optimize=True, progressive=True)
        if b.tell() <= 1000000: break
    assert b.tell() <= 1000000
    open(os.path.join(A.out, name), 'wb').write(b.getvalue()); print(os.path.join(A.out, name), img.size, 'q', q, b.tell(), 'bytes')
def full(path): return Image.open(path).convert('RGB').resize((1075, 2329), Image.LANCZOS)
def phone(im, w=390): return im.resize((w, round(w * 2329 / 1075)), Image.LANCZOS)
PPU = 1075 / 480
def crop(im, x0, y0, x1, y1): return im.crop((round(x0*PPU), round(y0*PPU), round(x1*PPU), round(y1*PPU)))
def missing(w, h, t):
    print('WARNING:', t)
    c = Image.new('RGB', (w, h), (215, 213, 207)); put(ImageDraw.Draw(c), (8, 8), t, SMALL, w - 16); return c

def quality(path):
    """the quality a JPEG was written with, found by its tables"""
    want = Image.open(path).quantization
    for q in range(1, 101):
        b = io.BytesIO(); Image.new('RGB', (16, 16)).save(b, 'JPEG', quality=q)
        if Image.open(b).quantization == want: return q
    raise ValueError(path)

def main():
    src = Image.open(A.level + '/start.jpg'); D = src.convert('RGB'); assert D.size == (1075, 2329), D.size
    lv = json.load(open(A.level + '/level.json')); jb = os.path.getsize(A.level + '/start.jpg')
    door = Image.open(A.level + '/door.webp').convert('RGBA') if os.path.exists(A.level + '/door.webp') and 'doorPicture' in lv else None
    cap = 'start.jpg %d × %d, %sJPEG, quality %d, %s bytes. ' % (*D.size, 'progressive ' if src.info.get('progressive') else '', quality(A.level + '/start.jpg'), format(jb, ','))
    cap += 'door.webp %d × %d, %s bytes. ' % (*door.size, format(os.path.getsize(A.level + '/door.webp'), ',')) if door else 'No door tiles. '
    if os.path.exists(A.align):
        al = json.load(open(A.align)); worst = max(al[k]['worst'] for k in al if k != 'pixels that disagree')
        cap += 'Worst misalignment with the real ground %.2f level units.' % worst
    else: print('WARNING: no', A.align); cap += 'Alignment: not measured.'
    ph = phone(D); H = ph.height
    bp = json.load(open(L + '/' + NAME + '/blueprint.json')); mat, back = BP.rasterise(bp, 480, 1040, 960, 2080)
    assert np.isin(mat, [BP.AIR, BP.SNOW, BP.SOIL, BP.ICE, BP.STONE, BP.WATER]).all()
    tint = np.zeros((2080, 960, 4), np.uint8)
    for m, c in (((mat == BP.SNOW) | (mat == BP.SOIL), (255, 0, 0)), ((mat == BP.ICE) | (mat == BP.STONE), (0, 0, 255)), (mat == BP.WATER, (0, 200, 0))): tint[m] = (*c, 128)
    over = Image.alpha_composite(ph.convert('RGBA'), Image.fromarray(tint, 'RGBA').resize(ph.size, Image.NEAREST)).convert('RGB')
    def state(n):
        if not door: return missing(260, 190, 'no door tiles in the level folder yet')
        dp = lv['doorPicture']; x, y = round(dp['x']*PPU), round(dp['y']*PPU); tw, th = dp['tw'], dp['th']
        im = D.convert('RGBA')
        for i in range(n): im.alpha_composite(door.crop((i*tw, 0, (i+1)*tw, th)), (x, y))
        return im.crop((x, y, x+tw, y+th)).convert('RGB').resize((260, round(260*th/tw)), Image.LANCZOS)
    X = [20, 430, 840, 1140]; W = 1660
    crops = [('Snow gradient: sky edge and under it, full size', crop(D, 225, 200, 417, 310)),
             ('Ice edge: ice wall and second chute, full size', crop(D, 280, 500, 472, 610)),
             ('Soil, full size', crop(D, 140, 720, 332, 830))]
    wide = crop(D, *WIDE)
    y1 = 124; wy = y1 + H + 84; y2 = wy + wide.height + 44
    img = Image.new('RGB', (W, y2 + H + 20), BG); d = ImageDraw.Draw(img)
    d.text((20, 16), 'The Waiting Pit (Level 15): the path-traced picture', font=TITLE, fill=INK)
    put(d, (20, 60), cap, SUB, W - 40)
    head(d, X[0], y1-24, 'Phone size (390 wide)', 390); img.paste(ph, (X[0], y1))
    head(d, X[1], y1-24, 'Its ground laid over at half strength', 390); img.paste(over, (X[1], y1))
    put(d, (X[1], y1+H+6), 'Red: snow and soil. Blue: ice and stone (cannot be dug). Green: water. Open parts untinted.', SMALL, 390)
    yy = y1
    for n, t in enumerate(('Door closed (the picture itself)', 'Door ajar (tile laid over)', 'Door open (both tiles)')):
        head(d, X[2], yy-24, t, 290); s = state(n); img.paste(s, (X[2], yy)); yy += s.height + 32
    yy = y1
    for t, c in crops:
        head(d, X[3], yy-24, t, W - X[3] - 10); img.paste(c, (X[3], yy)); yy += c.height + 32
    assert yy - 32 < wy - 24
    head(d, 20, wy-24, 'The idea of the level: stone, snow patch, ice, hollow, way out. Full size', W - 40); img.paste(wide, (20, wy))
    for i, (n, t) in enumerate([('hold-the-line', 'Level 7, Hold the Line'), (NAME, 'Level 15, The Waiting Pit'), ('long-way-round', 'Level 9, The Long Way Round'), ('home-before-dark', 'Level 10, Home Before Dark')]):
        xx = 20 + i*410; head(d, xx, y2-24, t, 390)
        img.paste(ph if n == NAME else phone(Image.open(L + '/' + n + '/start.jpg').convert('RGB')), (xx, y2))
    save(img, NAME + '.jpg')

def real_edge(im, k):
    """the real ground's edge (mask.bin, one cell a level unit) as a thin red line on a crop WAY enlarged k times"""
    cells = np.fromfile(L + '/' + NAME + '/mask.bin', np.uint8).reshape(1040, 480); solid = (cells & 1) > 0
    im = im.copy(); d = ImageDraw.Draw(im); s = PPU * k
    ox, oy = round(WAY[0]*PPU)*k, round(WAY[1]*PPU)*k
    for y in range(WAY[1], WAY[3]):
        for x in range(WAY[0], WAY[2]):
            if solid[y, x] != solid[y, x+1]: d.line([((x+1)*s-ox, y*s-oy), ((x+1)*s-ox, (y+1)*s-oy)], fill=(230, 0, 0), width=1)
            if solid[y, x] != solid[y+1, x]: d.line([(x*s-ox, (y+1)*s-oy), ((x+1)*s-ox, (y+1)*s-oy)], fill=(230, 0, 0), width=1)
    return im

def compare():
    assert 2 <= len(CANDIDATES) <= 3
    got = [(full(os.path.join(R, f)), t) for f, t in CANDIDATES]
    wide = [crop(im, *WIDE) for im, _ in got]; cw, ch = wide[0].size
    way = [crop(im, *WAY) for im, _ in got]; way = [c.resize((c.width*3, c.height*3), Image.BICUBIC) for c in way]
    way.append(real_edge(way[-1], 3)); ww, wh = way[0].size
    labels = ['%s, the way out' % t.split(':')[0] for _, t in got] + ['%s, the real ground in red' % got[-1][1].split(':')[0]]
    wall = [crop(got[i][0], *WALL) for i in (0, -1)]; wall = [c.resize((c.width*2, c.height*2), Image.BICUBIC) for c in wall]; wallt = ['%s, the ice wall (2×)' % got[i][1].split(':')[0] for i in (0, -1)]
    ph = [phone(im) for im, _ in got]; H = ph[0].height
    sk = Image.open(L + '/' + NAME + '/sketch.png').convert('RGB'); sk = sk.resize((round(sk.width * H / sk.height), H), Image.LANCZOS)
    top = [(sk, "The level's sketch")] + [(im, t) for im, (_, t) in zip(ph, got)]
    n = len(got); W = max(20 + len(top) * 410, 20 + n * (cw + 20), 20 + len(way) * (ww + 20) + 2 * (wall[0].width + 20))
    y1 = 100; y2 = y1 + H + 44; y3 = y2 + ch + 44
    img = Image.new('RGB', (W, y3 + wh + 20), BG); d = ImageDraw.Draw(img)
    d.text((20, 16), 'The Waiting Pit (Level 15): the three candidates', font=TITLE, fill=INK)
    for i, (im, t) in enumerate(top):
        x = 20 + i*410; head(d, x, y1-24, t, 390); img.paste(im, (x, y1))
    for i, (c, (_, t)) in enumerate(zip(wide, got)):
        x = 20 + i*(cw+20); head(d, x, y2-24, t.split(':')[0] + ': the idea of the level, full size', cw); img.paste(c, (x, y2))
    for i, (c, t) in enumerate(zip(way, labels)):
        x = 20 + i*(ww+20); head(d, x, y3-24, t + (' (3×)' if i < n else ''), ww + 15); img.paste(c, (x, y3))
    for i, (c, t) in enumerate(zip(wall, wallt)):
        x = 20 + len(way)*(ww+20) + i*(c.width+20); head(d, x, y3-24, t, c.width + 15); img.paste(c, (x, y3))
    save(img, NAME + '-compare.jpg')

# ---- the page sheet: shot file of shots.mjs, caption
PAGE = [
    ('a_start', 'Three are out; no taps yet'), ('b_first_stair_zoom', 'Stair over water; others turn back'), ('c_digging_zoom', 'One back digs in the snow patch'),
    ('d_waiting_zoom', 'Three wait in the pit'), ('g_tunnel_zoom', 'Tunnel: out of the pit, under ice'),
    ('h_hollow_zoom', 'Walking through the hollow'), ('o_way_before_zoom', 'Way out: before the step'), ('o_way_on_zoom', 'Way out: up on the step'), ('o_way_past_zoom', 'Way out: past it, on to the stair'), ('f_second_stair_zoom', 'The second stair, at the ice wall'),
    ('k_door_zoom', 'Going in at the door'), ('l_no_taps_water_zoom', 'No taps: one falls in the water'), ('m_shaft_380_zoom', 'No pit: falling down the shaft'), ('m_shaft_520_zoom', 'The same one, further down'), ('n_coats_hollow_zoom', 'Nine coats (placed by hand)'),
]
def page():
    w, h, cols = 300, 649, 5; rows = (len(PAGE) + cols - 1) // cols
    img = Image.new('RGB', (20 + cols*(w+14), 70 + rows*(h+44)), BG); d = ImageDraw.Draw(img)
    size = Image.open(A.shots + '/' + PAGE[0][0] + '.png').size
    d.text((20, 16), 'The Waiting Pit (Level 15): in the page, %d × %d' % (size[0]//2, size[1]//2), font=TITLE, fill=INK)
    for i, (f, t) in enumerate(PAGE):
        x = 20 + (i % cols)*(w+14); y = 100 + (i // cols)*(h+44)
        head(d, x, y-24, '%d. %s' % (i+1, t), w)
        img.paste(Image.open(A.shots + '/' + f + '.png').convert('RGB').resize((w, h), Image.LANCZOS), (x, y))
    save(img, NAME + '-in-the-page.jpg')

for k in (A.which or ['main', 'compare', 'page']): {'main': main, 'compare': compare, 'page': page}[k]()
