# the sweep's rows by outcome, one line a job. usage: python3 rows.py sweep.json
import json, sys, collections
d = json.load(open(sys.argv[1])); by = collections.OrderedDict()
for r in d: by.setdefault(r['tap'], collections.Counter())[r['cls']] += 1
for k, c in by.items(): print('%-8s %4d rows: %s' % (k, sum(c.values()), ', '.join('%s %d' % e for e in c.most_common())))
print('all      %4d rows: %s' % (len(d), ', '.join('%s %d' % e for e in collections.Counter(r['cls'] for r in d).most_common())))
for k in by:
    bad = [r for r in d if r['tap'] == k and r['cls'] in ('stuck', 'lost')]
    groups = collections.OrderedDict()
    for r in bad: groups.setdefault((r['mode'], r['cls'], r['lost'] and 'somebody lost' or 'nobody lost', r['y'] < 292 and 'upper run' or r['y'] < 411 and (r['x'] < 264 and r['y'] > 300 and 'pit' or 'chute, ledge') or r['y'] < 535 and 'stair' or r['y'] < 571 and (r['x'] < 207 and 'gallery, low' or 'slope, high gallery') or r['y'] < 606 and 'slope' or r['y'] < 620 and 'low way' or r['y'] < 660 and 'last passage' or 'hollow'), []).append(r)
    for g, v in groups.items(): print('   %-6s %-5s %-5s %-13s %-18s %3d rows, x %d to %d, %s' % ((k,) + g[:3] + (g[3], len(v), min(r['x'] for r in v), max(r['x'] for r in v), '; '.join(sorted({r['deaths'].split(' at')[0] for r in v if r['deaths']})) or '-')))
