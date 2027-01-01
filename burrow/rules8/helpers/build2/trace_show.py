import json
for S,I,t1 in [('1700319',9,35.2),('1300720',9,17.5)]:
    L={d:[json.loads(l) for l in open('trace/%s_%s.jsonl'%(d,S)) if l.startswith('{"t"')] for d in ['old','new']}
    W=L['old'][0]['w']
    lost={c for e in L['old'] if e['id']==I and e['t']<=t1 and e['t']>=(34 if S=='1700319' else 16.5) for c,k in e['cells'] if k==2}
    xs=[c%W for c in lost]; ys=[c//W for c in lost]
    print('== game %s: lemming %d, old rules destroyed %d stair cells (x %d..%d, y %d..%d)'%(S,I,len(lost),min(xs),max(xs),min(ys),max(ys)))
    for d in ['old','new']:
        print(' -- %s rules: carves by lemming %d in the window, and every carve that took any of those cells (t, lemming, job, ground, stair, of-those)'%(d,I))
        taken=set(); rows=[]
        for e in L[d]:
            g=sum(k==1 for c,k in e['cells']); s=sum(k==2 for c,k in e['cells']); hit=sum(k==2 and c in lost for c,k in e['cells'])
            if (e['id']==I and 16<e['t']<t1) or hit:
                rows.append('    %.3f L%s %s ground %d stair %d of-those %d'%(e['t'],e['id'],e['job'],g,s,hit))
            taken|={c for c,k in e['cells'] if k==2 and c in lost}
        print('\n'.join(rows[:14]))
        if len(rows)>14: print('    ... %d more'%(len(rows)-14))
        print('    of the %d cells, ever removed in this game: %d; standing at the end: %d'%(len(lost),len(taken),len(lost)-len(taken)))

for S,I,t0,t1 in [('1700319',9,33.9,35.2),('1300720',9,16.5,17.5)]:
    print('== game',S)
    L={d:[json.loads(l) for l in open('trace/%s_%s.jsonl'%(d,S)) if l.startswith('{')] for d in ['old','new']}
    W=480
    events=[e for e in L['old'] if 'cells' in e]; W=events[0]['w']
    lost={c for e in events if e['id']==I and t0<=e['t']<=t1 for c,k in e['cells'] if k==2}
    total=sum(k==2 for e in events if e['id']==I and t0<=e['t']<=t1 for c,k in e['cells'])
    print('   removals counted %d, distinct cells %d'%(total,len(lost)))
    for d in ['old','new']:
        says=[(e['say'],e['text']) for e in L[d] if 'say' in e and t0<=e['say']<=t1]
        end=[e for e in L[d] if 'end' in e][0]
        print('  ',d,'lines in the window:',says)
        print('  ',d,'of those cells, stair at the end (t=%s): %d of %d'%(end['end'],len(lost&set(end['stair'])),len(lost)))
