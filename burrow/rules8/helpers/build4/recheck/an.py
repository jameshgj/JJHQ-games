import json,collections
for n in ['level1','long-way-round','home-before-dark']:
    R=json.load(open('rows_%s.json'%n))
    print('=====',n,len(R))
    S=[r for r in R if r['second']['c'] in('SLIVER','PARTIAL')]
    print('second slivers+partials',len(S))
    for r in S: print('  seed',r['seed'],'t',r['t'],'lem',r['lem'],'x,y',r['o']['x'],r['o']['y'],'face',r['o'].get('face'),'gap',r['o'].get('gap'),'floor9',r['floor'],'| second',r['second']['c'],r['second']['g'],'| mine',r['mine']['c'],r['mine']['code'],r['mine']['g'],'| old',r['old']['c'])
    D=[r for r in R if r['second']['c'] not in('SLIVER','PARTIAL') and (r['second']['c']!=r['mine']['c'] or r['second']['ok']!=r['mine']['ok'])]
    print('other differences from second',len(D))
    for r in D: print('  seed',r['seed'],'t',r['t'],'lem',r['lem'],r['at'],'o',r['o'],'floor9',r['floor'],'| second',r['second']['c'],r['second']['g'],r['second']['sill'],r['second']['stop'],'| mine',r['mine']['c'],r['mine']['code'],r['mine']['g'],'| old',r['old']['c'])
    F=[r for r in R if r['mine']['c']=='REFUSED though a wall is in reach']
    g=collections.Counter((r['mine']['code'],r['o'].get('face'),r['floor'],r['second']['c'],r['old']['c']) for r in F)
    print('mine refused-in-reach',len(F),' (code, face, floor9, second, old): count')
    for k,v in sorted(g.items(),key=str): print('  ',v,k)
