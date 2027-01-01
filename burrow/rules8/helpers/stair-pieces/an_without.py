import json,sys
lv,seed,lid,at=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4])
d=json.load(open(f'log_{lv}_{seed}_without.json')); W=d['W']; L=d['LOG']
rc=lambda c:(c%W,c//W)
gi=max(i for i,e in enumerate(L) if e['k']=='give' and e['id']==lid and e['t']<=at)
end=next((i for i in range(gi,len(L)) if L[i]['k']=='jobover' and L[i]['id']==lid),len(L)-1)
g=L[gi]; print('GIVE',g['t'],g['job'],'lem',lid,'at',g['x'],g['y'],'dir',g['dir'],'-> state',g['st'],'aim',g['aim'])
# who removed each cell
rem={}
for i,e in enumerate(L):
    if e['k']=='dug':
        for c in e['gc']+e['sc']: rem.setdefault(c,[]).append(i)
def cellsum(cs):
    if not cs: return '-'
    xs=[rc(c)[0] for c in cs]; ys=[rc(c)[1] for c in cs]
    return f'{len(cs)} cells i {min(xs)}..{max(xs)} j {min(ys)}..{max(ys)}'
totg=tots=0; first=None; ng=0; counted={}
prev=None
for i in range(gi,end+1):
    e=L[i]
    if e.get('id')!=lid and e['k']!='fail': continue
    k=e['k']
    if k=='change': print(f"{e['t']} state {e['was']}->{e['st']} at {e['x']},{e['y']} aim={e['aim']} hadAim={e['hadAim']}")
    elif k=='dug':
        totg+=e['g']; tots+=e['s']
        if e['s'] and not first and not e['g']: first=e
        print(f"{e['t']} CARVE lem@{e['x']},{e['y']} {e['st']} box i{e['box'][0]}..{e['box'][1]} j{e['box'][2]}..{e['box'][3]} ground {e['g']} stair {e['s']}" + (f" [g:{cellsum(e['gc'])}]" if e['g'] else '') + (f" [s:{cellsum(e['sc'])}]" if e['s'] else ''))
    elif k=='ends':
        if e['here']!='stair': ng+=1; continue
        b=e['bite']
        line=f"{e['t']} endsAtStair lem@{e['x']},{e['y']} inBox=stair box x{e['box'][0]}..{e['box'][2]} y{e['box'][1]}..{e['box'][3]} -> bite {e['found']}"
        if e['found']=='cut':
            bx=b['box']
            line+=f" dry t={b['t']:.2f} (first twig t={b['twigT'] and round(b['twigT'],2)}) drybox x{bx[0]:.2f}..{bx[1]:.2f} y{bx[2]:.2f}..{bx[3]:.2f} ground:{cellsum(b['cells'])} {[rc(c) for c in b['cells'][:6]]}"
            counted[i]=b['cells']
        print(line)
    elif k=='jobover': print('JOBOVER',{x:e[x] for x in ('t','st','took','back','owes')})
    elif k=='fail': print('FAIL',e['t'],e['kind'])
print(f'TOTAL own carves: ground {totg}, stair {tots}; endsAtStair calls with inBox ground/null: {ng}')
# fate of counted cells
allc={}
for i,cs in counted.items():
    for c in cs: allc.setdefault(c,i)
print('counted cells (distinct) over all dry runs:',cellsum(list(allc)))
def fate(c,i0):
    for i in rem.get(c,[]):
        if i>=i0: e=L[i]; return (e['id'],e['st'],e['t'])
    return None
from collections import Counter
f=Counter()
for c,i in allc.items():
    r=fate(c,i)
    f[(r[0],r[1]) if r else 'never removed']+=1
print('fate:',dict(f))
# per last dry run before each distinct answer
if counted:
    for i in [min(counted),max(counted)]:
        print(' dry run at',L[i]['t'],':',{ (str(fate(c,i)) if fate(c,i) else 'never') for c in counted[i]}, [rc(c) for c in counted[i]][:12])
# who removed counted cells
ev=Counter()
for c,i in allc.items():
    for j in rem.get(c,[]):
        if j>=i: ev[j]+=1;break
for j in sorted(ev): 
    e=L[j]; gv=[x for x in L[:j] if x['k']=='give' and x['id']==e['id']]
    print(f"  taken by: t={e['t']} lem {e['id']} {e['st']} @{e['x']},{e['y']} box i{e['box'][0]}..{e['box'][1]} j{e['box'][2]}..{e['box'][3]} ground {e['g']} stair {e['s']} counted-cells {ev[j]}; its job: {[(x['t'],x['job'],x['x'],x['y']) for x in gv[-1:]]}")
if first:
    print('FIRST stair-only carve t=',first['t'],'others cutting:',first['others']); print(first['pic'])
