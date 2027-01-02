# The deep map of every level, studio's tool against the merged one, without and with --deep-by 175 (Level 13's option)
import sys, os, io, contextlib, glob, numpy as np
L='/home/claude/work/critter/levels/'; T='/home/claude/work/critter/tools/'
def deep(tool, lvl, extra):
    src=open(T+tool).read(); cut=src.index("def samp(a, x, y)")
    sys.argv=[T+tool, lvl,'--shade','32','--lining','2','--deep',*extra,'--out','/home/claude/work/out/pic20/prev/_probe.png']
    g={'__name__':'probe','__file__':T+tool}; b=io.StringIO()
    with contextlib.redirect_stdout(b): exec(compile(src[:cut],T+tool,'exec'),g)
    return g['DEEP'], g['HOLLOW'], b.getvalue()
for p in sorted(glob.glob(L+'*/blueprint.json')):
    n=os.path.basename(os.path.dirname(p)); r=[]
    for extra in ([],['--deep-by','175']):
        a,ha,_=deep('render_level.py',n,extra); b,hb,o=deep('render_level_20.py',n,extra)
        r.append('%d cells differ'%int((a!=b).sum())+(' (hollow %d)'%int((ha!=hb).sum()) if (ha!=hb).any() else ''))
    print('%-18s --deep: %-22s --deep --deep-by 175: %s'%(n,*r))
