# Every picture's own options, today's tool of studio against the same with the patch: dark (DEEP), gloom (HOLLOW) and the sun sheet, cell for cell. No render.
import sys, io, contextlib, numpy as np
def maps(tool, lvl, opts):
    src = open(tool).read(); a = src.index("def samp(a, x, y)"); b = src.index("if A.shade > 0:\n"); c = src.index("    Vp, Fp = [], []\n", b)
    samp = src[a:src.index("\n", a)+1]; sund = [l for l in src.splitlines() if l.startswith('SUND = ')][0]
    sys.argv = [tool, lvl] + opts.split() + ['--out', '/home/claude/work/out/pic20/prev/_probe.png']
    g = {'__name__': 'probe', '__file__': '/home/claude/work/critter/tools/render_level.py'}
    with contextlib.redirect_stdout(io.StringIO()): exec(compile(src[:a] + samp + sund + '\n' + src[b:c], tool, 'exec'), g)
    return g.get('DEEP'), g['HOLLOW'], g['shade_']
T = '/home/claude/work/out/pic20/tool/'
OPTS = {'hold-the-line': '--shade 32 --lining 2 --deep --murk 0.7', 'two-ways-down': '--shade 32 --lining 2 --deep --murk 0.7 --fine --door-wall 34', 'long-way-round': '--shade 32 --lining 2 --deep --murk 0.7 --fine --door-wall 34',
        'home-before-dark': '--shade 32 --lining 2 --deep --murk 0.7 --pit', 'step-by-step': '--shade 32 --lining 2 --deep --fine --deep-by 175', 'the-scout': '--shade 32 --lining 2 --pit --pit-gloom 1 --deep --deep-floor --camy 300.35',
        'waiting-pit': '--shade 14 --shade-door 36 --lining 2 --deep --murk 0.7 --fine'}
for n, o in OPTS.items():
    A, B = maps(T+'studio_latest.py', n, o), maps(T+'latest_final.py', n, o)
    print('%-17s dark %d, gloom %d, sun sheet %d cells differ   (%s)' % (n, int((A[0] != B[0]).sum()), int((A[1] != B[1]).sum()), int((A[2] != B[2]).sum()), o))
# and this level: the newest tool with both patches against the tool that made its picture
o = '--shade 36 --lining 2 --deep --deep-by 140 --deep-floor --pit --no-sun 440,620,472,690'
A, B = maps('/home/claude/work/critter/tools/render_level_20.py', 'last-light', o), maps(T+'latest_final.py', 'last-light', o)
print('last-light: the tool that made the picture against the newest with both patches: dark %d, gloom %d, sun sheet %d cells differ' % tuple(int((a != b).sum()) for a, b in zip(A, B)))
