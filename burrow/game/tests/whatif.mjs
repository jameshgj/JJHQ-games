// engine/whatif.js against the rules alone, no page: node tests/whatif.mjs
// (TAPS S1, G4, G5: the guard's walk is recommended only where it loses nobody; the card waits while a job can be given.)
import fs from 'node:fs';
import * as rules from '../engine/rules.js';
import {nextTap} from '../engine/replay.js';
import {copy, couldGive, safeToRelease} from '../engine/whatif.js';

const root = new URL('../levels/', import.meta.url);
let fails = 0, n = 0;
const check = (ok, what) => { n++; if (!ok) fails++; console.log((ok ? 'ok   ' : 'FAIL ') + what); };
const DT = 1 / 60;

async function game(name) {
  const level = JSON.parse(fs.readFileSync(new URL(name + '/level.json', root))), cells = new Uint8Array(fs.readFileSync(new URL(name + '/mask.bin', root)));
  const script = (await import(new URL(name + '/demo.js', root))).default;
  const state = rules.createGame(level, cells, () => {}, {script: {}});
  return {state, script};
}
// play the level's own solution, without its release, until `until` is true
function play({state, script}, until, most = 400) {
  const steps = script.filter((s) => !s.release);
  while (!until(state) && state.time < most && !state.over) {
    rules.step(state, DT);
    for (let t = nextTap(state, steps); t; t = nextTap(state, steps)) rules.give(state, t.b, t.job);
  }
  return until(state);
}
const guards = (s) => s.lems.filter((b) => b.alive && b.state === 'guard');
const fingerprint = (s) => JSON.stringify([s.time, s.home, s.lost, s.stuck, s.say, s.counts, s.refusal, s.lems, [...s.seen].length]) +
  ['solid', 'wood', 'dug', 'stair'].map((k) => s.grid[k].reduce((a, v, i) => (v ? (a * 31 + i) % 1000000007 : a), 0)).join();
const timed = (f, times = 5) => { const ms = []; let r; for (let i = 0; i < times; i++) { const t0 = performance.now(); r = f(); ms.push(performance.now() - t0); } ms.sort((a, b) => a - b); return {r, first: ms, mid: ms[times >> 1].toFixed(1), max: ms[times - 1].toFixed(1)}; };

// The band held between two guards, one before the water and one at the drop: sending either walking loses lemmings.
const HOLD = {'long-way-round': [196, 208], 'hold-the-line': [312, 322], 'home-before-dark': [196, 208]};
for (const [name, [x0, x1]] of Object.entries(HOLD)) {
  const g = await game(name);
  g.script = [{key: 'water', job: 'guard', when: (b) => b.id === 0 && b.state === 'walk' && b.dir > 0 && b.x >= x0 && b.x < x1}, g.script.find((s) => s.key === 'guard')];
  play(g, (s) => guards(s).length === 2);
  for (let i = 0; i < 30 / DT; i++) rules.step(g.state, DT);
  const gs = guards(g.state), before = fingerprint(g.state);
  const w = gs.map((b) => timed(() => safeToRelease(g.state, b.id))), c = timed(() => couldGive(g.state));
  check(gs.length === 2 && g.state.stuck && g.state.lost === 0, name + ': two guards hold the band, stuck after 30 s, nobody lost');
  check(w.every((a) => a.r === false), name + ': neither guard is safe to send walking (' + w.map((a) => a.mid + ' ms').join(', ') + ')');
  check(c.r === true, name + ': a job can still be given (' + c.mid + ' ms)');
  check(fingerprint(g.state) === before, name + ': neither question touched the game');
}
// the quick answer is the same as running all 120 seconds, at many moments of the levels' own solutions, one guard or two
{
  let asked = 0, safe = 0, differ = [];
  for (const name of ['hold-the-line', 'long-way-round', 'home-before-dark', 'stand-guard', 'turn-back', 'level1', 'break-the-fall', 'step-by-step', 'under-the-pond']) {
    const g = await game(name);
    const steps = g.script.filter((s) => !s.release);
    while (g.state.time < 90 && !g.state.over) {
      rules.step(g.state, DT);
      for (let t = nextTap(g.state, steps); t; t = nextTap(g.state, steps)) rules.give(g.state, t.b, t.job);
      if (Math.round(g.state.time / DT) % 150) continue;        // every 2.5 s
      for (const b of guards(g.state)) {
        const quick = safeToRelease(g.state, b.id), long = copy(g.state), alive = long.lems.filter((l) => l.alive && l.state !== 'dead');
        long.stuckCheck = Infinity;
        rules.release(long, long.lems.find((l) => l.id === b.id));
        for (let t = 0; t < 120 && !long.over; t += 0.05) rules.step(long, 0.05);
        const full = !alive.some((l) => l.state === 'dead');
        asked++; if (full) safe++;
        if (quick !== full) differ.push(name + ' t=' + g.state.time.toFixed(1) + ' guard ' + b.id + ' quick=' + quick);
      }
    }
  }
  check(!differ.length, 'the quick answer is the 120-second answer: ' + asked + ' asked, ' + safe + ' safe, ' + differ.length + ' differ ' + differ.slice(0, 5).join('; '));
}
// Stand Guard, tunnelled through: the guard's walk is safe
{
  const g = await game('stand-guard');
  play(g, (s) => s.script.tunnel && s.lems.every((b) => !b.alive || b.state !== 'tunnel') && s.spawned >= s.level.total);
  for (let i = 0; i < 25 / DT; i++) rules.step(g.state, DT);
  const gs = guards(g.state), before = fingerprint(g.state);
  check(gs.length === 1, 'stand-guard: one guard standing (' + gs.length + ')');
  const w = timed(() => safeToRelease(g.state, gs[0].id));
  check(w.r === true, 'stand-guard after the tunnel: safe to send walking (' + w.mid + ' ms, most ' + w.max + ')');
  check(fingerprint(g.state) === before, 'stand-guard: the question did not touch the game');
  Object.keys(g.state.counts).forEach((k) => { g.state.counts[k] = 0; });
  check(couldGive(g.state) === false, 'stand-guard with empty tray: nothing can be given');
  // the dearest "no": every job in hand and nobody able to take it is rare; ask with all five to see the cost
  Object.keys(g.state.counts).forEach((k) => { g.state.counts[k] = k === 'climb' || k === 'glide' || k === 'guard' ? 0 : 5; });
  const c = timed(() => couldGive(g.state));
  console.log('     couldGive with dig, tunnel, slant and build in the tray: ' + c.r + ', ' + c.mid + ' ms');
}
// Level 10 with the band across and the guard's walk safe: the dearest kind, and the one the brief asks the cost of
{
  const g = await game('home-before-dark');
  play(g, (s) => guards(s).length === 1);
  for (let i = 0; i < 40 / DT; i++) rules.step(g.state, DT);
  const id = guards(g.state)[0].id, w = timed(() => safeToRelease(g.state, id), 25);
  check(w.r === true, 'home-before-dark, band across: safe (' + w.mid + ' ms in the middle of 25, first five ' + w.first.slice(0, 5).map((m) => m.toFixed(1)) + ', most ' + w.max + ')');
}
console.log(n + ' checks, ' + (n - fails) + ' pass, ' + fails + ' fail');
process.exitCode = fails ? 1 : 0;
