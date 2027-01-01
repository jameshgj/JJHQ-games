# The twenty sweeps, studio's rules against the joined ones, row by row; written for this check (not N1's compare.py)
import json,glob,os,collections
L='/home/claude/work/out/rulesN1b/logs/'; C=collections.Counter; tot=C(); bad=('lost','stuck','timed out'); words=C(); other=[]; gone=[]; new=[]; worse=[]; byl={}
for f in sorted(glob.glob(L+'sweep_*_joined.json')):
    n=os.path.basename(f)[6:-12]; fa=f.replace('_joined','_a')
    if not os.path.exists(fa): continue
    K=lambda r:(r['tap'],r['job'],r['mode'],r['dir'],r['x'],r['y']); A,J=json.load(open(fa)),json.load(open(f)); 
    def G(R):                       # a place may be tried more than once (another moment, another answer): told apart by their order
        g={}; c=C()
        for r in R: k=K(r); g[(*k,c[k])]=r; c[k]+=1
        return g
    a,j=G(A),G(J); assert len(a)==len(A) and len(j)==len(J),n
    tot['studio']+=len(A); tot['joined']+=len(J); ch=0
    for k in sorted(set(a)|set(j),key=str):
        x,y=a.get(k),j.get(k)
        if x is None: new.append((n,k,y['cls'],y.get('reason'))); ch+=1; continue
        if y is None: gone.append((n,k,x['cls'],x.get('reason'))); ch+=1; continue
        dx={q:v for q,v in x.items() if y.get(q)!=v}; dy={q:v for q,v in y.items() if x.get(q)!=v}
        if not dx and not dy: continue
        ch+=1
        if x['cls']=='refused'==y['cls'] and set(dx)|set(dy)<={'reason'}: words[(n,x['job'],x['reason'],y['reason'])]+=1
        else: other.append((n,k,dx,dy))
        if y['cls'] in bad and x['cls'] not in bad: worse.append((n,k))
    byl[n]=f"{len(A)} -> {len(J)} rows, {ch} changed"; cl=C(r['cls'] for r in J); byl[n]+='  '+str(dict(cl))
for n in byl: print(n+': '+byl[n])
print('rows',dict(tot),'levels',len(byl)); print('only the words of a refusal:',sum(words.values()))
for k,v in words.items(): print('  ',v,k)
print('rows gone:',gone); print('rows new:',new); print('anything else:',len(other),other[:6]); print('newly lost, stuck or timed out:',len(worse),worse[:5])
