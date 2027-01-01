// Two to four lemmings put to work on the same ground by a stair, near ice and water. usage: node two.mjs LEVEL stepX samples dt seed version
import {R, use, start, clone, run, rng, onStair} from './lib.mjs';
import {worlds} from './worlds.mjs';
const [name, stepX, N, dt_, seed, v = 'joined', show = '2'] = process.argv.slice(2), dt = +eval(dt_), rand = rng(+seed), VL = v + '_led'; await use(VL);
const tally = {}, ex = {}; let games = 0, jobs = 0; const add = (k, r) => { tally[k] = (tally[k] ?? 0) + 1; if (r) (ex[k] ??= []).length < +show && ex[k].push(r); };
const JOBS = ['tunnel', 'tunnel', 'dig', 'slant', 'dig', 'build'];
for (const {tag, bx, dir, W} of worlds(name, +stepX, 8)) {
  const st = start(W), steps = []; st.emit = (t, d) => { if (t === 'step') steps.push(d); }; let built = false, tried = false;
  run('joined', st, 14, dt, (s) => { const b = s.lems[0]; if (!b) return; if (!tried && b.state === 'walk' && !b.turn && (b.x - bx) * b.dir >= 0 && b.dir === dir) { tried = true; if (!R.joined.give(s, b, 'build')) return false; } if (tried && b.state !== 'build' && !b.aim) { built = steps.length > 0; return false; } });
  if (!built) continue; st.emit = () => {};
  const xs = steps.flatMap((s) => [s.i0, s.i1]), lo = Math.min(...xs) - 30, hi = Math.max(...xs) + 30, top = Math.min(...steps.map((s) => s.top)) - 25, bot = Math.max(...steps.map((s) => s.top)) + 14;
  for (let k = 0; k < +N; k++) {
    run('joined', st, 0.2 + rand() * 1.4, dt); if (st.over) break;
    const s = clone(st); s.ledger = {}; s.backs = []; const A = [], taps = [], K = 2 + Math.floor(rand() * 3);
    let when = 0, left = K, focus = null, fail = null; const J0 = JOBS[Math.floor(rand() * JOBS.length)];
    run(VL, s, 20, dt, () => {
      // a job that is over: what did its lemming take, and was it given back?
      for (const a of A) if (!a.end) { const b = a.b; if (b.alive && b.state !== 'dead' && (b.aim || b.state === a.job)) continue; a.end = s.time; const q = s.ledger[b.id] ?? {snow: 0, ice: 0, stair: 0, laid: 0}; a.took = {snow: q.snow - a.q.snow, ice: q.ice - a.q.ice, stair: q.stair - a.q.stair, laid: q.laid - a.q.laid}; a.back = s.backs.slice(a.nb).some(([i, j]) => i === b.id && j === a.job); a.dead = !b.alive || b.state === 'dead'; }
      when -= dt; if (!left || when > 0) return;
      const near = s.lems.filter((b) => b.alive && b.state === 'walk' && !b.aim && b.x > lo && b.x < hi && b.y > top && b.y < bot && (focus === null || Math.abs(b.x - focus) < 30));
      if (!near.length) { if (focus === null) left = 0; return; }
      const on = near.filter((b) => onStair(s, b)), P = on.length && rand() < .7 ? on : near, b = P[Math.floor(rand() * P.length)], job = rand() < .6 ? J0 : JOBS[Math.floor(rand() * JOBS.length)];
      const q = s.ledger[b.id] ?? {snow: 0, ice: 0, stair: 0, laid: 0}; s.cur = b.id; const nb = s.backs.length, t = s.time;
      if (R[VL].give(s, b, job)) { const now = s.ledger[b.id] ?? q; A.push({b, job, q: {...q}, nb}); taps.push(`${t.toFixed(3)} ${b.id} ${job} @${b.x.toFixed(1)},${b.y}`); focus = b.x; left--; when = rand() < .5 ? 0 : rand() * 2.5; } else { left -= .25; if (left < .3) left = 0; when = .1; }
    });
    if (A.length < 2) continue; games++;
    for (const a of A) { if (!a.end) continue; jobs++; const T = a.took, cut = a.job !== 'build', got = cut ? T.snow + T.ice > 0 : T.laid > 0;
      const r = `${tag} from t ${st.time.toFixed(3)}: ${taps.join('; ')} -> lemming ${a.b.id} ${a.job} took ${JSON.stringify(T)}${a.back ? ', given back' : ', spent'}`;
      if (T.ice) add('ICE OR STONE CUT', r);
      if (got && a.back) add(a.job + ': GIVEN BACK though it had taken something', r); else if (!got && !a.back) add(a.job + ': SPENT FOR NOTHING', r);
      else if (a.back && cut && T.stair) add(a.job + ': given back, but it cut stair pieces', r);
      else if (a.back && a.job === 'tunnel' && T.laid) add('tunnel: given back, its twig stays', r);
      else add(a.job + (a.back ? ': nothing taken, given back' : ': something taken, spent')); }
  }
}
console.log(`${name} dt ${dt_} ${v}: ${games} games of 2 to 4 workers, ${jobs} jobs followed to their end`); for (const k of Object.keys(tally).sort()) { console.log(`  ${String(tally[k]).padStart(5)}  ${k}`); for (const r of ex[k] ?? []) console.log('           ' + r.slice(0, 420)); }
