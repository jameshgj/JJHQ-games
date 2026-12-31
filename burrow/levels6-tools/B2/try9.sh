# try9.sh <name> <build x> [gen params]
set -e
cd /home/claude/work/out/levels6/B2
n=$1; xb=$2; shift 2
mkdir -p try/$n/long-way-round
d=try/$n/long-way-round
python3 gen9.py $d "$@"
python3 /home/claude/work/critter/tools/blueprint.py $d >/dev/null
eval $(python3 -c "
import json;b=json.load(open('$d/blueprint.json'));s=b['spawn']['x']
r=[x for x in b['shapes'] if x['mat']=='water'][0]['rect']
L=[x for x in b['shapes'] if x.get('rect',[0])[0]==14][0]['rect'][2]+2
wx=[x for x in b['shapes'] if x['mat']=='snow' and x.get('rect',[0,0])[1]==339][0]['rect'][0]
print('L=%d S=%d W=%d ww=%d wx=%d'%(L,s,r[0],r[2]-r[0],wx))")
python3 mkdemo9.py $d $xb $L $S $W $ww $wx
node ae.mjs $PWD/$d $L
