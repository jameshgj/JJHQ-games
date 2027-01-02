# Run the render tool's own code as far as the deep map (no scene, no render) and draw what --deep and --shade would do.
import sys, io, os, contextlib
import numpy as np
TOOL='/home/claude/work/critter/tools/render_level.py'
src=open(TOOL).read()
args=sys.argv[1:]                      # e.g. last-light --shade 32 --lining 2 --deep
cut=src.index("def samp(a, x, y)")
sys.argv=[TOOL]+args+['--out','/home/claude/work/out/pic20/prev/_probe.png']
g={'__name__':'probe','__file__':TOOL}
exec(compile(src[:cut],TOOL,'exec'),g)
D=g.get('DEEP'); 
from PIL import Image
H=g['HOLLOW']
if D is not None:
    Image.fromarray((255*(1-D)).astype(np.uint8)).resize((480,1040)).save('/home/claude/work/out/pic20/prev/deepmap.png')
    lb,n=g['label'](g['_q'])
    for k in range(1,n+1):
        j,i=np.nonzero(lb==k); cols=np.unique(i)
        print('drop %d: x %.1f to %.1f (%d half-unit columns), y %.1f to %.1f'%(k,i.min()/2,(i.max()+1)/2,len(cols),j.min()/2,(j.max()+1)/2))
    for (x,ys) in ((72,range(190,480,20)),(215,range(350,540,20)),(200,range(350,530,20)),(180,range(350,510,20)),(440,range(540,812,20))):
        print('x',x,[(y,round(float(D[int(y*2),int(x*2)]),2)) for y in ys])
print('SURF_MED',g['SURF_MED'])
print('hollow max', float(H.max()))
for (x,ys) in ((72,range(190,480,20)),(190,range(350,520,20)),(350,range(530,632,10)),(440,range(540,812,20)),(200,range(680,812,10))):
    print('hollow x',x,[(y,round(float(H[int(y*2),int(x*2)]),2)) for y in ys])
Image.fromarray((255*(1-H)).astype(np.uint8)).resize((480,1040)).save('/home/claude/work/out/pic20/prev/hollowmap.png')
