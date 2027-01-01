import collections,re
rd=lambda f:[l.rstrip('\n').split('\t',1) for l in open(f)]
new,old,bef=rd('all_new.tsv'),rd('all_old.tsv'),rd('all_before.tsv')
assert len(new)==len(old)
norm=lambda t:re.sub(r'\(.*?\)|, (got|was) .*$|\[.*$|: (tunnel|Tunnel).*$','',t).strip()
have=collections.Counter(norm(t) for _,t in bef)
added=[]
for k,(r,t) in enumerate(new):
    n=norm(t)
    if have[n]>0: have[n]-=1
    else: added.append(k)
removed=sum(have.values())
print('now',len(new),'before',len(bef),'added-or-changed',len(added),'removed',removed)
f=[k for k in added if old[k][0]=='FAIL']; p=[k for k in added if old[k][0]=='PASS']
print('fail on 2nd',len(f),'pass on both',len(p))
print('unchanged checks failing on 2nd', sum(1 for k,(r,t) in enumerate(old) if k not in set(added) and r=='FAIL'))
g=collections.Counter(re.sub(r'-?\d+(\.\d+)?','N',norm(new[k][1])) for k in p)
for x,c in sorted(g.items(),key=lambda a:-a[1]): print(c,x)
print('removed:',[ (k,c) for k,c in have.items() if c][:30])
