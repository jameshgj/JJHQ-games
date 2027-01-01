// replay: a second Build given on the standing stair at x = X to the K-th one on it:   node trap2.mjs X K [finished]
import {R, game, clone, until, res, play, policy, pos} from './pol.mjs';
import {stages} from './c5.mjs';
const o = stages(310, 140); const fin = process.argv[4] === 'finished';
export function one(x, k, fin, v = false) { const s = clone(o.E[0]), P = policy(), ord = []; const bl = s.lems.find((b) => b.state === 'build'); let b, t0 = s.time;
  while (s.time - t0 < 60 && !s.over) { if (!fin || bl.state !== 'build') { for (const q of s.lems) if (q.alive && q.state === 'walk' && q.dir > 0 && q.y < 541 && q.x > 306 && q.x < 330 && q.y > 505 && !ord.includes(q.id)) ord.push(q.id); b = s.lems.find((q) => q.id === ord[k]); if (b && b.alive && b.state === 'walk' && b.dir > 0 && b.turn <= 0 && b.x >= x) break; } b = null; P(s); R.step(s, 1 / 30); }
  if (!b) return 'nobody'; const at = [b.x.toFixed(1), b.y]; if (!R.give(s, b, 'build')) return 'refused'; let q = 0, last; const P2 = policy(); const tt = s.time; while (!s.over && s.time - tt < 150) { if (b.state === 'build') { q = b.q; last = [b.x.toFixed(0), b.y]; } P2(s); R.step(s, 1 / 30); if (v && Math.abs(s.time - tt - 40) < 0.02) console.log(pos(s)); }
  return {home: s.home, pieces: q, last, at, lost: s.lost, stuck: s.stuck}; }
if (process.argv[2] && process.argv[1].endsWith('trap2.mjs')) console.log(JSON.stringify(one(+process.argv[2], +process.argv[3], fin, true)));
else if (process.argv[1].endsWith('trap2.mjs')) for (const f of [false, true]) { const t = {}; for (let x = 312; x < 440; x += 1) { const r = one(x, f ? 1 : 2, f); const k = typeof r === 'string' ? r : r.home + ' home'; (t[k] ||= []).push(x); } console.log(f ? 'stair finished:' : 'stair still being built:', Object.entries(t).map(([k, v]) => k + ' ' + v.length + ' of 128: ' + (v.length > 40 ? v[0] + '..' + v.at(-1) : v.join(' '))).join(' | ')); }
