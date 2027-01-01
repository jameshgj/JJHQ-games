import json
d=json.load(open('log_home-before-dark_1300369.json'));W=d['W'];L=d['LOG']
for i in (451,452,453,454,455,460):
    for e in L:
        if e['k']=='dug' and 313*W+i in e['gc']: print('cell (%d,313) removed by lemming'%i,e['id'],e['st'],e['t'],'box',e['box'])
for e in L:
    if e['k']=='give' and e['id']==7: print('give7',e['t'],e['job'],e['x'],e['y'],e['st'],e['aim'])
for e in L:
    if e['k']=='dug' and e['id']==7 and 50.95<e['t']<51.1: print(e['t'],e['st'],e['y'],e['box'])
    if e['k']=='change' and e['id']==7 and 50<e['t']<53: print(e['t'],'7',e['was'],e['st'],e['y'])
