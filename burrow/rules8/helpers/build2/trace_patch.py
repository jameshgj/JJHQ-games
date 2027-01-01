import sys
for d in ['old','new']:
    p='trace/%s/tests/fuzz_rules.mjs'%d
    s=open(p).read()
    a="if (shadow[c] === 2) twigs++; else ground++;"
    assert a in s
    s=s.replace(a,"(globalThis.__g ||= []).push([c, shadow[c]]); "+a)
    a="      const c = cutting.get(turn);                // count it for"
    assert a in s
    s=s.replace(a,"""      { const cells = globalThis.__g ?? []; globalThis.__g = [];
        if (cells.length) process.stderr.write(JSON.stringify({t: +state.time.toFixed(3), id: turn?.id, job: turn?.state, cells, w: level.size.w}) + '\\n'); }
"""+a)
    a="state.emit" 
    # end of the game: which cells are stair now
    open(p,'w').write(s)
