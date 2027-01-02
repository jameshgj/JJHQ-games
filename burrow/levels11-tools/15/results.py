#!/usr/bin/env python3
# official/RESULTS.md, written from the output files of final.sh and again.sh (no number typed by hand)
import json, re, collections, os
O = os.path.dirname(os.path.abspath(__file__)) + '/official/'
rd = lambda n: open(O + n).read()
out = ['# Level 15, "The Waiting Pit": the proofs on the ground as handed back', '',
       'Made by `final.sh` and `again.sh` (the second after the demo\'s taps were moved earlier; the ground did not change). Files proved:', '', '```', rd('proved_files.txt').replace('/home/claude/work/critter/', '').strip(), '```', '',
       '## The sweep (`node tests/sweep.mjs --level waiting-pit --all --spare`)', '', '| job | rows | all ten | pass | refused | not reached | stuck | lost |', '|---|---|---|---|---|---|---|---|']
r = json.load(open(O + 'sweep.json')); t = collections.OrderedDict()
for x in r: t.setdefault(x['tap'], collections.Counter())[x['cls']] += 1
for k, v in t.items(): out.append('| %s | %d | %s |' % (k, sum(v.values()), ' | '.join(str(v.get(c, 0)) for c in ('all', 'pass', 'refused', 'not reached', 'stuck', 'lost'))))
other = {c for v in t.values() for c in v} - {'all', 'pass', 'refused', 'not reached', 'stuck', 'lost'}
if other: out.append('Other outcomes: ' + ', '.join(other))
def place(x):
    X, Y = x['x'], x['y']
    return 'hill, stone by the lip' if Y < 332 and X < 96 else 'hill, snow patch' if Y < 332 and X < 136 else 'hill, right of the snow to the burrow' if Y < 332 and X < 198 else 'hill, burrow and the chute\'s top' if Y < 340 and X < 234 else 'first chute' if X < 318 and Y < 401 else \
        'shore' if X < 378 and 398 < Y < 402 else 'on the first stair' if Y < 402 else 'down below'
g = collections.OrderedDict()
for x in r:
    if x['cls'] in ('stuck', 'lost', 'timed out', 'demo could not go on'): g.setdefault((x['tap'], place(x), 'right' if x['dir'] > 0 else 'left', x['mode'], x['cls'], x['home'], x['lost'], x.get('spare', '')), []).append(x['x'])
out += ['', 'Every row that is stuck or lost:', '', '| job | where | facing | mode | rows | x | outcome | home | dead | spare |', '|---|---|---|---|---|---|---|---|---|---|']
for k, v in sorted(g.items(), key=lambda e: (e[0][0], e[0][1], e[0][2], e[0][3])): out.append('| %s | %s | %s | %s | %d | %d to %d | %s | %d | %d | %s |' % (k[0], k[1], k[2], k[3], len(v), min(v), max(v), k[4], k[5], k[6], k[7]))
out += ['', '## Points a and b, and the windows (`node numbers.mjs`)', '', '```', rd('numbers.txt').strip(), '```', '', '## Point c (`node whodigs.mjs 3 3 1/30,1/60,1/24`)', '', '```'] + [l[:190] for l in rd('c_whodigs.txt').strip().split('\n')] + ['```', '',
        '## Can it be passed without the pit? (`node nopit.mjs 4 1/30,1/60,1/120,1/20`)', '', '```'] + [l[:200] for l in rd('nopit.txt').strip().split('\n')] + ['```', '',
        '## The solver (`node tests/solve.mjs waiting-pit report`)', '', '| tray | simulations | job sets that win | winning runs | most home |', '|---|---|---|---|---|']
for n, w in (('as-built', 'as built'), ('nodig', 'no Dig'), ('notunnel', 'no Tunnel'), ('onebuild', 'one Build')):
    q = json.load(open(O + 'solve_%s.json' % n))['search']; out.append('| %s | %d | %s | %d | %d |' % (w, q['sims'], '; '.join(q['jobSets']) or 'none', q['winningRuns'], q['mostHome']))
out += ['', '```'] + [l[:190] for l in rd('solve_as-built.txt').split('\n') if re.match(r'^(1\.|2\.|3\.|4\.|5\.|6\.|   (jobs|every|build|dig|tunnel|tightest|sets))', l)] + ['```', '', '## The fuzz (`node tests/fuzz_rules.mjs --level waiting-pit --games 1000`)', '']
for s in (13, 59, 17, 71): out.append('- seed %d: %s' % (s, re.search(r'1000 games, won \d+, lost \d+, stuck at 400 s \d+', rd('fuzz_%d.txt' % s)).group(0) + '; ' + re.search(r'failed games \d+', rd('fuzz_%d.txt' % s)).group(0)))
def table(name):
    res, h = [], ''
    for l in rd(name).split('\n'):
        if l.startswith('=='): h = l
        elif re.search(r'not [1-9]', l): res.append((h, re.sub(r'\s{2,}', ' ', l.strip())[:210]))
    return res
out += ['', '## Point e: one tap at every frame to everybody (`node every.mjs`), the places where a taken tap ends under eight home', '']
for n, w in (('e_every.txt', 'first stair at 345, pit at 112'), ('e_tunnel_pits.txt', 'Tunnel, pits dug at five places, 1/60'), ('e_first_stair.txt', 'first stair at three other places, 1/30')):
    out.append('**' + w + '**'); q = table(n); out += ['- `%s` %s' % (a.strip('= '), b) for a, b in q] or ['- none']; out.append('')
out += ['(A Dig "on the first stair" beside the water is taken, walks a few units and is given back; the able player of this script does not tap it a second time, so it counts as lost here. A Tunnel in the pit that fails is the one step in which the dig stops.)', '',
        '## The rest', '', '```', rd('small.txt').strip()[:2500], '```']
open(O + 'RESULTS.md', 'w').write('\n'.join(out) + '\n'); print(len(out), 'lines')
