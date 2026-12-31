import re
w=[]
for l in open('rec.txt'):
    m=re.match(r'\s+(\d+): release-first (\d+)/(\d+), build-first (\d+)/(\d+)',l)
    if m: w.append(tuple(map(int,m.groups())))
print('positions',len(w),'x',w[0][0],'..',w[-1][0])
for i,n in ((1,'release first, second guard within 70 of lip'),(2,'release first, second guard within 12 of lip'),(3,'build first, within 70'),(4,'build first, within 12')):
    v=[r[i] for r in w]; bad=[r[0] for r in w if r[i]<8]; print(n,': min',min(v),'max',max(v),'; x under 8:',bad)
print('best of the four at each x: min',min(max(r[1:]) for r in w))
