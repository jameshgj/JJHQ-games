"""A private copy of Level 15's blueprint for the PICTURE only, in which the way out under the chute's foot is drawn a little wider than it is.
The level's own blueprint.json and mask.bin are not touched: the render tool still measures its picture against the level's real map.
    python3 picture_blueprint.py <level folder> <out folder> [--tip T] [--bevel B] [--stout W] [--snow-floor | --snow-to-step]
copies the folder's blueprint.json, level.json and mask.bin to <out folder> and changes the copy of the blueprint:
  T  the ice plate's lower end is cut off square, T units before its lowest corner (the real corner is at 318, 395)
  B  the shore's upper left corner (the real one is at 318, 400) is bevelled, B units along each side
  W  the plate's lower half is drawn up to W units stouter on its underside (its foot is under 2 units thick, which the tool's --fine takes for a loose thread and nicks)
  --snow-floor    a thin snow on the whole stone floor of the hollow, up to the step (without it the stone peeps through in a comb of dark ticks, and its last 9 units are bare)
  --snow-to-step  the same on those last 9 units only
Picture E (in the level folder): --tip 2 --bevel 3 --stout 1.2 --snow-floor.   Picture D: --tip 2 --bevel 3 --stout 1.2 --snow-to-step"""
import json, math, os, shutil, argparse
ap=argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('dst'); ap.add_argument('--tip',type=float,default=2.0); ap.add_argument('--bevel',type=float,default=3.0); ap.add_argument('--stout',type=float,default=0.0); ap.add_argument('--snow-to-step',action='store_true'); ap.add_argument('--snow-floor',action='store_true')
A=ap.parse_args(); os.makedirs(A.dst,exist_ok=True)
for f in ('blueprint.json','level.json','mask.bin'): shutil.copy2(os.path.join(A.src,f),os.path.join(A.dst,f))
bp=json.load(open(os.path.join(A.dst,'blueprint.json'))); S=bp['shapes']
plate=[i for i,s in enumerate(S) if s['mat']=='ice' and s.get('poly') and [318,395] in s['poly']]; shore=[i for i,s in enumerate(S) if s.get('rect')==[318,400,384,414]]
assert len(plate)==1 and len(shore)==1 and plate[0]<shore[0]
p,q=plate[0],shore[0]; T,B,W=A.tip,A.bevel,A.stout
if W>0:                                                                  # the underside from (307, 381) down to the foot moves out, square to the plate
    nx,ny=-(392-376)/math.hypot(8,16),(316-308)/math.hypot(8,16)
    S[p]=dict(S[p],poly=[[round(x+nx*W,3),round(y+ny*W,3)] if [x,y] in ([316,395],[307,381]) else [x,y] for x,y in S[p]['poly']])
if T>0:
    ux,uy=(316-308)/math.hypot(8,16),(392-376)/math.hypot(8,16)          # the way the plate runs at its foot
    lim=ux*318+uy*395-T; P=S[p]['poly']; out=[]
    for (ax,ay),(bx,by) in zip(P,P[1:]+P[:1]):
        da,db=ux*ax+uy*ay-lim,ux*bx+uy*by-lim
        if da<=0: out.append([ax,ay])
        if (da<0<db) or (db<0<da): t=da/(da-db); out.append([round(ax+t*(bx-ax),3),round(ay+t*(by-ay),3)])
    S[p]=dict(S[p],poly=out)
if B>0:
    x0,y0,x1,y1=S[q]['rect']; S[q]={'mat':'ice','poly':[[x0+B,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0+B]],'crisp':True}
# open air where the two are cut back, painted before them, so that snow and not ice stands behind it
S.insert(p,{'mat':'air','poly':[[315.5,391.5],[318.5,391.5],[319,399],[318+B+0.5,399.5],[318+B,400],[318,400+B],[317.5,400+B],[317.5,396],[315.5,396]],'crisp':True})
if A.snow_to_step or A.snow_floor:                                      # a thin snow laid on the hollow's stone floor: on its bare right end, or all along it
    k=[i for i,s in enumerate(S) if s['mat']=='air' and s.get('poly') and [310,409] in s['poly'] and [214,420] in s['poly']]; assert len(k)==1
    strip=[[304,409.6],[309,409.05],[317.9,409.05],[317.9,409.4],[304,410]] if not A.snow_floor else [[214.5,419.6],[309,409.05],[317.9,409.05],[317.9,409.4],[310,409.6],[214.5,420.6]]
    S.insert(k[0]+1,{'mat':'snow','poly':strip,'crisp':True})
json.dump(bp,open(os.path.join(A.dst,'blueprint.json'),'w'),indent=1)
