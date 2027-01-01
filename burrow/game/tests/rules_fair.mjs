// Checks for the fairness rules: releasing a guard, the reasons for a refusal, noticing a boxed-in band,
// the end of a level, and the two kinder digs. Includes the owner's first game on level 1.
// Usage: node tests/rules_fair.mjs
import fs from 'node:fs';
import {createGame, step, give, release, finish, carve, isSolid, isStair, isGround, REFUSAL} from '../engine/rules.js';
import {playScript} from './lib/run.mjs';

const read = (name) => {
  const dir = new URL('../levels/' + name + '/', import.meta.url);
  return {level: JSON.parse(fs.readFileSync(new URL('level.json', dir), 'utf8')),
    cells: new Uint8Array(fs.readFileSync(new URL('mask.bin', dir)))};
};
let failed = 0, passed = 0;
const check = (ok, text) => { if (ok) passed++; else { failed++; console.log('FAIL: ' + text); } };
const DT = 1 / 30;
const scripts = {};                       // the levels' own solutions, for the E1 checks
for (const name of ['level1', 'turn-back']) scripts[name] = (await import(new URL('../levels/' + name + '/demo.js', import.meta.url))).default;
const run = (s, seconds) => { for (const end = s.time + seconds; !s.over && s.time < end - 1e-9;) step(s, DT); };
// step until f() gives something, or `limit` seconds pass
function until(s, f, limit = 200) {
  for (const end = s.time + limit; s.time < end && !s.over;) { step(s, DT); const v = f(); if (v) return v; }
  return null;
}

// A made level: a flat floor at y = 100 with walls at both ends; `hard` is a list of boxes of ice.
function made(hard = [], jobs = {}, extra = {}) {
  const w = 320, h = 240, cells = new Uint8Array(w * h);
  const fill = (x0, y0, x1, y1, v) => { for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) cells[j * w + i] = v; };
  fill(0, 100, w, 180, 1); fill(0, 0, 4, 100, 3); fill(w - 4, 0, w, 100, 3); fill(0, 220, w, 240, 3);
  for (const [x0, y0, x1, y1] of hard) fill(x0, y0, x1, y1, 3);
  const level = {size: {w, h}, total: 1, need: 1, jobs: {guard: 2, dig: 2, tunnel: 2, slant: 1, climb: 0, glide: 2, build: 2, ...jobs},
    spawn: {x: 40, y: 100, dir: 1, first: 0, every: 1}, backLimit: -14, door: {x: 9999, y: 0},
    text: {start: '', allHome: ''}, ...extra};
  return createGame(level, cells);
}
const firstAt = (s, x) => until(s, () => s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.x >= x));

// ---- 1. releasing a guard
{
  for (const dir of [1, -1]) {
    const s = made();
    const b = until(s, () => s.lems.find((o) => o.state === 'walk' && o.x > 100));
    b.dir = dir;
    give(s, b, 'guard');
    const counts = JSON.stringify(s.counts), x = b.x;
    run(s, 3);
    check(release(s, b) === true, 'release says yes');
    check(b.state === 'walk' && b.dir === dir && s.refusal === null, 'released guard walks, facing as before');
    check(JSON.stringify(s.counts) === counts, 'release costs nothing and gives nothing back');
    run(s, 1);
    check(Math.sign(b.x - x) === dir, 'released guard moves off');
    check(release(s, b) === false && s.refusal.code === 'notGuard', 'releasing a walker is refused with a reason');
  }
  const s = made(), b = firstAt(s, 100);
  give(s, b, 'guard');
  check(give(s, b, 'glide') === true && b.glide, 'a guard can still be given glide');
}

// ---- 2. reasons
{
  const s = made([], {build: 2, dig: 2}), b = firstAt(s, 100);
  const no = (job, code, who = b) => {
    const counts = JSON.stringify(s.counts), st = who && who.state;
    const ok = give(s, who, job);
    check(!ok && s.refusal && s.refusal.code === code && s.refusal.text === REFUSAL[code] &&
      JSON.stringify(s.counts) === counts && (!who || who.state === st), job + ' refused as ' + code + ', got ' + JSON.stringify(s.refusal));
  };
  no('climb', 'climb');
  no('dance', 'job');
  no('dig', 'nobody', undefined === 1 ? b : null);
  give(s, b, 'guard');
  check(s.refusal === null, 'a success clears the refusal');
  for (const job of ['dig', 'tunnel', 'slant', 'build', 'guard']) no(job, 'guard');
  check(REFUSAL.guard === 'A guard stays put. Tap it to send it walking.', 'guard text');
  release(s, b);
  s.counts.tunnel = 0; no('tunnel', 'none');
  give(s, b, 'glide'); no('glide', 'glider');
  give(s, b, 'build'); no('dig', 'building');
  b.state = 'fall'; no('dig', 'falling');
  b.state = 'dig'; no('guard', 'digging');
  b.state = 'exit'; no('guard', 'leaving');
  b.state = 'dead'; no('guard', 'gone');
  s.over = true; no('guard', 'over');
}

// ---- 3 and the end of a level. The owner's boxed-in band on level 1.
{
  const {level, cells} = read('level1');
  const s = createGame(level, cells);
  let stucks = 0;
  s.emit = (type) => { if (type === 'stuck') stucks++; };
  const inUpper = (b) => b.state === 'walk' && b.y > 280 && b.y < 330;
  const digger = until(s, () => s.lems.find((b) => inUpper(b) && Math.abs(b.x - 248) < 0.5));
  check(digger && give(s, digger, 'dig'), 'owner: a dig at x 248 is taken');
  check(digger.state === 'walk' && digger.aim && digger.aim.x === 262, 'it walks to the shaft first, in state walk');
  check(give(s, digger, 'guard') === false && s.refusal.code === 'heading', 'no other job on the way to the spot');
  let jump = 0, last = digger.x;
  until(s, () => { jump = Math.max(jump, Math.abs(digger.x - last)); last = digger.x; return digger.state === 'dig'; }, 3);
  check(digger.state === 'dig' && digger.x === 262 && digger.baked && jump < 1.5, 'it arrives without jumping and digs the shaft (largest move ' + jump.toFixed(2) + ')');
  until(s, () => digger.state === 'walk' && digger.y > 480, 20);
  check(digger.y > 480, 'it gets down into the lower gallery (before the change it stopped on the ice at y 353), y ' + digger.y);
  // the whole band comes down, then a guard stands between it and the long drop
  check(until(s, () => s.spawned === level.total && s.lems.every((b) => b.state === 'walk' && b.y > 480), 120), 'the whole band gets down');
  const g = until(s, () => s.lems.find((b) => b.state === 'walk' && b.x > 185 && b.x < 215 &&
    s.lems.every((o) => o === b || o.x > b.x + 1)), 120);
  check(g && give(s, g, 'guard'), 'a guard is placed between the band and the drop');
  s.counts.dig = 0; s.counts.slant = 0;
  // 20 s after the band last reached new ground; here the far end of the gallery is still untrodden when the guard stops
  let seen = s.seen.size, lastNew = s.time;
  const t0 = s.time;
  until(s, () => { if (s.seen.size > seen) { seen = s.seen.size; lastNew = s.time; } return s.stuck; }, 40);
  check(s.stuck && s.time - lastNew <= 21.5, 'stuck is set about 20 s after the last new ground');
  console.log('boxed in: stuck ' + (s.time - t0).toFixed(1) + ' s after the guard, ' + (s.time - lastNew).toFixed(1) + ' s after the last new ground');
  // the same guard again, now that the boxed stretch has all been walked: within 25 s of the guard
  check(release(s, g) && give(s, g, 'guard') && !s.stuck, 'released and guarding again');
  const t1 = s.time;
  check(until(s, () => s.stuck, 25), 'stuck is set within 25 s of the guard');
  console.log('boxed in, stretch already walked: stuck after ' + (s.time - t1).toFixed(1) + ' s');
  stucks = 1;
  run(s, 30);
  check(s.stuck && stucks === 1 && !s.over && s.lost === 0, 'stuck stays, is announced once, and is not a loss');
  const leftOfBand = () => Math.min(...s.lems.filter((b) => b.alive && b !== g).map((b) => b.x));
  check(leftOfBand() > g.x, 'the band is held behind the guard');
  const post = g.x;
  check(release(s, g) && !s.stuck, 'releasing the guard clears stuck');
  check(until(s, () => leftOfBand() < post - 20, 30), 'the band goes on');
}
// stuck is cleared by a job, and never set while somebody works
{
  const s = made(), b = firstAt(s, 100);
  check(until(s, () => s.stuck, 60), 'a lemming pacing a closed room is stuck');
  check(give(s, b, 'glide') && !s.stuck, 'a job clears stuck');
  give(s, b, 'build');
  let bad = false;
  until(s, () => { if (b.state === 'build' && s.stuck) bad = true; return b.state !== 'build'; }, 30);
  check(!bad, 'not stuck while building');
}
// only guards left but enough alive: not lost, stuck, and winnable; too few alive: lost
{
  const s = made([], {}, {total: 2, need: 1}), a = firstAt(s, 100);
  give(s, a, 'guard');
  const b = until(s, () => s.lems.find((o) => o.state === 'walk' && o.x > 60));
  give(s, b, 'guard');
  run(s, 40);
  check(!s.over && s.stuck, 'all guards: the level goes on and is flagged stuck');
  release(s, b);
  s.level.door = {x: 60, y: 100};
  run(s, 20);
  check(s.home === 1 && s.passed && !s.over && s.guardsOnly, 'a released guard gets home: passed, and the level goes on for the other');
  check(finish(s) && s.over && s.endReason === 'Finished with 1 home.' && !s.guardsOnly, 'finish ends it, won');
  check(!finish(s) && s.refusal.code === 'over', 'finish twice is refused');
  const t = made([], {}, {total: 3, need: 2});
  until(t, () => t.spawned === 3);
  t.lems[0].state = 'fall'; t.lems[0].fall = 999; run(t, 0.5);
  check(!t.over && t.lost === 1, 'two alive of two needed: not over');
  t.lems[1].state = 'fall'; t.lems[1].fall = 999; t.lems[1].y = 99; run(t, 0.5);
  check(!t.over && t.hopeless && t.home === 0 && t.hopelessReason === 'Too many lost. 2 needed, only 1 left.',
    'R5 one alive of two needed: hopeless and not over, ' + t.hopelessReason);
  t.lems[2].state = 'fall'; t.lems[2].fall = 999; t.lems[2].y = 99; run(t, 0.5);
  check(t.over && t.endReason === 'Too many lost. 2 needed, only 0 home.', 'R5 the last one lost: over, with the count as it ended, ' + t.endReason);
}

// ---- pass mark, finishing, everyone home, guards only, and the way a released guard walks
{
  const s = made([], {}, {total: 3, need: 2, door: {x: 280, y: 100}});
  const seen = [];
  s.emit = (type) => { if (type === 'passed' || type === 'over' || type === 'guardsOnly') seen.push(type); };
  until(s, () => s.passed, 60);
  check(s.home === 2 && !s.over && seen.join() === 'passed', 'reaching need passes and does not end the level');
  until(s, () => s.over, 30);
  check(s.home === 3 && s.endReason === 'Every one is home.' && seen.join() === 'passed,over', 'won when nobody is left out');
  const t = made([], {}, {total: 3, need: 2});
  run(t, 1);
  check(finish(t) && t.over && !t.passed && t.endReason === 'Finished early. 2 needed, only 0 home.', 'finish before the pass mark: lost');
  const u = made([], {}, {total: 3, need: 3});
  const first = until(u, () => u.lems[0]);
  first.state = 'fall'; first.fall = 999; first.y = 99; run(u, 0.6);
  check(!u.over && u.hopeless && u.spawned < 3 && u.hopelessReason === 'Too many lost. 3 needed, only 2 left.', 'R5 hopeless as soon as need is out of reach: ' + u.hopelessReason);
}
for (const way of [1, -1]) {
  // a walker reaching the guard from one side is sent back that way, and the guard follows it
  const s = made([], {}, {total: 2, need: 2, spawn: {x: 160, y: 100, dir: way, first: 0, every: 4}});
  const g = until(s, () => s.lems.find((b) => (b.x - 160) * way > 40));
  give(s, g, 'guard');
  const w = until(s, () => s.lems[1] && s.lems[1].dir === -way && s.lems[1]);
  check(w && release(s, g) && g.dir === -way, 'released guard walks ' + (-way) + ', after the walker it turned back');
}
{
  const s = made([], {}, {total: 1, need: 1});
  let calls = 0;
  s.emit = (type) => { if (type === 'guardsOnly') calls++; };
  const g = firstAt(s, 100);
  give(s, g, 'guard');
  const t0 = s.time;
  until(s, () => s.guardsOnly, 2);
  check(s.guardsOnly && s.time - t0 < 2 && !s.stuck, 'only guards out: guardsOnly at once, apart from stuck');
  run(s, 5);
  check(calls === 1, 'guardsOnly announced once');
  check(release(s, g) && !s.guardsOnly && g.dir === 1, 'release clears it; a guard that turned nobody goes on as before');
}

// a long walk home over ground the band already knows is not being stuck
{
  const s = made([], {}, {total: 2, need: 2, door: {x: 9999, y: 0}});
  until(s, () => s.stuck, 60);
  s.stuck = false; s.newAt = s.busyAt = 0; s.level.door = {x: 280, y: 100};
  for (const b of s.lems) { b.x = 20; b.dir = -1; }
  s.stuckCheck = 0; step(s, DT);
  check(!s.stuck, 'not flagged while somebody is walking to the door');
}

// ---- the kinder build on level 1
{
  const {level, cells} = read('level1');
  const f = level.stair.from;
  const put = (x, dir = 1) => {
    const s = createGame(level, cells);
    s.spawned = level.total; s.home = level.need;      // one lemming, set down on the bank
    let y = 830; while (!isSolid(s, x, y + 0.5)) y++;
    const b = {id: 0, x, y, dir, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false,
      alive: true, lane: 0, v: 24, aim: null};
    s.lems = [b];
    return {s, b};
  };
  for (const x of [f.x0 - 24, f.x0 - 12, f.x0 - 1, f.x0 + 1, 195]) {
    const {s, b} = put(x);
    check(give(s, b, 'build') === true, 'build taken at x ' + x);
    if (x < f.x0) {
      check(b.state === 'walk' && b.aim && b.aim.x === f.x0, 'walks on to the box from ' + x);
      check(!give(s, b, 'guard') && s.refusal.text === 'It is on its way to build.', 'no other job on the way there');
    }
    let jump = 0, last = b.x;
    until(s, () => { jump = Math.max(jump, Math.abs(b.x - last)); last = b.x; return b.state === 'build'; }, 3);
    check(b.state === 'build' && b.baked && jump < 1.5 && (x >= f.x0 || b.x === f.x0), 'starts the baked stair from ' + x);
    until(s, () => b.state !== 'build', 20);
    check(b.alive && b.q === 12, 'and finishes it from ' + x);
  }
  for (const [x, dir] of [[f.x0 - 26, 1], [f.x0 - 10, -1]]) {
    const {s, b} = put(x, dir);
    give(s, b, 'build');
    check(b.state === 'build' && !b.baked && b.x === x, 'elsewhere (x ' + x + ', heading ' + dir + ') a build is as before');
  }
  const {s, b} = put(f.x0 - 20), n = s.counts.build;
  give(s, b, 'build');
  carve(s, f.x0 - 12, 840, f.x0 - 2, 930, true);
  until(s, () => !b.aim, 3);
  check(s.counts.build === n && b.state === 'fall', 'fell on the way: the build is given back');
}

// ---- a guard whose ground is dug away
{
  const s = made([], {}, {total: 2, need: 1});
  const seen = [];
  s.emit = (type, data) => { if (type === 'released') seen.push(data); };
  const g = firstAt(s, 100);
  give(s, g, 'guard');
  carve(s, g.x - 10, 100, g.x + 10, 103.9);
  run(s, 0.5);
  check(g.state === 'guard' && g.y === 104 && !seen.length, 'a little ground gone: it settles and stays a guard');
  carve(s, g.x - 10, 104, g.x + 10, 150);
  step(s, DT);
  check(g.state === 'fall' && seen.length === 1 && seen[0].lem === g && seen[0].fell === true, 'ground gone: it falls, "released" with fell');
  until(s, () => g.state !== 'fall', 5);
  check(g.state === 'walk' && g.alive && g.y > 140, 'it walks on where it lands');
  const deep = made([], {}, {total: 1});
  const e = firstAt(deep, 100);
  give(deep, e, 'guard');
  carve(deep, e.x - 10, 100, e.x + 10, 219);
  run(deep, 2);
  check(e.alive ? e.state === 'walk' : deep.lost === 1, 'a long drop is judged like any fall');
}

// ---- the armed job stays in hand
{
  const s = made([], {}, {total: 3, need: 1}), a = firstAt(s, 100);
  const b = until(s, () => s.lems[1]);
  s.job = 'glide';
  give(s, a, 'glide');
  check(s.job === 'glide' && s.counts.glide === 1, 'the job stays armed while some are left');
  give(s, b, 'glide');
  check(s.job === null && s.counts.glide === 0, 'and is put away with the last one');
}

// ---- 4. the window on level 1
{
  const {level, cells} = read('level1');
  const at = (x, dir) => {
    const s = createGame(level, cells);
    const b = until(s, () => s.lems.find((o) => o.state === 'walk' && o.dir === dir && o.y > 280 && o.y < 330 && Math.abs(o.x - x) < 0.5));
    give(s, b, 'dig');
    until(s, () => b.state !== 'dig' && !b.aim && b.state !== 'fall', 30);
    return b;
  };
  // The window is x 214 to 271 since 29 Dec 2026 (snapLeft 48): it covers the whole small ice patch, which had trapped the band
  // in a pit for any dig begun at x 216 to 244. No obstacle smaller than a thumb may decide a level.
  for (const x of [214.5, 218, 224, 230, 235, 240, 244.5, 248, 253, 258, 262, 266, 270.5]) for (const dir of [1, -1]) {
    const b = at(x, dir);
    check(b.y > 480 && Math.abs(b.x - 262) < 30, 'a dig at x ' + x + ' heading ' + dir + ' goes down the shaft (ended at x ' + b.x.toFixed(0) + ', y ' + b.y.toFixed(0) + ')');
  }
  // either side of the window a dig goes straight down where it was asked for, and gets through
  for (const x of [200, 208, 212, 274, 279]) check(at(x, 1).y > 480, 'a dig at x ' + x + ' (outside the window) gets through where it is');
  // the shaft already dug: the walk ends in the hole and the dig is given back
  const s = createGame(level, cells);
  carve(s, 250.5, 290, 273.5, 470, true);
  const next = until(s, () => s.lems.find((o) => o.state === 'walk' && o.dir > 0 && o.y > 280 && o.y < 330 && o.x > 245 && o.x < 248));
  const n = s.counts.dig;
  give(s, next, 'dig');
  until(s, () => !next.aim, 5);
  check(s.counts.dig === n && next.state === 'fall', 'fell before reaching the spot: the dig is given back');
}

// ---- 5. the kinder dig anywhere: the hole's edge would clip ice just under the floor
{
  const s = made([[152, 105, 170, 112]]), b = firstAt(s, 147);
  const x0 = b.x;
  give(s, b, 'dig');
  check(b.state === 'walk' && b.aim && b.aim.x < x0 && x0 - b.aim.x <= 8, 'walks a little to one side: ' + x0.toFixed(1) + ' -> ' + (b.aim && b.aim.x.toFixed(1)));
  until(s, () => !b.aim, 3);
  check(b.state === 'dig' && b.x + 6.5 < 152 && b.dir === 1, 'digs at the clear spot, facing as before');
  until(s, () => b.state !== 'dig', 30);
  check(b.y > 150, 'and gets through, y ' + b.y);
  // ice right under its feet: stays, is refused (R1), and says why
  const t = made([[100, 100, 220, 112]]), c = firstAt(t, 150);
  check(!give(t, c, 'dig') && t.refusal.code === 'hard' && c.state === 'walk' && !c.aim, 'on top of ice it does not wander off');
  // too wide a bite to step round
  const u = made([[150, 104, 220, 112]]), d = firstAt(u, 154);
  give(u, d, 'dig');
  check(d.state === 'dig' && !d.aim, 'more than 8 units needed: digs where asked');
  // ice deeper than 12 units is left to the player
  const v = made([[152, 120, 170, 126]]), e = firstAt(v, 147);
  give(v, e, 'dig');
  check(e.state === 'dig' && !e.aim, 'deep ice does not move the dig');
}

// ------------------------------------------------------------------ R1: a dig that could remove nothing is not spent
{
  const refused = (s, b, job, what) => {
    const n = s.counts[job], st = b.state, dug = s.grid.solid.reduce((a, v) => a + v, 0);
    s.job = job;
    const ok = give(s, b, job);
    check(!ok && s.refusal && s.refusal.code === 'hard' && s.refusal.text === 'Ice and stone cannot be dug.', what + ': refused as hard');
    check(s.counts[job] === n && b.state === st && !b.aim && s.job === job, what + ': not spent, still walking, still in hand');
    run(s, 1);
    check(s.grid.solid.reduce((a, v) => a + v, 0) === dug && b.state === 'walk', what + ': nothing was removed');
  };
  for (const job of ['dig', 'slant']) {
    const s = made([[100, 100, 220, 180]]), b = firstAt(s, 150);
    refused(s, b, job, job + ' on ice');
  }
  // snow over deep ice: it digs what it can, and is spent
  const s = made([[100, 130, 220, 180]]), b = firstAt(s, 150), n = s.counts.dig;
  check(give(s, b, 'dig') === true && s.counts.dig === n - 1, 'dig on snow over deep ice: taken and spent');
  until(s, () => b.state !== 'dig', 10);
  check(b.state === 'walk' && b.y > 120 && b.y <= 130, 'and stops at the ice, y ' + b.y);
  // a stone face: straight ahead, at arm's length and a few units off
  for (const from of [190, 196]) {
    const t = made([[204, 40, 230, 100]]), c = firstAt(t, from);
    refused(t, c, 'tunnel', 'tunnel into a stone face from x ' + from);
  }
  // snow in front of the stone: something comes away, so it is spent
  const u = made([[204, 40, 230, 100]]), d = firstAt(u, 150);
  for (let j = 60; j < 100; j++) for (let i = 170; i < 190; i++) u.grid.solid[j * u.level.size.w + i] = 1;
  d.x = 164;
  const m = u.counts.tunnel;
  check(give(u, d, 'tunnel') === true && u.counts.tunnel === m - 1, 'tunnel through snow toward stone: taken and spent');
  // walking left: the same answers, mirrored
  const leftward = (hard, x) => {
    const t = made(hard, {}, {spawn: {x: 280, y: 100, dir: -1, first: 0, every: 1}});
    return [t, until(t, () => t.lems.find((o) => o.state === 'walk' && o.dir < 0 && o.x <= x))];
  };
  for (const job of ['dig', 'slant']) refused(...leftward([[100, 100, 220, 180]], 170), job, job + ' on ice, walking left');
  for (const job of ['tunnel', 'slant']) {
    // a face of ice or stone that carries on below the floor, met head on at arm's length from either side
    const t = made([[204, 40, 230, 180]]), c = firstAt(t, 198);
    refused(t, c, job, job + ' into a face, walking right');
    refused(...leftward([[90, 40, 116, 180]], 122), job, job + ' into a face, walking left');
  }
  for (const job of ['dig', 'tunnel', 'slant']) {
    // the same stone behind its back does not stop anything
    const t = made([[120, 40, 140, 100]]), c = firstAt(t, 60), left = t.counts[job];
    c.x = 150;
    // since R3 a tunnel needs a wall ahead that it can cut: a snow one (the far end of this room is stone)
    for (let j = 60; j < 100; j++) for (let i = 180; i < 200; i++) t.grid.solid[j * t.level.size.w + i] = 1;
    check(give(t, c, job) === true && t.counts[job] === left - 1, job + ' with stone behind it: taken and spent');
  }
  // a walk to the shaft cut short on ice: nothing could be dug there, so the dig comes back
  {
    const shaft = {x: 200, snap: 60, fromY: 0, toY: 200, halfWidth: 11};
    const t = made([[100, 100, 180, 180]], {}, {shaft, total: 2, spawn: {x: 40, y: 100, dir: 1, first: 0, every: 3}});
    const c = firstAt(t, 150), left = t.counts.dig;
    check(give(t, c, 'dig') === true && c.aim && t.counts.dig === left - 1, 'on ice near the shaft: it sets off for the shaft');
    t.lems.push({...c, id: 9, x: c.x + 12, state: 'guard', aim: null, sent: null});
    until(t, () => !c.aim, 5);
    check(!c.aim && c.state === 'walk' && t.counts.dig === left && t.say === REFUSAL.hard, 'stopped short on ice: the dig is given back, and the line says why');
  }
  // the kinder dig comes first: inside level1's window it walks to the shaft, even from on top of the small ice patch
  const {level, cells} = read('level1');
  for (const x of [218, 235, 248]) {
    const v = createGame(level, cells);
    const e = until(v, () => v.lems.find((o) => o.state === 'walk' && o.y > 280 && o.y < 330 && Math.abs(o.x - x) < 0.5));
    check(give(v, e, 'dig') === true && e.aim && e.aim.x === level.shaft.x, 'a dig inside the window at ' + x + ' walks to the shaft');
  }
  // and the step aside still wins over the refusal
  const w = made([[152, 105, 170, 112]]), f = firstAt(w, 147);
  check(give(w, f, 'dig') === true && f.aim, 'a dig the rules can move to a clear spot is taken');
}

// ------------------------------------------------------------------ wedged under an overhang: the band is still called stuck
// (Found by the fuzz, level1 seed 3101185: the look ahead stepped a whole unit, over the edge of the column that the
// walker, in its shorter steps, could not leave, so the game never said it was stuck.)
{
  const s = made(), b = firstAt(s, 150), w = s.level.size.w;
  b.x = 150.04;
  for (let j = 86; j < 93; j++) for (let i = 100; i <= 150; i++) s.grid.solid[j * w + i] = 1;
  run(s, 2);
  check(Math.abs(b.x - 150.04) < 0.6, 'wedged: it cannot get off the spot, x ' + b.x.toFixed(2));
  run(s, 60);
  check(s.stuck, 'wedged: the game says it is stuck');
}

// ------------------------------------------------------------------ helpers for the 2.4 rules

// Change the ground of a made level: v is 0 (air), 1 (snow) or 3 (ice).
function box(s, x0, y0, x1, y1, v) {
  const w = s.level.size.w;
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { s.grid.solid[j * w + i] = v & 1; s.grid.hard[j * w + i] = v >> 1 & 1; s.grid.stair[j * w + i] = 0; }
}
// A made level with nobody due: lemmings are set down by hand.
function empty(jobs = {}, extra = {}) {
  const s = made([], {build: 4, dig: 4, tunnel: 4, slant: 4, guard: 4, glide: 4, ...jobs}, {total: 8, need: 1, ...extra});
  s.spawned = s.level.total; s.home = s.level.need;
  return s;
}
function put(s, x, dir = 1, y = 100) {
  const b = {id: s.lems.length, x, y, dir, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false,
    alive: true, lane: 0, v: 24, aim: null};
  s.lems.push(b);
  return b;
}
// Lay a whole stair from (x, 100) heading dir, then take the builder away. It climbs 36 over about 124.
function laid(s, x, dir, y = 100) {
  const b = put(s, x, dir, y);
  give(s, b, 'build');
  until(s, () => b.state !== 'build', 20);
  b.alive = false;
  return b;
}
const stairCells = (s) => s.grid.stair.reduce((a, v) => a + v, 0);
// Follow a walker until `done`; what it did on the way.
function follow(s, b, done, limit = 30) {
  const seen = {turned: false, top: b.y, fell: 0, last: b.y, done: false};
  const dir = b.dir;
  seen.done = !!until(s, () => {
    if (b.dir !== dir) seen.turned = true;
    seen.top = Math.min(seen.top, b.y);
    if (b.state === 'fall') seen.fell = Math.max(seen.fell, b.fall);
    return done();
  }, limit);
  return seen;
}

// ------------------------------------------------------------------ R2: a stair is a floor, never a wall
for (const dir of [1, -1]) {
  const from = dir > 0 ? 100 : 220, high = from + dir * 124;
  {   // met at its high end: on, under and through, out at the low end
    const s = empty();
    laid(s, from, dir);
    check(stairCells(s) > 300, 'R2 a stair heading ' + dir + ' is laid');
    const w = put(s, high + dir * 40, -dir);
    const r = follow(s, w, () => (w.x - from) * dir < -20);
    check(r.done && !r.turned && w.alive && w.state === 'walk' && w.y === 100 && r.fell === 0,
      'R2 a walker meeting the high end of a stair heading ' + dir + ' comes out at the low end (x ' + w.x.toFixed(0) + ', y ' + w.y + ', turned ' + r.turned + ')');
  }
  {   // climbed from the low end as before, and off the top
    const s = empty();
    laid(s, from, dir);
    const w = put(s, from - dir * 30, dir);
    const r = follow(s, w, () => (w.x - high) * dir > 25 && w.state === 'walk');
    check(r.done && !r.turned && r.top <= 66 && w.y === 100, 'R2 a walker climbs a stair heading ' + dir + ' from its low end (top y ' + r.top + ')');
  }
  {   // dropped on to it
    const s = empty();
    laid(s, from, dir);
    const w = put(s, from + dir * 90, dir, 30);
    w.state = 'fall';
    until(s, () => w.state === 'walk', 5);
    check(w.state === 'walk' && w.y < 80 && isStair(s, w.x, w.y + 0.5), 'R2 a lemming dropped on a stair heading ' + dir + ' lands on it, y ' + w.y);
  }
  {   // standing under it when it is built
    const s = empty();
    const g = put(s, from + dir * 85, dir);
    give(s, g, 'guard');
    laid(s, from, dir);
    check(g.alive && g.state === 'guard' && g.y === 100, 'R2 a lemming under a new stair heading ' + dir + ' is unharmed and not moved, y ' + g.y);
    release(s, g);
    g.dir = -dir;
    const r = follow(s, g, () => (g.x - from) * dir < -20);
    check(r.done && !r.turned && g.alive && g.y === 100, 'R2 and walks on out from under it, x ' + g.x.toFixed(0));
  }
  {   // a second stair the other way across the first: both are finished, and a walker comes through either way
    const s = empty();
    laid(s, from, dir);
    const second = laid(s, from + dir * 130, -dir);
    check(second.q === 12, 'R2 a stair heading ' + -dir + ' crosses one heading ' + dir + ' (' + second.q + ' steps)');
    for (const way of [1, -1]) {
      const w = put(s, way === dir ? from - dir * 30 : from + dir * 170, way), goal = way === dir ? from + dir * 165 : from - dir * 25;
      const r = follow(s, w, () => (w.x - goal) * way > 0 && w.state === 'walk');
      check(r.done && !r.turned && w.alive, 'R2 crossed stairs do not stop a walker heading ' + way + ' (x ' + w.x.toFixed(0) + ', y ' + w.y + ', turned ' + r.turned + ')');
    }
  }
}
{   // a stair ending against a wall: up it, turned by the wall, down again
  const s = empty();
  laid(s, 100, 1);
  box(s, 170, 20, 210, 100, 1);                       // the wall goes in after, right across the upper end
  const w = put(s, 60);
  until(s, () => w.dir < 0, 15);
  check(w.dir === -1 && w.y < 90, 'R2 a stair against a wall: the walker climbs to the wall and turns, y ' + w.y);
  until(s, () => w.x < 70, 15);
  check(w.x < 70 && w.y === 100 && w.alive, 'R2 and walks back down');
}
{   // since 2.5 (R1) stair pieces alone are nothing to dig: on a stair with air under it, all three are refused
  for (const job of ['dig', 'tunnel', 'slant']) {
    const s = empty();
    laid(s, 100, 1);
    const w = put(s, 70), before = stairCells(s), n = s.counts[job];
    until(s, () => w.x >= 150, 10);
    check(w.y < 92 && give(s, w, job) === false && s.refusal.code === 'nothing' && s.counts[job] === n,
      'R2 ' + job + ' is refused high on a stair, y ' + w.y);
    run(s, 3);
    check(stairCells(s) === before, 'R2 ' + job + ' leaves the stair whole (' + before + ' -> ' + stairCells(s) + ')');
  }
}
{   // a second builder on top of the first stair
  const s = empty();
  laid(s, 100, 1);
  const w = put(s, 70), n = s.counts.build;
  until(s, () => w.x >= 170, 10);
  const y0 = w.y;
  check(give(s, w, 'build') === true && s.counts.build === n - 1, 'R2 a build is taken on top of a stair');
  until(s, () => w.state !== 'build', 20);
  check(w.q === 12 && w.y <= y0 - 33 && w.alive, 'R2 and lays all its steps above the first (y ' + y0 + ' -> ' + w.y + ')');
  const f = put(s, 70);
  const r = follow(s, f, () => f.x > 290 && f.state === 'walk');
  check(r.done && !r.turned && r.top <= w.y + 3, 'R2 a walker goes up both (top y ' + r.top + ')');
}
{   // a room with a stair in it and nothing new left to reach is still called stuck
  const s = empty();
  laid(s, 100, 1);
  put(s, 60);
  check(until(s, () => s.stuck, 80), 'R2 pacing a room with a stair in it is noticed as stuck');
}
{   // the designer's wall-in on Up and Over: a second build given to one walking back
  const {level, cells} = read('up-and-over');
  let worst = 10, stuck = 0, tried = 0;
  for (const x of [96, 112, 128, 144, 160, 176, 192, 208]) {
    const s = createGame(level, cells);
    const first = until(s, () => s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.x >= 184 && b.x < 200));
    give(s, first, 'build');
    const back = until(s, () => s.lems.find((b) => b.state === 'walk' && b.dir < 0 && b.x <= x), 40);
    if (!back || !give(s, back, 'build')) continue;
    tried++;
    until(s, () => s.stuck, 150);
    worst = Math.min(worst, s.home);
    if (s.stuck) stuck++;
  }
  check(tried >= 5 && worst === 10 && stuck === 0, 'R2 a wrong-way second build on Up and Over boxes nobody in (' + tried + ' tried, fewest home ' + worst + ', stuck in ' + stuck + ')');
}

// ------------------------------------------------------------------ R3: a tunnel is never wasted
const wallCells = (s, x0, x1) => { let n = 0; for (let j = 80; j < 100; j++) for (let i = x0; i < x1; i++) n += s.grid.solid[j * s.level.size.w + i]; return n; };
for (const dir of [1, -1]) {
  const s = empty(), from = dir > 0 ? 40 : 280, face = dir > 0 ? 200 : 120, x0 = dir > 0 ? 200 : 100;
  box(s, x0, 40, x0 + 20, 100, 1);
  const b = put(s, from, dir), n = s.counts.tunnel;
  check(give(s, b, 'tunnel') === true && b.state === 'walk' && b.aim?.job === 'tunnel' && s.counts.tunnel === n - 1,
    'R3 heading ' + dir + ', 160 short of a wall: taken, spent, and it walks');
  until(s, () => b.state !== 'walk', 15);
  check(b.state === 'tunnel' && !b.aim && Math.abs(b.x - face) < 9 && b.dir === dir, 'R3 and starts at the wall, x ' + b.x.toFixed(1));
  until(s, () => b.state !== 'tunnel', 20);
  check(wallCells(s, x0, x0 + 20) === 0 && s.counts.tunnel === n - 1 && b.alive, 'R3 cuts through, spent exactly once');
}
{
  const refused = (s, b, code, what) => {
    const n = s.counts.tunnel, before = JSON.stringify(b);
    const ok = give(s, b, 'tunnel');
    check(!ok && s.refusal.code === code && s.refusal.text === REFUSAL[code] && s.counts.tunnel === n && JSON.stringify(b) === before,
      'R3 ' + what + ': refused as ' + code + ' and not spent, got ' + (ok ? 'taken' : s.refusal.code));
  };
  check(REFUSAL.noWall === 'No wall ahead to tunnel.' && REFUSAL.headingTunnel === 'It is on its way to tunnel.', 'R3 the two new lines');
  let s = empty();
  box(s, 200, 40, 220, 100, 1); box(s, 120, 100, 150, 180, 0);
  refused(s, put(s, 40), 'noWall', 'a drop first');
  s = empty();
  box(s, 316, 0, 320, 100, 0); box(s, 0, 0, 4, 100, 0);
  refused(s, put(s, 100), 'noWall', 'only the level edge ahead');
  s = empty({}, {door: {x: 150, y: 100}});
  box(s, 200, 40, 220, 100, 1);
  refused(s, put(s, 40), 'noWall', 'the red door first');
  s = empty();
  box(s, 200, 40, 220, 100, 1);
  const g = put(s, 140);
  give(s, g, 'guard');
  refused(s, put(s, 40), 'noWall', 'a guard between it and the wall');
  s = empty();
  box(s, 200, 40, 220, 100, 3);
  refused(s, put(s, 40), 'hard', 'ice first');
  s = empty();
  box(s, 200, 40, 220, 100, 1);
  box(s, 150, 40, 170, 100, 3);
  refused(s, put(s, 40), 'hard', 'ice with snow behind it');
  s = empty();
  box(s, 200, 40, 220, 100, 1); box(s, 110, 94, 130, 100, 1);
  const c = put(s, 40);
  check(give(s, c, 'tunnel') === true && c.aim, 'R3 a ledge low enough to step on to is not the wall');
  until(s, () => c.state !== 'walk', 15);
  check(c.state === 'tunnel' && c.x > 185, 'R3 it goes over the ledge and tunnels at the wall, x ' + c.x.toFixed(1));

  s = empty();
  box(s, 200, 40, 220, 100, 1);
  const b = put(s, 40);
  give(s, b, 'tunnel');
  for (const job of ['tunnel', 'dig', 'slant', 'build', 'guard', 'glide']) {
    const counts = JSON.stringify(s.counts);
    check(!give(s, b, job) && s.refusal.code === 'headingTunnel' && JSON.stringify(s.counts) === counts, 'R3 on its way: ' + job + ' refused');
  }
  const n = s.counts.tunnel;
  run(s, 1);
  box(s, 0, 100, 200, 180, 0);
  until(s, () => !b.aim, 3);
  check(!b.aim && b.state === 'fall' && s.counts.tunnel === n + 1, 'R3 ground dug from under it on the way: the tunnel is dropped and given back');
  run(s, 5);
  check(b.alive ? b.state === 'walk' : s.lost === 1, 'R3 and it carries on as any faller does');

  s = empty();
  box(s, 200, 40, 220, 100, 1);
  const d = put(s, 40), m = s.counts.tunnel;
  give(s, d, 'tunnel');
  run(s, 1);
  box(s, 200, 40, 220, 100, 0);
  until(s, () => !d.aim, 15);
  check(!d.aim && d.state === 'walk' && s.counts.tunnel === m, 'R3 the wall gone before it gets there: given back');
}

// ------------------------------------------------------------------ R4: a slant into a cave finishes cleanly
// No lemming is ever left walking on a floor of one step or less over open space.
const thin = (s, b) => { let k = 0; while (k <= 9 && isSolid(s, b.x, b.y + k + 0.5)) k++; return k > 0 && k <= 9; };
for (const t of [1, 3, 6, 9]) {
  const s = empty();
  box(s, 4, 100 + t, 316, 220, 0);
  const b = put(s, 60);
  check(give(s, b, 'slant') === true, 'R4 a slant is taken on a roof ' + t + ' thick');
  run(s, 6);
  check(b.alive && b.state === 'walk' && b.y === 220, 'R4 roof ' + t + ' thick: the lemming is through, y ' + b.y + ' ' + b.state);
}
for (const t of [1, 3, 6, 9]) {
  // a slant dug from well above a cave, arriving in its roof with every remainder of thickness
  const s = empty();
  box(s, 4, 130 + t, 316, 220, 0);
  const b = put(s, 60);
  give(s, b, 'slant');
  let notch = false;
  until(s, () => { if (b.state === 'walk' && thin(s, b)) notch = true; return b.y === 220; }, 15);
  check(!notch && b.y === 220 && b.alive, 'R4 from above, cave roof at ' + (130 + t) + ': through, never standing on a crust (y ' + b.y + ' ' + b.state + ')');
  const f = put(s, 40);
  until(s, () => f.y === 220, 20);
  check(f.y === 220 && f.alive, 'R4 cave roof at ' + (130 + t) + ': one following drops through too, y ' + f.y);
}

// ------------------------------------------------------------------ R5: a level ends only when nobody is left out
const lose = (s, b) => { b.state = 'fall'; b.fall = 999; b.y = 99; run(s, 0.6); };
const listen = (s) => { const got = []; s.emit = (type, data) => { if (['hopeless', 'passed', 'over', 'digStopped'].includes(type)) got.push([type, data]); }; return got; };
const names = (got) => got.map((e) => e[0]).join();
{   // hopeless, and the last ones still walk home
  const s = made([], {}, {total: 4, need: 3, door: {x: 280, y: 100}}), got = listen(s);
  until(s, () => s.spawned === 4);
  lose(s, s.lems[0]);
  check(!s.hopeless && !s.over, 'R5 one lost of one to spare: neither hopeless nor over');
  lose(s, s.lems[1]);
  const reason = 'Too many lost. 3 needed, only 2 left.';
  check(s.hopeless && !s.over && s.hopelessReason === reason && s.endReason === null && names(got) === 'hopeless', 'R5 two lost: hopeless, not over, ' + s.hopelessReason);
  check(give(s, s.lems[2], 'glide') === true, 'R5 jobs can still be given');
  until(s, () => s.home === 1, 40);
  check(s.home === 1 && !s.over, 'R5 one gets home and the level goes on for the other');
  until(s, () => s.over, 20);
  check(s.over && s.home === 2 && s.endReason === 'Too many lost. 3 needed, only 2 home.' && s.hopelessReason === reason && !s.passed,
    'R5 the last one home: over, lost, ' + s.endReason);
  check(names(got) === 'hopeless,over' && got[1][1].won === false, 'R5 hopeless announced once, then over, not won: ' + names(got));
}
{   // the last one lost ends it; so does finish
  const s = made([], {}, {total: 2, need: 2}), got = listen(s);
  until(s, () => s.spawned === 2);
  lose(s, s.lems[0]); lose(s, s.lems[1]);
  check(s.over && s.endReason === 'Too many lost. 2 needed, only 0 home.' && names(got) === 'hopeless,over', 'R5 nobody left: over and lost, ' + s.endReason);
  const t = made([], {}, {total: 2, need: 2});
  until(t, () => t.spawned === 2);
  lose(t, t.lems[0]);
  check(t.hopeless && !t.over && finish(t) && t.over && t.endReason === 'Finished early. 2 needed, only 0 home.', 'R5 finish ends a hopeless level at once: ' + t.endReason);
}
{   // hopeless before everyone is out: the rest still come, and it ends only after the last
  const s = made([], {}, {total: 3, need: 3, door: {x: 280, y: 100}, spawn: {x: 40, y: 100, dir: 1, first: 0, every: 8}});
  const first = until(s, () => s.lems[0]);
  lose(s, first);
  check(s.hopeless && !s.over && s.spawned === 1, 'R5 hopeless with two still to come');
  run(s, 30);
  until(s, () => s.over, 30);
  check(s.over && s.spawned === 3 && s.home === 2, 'R5 they come out, walk home, and then it is over (home ' + s.home + ')');
}
{   // stuck is still noticed while hopeless
  const s = made([], {}, {total: 3, need: 3});
  until(s, () => s.spawned === 3);
  lose(s, s.lems[0]);
  check(s.hopeless && until(s, () => s.stuck, 60) && !s.over, 'R5 stuck is still noticed while hopeless');
}
{   // past the pass mark, losses never make it hopeless
  const s = made([], {}, {total: 2, need: 1, door: {x: 280, y: 100}, spawn: {x: 40, y: 100, dir: 1, first: 0, every: 6}}), got = listen(s);
  until(s, () => s.passed, 40);
  const b = until(s, () => s.lems[1] && s.lems[1].state === 'walk' && s.lems[1]);
  if (b) lose(s, b);
  check(s.over && !s.hopeless && s.hopelessReason === null && s.endReason === '1 home, 1 lost.' && names(got) === 'passed,over', 'R5 passed, then a loss: won, ' + s.endReason);
}

// ------------------------------------------------------------------ R6: a dig, tunnel or slant that stops says so
for (const job of ['dig', 'tunnel', 'slant']) {
  // snow over ice for dig and slant; a snow wall with ice inside it for tunnel
  const s = made(job === 'tunnel' ? [[220, 40, 240, 100]] : [[100, 130, 300, 180]]), got = listen(s);
  if (job === 'tunnel') for (let j = 60; j < 100; j++) for (let i = 200; i < 220; i++) s.grid.solid[j * s.level.size.w + i] = 1;
  const b = firstAt(s, job === 'tunnel' ? 180 : 120);
  give(s, b, job);
  until(s, () => b.state !== job, 20);
  check(names(got) === 'digStopped' && got[0][1].lem === b && got[0][1].why === 'hard' && s.say === 'Ice and stone cannot be dug.',
    'R6 ' + job + ' stopped by ice: digStopped hard, got ' + names(got) + ' ' + (got[0] && got[0][1].why));
}
{   // the edge of the level
  const s = made(), w = s.level.size.w;
  for (let j = 40; j < 100; j++) for (let i = 270; i < w; i++) { s.grid.solid[j * w + i] = 1; s.grid.hard[j * w + i] = 0; }
  const got = listen(s), b = firstAt(s, 250);
  give(s, b, 'tunnel');
  until(s, () => b.state !== 'tunnel' && !b.aim, 20);
  check(names(got) === 'digStopped' && got[0][1].why === 'edge' && s.say === 'That is the edge of the level.', 'R6 tunnel to the edge: digStopped edge, got ' + names(got));
}
{   // not for a job that gets through, nor for one refused
  const s = made([[204, 40, 230, 180]]), got = listen(s), b = firstAt(s, 196);
  give(s, b, 'tunnel');
  const t = made(), got2 = listen(t), c = firstAt(t, 100);
  for (let j = 180; j < 220; j++) t.grid.solid.fill(0, j * 320, j * 320 + 320);
  give(t, c, 'dig');
  until(t, () => c.state !== 'dig', 20);
  check(!got.length && !got2.length, 'R6 no digStopped for a refusal or a clean break through: ' + names(got) + names(got2));
}

// ------------------------------------------------------------------ R1, R3: a job that took no ground, because another had it first, comes back
for (const dir of [1, -1]) {
  const way = ' heading ' + dir;
  const at = (x) => (dir > 0 ? x : 320 - x);                                    // x along the room, mirrored for the other way
  const span = (s, x0, x1, y0, y1, v) => box(s, Math.min(at(x0), at(x1)), y0, Math.max(at(x0), at(x1)), y1, v);
  const BACK = (job) => 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.';
  const done = (s, b, job) => until(s, () => b.state !== job, 20);
  const free = (b) => b.alive && (b.state === 'walk' || b.state === 'fall');
  // the second a few units behind in the first one's fresh bore
  for (const behind of [4, 14]) {
    const s = empty();
    span(s, 140, 200, 40, 100, 1);
    const a = put(s, at(134), dir);
    give(s, a, 'tunnel');
    run(s, 1.5);
    const b = put(s, a.x - dir * behind, dir), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
    done(s, b, 'tunnel');
    const said = s.say;
    run(s, 4);
    check(ok && s.counts.tunnel === n && said === BACK('tunnel') && free(b) && a.state !== 'tunnel',
      'R3' + way + ': a tunneller ' + behind + ' behind in a fresh bore takes nothing and gets the tunnel back (' + s.counts.tunnel + '/' + n + ', ' + said + ')');
  }
  // two dug or slanted from the one spot: the first has all of it
  for (const job of ['dig', 'slant']) {
    const s = empty(), a = put(s, at(100), dir), b = put(s, at(100), dir), n = s.counts[job];
    const ok = give(s, a, job) && give(s, b, job);
    done(s, b, job);
    const said = s.say;
    run(s, 2);
    check(ok && s.counts[job] === n - 1 && said === BACK(job) && free(b),
      'R1' + way + ': of two on one ' + job + ' only the first spends it (' + s.counts[job] + '/' + n + ', ' + said + ')');
  }
  {   // the wall opened before a tunneller who set out within reach gets there (fuzz game 4100817)
    const s = empty();
    span(s, 170, 230, 40, 100, 1);
    const a = put(s, at(148), dir), n = s.counts.tunnel, ok = give(s, a, 'tunnel');
    const c = put(s, at(165), dir);
    give(s, c, 'tunnel');
    done(s, a, 'tunnel');
    check(ok && a.state !== 'tunnel' && s.counts.tunnel === n - 1 && s.say === BACK('tunnel'),
      'R3' + way + ': the wall opened by another before this one got there: given back (' + s.counts.tunnel + '/' + (n - 1) + ', ' + s.say + ')');
  }
  // stopped by ice, stone or the level's edge after a neighbour took the snow before it: back, and the line keeps the reason
  for (const [what, job, why] of [['ice', 'tunnel', 'hard'], ['ice', 'dig', 'hard'], ['ice', 'slant', 'hard'], ['the edge', 'tunnel', 'edge']]) {
    const s = empty();
    if (why === 'edge') span(s, 300, 320, 40, 100, 1);
    else if (job === 'tunnel') { span(s, 140, 146, 40, 100, 1); span(s, 146, 200, 40, 100, 3); }
    else box(s, 4, 106, 316, 180, 3);
    const x = why === 'edge' ? 295 : job === 'tunnel' ? 135 : 100;
    const a = put(s, at(x), dir), b = put(s, at(job === 'tunnel' ? x - 4 : x), dir), n = s.counts[job], got = listen(s);
    const ok = give(s, a, job) && give(s, b, job);
    done(s, b, job);
    const said = s.say, mine = got.some(([type, d]) => type === 'digStopped' && d.lem === b && d.why === why);
    check(ok && s.counts[job] === n - 1 && said === REFUSAL[why] && mine && free(b),
      'R1' + way + ': ' + job + ' stopped by ' + what + ' with nothing taken: back, and the reason stays (' + s.counts[job] + '/' + n + ', ' + said + ')');
  }
  {   // one cell is enough: behind in the bore, one lump of snow is left that only the second reaches
    const s = empty();
    span(s, 140, 200, 40, 100, 1);
    const a = put(s, at(134), dir);
    give(s, a, 'tunnel');
    run(s, 1.5);
    const b = put(s, a.x - dir * 14, dir), n = s.counts.tunnel;
    give(s, b, 'tunnel');
    const i = Math.floor(b.x + dir * 5);
    box(s, i, 90, i + 1, 91, 1);
    done(s, b, 'tunnel');
    check(!isSolid(s, i, 90) && s.counts.tunnel === n - 1 && free(b) && !/given back/.test(s.say),
      'R3' + way + ': a tunneller that took one cell has spent its tunnel (' + s.counts.tunnel + '/' + (n - 1) + ')');
  }
  for (const job of ['dig', 'slant']) {   // a column to the side is ground the first one never has
    const s = empty(), a = put(s, at(100), dir), b = put(s, at(100) + dir * 0.6, dir), n = s.counts[job];
    give(s, a, job); give(s, b, job);
    done(s, b, job);
    run(s, 2);
    check(s.counts[job] === n - 2 && free(b) && !/given back/.test(s.say),
      'R1' + way + ': a ' + job + ' that took one column the other left stays spent (' + s.counts[job] + '/' + (n - 2) + ')');
  }
  // the wall gone before the first step: with nothing to take it comes back; a lump that only the last clearing reaches spends it
  for (const lump of [false, true]) {
    const s = empty();
    span(s, 140, 146, 40, 100, 1);
    const b = put(s, at(134), dir), n = s.counts.tunnel;
    give(s, b, 'tunnel');
    span(s, 140, 146, 40, 100, 0);
    until(s, () => b.t > 0.9, 5);
    const i = Math.floor(b.x + dir * 14);
    if (lump) box(s, i, 96, i + 1, 97, 1);
    done(s, b, 'tunnel');
    check(s.counts.tunnel === (lump ? n - 1 : n) && (!lump || !isSolid(s, i, 96)) && free(b),
      'R3' + way + ', ' + (lump ? 'a lump cleared as it breaks out: spent' : 'nothing at all to take: given back') + ' (' + s.counts.tunnel + '/' + n + ')');
  }
}

// R1: a Build whose first piece cannot be laid after all, because the ground changed in the moment since it was taken
for (const dir of [1, -1]) {
  for (const what of ['a wall put in front of it', 'the floor dug from in front of it, under a lump']) {
    const s = empty(), b = put(s, dir > 0 ? 100.5 : 219.5, dir), n = s.counts.build, col = Math.floor(b.x);
    const span = (d0, d1, y0, y1, v) => box(s, dir > 0 ? col + d0 : col - d1 + 1, y0, dir > 0 ? col + d1 : col - d0 + 1, y1, v);
    const wall = what[0] === 'a';
    if (!wall) span(1, 2, 79, 80, 1);                 // over the builder's head: no piece comes near it, on a whole floor
    const ok = give(s, b, 'build');
    if (wall) span(5, 30, 60, 100, 1);
    else span(1, 40, 100, 130, 0);                    // fuzz game 4700559: a tunneller took the floor
    until(s, () => b.state !== 'build', 5);
    check(ok && s.counts.build === n && s.say === 'It never reached the spot, so the build is given back.' && stairCells(s) === 0 && b.alive,
      'R1 heading ' + dir + ', ' + what + ' before the first piece: the build comes back (' + s.counts.build + '/' + n + ', ' + s.say + ')');
  }
}

// ------------------------------------------------------------------ the starting state
// Every field the page and the rules read must be set by createGame, each with a usable value. (On 29 Dec 2026 an
// edit put a comment in the middle of the line and swallowed five of them; 15,000 messy games did not notice.)
{
  const s = made([], {}, {text: {start: 'Hello.', allHome: ''}});
  const want = {time: 0, over: false, spawned: 0, home: 0, lost: 0, job: null, refusal: null, stuck: false, passed: false,
    guardsOnly: false, hopeless: false, hopelessReason: null, endReason: null, say: 'Hello.', lastJob: 0, nudged: false, door: 0, doorHold: 0};
  for (const [k, v] of Object.entries(want)) check(s[k] === v, 'starting state: ' + k + ' is ' + JSON.stringify(s[k]) + ', expected ' + JSON.stringify(v));
  for (const k of ['level', 'grid', 'emit', 'random', 'lems', 'counts', 'seen', 'nextSpawn', 'busyAt', 'homeAt', 'newAt', 'stuckCheck'])
    check(s[k] !== undefined && !(typeof s[k] === 'number' && Number.isNaN(s[k])), 'starting state: ' + k + ' is set');
  run(s, 2);
  for (const k of ['time', 'door', 'doorHold', 'lastJob', 'home', 'lost', 'spawned'])
    check(Number.isFinite(s[k]), 'after two seconds ' + k + ' is still a number (' + s[k] + ')');
}

// ------------------------------------------------------------------ R2: a low roof over a stair turns nobody
// (The checker, 30 Dec 2026: a build on First Snow ran its stair up into a dip in the roof, walkers turned round on it,
// walked back down, and the band was walled in for good.)
const fx = (dir, d) => (dir > 0 ? 60 + d : 260 - d);                       // d units along from the stair's low end
const span = (s, dir, d0, d1, y0, y1, v) => box(s, Math.min(fx(dir, d0), fx(dir, d1)), y0, Math.max(fx(dir, d0), fx(dir, d1)), y1, v);
// Follow a walker up to `goal` along the stair; note any turn, fall, and time spent inside ground.
function along(s, w, dir, goal, limit = 25) {
  const seen = {turned: false, fell: 0, inside: false, got: false, top: w.y};
  seen.got = !!until(s, () => {
    if (w.dir !== dir) seen.turned = true;
    if (w.state === 'fall') seen.fell = Math.max(seen.fell, w.fall);
    if (isGround(s, w.x, w.y - 2) && isGround(s, w.x, w.y - 11)) seen.inside = true;
    seen.top = Math.min(seen.top, w.y);
    return (w.x - fx(dir, goal)) * dir > 0 && w.state === 'walk';
  }, limit);
  return seen;
}
for (const dir of [1, -1]) {
  {   // a dip in the roof that the floor passes under and the stair does not
    const s = empty();
    laid(s, fx(dir, 0), dir);
    span(s, dir, 85, 105, 20, 60, 1);
    const w = put(s, fx(dir, -30), dir), r = along(s, w, dir, 170);
    check(r.got && !r.turned && w.alive && w.y === 100, 'R2 heading ' + dir + ': a low roof over the stair turns nobody (turned ' + r.turned + ', x ' + w.x.toFixed(0) + ')');
    check(r.top < 85 && r.fell > 9 && !r.inside && !w.through, 'R2 heading ' + dir + ': it drops through the stair to the ground beneath, never inside ground (fell ' + r.fell.toFixed(0) + ')');
    const w2 = put(s, fx(dir, 170), -dir);
    until(s, () => (w2.x - fx(dir, -20)) * dir < 0, 15);
    check((w2.x - fx(dir, -20)) * dir < 0 && w2.y === 100, 'R2 heading ' + dir + ': and one coming the other way walks out under it');
  }
  {   // low down, where the ground is less than a step under the stair: it just steps down
    const s = empty();
    laid(s, fx(dir, 0), dir);
    span(s, dir, 26, 46, 20, 78, 1);
    const w = put(s, fx(dir, -30), dir), r = along(s, w, dir, 150);
    check(r.got && !r.turned && !r.inside && w.alive && w.y === 100, 'R2 heading ' + dir + ': a low roof near the foot of the stair turns nobody (turned ' + r.turned + ')');
  }
  {   // over water there is no ground beneath: it turns, as before, and lives
    const s = empty();
    laid(s, fx(dir, 0), dir);
    span(s, dir, 85, 105, 20, 60, 1);
    span(s, dir, 40, 150, 100, 140, 0);
    for (let j = 108; j < 140; j++) for (let d = 40; d < 150; d++) s.grid.water[j * s.level.size.w + fx(dir, d)] = 1;
    const w = put(s, fx(dir, -30), dir);
    until(s, () => w.dir !== dir, 15);
    until(s, () => (w.x - fx(dir, -35)) * dir < 0, 10);
    check(w.alive && w.dir === -dir && s.lost === 0 && w.y === 100, 'R2 heading ' + dir + ': with only water under the stair it is not dropped in');
  }
  {   // the builder stops before a piece that would leave no room to stand on it, though its one old sample misses the lump
    const s = empty();
    const b = put(s, fx(dir, 0), dir), x0 = b.x + dir * 3;
    box(s, Math.min(x0 + dir * 52, x0 + dir * 55), 30, Math.max(x0 + dir * 52, x0 + dir * 55), 66, 1);
    give(s, b, 'build');
    until(s, () => b.state !== 'build', 20);
    let tight = 0;
    const {w: W, h: H} = s.level.size;
    for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (s.grid.stair[j * W + i]) { if (isGround(s, i, j - 17)) tight++; break; }
    check(b.q === 5, 'R2 heading ' + dir + ': the builder stops at the last piece with room over it (' + b.q + ' steps)');
    check(tight === 0, 'R2 heading ' + dir + ': no laid column is without room to stand (' + tight + ')');
    b.alive = false;
    const w = put(s, fx(dir, -30), dir), r = along(s, w, dir, 120);
    check(r.got && !r.turned && w.alive, 'R2 heading ' + dir + ': and a walker goes up it and on');
  }
  {   // a roof well clear of the whole stair stops nothing
    const s = empty();
    box(s, 4, 0, 316, 40, 1);
    const b = put(s, fx(dir, 0), dir);
    give(s, b, 'build');
    until(s, () => b.state !== 'build', 20);
    check(b.q === 12, 'R2 heading ' + dir + ': under a high roof all twelve pieces are laid (' + b.q + ')');
  }
}
{   // First Snow, where the checker found it: a build at x 52, 103, 109 or 136 walled all ten in
  const {level, cells} = read('level1');
  for (const x of [52, 103, 109, 136]) {
    const s = createGame(level, cells);
    let b = null, done = 0, turned = 0, far = 0;
    for (let n = 0; n < 60 / DT; n++) {
      for (const l of s.lems) if (l.alive && !l.glide && l.state === 'walk') give(s, l, 'glide');
      if (!b) { const c = s.lems.find((l) => l.alive && l.state === 'walk' && l.dir > 0 && l.y > 280 && l.y < 330 && Math.abs(l.x - x) <= 0.5); if (c && give(s, c, 'build')) b = c; }
      const was = done ? s.lems.map((l) => [l, l.dir, isStair(s, l.x, l.y + 0.5)]) : [];      // a builder at work turns them
      step(s, DT);
      if (b && b.state !== 'build') done ||= s.time;
      for (const [l, d, on] of was) if (on && d > 0 && l.dir < 0 && l.state === 'walk') turned++;
      if (done) for (const l of s.lems) if (l.alive && l.y > 250 && l.y < 340) far = Math.max(far, l.x);
    }
    check(b && turned === 0 && far > x + 190, 'R2 First Snow build at ' + x + ': nobody turns on the stair and the band gets past it (turned ' + turned + ', furthest x ' + far.toFixed(0) + ')');
  }
}

// ------------------------------------------------------------------ R1: stair pieces do not make a bite that ice stops
// (The checker: stair pieces and ice in the same first bite were taken as "stair", but carve() refuses the whole box.)
const solidSum = (s) => s.grid.solid.reduce((a, v) => a + v, 0);
function twigs(s, x0, y0, x1, y1) {
  const w = s.level.size.w;
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const c = j * w + i; s.grid.solid[c] = s.grid.wood[c] = s.grid.stair[c] = 1; s.grid.hard[c] = 0; }
}
// a box from `a` to `b` units ahead of x
const ahead = (f, s, x, dir, a, b, y0, y1, v) => f(s, dir > 0 ? x + a : x - b, y0, dir > 0 ? x + b : x - a, y1, v);
for (const dir of [1, -1]) {
  for (const job of ['dig', 'tunnel', 'slant']) {
    const s = empty(), x = 160;
    if (job === 'dig') { box(s, 100, 101, 220, 112, 3); twigs(s, 150, 100, 171, 101); }
    else { ahead(twigs, s, x, dir, 2, 7, 80, 83); ahead(box, s, x, dir, 2, 10, 84, 87, 3); }
    const w = put(s, x, dir), n = s.counts[job], was = solidSum(s), ok = give(s, w, job);
    run(s, 0.6);
    check(!ok && s.refusal && s.refusal.code === 'hard' && s.counts[job] === n && solidSum(s) === was,
      'R1 ' + job + ' heading ' + dir + ', stair pieces and ice in the first bite: refused, not spent (' + (ok ? 'taken' : s.refusal.code) + ')');
  }
  for (const job of ['tunnel', 'slant']) {
    // the ice a little further on: until 2.5 the pieces before it were cut and the job spent
    const s = empty(), x = 160;
    ahead(twigs, s, x, dir, 2, 5, 80, 83); ahead(box, s, x, dir, 12, 20, 84, 87, 3);
    const w = put(s, x, dir), n = s.counts[job], was = stairCells(s), ok = give(s, w, job);
    run(s, 1.5);
    // (a slant takes the floor under it in its first bite, so it is still taken; a tunnel holds only the pieces)
    check(job === 'slant' ? ok && s.counts[job] === n - 1 && stairCells(s) < was : !ok && s.refusal.code === 'hard' && s.counts[job] === n && stairCells(s) === was,
      'R1 ' + job + ' heading ' + dir + ', stair pieces first and ice later');
  }
  {   // plain snow next to ice still digs
    const s = empty(), x = 160;
    ahead(box, s, x, dir, 8, 30, 100, 130, 3);
    const w = put(s, x, dir), n = s.counts.dig;
    check(give(s, w, 'dig') === true && s.counts.dig === n - 1, 'R1 dig heading ' + dir + ' on plain snow next to ice: taken');
    run(s, 2);
    check(w.y > 110, 'R1 and it digs, y ' + w.y);
  }
}

// ------------------------------------------------------------------ R1: the level's edge and open air
{
  const refused = (s, b, job, code, what) => {
    const n = s.counts[job], was = solidSum(s), before = JSON.stringify(b);
    s.job = job;
    const ok = give(s, b, job);
    check(!ok && s.refusal.code === code && s.refusal.text === REFUSAL[code] && s.counts[job] === n && s.job === job && JSON.stringify(b) === before,
      'R1 ' + what + ': refused as ' + code + ', not spent, got ' + (ok ? 'taken' : s.refusal.code));
    run(s, 0.02);
    check(solidSum(s) === was, 'R1 ' + what + ': nothing removed');
  };
  check(REFUSAL.nothing === 'There is nothing there to dig.' && REFUSAL.edge === 'That is the edge of the level.', 'R1 the two lines');
  for (const dir of [1, -1]) {
    for (const job of ['dig', 'slant', 'tunnel']) {
      const s = empty();
      box(s, 0, 0, 4, 100, 0); box(s, 316, 0, 320, 100, 0);
      refused(s, put(s, dir > 0 ? 314 : 6, dir), job, 'edge', job + ' at the edge heading ' + dir);
    }
    // at the lip of a drop: floor up to x 200 (heading right) or from x 120 (left), the feet just inside it
    const lipped = (x) => { const s = empty(); box(s, dir > 0 ? 200 : 4, 100, dir > 0 ? 316 : 120, 220, 0); return [s, put(s, x, dir)]; };
    refused(...lipped(dir > 0 ? 199.9 : 120.1), 'slant', 'nothing', 'slant over a drop heading ' + dir);
    const [s, w] = lipped(dir > 0 ? 195 : 125), n = s.counts.slant, was = solidSum(s);
    check(give(s, w, 'slant') === true && s.counts.slant === n - 1, 'R1 slant heading ' + dir + ' a few units back from the drop: taken');
    run(s, 2);
    check(solidSum(s) < was, 'R1 and it takes something');
  }
  const {level, cells} = read('level1');
  for (const job of ['dig', 'slant']) {
    const s = createGame(level, cells);
    const b = until(s, () => s.lems[0]);
    const n = s.counts[job];
    check(b.x < 8 && !give(s, b, job) && s.refusal.code === 'edge' && s.counts[job] === n, 'R1 First Snow: a ' + job + ' on the first lemming as it comes in is refused at the edge');
  }
}

{   // G6: a guard stands inside the picture, never beside or beyond the level's sides
  const {level, cells} = read('level1');
  const s = createGame(level, cells);
  const b = until(s, () => s.lems[0], 5);
  const had = s.counts.guard, x0 = b && b.x;
  check(b && b.x < 0 && give(s, b, 'guard') === false && s.refusal.code === 'edge' && s.refusal.text === 'That is the edge of the level.' &&
    b.state === 'walk' && s.counts.guard === had, 'G6 First Snow: a Guard for a lemming still left of the picture is refused and kept, x ' + x0);
  until(s, () => b.x >= 12, 5);
  check(b.x >= 12 && b.x < 24 && give(s, b, 'guard') === false && s.refusal.code === 'edge' && s.counts.guard === had,
    'G6 First Snow: still refused 12 units in, x ' + b.x);
  until(s, () => b.x >= 24, 5);
  check(b.x >= 24 && b.x < 26 && give(s, b, 'guard') === true && b.state === 'guard' && s.counts.guard === had - 1 && s.refusal === null,
    'G6 First Snow: taken once it is 24 units in, x ' + b.x);
  const t = made();
  const c = firstAt(t, 300), left = t.counts.guard;
  check(c && c.x > 296 && give(t, c, 'guard') === false && t.refusal.code === 'edge' && c.state === 'walk' && t.counts.guard === left,
    'G6 a Guard within 24 of the right side is refused and kept, x ' + (c && c.x));
  check(give(t, c, 'glide') === true && c.glide, 'G6 only Guard is refused there: Glide is taken');
  until(t, () => c.dir < 0 && c.x <= 296, 20);
  check(c.x <= 296 && c.x > 290 && give(t, c, 'guard') === true && c.state === 'guard', 'G6 taken again once it is 24 units inside, x ' + c.x);
}

{   // R2: ground stops a builder however thin it is. It is moved about 11 units at a time, and once looked only at the far end
  const sides = [1, -1];
  let through = 0, inside = 0, tried = 0, refused = 0;
  for (const dir of sides) for (const wide of [1, 2, 4, 6]) for (let gap = 2; gap <= 60; gap++) {
    const s = empty(), x = dir > 0 ? 100 : 220;
    const near = Math.floor(x) + dir * gap, far = near + dir * (wide - 1);
    box(s, Math.min(near, far), 20, Math.max(near, far) + 1, 100, 1);
    const b = put(s, x, dir);
    if (!give(s, b, 'build')) { refused += s.refusal.code === 'noRoom' && b.state === 'walk'; continue; }
    tried++;
    let past = false, held = false;
    for (let i = 0; i < 400; i++) {
      step(s, DT);
      if ((b.x - near) * dir > 0) past = true;
      if (isGround(s, b.x, b.y - 2) && isGround(s, b.x, b.y - 11)) held = true;
    }
    through += past; inside += held;
  }
  check(tried === 344 && refused === 128 && through === 0,
    'R2 a builder never goes through a thin wall: ' + through + ' of ' + tried + ' did (' + refused + ' refused as having no room)');
  check(inside === 0, 'R2 nor comes to stand inside one: ' + inside + ' of ' + tried + ' did');
  let over = 0, low = 0;                    // walls no higher than its head, close enough to stand in the way of the very first piece
  for (const dir of sides) for (const wide of [1, 2, 4]) for (let high = 10; high <= 20; high++) for (let gap = 1; gap <= 11; gap++) {
    const s = empty(), x = dir > 0 ? 100 : 220, near = x + dir * gap, far = near + dir * (wide - 1);
    box(s, Math.min(near, far), 100 - high, Math.max(near, far) + 1, 100, 1);
    const b = put(s, x, dir);
    const had = s.counts.build, ok = give(s, b, 'build');
    low++;
    run(s, 0.5);
    if (ok || s.refusal.code !== 'noRoom' || s.counts.build !== had || b.state !== 'walk' || stairCells(s)) over++;
  }
  check(low === 726 && over === 0, 'R2 nor through one only as high as itself: ' + over + ' of ' + low + ' did');
  for (const dir of sides) {
    const s = empty(), x = dir > 0 ? 100 : 220, at = x + dir * 6;       // a bump a walker steps over, on the way to the first piece's place
    box(s, at, 91, at + 1, 100, 1);
    const b = put(s, x, dir);
    give(s, b, 'build');
    run(s, 14);
    check(b.q === 12, 'R2 a thin bump no higher than a step does not stop a builder heading ' + dir + ', pieces ' + b.q);
  }
  // a thin roof (10 rows, one clear row under it) over the third piece: a walker on the stair goes beneath, never into the roof
  for (const dir of sides) {
    const s = empty(), x = dir > 0 ? 100 : 220;
    laid(s, x, dir);
    const near = x + dir * 26, far = x + dir * 36;
    box(s, Math.min(near, far), 80, Math.max(near, far) + 1, 90, 1);
    const w = put(s, x - dir * 10, dir);
    let bad = 0;
    for (let i = 0; i < 120; i++) { step(s, DT); if (isGround(s, w.x, w.y - 2) && isGround(s, w.x, w.y - 11)) bad++; }
    check(bad === 0 && (w.x - far) * dir > 0 && w.dir === dir, 'R2 heading ' + dir + ': a walker on a stair passes beneath a thin low roof, not through it: ' + bad + ' steps inside, x ' + w.x.toFixed(1));
  }
  // First Snow, as random play found it (level1, seed 100543): a steep slope with a shaft dug close behind its crest
  const {level, cells} = read('level1');
  const s = createGame(level, cells), b = until(s, () => s.lems[0], 5);
  s.nextSpawn = 1e9;
  carve(s, 24.42 - 6.5, 240, 24.42 + 6.5, 299, false);
  Object.assign(b, {x: 42.72, y: 293, dir: -1});
  check(give(s, b, 'build') === false && s.refusal.code === 'noRoom', 'R2 First Snow: the builder on the slope is refused, it has no room');
  let bad = 0;
  for (let i = 0; i < 300; i++) { step(s, DT); if (b.alive && isGround(s, b.x, b.y - 2) && isGround(s, b.x, b.y - 11)) bad++; }
  check(bad === 0, 'R2 First Snow: a builder is not put inside the sliver of slope beside a shaft, steps inside ' + bad);
}

// ------------------------------------------------------------------ 2.5, R1: a Build that could lay nothing is not spent
{
  const refused = (s, b, what) => {
    const n = s.counts.build, was = solidSum(s), before = JSON.stringify(b);
    s.job = 'build';
    const ok = give(s, b, 'build');
    check(!ok && s.refusal.code === 'noRoom' && s.refusal.text === 'No room to build here.' && s.counts.build === n && s.job === 'build' &&
      JSON.stringify(b) === before, 'R1 build ' + what + ': refused and not spent, got ' + (ok ? 'taken' : s.refusal.code));
    run(s, 2);
    check(solidSum(s) === was, 'R1 build ' + what + ': nothing laid');
  };
  for (const dir of [1, -1]) {
    let s = empty();
    box(s, 100, 40, 220, 80, 1);
    refused(s, put(s, 160, dir), 'heading ' + dir + ' under a low roof');
    s = empty();
    box(s, 160 + dir * 9, 40, 160 + dir * 9 + 1, 100, 1);
    refused(s, put(s, 160, dir), 'heading ' + dir + ' at a thin wall');
    s = empty();
    box(s, 0, 0, 4, 100, 0); box(s, 316, 0, 320, 100, 0);
    refused(s, put(s, dir > 0 ? 312 : 8, dir), 'heading ' + dir + ' at the side of the level');
  }
  const {level, cells} = read('level1');
  for (const x of [231, 233.5, 236]) {
    const s = createGame(level, cells);
    const b = until(s, () => s.lems.find((o) => o.state === 'walk' && o.dir > 0 && o.y > 280 && o.y < 330 && Math.abs(o.x - x) <= 0.5));
    refused(s, b, 'First Snow, right-walker at ' + x + ' on the top gallery');
  }
  // the same, when the Build first walks to its spot: the way is there, the room is not
  const f = level.stair.from;
  const walker = (x) => {
    const s = createGame(level, cells);
    s.spawned = level.total; s.home = level.need;
    let y = 830; while (!isSolid(s, x, y + 0.5)) y++;
    return {s, b: put(s, x, 1, y)};
  };
  const BACK = 'It never reached the spot, so the build is given back.';
  {
    const {s, b} = walker(f.x0 - 20), n = s.counts.build;
    check(give(s, b, 'build') === true && b.aim?.job === 'build' && s.counts.build === n - 1, 'R1 build: it sets off for its spot');
    box(s, level.stair.x + 9, 830, level.stair.x + 12, 846, 1);          // something in the way of the first piece
    const laid0 = stairCells(s);
    until(s, () => !b.aim, 5);
    check(s.counts.build === n && b.state === 'walk' && s.say === BACK && stairCells(s) === laid0,
      'R1 build: no room at the spot: given back, got count ' + s.counts.build + '/' + n + ', ' + b.state + ', ' + s.say);
  }
  {   // turned by a guard on the way, where no piece fits either: given back
    const {s, b} = walker(f.x0 - 20), n = s.counts.build;
    give(s, b, 'build');
    const g = put(s, b.x + 12, 1, b.y);
    g.state = 'guard'; g.sent = null;
    box(s, Math.floor(b.x) + 14, b.y - 30, Math.floor(b.x) + 22, b.y - 19, 1);      // over head height: no room for a piece there
    until(s, () => !b.aim, 5);
    check(s.counts.build === n && b.state === 'walk' && s.say === BACK && stairCells(s) === 0,
      'R1 build stopped short where nothing fits: given back, got count ' + s.counts.build + '/' + n + ', ' + b.state);
  }
}

// ------------------------------------------------------------------ R2: the foot of a stair joins the ground its builder stands on
{
  // A bank that ends at x = 160 (mirrored for heading -1), a gap 60 wide over water or a deep pit, and a far bank.
  // rounded: the last two columns of the bank are a unit lower. roof: boxes of [x0, y0, x1, y1], given as for heading 1.
  const chasm = (dir, {water = true, rounded = false, roof = [], ground = null} = {}) => {
    const w = 320, h = 400, cells = new Uint8Array(w * h);
    const fill = (x0, y0, x1, y1, v) => {
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) cells[j * w + (dir > 0 ? i : w - 1 - i)] = v;
    };
    if (ground) for (let i = 0; i < w; i++) fill(i, ground(i), i + 1, h, 1);
    else {
      fill(0, 100, 160, h, 1); fill(220, 100, w, h, 1);
      if (water) fill(160, 150, 220, h - 10, 4);
      fill(160, h - 10, 220, h, 3);
      if (rounded) fill(158, 100, 160, 101, 0);
    }
    fill(0, 0, 4, 100, 3); fill(w - 4, 0, w, 100, 3);
    for (const [x0, y0, x1, y1] of roof) fill(x0, y0, x1, y1, 3);
    const level = {size: {w, h}, total: 8, need: 1, jobs: {guard: 0, dig: 0, tunnel: 0, slant: 0, climb: 0, glide: 0, build: 4},
      spawn: {x: 40, y: 100, dir: 1, first: 0, every: 1}, backLimit: -14, door: {x: 9999, y: 0}, text: {start: '', allHome: ''}};
    const s = createGame(level, cells);
    s.spawned = level.total; s.home = level.need;
    s.steps = [];
    s.emit = (type, d) => { if (type === 'step') s.steps.push(d); };
    return s;
  };
  // where the builder stands, t units back from the edge of the bank, and the height of the ground there
  const stand = (s, dir, x) => { let y = 90; while (!isSolid(s, x, y + 0.5)) y++; return put(s, x, dir, y); };
  const finishStair = (s, b) => until(s, () => b.state !== 'build', 20);
  // run until all of `lems` have walked on over the far bank, or somebody is lost; how many did not
  const across = (s, dir, lems) => {
    const past = new Set();
    until(s, () => {
      for (const f of lems) if (f.alive && (dir > 0 ? f.x > 225 : f.x < 95) && f.y === 100 && f.state === 'walk') past.add(f);
      return past.size === lems.length || s.lost;
    }, 30);
    return lems.length - past.size;
  };
  // columns with nothing solid at the stair's foot, from the builder's own on for 20
  const holes = (s, x, y, dir) => [...Array(20).keys()].map((k) => Math.floor(x) + dir * k)
    .filter((i) => ![-3, -2, -1, 0, 1].some((k) => isSolid(s, i + 0.5, y + k + 0.5)));
  const cellsOf = (s) => [...s.grid.stair.keys()].filter((c) => s.grid.stair[c]);
  // the first piece as it was before the foot was looked at: from 3 ahead of the feet, 14 long, wherever no ground is
  const oldFirst = (s, x, y, dir) => {
    const a = x + dir * 3, z = a + dir * 14, out = [];
    for (let j = y - 3; j <= y + 1; j++)
      for (let i = Math.floor(Math.min(a, z)); i <= Math.floor(Math.max(a, z)); i++)
        if (!isGround(s, i + 0.5, j + 0.5)) out.push(j * s.level.size.w + i);
    return out;
  };
  const firstPiece = (s, b) => {
    const want = oldFirst(s, b.x, b.y, b.dir);
    if (!give(s, b, 'build')) return {want, got: []};
    until(s, () => s.steps.length, 3);
    return {want, got: cellsOf(s), d: s.steps[0]};
  };
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

  for (const dir of [1, -1]) for (const water of [true, false]) for (const rounded of [false, true]) {
    const what = 'heading ' + dir + ' at a ' + (rounded ? 'rounded' : 'sharp') + ' brink over ' + (water ? 'water' : 'a pit');
    let open = 0, lost = 0, short = 0, refused = 0;
    for (let k = 0; k < 60; k++) {
      const x = dir > 0 ? 154 + k / 10 : 160 + k / 10;                  // every tenth of the last 6 units of the bank
      const s = chasm(dir, {water, rounded}), b = stand(s, dir, x), y = b.y;
      if (!give(s, b, 'build')) { refused++; continue; }
      finishStair(s, b);
      open += holes(s, x, y, dir).length > 0;
      b.alive = false;                        // (left to walk, it would be back from the far wall and into the gap)
      const three = [30, 40, 50].map((back) => stand(s, dir, x - dir * back));
      short += across(s, dir, three);
      lost += s.lost;
    }
    check(open === 0 && refused === 0, 'R2 ' + what + ': no empty column between the bank and the stair, ' + open + ' of 60 starts had one (' + refused + ' refused)');
    check(lost === 0 && short === 0, 'R2 ' + what + ': three who follow walk on, lost ' + lost + ', not over ' + short);
  }
  for (const dir of [1, -1]) {
    const way = ' heading ' + dir;
    const at = (back) => dir > 0 ? 160 - back : 160 + back;              // `back` units short of the edge
    for (const rounded of [false, true]) {
      let other = 0;
      // three units is the nearest asked about: there the bank's last column and the piece's first still meet
      for (const back of [3, 3.1, 3.5, 4, 5, 6.3, 10, 30]) {
        const s = chasm(dir, {rounded}), b = stand(s, dir, at(back)), x = b.x, y = b.y;
        const {want, got, d} = firstPiece(s, b);
        other += !(same(want, got) && d.x0 === x + dir * 3 && d.len === dir * 14 && d.top === y - 3 + 4.2 - 4.2);
      }
      check(other === 0, 'R2 begun 3 units or more back' + way + (rounded ? ' on a rounded bank' : '') + ': the first piece is as it was, ' + other + ' differ');
    }
    {   // written out: 10 back, columns 153 to 167 (either way), rows 97 to 99, and rows 100 and 101 where the bank is not
      const s = chasm(dir), b = stand(s, dir, at(10)), {got} = firstPiece(s, b);
      const x0 = 153, x1 = 167;
      const want = [];
      for (let j = 97; j <= 101; j++) for (let i = x0; i <= x1; i++) if (j < 100 || (dir > 0 ? i >= 160 : i <= 159)) want.push(j * 320 + i);
      check(same(want, got), 'R2 10 back' + way + ': the first piece is columns ' + x0 + ' to ' + x1 + ', got ' + got.length + ' cells of ' + want.length);
    }
    {   // half a unit short of the edge: one longer piece, back to the column next to the builder's, far end where it was
      const s = chasm(dir), x = dir > 0 ? 159.5 : 160.5, b = stand(s, dir, x), {got, d} = firstPiece(s, b);
      const x0 = dir > 0 ? 160 : 143, x1 = dir > 0 ? 176 : 159;      // today: 162 to 176 (143 to 157)
      const want = [];
      for (let j = 97; j <= 101; j++) for (let i = x0; i <= x1; i++) want.push(j * 320 + i);
      check(same(want, got) && s.steps.length === 1 && d.i0 === x0 && d.i1 === x1 && b.x === x + dir * 11 && b.y === 97,
        'R2 half a unit short' + way + ': one piece from column ' + x0 + ' to ' + x1 + ', got ' + (d ? d.i0 + ' to ' + d.i1 : 'none') + ', builder at ' + b.x);
    }
    {   // the gap is a ford: floor 5 below the bank, under water. Whoever follows would walk into it, not fall
      const s = chasm(dir, {water: false});
      for (let j = 100; j < 140; j++) for (let i = 160; i < 220; i++) {
        const c = j * 320 + (dir > 0 ? i : 319 - i);
        s.grid.solid[c] = j < 105 ? 0 : 1; s.grid.water[c] = j < 105 ? 1 : 0;
      }
      const b = stand(s, dir, at(0.5));
      give(s, b, 'build');
      finishStair(s, b);
      b.alive = false;
      const f = stand(s, dir, at(20));
      const short = across(s, dir, [f]);
      check(short === 0 && s.lost === 0, 'R2 a brink above a shallow pool' + way + ': the follower does not walk into the water, lost ' + s.lost);
    }
    {   // a second Build at the very end of a stair over water
      let open = 0, wet = 0, tried = 0;
      for (let k = 0; k < 30; k++) {
        const s = chasm(dir, {water: true}), x = dir > 0 ? 40 : 280;
        for (let j = 100; j < 400; j++) for (let i = 60; i < 260; i++) {        // the bank ends at 60, water to 260
          const c = j * 320 + (dir > 0 ? i : 319 - i);
          s.grid.solid[c] = j >= 390 ? 1 : 0; s.grid.water[c] = j >= 150 && j < 390 ? 1 : 0;
        }
        const first = stand(s, dir, x);
        give(s, first, 'build');
        finishStair(s, first);
        first.alive = false;
        const cols = cellsOf(s).map((c) => c % 320), tip = dir > 0 ? Math.max(...cols) + 1 : Math.min(...cols);
        const at2 = tip - dir * (3 - k / 10) - (dir > 0 ? 0 : 0.05);       // each tenth of the stair's last 3 units
        let y = 30; while (!isSolid(s, at2, y + 0.5)) y++;
        const b = put(s, at2, dir, y);
        if (!give(s, b, 'build')) continue;
        tried++;
        finishStair(s, b);
        open += holes(s, at2, y, dir).length > 0;
        // a follower from the bank, up the first stair and on to the second
        b.alive = false;
        const f = stand(s, dir, x - dir * 8);
        let past = false;
        until(s, () => { if ((f.x - (tip + dir * 30)) * dir > 0) past = true; return past || f.state === 'dead'; }, 20);
        wet += !past;
      }
      check(tried === 30 && open === 0, 'R2 a second stair from the end of a stair' + way + ' joins it: ' + open + ' of ' + tried + ' left a hole');
      check(tried === 30 && wet === 0, 'R2 and a walker goes up both' + way + ': ' + wet + ' did not');
    }
    {   // water that stands higher than the piece itself: reaching back would save nobody, so the piece is as it was
      const s = chasm(dir);
      for (let j = 80; j < 100; j++) for (let i = 160; i < 220; i++) s.grid.water[j * 320 + (dir > 0 ? i : 319 - i)] = 1;
      const b = stand(s, dir, at(0.5)), {want, got, d} = firstPiece(s, b);
      check(same(want, got) && d.len === dir * 14, 'R2 water deeper than the piece is high' + way + ': the first piece is as it was');
    }
    // a roof over the brink, over the two columns the piece must reach back over and no others
    const low = (rows, what, stale) => {
      const s = chasm(dir, {roof: [[160, rows[0], 162, rows[1]]]}), b = stand(s, dir, at(0.5)), n = s.counts.build, was = solidSum(s);
      if (stale) b.baked = true;                          // as one is left that has dug the pictured shaft
      const ok = give(s, b, 'build'), then = b.state;
      run(s, 2);
      check(!ok && s.refusal.code === 'noRoom' && s.counts.build === n && then === 'walk' && solidSum(s) === was,
        'R2 ' + what + way + ': refused and kept, got ' + (ok ? 'taken' : s.refusal.code));
    };
    low([40, 80], 'a low roof over the brink', false);
    low([80, 83], 'a thin ledge at head height over the brink', false);
    low([80, 83], 'the same ledge, for a lemming that has used the pictured shaft', true);
    {
      const s = chasm(dir, {roof: [[160, 40, 162, 79]]}), b = stand(s, dir, at(0.5)), y = b.y;
      const ok = give(s, b, 'build');
      finishStair(s, b);
      check(ok && holes(s, at(0.5), y, dir).length === 0, 'R2 a roof over the brink with just room under it' + way + ': taken and joined');
    }
    // slopes that whoever follows does not fall on: the first piece is as it was
    for (const [name, ground, back] of [
      ['a slope down of 4 a column', (i) => Math.min(130, 100 + 4 * Math.max(0, i - 159)), 0.5],
      ['a slope down of 9 a column', (i) => Math.min(130, 100 + 9 * Math.max(0, i - 159)), 0.5],
      ['a curb 5 high going up', (i) => i < 160 ? 100 : 95, 0.5],
      ['a slope down and up again', (i) => 100 + Math.max(0, 16 - 4 * Math.abs(i - 163)), 0.5]]) {
      const s = chasm(dir, {ground}), b = stand(s, dir, at(back));
      const f = stand(s, dir, at(back + 12));
      const {want, got, d} = firstPiece(s, b);
      finishStair(s, b);
      run(s, 4);
      check(same(want, got) && d.len === dir * 14 && f.alive && s.lost === 0,
        'R2 ' + name + way + ': the first piece is as it was (' + got.length + ' cells of ' + want.length + ') and nobody falls');
    }
  }
}

// ------------------------------------------------------------------ 2.5, R3: a stair across the way does not take a pending job
// Lay a stair from (x, 100) heading dir in a room of its own, and put it into s all at once.
function stamp(s, x, dir) {
  const t = empty();
  laid(t, x, dir);
  t.grid.stair.forEach((v, c) => { if (v && !s.grid.solid[c]) s.grid.stair[c] = s.grid.solid[c] = s.grid.wood[c] = 1; });
}
const BACK = (job) => 'It never reached the spot, so the ' + job + ' is given back.';
for (const dir of [1, -1]) {
  const way = ' heading ' + dir;
  // a room with a snow wall `at` units along, a walker 30 units before the stair's low end, on its way to tunnel
  const setUp = (at = 220, top = 40) => {
    const s = empty();
    box(s, Math.min(fx(dir, at), fx(dir, at + 20)), top, Math.max(fx(dir, at), fx(dir, at + 20)), 100, 1);
    const b = put(s, fx(dir, -30), dir), n = s.counts.tunnel;
    give(s, b, 'tunnel');
    return {s, b, n};
  };
  const keeps = ({s, b, n}, what) => {
    let inside = false;
    const got = until(s, () => { inside ||= isGround(s, b.x, b.y - 2) && isGround(s, b.x, b.y - 11); return b.state === 'tunnel' || !b.aim; }, 25);
    check(got && b.state === 'tunnel' && s.counts.tunnel === n - 1 && b.y === 100 && (b.x - fx(dir, 200)) * dir > 0 && !inside,
      'R3' + way + ', ' + what + ': keeps the tunnel and starts at its wall (' + b.state + ' x ' + b.x.toFixed(0) + ' y ' + b.y + ', ' + s.say + ')');
  };
  const gives = ({s, b, n}, what, job = 'tunnel') => {
    until(s, () => !b.aim, 25);
    check(!b.aim && b.state !== job && s.counts[job] === n, 'R3' + way + ', ' + what + ': given back (' + b.state + ', ' + s.counts[job] + '/' + n + ')');
  };
  {
    const c = setUp();
    stamp(c.s, fx(dir, 0), dir);
    let off = false;
    until(c.s, () => (off ||= c.b.state === 'fall' && c.b.y < 80), 10);
    check(off && c.b.aim?.job === 'tunnel', 'R3' + way + ': it climbs the stair, walks off the top, and still has the job on the way down');
    keeps(c, 'off the high end of a stair');
  }
  {
    const c = setUp();
    stamp(c.s, fx(dir, 0), dir);
    span(c.s, dir, 85, 105, 20, 60, 1);
    let through = false;
    until(c.s, () => (through ||= c.b.through), 10);
    check(through && c.b.aim?.job === 'tunnel', 'R3' + way + ': it drops through the stair under a low roof and still has the job');
    check(c.b.state === 'fall' && !give(c.s, c.b, 'glide') && c.s.refusal.code === 'headingTunnel' && !c.b.glide,
      'R3' + way + ': still on its way while it drops: a glider is refused too, ' + c.b.state + ' ' + c.s.refusal?.code);
    keeps(c, 'through a stair');
  }
  {
    const c = setUp();
    stamp(c.s, fx(dir, 130), -dir);
    keeps(c, 'a stair met from its high end, walked under');
  }
  {   // the stair leads up to the very wall it was going to tunnel: it tunnels there
    const c = setUp(100);
    stamp(c.s, fx(dir, 0), dir);
    until(c.s, () => c.b.state === 'tunnel' || !c.b.aim, 20);
    check(c.b.state === 'tunnel' && c.b.y < 91 && c.s.counts.tunnel === c.n - 1, 'R3' + way + ': up the stair to the wall itself: it tunnels there, y ' + c.b.y);
  }
  {   // the stair carries it up and over its place: given back, and no twigs are cut
    const c = setUp(100, 82);
    stamp(c.s, fx(dir, 0), dir);
    const twig = stairCells(c.s);
    gives(c, 'carried up and over a low wall');
    check(stairCells(c.s) === twig && c.s.say === BACK('tunnel'), 'R3' + way + ': nothing cut, and the line says so: ' + c.s.say);
  }
  {   // a guard beyond the stair turns it: met when it is met
    const c = setUp();
    stamp(c.s, fx(dir, 0), dir);
    const g = put(c.s, fx(dir, 160), dir);
    give(c.s, g, 'guard');
    gives(c, 'turned by a guard past the stair');
  }
  {   // off the end of a stair into a pit it cannot climb out of: it can no longer get there
    const c = setUp();
    stamp(c.s, fx(dir, 0), dir);
    span(c.s, dir, 100, 150, 100, 130, 0);
    gives(c, 'off a stair into a pit');
  }
  // the same for a dig on its way to the shaft the picture knows
  const dig = (at) => {
    const s = empty({}, {shaft: {x: fx(dir, at), snap: 300, fromY: 0, toY: 200, halfWidth: 11}});
    const b = put(s, fx(dir, -30), dir), n = s.counts.dig;
    give(s, b, 'dig');
    stamp(s, fx(dir, 0), dir);
    return {s, b, n};
  };
  {
    const c = dig(190);
    until(c.s, () => c.b.state === 'dig' || !c.b.aim, 20);
    check(c.b.state === 'dig' && c.b.x === fx(dir, 190) && c.b.y === 100 && c.s.counts.dig === c.n - 1,
      'R3' + way + ': a pending dig goes over a stair and digs at its shaft (' + c.b.state + ' y ' + c.b.y + ')');
  }
  {
    const c = dig(80), twig = stairCells(c.s);
    gives(c, 'a pending dig carried up over its shaft', 'dig');
    check(stairCells(c.s) === twig, 'R3' + way + ': and no twigs are dug');
  }
  {   // a builder blocks like a guard: started a hair ahead of a pending lemming, it turns it (seed 40039 on First Snow)
    const s = empty();
    box(s, Math.min(fx(dir, -50), fx(dir, -40)), 40, Math.max(fx(dir, -50), fx(dir, -40)), 100, 1);
    const b = put(s, 160, -dir), n = s.counts.tunnel;
    give(s, b, 'tunnel');
    const g = put(s, b.x - dir * 1.3, dir);
    check(give(s, g, 'build') === true, 'R3' + way + ': a build beside a pending tunneller');
    step(s, DT);
    check(!b.aim && s.counts.tunnel === n && stairCells(s) === 0, 'R3' + way + ': the builder itself turns it, before any piece is laid');
  }
}
{   // drowned on the way: the job goes back
  const s = empty();
  box(s, 200, 40, 220, 100, 1);
  const b = put(s, 40), n = s.counts.tunnel;
  give(s, b, 'tunnel');
  for (let j = 98; j < 100; j++) for (let i = 80; i < 90; i++) s.grid.water[j * s.level.size.w + i] = 1;
  until(s, () => !b.alive || b.state === 'dead', 10);
  check(s.lost === 1 && s.counts.tunnel === n && !b.aim && /Splash/.test(s.say), 'R3 drowned on the way: the tunnel is given back, ' + s.counts.tunnel + '/' + n);
}

// ------------------------------------------------------------------ 2.5, R5: a lost level's reason gives the count as it ended
{
  const s = made([], {}, {total: 10, need: 8, door: {x: 280, y: 100}});
  until(s, () => s.spawned === 10);
  for (const i of [0, 1, 2]) lose(s, s.lems[i]);
  const card = 'Too many lost. 8 needed, only 7 left.';
  check(s.hopelessReason === card, 'R5 the card during play: ' + s.hopelessReason);
  lose(s, s.lems[3]);
  until(s, () => s.over, 60);
  check(s.over && s.home === 6 && s.endReason === 'Too many lost. 8 needed, only 6 home.' && s.hopelessReason === card,
    'R5 at the end: ' + s.endReason + ' (card: ' + s.hopelessReason + ')');
}

// ------------------------------------------------------------------ 2.5, R1: stair pieces alone are nothing to dig
{
  const ground = (s) => s.grid.solid.reduce((a, v, c) => a + (v && !s.grid.stair[c] ? 1 : 0), 0);
  // a stair over a gap, with water in it or with only air
  const bridge = (water) => {
    const s = empty();
    box(s, 130, 100, 230, 240, 0);
    if (water) for (let j = 150; j < 240; j++) for (let i = 130; i < 230; i++) s.grid.water[j * s.level.size.w + i] = 1;
    stamp(s, 125, 1);
    return s;
  };
  for (const water of [true, false]) for (const job of ['dig', 'tunnel', 'slant']) for (const dir of [1, -1]) {
    const s = bridge(water), what = job + ' heading ' + dir + ' mid-stair over ' + (water ? 'water' : 'air');
    const w = put(s, 100, 1), f = put(s, 40, 1);
    until(s, () => w.x >= 175, 10);
    w.dir = dir;
    const n = s.counts[job], was = stairCells(s), before = JSON.stringify(w);
    s.job = job;
    const ok = give(s, w, job);
    // heading down and back, a tunnel has only air in front of it: there the older line is the true one
    const code = job === 'tunnel' && dir < 0 ? 'noWall' : 'nothing';
    check(!ok && s.refusal.code === code && s.refusal.text === REFUSAL[code] && s.counts[job] === n && s.job === job &&
      JSON.stringify(w) === before, what + ': refused and kept, got ' + (ok ? 'taken' : s.refusal.code));
    until(s, () => f.x > 260 && f.state === 'walk', 30);
    check(stairCells(s) === was && f.alive && f.x > 260 && s.lost === 0, what + ': the stair is whole and the band crosses');
  }
  // the foot of a stair lying on ground: taken, ground and the pieces in the bite go, as before
  for (const job of ['dig', 'slant', 'tunnel']) {
    const s = empty();
    stamp(s, 100, 1);
    if (job === 'tunnel') box(s, 130, 40, 150, 100, 1);
    const w = put(s, 96);
    until(s, () => w.x >= (job === 'tunnel' ? 122 : 108), 10);
    const n = s.counts[job], g = ground(s), t = stairCells(s), y = w.y;
    check(y < 100 && give(s, w, job) === true && s.counts[job] === n - 1, job + " on a stair's foot over ground: taken, y " + y);
    run(s, 2);
    check(ground(s) < g && stairCells(s) < t, job + " on a stair's foot: ground and pieces go (" + (g - ground(s)) + ', ' + (t - stairCells(s)) + ')');
  }
  // a dig from above that breaks through on to a stair below, close under or well under
  for (const gap of [1, 4, 10]) {
    const s = empty();
    box(s, 4, 112, 316, 220, 0);
    twigs(s, 120, 112 + gap, 200, 117 + gap);
    const w = put(s, 160), t = stairCells(s);
    check(give(s, w, 'dig') === true, 'dig through a slab with a stair ' + gap + ' below: taken');
    until(s, () => w.state === 'walk', 10);
    const landed = w.y === 112 + gap && isStair(s, w.x, w.y + 0.5), x0 = w.x;
    run(s, 0.3);
    check(stairCells(s) === t && w.alive && w.state !== 'dig' && landed && w.x !== x0,
      'dig on to a stair ' + gap + ' below: the stair stays, the digger lands on it and walks on (' + w.state + ' y ' + w.y + ', ' + (t - stairCells(s)) + ' cells cut)');
  }
  for (const dir of [1, -1]) {   // a tunnel with stair pieces lying against the far side of its wall
    const s = empty(), x = dir > 0 ? 120 : 200;
    ahead(box, s, x, dir, 20, 40, 40, 100, 1);
    ahead(twigs, s, x, dir, 40, 80, 82, 100);
    const w = put(s, x, dir), t = stairCells(s), g = ground(s);
    check(give(s, w, 'tunnel') === true, 'tunnel heading ' + dir + ' with a stair behind the wall: taken');
    until(s, () => w.state === 'tunnel', 5);
    until(s, () => w.state !== 'tunnel', 15);
    const far = (i) => (i + 0.5 - x) * dir > 49;
    let cut = 0;
    for (let j = 82; j < 100; j++) for (let i = 4; i < 316; i++) if (far(i) && (i + 0.5 - x) * dir < 80 && !s.grid.stair[j * 320 + i]) cut++;
    check(ground(s) < g && cut === 0 && w.alive, 'tunnel heading ' + dir + ': through the wall, the pieces beyond its last bite stay (' + cut + ' cells cut)');
  }
  {   // a slant that comes out with a stair lying under and ahead of it
    const s = empty();
    box(s, 4, 130, 316, 220, 0);
    twigs(s, 115, 150, 200, 154);
    const w = put(s, 60), t = stairCells(s);
    check(give(s, w, 'slant') === true, 'slant out under a stair: taken');
    until(s, () => w.state !== 'slant', 15);
    run(s, 2);
    check(stairCells(s) === t && w.alive, 'slant out under a stair: it ends in the open and the stair stays (' + (t - stairCells(s)) + ' cells cut)');
  }
  // taken with ground ahead, then pieces laid across its face before the first bite: given back, the pieces stay
  for (const job of ['dig', 'tunnel']) {       // (a slant on a floor is into ground with its first bite)
    const s = empty();
    box(s, 140, 40, 160, 100, 1);
    const w = put(s, 134), n = s.counts[job];
    check(give(s, w, job) === true, job + ' with ground ahead: taken');
    if (job === 'dig') { box(s, 100, 100, 200, 240, 0); twigs(s, 120, 100, 150, 104); }
    else { box(s, 140, 40, 160, 100, 0); twigs(s, 137, 70, 141, 99); }
    const t = stairCells(s);
    run(s, 1);
    check(s.counts[job] === n && w.state !== job && stairCells(s) === t && /given back/.test(s.say),
      job + ': pieces laid across it before it took ground: given back, ' + s.counts[job] + '/' + n + ' ' + w.state);
  }
  // on its way, and the place turns out to hold only stair pieces: given back
  {
    const s = empty({}, {shaft: {x: 140, snap: 300, fromY: 0, toY: 200, halfWidth: 11}});
    const w = put(s, 60), n = s.counts.dig;
    give(s, w, 'dig');
    box(s, 130, 100, 230, 240, 0);
    stamp(s, 125, 1);
    const t = stairCells(s);
    until(s, () => !w.aim, 10);
    run(s, 0.5);
    check(s.counts.dig === n && w.state !== 'dig' && stairCells(s) === t, 'a pending dig whose place is stair only: given back (' + w.state + ', ' + s.counts.dig + '/' + n + ')');
    const b = put(s, 140, 1, 100);
    while (!isSolid(s, b.x, b.y - 0.5 + 1) && b.y > 60) b.y--;
    b.y = 94;
    check(!give(s, b, 'dig') && s.refusal.code === 'nothing' && s.counts.dig === n, 'a dig given on the shaft spot over stair only: refused, ' + s.refusal?.code);
  }
  {
    const s = empty();
    box(s, 200, 40, 220, 100, 1);
    const w = put(s, 40), n = s.counts.tunnel;
    give(s, w, 'tunnel');
    box(s, 200, 40, 220, 100, 0);
    twigs(s, 202, 82, 215, 86);
    const t = stairCells(s);
    until(s, () => !w.aim, 15);
    run(s, 0.5);
    check(s.counts.tunnel === n && w.state === 'walk' && stairCells(s) === t, 'a pending tunnel whose place is stair only: given back (' + w.state + ', ' + s.counts.tunnel + '/' + n + ')');
  }
}

{   // 2.5: pieces lying on a floor at the very edge of a level. Wherever a slant starts, no piece goes unless ground does.
    // (The fuzz, level1 seed 1700344: the dry run saw ground a hair short of the edge and the slant itself did not.)
  const bad = [];
  for (const dir of [1, -1]) for (let r = 102; r <= 108; r++) for (let d = 9; d <= 20; d += 0.05) {
    const s = empty();
    box(s, 0, 0, 4, 100, 0); box(s, 316, 0, 320, 100, 0);
    box(s, 0, 100, 320, r, 0); twigs(s, 0, 100, 320, r);
    const w = put(s, dir > 0 ? 320 - d : d, dir), t = stairCells(s);
    const solid = () => s.grid.solid.reduce((a, v) => a + v, 0), g = solid() - t;
    if (!give(s, w, 'slant')) continue;
    for (let i = 0; i < 90; i++) step(s, i % 2 ? 0.05 : 1 / 30);
    if (stairCells(s) < t && solid() - stairCells(s) === g) bad.push(dir + ':' + r + ':' + d.toFixed(2));
  }
  check(!bad.length, 'no stair piece goes without ground at the edge of the level: ' + bad.length + ' starts, ' + bad.slice(0, 4).join(' '));
}

// ------------------------------------------------------------------ 2.6, R3: a stair, or a thin floor, is a floor to a tunneller
// (The checker, 31 Dec 2026: a Tunnel given on a stair that ends against a wall was spent on a sliver. Its one probe ten
// units under its feet went right past a stair, and it ended after one step.)
// A whole stair heading dir, a snow wall 30 wide on the very next column after its last one, and a walker at its top.
const wallColumn = (s, x, w0, dir) => (x - (dir > 0 ? w0 : w0 + 1)) * dir;       // how far x is into a wall that begins at column w0
function stairToWall(dir) {
  const s = empty();
  stamp(s, fx(dir, 0), dir);
  const w = s.level.size.w, cols = [];
  for (let c = 0; c < s.grid.stair.length; c++) if (s.grid.stair[c]) cols.push(c % w);
  const w0 = dir > 0 ? Math.max(...cols) + 1 : Math.min(...cols) - 1;
  box(s, Math.min(w0, w0 + dir * 29), 20, Math.max(w0, w0 + dir * 29) + 1, 100, 1);
  return {s, w0};
}
// Cells of ground left at a tunneller's height (the 21 rows over y) in the columns `a` to `b` of the wall.
function leftIn(s, w0, dir, y, a, b) {
  let n = 0;
  for (let k = a; k < b; k++) for (let j = y - 21; j < y; j++) n += s.grid.solid[j * s.level.size.w + w0 + dir * k];
  return n;
}
for (const dir of [1, -1]) {
  const way = ' heading ' + dir;
  {   // given at the top: right through the wall, spent once, the stair whole, and one who follows goes up and through
    const {s, w0} = stairToWall(dir), twig = stairCells(s), n = s.counts.tunnel;
    const b = put(s, fx(dir, -30), dir);
    until(s, () => wallColumn(s, b.x, w0, dir) > -8, 20);
    const y = b.y, ok = give(s, b, 'tunnel');
    until(s, () => b.state !== 'tunnel', 15);
    check(y === 64 && ok && s.counts.tunnel === n - 1 && leftIn(s, w0, dir, y, 0, 30) === 0 && wallColumn(s, b.x, w0, dir) > 20 && b.alive,
      'R3' + way + ': a Tunnel at the top of a stair against a wall goes right through (x ' + b.x.toFixed(0) + ', ' + leftIn(s, w0, dir, y, 0, 30) + ' cells left)');
    check(stairCells(s) === twig, 'R3' + way + ': and the stair stays whole (' + twig + ' -> ' + stairCells(s) + ')');
    const f = put(s, fx(dir, -30), dir);
    const r = follow(s, f, () => wallColumn(s, f.x, w0, dir) > 40 && f.state === 'walk');
    check(r.done && !r.turned && r.top === y && f.alive && f.y === 100 && s.lost === 0,
      'R3' + way + ': one who follows walks up and through, and down on the far side (x ' + f.x.toFixed(0) + ', y ' + f.y + ', turned ' + r.turned + ')');
  }
  {   // the second tunneller of fuzz game 5900532: the first seven columns of the wall already gone at its height. Wherever
      // near the end it stands, at whatever frame time, it is never spent with nothing removed, and it goes through.
    const bad = [];
    let tried = 0;
    for (const dt of [1 / 60, 1 / 30, 0.013, 0.0171, 0.019, 0.05]) for (let d = -0.4; d <= 0.6; d += 0.01) {
      const {s, w0} = stairToWall(dir);
      box(s, Math.min(w0, w0 + dir * 6), 43, Math.max(w0, w0 + dir * 6) + 1, 64, 0);
      const b = put(s, (dir > 0 ? w0 : w0 + 1) - dir * d, dir, 64), n = s.counts.tunnel, was = solidSum(s), twig = stairCells(s);
      tried++;
      const ok = give(s, b, 'tunnel');
      for (let k = 0; k < 2000 && b.state === 'tunnel'; k++) step(s, dt);
      if (!ok || s.counts.tunnel !== n - 1 || solidSum(s) === was || stairCells(s) !== twig || leftIn(s, w0, dir, 64, 0, 30) || !b.alive)
        bad.push(d.toFixed(2) + '@' + dt.toFixed(3) + (ok ? ':' + (was - solidSum(s)) : ':' + s.refusal.code));
    }
    check(!bad.length, 'R3' + way + ': the second tunneller at a wall off a stair goes through, never spent on nothing: ' + bad.length + ' of ' + tried + ', ' + bad.slice(0, 4).join(' '));
  }
  // a wall on a floor over a cave: thinner than the old probe was deep, and it still goes through
  for (const thick of [1, 3, 6, 9]) {
    const s = empty();
    box(s, 4, 100, 316, 220, 0);
    box(s, 4, 100, 316, 100 + thick, 1);
    const x = dir > 0 ? 122 : 198, w0 = dir > 0 ? 130 : 189;
    box(s, 130, 40, 190, 100, 1);
    const b = put(s, x, dir), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
    until(s, () => b.state !== 'tunnel', 20);
    run(s, 1);
    check(ok && s.counts.tunnel === n - 1 && leftIn(s, w0, dir, 100, 0, 60) === 0 && b.alive && b.y === 100 && wallColumn(s, b.x, w0, dir) > 59,
      'R3' + way + ': through a wall on a floor ' + thick + ' thick (x ' + b.x.toFixed(0) + ', y ' + b.y + ', ' + leftIn(s, w0, dir, 100, 0, 60) + ' cells left)');
  }
  // the floor gives out inside the wall: it ends there still, unless there is something within a step and one of its feet
  for (const [below, goes] of [[null, false], [111, false], [110, true]]) {
    const s = empty();
    box(s, 4, 100, 316, 220, 0);
    const x = dir > 0 ? 122 : 198, w0 = dir > 0 ? 130 : 189;
    box(s, dir > 0 ? 4 : 170, 100, dir > 0 ? 150 : 316, 130, 1);                  // a floor as far as 20 columns into the wall
    if (below) box(s, 4, below, 316, below + 4, 1);
    box(s, 130, 40, 190, 100, 1);
    const b = put(s, x, dir), ok = give(s, b, 'tunnel');
    until(s, () => b.state !== 'tunnel', 20);
    const left = leftIn(s, w0, dir, 100, 0, 60);
    check(ok && (goes ? left === 0 : left > 500 && Math.abs(wallColumn(s, b.x, w0, dir) - 20) < 1.5),
      'R3' + way + ': the floor gives out in the wall, ' + (below ? 'another ' + (below - 100) + ' down' : 'nothing under') + (goes ? ': it goes on' : ': it ends there') + ' (' + left + ' cells left)');
  }
  // out of its wall on to a stair: it ends there, the stair stays and it walks on over it
  for (const wide of [6, 30]) {
    const s = empty(), w0 = dir > 0 ? 130 : 189;
    const edge = w0 + dir * wide + (dir > 0 ? 0 : 1);                                // the far face of the wall
    box(s, dir > 0 ? edge : 60, 100, dir > 0 ? 260 : edge, 220, 0);                  // beyond it, a drop with a stair lying level over it
    twigs(s, dir > 0 ? edge : 60, 100, dir > 0 ? 260 : edge, 105);
    box(s, Math.min(w0, w0 + dir * (wide - 1)), 40, Math.max(w0, w0 + dir * (wide - 1)) + 1, 100, 1);
    const b = put(s, dir > 0 ? 122 : 198, dir), n = s.counts.tunnel, twig = stairCells(s), ok = give(s, b, 'tunnel');
    until(s, () => b.state !== 'tunnel', 20);
    const at = wallColumn(s, b.x, w0, dir);
    run(s, 1);
    check(ok && s.counts.tunnel === n - 1 && leftIn(s, w0, dir, 100, 0, wide) === 0 && stairCells(s) === twig && at < wide + 12 &&
      b.alive && b.state === 'walk' && b.y === 100 && wallColumn(s, b.x, w0, dir) > at + 15,
      'R3' + way + ': out of a wall ' + wide + ' wide on to a stair it ends there and walks on (ended ' + at.toFixed(1) + ' in, ' + b.state + ' y ' + b.y + ')');
  }
}

// ------------------------------------------------------------------ 2.7, E1: the wave at the door is the one that makes the pass mark
// (The one who stays 0.85 s longer was the one before it: seventh on a level that needs eight.)
{
  // play `s` to its end, noting the lemmings in the order they step into the door
  const arrivals = (name) => {
    const order = [];
    const watch = {key: 'watch', when: (b) => { if (b.state === 'exit' && !order.includes(b)) order.push(b); return false; }};
    const {level, cells} = read(name);
    const r = playScript(level, cells, [...scripts[name], watch]);
    return {level, order, state: r.state};
  };
  for (const name of Object.keys(scripts)) {
    const {level, order, state} = arrivals(name);
    const waves = order.map((b) => b.wave);
    check(state.home === level.total && order.length === level.total && waves.every((v, i) => v === (i === level.need - 1 ? 0.85 : 0)),
      'E1 ' + name + ': the wave is on arrival ' + level.need + ' of ' + order.length + ' and on no other (got ' + waves.map((v, i) => (v ? i + 1 + ':' + v : '')).filter(Boolean).join(' ') + ')');
  }
  {   // only seven get to the door, of ten where eight are needed: nobody waves the longer wave
    const s = made([], {guard: 3}, {total: 10, need: 8, door: {x: 200, y: 100}});
    const order = [], held = new Set();
    until(s, () => {
      for (const b of s.lems) {
        if (b.id >= 7 && b.state === 'walk' && !held.has(b) && give(s, b, 'guard')) held.add(b);
        if (b.state === 'exit' && !order.includes(b)) order.push(b);
      }
      return false;
    }, 40);
    check(held.size === 3 && order.length === 7 && s.home === 7 && order.every((b) => b.wave === 0),
      'E1: where only seven reach the door nobody gets the longer wave (' + order.length + ' arrived, ' + order.filter((b) => b.wave).length + ' with it)');
  }
}

// ------------------------------------------------------------------ 2.7, R1: ice and stone under a stair stay ice and stone
// (The Level 10 checker, 31 Dec 2026: the first piece of a stair overlaps the top rows of the ice it starts from. With
// wood on them those rows counted as diggable, so a Dig on the stair's foot was taken, holed the stair and drowned the band.)
{
  const W = 320;
  // cells of ice or stone that are no longer there, against `was`, a copy of the solid grid
  const gone = (s, was) => s.grid.hard.reduce((a, h, c) => a + (h && was[c] && !s.grid.solid[c] ? 1 : 0), 0);
  const under = (s) => s.grid.hard.reduce((a, h, c) => a + (h && s.grid.wood[c] ? 1 : 0), 0);
  // a floor of snow (1), ice (3) or stone (3, and earth), and a whole stair begun on it at x = fx(dir, 0)
  const begun = (dir, v, stone) => {
    const s = empty();
    box(s, 4, 100, 316, 220, v);
    if (stone) for (let c = 100 * W; c < 220 * W; c++) s.grid.earth[c] = 1;
    laid(s, fx(dir, 0), dir);
    return s;
  };
  // a walker put on the first piece, going `way` along the stair's own direction
  const onFoot = (s, dir, way, at = 7) => {
    const w = put(s, fx(dir, at), dir * way);
    let y = 90;
    while (!isSolid(s, w.x, y + 0.5)) y++;
    w.y = y;
    return w;
  };
  for (const [what, stone] of [['ice', false], ['stone', true]]) for (const dir of [1, -1]) for (const job of ['dig', 'slant']) for (const way of [1, -1]) {
    if (job === 'dig' && way < 0) continue;
    const s = begun(dir, 3, stone), w = onFoot(s, dir, way, job === 'dig' ? 10 : way > 0 ? 3 : 12);      // a dig here holds no ice but what the wood lies on
    const n = s.counts[job], was = s.grid.solid.slice(), twig = stairCells(s), y = w.y, marked = under(s);
    s.job = job;
    const ok = give(s, w, job);
    check(y < 100 && marked > 0 && !ok && s.refusal.code === 'hard' && s.refusal.text === REFUSAL.hard && s.counts[job] === n && s.job === job && w.state === 'walk',
      'R1 ' + job + ' on the first piece of a stair begun on ' + what + ', heading ' + dir + ', walker going ' + (dir * way) + ': refused, not spent (' + (ok ? 'taken' : s.refusal.code) + ', y ' + y + ')');
    run(s, 2);
    check(stairCells(s) === twig && gone(s, was) === 0, 'R1 and the stair is whole and no ' + what + ' is gone (' + (twig - stairCells(s)) + ' stair cells, ' + gone(s, was) + ' cells of ' + what + ')');
  }
  for (const dir of [1, -1]) {   // begun on snow it digs as before: ground and the pieces in the bite go
    const s = begun(dir, 1, false), w = onFoot(s, dir, 1, 10), n = s.counts.dig, twig = stairCells(s), y = w.y;
    const ok = give(s, w, 'dig');
    run(s, 2);
    check(y < 100 && ok && s.counts.dig === n - 1 && w.y > 110 && stairCells(s) < twig,
      'R1 dig on the first piece of a stair begun on snow, heading ' + dir + ': taken, snow and pieces go (y ' + y + ' -> ' + w.y.toFixed(0) + ', ' + (twig - stairCells(s)) + ' cut)');
  }
  for (const dir of [1, -1]) {   // a tunnel into a low lump of ice that a stair lies over
    const s = empty();
    box(s, Math.min(fx(dir, 3), fx(dir, 17)), 99, Math.max(fx(dir, 3), fx(dir, 17)), 100, 3);
    laid(s, fx(dir, 0), dir);
    span(s, dir, 8, 20, 40, 92, 1);                    // and a snow wall just beyond, at chest height: ground for the tunnel
    const w = put(s, fx(dir, -1), dir), n = s.counts.tunnel, was = s.grid.solid.slice(), twig = stairCells(s), marked = under(s);
    const ok = give(s, w, 'tunnel');
    run(s, 2);
    check(marked > 0 && !ok && s.refusal.code === 'hard' && s.counts.tunnel === n && stairCells(s) === twig && gone(s, was) === 0,
      'R1 tunnel at ice under a stair, heading ' + dir + ': refused, not spent, nothing gone (' + (ok ? 'taken' : s.refusal.code) + ', ' + gone(s, was) + ' cells of ice)');
    check(carve(s, Math.min(fx(dir, 4), fx(dir, 10)), 97, Math.max(fx(dir, 4), fx(dir, 10)), 99, false) === 'hard' && gone(s, was) === 0 && stairCells(s) === twig,
      'R1 heading ' + dir + ': the ground itself takes nothing from a box with ice under wood');
  }
  for (const dir of [1, -1]) {   // the kinder dig sees the ice under the wood too: it steps aside and leaves it
    const s = empty();
    box(s, Math.min(fx(dir, 10), fx(dir, 16)), 100, Math.max(fx(dir, 10), fx(dir, 16)), 102, 3);
    laid(s, fx(dir, 0), dir);
    const w = onFoot(s, dir, -1, 5), n = s.counts.dig, was = s.grid.solid.slice();
    const ok = give(s, w, 'dig');
    run(s, 3);
    check(ok && s.counts.dig === n - 1 && w.y > 110 && gone(s, was) === 0,
      'R1 dig beside ice under a stair, heading ' + dir + ': taken, moved clear of it, no ice gone (' + (ok ? 'y ' + w.y.toFixed(0) : s.refusal.code) + ', ' + gone(s, was) + ' cells of ice)');
  }
}

// ------------------------------------------------------------------ 2.6, R3: on a stair a Tunnel is for the wall the stair leads to
// (Measured 31 Dec: a stair mostly stops a little short of its wall, and the crack looked like a drop to a tunneller:
// "No wall ahead to tunnel." with the wall in front of the lemming's nose.)
{
  // one whole stair each way, laid once and copied
  const planks = new Map([1, -1].map((dir) => { const t = empty(); laid(t, fx(dir, 0), dir); return [dir, t.grid.stair.slice()]; }));
  // a room with that stair in it; `end` is its last column, and col(k) the k-th column beyond
  const room = (dir) => {
    const s = empty(), w = s.level.size.w, cols = [];
    planks.get(dir).forEach((v, c) => { if (v) { s.grid.stair[c] = s.grid.solid[c] = s.grid.wood[c] = 1; cols.push(c % w); } });
    const end = dir > 0 ? Math.max(...cols) : Math.min(...cols);
    return {s, dir, end, col: (k) => end + dir * k};
  };
  // columns a to b beyond the stair's end (both in), in the rows y0 to y1
  const slab = (r, a, b, y0, y1, v) => box(r.s, Math.min(r.col(a), r.col(b)), y0, Math.max(r.col(a), r.col(b)) + 1, y1, v);
  const cells = (s, f) => { const w = s.level.size.w; let n = 0; for (let c = 0; c < s.grid.solid.length; c++) n += f(c % w, Math.floor(c / w), c) ? 1 : 0; return n; };
  // everything a refusal must leave alone
  const asItWas = (s, b) => JSON.stringify([s.counts, b]) + cells(s, (i, j, c) => s.grid.solid[c]) + ',' + cells(s, (i, j, c) => s.grid.wood[c]) + ',' + stairCells(s);
  // the moments a Tunnel is given: every 7 units from 30 before the stair's foot, and on its last column
  const places = (r) => {
    const last = (r.end + (r.dir > 0 ? 0 : 0.9) - fx(r.dir, 0)) * r.dir, out = [];
    for (let d = -30; d < last; d += 7) out.push(d);
    return [...out, last];
  };
  // a walker from 30 before the foot, walked to `d` units along
  const walkerAt = (r, d) => {
    const b = put(r.s, fx(r.dir, -30), r.dir);
    if (d > -30) until(r.s, () => (b.x - fx(r.dir, d)) * r.dir >= 0, 20);
    return b;
  };
  // give it the Tunnel and see it out; three then follow from the start
  const bore = (r, b, follows = true) => {
    const {s, dir} = r, n = s.counts.tunnel, stair = [], wood = s.grid.wood.slice();
    s.grid.stair.forEach((v, c) => { if (v) stair.push(c); });
    const got = {ok: give(s, b, 'tunnel'), y: null, why: s.refusal?.code};
    if (!got.ok) return got;
    until(s, () => { if (b.state === 'tunnel') got.y ??= b.y; return got.y !== null ? b.state !== 'tunnel' : !b.aim; }, 30);
    got.spent = s.counts.tunnel === n - 1;
    got.cut = stair.filter((c) => !s.grid.stair[c]).length;
    // ground that was not wood and is now, from its wall on
    got.wooded = cells(s, (i, j, c) => s.grid.wood[c] && !wood[c] && !s.grid.stair[c]);
    if (follows) {
      const band = [0, 1, 2].map((k) => put(s, fx(dir, -30 - 6 * k), dir));
      const across = (f) => (f.x - r.col(60)) * dir > 0 && f.state === 'walk';
      got.band = !!until(s, () => band.every(across), 40) && band.every((f) => f.alive) && s.lost === 0;
    }
    return got;
  };
  // ground left at the tunneller's height from the stair's end to 60 beyond it
  const left = (r, y) => cells(r.s, (i, j, c) => r.s.grid.solid[c] && !r.s.grid.stair[c] && (i - r.end) * r.dir > 0 && (i - r.end) * r.dir <= 60 && j >= y - 21 && j < y);
  const through = (r, got) => got.ok && got.spent && got.y !== null && left(r, got.y) === 0 && got.cut === 0 && got.wooded === 0 && got.band !== false;
  const told = (d, got) => d + (got.ok ? ':spent ' + got.spent + ' y ' + got.y + ' cut ' + got.cut + ' wooded ' + got.wooded + ' band ' + got.band : ':' + got.why);
  // every moment along the stair, in a room made by `make`: all of them good by `good`
  const everywhere = (dir, make, good, what) => {
    const bad = [];
    const all = places(make(dir));
    for (const d of all) {
      const r = make(dir), said = good(r, walkerAt(r, d));
      if (said !== true) bad.push(d + ':' + said);
    }
    check(!bad.length, 'R3 heading ' + dir + ', ' + what + ': ' + bad.length + ' of ' + all.length + ' wrong, ' + bad.slice(0, 3).join(' | '));
  };
  const taken = (r, b) => { const got = bore(r, b); return through(r, got) || told('', got); };
  // are there stair pieces in the very first bite of a tunnel begun by `b` as it stands (the 7 units ahead, over its feet)?
  const piecesAhead = (s, b, far) => cells(s, (i, j, c) => s.grid.stair[c] && i >= Math.floor(Math.min(b.x, b.x + b.dir * far)) &&
    i <= Math.floor(Math.max(b.x, b.x + b.dir * far)) && j >= b.y - 21 && j < b.y) > 0;
  // refused as `code` and nothing changed; where that is "no wall", R1's line stands for stair pieces right ahead: on a stair
  // in the very first bite, off one (as it was) within the second's work that a bite looks on to
  const kept = (code) => (r, b) => {
    const was = asItWas(r.s, b), want = code === 'noWall' && piecesAhead(r.s, b, isStair(r.s, b.x, b.y + 0.5) ? 7.18 : 16.18) ? 'nothing' : code;
    const ok = give(r.s, b, 'tunnel');
    return !ok && r.s.refusal.code === want && asItWas(r.s, b) === was ? true : ok ? 'taken' : r.s.refusal.code + ' not ' + want;
  };
  // a wall 30 thick beyond `crack` empty columns, over the ground, water, or a pit too deep to live through
  const walled = (crack, under = 'ground', v = 1) => (dir) => {
    const r = room(dir);
    if (under !== 'ground') slab(r, -20, crack, 100, 240, 0);
    if (under === 'water') for (let j = 150; j < 240; j++) for (let k = -20; k <= crack; k++) r.s.grid.water[j * r.s.level.size.w + r.col(k)] = 1;
    slab(r, crack + 1, crack + 30, 20, under === 'ground' ? 100 : 240, v);
    return r;
  };
  for (const dir of [1, -1]) {
    for (let crack = 0; crack <= 14; crack++) everywhere(dir, walled(crack), taken, 'a crack of ' + crack + ' before the wall: through it, the stair whole, three follow');
    for (let crack = 15; crack <= 23; crack++) everywhere(dir, walled(crack), kept('noWall'), 'a crack of ' + crack + ': refused and kept');
    for (const under of ['water', 'pit']) for (const crack of [1, 5, 10, 14])
      everywhere(dir, walled(crack, under), taken, 'a crack of ' + crack + ' over ' + under + ': as over ground, nobody lost');
    for (const crack of [0, 3, 9, 14]) {
      everywhere(dir, walled(crack, 'ground', 3), kept('hard'), 'ice beyond a crack of ' + crack + ': refused as hard and kept');
      // ice right behind 8 units of snow (the first bite's box is 7.4 long): taken, the snow goes, and it says why it stops (R6)
      everywhere(dir, (d) => { const r = walled(crack)(d); slab(r, crack + 9, crack + 30, 20, 100, 3); return r; }, (r, b) => {
        const snow = () => cells(r.s, (i, j, c) => r.s.grid.solid[c] && !r.s.grid.hard[c] && (i - r.col(crack)) * r.dir > 0 && (i - r.col(crack)) * r.dir <= 8 && j < 100);
        const was = snow(), got = bore(r, b, false);
        return got.ok && got.spent && snow() < was - 60 && r.s.say === REFUSAL.hard ? true : told('', got) + ' ' + r.s.say;
      }, 'snow then ice beyond a crack of ' + crack + ': taken, the snow goes, and it says why it stops');
    }
    everywhere(dir, (d) => room(d), kept('noWall'), 'no wall at all: refused and kept');
    for (const crack of [0, 6, 14])
      everywhere(dir, (d) => { const r = room(d); slab(r, crack + 1, crack + 30, 20, 64, 1); return r; }, kept('noWall'), 'a wall that hangs, nothing under it, ' + crack + ' beyond: refused and kept');
    // faces that are not straight: [what, the column (beyond the stair's end) where the wall begins in row j]
    for (const [what, face] of [['overhanging the crack', (j) => (j < 64 ? 2 : 11)], ['far overhanging', (j) => (j < 60 ? 1 : 15)],
      ['leaning back', (j) => 1 + Math.floor((100 - j) / 6)], ['leaning forward', (j) => 12 - Math.floor((100 - j) / 8)], ['ragged', (j) => 3 + (j * 7) % 6],
      ['ragged down to the floor', (j) => 5 + ((j >> 1) * 5) % 7]])
      everywhere(dir, (d) => { const r = room(d); for (let j = 20; j < 100; j++) slab(r, face(j), 40, j, j + 1, 1); return r; }, taken, 'a face ' + what + ': through it');
    // a second stair begun at the end of the first: on, up both, and the wall at the end of the second
    {
      const s = empty();
      laid(s, fx(dir, -45), dir);
      const far = () => { const cols = []; s.grid.stair.forEach((v, c) => { if (v) cols.push(c % s.level.size.w); }); return dir > 0 ? Math.max(...cols) : Math.min(...cols); };
      laid(s, far() - dir * 4, dir, 64);
      const end = far(), two = {s, dir, end, col: (k) => end + dir * k};
      slab(two, 7, 14, 0, 100, 1);
      const b = put(s, fx(dir, -52), dir), got = bore(two, b, false);
      const rest = got.ok ? cells(s, (i, j, c) => s.grid.solid[c] && !s.grid.stair[c] && (i - end) * dir >= 7 && (i - end) * dir <= 14 && j >= got.y - 21 && j < got.y) : -1;
      check(got.ok && got.spent && got.y < 40 && rest === 0 && got.cut === 0, 'R3 heading ' + dir + ': two stairs end to end, and through the wall at the top: ' + told('', got));
    }
    // the wall is gone when it gets there: given back, and no twig laid
    {
      const r = walled(8)(dir), b = walkerAt(r, -30), n = r.s.counts.tunnel, twig = stairCells(r.s);
      const ok = give(r.s, b, 'tunnel');
      slab(r, 9, 38, 20, 100, 0);
      until(r.s, () => !b.aim, 20);
      check(ok && !b.aim && b.state !== 'tunnel' && r.s.counts.tunnel === n && stairCells(r.s) === twig, 'R3 heading ' + dir + ': the wall gone before it gets there: given back, no twig (' + r.s.say + ')');
    }
    // two for one wall: the second, given while the wall stands, arrives when the first has bored it: its Tunnel comes back,
    // and no second twig is laid
    {
      const r = walled(8)(dir), a = walkerAt(r, -30), n = r.s.counts.tunnel;
      let twigs = 0;
      r.s.emit = (type) => { if (type === 'step') twigs++; };
      const first = give(r.s, a, 'tunnel');
      until(r.s, () => a.state === 'tunnel', 30);
      const c = put(r.s, fx(dir, -30), dir), second = give(r.s, c, 'tunnel');
      const m = r.s.counts.tunnel, sets = c.aim?.job === 'tunnel';
      until(r.s, () => !c.aim && c.state !== 'tunnel', 30);
      check(first && second && sets && m === n - 2 && twigs === 1 && r.s.counts.tunnel === n - 1 && c.state !== 'tunnel' && left(r, 64) === 0 && a.alive && c.alive,
        'R3 heading ' + dir + ': the second tunneller finds the wall bored: its Tunnel comes back, one twig in all (' + twigs + ', ' + r.s.counts.tunnel + ' of ' + n + ', ' + r.s.say + ')');
    }
    {
      const r = walled(8)(dir), a = walkerAt(r, -30);
      const c = put(r.s, fx(dir, -30), dir), n = r.s.counts.tunnel;
      give(r.s, c, 'glide');
      give(r.s, a, 'tunnel'); until(r.s, () => a.state === 'tunnel', 30);
      run(r.s, 5);
      c.x = fx(dir, -30); c.y = 100; c.dir = dir; c.state = 'walk';
      const m = r.s.counts.tunnel, twig = stairCells(r.s), ok = give(r.s, c, 'tunnel');
      check(!ok && r.s.refusal.code === 'noWall' && r.s.counts.tunnel === m && stairCells(r.s) === twig, 'R3 heading ' + dir + ': one given after the wall is through: refused and kept (' + (ok ? 'taken' : r.s.refusal.code) + ')');
    }
    // R3's pending tunneller, carried up to the very wall by a stair laid since, and turned there by a face that overhangs
    // the crack, with water or a long way down beneath: right through (it stopped after one step)
    for (const [crack, under] of [[4, 'water'], [9, 'water'], [9, 'pit']]) {
      const r = room(dir), s = empty(), p = {s, dir, end: r.end, col: r.col};
      slab(p, crack + 1, crack + 30, 40, 240, 1);
      const b = put(s, fx(dir, -30), dir), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
      stamp(s, fx(dir, 0), dir);
      slab(p, -10, crack, 100, 240, 0);
      if (under === 'water') for (let j = 150; j < 240; j++) for (let k = -10; k <= crack; k++) s.grid.water[j * s.level.size.w + p.col(k)] = 1;
      slab(p, 1, crack, 43, 64, 1);
      let y = null;
      until(s, () => { if (b.state === 'tunnel') y ??= b.y; return y !== null ? b.state !== 'tunnel' : !b.aim; }, 30);
      check(ok && y === 64 && s.counts.tunnel === n - 1 && left(p, 64) === 0 && b.alive && (b.x - p.col(crack)) * dir > 20,
        'R3 heading ' + dir + ': pending, carried up to its wall over ' + under + ' (crack ' + crack + '): right through (x ' + b.x.toFixed(0) + ', y ' + y + ', ' + left(p, 64) + ' left, ' + s.say + ')');
    }
    // a stair low over the ground (within a step): given short of it, it walks to its wall and starts there, the stair whole
    {
      const make = (d) => { const s = empty(), x = fx(d, 60); twigs(s, Math.min(x, x + d * 60), 96, Math.max(x, x + d * 60), 99); return {s, dir: d, end: x + d * 59, col: (k) => x + d * (59 + k)}; };
      const r = make(dir);
      slab(r, 1, 30, 20, 100, 1);
      const b = put(r.s, fx(dir, 30), dir), got = bore(r, b);
      check(through(r, got) && got.y === 96, 'R3 heading ' + dir + ': a stair low over the ground: to the wall, and through, the stair whole: ' + told('', got));
    }
  }
  // the level's side close behind the wall: no way through it, so it is refused as the edge, from the stair and on the way to
  // it, and no twig is laid; a tunnel's reach and one more of wall is a wall like any other. Off a stair it is as it was
  const atSide = (thick, crack) => (dir) => {
    const s = empty(), w = s.level.size.w, x = dir > 0 ? w - thick - 128 - crack : thick + 128 + crack;
    laid(s, x, dir);
    const cols = [];
    s.grid.stair.forEach((v, c) => { if (v) cols.push(c % w); });
    const end = dir > 0 ? Math.max(...cols) : Math.min(...cols), face = dir > 0 ? w - thick : thick - 1;
    box(s, dir > 0 ? face : 0, 0, dir > 0 ? w : face + 1, 100, 1);
    return {s, x, end, empty: Math.abs(face - end) - 1};
  };
  for (const dir of [1, -1]) {
    for (const [thick, takes] of [[6, false], [14, false], [24, false], [25, true], [40, true]]) for (const crack of [2, 9]) {
      const bad = [];
      for (const d of [-20, 10, 60, 110, 124]) {
        const {s, x} = atSide(thick, crack)(dir), b = put(s, x - dir * 25, dir);
        until(s, () => (b.x - x) * dir >= d, 20);
        const n = s.counts.tunnel, was = solidSum(s), ok = give(s, b, 'tunnel');
        if (takes ? !ok || s.counts.tunnel !== n - 1 : ok || s.refusal.code !== 'edge' || s.counts.tunnel !== n || solidSum(s) !== was) bad.push(d + ':' + (ok ? 'taken' : s.refusal.code));
      }
      check(!bad.length, 'R3 heading ' + dir + ', a stair to a wall ' + thick + ' thick at the level\'s side, ' + crack + ' short of it: ' + (takes ? 'taken' : 'refused as the edge and kept') + ', wrong at ' + bad.join(' '));
    }
    const s = empty(), b = put(s, dir > 0 ? 270 : 50, dir), n = s.counts.tunnel;
    box(s, dir > 0 ? 300 : 0, 0, dir > 0 ? 320 : 20, 100, 1);
    check(give(s, b, 'tunnel') === true && s.counts.tunnel === n - 1, 'R3 heading ' + dir + ': off a stair a wall at the level\'s side is taken as it was');
  }
  {   // Level 9: a second Build and a Tunnel on it close the deadly shaft at the picture's edge, and nobody need stand guard
    const {level, cells: map} = read('long-way-round');
    for (const [x, y] of [[55.5, 369], [64.5, 360]]) {
      const s = createGame({...level, jobs: {...level.jobs, tunnel: 9, build: 9}}, map);
      while (!s.lems[0]) step(s, DT);
      s.spawned = level.total; s.home = level.need;
      const b = s.lems[0];
      Object.assign(b, {x, y, dir: -1, turn: 0, land: 0});
      give(s, b, 'build');
      until(s, () => b.state !== 'build', 40);
      const n = s.counts.tunnel, was = solidSum(s), ok = give(s, b, 'tunnel');
      check(!ok && s.refusal.code === 'edge' && s.counts.tunnel === n && solidSum(s) === was, 'R3 Level 9, a stair built left over the shaft from ' + x + ': refused as the edge and kept, got ' + (ok ? 'taken' : s.refusal.code));
    }
  }
  // ice at hand, and only a lump of snow hanging in front of it, over the heads of those who walk beneath: refused as hard, not
  // spent on the lump. Off a stair it is taken, as it always was (snow in front of ice: something comes away)
  for (const dir of [1, -1]) for (const onStair of [true, false]) {
    const s = empty(), x = fx(dir, 60), at = (a, b, y0, y1, v, f = box) => f(s, Math.min(x + dir * a, x + dir * b), y0, Math.max(x + dir * a, x + dir * b), y1, v);
    if (onStair) at(0, 40, 96, 99, 0, (q, x0, y0, x1, y1) => twigs(q, x0, y0, x1, y1));
    at(34, 37, 20, onStair ? 79 : 83, 1);
    at(52, 90, 20, 100, 3);
    const b = put(s, x + dir * 31, dir, onStair ? 96 : 100), n = s.counts.tunnel, was = solidSum(s), ok = give(s, b, 'tunnel');
    check(onStair ? !ok && s.refusal.code === 'hard' && s.counts.tunnel === n && solidSum(s) === was : ok && s.counts.tunnel === n - 1,
      'R3 heading ' + dir + (onStair ? ' on a stair' : ' off a stair') + ': ice at hand behind a hanging lump: ' + (ok ? 'taken' : s.refusal.code));
  }
  {
    const {level, cells: map} = read('long-way-round');
    for (const [x, y] of [[343.5, 470], [352.5, 471]]) {
      const s = createGame({...level, jobs: {...level.jobs, tunnel: 9, build: 9}}, map);
      while (!s.lems[0]) step(s, DT);
      s.spawned = level.total; s.home = level.need;
      const b = s.lems[0];
      Object.assign(b, {x, y, dir: -1, turn: 0, land: 0});
      give(s, b, 'build');
      until(s, () => b.state !== 'build', 40);
      const n = s.counts.tunnel, was = solidSum(s), ok = give(s, b, 'tunnel');
      check(!ok && s.refusal.code === 'hard' && s.counts.tunnel === n && solidSum(s) === was, 'R3 Level 9, at the top of a stair built left from ' + x + ', ice behind a hanging lump: refused and kept, got ' + (ok ? 'taken' : s.refusal.code));
    }
  }
  // the checker's table: on up-and-over, a stair built against the left wall from 24 places, a Tunnel given at 201 moments
  {
    const {level, cells: map} = read('up-and-over');
    const lvl = {...level, jobs: {...level.jobs, tunnel: 9, build: 9}};
    const copy = (s) => ({...s, emit: () => {}, grid: Object.fromEntries(Object.entries(s.grid).map(([k, v]) => [k, v.slice()])),
      lems: s.lems.map((l) => ({...l, aim: l.aim && {...l.aim}})), seen: new Set(s.seen), counts: {...s.counts}});
    const ground = (s) => cells(s, (i, j, c) => s.grid.solid[c] && !s.grid.stair[c]);
    const bad = [];
    let tries = 0;
    for (let X = 108; X <= 200; X += 4) {
      const s = createGame(lvl, map);
      while (!s.lems[0]) step(s, DT);
      const b = s.lems[0];
      s.spawned = level.total; b.dir = -1; b.x = X; b.y = 560;
      if (!give(s, b, 'build')) continue;
      until(s, () => b.state !== 'build', 40);
      for (let k = 0; k < 14; k++) {
        if (b.state === 'walk' && b.dir < 0 && b.y < 556) {
          const c = copy(s), q = c.lems[0], was = ground(c), n = c.counts.tunnel;
          tries++;
          const ok = give(c, q, 'tunnel');
          for (let i = 0; i < 900 && ok && (q.aim || q.state === 'tunnel'); i++) step(c, DT);
          const dug = was - ground(c);
          if (!ok || c.counts.tunnel !== n - 1 || dug <= 1000) bad.push(b.x.toFixed(1) + ':' + (ok ? dug : c.refusal.code));
        }
        step(s, DT);
      }
    }
    check(tries === 201 && !bad.length, 'R3 up-and-over, ' + tries + ' tries at the top of a stair: every one a full tunnel, ' + bad.length + ' not: ' + bad.slice(0, 4).join(' '));
  }
  // real places on First Snow, Level 9 and Level 10: build from there, give a Tunnel at the top. Deadly: walking off that
  // stair's end was death.
  for (const [name, x, y, dir, deadly] of [['level1', 91.5, 593, 1, true], ['level1', 103.5, 691, 1, true], ['level1', 151.5, 539, -1, true],
    ['level1', 244.5, 514, -1, true], ['long-way-round', 283.5, 343, -1, true],
    ['long-way-round', 295.5, 344, -1, true], ['home-before-dark', 178.5, 443, -1], ['home-before-dark', 151.5, 574, 1], ['home-before-dark', 241.5, 579, -1],
    ['home-before-dark', 373.5, 723, 1]]) {
    const {level, cells: map} = read(name);
    const s = createGame({...level, jobs: {...level.jobs, tunnel: 9, build: 9}}, map);
    while (!s.lems[0]) step(s, DT);
    s.spawned = level.total; s.home = level.need;
    const b = s.lems[0];
    Object.assign(b, {x, y, dir, turn: 0, land: 0});
    give(s, b, 'build');
    until(s, () => b.state !== 'build', 40);
    const w = level.size.w, stair = [], ground = () => cells(s, (i, j, c) => s.grid.solid[c] && !s.grid.stair[c]);
    s.grid.stair.forEach((v, c) => { if (v) stair.push(c); });
    const was = ground(), n = s.counts.tunnel, from = b.x, ok = give(s, b, 'tunnel');
    until(s, () => !b.aim && b.state !== 'tunnel', 30);
    const ahead = [1, 2, 3, 4, 5, 6, 7, 8].some((d) => isGround(s, b.x + dir * d, b.y - 10.5));
    const there = name + ' ' + x + ',' + y + ' heading ' + dir;
    // (a wall that goes on into ice or to the level's side ends it there, with its line)
    check(ok && s.counts.tunnel === n - 1 && was - ground() > 100 && stair.every((c) => s.grid.stair[c]) &&
      (!ahead || s.say === REFUSAL.hard || s.say === REFUSAL.edge) && b.alive,
      'R3 ' + there + ': a full tunnel from the top of the stair, ' + (ok ? (was - ground()) + ' cells, ground ahead ' + ahead + ', ' + s.say : s.refusal.code));
    // one who follows goes up and through: past where the tunnel ended, alive
    const end = b.x, f = put(s, x, dir, y);
    f.id = 99;
    const r = until(s, () => !f.alive || (f.x - end) * dir > 2, 40);
    check(!!r && f.alive, 'R3 ' + there + ': one who follows gets through, ' + (f.alive ? 'at ' + f.x.toFixed(0) + ',' + f.y : 'lost') + (deadly ? ' (the crack was death)' : '') + ', stair end ' + Math.round(from) + ' of ' + w);
  }
}

console.log(passed + ' checks passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
