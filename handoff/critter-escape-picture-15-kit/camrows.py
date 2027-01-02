"""How many rows the render tool will write for a level, and the camera heights near its own that give 2329.
Usage: camrows.py <level> . Uses the tool's own lines for the camera and Blender's way of cutting a border (whole pixels, fraction dropped)."""
import sys, json
sys.path.insert(0,'/home/claude/work/critter/tools'); sys.dont_write_bytecode=True
import numpy as np, blueprint as BP
from scipy.ndimage import gaussian_filter1d, maximum_filter1d, minimum_filter1d
name=sys.argv[1]; F='/home/claude/work/critter/levels/'+name
bp=json.load(open(F+'/blueprint.json')); LW,LH=bp.get('size',[480,1040]); GW,GH=LW*2,LH*2
mat,back=BP.rasterise(bp,LW,LH,GW,GH); g=back!=BP.AIR
sy=np.argmax(g,axis=0).astype(np.float32)*0.5; has=g.any(0)
SY=np.interp(np.arange(GW),np.where(has)[0],sy[has]).astype(np.float32)
BASE=minimum_filter1d(maximum_filter1d(SY,200,mode='nearest'),200,mode='nearest'); BASE=gaussian_filter1d(BASE,8.0)
med=float(np.median(BASE)); cam=med+2.5
def rows(c,w=1075):
    ppu=w/LW; hy=max(abs(0-c),abs(LH-c)); RH=int(round(2*hy*ppu)); ft0=(0-(c-hy))/(2*hy); ft1=(LH-(c-hy))/(2*hy)
    return int((1-ft0)*RH)-int((1-ft1)*RH)
print('surface median %.3f, camera y %.3f, rows %d'%(med,cam,rows(cam)))
for d in np.arange(-0.5,0.51,0.1): print('camy %.1f rows %d'%(round(cam+d,1),rows(round(cam+d,1))))
