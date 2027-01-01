// What should a Tunnel given on a stair (or on the way to one) do? Read from TAPS 2.7 R3 and the sentences for 2.8, NOT from the code:
// let the same lemming simply walk on, alone, and see where ground first stands in its way, or where the stair ends or lets it
// down. That is the place. Then look at the ground beyond that place by hand. usage: node oracle.mjs LEVEL stepX samples dt seed [version]
import {R, use, start, clone, run, ground, onStair, rng} from './lib.mjs';
import {worlds} from './worlds.mjs';
const [name, stepX, N, dt_, seed, v = 'joined', show = '3'] = process.argv.slice(2), dt = +eval(dt_), rand = rng(+seed); await use(v);
const tally = {}, ex = {}, add = (k, r) => { tally[k] = (tally[k] ?? 0) + 1; (ex[k] ??= []).length < +show && ex[k].push(r); };
let taps = 0;
function expected(W, st, b) {
  const s = clone(st), me = s.lems.find((l) => l.id === b.id); s.lems = [me]; s.spawned = s.level.total; me.v = b.v;
  const w = W.w, G = s.grid, gr = (i, j) => i < 0 || i >= w || j >= W.h ? true : j < 0 ? false : !!G.solid[j * w + i] && !G.stair[j * w + i];
  const pr = (i, j) => i >= 0 && i < w && j >= 0 && j < W.h && !!G.stair[j * w + i], dir = me.dir;
  let x = me.x, y = me.y, on = onStair(s, me), why = null;
  for (let k = 0; k < 40 / (1 / 60) && !why; k++) {
    x = me.x; y = me.y; on = onStair(s, me); R[v].step(s, 1 / 60);
    if (!me.alive || me.state === 'dead') why = 'dies'; else if (me.state === 'exit') why = 'home'; else if (me.state === 'fall') why = 'drop'; else if (me.dir !== dir) why = 'turned';
  }
  if (!why) return {say: 'noWall', why: 'walks on for ever'};
  if (!on) { if (why !== 'turned') return {say: 'noWall', why: why + ' on the ground', x, y}; }
  if (on && (why === 'dies' || why === 'home')) return {say: 'noWall', why, x, y};
  // the wall: over stair pieces and at most 14 empty columns, the first column with ground within a step under this height
  let wall = null, gap = 0;
  if (on) { for (let i = Math.floor(x); gap <= 14; i += dir) { let g = false, p = false; for (let k = 0; k <= 9; k++) { g ||= gr(i, y + k); p ||= pr(i, y + k); } if (g) { wall = i; break; } if (p) continue; if (y - 2 >= 0 && i >= 0 && i < w && G.water[(y - 2) * w + i]) break; gap++; }
    if (wall === null) return {say: 'noWall', why: why + ', no floor to go on to', x, y}; }
  let chest = null; for (let d = 1; d <= 24 && chest === null; d++) if (gr(Math.floor(x + dir * d), y - 11)) chest = d;
  if (on && why === 'drop' && chest === null) return {say: 'noWall', why: 'no wall within 24', x, y};
  if (on && (dir > 0 ? w - wall : wall + 1) <= 24) return {say: 'edge', why: 'side close behind', x, y, gap};
  // what the tunnel's box meets first
  for (let d = 0; d <= 30; d++) { const i = Math.floor(x + dir * d); let any = false, hard = false;
    for (const ii of [i, i + dir]) for (let j = Math.floor(y) - 21; j < y; j++) { if (ii === i && gr(i, j)) any = true; if (gr(ii, j) && (ii < 0 || ii >= w || G.hard[j * w + ii])) hard = true; }
    let ice = null; for (let n = 1; n <= 8 && ice === null; n++) for (let j = Math.floor(y) - 21; j < y; j++) { const ii = i + dir * n; if (gr(ii, j) && (ii < 0 || ii >= w || G.hard[j * w + ii])) { ice = n; break; } }
    if (any) return {say: hard ? 'hard' : 'taken', why, x, y, gap, on, d, ice}; if (hard) return {say: 'hard', why, x, y, gap, on, d}; }
  return {say: 'noWall', why: 'nothing in its way within 30', x, y, gap};
}
for (const {tag, bx, dir, W} of worlds(name, +stepX)) {
  const st = start(W), steps = []; st.emit = (t, d) => { if (t === 'step') steps.push(d); }; let built = false, tried = false;
  run('joined', st, 14, dt, (s) => { const b = s.lems[0]; if (!b) return; if (!tried && b.state === 'walk' && !b.turn && (b.x - bx) * b.dir >= 0 && b.dir === dir) { tried = true; if (!R.joined.give(s, b, 'build')) return false; } if (tried && b.state !== 'build' && !b.aim) { built = steps.length > 0; return false; } });
  if (!built) continue; st.emit = () => {};
  const xs = steps.flatMap((s) => [s.i0, s.i1]), lo = Math.min(...xs) - 30, hi = Math.max(...xs) + 30, top = Math.min(...steps.map((s) => s.top)) - 25, bot = Math.max(...steps.map((s) => s.top)) + 12;
  for (let k = 0; k < +N; k++) {
    run('joined', st, 0.2 + rand() * 1.2, dt); if (st.over) break;
    const near = st.lems.filter((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.x > lo && b.x < hi && b.y > top && b.y < bot && !st.lems.some((g) => g.state === 'build' && g.alive));
    if (!near.length) continue;
    const b0 = near[Math.floor(rand() * near.length)], e = expected(W, st, b0), s = clone(st), before = clone(st), b = s.lems.find((l) => l.id === b0.id), on = onStair(st, b0);
    const ok = R[v].give(s, b, 'tunnel'), code = ok ? 'taken' : s.refusal.code; taps++; let at = null, c0 = s.counts.tunnel;
    if (ok) run(v, s, 20, dt, () => { if (at === null && b.state === 'tunnel') at = {x: b.x, y: b.y}; });
    const g = ground(before, s), off = at ? Math.abs(at.x - e.x) : null;
    const r = `${tag} t ${st.time.toFixed(3)} id ${b0.id} x ${b0.x.toFixed(1)} y ${b0.y} dir ${b0.dir}: expected ${e.say} (${e.why}${e.x ? ', x ' + e.x.toFixed(1) + ' y ' + e.y : ''}${e.gap ? ', crack ' + e.gap : ''}); got ${code}${at ? ` at x ${at.x.toFixed(1)} y ${at.y}` : ''}${ok ? `, snow ${g.snow} stair gone ${g.stairGone} twig ${g.laid}` : ''}${ok && s.counts.tunnel > c0 ? ', GIVEN BACK' : ''}`;
    const w = on ? 'on the stair' : 'on the way to it';
    if (e.say !== code) add(`${w}: expected ${e.say}, got ${code}` + (e.say === 'taken' ? ` (ice ${e.ice === null ? 'none within 8' : (e.d + e.ice) + ' columns ahead of the lemming at its place'})` : ''), r);
    else if (ok && !at) add(`${w}: taken, never started`, r);
    else if (ok && (off > 8.6 || Math.abs(at.y - e.y) > (on ? 0.5 : 9))) add(`${w}: taken, but started elsewhere`, r);
    else if (ok && g.stairGone) add(`${w}: taken at the right place, stair cut`, r);
    else if (ok && g.snow < 60) add(`${w}: right place, under 60 cells of snow`, r);
    else if (g.ice) add('ICE CUT', r);
    else add(`${w}: as the sentences say (${code}${ok ? (e.gap ? ', with a twig' : '') : ''})`, null);
  }
}
console.log(`${name} dt ${dt_} ${v}: ${taps} Tunnel taps`); for (const k of Object.keys(tally).sort()) { console.log(`  ${String(tally[k]).padStart(5)}  ${k}`); for (const r of ex[k]) if (r) console.log('           ' + r); }
