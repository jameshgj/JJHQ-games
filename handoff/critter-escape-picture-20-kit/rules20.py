# Puts this level's two rules for --deep into a copy of the render tool. usage: rules20.py <tool in> <tool out>
import sys
t = open(sys.argv[1]).read()
def sub(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a[:90]); t = t.replace(a, b)
sub('''    _shaft, _n = label(_q); _whole = {}
''', '''    _shaft, _n = label(_q); _whole = {}; _end = {}
    for k_ in range(1, _n + 1):                         # under 9 units wide in all it is the lowest corner of a shallower hole, not a drop (the same 9 as for a lit patch below)
        if (_shaft == k_).any(0).sum() < 18: _q[_shaft == k_] = False; print("deep: left out a corner %.1f units wide at x %.1f" % ((_shaft == k_).any(0).sum() * 0.5, np.nonzero(_shaft == k_)[1].min() * 0.5))
    _runs = [r_ for r_ in _runs if _q[r_[1], r_[0]]]; _shaft, _n = label(_q)
''')
sub('''        print("deep: a drop of %.1f units (median of its columns), dark from 30 to %.1f below its top" % (_whole[k_], A.deep_by or _whole[k_] - 41.0))
    for i, j0, j1 in _runs: DEEP[j0:j1, i] = smooth(30.0, A.deep_by or _whole[_shaft[j0, i]] - 41.0, np.arange(j1 - j0) * 0.5)
''', '''        _end[k_] = A.deep_by if A.deep_by and 0.1 < (ground[_shaft == k_] == BP.SOIL).mean() < 0.9 else _whole[k_] - 41.0      # --deep-by is for a drop that runs from snow into earth; one that stays in either keeps its own length
        print("deep: a drop of %.1f units (median of its columns), dark from 30 to %.1f below its top" % (_whole[k_], _end[k_]))
    for i, j0, j1 in _runs: DEEP[j0:j1, i] = smooth(30.0, _end[_shaft[j0, i]], np.arange(j1 - j0) * 0.5)
''')
open(sys.argv[2], 'w').write(t); print('written', sys.argv[2])
