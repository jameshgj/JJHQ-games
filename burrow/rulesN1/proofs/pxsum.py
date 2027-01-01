# sums px.mjs output per level: taps that lose, ice cut
import sys,json,re,collections
t=collections.Counter()
for l in open(sys.argv[1]):
    m=re.match(r'\S+ (\S+) build \S+ (\{.*\})',l)
    if m:
        for k,v in json.loads(m[2]).items():
            if k.endswith('LOSES'): t[m[1],'taps losing']+=v
            if k=='ICE CUT': t[m[1],'ice cut']+=v
        t[m[1],'runs']+=1
for k in sorted(t): print(*k,t[k])
for n in {k[0] for k in t}: print(n,'total losing',t[n,'taps losing'],'ice cut',t[n,'ice cut'])
