# replicate view.js leavingOf (last stage) + clipToDoorway, measure what the clip takes. usage: door_measure.py name=level.json ...
import sys, json, numpy as np
from PIL import Image
A=np.asarray(Image.open('/home/claude/work/critter/assets/lem.webp').convert('RGBA'))[...,3]/255.
def smooth(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
N=10.0     # samples per level unit
def run(L,lane,by):
    D=L['doorway']; w=L['wayIn']; door=L['door']
    ty=door['y']-2.5; tx=D['cx']; out=[]
    for u in np.arange(1.05,1.40001,1/600):
        q=min(1,(u-1.05)/0.35); e=smooth(0,0.92,q)
        f=29 if int((u-1.05)/0.09)%2 else 30
        x=tx+(w['x']-tx)*e; y=ty+(w['y']-ty)*e
        size=1+(w['s']-1)*e; sc=(0.96+0.06*lane)*0.9*size
        lift=abs(np.sin(q*np.pi*3))*1.2*(1-e); fade=1-smooth(0.68,1,q)
        inside = y <= D['sill']+0.8
        X=np.arange(x-22,x+22,1/N)+0.5/N; Y=np.arange(y-lift-48,y-lift+8,1/N)+0.5/N
        gx,gy=np.meshgrid(X,Y)
        lx=(gx-x)/sc; ly=(gy-(y-lift))/sc
        fx=(lx+27.5)/55; fy=(ly+68.75*0.86)/68.75
        ok=(fx>=0)&(fx<1)&(fy>=0)&(fy<1)
        cx0=(f%8)*256; cy0=(f//8)*320
        al=np.zeros(gx.shape)
        al[ok]=A[(cy0+0.5+fy[ok]*319).astype(int), (cx0+0.5+fx[ok]*255).astype(int)]
        m=al>0.5
        r=D['r']; top=D['arch']-np.sqrt(np.maximum(0,r*r-(gx-D['cx'])**2))
        sides={'bottom':gy-D['sill'],'left':D['x0']-gx,'right':gx-D['x1'],'top':top-gy}
        cut=m&((sides['bottom']>0)|(sides['left']>0)|(sides['right']>0)|(sides['top']>0)) if inside else np.zeros_like(m)
        depth={k:(float(v[cut&(v>0)].max()) if (cut&(v>0)).any() else 0.0) for k,v in sides.items()}
        out.append(dict(u=float(u),q=q,size=size,inside=bool(inside),share=float(cut.sum()/max(1,m.sum())),depth=depth,fade=fade,feet=y))
    return out
for arg in sys.argv[1:]:
    name,path=arg.split('=')
    L=json.load(open(path))
    for lane in (0,0.5,1):
        o=run(L,lane,0)
        first=next((s for s in o if s['inside']),None)
        firstpx=next((s for s in o if s['share']>0),None)
        vis=[s for s in o if s['fade']>0.05]
        mx=max(vis,key=lambda s:s['share'])
        deep={k:max(s['depth'][k] for s in vis) for k in ('bottom','left','right','top')}
        dur=sum(1 for s in vis if max(s['depth'].values())>1)/600
        print('%-10s lane %.1f: clip starts at size %.1f%% (t=%.3f s); first pixel cut at size %s; most share %.1f%% (size %.0f%%, fade %.2f); deepest units b/l/r/t %.2f/%.2f/%.2f/%.2f; >1 unit for %.3f s (all fade>0.05); feet rise %.2f' % (
          name,lane,100*first['size'],first['u'],'%.1f%%'%(100*firstpx['size']) if firstpx else 'never',100*mx['share'],100*mx['size'],mx['fade'],deep['bottom'],deep['left'],deep['right'],deep['top'],dur,L['door']['y']-2.5-L['wayIn']['y']))
