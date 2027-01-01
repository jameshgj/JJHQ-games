import json,sys,collections
L='/home/claude/work/out/rulesN1/logs/'
ORDER=['all','pass','stuck','lost','timed out','demo could not go on','refused','not reached']
def lab(r): 
    if r is None: return 'no row'
    s=r['cls']
    if s=='refused': s+=' "%s"'%r.get('reason')
    elif s not in('all','not reached'): s+=' %d home'%r['home']
    if r.get('spare'): s+=' [%s]'%r['spare']
    return s
for lv in sys.argv[1:]:
    b=json.load(open(L+f'sweep_{lv}_before.json')); a=json.load(open(L+f'sweep_{lv}_after.json'))
    cb=collections.Counter(r['cls'] for r in b); ca=collections.Counter(r['cls'] for r in a)
    print(f'\n### {lv}: rows {len(b)} before, {len(a)} after\n\n| outcome | before | after |\n|---|---|---|')
    for c in ORDER:
        if cb[c] or ca[c]: print(f'| {c} | {cb[c]} | {ca[c]} |')
    key=lambda r:(r['tap'],r['mode'],r['dir'],r['x'],r['y'])
    B={key(r):r for r in b}; A={key(r):r for r in a}
    g=collections.defaultdict(list)
    for k in sorted(set(B)|set(A)):
        x,y=B.get(k),A.get(k)
        short=lambda r: lab(r).split(' [')[0]
        if x and y and short(x)==short(y) and (x.get('spare') or '')==(y.get('spare') or ''): continue
        g[(k[0],lab(x),lab(y))].append(k)
    n=sum(map(len,g.values())); print(f'\nChanged rows: {n}')
    # fold to outcome kinds
    fold=collections.defaultdict(list)
    import re
    for (tap,x,y),ks in g.items():
        f=lambda s: re.sub(r' \d+ home','',re.sub(r' \[.*\]','',s))
        fold[(tap,f(x),f(y))]+=ks
    for (tap,x,y),ks in sorted(fold.items()):
        print(f'- {tap}: {x} -> {y}: {len(ks)} rows, x {min(k[3] for k in ks)}-{max(k[3] for k in ks)}, y {min(k[4] for k in ks)}-{max(k[4] for k in ks)}')
    worse=[k for k in A if A[k]['cls'] in('lost','stuck','timed out') and (k not in B or B[k]['cls'] not in('lost','stuck','timed out'))]
    print(f'New lost/stuck/timed-out rows (not lost, stuck or timed out before): {len(worse)}')
    for k in worse[:12]: print('  -',k,lab(B.get(k)),'->',lab(A[k]))
