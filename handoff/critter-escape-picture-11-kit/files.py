# start.jpg from C.png: highest quality <= 400000 bytes; compare level folder with before/
import io, json, os, filecmp
from PIL import Image, ImageEnhance
R='/home/claude/work/out/art11'; L='/home/claude/work/critter/levels/break-the-fall'
im=Image.open(R+'/full2/D.png').convert('RGB'); assert im.size==(1075,2329), im.size
def enc(q):
    b=io.BytesIO(); im.save(b,'JPEG',quality=q,progressive=True,optimize=True); return b.getvalue()
sizes={q:len(enc(q)) for q in range(60,101)}
q=max(q for q,s in sizes.items() if s<=400000)
open(L+'/start.jpg','wb').write(enc(q))
print('quality',q,'bytes',sizes[q],'next quality',q+1,'bytes',sizes[q+1], 'larger q also fits?', [k for k in sizes if k>q and sizes[k]<=400000])
s=Image.open(L+'/start.jpg')
ph=s.resize((390,845),Image.LANCZOS).crop((0,0,390,330))
c3=ImageEnhance.Contrast(ph).enhance(3)
cf=ImageEnhance.Contrast(s.crop((0,0,1075,800))).enhance(3)
sh=Image.new('RGB',(390*2+1075+20,800),'white'); sh.paste(ph,(0,0)); sh.paste(c3,(400,0)); sh.paste(cf,(800,0)); sh.save(R+'/banding.png')
a=json.load(open(R+'/before/level.json')); b=json.load(open(L+'/level.json'))
print('level.json fields that differ:', [k for k in set(a)|set(b) if a.get(k)!=b.get(k)])
for k in ('wayIn','doorPicture','doorway'): print(k, json.dumps(a.get(k)), '->', json.dumps(b.get(k)))
names=sorted(set(os.listdir(L))|set(os.listdir(R+'/before')))
for n in names:
    x,y=R+'/before/'+n, L+'/'+n
    print(n, 'new' if not os.path.exists(x) else 'gone' if not os.path.exists(y) else 'same' if filecmp.cmp(x,y,shallow=False) else 'CHANGED', os.path.getsize(y) if os.path.exists(y) else '')
