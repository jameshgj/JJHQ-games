// Part 4: the level's own demo as the film mode and tests/sim.mjs play it (same loop and constants), at any number of frames a second. usage: node demo2.mjs [fps ...]  TELL=1 tells the taps
import * as L from './lib2.mjs';
import {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} from '/home/claude/work/critter/engine/replay.js';
import {settled, playScript} from '/home/claude/work/critter/tests/lib/run.mjs';
const script = (await import('/home/claude/work/critter/levels/last-light/demo.js')).default;
for (const fps of process.argv.slice(2).length ? process.argv.slice(2).map(Number) : [20, 24, 25, 30, 40, 50, 60, 90, 120]) {
  const F = 1 / fps; let survived = 0, died = 0; const s = L.mk(null, (t, d) => { if (t === 'landed' && !d.lem.glide) survived = Math.max(survived, d.drop); if (t === 'lost') died++; }); s.script = {}; let now = 0, tap = null, rel = -Infinity; const no = [], told = [];
  const left = () => tap?.release || script.some((a) => a.release && !s.script[a.key]);
  while (!s.over && !s.hopeless && s.time < 600) { now += F * 1000;
    if (tap) { if (now - tap.at > TAP_AT.done) { const b = tap.b, ok = tap.release ? L.release(s, b) : L.give(s, b, tap.job); if (tap.release) rel = s.time; told.push(`${s.time.toFixed(1)} ${tap.release ? 'release' : tap.job} #${b.id} ${b.x.toFixed(0)},${b.y.toFixed(0)}`); if (!ok) no.push((tap.job || 'release') + ' ' + s.refusal.code); tap = null; } }
    else { const n = nextTap(s, script); if (n) tap = {...n, at: now}; }
    L.step(s, F * AUTO_SPEED * (tap ? TAP_SLOW : 1)); if (!tap && settled(s, left(), rel)) L.finish(s); }
  console.log('1/' + fps, 'home', s.home, 'lost', s.lost, 'time', s.time.toFixed(1), 'longest fall survived', survived.toFixed(1), no.length ? 'REFUSED ' + no.join(', ') : '', s.endReason); if (process.env.TELL) console.log('   ' + told.join('; '));
}
const r = playScript(L.level, L.cells, script); console.log('playScript (tests/lib/run.mjs, no film delays): home', r.state.home, 'lost', r.state.lost, 'accepted', r.accepted.join(''));
for (const d of [0.3, 0.6, 1]) { const row = script.map((a, i) => { const dl = script.map(() => 0); dl[i] = d; const q = playScript(L.level, L.cells, script, dl); return a.key + ':' + q.state.home; }); console.log('one tap late by', d, 's:', row.join(' ')); const all = playScript(L.level, L.cells, script, script.map(() => d)); console.log('   all late by', d, ': home', all.state.home); }
