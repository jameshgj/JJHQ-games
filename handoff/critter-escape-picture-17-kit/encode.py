import sys, io, json, os
from PIL import Image
R='/home/claude/work/out/pic17'; k=sys.argv[1]; src=sys.argv[2] if len(sys.argv)>2 else f'{R}/full/{k}.png'
im=Image.open(src).convert('RGB')
if im.size==(1075,2328):
    # the tool's render border drops the TOP row at this level's camera height: repeat the row below it (sky),
    # and move doorPicture down by that one row so that the door tiles still lie on the same pixels
    full=Image.new('RGB',(1075,2329)); full.paste(im,(0,1)); full.paste(im.crop((0,0,1075,1)),(0,0)); im=full
    lj=f'{R}/{k}/under-the-pond/level.json'
    if not os.path.exists(f'{R}/scripts/level_{k}_as_rendered.json'):
        t=open(lj).read(); open(f'{R}/scripts/level_{k}_as_rendered.json','w').write(t)
        lv=json.loads(t); py=round(lv['doorPicture']['y']*1075/480); lv['doorPicture']['y']=(py+1)*480/1075
        with open(lj,'w') as f: json.dump(lv,f,indent=2,ensure_ascii=False); f.write('\n')
        print('doorPicture.y',py*480/1075,'->',lv['doorPicture']['y'])
assert im.size==(1075,2329), im.size
def enc(q):
    b=io.BytesIO(); im.save(b,'JPEG',quality=q,progressive=True,optimize=True); return b.getvalue()
best=None
for q in range(96,39,-1):
    d=enc(q)
    if len(d)<=400000: best=(q,d); break
q,d=best; out=f'{R}/{k}/under-the-pond/start.jpg'; open(out,'wb').write(d)
r=dict(quality=q,bytes=len(d),next_q=q+1,next_bytes=len(enc(q+1)),size=im.size)
json.dump(r,open(f'{R}/scripts/encode_{k}.json','w')); print(r)
