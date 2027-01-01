import json
d=json.load(open('log_long-way-round_1300815.json'));W=d['W'];L=d['LOG']
from collections import Counter
C=Counter()
for e in L:
    if e['k']=='dug' and 104.2<=e['t']<=107.55:
        for c in e['gc']:
            if 339<=c//W<=359 and 361<=c%W<=393: C[e['id']]+=1
print('ground in i361..393 j339..359 taken 104.2..107.55, by lemming:',dict(C))
