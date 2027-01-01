# My runs of N1's proofs (my frozen trees) against the results N1 saved: the same text, or what differs
import os,re,glob
L='/home/claude/work/out/rulesN1b/logs/'; N='/home/claude/studio/burrow/rulesN1/reports/'
theirs={os.path.basename(f)[:-4]:f for d in('stairs','checker') for f in glob.glob(N+d+'/*.txt')}
alias={'stairjobs_home-before-dark':'st_l10','stairjobs_long-way-round':'st_l9','stairjobs_hold-the-line':'st_l7'}
norm=lambda t:[re.sub(r'\b\d+(\.\d+)? ?(s|ms|min)\b','',l).rstrip() for l in t.split('\n') if l.strip()]
same=[];diff=[];none=[]
for f in sorted(glob.glob(L+'*.log')):
    n=os.path.basename(f)[:-4]
    if re.match('fuzz|sweep|sim|page|chain',n): continue
    a=open(f).read(); t=theirs.get(alias.get(n,n)) 
    if not t: none.append(n); continue
    A,B=norm(a),norm(open(t).read())
    if A==B or ''.join(B) in ''.join(A) : same.append(n)
    else:
        sa,sb=set(A),set(B); diff.append(f'{n}: {len(A)} lines mine, {len(B)} theirs; only mine {len(sa-sb)}, only theirs {len(sb-sa)}; mine e.g. {next(iter(sa-sb),"")[:150]!r}; theirs e.g. {next(iter(sb-sa),"")[:150]!r}')
print('same text as N1 saved:',' '.join(same)); print('no saved twin:',' '.join(none)); print('\n'.join(diff))
for f in sorted(glob.glob(L+'sim_*_joined.log')):
    a=open(f).read().strip(); b=open(f.replace('_joined','_a')).read().strip(); print(os.path.basename(f)[4:-11],re.search(r'"home":(\d+)',a)[1],'home at',re.search(r'"time":([\d.]+)',a)[1],'(studio the same)' if a==b else 'STUDIO DIFFERS '+b)
t=0;g=0
for f in sorted(glob.glob(L+'fuzz_*.log')):
    s=open(f).read(); m=re.search(r'failed games (\d+)',s); k=re.search(r'(\d+) games',s)
    if m: t+=int(m[1]); g+=1000; print(os.path.basename(f)[5:-4],m[1],end='; ')
print('\nfuzz so far:',g,'games,',t,'failed')
