"""what a private blueprint changes: the cells, and how far the real map's edges are from the new ones (level units)"""
import sys, json; sys.path.insert(0,'/home/claude/work/critter/tools'); sys.dont_write_bytecode=True
import numpy as np, blueprint as BP
from scipy.ndimage import distance_transform_edt
ch={BP.AIR:'.',BP.SNOW:'s',BP.SOIL:'e',BP.ICE:'I',BP.STONE:'#',BP.WATER:'w'}
L='/home/claude/work/critter/levels/waiting-pit/'
m0,b0=BP.rasterise(json.load(open(L+'blueprint.json')),480,1040,960,2080)
for d in sys.argv[1:]:
    m1,b1=BP.rasterise(json.load(open(d+'/blueprint.json')),480,1040,960,2080)
    j,i=np.where((m0!=m1)|(b0!=b1)); print(d,'cells changed',len(j),'x %.1f-%.1f y %.1f-%.1f'%(i.min()/2,(i.max()+1)/2,j.min()/2,(j.max()+1)/2) if len(j) else '')
    def edge(m): e=np.zeros_like(m); e[1:]|=m[1:]!=m[:-1]; e[:,1:]|=m[:,1:]!=m[:,:-1]; return e
    s0=(m0!=BP.AIR)&(m0!=BP.WATER); s1=(m1!=BP.AIR)&(m1!=BP.WATER); e0,e1=edge(s0),edge(s1)
    d01=np.where(e0,distance_transform_edt(~e1)/2,0); d10=np.where(e1,distance_transform_edt(~e0)/2,0)
    print('  real edge to drawn edge %.2f, drawn to real %.2f'%(d01.max(),d10.max()))
    for j in range(384*2,411*2): print('%5.1f '%(j/2)+''.join(ch[int(v)] for v in m1[j,304*2:328*2])+'   '+''.join(ch[int(v)] for v in m0[j,304*2:328*2]))
