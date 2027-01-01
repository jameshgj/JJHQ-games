import json
d=json.load(open('log_level1_1300467.json'));W=d['W'];L=d['LOG']
c=416*W+265
for e in L:
    if e['k']=='give' and e['id']==5: print('give5',e['t'],e['job'],e['x'],e['y'],e['st'],e['aim'])
    if e['k']=='dug' and e['id']==5 and 30.85<e['t']<=31.55: print(e['t'],'lem5',e['st'],e['x'],e['y'],'box',e['box'],'g',e['g'],'s',e['s'])
for e in L:
    if e['k']=='dug' and c in e['gc']+e['sc']: print('cell(265,416) removed by',e['id'],e['st'],e['t'])
