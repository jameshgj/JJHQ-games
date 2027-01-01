# Takes each change of both lines, and single conditions of them, out of the joined rules, and counts the checks of rules_fair that go red.
import subprocess,shutil,os,sys,re
V='/home/claude/work/out/rulesN1b/v/'; src=open(V+'joined/engine/rules.js',encoding='utf-8').read(); M={}
def m(name,*subs):
    s=src
    for a,b,n in subs:
        assert s.count(a)==n,(name,s.count(a),a[:70]); s=s.replace(a,b)
    M[name]=s
W=('hard[c] && !stair[c]','hard[c] && !wood[c]',2)
m('A out (the wave)',('length === need ? 0.85','length === need - 1 ? 0.85',1))
m('B out (all three places)',W,('hard[j * LW + i] && !stair[j * LW + i]','hard[j * LW + i] && !wood[j * LW + i]',1),('{solid, hard, stair} = state.grid','{solid, hard, wood, stair} = state.grid',2))
m('B out of carve() only',('hard[j * LW + i] && !stair[j * LW + i]','hard[j * LW + i] && !wood[j * LW + i]',1))
m('B out of digClips() only',('if (solid[c] && hard[c] && !stair[c]) return true','if (solid[c] && hard[c] && !state.grid.wood[c]) return true',1))
m('B out of bite() only',("if (hard[c] && !stair[c]) return 'hard'","if (hard[c] && !state.grid.wood[c]) return 'hard'",1))
# line (b), 1: given back (f17f8c4)
m('b1 out: no cut job is given back',('  if (b.bit) return;\n','  return;\n',1))
m('b1 out: no Build is given back',("if (b.q === 0) { state.counts.build++; say(state, 'It never reached the spot, so the build is given back.'); }\n    else if","if",1))
m('b1: everything is given back',('  if (b.bit) return;\n','',1))
m('b1: not after ice or the edge',('  untaken(state, b, b.state, why);        //','  //',1))
m('b1: not after a dig broke through',("    untaken(state, b, 'dig');\n",'',1))
m('b1: not after a tunnel ran out',('    untaken(state, b, job);\n  }\n}','  }\n}',1))
m('b1: not where stair pieces end it',('  if (!why) untaken(state, b, job);          //','  //',1))
m('b1: a refused bite counts as taken',('if (!why && ground) b.bit = true','if (ground) b.bit = true',1))
# 2: the wall the stair leads to (6a4e0e4)
m('b2 out: no crack is crossed',('for (let i = Math.floor(x); empty <= STAIR.len; i += dir)','for (let i = Math.floor(x); empty < 1; i += dir)',1))
m('b2: no twig is laid',('    addStep(state, from, b.y, crack.last - from, STAIR.th, false, 0);\n','',1))
m('b2: crack up to 15',('empty <= STAIR.len; i','empty <= STAIR.len + 1; i',1))
m('b2: crack up to 13',('empty <= STAIR.len; i','empty <= STAIR.len - 1; i',1))
m('b2: cracks under water too',('    if (isWater(state, i + 0.5, y - 2)) break;\n    first','    first',1))
m('b2: starts where it stands on a stair',("(there !== 'cut' || thereAlready(state, b, wall))",'true',1))
m('b2: on a stair before ice too',("return onStair ? wall === 'soft' : wall !== null",'return wall !== null',1))
m('b2: no wall distance off the end',("if (ny !== null && !wallClose(state, {x, y}, dir, ny === THROUGH ? undefined : TUNNEL_REACH)) return false;\n",'',1))
m('b2: carried up to the very wall is given back',("&& !(job === 'tunnel' && wallClose(state, b, dir))",'',1))
m('b2: twig without overlap',("for (let k = 0; k < 4 && underfoot","for (let k = 0; k < 0 && underfoot",1))
m('b3 out: the side close behind is no matter (df124ac)',("return behind <= TUNNEL_REACH ? 'side' : bite","return bite",1))
m('b3: side at 23',('behind <= TUNNEL_REACH ?','behind < TUNNEL_REACH ?',1))
m("b4 out: the old word (fc99fb9)",("if (!onStair && here === 'stair') return 'nothing'","if (here === 'stair' || plain === 'stair') return 'nothing'",1))
T=V+'../mut'; shutil.rmtree(T,ignore_errors=True); shutil.copytree(V+'joined',T,ignore=shutil.ignore_patterns('assets'))
for n,s in M.items():
    open(T+'/engine/rules.js','w',encoding='utf-8').write(s)
    try: r=subprocess.run(['nice','-n','5','node',T+'/tests/rules_fair.mjs'],capture_output=True,text=True,timeout=300); out=r.stdout
    except subprocess.TimeoutExpired: print(f'{n:58s} never ends'); continue
    f=[l[6:] for l in out.split('\n') if l.startswith('FAIL')]; last=out.strip().split('\n')[-1] if out.strip() else 'crashed: '+r.stderr.strip().split('\n')[-1][:80]
    print(f'{n:58s} {len(f):4d} red   {last}'+('' if f or 'crash' in last else '   <-- NOTHING GOES RED'),flush=True)
