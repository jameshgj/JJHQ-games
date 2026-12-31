exec(open('/home/claude/work/out/levels6/C/smooth.py').read())
bp=fix('two-ways-down',eight([(136,424,340,450),(312,366,340,424)]))
if bp: json.dump(bp,open(C+'/bp8s.json','w'),indent=1); print('shapes',len(bp['shapes']))
