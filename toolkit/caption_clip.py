# Put a caption box on clip frames and write them out in playing order.
# usage: python3 cap.py <frames dir> <out dir> <plan.json>
#   plan: {"box":[x0,y0,x1,y1] (fractions of the frame), "parts":[{"frames":[first,last,step],"hold":n,"caps":[[fromFrame,"text"],...]}]}
import sys, json, glob, os
from PIL import Image, ImageDraw, ImageFont
src, out, plan = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
os.makedirs(out, exist_ok=True)
for f in glob.glob(out + '/*.jpg'): os.remove(f)
fs = sorted(glob.glob(src + '/f_*.jpg')); W, H = Image.open(fs[0]).size
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = ImageFont.truetype(B, int(W * .043)); small = ImageFont.truetype(B, int(W * .03))
x0, y0, x1, y1 = [int(v * (W if i % 2 == 0 else H)) for i, v in enumerate(plan['box'])]
def wrap(d, text, width):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines
n = 0
for part in plan['parts']:
    a, b, step = part['frames']; caps = part.get('caps', []); last = None
    for i in range(a, min(b, len(fs) - 1) + 1, step):
        im = Image.open(fs[i]).convert('RGB'); d = ImageDraw.Draw(im, 'RGBA')
        text = ''
        for c in caps:
            if i >= c[0]: text = c[1]
        d.rounded_rectangle([x0, y0, x1, y1], radius=int(W * .02), fill=(8, 10, 16, 255), outline=(255, 214, 120, 255), width=2)
        tag = part.get('tag', '')
        if tag: d.text((x0 + int(W * .025), y0 + int(W * .016)), tag, font=small, fill=(255, 214, 120, 255))
        ls = wrap(d, text, x1 - x0 - int(W * .05)); lh = int(W * .052); ty = y0 + int(W * .016) + (int(W * .042) if tag else 0)
        for k, l in enumerate(ls): d.text((x0 + int(W * .025), ty + k * lh), l, font=font, fill=(255, 255, 255, 255))
        im.save('%s/o_%05d.jpg' % (out, n), quality=92); n += 1; last = im
    for _ in range(part.get('hold', 0)): last.save('%s/o_%05d.jpg' % (out, n), quality=92); n += 1
print('frames', n)
