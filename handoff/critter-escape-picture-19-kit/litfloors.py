"""Which floors the sun lights, drawn where they appear in the picture, for --shade 32 with or without the sun on the drop's foot and with boxes kept dark (no Blender). usage: litfloors.py [x0,y0,x1,y1 ...]"""
import sys, json
sys.path.insert(0,'/home/claude/work/critter/tools'); sys.dont_write_bytecode=True
import numpy as np, blueprint as BP
from scipy.ndimage import label
from PIL import Image
boxes=[tuple(float(v) for v in a.split(',')) for a in sys.argv[1:]]
bp=json.load(open('/home/claude/work/out/pic19/before/blueprint.json')); LW,LH=480,1040; GW,GH=960,2080
mat,back=BP.rasterise(bp,LW,LH,GW,GH)
sky=(mat==BP.AIR)&(back==BP.AIR); cave=(mat==BP.AIR)&(back!=BP.AIR)
S=np.array([0.35,0.50,-0.79]); S/=np.linalg.norm(S); sun_x,sun_y=S[0]/S[1],-S[2]/S[1]
rj,ri=np.mgrid[0:GH,0:GW]; flying=cave.copy(); landed=np.zeros_like(cave); depth=np.zeros(cave.shape,np.float32); LJ=np.zeros(cave.shape,int); LI=np.zeros(cave.shape,int)
for b in np.arange(0.5,32-4+0.01,0.5):
    gj=np.clip(np.rint(rj+2*sun_y*b).astype(int),0,GH-1); gi=np.clip(np.rint(ri+2*sun_x*b).astype(int),0,GW-1)
    hit=flying&~cave[gj,gi]; l=hit&(cave[np.maximum(gj-2,0),gi]|cave[np.maximum(gj-4,0),gi]|cave[np.maximum(gj-6,0),gi])
    landed|=l; depth[l]=b+4; LJ[l]=gj[l]; LI[l]=gi[l]; flying&=~hit
lb,n=label(landed)
for k in range(1,n+1):
    h=lb==k; r=np.where(h.any(1))[0]; st=np.diff(np.pad(h[r].astype(np.int8),((0,0),(1,1))),axis=1)
    if int((np.where(st==-1)[1]-np.where(st==1)[1]).max())<18: landed&=~h
off=np.zeros_like(landed)
for x0,y0,x1,y1 in boxes: off[int(y0*2):int(y1*2),int(x0*2):int(x1*2)]=True
K=3; im=np.zeros((1040*K,480*K,3),np.uint8); im[np.kron(cave[::2,::2],np.ones((K,K),bool))]=(50,70,110)
CY=199.8
for sel,col in ((landed&~off,(255,230,120)),(landed&off,(255,40,40))):
    j,i=np.nonzero(sel); z=depth[j,i]; x=LI[j,i]/2; y=LJ[j,i]/2; k=1500/(1500+z); X=240+(x-240)*k; Y=CY+(y-CY)*k
    a=np.clip((Y*K).astype(int),0,1040*K-1); b=np.clip((X*K).astype(int),0,480*K-1)
    for da in (0,1):
        for db in (0,1): im[np.clip(a+da,0,1040*K-1),np.clip(b+db,0,480*K-1)]=col
Image.fromarray(im[185*K:725*K]).save('/home/claude/work/out/pic19/prev/lit.png')
# how far back the passage's floor is lit behind the mouth
m=landed&~off&(LJ/2>640)&(LJ/2<648)&(depth>13.5); print('light further than 13.5 back on the last passage\'s floor: %d cells'%m.sum(), (LI[m].min()/2,LI[m].max()/2,depth[m].max()) if m.any() else '')
m2=landed&off&(LJ/2<620); print('light lost on the low way\'s floor: %d cells'%m2.sum(), (LI[m2].min()/2,LI[m2].max()/2) if m2.any() else '')
