import re,sys
for out,test in [a.split(':') for a in sys.argv[1:]]:
    L=open(test).read().split('\n')
    heads=[(n+1,re.sub(r'^// -+ *','',l)) for n,l in enumerate(L) if re.match(r'^// -{4,} ',l)]
    g={}
    for l in open(out):
        m=re.match(r'^(FAIL: .*) @@(\d+)\n?$',l)
        if not m: continue
        h=([t for n,t in heads if n<=int(m[2])] or ['(top)'])[-1]
        g.setdefault(h,[]).append(m[1])
    print('=====',out,'total',sum(map(len,g.values())),open(out).read().rstrip().split('\n')[-1])
    for h,v in g.items():
        print('##',len(v),'|',h)
        pick=[v[0],v[len(v)//2],v[-1]]
        for x in dict.fromkeys(pick): print('    ',x)
