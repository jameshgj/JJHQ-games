# Judges the four-corner scans. baseA = neither line, a = studio (A, B), bA = line (b) without B, joined = both.
import json,sys,collections
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
C=collections.Counter; E=lambda r,v:(r['r'][v]['h'],r['r'][v]['ok'],r['r'][v]['code'],r['r'][v]['snow'],r['r'][v]['ice'],r['r'][v]['stairGone'],r['r'][v]['laid'],r['r'][v]['lost'])
pat=C(); inter=collections.defaultdict(list); viol=collections.defaultdict(list)
def res(x):
    if not x['ok']: return 'refused '+str(x['code'])
    return 'taken'+(', given back' if x['back'] else '')+(', still at it' if x['busy'] else '')+(' ICE' if x['ice'] else '')
for r in rows:
    j=r['job']; q=r['r']; o,a,b,m,n=(E(r,v) for v in('baseA','a','bA','joined','none')); J=q['joined']
    eB0,eB1,eb0,eb1=o!=a,b!=m,o!=b,a!=m
    kind='no line matters' if not(eB0 or eB1 or eb0 or eb1) else 'only B matters' if eB0 and eB1 and not eb0 and not eb1 else 'only line (b) matters' if eb0 and eb1 and not eB0 and not eB1 else 'both or neither alone'
    pat[(j,kind)]+=1
    if kind=='both or neither alone' or (kind=='no line matters' and m!=o): inter[(j,'on' if r['on'] else 'off',res(q['baseA']),res(q['a']),res(q['bA']),res(J))].append(r)
    if J['ice']: viol['ice or stone cut'].append(r)
    if not J['ok'] and m[0]!=n[0]: viol['a refused tap changed the game'].append(r)
    if J['ok'] and j!='build' and not J['busy']:
        if J['back'] and (J['snow'] or J['ice']): viol['given back though it took ground'].append(r)
        if not J['back'] and not J['snow'] and not J['ice']: viol['spent for nothing'].append(r)
    if J['ok'] and j=='build' and not J['busy'] and bool(J['back'])==bool(J['laid']): viol['build: back and laid, or spent and none laid'].append(r)
    if j=='tunnel' and r['on']:
        if J['ok'] and not J['back'] and not J['busy'] and J['snow']<90: viol['tunnel on a stair: under 90 cells taken'].append(r)
        if J['ok'] and J['stairGone']: viol['tunnel on a stair: stair pieces gone'].append(r)
        if J['ok'] and J['back']: viol['tunnel on a stair: taken and given back'].append(r)
        if not J['ok'] and J['code'] not in('hard','edge','noWall'): viol['tunnel on a stair refused, other words: '+str(J['code'])].append(r)
        if J['ok'] and J['lost']>q['none']['lost']: viol['tunnel on a stair: loses more than no tap'].append(r)
print(len(rows),'taps;',sum(r['on'] for r in rows),'on a stair; jobs',dict(C(r['job'] for r in rows)))
for k,v in sorted(pat.items()): print('  %-7s %-24s %d'%(*k,v))
print('-- both lines matter (or only together): base | studio | line b | joined')
for k,v in sorted(inter.items(),key=lambda t:-len(t[1])):
    same=sum(E(r,'joined')==E(r,'a') for r in v); sb=sum(E(r,'joined')==E(r,'bA') for r in v)
    print('  %4d %s (%s): %s | %s | %s | %s   joined=studio %d, joined=line b %d   e.g. %s t%s id%d x%s'%(len(v),k[0],k[1],*k[2:],same,sb,v[0]['tag'],v[0]['t'],v[0]['id'],v[0]['x']))
print('-- rules broken by the joined rules')
for k,v in viol.items():
    f=lambda r:{c:(r['r'][c]['ok'],r['r'][c]['code'],r['r'][c]['snow'],r['r'][c]['stairGone'],r['r'][c]['lost']) for c in('a','bA','joined','none')}
    print('  %s: %d  (the same under studio %d, under line b %d)'%(k,len(v),sum(E(r,'joined')==E(r,'a') for r in v),sum(E(r,'joined')==E(r,'bA') for r in v)))
    for r in v[:3]: print('      ',r['tag'],'t',r['t'],'id',r['id'],'x',r['x'],'y',r['y'],'dir',r['dir'],r['job'],f(r))
