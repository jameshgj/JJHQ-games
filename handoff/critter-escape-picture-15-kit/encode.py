#!/usr/bin/env python3
"""encode.py <full-size png> <level folder>: writes <level folder>/start.jpg (progressive, optimised, highest quality of
at most 400,000 bytes), then says what differs in that folder from out/art15/before/waiting-pit/."""
import sys, io, os, json, filecmp
from PIL import Image
BEFORE = '/home/claude/work/out/art15/before/waiting-pit'
if len(sys.argv) != 3: sys.exit(__doc__)
png, level = sys.argv[1], sys.argv[2]
im = Image.open(png).convert('RGB')
assert im.size == (1075, 2329), 'picture is %dx%d, must be 1075x2329' % im.size
def enc(q):
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, progressive=True, optimize=True); return b.getvalue()
for q in range(100, 19, -1):
    d = enc(q)
    if len(d) <= 400000: break
else: sys.exit('nothing down to quality 20 fits in 400,000 bytes')
open(os.path.join(level, 'start.jpg'), 'wb').write(d)
print('quality %d, %d bytes' % (q, len(d)))
print('next quality %d, %d bytes' % (q + 1, len(enc(q + 1))) if q < 100 else 'quality 100 is the top')
print('files against before/:')
differ = []
for n in sorted(set(os.listdir(level)) | set(os.listdir(BEFORE))):
    a, b = os.path.join(BEFORE, n), os.path.join(level, n)
    s = 'new' if not os.path.exists(a) else 'gone' if not os.path.exists(b) else None if filecmp.cmp(a, b, shallow=False) else 'changed'
    if s: differ.append(n); print('  %s %s' % (n, s))
if not differ: print('  none')
a, b = (json.load(open(os.path.join(f, 'level.json'))) for f in (BEFORE, level))
k = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k))
print('level.json fields that differ:', k or 'none')
for f in k: print('  %s: %s -> %s' % (f, json.dumps(a.get(f)), json.dumps(b.get(f))))
