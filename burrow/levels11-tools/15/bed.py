# the surface and the stone under the snow patch, column by column, from mask.bin; every column of the stone must lie deeper than the one before
import numpy as np, json, os
L=os.environ.get('LEVEL_DIR','/home/claude/work/critter/levels/waiting-pit')+'/'
m=np.frombuffer(open(L+'mask.bin','rb').read(),np.uint8).reshape(1040,480); g=json.load(open(L+'blueprint.json'))['geometry']; H=g['H']
t=[]
for x in range(g['PL']-2,g['PR']+3):
    y=H-3
    while not m[y,x]&1: y+=1
    h=y
    while not m[h,x]&2: h+=1
    t.append((x,y-H,h-H))
d=[b[2]-a[2] for a,b in zip(t,t[1:]) if g['PL']<=a[0]<g['PR']-11]
print('surface off the hill floor:',sorted({a[1] for a in t}),' stone below the floor: at',g['PL'],[a[2] for a in t if a[0]==g['PL']][0],'at',g['PR']-13,[a[2] for a in t if a[0]==g['PR']-13][0],' steps min',min(d),'max',max(d))
