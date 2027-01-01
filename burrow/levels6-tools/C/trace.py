# the ice polygon of cure 8.2: top follows the first cave's floor column by column (never above y 430), x 150..334
import numpy as np, json
m=np.fromfile('/home/claude/work/out/levels6/C/before/two-ways-down/mask.bin',np.uint8).reshape(1040,480)
tops=[]
for x in range(150,334):
    y=420
    while not m[y,x]&1: y+=1
    tops.append(max(y,430))
pts=[[150,448]]
start=150
for i,y in enumerate(tops):
    x=150+i
    if i==0 or y!=tops[i-1]:
        if i: pts.append([x,tops[i-1]])
        pts.append([x,y])
pts+=[[334,tops[-1]],[334,448]]
print(json.dumps({"mat":"ice","poly":pts,"crisp":True},separators=(',',':')))
