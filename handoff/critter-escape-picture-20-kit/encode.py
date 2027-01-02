import io, json, os
from PIL import Image
R='/home/claude/work/out/pic20'; F='/home/claude/work/critter/levels/last-light'
im=Image.open(R+'/full/D2.png').convert('RGB'); rendered=im.size
if im.size==(1075,2328):
    # the render border dropped the TOP row: repeat it, and move doorPicture down by one row
    full=Image.new('RGB',(1075,2329)); full.paste(im,(0,1)); full.paste(im.crop((0,0,1075,1)),(0,0)); im=full
    lj=F+'/level.json'; lv=json.load(open(lj)); mark=R+'/full/level_as_rendered.json'
    if not os.path.exists(mark):
        open(mark,'w').write(open(lj).read()); py=round(lv['doorPicture']['y']*1075/480); lv['doorPicture']['y']=(py+1)*480/1075
        with open(lj,'w') as f: json.dump(lv,f,indent=2,ensure_ascii=False); f.write('\n')
        print('doorPicture.y',py*480/1075,'->',lv['doorPicture']['y'])
assert im.size==(1075,2329), im.size
def enc(q):
    b=io.BytesIO(); im.save(b,'JPEG',quality=q,progressive=True,optimize=True); return b.getvalue()
for q in range(96,39,-1):
    d=enc(q)
    if len(d)<=400000: break
open(F+'/start.jpg','wb').write(d)
r=dict(rendered=rendered,size=im.size,quality=q,bytes=len(d),next_q=q+1,next_bytes=len(enc(q+1)))
json.dump(r,open(R+'/full/encode.json','w')); print(r)
# which files of the level differ from before/, and which fields of level.json
B=R+'/before'
print('differ:',[n for n in sorted(set(os.listdir(F))|set(os.listdir(B))) if not(os.path.exists(F+'/'+n) and os.path.exists(B+'/'+n) and open(F+'/'+n,'rb').read()==open(B+'/'+n,'rb').read())])
a,b=json.load(open(B+'/level.json')),json.load(open(F+'/level.json'))
for k in sorted(set(a)|set(b)):
    if a.get(k)!=b.get(k): print('field',k,a.get(k),'->',b.get(k))
print('door.webp bytes',os.path.getsize(F+'/door.webp') if os.path.exists(F+'/door.webp') else None)
