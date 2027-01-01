# usage (in build4): python3 count_sections.py  (reads now.tsv, snap3.tsv, prev.tsv)
import collections,re
rows=lambda f:[r.split('\t',2) for r in open(f).read().split('\n')]
n,o,p=rows('now.tsv'),rows('snap3.tsv'),rows('prev.tsv')
assert len(n)==len(o)
def sec(t):
    if 'lengthened by' in t or 'builder adds' in t: return 'Q'
    if re.search(r'R8 a wall \d+ thick(,| before a dug)',t) and ('pit' in t or 'dug shaft' in t): return 'U-thin-shaft' if 'dug' in t else 'U-thin-pit'
    if 'no floor from its column' in t: return 'U-sliver'
    if 'gone before it gets there' in t: return 'V'
    if 'R8 two at gap' in t: return 'W'
    return 'other'
c=collections.defaultdict(lambda:collections.Counter())
for a,b in zip(n,o):
    s=sec(a[2]); x=c[s]; x['total']+=1
    k=('pass' if a[1]=='1' else 'FAIL')+' now / '+('pass' if b[1]=='1' else 'FAIL')+' snap3'; x[k]+=1
for s,x in c.items(): print(s,dict(x))
cp=collections.Counter(sec(r[2]) for r in p); print('before file:',len(p),dict(cp))
o_other=[a[2] for a in n if sec(a[2])=='other']; p_other=[a[2] for a in p if sec(a[2])=='other']
print('other: now',len(o_other),'before',len(p_other))
both=collections.Counter()
for a,b in zip(n,o):
    if a[1]=='1' and b[1]=='1' and sec(a[2])!='other':
        t=re.sub(r' \(.*$','',a[2]); t=re.sub(r'heading -?1','',t)
        both[(sec(a[2]), 'kind:'+re.sub(r'\d+(\.\d+)?','N',t.split(': ')[-1])[:70])]+=1
for k,v in sorted(both.items()): print(v,k)
