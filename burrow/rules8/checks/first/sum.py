import re,json,sys
for l in sys.argv[1:]:
  t=open(f'B_{l}.txt').read()
  for sec in re.split(r'\n## ',t)[1:]:
    h=sec.split('\n')[0]
    if 'unclear' in h and 'bored' not in h or 'SILL' in h: continue
    print('==',l,h)
    for x in sec.split('\n')[1:]:
      if '|' not in x: continue
      p=x.split(' | ');d=json.loads(p[2]);o=d['o']
      print(p[1][5:],'O:',o['why'],round(o['x'],1),round(o['y']),o['want'],'gap',o.get('gap'),'st',o['stair'],'T',o['T'],'f',o.get('face'),'| R:',d['code'],'g',d['g'],'b',d.get('bored'),'end',round(d.get('x') or 0,1),d.get('y'),d.get('end'),d['stop'],'busy',d['busy'],'sill',(d['sill'] or {}).get('cols'))
