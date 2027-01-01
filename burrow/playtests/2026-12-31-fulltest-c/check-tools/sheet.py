# python3 -I sheet.py OBS.txt PICDIR OUT_PREFIX cols rows width [from] [to] : labelled contact sheets of the pictures after each action
import sys, re, os, textwrap
from PIL import Image, ImageDraw, ImageFont
obs, pics, out, cols, rows, w = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
lo, hi = (int(sys.argv[7]) if len(sys.argv) > 7 else 1), (int(sys.argv[8]) if len(sys.argv) > 8 else 999)
label, ans, tap = {}, {}, {}
n = 0
for l in open(obs, encoding='utf8'):
    m = re.match(r'^\s*(\d+) (.*?)(\s+\(t=([\d.]+)\))?$', l.rstrip('\n'))
    if m and not l.strip().startswith('->') and not l.startswith('0 distinct'):
        n = int(m[1]); label[n] = m[2]; t = re.search(r'@(-?\d+),(-?\d+)', m[2]); tap[n] = (int(t[1]), int(t[2])) if t else None
    m = re.match(r'^\s+-> (on (\S+): (.*?) \||burst answered: (.*?) \|)', l)
    if m: ans[n] = (m[3] or m[4] or '').strip()
f = ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/opensans/OpenSans[wdth,wght].ttf', 13)
files = [x for x in sorted(os.listdir(pics)) if lo <= int(x[:3]) <= hi]
per = cols * rows; page = 0
for i in range(0, len(files), per):
    chunk = files[i:i + per]; ims = []
    for x in chunk:
        k = int(x[:3]); im = Image.open(os.path.join(pics, x)).convert('RGB'); s = w / im.width; h = round(im.height * s); im = im.resize((w, h), Image.LANCZOS)
        if tap.get(k):
            d = ImageDraw.Draw(im); tx, ty = tap[k][0] * s, tap[k][1] * s; d.ellipse((tx - 9, ty - 9, tx + 9, ty + 9), outline=(255, 0, 200), width=2)
        ims.append((k, im))
    H = ims[0][1].height + 50; sheet = Image.new('RGB', (cols * (w + 6), ((len(ims) + cols - 1) // cols) * H), (255, 255, 255)); d = ImageDraw.Draw(sheet)
    for j, (k, im) in enumerate(ims):
        x, y = (j % cols) * (w + 6), (j // cols) * H
        sheet.paste(im, (x, y + 48)); txt = f'{k} ' + re.sub(r' @.*', '', label.get(k, '')) + (' -> ' + ans[k] if k in ans else '')
        for q, line in enumerate(textwrap.wrap(txt, max(20, w // 7))[:3]): d.text((x + 2, y + q * 15), line, fill=(0, 0, 0), font=f)
    page += 1; name = f'{out}_{page:02d}.jpg'; sheet.save(name, quality=82); print(name, sheet.size, [k for k, _ in ims][0], '-', [k for k, _ in ims][-1])
