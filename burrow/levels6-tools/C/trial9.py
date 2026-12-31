# Level 9 cures, built into try/nine/: 9.2 changes two rects; 9.1 and 9.3 add one crisp rect each
import json, shutil, subprocess, sys
C='/home/claude/work/out/levels6/C'; d=C+'/try/nine/long-way-round'
shutil.rmtree(d,ignore_errors=True); shutil.copytree(C+'/before/long-way-round',d)
s=open(d+'/blueprint.json').read(); bp=json.loads(s); S=bp['shapes']
ice=[x for x in S if x.get('rect')==[356,322,394,339]]; snow=[x for x in S if x.get('rect')==[356,339,394,360]]
assert len(ice)==1 and ice[0]['mat']=='ice' and len(snow)==1 and snow[0]['mat']=='snow'
ice[0]['rect']=[356,322,394,330]; snow[0]['rect']=[356,330,394,360]
S.append({"mat":"ice","rect":[270,352,276,366],"crisp":True})
S.append({"mat":"snow","rect":[96,510,170,576],"crisp":True})
open(d+'/blueprint.json','w').write(json.dumps(bp,indent=1))
subprocess.run(['python3','/home/claude/work/critter/tools/blueprint.py',d],check=True)
sys.stdout.flush()
for a,t in ((C+'/before/long-way-round/mask.bin','vs before'),('/home/claude/work/out/check4/cured/levels/long-way-round/mask.bin','vs cured')):
    print(t,flush=True); subprocess.run(['python3','-I',C+'/diffmask.py',a,d+'/mask.bin'],check=True)
