// Fairness sweep: what happens when one of the demo's taps lands somewhere else?
//
// Usage: node tests/sweep.mjs [critter folder] --level <name> [--job <key or job>] [--step 5] [--spare] [--json FILE] [--all]
//
// For each job tap in levels/<name>/demo.js, one at a time, that job is given instead to the first walker that reaches each
// position along the ground (bins of --step units, each walking direction), and the rest of the demo carries on where its
// conditions still fire. Guards are released when only guards are left (and, once, when the band is stuck). A demo tap
// counts as made only if the rules accept it. No moved job is given once the game has said it is stuck.
// Positions come from where walkers go in the demo, and in the demo with this tap and the later ones held back.
// Each position is tried twice: "early" (the first walker ever to get there) and "turn" (only once the demo's earlier
// job taps have been made). Rows that come out the same are printed once.
//
// all     all ten home            pass    at least `need` home
// stuck   no way on (not lost)    lost    too many died (how, and about where)
// timed out  the run reached its time limit with lemmings still on the move
// demo could not go on   not passed, and a tap of the demo's own was refused and never got made
// refused the game said no and kept the job (the rule's words)
// not reached   a walker only gets there after the game has said it is stuck, so the job was not given
//
// --spare: for every stuck, lost or timed out try, is there a way back? The demo's own tap is tried, then a second give of the same job
// at every position. "spare n" = n positions win with the one left; "spare demo" = the demo's own tap still wins;
// "no spare" = none of that job left; "spare 0" = one left but no place for it wins.
// --all: print every merged row; without it, long "all home" and "refused" rows are still printed (they are short).
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const args = process.argv.slice(2);
const opt = {level: 'turn-back', job: null, step: 5, json: null, spare: false};
let root = '/home/claude/work/critter';
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--level') opt.level = args[++i];
  else if (a === '--job') opt.job = args[++i];
  else if (a === '--step') opt.step = Number(args[++i]);
  else if (a === '--json') opt.json = args[++i];
  else if (a === '--spare') opt.spare = true;
  else if (a === '--all') continue;
  else if (a.startsWith('--')) { console.error('unknown option ' + a); process.exit(2); }
  else root = path.resolve(a);
}
const R = await import(pathToFileURL(path.join(root, 'engine/rules.js')).href);
const dir = path.join(root, 'levels', opt.level);
const level = JSON.parse(fs.readFileSync(path.join(dir, 'level.json'), 'utf8'));
const cells = new Uint8Array(fs.readFileSync(path.join(dir, 'mask.bin')));
const script = (await import(pathToFileURL(path.join(dir, 'demo.js')).href)).default;

const FRAME = 1 / 30, LIMIT = 400, YB = 12;
const posKey = (b) => b.dir + ',' + Math.floor(b.x / opt.step) + ',' + Math.round(b.y / YB);

// One game. held: the script indices not to use. moved: gives to make elsewhere, in order, each {job, key, after: [indices]}.
// visit: called for every walker on every frame.
function run({held = new Set(), moved = [], visit = null}) {
  const s = R.createGame(level, cells);
  s.script = {};
  const deaths = [];
  s.emit = (type, d) => { if (type === 'lost') deaths.push({how: d.how, x: Math.round(d.x), y: Math.round(d.y)}); };
  const sent = new Array(script.length).fill(false);
  let m = 0, atStuck = null, saidStuck = false, late = null;      // late: where the next moved job would have gone
  const given = [], turnedDown = new Set();            // demo taps the rules refused and have not taken since
  while (!s.over && !s.hopeless && s.time < LIMIT) {
    if (m < moved.length) {
      const mv = moved[m];
      if (mv.after.every((i) => sent[i])) {
        const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && posKey(l) === mv.key);
        if (b && saidStuck) late ||= {x: Math.round(b.x), y: Math.round(b.y), dir: b.dir, t: +s.time.toFixed(1)};
        else if (b) {
          const at = {x: Math.round(b.x), y: Math.round(b.y), dir: b.dir, t: +s.time.toFixed(1)};
          if (!R.give(s, b, mv.job)) return {s, deaths, refused: s.refusal.text, at, reached: true};
          given.push(at);
          m++;
        }
      }
    }
    for (let i = 0; i < script.length; i++) {
      const a = script[i];
      if (sent[i] || held.has(i)) continue;
      const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s));
      if (!b) continue;
      if (a.release ? R.release(s, b) : R.give(s, b, a.job)) { sent[i] = true; turnedDown.delete(i); }
      else turnedDown.add(i);
    }
    if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    R.step(s, FRAME);
    if (visit) for (const b of s.lems) if (b.alive && b.state === 'walk' && !b.aim) visit(b);
    if (s.stuck) {
      saidStuck = true;
      const guards = s.lems.filter((b) => b.alive && b.state === 'guard');
      if (atStuck || !guards.length) break;
      atStuck = {home: s.home, lost: s.lost, deaths: deaths.slice()};
      for (const b of guards) R.release(s, b);
    }
    if (s.passed && s.time - s.homeAt > 90) break;
  }
  const timedOut = !s.over && !s.hopeless && !s.stuck && !atStuck && s.time >= LIMIT;
  return {s, deaths, given, atStuck, late, timedOut, demoHalted: turnedDown.size > 0, reached: m >= moved.length};
}

function classify(r) {
  if (r.refused) return {cls: 'refused', reason: r.refused, home: 0, lost: 0, deaths: []};
  let {home, lost} = r.s, deaths = r.deaths;
  // releasing the guards on "stuck" is only a way out if it ends in a pass; its drownings are not the tap's fault
  if (r.atStuck && home < level.need) ({home, lost, deaths} = r.atStuck);
  const cls = home === level.total ? 'all' : home >= level.need ? 'pass' : r.demoHalted ? 'demo could not go on' :
    level.total - lost < level.need ? 'lost' : r.timedOut ? 'timed out' : 'stuck';
  return {cls, home, lost, deaths};
}

function deathText(deaths) {
  const by = new Map();
  for (const d of deaths) {
    const e = by.get(d.how) || by.set(d.how, {n: 0, ...d}).get(d.how);
    e.n++;
  }
  return [...by.values()].map((e) => e.n + ' ' + e.how + ' at ' + e.x + ',' + e.y).join(', ');
}

// every position walkers reach, when the taps from index `from` on are held back (and in the whole demo)
function positions(from) {
  const seen = new Map();
  const visit = (b) => { const k = posKey(b); if (!seen.has(k)) seen.set(k, {key: k, x: b.x, y: Math.round(b.y), dir: b.dir}); };
  run({visit});
  run({visit, held: new Set(script.map((a, i) => (!a.release && i >= from ? i : -1)).filter((i) => i >= 0))});
  return [...seen.values()].sort((a, b) => a.dir - b.dir || a.x - b.x || a.y - b.y);
}

function spareCheck(mv, spots, earlier) {
  if (process.env.OTHER) {
    for (const p of spots) {
      const r = run({held: new Set([mv.i]), moved: [mv, {job: process.env.OTHER, key: p.key, after: [0]}]});
      if (r.reached && !r.refused && ['all', 'pass'].includes(classify(r).cls)) return 'other ok';
    }
    return 'other none';
  }
  if (level.jobs[script.find((a) => a.key === mv.tap).job] < 2) return 'no spare';
  const demo = run({moved: [mv]});
  if (['all', 'pass'].includes(classify(demo).cls)) return 'spare demo';
  let n = 0;
  for (const p of spots) {
    const r = run({held: new Set([mv.i]), moved: [mv, {job: mv.job, key: p.key, after: earlier}]});
    if (r.reached && !r.refused && ['all', 'pass'].includes(classify(r).cls)) n++;
  }
  return 'spare ' + n;
}

const started = Date.now();
const base = classify(run({}));
console.log(opt.level + ': need ' + level.need + ' of ' + level.total + ', jobs ' +
  Object.entries(level.jobs).filter((e) => e[1]).map((e) => e.join(' ')).join(', ') + '; the demo: ' + base.cls + ' (' + base.home + ' home)');

const rows = [];
for (let i = 0; i < script.length; i++) {
  const a = script[i];
  if (a.release || (opt.job && a.key !== opt.job && a.job !== opt.job)) continue;
  const earlier = script.map((e, j) => (j < i && !e.release ? j : -1)).filter((j) => j >= 0);
  const spots = positions(i);
  const mine = [];
  for (const p of spots) {
    let first = null;
    for (const [mode, after] of earlier.length ? [['turn', earlier], ['early', []]] : [['turn', []]]) {
      const mv = {tap: a.key, i, job: a.job, key: p.key, after};
      const r = run({held: new Set([i]), moved: [mv]});
      // a position nobody got to is left out; one reached only after "stuck" is shown as such
      if (!r.reached && !r.late) continue;
      const c = r.reached ? classify(r) : {cls: 'not reached', home: 0, lost: 0, deaths: []};
      const at = !r.reached ? r.late : r.refused ? r.at : r.given[0];
      const row = {level: opt.level, tap: a.key, job: a.job, mode, dir: at.dir, x: at.x, y: at.y, ...c, deaths: deathText(c.deaths), t: at.t};
      if (first && first.x === row.x && first.y === row.y && first.cls === row.cls && first.home === row.home && first.reason === row.reason) continue;
      if (opt.spare && (process.env.OTHER ? ['lost'] : ['stuck', 'lost', 'timed out']).includes(c.cls)) row.spare = spareCheck(mv, spots, earlier);
      if (!first) first = row;
      mine.push(row);
    }
  }
  rows.push(...mine);

  // merge neighbours that came out the same
  const label = (r) => r.cls + (r.cls === 'refused' ? ': ' + r.reason : r.cls === 'all' || r.cls === 'not reached' ? '' : ' ' + r.home + ' home' +
    (r.deaths ? ' (' + r.deaths.replace(/ at [-\d]+,[-\d]+/g, '') + ')' : '')) + (r.spare ? ' [' + r.spare.replace(/spare \d{1,}$/, (s) => (s === 'spare 0' ? s : 'spare ok')) + ']' : '');
  const chains = [];
  for (const r of mine.slice().sort((p, q) => p.dir - q.dir || p.x - q.x)) {
    const l = (r.mode === 'early' ? 'early ' : '') + label(r);
    const c = chains.find((o) => o.dir === r.dir && o.l === l && r.x - o.x1 <= opt.step * 1.7 && Math.abs(r.y - o.y1) <= 14);
    if (c) { c.x1 = r.x; c.y1 = r.y; c.deaths ||= r.deaths; }
    else chains.push({dir: r.dir, l, x0: r.x, x1: r.x, y0: r.y, y1: r.y, deaths: r.deaths});
  }
  console.log('\n' + a.key + ' (' + a.job + '): ' + mine.length + ' tries');
  for (const c of chains.sort((p, q) => q.dir - p.dir || p.y0 - q.y0 || p.x0 - q.x0))
    console.log('  ' + (c.dir > 0 ? 'right' : 'left ') + '  x ' + (c.x0 + '-' + c.x1).padEnd(8) + ' y ' + String(c.y0 === c.y1 ? c.y0 : c.y0 + '..' + c.y1).padEnd(9) +
      ' ' + c.l + (c.deaths && c.l.includes('home (') ? '  first: ' + c.deaths : ''));
  const n = {};
  for (const r of mine) n[r.cls] = (n[r.cls] || 0) + 1;
  console.log('  total: ' + Object.entries(n).map((e) => e.join(' ')).join(', '));
}
console.error(((Date.now() - started) / 1000).toFixed(1) + ' s');
if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(rows, null, 1) + '\n');
