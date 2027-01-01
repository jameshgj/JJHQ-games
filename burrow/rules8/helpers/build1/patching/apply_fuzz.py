p='/home/claude/work/critter/tests/fuzz_rules.mjs'
s=open(p).read()
def rep(old,new,count=1):
    global s
    assert s.count(old)==count,(old,s.count(old))
    s=s.replace(old,new)
rep("""    if (type === 'say' && /given back/.test(state.say))     // under way but with nothing taken yet, then handed back (R1)
      for (const [b, c] of cutting) if (!c.took && b.state !== c.job && state.say.includes('the ' + c.job + ' is')) c.back = true;
""","""    if (type === 'say' && /given back/.test(state.say)) {   // under way but with nothing taken yet, then handed back (R1)
      const c = cutting.get(turn);                // the one whose turn it is: its own job went back, nobody else's
      if (c && turn.state !== c.job && state.say.includes('the ' + c.job + ' is')) {
        if (c.took) fail('a job that removed ground was given back', c.job + ' given at ' + c.at + ', lemming ' + turn.id);
        else c.back = true;
      }
    }
""")
rep("""    for (const k in state.counts) if (!(state.counts[k] >= 0)) fail('count below zero', k + ' ' + state.counts[k]);
""","""    for (const k in state.counts) {
      if (!(state.counts[k] >= 0)) fail('count below zero', k + ' ' + state.counts[k]);
      if (state.counts[k] > (level.jobs[k] ?? 0)) fail('a job count above what the level gives', k + ' ' + state.counts[k]);
    }
""")
open(p,'w').write(s)
