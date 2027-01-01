#!/usr/bin/env bash
# page.sh <out folder> <t1,t2,...> [wide 0|1]: pack a scratch copy of the game with this level in Level 9's place, take stills
set -e; O=$1; mkdir -p $O; G=/home/claude/work/out/levels11/17/scratch_game; rm -rf $G; mkdir -p $(dirname $G); cp -r /home/claude/work/critter $G
L=/home/claude/work/critter/levels/under-the-pond; T=$G/levels/long-way-round; python3 - $L $T <<'PY'
import json,shutil,sys,os
L,T=sys.argv[1:]; old=json.load(open(T+'/level.json')); new=json.load(open(L+'/level.json'))
for f in os.listdir(L): shutil.copy(L+'/'+f,T+'/'+f)
if 'doorPicture' not in new:                       # the flat picture has no door of its own: lend it Level 9's
    dx,dy=new['door']['x']-old['door']['x'],new['door']['y']-old['door']['y']
    for k in ('wayIn','doorPicture','doorway'): new[k]=old[k]
    for k,d in (('x',dx),('y',dy)): new['wayIn'][k]+=d; new['doorPicture'][k]+=d
    for k in ('x0','x1','cx'): new['doorway'][k]+=dx
    for k in ('sill','arch'): new['doorway'][k]+=dy
    json.dump(new,open(T+'/level.json','w'))
PY
cd /home/claude/work && node out/levels11/17/scratch_game/tools/pack.mjs $O/pack > $O/pack.log 2>&1 || { tail -5 $O/pack.log; exit 1; }
node /home/claude/studio/burrow/levels11-tools/17/pageshots.mjs $O/pack $O ${3:-0} $2
