# Sums the third checker's real-level probe (P.mjs <level> N 9) over the ten levels, for one rule set.
# usage: python3 sumP.py <folder with P_<set>_<level>.txt> <set>
import sys, json, glob, os, collections
d, name = sys.argv[1], sys.argv[2]
old, new, bad = collections.Counter(), collections.Counter(), collections.Counter()
tries = 0
per = {}
for f in sorted(glob.glob(os.path.join(d, 'P_%s_*.txt' % name))):
    lines = open(f).read().split('\n')
    lvl = lines[0].split(' ')[0]
    tries += int(lines[0].split(' ')[2])
    o = json.loads(lines[1][len('this morning'):].strip()); n = json.loads(lines[2][len('snap3'):].strip())
    old.update(o); new.update(n)
    per[lvl] = (o.get('SLIVER', 0), n.get('SLIVER', 0), o.get('bored 400+', 0), n.get('bored 400+', 0), n.get('SPENT ON NOTHING', 0))
    for l in lines[4:]:
        l = l.strip()
        if l:
            k, c = l.rsplit(' ', 1); bad[k] += int(c)
print(name, 'tries', tries)
keys = sorted(set(old) | set(new))
for k in keys: print('  %-32s morning %5d   %s %5d' % (k, old.get(k, 0), name, new.get(k, 0)))
print('  flagged:', dict(bad))
print('  per level (sliver morning, sliver %s, bored 400+ morning, bored 400+ %s, spent on nothing %s):' % (name, name, name))
for l, v in per.items(): print('   ', l, v)
