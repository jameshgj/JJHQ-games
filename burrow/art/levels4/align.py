import numpy as np, sys
from PIL import Image
from scipy.ndimage import distance_transform_edt, label
def edge(m):
    e=np.zeros_like(m); e[1:]|=m[1:]!=m[:-1]; e[:,1:]|=m[:,1:]!=m[:,:-1]; e[:4]=e[-4:]=False; e[:,:4]=e[:,-4:]=False; return e
for n in sys.argv[1:]:
    face=np.array(Image.open('/home/claude/work/out/levels4/%s_face.png'%n))>127
    for m in (face,~face):
        l,_=label(m); small=np.bincount(l.ravel())<40; small[0]=False; face[small[l]]=~face[small[l]]
    s=(np.fromfile('/home/claude/work/critter/levels/%s/mask.bin'%n,np.uint8).reshape(1040,480)&1)>0
    xi=np.clip(((np.arange(face.shape[1])+0.5)/2).astype(int),0,479); yi=np.clip(((np.arange(face.shape[0])+0.5)/2).astype(int),0,1039)
    want=s[np.ix_(yi,xi)]
    ew,ef=edge(want),edge(face); out=[]
    for a,b in ((ew,ef),(ef,ew)):
        d=np.where(a,distance_transform_edt(~b)/2,0); j,i=np.unravel_index(np.argmax(d),d.shape); out.append((round(float(d[j,i]),1),(int(i/2),int(j/2))))
    print(n,'map->picture worst',out[0],' picture->map worst',out[1],' (specks under 10 sq units ignored)')
