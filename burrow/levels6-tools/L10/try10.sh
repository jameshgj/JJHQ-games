# try10.sh <name> <build x> [gen params]   builds try/<name>/home-before-dark and runs ae.mjs on it
set -e
cd /home/claude/work/out/levels6/L10
n=$1; xb=$2; shift 2
d=try/$n/home-before-dark
mkdir -p $d
python3 gen10.py $d "$@"
python3 /home/claude/work/critter/tools/blueprint.py $d >/dev/null
eval $(python3 -c "
import json;b=json.load(open('$d/blueprint.json'));s=b['spawn']['x']
import sys
P=dict(a.split('=') for a in '$*'.split())
print('S=%d L=%d'%(s,int(P.get('L',56))))")
python3 mkdemo10.py $d $xb $S
node ae.mjs $PWD/$d $L
