base='/home/claude/work/out/rules8/t2/'
s=open(base+'critter/engine/rules.js').read()
def rep(a,b,s=s):
    assert s.count(a)==1,a
    return s.replace(a,b)
L="globalThis.TR?.(state, b, "
# logging only
s=rep("function giveTunnel(state, b) {\n  const here = bite(state, b, 'tunnel');\n",
 "function giveTunnel(state, b) {\n  const here = bite(state, b, 'tunnel');\n  "+L+"'giveTunnel', {bite: here, atHand: atHand(state, b), wallAhead: wallAhead(state, b)});\n",s)
s=rep("function begin(state, b, arrived) {\n","function begin(state, b, arrived) {\n  "+L+"'begin', {arrived, aim: {...b.aim}, bite: bite(state, {...b, dir: b.aim.dir}, b.aim.job)});\n",s)
s=rep("  if (here !== 'stair') return false;\n  const found = bite(state, b, b.state);\n",
 "  "+L+"'endsAtStair', {inBox: here, x0, y0, x1, y1});\n  if (here !== 'stair') return false;\n  const found = bite(state, b, b.state);\n  "+L+"'endsAtStair stair-only', {bite: found});\n",s)
s=rep("  if (why) { stopDigging(state, b, why); return; }\n  b.x = nx; b.y = ny;","  "+L+"'tunnel carve', {why, nx, fx});\n  if (why) { stopDigging(state, b, why); return; }\n  b.x = nx; b.y = ny;",s)
s=rep("  if ((open && b.t > 1) || !isSolid(state, b.x, b.y + STEP + 1)) {\n",
 "  "+L+"'tunnel end test', {open, t: b.t, floorAtSTEP1: isSolid(state, b.x, b.y + STEP + 1), endsL839: (open && b.t > 1) || !isSolid(state, b.x, b.y + STEP + 1)});\n  if ((open && b.t > 1) || !isSolid(state, b.x, b.y + STEP + 1)) {\n",s)
open(base+'rules_traced.js','w').write(s)

f=open(base+'critter/tests/fuzz_rules.mjs').read()
f=rep("'../engine/rules.js'","'/home/claude/work/out/rules8/t2/rules_traced.js'",f)
f=rep("new URL('../levels/' + name + '/', import.meta.url)","new URL('file://"+base+"critter/levels/' + name + '/')",f)
# printing only
f=rep("      const ok = give(state, b, job);\n","""      const pre = b && {x: b.x, y: b.y, dir: b.dir, st: b.state, aim: b.aim && {...b.aim}};
      const watch = steps >= 1594 && steps <= 1594;
      if (watch) console.log('GIVE', steps, state.time.toFixed(3), 'lem', id, job, 'before', JSON.stringify(pre), 'counts.tunnel', state.counts.tunnel);
      if (watch && id === 6 && job === 'tunnel') W.pic('at the give');
      const ok = give(state, b, job);
      if (watch) console.log('  ->', ok, ok ? '' : JSON.stringify(state.refusal), b ? 'state ' + b.state + ' aim ' + JSON.stringify(b.aim) : '', 'counts.tunnel', state.counts.tunnel);
""",f)
f=rep("    if (type in events) events[type]++;\n","""    if (type in events) events[type]++;
    if (W.on) {
      const b = state.lems[6];
      if (type === 'dug') { let g = 0, s = 0; for (let j = data.j0; j <= data.j1; j++) for (let i = data.i0; i <= data.i1; i++) { const c = j * level.size.w + i; if (shadow[c] && !state.grid.solid[c]) shadow[c] === 2 ? s++ : g++; } console.log('  dug @' + state.time.toFixed(3), JSON.stringify(data), 'ground', g, 'stair', s, 'lem6', b.state, b.x.toFixed(2), b.y.toFixed(2)); }
      if (type === 'say') console.log('  say @' + state.time.toFixed(3), state.say);
      if (type === 'digStopped') console.log('  digStopped', data.why, data.lem.id);
    }
""",f)
f=rep("    for (const [b, c] of cutting) {\n      if (b.state === c.job) {","""    if (W.on) W.after();
    for (const [b, c] of cutting) {
      if (b.id === 6 && W.on) console.log('  check: cutting', JSON.stringify(c), 'state', b.state);
      if (b.state === c.job) {""",f)
f=rep("  const fail = (kind, detail) => { if","""  const W = {on: false, last: '',
    cell: (i, j) => i < 0 || j < 0 || i >= level.size.w || j >= level.size.h ? '|' : state.grid.water[j * level.size.w + i] ? '~' : state.grid.stair[j * level.size.w + i] ? '=' : state.grid.solid[j * level.size.w + i] ? (state.grid.hard[j * level.size.w + i] ? 'H' : '#') : '.',
    pic(title) {
      const b = state.lems[6], X = Math.floor(b.x), Y = Math.floor(b.y);
      console.log('--- picture ' + title + ' t=' + state.time.toFixed(3) + ' lem6 x=' + b.x + ' y=' + b.y + ' dir=' + b.dir + ' state=' + b.state + '; cols ' + (X - 25) + '..' + (X + 34) + ', rows ' + (Y - 30) + '..' + (Y + 19));
      for (let j = Y - 30; j < Y + 20; j++) { let s = ''; for (let i = X - 25; i < X + 35; i++) s += i === X && j === Y - 1 ? 'L' : i === X && j < Y && j >= Y - 16 ? '!' : this.cell(i, j); console.log(String(j).padStart(4) + ' ' + s); }
      console.log('column x=' + X + ' rows ' + Y + '..' + (Y + 29) + ' below feet: ' + [...Array(30).keys()].map((k) => this.cell(X, Y + k)).join(''));
      for (const [n, dy] of [['feet(y-1)', 1], ['chest(y-10.5)', 10.5], ['head(y-17)', 17]]) console.log('ahead ' + n.padEnd(14) + [...Array(30).keys()].map((k) => this.cell(Math.floor(b.x + b.dir * (k + 1)), Math.floor(b.y - dy))).join(''));
      console.log('others near: ' + state.lems.filter((o) => o !== b && o.alive && Math.abs(o.x - b.x) < 60 && Math.abs(o.y - b.y) < 60).map((o) => o.id + ':' + o.state + '@' + o.x.toFixed(1) + ',' + o.y.toFixed(1) + ' dir ' + o.dir).join('  '));
    },
    after() {
      const b = state.lems[6];
      const s = 'state ' + b.state + ' x ' + b.x.toFixed(2) + ' y ' + b.y.toFixed(2) + ' dir ' + b.dir + ' t ' + b.t.toFixed(3) + ' bit ' + b.bit + ' counts.tunnel ' + state.counts.tunnel + ' aim ' + JSON.stringify(b.aim);
      console.log('step ' + steps + ' @' + state.time.toFixed(3) + ' ' + s);
      if (W.was === 'tunnel' && b.state !== 'tunnel') W.pic('tunnel ended');
      W.was = b.state;
    }};
  globalThis.TR = (st, b, where, info) => { if (st === state && b.id === 6 && steps >= 1594 && steps < 1900) console.log('  TR', where, JSON.stringify({x: b.x, y: b.y, t: b.t, bit: b.bit, ...info})); };
  const fail = (kind, detail) => { if""",f)
f=rep("      step(state, dt);\n      steps++;\n","""      if (steps === 1594) { W.on = true; W.was = state.lems[6].state; }
      step(state, dt);
      steps++;
""",f)
f=rep("      check(dt / Math.max(1, Math.ceil(dt / 0.02)));\n","""      check(dt / Math.max(1, Math.ceil(dt / 0.02)));
      if (W.on && (out.fails.length || steps > 1900)) { console.log('FAILS', JSON.stringify(out.fails)); process.exit(0); }
""",f)
open(base+'trace_fuzz.mjs','w').write(f)
