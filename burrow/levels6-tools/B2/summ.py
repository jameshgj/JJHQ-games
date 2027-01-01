import json,sys,collections
for tag in ('before','after'):
    r=json.load(open('%s_%s.json'%(sys.argv[1],tag)))
    d=collections.defaultdict(collections.Counter)
    for x in r: d[x['job']][x['cls']]+=1
    print(tag,{k:dict(v) for k,v in d.items()})
    if tag=='after':
        for x in r:
            if x['cls'] in('lost','stuck') and x['job']!='guard': pass
        bad=[x for x in r if x['cls'] in ('lost','stuck') and x['job']!='guard']
        g=collections.Counter((x['job'],x['cls'],x.get('spare')) for x in bad); print(dict(g))
