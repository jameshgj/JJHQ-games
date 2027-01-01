# sums of P.mjs outputs: class tables, per group
import json,glob,collections
def rd(f):
    L=open(f).read().split('\n'); d={}
    for l in L:
        if l.startswith('snap3       '): d['now']=json.loads(l[12:])
        if l.startswith('this morning '): d['old']=json.loads(l[13:])
        if l.startswith('refused by getsIn alone; forced result '): d['forced']=json.loads(l[39:])
    return d
G={'First Snow':['level1'],'Level 9':['long-way-round'],'Level 10':['home-before-dark'],'other seven':['dig-down','stand-guard','soft-landing','turn-back','up-and-over','hold-the-line','two-ways-down']}
F={k:[f'P_{l}_9.txt' for l in v] for k,v in G.items()}; F['made rooms']=[f'P_rooms_{s}.txt' for s in (5,21,22)]
for g,fs in F.items():
    now=collections.Counter(); fo=collections.Counter()
    for f in fs:
        d=rd(f); now.update(d['now']); fo.update(d['forced'])
    n=sum(now.values())
    sl=fo.get('SLIVER',0)+fo.get('stopped by hard <190',0)+fo.get('stopped by edge <190',0)
    thin=fo.get('THIN WALL OPENED, more beyond',0); mid=fo.get('bored 190-399',0); small=fo.get('small, out',0)
    big=sum(v for k,v in fo.items() if '400' in k or '190+' in k); gb=fo.get('given back',0)
    print(f"{g}: tries {n} | refused by getsIn alone {sum(fo.values())} | sliver {fo.get('SLIVER',0)} | 190-399 {mid} | thin {thin} | small,out {small} | 400+ {fo.get('bored 400+',0)} | given back {gb} || taken SLIVER {now.get('SLIVER',0)}, spent on nothing {now.get('SPENT ON NOTHING',0)}, given back ground taken {now.get('given back, ground taken!',0)}, after a piece {now.get('given back after a piece',0)}")
    print('   forced all:',dict(fo))
