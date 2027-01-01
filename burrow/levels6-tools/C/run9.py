exec(open('/home/claude/work/out/levels6/C/smooth.py').read())
for boxes in ([(98,498,176,580),(264,336,292,368),(344,322,360,342)],):
    bp=fix('long-way-round',nine(boxes))
    if bp: json.dump(bp,open(C+'/bp9s.json','w'),indent=1); print('shapes',len(bp['shapes']))
