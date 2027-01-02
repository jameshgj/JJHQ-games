# the sweep's rows by outcome, and every row that is stuck or lost by where the tap was. usage: python3 summ.py <sweep json>
import json, sys, collections
g = json.load(open(__file__.rsplit('/', 1)[0] + '/geo.json')); r = json.load(open(sys.argv[1]))
at = lambda q: 480 - q['x'] if g['mirror'] else q['x']
def room(q):
    x, y = at(q), q['y']
    if y <= g['S'] + 2: return 'the run'
    if y < g['H'] - 2 and x < g['L2']: return 'the half-dug hole'
    if y <= g['H'] + 1 and x < g['L2']: return 'the hollow'
    if x >= g['B1'] : return 'the scout\'s room' if y < g['D'] - 40 else 'the last room'
    if x >= g['B0'] and y <= g['yb'] + 1: return 'the ledge'
    if y <= g['T2'] + 1 and x < g['E2'] - 20: return 'the shelf'
    if y <= g['F2'] + 1 and x > g['E2'] - 21: return 'the shaft'
    return 'the ice room' if y <= g['C'] + 1 else 'the slope' if y < g['D'] - 20 else 'the last room' if y <= g['D'] + 1 else 'the well'
c = collections.OrderedDict()
for q in r: c.setdefault(q['tap'], collections.Counter())[q['cls']] += 1
for k, v in c.items(): print(k.ljust(9), ', '.join('%s %d' % p for p in v.most_common()))
print('all rows', len(r), dict(collections.Counter(q['cls'] for q in r)))
bad = collections.OrderedDict()
for q in r:
    if q['cls'] in ('stuck', 'lost', 'timed out', 'demo could not go on'):
        b = bad.setdefault((q['tap'], room(q), q['mode']), [collections.Counter(), 999, 0]); b[0]['%s %d home%s' % (q['cls'], q['home'], ' (%d lost)' % q['lost'] if q['lost'] else '')] += 1; b[1] = min(b[1], at(q)); b[2] = max(b[2], at(q))
for (t, w, m), (n, a, b) in bad.items(): print(' ', t.ljust(8), w.ljust(18), m.ljust(5), ('%d-%d' % (a, b)).ljust(8), ', '.join('%d x %s' % (v, k) for k, v in n.most_common()))
