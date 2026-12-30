// probe.mjs <level> [--stage k] [--budget N]
// For every job, every stretch of floor the band reaches (4 unit bins, each way): give the job there, then search
// for a way to still get `need` home with the jobs left. --stage k: the first k actions of demo.js are played first.
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
const {createGame, step, give, release, createRandom} = await import(C + 'engine/rules.js');
const args = process.argv.slice(2), name = args[0];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const BUDGET = +opt('budget', 500), BIN = +opt('bin', 4), ONLY = opt('job', null);
const dir = C + 'levels/' + name + '/';
const level = JSON.parse(fs.readFileSync(dir + 'level.json'));
const cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
const script = (await import(dir + 'demo.js')).default;
const DT = 1 / 30;

function clone(s) {
  const grid = {...s.grid, solid: s.grid.solid.slice(), wood: s.grid.wood.slice(), dug: s.grid.dug.slice()};   // hard, water and earth never change
  const lems = s.lems.map((b) => ({...b, aim: b.aim && {...b.aim}}));
  return {...s, grid, lems, counts: {...s.counts}, seen: new Set(s.seen), used: new Set(s.used), emit: () => {}};
}
function fresh() { const s = createGame(level, cells); s.used = new Set(); return s; }
function demoTaps(s, limit = 99) {
  for (let i = 0; i < script.length; i++) {
    const a = script[i];
    if (s.used.has(i) || s.used.size >= limit) continue;
    if (!a.release && s.counts[a.job] <= 0) continue;
    const b = s.lems.find((x) => x.alive && (!a.release || x.state === 'guard') && a.when(s.loose ? new Proxy(x, {get: (o, k) => (k === 'id' ? (o.state === 'walk' ? 0 : -1) : o[k])}) : x, s));
    if (b && s.loose && b.state !== 'walk' && !a.release) continue;
    if (b && (a.release ? release(s, b) : give(s, b, a.job))) s.used.add(i);
  }
}
const releaseAll = (s) => { for (const b of s.lems) if (b.alive && b.state === 'guard') release(s, b); };
// run on with the designer's remaining taps (if demo) and guards sent home when nothing else moves
function playOut(s, demo) {
  let homeAt = s.time, home = s.home, released = 0;
  const end = s.time + 300;
  while (!s.over && s.time < end) {
    if (demo) demoTaps(s);
    step(s, DT);
    if (s.passed) return true;
    if (s.home > home) { home = s.home; homeAt = s.time; }
    if (s.guardsOnly || s.stuck || s.time - homeAt > 90) {
      if (s.lems.some((b) => b.alive && b.state === 'guard') && released < 3) { releaseAll(s); released++; homeAt = s.time; }
      else if (s.stuck || s.time - homeAt > 90) break;
    }
  }
  return s.home >= level.need;
}
const jobsOf = () => Object.keys(level.jobs).filter((j) => level.jobs[j] > 0);
const rnd = createRandom(11);

// can `need` still get home from s? first the designer's remaining taps, then idle, then a best-first search of extra taps
function recover(s0) {
  if (playOut(clone(s0), true)) return 'demo';
  if (playOut(clone(s0), false)) return 'idle';
  for (const undo of [false, true]) for (const loose of [false, true]) {      // undo: tapping the new guard sends it on. loose: any walker does a named lemming's part
    const v = clone(s0); v.loose = loose; if (undo) releaseAll(v); if (playOut(v, true)) return 'found';
  }
  let sims = 0, snaps = 0;
  const queue = [], tried = new Set();
  // a queued try is a snapshot (shared) plus one action, copied only when it is run: memory stays small
  const expand = (s, depth) => {
    const t = clone(s), end = t.time + 45;
    let k = 0;
    while (!t.over && t.time < end && queue.length < 900 && snaps < 160) {
      step(t, DT); k++;
      if (k % 8) continue;
      let snap = null;
      for (const b of t.lems) {
        if (!b.alive) continue;
        const acts = [];
        if (b.state === 'walk' && !b.aim) for (const j of jobsOf()) if (t.counts[j] > 0) acts.push(j);
        if (b.state === 'guard') acts.push('release');
        for (const j of acts) {
          const key = depth + j + ':' + Math.floor(b.x / 10) + ',' + Math.floor(b.y / 12) + ',' + b.dir + ',' + Object.values(t.counts).join('') + ',' + Math.floor((t.time - s0.time) / 15);
          if (tried.has(key)) continue;
          tried.add(key);
          if (!snap) { snap = clone(t); snap.refs = 0; snaps++; }
          snap.refs++;
          queue.push({snap, id: b.id, j, depth: depth + 1, pri: depth + rnd() * 2.5});
        }
      }
    }
  };
  expand(s0, 0);
  while (queue.length && sims < BUDGET) {
    let best = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].pri < queue[best].pri) best = i;
    const n = queue.splice(best, 1)[0];
    if (--n.snap.refs === 0) snaps--;
    const u = clone(n.snap), c = u.lems[n.id];
    if (n.j === 'release' ? !release(u, c) : !give(u, c, n.j)) continue;
    sims++;
    if (playOut(clone(u), true)) return 'found';
    if (n.depth < 4) expand(u, n.depth);
  }
  return null;
}

const stage = +opt('stage', 0);
const base = fresh();
while (base.used.size < stage && base.time < 300 && !base.over) { demoTaps(base, stage); step(base, DT); }
const seen = new Set(), rows = [];
const jobs = jobsOf().filter((j) => !ONLY || j === ONLY);
const t = clone(base), end = t.time + 90;
let k = 0;
while (!t.over && t.time < end) {
  step(t, DT);
  if (++k % 2) continue;
  for (const b of t.lems) {
    if (!b.alive || b.state !== 'walk' || b.aim) continue;
    const bin = Math.floor(b.x / BIN);
    for (const j of jobs) {
      if (t.counts[j] <= 0) continue;
      const key = j + ',' + bin + ',' + Math.round(b.y / 10) + ',' + b.dir;
      if (seen.has(key)) continue;
      seen.add(key);
      const u = clone(t), x = Math.round(b.x), y = Math.round(b.y), d = b.dir;
      if (!give(u, u.lems[b.id], j)) { rows.push({j, x, y, d, r: 'refused'}); continue; }
      rows.push({j, x, y, d, r: recover(u) || 'LOST'});
    }
  }
}
console.log('PROBE ' + name + ', after ' + stage + ' demo actions. ' + rows.length + ' places. jobs left ' + JSON.stringify(Object.fromEntries(Object.entries(base.counts).filter(([, c]) => c))));
for (const j of jobs) {
  const r = rows.filter((x) => x.j === j), n = (v) => r.filter((x) => x.r === v).length;
  console.log(j + ': ' + r.length + ' places; still winnable ' + (n('demo') + n('idle') + n('found')) + ', refused (not spent) ' + n('refused') + ', NOT WINNABLE ' + n('LOST'));
  const groups = new Map();
  for (const x of r) { const key = 'y=' + Math.round(x.y / 10) * 10 + ' ' + (x.d > 0 ? 'right' : 'left '); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(x); }
  for (const [key, list] of groups) {
    list.sort((a, b) => a.x - b.x);
    const out = []; let cur = null;
    for (const x of list) { const v = x.r === 'demo' || x.r === 'idle' || x.r === 'found' ? 'ok' : x.r; if (cur && cur.v === v && x.x - cur.b <= BIN + 3) cur.b = x.x; else out.push(cur = {v, a: x.x, b: x.x}); }
    console.log('   ' + key + '  ' + out.map((g) => g.a + '-' + g.b + ' ' + g.v).join(', '));
  }
}
