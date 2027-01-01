import re,glob,collections
L='/home/claude/work/out/rulesN1/logs/'
tot=collections.Counter(); failed=0
for f in sorted(glob.glob(L+'fuzz_*_after.log')):
    t=open(f).read(); n=f[len(L)+5:-10]
    m=re.search(r'failed games (\d+)',t)
    if not m: print(n,'NO RESULT',open(f[:-3]+'err').read()[:300]); continue
    failed+=int(m[1])
    kinds=re.findall(r'FAIL (.*?) in (\d+) games; shortest: seed (\d+)',t)
    print(n,m[1],[(k,int(c),s) for k,c,s in kinds])
    for k,c,s in kinds: tot[k]+=int(c)
print('failed games',failed,dict(tot))
