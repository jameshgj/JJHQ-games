# usage: count_checks.py GAME_DIR OUT.tsv : runs GAME_DIR/tests/rules_fair.mjs with every check logged as section<TAB>line<TAB>ok<TAB>text
import sys,re,subprocess,os,shutil
game,out=sys.argv[1],sys.argv[2]
p=os.path.join(game,'tests','rules_fair.mjs'); t=os.path.join(game,'tests','_counted.mjs')
s=open(p).read()
old="const check = (ok, text) => { if (ok) passed++;"
assert old in s
s=s.replace(old,"const LOG = []; const check = (ok, text) => { LOG.push([new Error().stack.split('\\n')[2].match(/:(\\d+):\\d+\\)?$/)[1], ok ? 1 : 0, text]); if (ok) passed++;")
s=s.replace("process.exit(failed ? 1 : 0);","fs.writeFileSync(%r, LOG.map((r) => r.join('\\t')).join('\\n')); process.exit(0);"%os.path.abspath(out))
open(t,'w').write(s)
try: subprocess.run(['node',t],stdout=subprocess.DEVNULL,check=True)
finally: os.remove(t)
# section names: the last "rules 8, X" header above the line of the call; helpers take the caller's line
