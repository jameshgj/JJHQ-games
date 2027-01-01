# build the final blueprints (bp8s.json, bp9s.json) in try/final/ with the real tool and compare the masks
import json, shutil, subprocess, sys
C='/home/claude/work/out/levels6/C'
for name,f in (('two-ways-down','bp8s.json'),('long-way-round','bp9s.json')):
    d=C+'/try/final/'+name
    shutil.rmtree(d,ignore_errors=True); shutil.copytree(C+'/before/'+name,d)
    n0=len(json.load(open(d+'/blueprint.json'))['shapes']); bp=json.load(open(C+'/'+f))
    open(d+'/blueprint.json','w').write(json.dumps(bp,indent=1))
    subprocess.run(['python3','/home/claude/work/critter/tools/blueprint.py',d],check=True)
    print(name,'shapes',n0,'->',len(bp['shapes']),flush=True)
    for a,t in ((C+'/before/%s/mask.bin'%name,'vs before'),('/home/claude/work/out/check4/cured/levels/%s/mask.bin'%name,'vs cured')):
        print(t,flush=True); subprocess.run(['python3','-I',C+'/diffmask.py',a,d+'/mask.bin'],check=True)
    print('level.json same', open(d+'/level.json').read()==open(C+'/before/%s/level.json'%name).read(), 'blueprint bytes', len(open(d+'/blueprint.json').read()))
