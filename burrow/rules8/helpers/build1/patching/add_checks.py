p='/home/claude/work/critter/tests/rules_fair.mjs'
s=open(p).read()
a="console.log(passed + ' checks passed, ' + failed + ' failed');"
assert s.count(a)==1
block=open('/home/claude/studio/burrow/rules8/checks.js').read()
s=s.replace(a, block+a)
open(p,'w').write(s)
