import re,collections,sys
B='/home/claude/work/out/rules8/build4/'
def load(f,src):
    lines=open(src).read().split('\n'); heads=[(0,'before rules 8')]
    for n,l in enumerate(lines,1):
        m=re.match(r'// -+ rules 8, ([^:]+):',l)
        if m: heads.append((n,m.group(1)))
        if l.startswith('// ------') and 'rules 8: helpers' in l: heads.append((n,'helpers'))
    rows=[]
    for r in open(f).read().split('\n'):
        ln,ok,text=r.split('\t',2); rows.append((int(ln),int(ok),text))
    return rows,heads
