import json,sys,collections
for tag in ('before','after'):
    r=json.load(open('home-before-dark_%s.json'%tag))
    d=collections.defaultdict(collections.Counter)
    for x in r: d[x['tap']][x['cls']]+=1
    print(tag,len(r),{k:dict(v) for k,v in d.items()})
    g=collections.Counter((x['tap'],x['cls'],x.get('spare')) for x in r if x['cls'] not in ('all','pass','refused','not reached'))
    for k,v in sorted(g.items(),key=str): print('   ',k,v)
