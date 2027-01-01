import json
d=json.load(open('log_home-before-dark_1300720.json'));W=d['W'];L=d['LOG']
for e in L:
    if 16.85<e['t']<=17.05 and e.get('id') in (9,6):
        if e['k']=='ends': print(e['t'],e['id'],'ends y',e['y'],e['here'],[e['box'][1],e['box'][3]],e.get('found'), (e.get('bite') or {}).get('ans'))
        elif e['k']=='dug': print(e['t'],e['id'],'dug',e['box'],'g',e['g'],[(c%W,c//W) for c in e['gc']],'s',e['s'])
        else: print(e['t'],e['id'],e['k'],e.get('was'),e.get('st'),e.get('y'))
