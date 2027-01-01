import re,collections
R='results/'; o=[]
def p(*a): o.append(' '.join(map(str,a)))
p('# R8 measurements: four rule sets (morning / now / r8b / mine)\n')
p('Sets: cmp/<set>/critter/engine/rules.js. All outputs in cmp/results/. The lead\'s sweeps/fuzz were still running (sweeps_first.done absent), so one run at a time.\n')
p('## 1. Stair table (results/stairtable_<set>.txt)')
for s in ['morning','now','r8b','mine']: p('-',s+':',[l for l in open(R+f'stairtable_{s}.txt') if l.startswith('TOTAL')][0].strip())
p('Command: nice node /home/claude/studio/burrow/rules8/stairtable.mjs <cmp/set/critter/engine/rules.js, absolute>  (unchanged script; it reads up-and-over from /home/claude/work/critter, whose mask.bin equals cmp\'s and whose level.json differs (diff shows door/wayIn picture fields that no rules.js mentions))\n')
p('## 2. First finder\'s probe, of 201 tries (results/tunstair2_<set>.txt)')
for s in ['morning','now','r8b','mine']: p('-',open(R+f'tunstair2_{s}.txt').read().strip().split('\n')[-1])
p('Command: nice node /home/claude/studio/burrow/rules8/tunstair2_first_half.mjs <rules.js> <set>  (unchanged)\n')
p('## 3. Random Tunnel gives (results/B_<set>_<level>.txt), 700 tries, seed0 1000. Cells: morning rules / set under test')
levels=['level1','long-way-round','home-before-dark']
for l in levels:
    T={}
    for s in ['now','r8b','mine']:
        for line in open(R+f'B_{s}_{l}.txt'):
            m=re.match(r'│ (.+?)\s*│ (\d+)\s*│ (\d+)\s*│',line)
            if m: T.setdefault(m[1],{})[s]=f'{m[2]}/{m[3]}'
    p(f'\n| {l} | now | r8b | mine |\n|---|---|---|---|')
    for c,v in T.items(): p(f'| {c} | '+' | '.join(v.get(s,'-') for s in ['now','r8b','mine'])+' |')
p('\nThe morning column differs a little between sets because the game is PLAYED (builds and all) with the set under test. B.mjs makes no forced tunnel: "REFUSED though a wall is in reach" is its own walk-ahead test (oracle), on the morning rules.')
p('Examples (seed@time/lemming x,y dir; up to 5 a class; full list results/B_examples.txt and the B_ files):')
g=collections.OrderedDict()
for line in open(R+'B_examples.txt'):
    m=re.match(r'(\S+ \S+) \| (.+?) \| seed (\d+) t([\d.]+) lem (\d+) at (\S+) dir (\S+) \| code (\S+) ground (\d+)',line)
    g.setdefault(f'{m[1]}, {m[2]}',[]).append(f'{m[3]}@{m[4]}/{m[5]} {m[6]} {m[7]} '+(f'[{m[8].strip(chr(34))}]' if m[8]!='None' else f'[{m[9]} cells]'))
for k,v in g.items(): p(f'- {k}: '+'; '.join(v))
p('Changes to copies (probes/B.mjs unchanged; probes/lib.mjs): NEW = cmp/$SET rules, OLD = cmp/morning rules, levels = cmp/now/critter/levels.')
p('Command: cd cmp/probes && SET=<now|r8b|mine> nice node B.mjs <level> 700 1000\n')
p('## 4. Followers after a Tunnel on real levels (results/fol_<set>.txt), 30 places a level, 5 walkers each')
for s in ['now','r8b','mine']:
    for l in open(R+f'fol_{s}.txt'):
        m=re.match(r'== (\S+) places (\d+) with a laid piece (\d+) \| through (\d+ of \d+) .*\| where (\{.*?\}) \|',l)
        if m: p(f'- {s} {m[1]}: through {m[4]}; places with a laid piece {m[3]}; where {m[5]}')
p('No walker is counted as died or "went on below" (the script\'s outcomes for a fall into a gap) in any set.')
p('Changes: probes/third/{fol.mjs unchanged, rc/P.mjs unchanged, rc/lib.mjs: NEW = cmp/$SET, OLD and S2 = morning, FORCE = NEW (unused by fol), levels = cmp/now}.')
p('Command: cd cmp/probes/third && SET=<set> nice node fol.mjs 30\n')
p('## 5. Cross-runs (results/fair_*.txt; only FAIL lines are printed)')
p('| run | passed / failed |\n|---|---|')
for n,f in [('mine\'s file on now','fair_mine_on_now'),('mine\'s file on r8b','fair_mine_on_r8b'),('r8b\'s file on mine','fair_r8b_on_mine'),('now\'s file on mine','fair_now_on_mine'),('own: now','fair_own_now'),('own: r8b','fair_own_r8b'),('own: mine','fair_own_mine')]:
    p(f'| {n} | '+open(R+f+'.txt').read().strip().split('\n')[-1]+' |')
p('Command: cp cmp/<from>/critter/tests/rules_fair.mjs cmp/<on>/critter/tests/rules_fair_{r8,r8b,now}.mjs; cd cmp/<on>/critter && nice node tests/<copy> > ../../results/<name>.txt 2>&1')
p('Grouping: rerun with `node --import cmp/probes/tagfail.mjs` (test files unchanged; tags each FAIL with its line; *.tagged.txt, same totals), then python3 -I probes/group.py (results/fair_groups_*.txt, 3 titles per group there; below, 2 titles per group, the leading "FAIL: " dropped).')
cur=[]
def flush():
    if cur: p(' '.join(cur)); cur.clear()
for f in ['fair_groups_mine.txt','fair_groups_other.txt']:
    n=0
    for line in open(R+f):
        line=line.rstrip()
        if line.startswith('====='):
            flush()
            p('\n### '+line.split()[1].split('/')[1].replace('.tagged.txt','')+' (total '+line.split()[3]+')')
        elif line.startswith('##'):
            flush(); cur.append('- **'+line[3:].replace(' | ',' fail: ')+'**'); n=0
        elif n<2: cur.append('`'+line.strip()[6:]+'`'); n+=1
    flush()
p('\n## Not run')
p('- Nothing on the list was skipped; the B2.mjs fallback was not needed. No forced-tunnel comparison (B.mjs has none). fol.mjs run at its default 30 places only.')
open('REPORT.md','w').write('\n'.join(o)+'\n')
