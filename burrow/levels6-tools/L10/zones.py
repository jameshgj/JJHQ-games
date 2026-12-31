# summary of reg/e2_3_1.json-like rows (extra Dig/Tunnel/Build/Guard at every 3rd frame) by job and place
import json,sys,collections
o=json.load(open(sys.argv[1]))
def zone(r):
    x,y=r['x'],r['y']
    if y>600: return 'door floor'
    if y>500: return 'floor 574'
    if y>330: return 'floor 440'
    if x<241 and y>=299: return 'top, before the water'
    if x<320: return 'stair/block x<320'
    if x<=396: return 'top x 320..396'
    return 'top x>396'
for j in ('dig','tunnel','build','guard'):
    a=[r for r in o if r['j']==j]
    print(j,len(a),'| lost someone',sum(1 for r in a if r['lost']),'| level lost (home<8, not stuck)',sum(1 for r in a if r['home']<8 and not r['stuck']),'| stuck',sum(1 for r in a if r['stuck']),'| most lost',max([r['lost'] for r in a] or [0]))
    if j in('build','guard'):
        Z=collections.OrderedDict()
        for r in a: Z.setdefault(zone(r),[]).append(r)
        for z,a2 in Z.items():
            how=collections.Counter((d['how'], 'pool' if d['how']=='water' else 'shaft' if d['x']<60 and d['y']>540 else 'x%d,y%d'%(round(d['x'],-1),round(d['y'],-1))) for r in a2 for d in r['deaths'][:1])
            dirs=collections.Counter('R' if r['d']>0 else 'L' for r in a2 if r['lost'] or r['stuck'])
            print('   %-22s n %4d lost someone %4d  home<8 %4d  stuck %4d  drowned %4d  first death %s dir %s'%(z,len(a2),sum(1 for r in a2 if r['lost']),sum(1 for r in a2 if r['home']<8 and not r['stuck']),sum(1 for r in a2 if r['stuck']),sum(1 for r in a2 if any(d['how']=='water' for d in r['deaths'])),dict(how),dict(dirs)))
