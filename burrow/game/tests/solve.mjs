// Proves and scores a level by playing it through engine/rules.js, with no browser.
//
// Usage: node tests/solve.mjs <level> report [--seconds 60] [--sims N] [--seed 1]
//   <level>      a folder under levels/ holding level.json, mask.bin and demo.js
//   --sims N     how many simulations the search for other wins may use (exactly repeatable)
//   --seconds S  used only without --sims: a quick calibration turns S into a number of simulations,
//                rounded to 1, 2 or 5 times a power of ten. Pin --sims to repeat a report exactly.
//   --seed       seeds every random choice
// Prints at most 30 lines and writes the same facts to tests/reports/<level>.json.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createRandom, JOB_KEYS} from '../engine/rules.js';
import {playScript, playIdle, playPlan, createTrace, DT} from './lib/run.mjs';
import {search, jobSet} from './lib/search.mjs';

const DELAYS = [0.25, 0.5, 1, 2, 3, 5];
const SLOPPY = [0.5, 1, 2], RUNS = 200, IDLE = 180;

function fail(msg) { console.error(msg); process.exit(1); }
const args = process.argv.slice(2);
const opts = {seconds: 60, sims: null, seed: 1}, words = [];
for (let i = 0; i < args.length; i++) {
  if (!args[i].startsWith('--')) { words.push(args[i]); continue; }
  const k = args[i].slice(2), v = Number(args[++i]);
  if (!(k in opts) || !Number.isFinite(v)) fail('bad option --' + k);
  opts[k] = v;
}
const [name, command] = words;
if (!name || command !== 'report') fail('usage: node tests/solve.mjs <level> report [--seconds 60] [--sims N] [--seed 1]');

const dir = new URL('../levels/' + name + '/', import.meta.url);
const level = JSON.parse(fs.readFileSync(new URL('level.json', dir), 'utf8'));
const cells = new Uint8Array(fs.readFileSync(new URL('mask.bin', dir)));
const script = (await import(new URL('demo.js', dir).href)).default;

const secs = (x) => x.toFixed(1) + ' s';
const lines = [];
const say = (s) => lines.push(s);

// ---- 1. the designer's solution
const base = playScript(level, cells, script);
const usedJobs = script.filter((a, i) => base.accepted[i] && !a.release).map((a) => ({job: a.job}));
const releases = script.filter((a, i) => base.accepted[i] && a.release).length;
const usage = JOB_KEYS.filter((j) => (level.jobs[j] ?? 0) > 0)
  .map((j) => j + ' ' + usedJobs.filter((a) => a.job === j).length + '/' + level.jobs[j]).join(', ');
let simWins = null;
try {
  const out = execFileSync(process.execPath, [fileURLToPath(new URL('sim.mjs', import.meta.url)), name],
    {encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000});
  simWins = JSON.parse(out.trim().split('\n').pop()).passed;
} catch { /* sim.mjs could not run; reported below */ }
const problems = [];
script.forEach((a, i) => {
  if (!base.sent[i]) problems.push(a.key + ' never due');
  else if (!base.accepted[i]) problems.push(a.key + ' refused');
});
say(name + ': need ' + level.need + ' of ' + level.total + ', seed ' + opts.seed);
say('1. DESIGNER: ' + (base.won ? 'PASSES' : 'DOES NOT PASS') + ', home ' + base.state.home + ' of ' + level.total + ', lost ' + base.state.lost +
  ', game time ' + secs(base.state.time) + (problems.length ? ' (' + problems.join(', ') + ')' : ''));
say('   jobs used/given: ' + usage + (releases ? ', guards sent walking ' + releases : ''));
// every tap late by the same amount
const allLate = [0.5, 1].map((d) => {
  const x = playScript(level, cells, script, new Float64Array(script.length).fill(d), 600);
  return {delay: d, passed: x.won, home: x.state.home};
});
say('   every tap late: ' + allLate.map((a) => a.delay + ' s ' + (a.passed ? 'passes' : 'FAILS') + ', home ' + a.home).join('; '));
if (!base.won && simWins) say('   FINDING: tests/sim.mjs wins this level but a plain player following demo.js does not.');
if (simWins === null) say('   note: tests/sim.mjs did not run for this level.');

// If the solution fails when tapped instantly, look for the reaction time it was written for.
let reaction = 0;
let winTime = base.won ? base.state.time : 0;
let winRun = base.won ? base : null;          // the designer's solution as it actually wins
for (let i = 1; !base.won && !reaction && i <= 30; i++) {
  const x = playScript(level, cells, script, new Float64Array(script.length).fill(i / 20), 240);
  if (x.won) { reaction = i / 20; winTime = x.state.time; winRun = x; }
}
if (!base.won) say(reaction ? '   FINDING: it does win when every tap comes ' + reaction + ' s after its `when` (the `when`s open too early).'
  : '   no single reaction time up to 1.5 s makes it win either.');

// a delayed game is given up on well after the solution should have ended
const cutoff = Math.max(IDLE, winTime * 1.5);

// ---- 2. no input
const idle = playIdle(level, cells, IDLE);
const idleWon = idle.passed;
say('2. NO INPUT: home ' + idle.home + ', lost ' + idle.lost + ', ' +
  (idle.over || idle.hopeless ? 'level lost or ended at ' + secs(idle.time) : 'still running at ' + IDLE + ' s') +
  (idleWon ? '  ** BROKEN: won with no input **' : ''));

// ---- 3. how late can each tap be
const late = script.map((a, i) => {
  const runs = DELAYS.map((d) => {
    const delay = new Float64Array(script.length).fill(reaction);
    delay[i] += d;
    return playScript(level, cells, script, delay, cutoff);
  });
  const wins = runs.map((r) => r.won);
  let safeAll = 0;                               // and every one up to here gets all home
  while (safeAll < DELAYS.length && runs[safeAll].all) safeAll++;
  let safe = 0;                                  // every tested delay up to here wins
  while (safe < DELAYS.length && wins[safe]) safe++;
  const last = wins.lastIndexOf(true);
  return {key: a.key, job: a.release ? 'release' : a.job, wins, safe: safe ? DELAYS[safe - 1] : 0, longest: last < 0 ? 0 : DELAYS[last],
    homes: runs.map((r) => r.state.home), safeAll: safeAll ? DELAYS[safeAll - 1] : 0};
});
const tightest = late.length ? late.reduce((a, b) => (b.safe < a.safe ? b : a)) : null;
const windowText = (t) => (t.safe ? t.safe + ' s' : 'under ' + DELAYS[0] + ' s');
say('3. LATE TAPS (delays tried ' + DELAYS.join(' ') + ' s; o wins, x fails)');
if (!base.won) say(reaction ? '   measured on top of a ' + reaction + ' s reaction on every tap, since instant taps lose'
  : '   the undelayed solution does not win, so these mean little');
const room3 = 8;
const shown = late.length <= room3 ? late : [...late].sort((a, b) => a.safe - b.safe).slice(0, room3);
for (const t of shown)
  say('   ' + (t.key + ' (' + t.job + ')').padEnd(18) + t.wins.map((w) => (w ? 'o' : 'x')).join('') +
    '  longest winning ' + (t.longest ? t.longest + ' s' : 'none') +
    (t.longest > t.safe ? ' (but fails sooner; safe ' + (t.safe ? 'to ' + t.safe + ' s' : 'under ' + DELAYS[0] + ' s') + ')' : ''));
if (late.length > shown.length) say('   (' + (late.length - shown.length) + ' looser actions are in the JSON)');
const tightAll = late.length ? late.reduce((a, b) => (b.safeAll < a.safeAll ? b : a)) : null;
if (tightest) say('   tightest: ' + tightest.key + ', safe window ' + windowText(tightest) +
  '; tightest for all ' + level.total + ': ' + tightAll.key + ', ' + windowText({safe: tightAll.safeAll}));

// ---- 4. a sloppy player
const rnd4 = createRandom(opts.seed * 7919 + 4);
const sloppy = SLOPPY.map((D) => {
  let won = 0, home = 0, all = 0;
  const delay = new Float64Array(script.length);
  for (let r = 0; r < RUNS; r++) {
    for (let i = 0; i < delay.length; i++) delay[i] = rnd4() * D;
    const x = playScript(level, cells, script, delay, cutoff);
    won += x.won; all += x.all; home += x.state.home;
  }
  return {D, runs: RUNS, share: won / RUNS, shareAll: all / RUNS, home: home / RUNS};
});
say('4. SLOPPY PLAYER (' + RUNS + ' runs each): ' +
  sloppy.map((s) => 'D=' + s.D + ' s passed ' + Math.round(s.share * 100) + '%, all home ' + Math.round(s.shareAll * 100) +
    '%, mean home ' + s.home.toFixed(2)).join('; '));

// ---- 5. other ways to win
const limit = Math.min(IDLE, Math.max(120, winTime * 1.5));
let sims = opts.sims;
if (sims === null) {
  const trace = createTrace(level, limit);
  playPlan(level, cells, [], limit, trace);
  const t0 = performance.now();
  for (let i = 0; i < 20; i++) playPlan(level, cells, [], limit, trace);
  const raw = opts.seconds * 1000 / ((performance.now() - t0) / 20);
  const p = 10 ** Math.floor(Math.log10(Math.max(1, raw)));
  sims = (raw / p >= 5 ? 5 : raw / p >= 2 ? 2 : 1) * p;
}
sims = Math.max(0, Math.floor(sims));
const t0 = performance.now();
const found = search(level, cells, sims, createRandom(opts.seed * 7919 + 5), limit);
// speed goes to stderr so that the report itself stays the same from run to run
console.error('search: ' + found.sims + ' sims, ' + (found.sims / ((performance.now() - t0) / 1000)).toFixed(0) + ' per second');

const step2 = (k) => +(k * DT).toFixed(2);
const planText = (p) => p.map((a) => a.job + ' #' + a.id + ' @' + step2(a.k)).join(', ');
const cheapest = found.wins[0] || null;
const designerJobs = winRun ? winRun.accepted.filter((ok, i) => ok && !script[i].release).length : null;
const fewer = !!cheapest && designerJobs !== null && cheapest.used.length < designerJobs;
const sets = found.wins.map((w) => jobSet(w.used));
say('5. OTHER WINS (' + found.sims + ' sims, demo.js not used): ' +
  (cheapest ? sets.length + ' distinct job sets win (' + found.winningRuns + ' winning runs)' : 'no win found'));
if (cheapest) {
  say('   sets, cheapest first: ' + sets.slice(0, 6).join(' | ') + (sets.length > 6 ? ' | ...' : ''));
  say('   cheapest plan (' + cheapest.used.length + (cheapest.used.length === 1 ? ' job' : ' jobs') + ', home ' + cheapest.home + ', ends ' + secs(cheapest.time) + '; job #lemming @seconds):');
  for (let i = 0; i < cheapest.used.length; i += 5) {
    if (i === 20) { say('     ... rest in the JSON'); break; }
    say('     ' + planText(cheapest.used.slice(i, i + 5)));
  }
  say('   fewer jobs than the designer\'s ' + (designerJobs ?? '?') + ': ' + (fewer ? 'YES' : designerJobs === null ? 'cannot tell' : 'none found'));
}
say('   most home by any searched plan: ' + found.mostHome + ' (searched plans give jobs only, no guard is sent walking)');
say('   Finding nothing does not prove there is nothing.');

// ---- 6. summary
const d1 = sloppy.find((s) => s.D === 1);
const summary = 'cheapest known win ' + (cheapest ? cheapest.used.length + (cheapest.used.length === 1 ? ' job (' : ' jobs (') + jobSet(cheapest.used) + ')' : 'none found') +
  '; tightest tap ' + (tightest ? tightest.key + ' ' + windowText(tightest) : 'n/a') + (reaction ? ' (after ' + reaction + ' s)' : '') +
  '; passed at D=1: ' + Math.round(d1.share * 100) + '%, all home ' + Math.round(d1.shareAll * 100) + '%';
say('6. SUMMARY: ' + summary);
console.log(lines.slice(0, 30).join('\n'));

const out = new URL('reports/', import.meta.url);
fs.mkdirSync(out, {recursive: true});
const plan = (w) => ({jobs: jobSet(w.used), home: w.home, time: +w.time.toFixed(3),
  actions: w.used.map((a) => ({t: step2(a.k), step: a.k, id: a.id, job: a.job}))});
fs.writeFileSync(new URL(name + '.json', out), JSON.stringify({
  level: name, seed: opts.seed, need: level.need, total: level.total,
  designer: {won: base.won, allHome: base.all, releases, allLate, home: base.state.home, lost: base.state.lost, time: +base.state.time.toFixed(3),
    jobsUsed: usedJobs.length, jobs: jobSet(usedJobs), problems, simMjsWins: simWins},
  reactionNeeded: reaction,
  noInput: {won: idleWon, home: idle.home, lost: idle.lost, ended: idle.over, time: +idle.time.toFixed(3)},
  lateTaps: {onTopOf: reaction, delays: DELAYS, actions: late, tightest: tightest && tightest.key},
  sloppy,
  search: {sims: found.sims, winningRuns: found.winningRuns, mostHome: found.mostHome, fewerThanDesigner: fewer,
    jobSets: sets, cheapest: cheapest && plan(cheapest), wins: found.wins.map(plan)},
  summary
}, null, 1) + '\n');
