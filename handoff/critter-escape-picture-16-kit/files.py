#!/usr/bin/env python3
"""files.py <png> <level folder> [--before DIR] [--limit 400000] [--fix-2328]
Writes <level folder>/start.jpg from the PNG (progressive, optimize, highest quality of at most --limit bytes) and
lists what differs between the level folder and the copy in before/.
--fix-2328: only if the tool wrote 2328 rows (it did for Level 17 at its camera height): repeats the top row and
moves doorPicture.y in level.json down one picture pixel. Use it once per render: it cannot tell a second run."""
import argparse, io, hashlib
from common import *
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument('png'); ap.add_argument('level'); ap.add_argument('--before', default='/home/claude/work/out/art16/before/over-the-ice')
ap.add_argument('--limit', type=int, default=400000); ap.add_argument('--fix-2328', action='store_true')
A = ap.parse_args()
im = Image.open(A.png).convert('RGB')
fixed = False
if im.size == (1075, 2328) and A.fix_2328:
    full = Image.new('RGB', SIZE); full.paste(im, (0, 1)); full.paste(im.crop((0, 0, 1075, 1)), (0, 0)); im = full; fixed = True
if im.size != SIZE: die('%s is %d x %d; it must be exactly 1075 x 2329. Nothing written.%s' % ((A.png,) + im.size +
    (' (The tool can drop the top row at some camera heights: see --fix-2328.)' if im.size == (1075, 2328) else '',)))

def enc(q):
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, progressive=True, optimize=True); return b.getvalue()
sizes = {q: len(enc(q)) for q in range(40, 101)}
fit = [q for q, s in sizes.items() if s <= A.limit]
if not fit: die('no quality from 40 up fits %d bytes' % A.limit)
q = max(fit)
out = os.path.join(A.level, 'start.jpg')
open(out, 'wb').write(enc(q))
print('start.jpg written: %s' % out)
print('quality %d, %d bytes (limit %d); next quality %s' % (q, sizes[q], A.limit, '%d would be %d bytes' % (q + 1, sizes[q + 1]) if q < 100 else 'none'))
back = Image.open(out); print('read back: %d x %d, progressive %s' % (back.size + (bool(back.info.get('progressive')),)))

if fixed:
    lj = os.path.join(A.level, 'level.json'); lv = level_json(A.level)
    if 'doorPicture' in lv:
        old = lv['doorPicture']['y']; py = old * P
        if abs(py - round(py)) < 1e-6:
            lv['doorPicture']['y'] = (round(py) + 1) / P
            json.dump(lv, open(lj, 'w'), indent=2, ensure_ascii=False); open(lj, 'a').write('\n')
            print('2328 FIX: top row repeated; doorPicture.y %s -> %s. DO NOT run --fix-2328 again on this level.json.' % (old, lv['doorPicture']['y']))

sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
names = sorted(set(os.listdir(A.level)) | set(os.listdir(A.before)))
print('\nlevel folder against before/ (sha256):')
state = {}
for n in names:
    a, b = os.path.join(A.before, n), os.path.join(A.level, n)
    s = 'new' if not os.path.exists(a) else 'GONE' if not os.path.exists(b) else 'same' if sha(a) == sha(b) else 'CHANGED'
    state[n] = s
    print('  %-16s %-8s %s' % (n, s, '' if s == 'GONE' else '%d bytes  %s' % (os.path.getsize(b), sha(b)[:12])))
a, b = level_json(A.before), level_json(A.level)
keys = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k))
print('level.json keys that differ: %s' % (keys or 'none'))
for k in keys: print('  %s: %s -> %s' % (k, json.dumps(a.get(k)), json.dumps(b.get(k))))
fixedfiles = ['mask.bin', 'blueprint.json', 'demo.js', 'mask.png', 'sketch.png', 'start_flat.jpg']
bad = [n for n in fixedfiles if state.get(n) != 'same']
print('\nUNTOUCHED: ' + ', '.join(fixedfiles) if not bad else '\nWARNING, NOT UNTOUCHED: ' + ', '.join('%s (%s)' % (n, state.get(n, 'absent')) for n in bad))
other = [n for n, s in state.items() if s != 'same' and n not in ('start.jpg', 'door.webp', 'level.json') + tuple(fixedfiles)]
if other: print('WARNING, other files differ: %s' % other)
bk = [k for k in keys if k not in ('doorPicture', 'doorway', 'wayIn', 'pictureWidth')]
if bk: print('WARNING, level.json keys the render does not set differ: %s' % bk)
