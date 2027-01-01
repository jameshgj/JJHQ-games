import json,sys
lv,seed,lid,a,b=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
d=json.load(open(f'log_{lv}_{seed}.json'));W=d['W'];L=d['LOG']
rem={}
for i,e in enumerate(L):
    if e['k']=='dug':
        for c in e['gc']+e['sc']: rem.setdefault(c,(e['id'],e['t'],i))
last=None
for i,e in enumerate(L):
    if e.get('id')!=lid or not a<=e['t']<=b: continue
    if e['k']=='ends' and e.get('found')=='cut': last=e['bite']
    if e['k']=='dug' and e['s'] and not e['g'] and last:
        f={}
        for c in last['cells']:
            r=rem.get(c); k='never' if not r else str(r[0]); f.setdefault(k,[0,r and r[1]]); f[k][0]+=1
        print(e['t'],'stair',e['s'],'dry t=%.2f'%last['t'],'counted',len(last['cells']),'fate{taker:[n,first time]}',f)
