# usage: python3 -I trial.py <name> <tag> '<json list of shapes to append>' : builds into try/<tag>/<name>
import sys, json, shutil, subprocess, os
C='/home/claude/work/out/levels6/C'
name,tag,shapes=sys.argv[1],sys.argv[2],json.loads(sys.argv[3])
d=C+'/try/'+tag+'/'+name
shutil.rmtree(d,ignore_errors=True); shutil.copytree(C+'/before/'+name,d)
bp=json.load(open(d+'/blueprint.json'))
bp['shapes']+=shapes
open(d+'/blueprint.json','w').write(json.dumps(bp,indent=1))
subprocess.run(['python3','/home/claude/work/critter/tools/blueprint.py',d],check=True,stdout=subprocess.DEVNULL)
print(tag,'vs before:'); sys.stdout.flush()
subprocess.run(['python3','-I',C+'/diffmask.py',C+'/before/'+name+'/mask.bin',d+'/mask.bin'],check=True)
cured='/home/claude/work/out/check4/cured/levels/'+name+'/mask.bin'
print(tag,'vs cured:'); sys.stdout.flush()
subprocess.run(['python3','-I',C+'/diffmask.py',cured,d+'/mask.bin'],check=True)
