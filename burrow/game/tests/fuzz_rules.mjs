// A messy player in the simulator: random jobs on random lemmings at random times, jobs with none left, jobs on guards,
// fallers and lemmings going home, releases, bursts of many actions in one step, long stretches of nothing.
// Every third game starts from the level's own solution, tapped late, so that play gets deep into the level.
//
// Usage: node tests/fuzz_rules.mjs [--games 3000] [--level name] [--seed 1]
//        node tests/fuzz_rules.mjs --level name --replay SEED      (one game, printing its actions and first failure)
// Each game depends only on its level and seed, so any failure can be played again. Exit code 1 if anything failed.
import fs from 'node:fs';
import {createGame, step, give, release, finish, isSolid, createRandom, JOB_KEYS, REFUSAL} from '../engine/rules.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const GAMES = +opt('games', 3000), SEED = +opt('seed', 1), replay = opt('replay', null);
const LEVELS = opt('level', null) ? [opt('level')] : ['level1', 'dig-down', 'stand-guard', 'soft-landing', 'turn-back'];
const LIMIT = 400, QUIET_FROM = 300;          // nothing is tapped after QUIET_FROM, so a game still running must be stuck

async function load(name) {
  const dir = new URL('../levels/' + name + '/', import.meta.url);
  return {name, level: JSON.parse(fs.readFileSync(new URL('level.json', dir), 'utf8')),
    cells: new Uint8Array(fs.readFileSync(new URL('mask.bin', dir))),
    script: (await import(new URL('demo.js', dir).href)).default};
}

function play({level, cells, script}, seed) {
  const rnd2 = createRandom(seed ^ 0x5a5a), rnd = createRandom(seed), int = (n) => Math.floor(rnd() * n), pick = (a) => a[int(a.length)];
  const events = {stuck: 0, passed: 0, guardsOnly: 0, over: 0};
  const state = createGame(level, cells, (type, data) => {
    if (type in events) events[type]++;
    if (type === 'released' && data.fell) { out.fell++; if (data.lem.state !== 'fall') fail('a fallen guard is not falling', data.lem.state); }
  });
  const sent = new Map(), dirs = new Map();       // the way each guard should walk when released; walkers' last directions
  const stood = new Map();                        // each guard's and builder's height at the last check
  const aired = new Map();                        // since when a guard has had nothing under it
  const met = new Set();                        // lemmings seen at least once: a new one may be turned in its first step
  const {w, h} = level.size, has = JOB_KEYS.filter((j) => (level.jobs[j] ?? 0) > 0);
  const out = {actions: [], fails: [], done: '', refused: {}, released: 0, taken: 0, fell: 0, finished: false, stuckEver: false, falsePrompt: false};
  const fail = (kind, detail) => { if (!out.fails.some((f) => f.kind === kind)) out.fails.push({kind, detail, at: +state.time.toFixed(2)}); };
  const guided = seed % 3 === 0, late = rnd() * 3, used = new Set(), due = new Map();
  const jitter = rnd() < 0.5, fixed = pick([1 / 60, 1 / 30, 1 / 30, 1 / 20]);
  const rate = pick([0.02, 0.08, 0.25, 0.8, 2]) * (guided ? 0.15 : 1);      // actions a second
  const stopAt = rnd() < 0.5 ? QUIET_FROM : 10 + rnd() * 120;
  let quietUntil = 0;
  const inSolid = new Map();
  let steps = 0, lastHome = 0, prompted = false;      // prompted: flagged stuck and not helped since

  const act = (kind, b, job) => {
    if (kind === 'finish') {
      out.actions.push([steps, +state.time.toFixed(2), kind]);
      const was = state.over, ok = finish(state);
      if (ok === was || !state.over) fail('finish did not end the level', '');
      else if (ok) { out.finished = true; if (state.stuck || state.guardsOnly || !state.endReason) fail('finish left the state wrong', ''); }
      return;
    }
    const id = b ? b.id : null, before = b && b.state, counts = JSON.stringify(state.counts);
    out.actions.push([steps, +state.time.toFixed(2), kind, id, ...(job ? [job] : [])]);
    if (kind === 'give') {
      state.job = rnd2() < 0.5 ? job : null;
      const armed = state.job;
      const ok = give(state, b, job);
      if (state.job !== (ok && armed && state.counts[job] === 0 ? null : armed)) fail('the armed job was not kept or put away', job);
      if (ok) { out.taken++; prompted = false; if (state.refusal !== null) fail('refusal not cleared', job); return; }
      const r = state.refusal;
      if (!r || REFUSAL[r.code] !== r.text) fail('refused without a reason', job + ' ' + before);
      else out.refused[r.code] = (out.refused[r.code] || 0) + 1;
      if (JSON.stringify(state.counts) !== counts || (b && b.state !== before)) fail('a refusal changed the game', job + ' ' + before);
    } else {
      const should = !state.over && !!b && b.alive && before === 'guard';
      const way = should ? sent.get(b) ?? b.dir : 0;
      const ok = release(state, b);
      if (ok !== should) fail('release answered ' + ok, 'on ' + before);
      if (ok) {
        out.released++; prompted = false;
        if (b.state !== 'walk') fail('released guard does not walk', b.state);
        if (way && b.dir !== way) fail('released guard walks the wrong way', b.dir + ' not ' + way);
        if (state.guardsOnly) fail('guardsOnly not cleared by a release', '');
        sent.delete(b);
      }
      if (ok) dirs.set(b, b.dir);
      if (JSON.stringify(state.counts) !== counts) fail('release changed a count', '');
    }
  };

  const random = () => {
    const lems = state.lems, r = rnd();
    const of = (...states) => { const l = lems.filter((b) => b.alive && states.includes(b.state)); return l.length ? pick(l) : null; };
    const any = lems.length && rnd() > 0.02 ? pick(lems) : undefined;
    const job = () => (rnd() < 0.85 && has.length ? pick(has) : rnd() < 0.97 ? pick(JOB_KEYS) : 'nonsense');
    if (r < 0.50) act('give', of('walk') || any, job());
    else if (r < 0.62) act('give', any, job());
    else if (r < 0.70) act('give', of('guard') || any, job());
    else if (r < 0.76) act('give', of('fall', 'dig', 'tunnel', 'slant', 'build') || any, job());
    else if (r < 0.80) act('give', of('exit', 'dead') || any, job());
    else if (r < 0.95) act('release', of('guard') || any);
    else if (r < 0.997 || rnd() < 0.8) act('release', any);
    else act('finish');
  };

  const check = (sub = 0.02) => {
    for (const k in state.counts) if (!(state.counts[k] >= 0)) fail('count below zero', k + ' ' + state.counts[k]);
    let alive = 0;
    for (const b of state.lems) {
      if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) { fail('position is not a number', 'lemming ' + b.id); continue; }
      if (!b.alive) continue;
      if (b.state !== 'dead') alive++;
      if (b.x < Math.min(level.spawn.x, level.backLimit) - 1 || b.x > w || b.y < 0 || b.y > h)
        fail('outside the level', b.state + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1));
      // inside: the body is in solid ground, and stays there
      if (b.state !== 'dead' && b.x >= 0 && isSolid(state, b.x, b.y - 2) && isSolid(state, b.x, b.y - 11)) {
        if (!inSolid.has(b)) inSolid.set(b, state.time);
        else if (state.time - inSolid.get(b) > 1) fail('stays inside solid ground', b.state + ' at ' + b.x.toFixed(1) + ',' + b.y.toFixed(1));
      } else inSolid.delete(b);
    }
    // who turned whom: a walker that reversed with a guard just ahead was sent that way by the first such blocker
    const now = new Map();                        // this step's turns, per guard; 0: both ways at once, order unknown
    for (const b of state.lems) {
      const was = met.has(b) ? dirs.get(b) : level.spawn.dir;
      met.add(b);
      // (the left limit turns a walker before any guard does: walk() looks at it first)
      const limit = was < 0 && b.x + was * b.v * sub < level.backLimit;
      if (b.alive && b.state === 'walk' && !b.aim && was && b.dir === -was && !limit) {
        // A guard or builder can move during the step (settling on dug ground), so where it was when the walker met it
        // lies between its height at the last check and its height now. In reach at both: it was the blocker. In reach
        // at only one: it may have been, so who turned at that guard last is not known until its next turn.
        let unsure = false;
        for (const o of state.lems) {
          if (o === b || !o.alive || (o.state !== 'guard' && o.state !== 'build')) continue;
          if (!((o.x - b.x) * was > 0 && Math.abs(o.x - (b.x + was * b.v * sub)) < 8)) continue;          // as walk() looks: one substep ahead
          const before = Math.abs((stood.get(o) ?? o.y) - b.y) < 16, after = Math.abs(o.y - b.y) < 16;
          if (!before && !after) continue;
          const sure = before && after && !unsure;
          if (o.state === 'guard') {
            now.set(o, !sure || (now.has(o) && now.get(o) !== b.dir) ? 0 : b.dir);
            sent.set(o, now.get(o));
          }
          if (before && after) break;
          unsure = true;
        }
      }
      if (!b.aim) dirs.set(b, b.dir); else dirs.delete(b);
      if (b.state !== 'guard') sent.delete(b);
    }
    for (const o of state.lems) if (o.state === 'guard' || o.state === 'build') stood.set(o, o.y); else stood.delete(o);
    const onlyGuards = state.spawned >= level.total && alive > 0 && state.lems.every((b) => !b.alive || b.state === 'dead' || b.state === 'guard');
    if (state.guardsOnly !== (onlyGuards && !state.over)) fail('guardsOnly is wrong', state.guardsOnly + ' when ' + onlyGuards);
    if (state.passed !== (state.home >= level.need) || events.passed !== (state.passed ? 1 : 0)) fail('passed is wrong', state.passed + ' ' + events.passed);
    if (state.over && !out.finished) {
      // only step() can have ended it here
      const can = state.home + state.lems.filter((b) => b.alive).length + level.total - state.spawned;
      if (can >= level.need && !(state.spawned >= level.total && !state.lems.some((b) => b.alive)))
        fail('ended with lemmings out and the pass mark in reach', state.home + ' home, ' + can + ' possible');
      if (!state.endReason) fail('ended without a reason', '');
    }
    if (state.home + state.lost + alive !== state.spawned)
      fail('home + lost + out is not the number released', state.home + '+' + state.lost + '+' + alive + ' != ' + state.spawned);
    if (state.stuck) {
      out.stuckEver = true;
      if (state.over) fail('stuck and over at once', '');
      if (state.lems.some((b) => b.alive && ['dig', 'tunnel', 'slant', 'build', 'exit'].includes(b.state)))
        fail('stuck while somebody is busy', '');
    }
    // told the player nobody could get anywhere, then, untouched, somebody did
    if (prompted && (!state.stuck || state.home > lastHome) && !state.over) { out.falsePrompt = true; prompted = false; }
    if (state.stuck) prompted = true;
    lastHome = state.home;
    if (state.lems.some((b) => b.alive && b.state === 'guard' && ![...Array(12).keys()].some((k) => isSolid(state, b.x, b.y + k + 0.5))))
      { if (!aired.has(state.lems.length)) aired.set(state.lems.length, state.time); else if (state.time - aired.get(state.lems.length) > 0.25) fail('guard left in mid-air', ''); }
    else aired.clear();
  };

  try {
    while (!state.over && state.time < LIMIT) {
      if (guided) {
        for (const [i, a] of script.entries()) {
          if (used.has(i)) continue;
          if (!due.has(i)) { const b = state.lems.find((x) => x.alive && (!a.release || x.state === 'guard') && a.when(x, state)); if (b) due.set(i, {b, t: state.time + rnd() * late}); }
          const d = due.get(i);
          if (d && state.time >= d.t && state.time < QUIET_FROM) { used.add(i); act(a.release ? 'release' : 'give', d.b, a.job); }
        }
      }
      const dt = jitter ? 1 / 60 + rnd() * (0.1 - 1 / 60) : fixed;
      if (state.time < stopAt && state.time >= quietUntil) {
        if (rnd() < rate * dt) random();
        if (rnd() < 0.01 * dt) for (let i = 3 + int(30); i > 0; i--) random();      // a burst in one step
        if (rnd() < 0.02 * dt) quietUntil = state.time + 10 + rnd() * 90;
      }
      step(state, dt);
      steps++;
      check(dt / Math.max(1, Math.ceil(dt / 0.02)));
    }
    if (state.over) {
      const frozen = () => JSON.stringify([state.passed, state.guardsOnly, state.stuck, state.home, events, state.endReason]);
      const then = frozen();
      for (let i = 0; i < 100; i++) step(state, 0.05);
      act('finish');
      if (frozen() !== then || state.stuck || state.guardsOnly || events.over !== 1) fail('something changed after the level was over', frozen());
      const won = state.home >= level.need;
      out.done = won ? 'won' : 'lost';
      const alive = state.lems.filter((b) => b.alive && b.state !== 'dead').length;
      if (!won && !out.finished && state.home + alive + level.total - state.spawned >= level.need) fail('lost while it could still be won', state.home + ' home, ' + alive + ' alive');
      act('give', state.lems[0], 'glide');
      act('release', state.lems.find((b) => b.alive && b.state === 'guard'));
    } else {
      out.done = 'stuck';
      if (!out.stuckEver) fail('ran 400 s and was never flagged stuck', describe(state));
      else if (!state.stuck) fail('nothing tapped for 100 s, not over, not flagged stuck', describe(state));
    }
  } catch (e) {
    fail('exception', e.stack.split('\n').slice(0, 3).join(' | '));
    out.done = 'crash';
  }
  out.passed = state.passed;
  return out;
}

const describe = (s) => s.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.state + '@' + b.x.toFixed(0) + ',' + b.y.toFixed(0)).join(' ');

let bad = 0;
for (const name of LEVELS) {
  const lv = await load(name);
  if (replay !== null) {
    const r = play(lv, +replay);
    console.log(name, 'seed', replay, r.done, JSON.stringify(r.fails, null, 1));
    console.log('actions [step, time, kind, lemming, job]:', JSON.stringify(r.actions));
    bad += r.fails.length;
    continue;
  }
  const t = {won: 0, lost: 0, stuck: 0, crash: 0}, kinds = new Map(), refused = {};
  let failedGames = 0, taken = 0, released = 0, actions = 0, finished = 0, passed = 0, falsePrompts = 0, fell = 0;
  for (let g = 0; g < GAMES; g++) {
    const seed = SEED * 100000 + g, r = play(lv, seed);
    t[r.done]++;
    taken += r.taken; released += r.released; actions += r.actions.length; finished += r.finished; passed += r.passed; falsePrompts += r.falsePrompt; fell += r.fell;
    for (const k in r.refused) refused[k] = (refused[k] || 0) + r.refused[k];
    if (r.fails.length) failedGames++;
    for (const f of r.fails) {
      const k = kinds.get(f.kind) || {n: 0, first: null};
      k.n++;
      if (!k.first || r.actions.length < k.first.actions.length) k.first = {seed, f, actions: r.actions};
      kinds.set(f.kind, k);
    }
  }
  console.log(name + ': ' + GAMES + ' games, won ' + t.won + ', lost ' + t.lost + ', stuck at 400 s ' + t.stuck +
    (t.crash ? ', crashed ' + t.crash : '') + ' (passed ' + passed + ', finish() ' + finished + ')' + '; ' + actions + ' actions (' + taken + ' jobs taken, ' + released + ' releases)' +
    '; stuck flag withdrawn without help in ' + falsePrompts + ' games; guards that fell ' + fell + '; failed games ' + failedGames);
  console.log('  refusals: ' + Object.entries(refused).map(([k, v]) => k + ' ' + v).join(', '));
  for (const [kind, k] of kinds) {
    console.log('  FAIL ' + kind + ' in ' + k.n + ' games; shortest: seed ' + k.first.seed + ' at ' + k.first.f.at + ' s: ' + k.first.f.detail);
    console.log('    actions (' + k.first.actions.length + '): ' + JSON.stringify(k.first.actions.slice(0, 40)));
  }
  bad += failedGames;
}
process.exit(bad ? 1 : 0);
