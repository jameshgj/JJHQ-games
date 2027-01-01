import json, collections
for n in ('two-ways-down','long-way-round'):
    A,B=(json.load(open('logs/sw_%s_%s.json'%(t,n))) for t in ('before','after'))
    print('==',n)
    for t,R in (('before',A),('after',B)):
        c=collections.Counter(r['cls'] for r in R); print(t,'tries',len(R),dict(c))
        bad=[r for r in R if r['cls'] not in ('all','pass','refused')]
        sp=collections.Counter(r.get('spare') for r in bad)
        nos=[r for r in bad if not str(r.get('spare','')).startswith('spare') or r.get('spare')=='spare 0']
        print('   lost/stuck/other',len(bad),'spare column',dict(sp),'| without a way back',len(nos))
    key=lambda r:(r['tap'],r['mode'],r['dir'],r['x'])
    a={key(r):r for r in A}; b={key(r):r for r in B}
    print('tries only before',len(set(a)-set(b)),'only after',len(set(b)-set(a)))
    ch=collections.Counter(); new=[]
    for k in set(a)&set(b):
        if a[k]['cls']!=b[k]['cls']:
            ch[(a[k]['cls'],b[k]['cls'])]+=1
            if b[k]['cls'] not in ('all','pass','refused'): new.append((k,a[k]['cls'],b[k]['cls'],b[k].get('spare'),b[k]['y'],a[k]['y']))
    print('class changes on the same tap and place',dict(ch))
    print('newly lost/stuck at the same place:',len(new))
    for x in sorted(new)[:40]: print('   ',x)
    # new keys that are lost or stuck
    nk=[b[k] for k in set(b)-set(a) if b[k]['cls'] not in ('all','pass','refused')]
    print('lost/stuck at places not tried before:',len(nk),[(r['tap'],r['mode'],r['dir'],r['x'],r['y'],r['cls'],r.get('spare')) for r in nk][:12])
