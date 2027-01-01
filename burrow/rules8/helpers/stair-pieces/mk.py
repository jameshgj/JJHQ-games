import re
B='/home/claude/work/out/rules8/t3/critter'
r=open(B+'/engine/rules.js').read()
def sub(s,a,b,n=1):
    assert s.count(a)==n,(a,s.count(a)); return s.replace(a,b)
# logging only
r=sub(r,"  let twigs = 0;                            // when the first stair piece was met\n",
"  let twigs = 0;                            // when the first stair piece was met\n  const TR = {job, x, y, lx: b.x, ly: b.y, twigT: null};\n")
r=sub(r,"    let ground = false, here = false;\n","    let ground = false, here = false; const GC = [];\n")
r=sub(r,"        if (stair[c]) here = true; else ground = true;\n","        if (stair[c]) here = true; else { ground = true; GC.push(c); }\n")
r=sub(r,"    if (ground) return 'cut';\n","    if (ground) { state.lastBite = {...TR, ans: 'cut', t, box: [x0, x1, y0, y1], cells: GC, twigT: twigs || null}; return 'cut'; }\n")
r=sub(r,"  return twigs ? 'stair' : 'none';\n","  state.lastBite = {...TR, ans: twigs ? 'stair' : 'none', twigT: twigs || null, cells: []};\n  return twigs ? 'stair' : 'none';\n")
r=sub(r,"  if (here !== 'stair') return false;\n  const found = bite(state, b, b.state);\n",
"  if (here !== 'stair') { state.trace?.('ends', {b, here, box: [x0, y0, x1, y1]}); return false; }\n  const found = bite(state, b, b.state);\n  state.trace?.('ends', {b, here, box: [x0, y0, x1, y1], found, bite: state.lastBite});\n")
r=sub(r,"stepLem(state, b, dt / n); noteGround","const was = b.state, wa = b.aim; stepLem(state, b, dt / n); if (was !== b.state || wa !== b.aim) state.trace?.('change', {b, was, wa}); noteGround")
open('rules_traced.js','w').write(r)
f=open(B+'/tests/fuzz_rules.mjs').read()
f=sub(f,"'../engine/rules.js'","'./rules_traced.js'")
f=sub(f,"new URL('../levels/' + name + '/', import.meta.url)","new URL('file://"+B+"/levels/' + name + '/')")
f=sub(f,"  const shadow = new Uint8Array(level.size.w * level.size.h);        // 1: ground, 2: stair piece\n",
"""  const shadow = new Uint8Array(level.size.w * level.size.h);        // 1: ground, 2: stair piece
  const LOG = globalThis.LOG = [], W = level.size.w;
  const now_ = () => +state.time.toFixed(3);
  state.trace = (k, d) => {
    const b = d.b, o = {k, t: now_(), id: b.id, x: +b.x.toFixed(3), y: +b.y.toFixed(3), st: b.state, dir: b.dir};
    if (k === 'ends') Object.assign(o, {here: d.here, box: d.box.map((v) => +v.toFixed(3)), found: d.found, bite: d.bite});
    if (k === 'change') Object.assign(o, {was: d.was, aim: b.aim && {...b.aim}, hadAim: d.wa && d.wa.job});
    LOG.push(o);
  };
  const snap = (b) => {
    const cx = Math.floor(b.x), cy = Math.floor(b.y), x0 = cx - (b.dir > 0 ? 20 : 30), y0 = cy - 30, rows = [];
    for (let j = y0; j < y0 + 40; j++) {
      let s = '';
      for (let i = x0; i < x0 + 50; i++) {
        const c = j * W + i, v = i < 0 || j < 0 || i >= W || j >= level.size.h ? -1 : shadow[c];
        let ch = v < 0 ? ' ' : v === 2 ? '=' : v === 1 ? (state.grid.hard[c] && !state.grid.wood[c] ? 'H' : '#') : '.';
        for (const o of state.lems) if (o.alive && Math.floor(o.x) === i && Math.min(level.size.h - 1, Math.floor(o.y - 0.01)) === j)
          ch = o === b ? '@' : CUTS.includes(o.state) ? String(o.id % 10) : ch;
        s += ch;
      }
      rows.push(String(j).padStart(3) + ' ' + s);
    }
    return 'x from ' + x0 + ' to ' + (x0 + 49) + '; @ = lemming ' + b.id + ' (on its feet row) at ' + b.x.toFixed(2) + ',' + b.y.toFixed(2) + ' dir ' + b.dir + '\\n' + rows.join('\\n');
  };
""")
f=sub(f,"      let ground = 0, twigs = 0;\n","""      let ground = 0, twigs = 0; const gc = [], sc = [];
      for (let j = data.j0; j <= data.j1; j++) for (let i = data.i0; i <= data.i1; i++) { const c = j * W + i;
        if (!shadow[c] || state.grid.solid[c]) continue; (shadow[c] === 2 ? sc : gc).push(c); }
      LOG.push({k: 'dug', t: now_(), id: turn?.id, x: turn && +turn.x.toFixed(3), y: turn && +turn.y.toFixed(3), st: turn?.state,
        box: [data.i0, data.i1, data.j0, data.j1], g: gc.length, s: sc.length, gc, sc,
        pic: sc.length && !gc.length && turn ? snap(turn) : undefined,
        others: state.lems.filter((o) => o.alive && o !== turn && CUTS.includes(o.state)).map((o) => [o.id, o.state, +o.x.toFixed(2), +o.y.toFixed(2)])});
""")
f=sub(f,"      const ok = give(state, b, job);\n","""      const ok = give(state, b, job);
      if (ok && b && CUTS.includes(job)) LOG.push({k: 'give', t: now_(), id: b.id, job, x: +b.x.toFixed(3), y: +b.y.toFixed(3), dir: b.dir, st: b.state, aim: b.aim && {...b.aim}});
""")
f=sub(f,"const fail = (kind, detail) => { ","const fail = (kind, detail) => { globalThis.LOG?.push({k: 'fail', kind, detail, t: +state.time.toFixed(3)}); ")
f=sub(f,"      cutting.delete(b);\n","      LOG.push({k: 'jobover', t: now_(), id: b.id, job: c.job, st: b.state, took: c.took, back: !!c.back, owes: c.owes ?? null});\n      cutting.delete(b);\n")
f=sub(f,"    const r = play(lv, +replay);\n","""    const r = play(lv, +replay);
    fs.writeFileSync(new URL('log_' + name + '_' + replay + '.json', import.meta.url), JSON.stringify({W: lv.level.size.w, LOG: globalThis.LOG}));
""")
open('trace.mjs','w').write(f)
