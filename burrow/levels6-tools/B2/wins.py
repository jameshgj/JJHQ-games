import json,sys
r=json.load(open('run/tests/reports/%s.json'%sys.argv[1]))
w=r['search']['wins']
ng=[x for x in w if 'guard' not in [a['job'] for a in x['actions']]]
print('wins kept',len(w),'; with no guard',len(ng),'; with no guard and ten home',len([x for x in ng if x['home']==10]))
for x in ng: print('  ',x['home'],x['jobs'],[(a['job'],a['id'],a['t']) for a in x['actions']])
