// Checks for the fairness rules: releasing a guard, the reasons for a refusal, noticing a boxed-in band,
// the end of a level, and the two kinder digs. Includes the owner's first game on level 1.
// Usage: node tests/rules_fair.mjs
import fs from 'node:fs';
import {createGame, step, give, release, finish, carve, isSolid, isStair, isGround, createRandom, REFUSAL} from '../engine/rules.js';

const read = (name) => {
  const dir = new URL('../levels/' + name + '/', import.meta.url);
  return {level: JSON.parse(fs.readFileSync(new URL('level.json', dir), 'utf8')),
    cells: new Uint8Array(fs.readFileSync(new URL('mask.bin', dir)))};
};
let failed = 0, passed = 0;
const check = (ok, text) => { if (ok) passed++; else { failed++; console.log('FAIL: ' + text); } };
const DT = 1 / 30;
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

// ------------------------------------------------------------------ rules 8: helpers
const R8_W = 320;
const groundSum = (s) => s.grid.solid.reduce((a, v, c) => a + (v && !s.grid.stair[c] ? 1 : 0), 0);
const groundAt = (s) => s.grid.solid.map((v, c) => (v && !s.grid.stair[c] ? 1 : 0));
// ground cells gone since `was`: how many, and the box they lay in
function gone(s, was) {
  const g = {n: 0, i0: 1e9, i1: -1, j0: 1e9, j1: -1}, w = s.level.size.w;
  was.forEach((v, c) => {
    if (!v || s.grid.solid[c]) return;
    const i = c % w, j = (c - i) / w;
    g.n++; g.i0 = Math.min(g.i0, i); g.i1 = Math.max(g.i1, i); g.j0 = Math.min(g.j0, j); g.j1 = Math.max(g.j1, j);
  });
  return g;
}
// A whole stair heading dir on the flat floor, and a wall 40 thick `gap` columns beyond its high end (null: no wall).
// foot: where it starts; end: its last column; top: the height of the feet on the top piece; face: the wall's near side.
function toWall(dir, gap, v = 1, under = 100) {
  const s = empty(), w = R8_W, foot = dir > 0 ? 60 : 260;
  stamp(s, foot, dir);
  let end = dir > 0 ? -1 : w, top = 1e9;
  s.grid.stair.forEach((v2, c) => { if (v2) { const i = c % w; end = dir > 0 ? Math.max(end, i) : Math.min(end, i); top = Math.min(top, (c - i) / w); } });
  const t = {s, dir, foot, end, top, face: null};
  if (gap !== null) {
    const near = end + dir * (gap + 1);                 // the wall's first column
    box(s, dir > 0 ? near : near - 39, 20, dir > 0 ? near + 40 : near + 1, under, v);
    t.face = dir > 0 ? near : near + 1;
  }
  return t;
}
// a walker facing the wall, `back` units short of the stair's high end: on whatever stair or ground is there
function onStair(t, back) {
  const x = (t.dir > 0 ? t.end + 1 : t.end) - t.dir * back;
  let y = 0;
  while (y < 100 && !isStair(t.s, x - t.dir * 0.01, y + 0.5)) y++;
  return put(t.s, x - t.dir * 0.01, t.dir, y);
}
const beforeStair = (t, d = 20) => put(t.s, t.foot - t.dir * d, t.dir, 100);
// Give the walker a tunnel and see it through: taken, spent once, a full tunnel through the wall at the top piece's height.
function bores(t, b, what, floorAt = t.top) {
  const {s, dir, face} = t, n = s.counts.tunnel, was = groundAt(s);
  const ok = give(s, b, 'tunnel');
  check(ok === true && s.counts.tunnel === n - 1, what + ': taken and spent, got ' + (ok ? 'taken' : s.refusal.code));
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  const g = gone(s, was);
  check(g.n >= 40 * 21 && g.j0 === floorAt - 21 && g.j1 === floorAt - 1 && s.counts.tunnel === n - 1,
    what + ': a full tunnel at height ' + floorAt + ' (' + g.n + ' ground cells, rows ' + g.j0 + '..' + g.j1 + ', ' + s.say + ')');
  check(b.alive && (b.x - face) * dir > 0, what + ': it ends beyond the wall face (x ' + b.x.toFixed(1) + ', face ' + face + ')');
}
// five more, set down before the foot of the stair: all up it and through, none down a gap on the way
function followers(t, what) {
  const {s, dir, face, top} = t, band = [];
  for (let k = 0; k < 5; k++) band.push(beforeStair(t, 8 + 3 * k));
  let fell = 0;
  const through = new Set();
  until(s, () => {
    for (const b of band) {
      const past = (b.x - face) * dir;
      if (past < 0 && (b.state === 'fall' || b.dir !== dir)) fell++;
      if (past > 30 && b.dir === dir) through.add(b);
    }
    return through.size === 5;
  }, 30);
  check(through.size === 5 && !fell, what + ': five more walk up and through, ' + through.size + ' of 5, ' + fell + ' steps fallen or turned');
}
// refused, kept and nothing changed
function keeps8(t, b, code, what) {
  const {s} = t, n = s.counts.tunnel, lem = JSON.stringify(b), grid = () => Buffer.from([...s.grid.solid, ...s.grid.stair, ...s.grid.wood]).toString('base64'), was = grid();
  const ok = give(s, b, 'tunnel');
  check(!ok && s.refusal.code === code && s.refusal.text === REFUSAL[code] && s.counts.tunnel === n && JSON.stringify(b) === lem && grid() === was,
    what + ': refused as ' + code + ', kept, nothing changed; got ' + (ok ? 'taken' : s.refusal.code));
}
// count, per lemming, the ground cells it cuts: a dug box is reported inside the turn of the lemming that cuts it, and
// every turn begins by moving on that lemming's clock
function whoCuts(s) {
  const took = new Map(), lines = [];
  let turn = null, was = groundAt(s);
  for (const b of s.lems) { let t = b.t; Object.defineProperty(b, 't', {enumerable: true, get: () => t, set: (v) => { t = v; turn = b; }}); }
  s.emit = (type) => {
    if (type === 'say') lines.push(s.say);
    if (type !== 'dug') return;
    const now = groundAt(s);
    let n = 0;
    for (let c = 0; c < now.length; c++) if (was[c] && !now[c]) n++;
    was = now;
    took.set(turn, (took.get(turn) ?? 0) + n);
  };
  return {took: (b) => took.get(b) ?? 0, lines};
}
const GIVEN = (job) => 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.';

// ------------------------------------------------------------------ rules 8, A: a stair up to a wall, flush against it
for (const dir of [1, -1]) {
  const way = 'R8 flush, heading ' + dir;
  for (const [place, make] of [['on the top piece', (t) => onStair(t, 5)], ['on a lower piece', (t) => onStair(t, 62)], ['on the ground before the stair', (t) => beforeStair(t)]]) {
    const t = toWall(dir, 0);
    let laidMore = 0;
    t.s.emit = (type) => { if (type === 'step') laidMore++; };
    const b = make(t);
    bores(t, b, way + ', given ' + place);
    check(laidMore === 0, way + ', given ' + place + ': no piece is laid where the stair already meets the wall');
  }
}

// ------------------------------------------------------------------ rules 8, B: a stair that stops short of the wall
// (the stair is laid whole by a builder on open floor and stamped in; the wall is then set the given gap beyond its end)
for (const dir of [1, -1]) for (const gap of [1, 3, 5, 7, 9, 10]) for (const [place, make] of [['on the top piece', (t) => onStair(t, 5)], ['before the stair', (t) => beforeStair(t)]]) {
  const t = toWall(dir, gap), {s, end, top} = t, what = 'R8 gap ' + gap + ', heading ' + dir + ', given ' + place;
  const snap = () => ({solid: s.grid.solid.slice(), stair: s.grid.stair.slice(), wood: s.grid.wood.slice()});
  const was = snap(), changed = [];
  let pieces = 0, at = null;
  const diff = () => { const out = []; for (let c = 0; c < was.solid.length; c++) if (was.solid[c] !== s.grid.solid[c] || was.stair[c] !== s.grid.stair[c] || was.wood[c] !== s.grid.wood[c]) out.push(c); return out; };
  s.emit = (type) => { if (type === 'step') { pieces++; changed.push(...diff()); at = snap(); } if (type === 'dug' && !at.dug) at.dug = true; };
  const b = make(t);
  bores(t, b, what);
  const cols = new Set(changed.map((c) => c % R8_W)), rows = new Set(changed.map((c) => (c - c % R8_W) / R8_W));
  const want = [...Array(gap).keys()].map((k) => end + dir * (k + 1));
  check(pieces === 1 && changed.length === gap * 5 && want.every((i) => cols.has(i)) && cols.size === gap &&
    Math.min(...rows) === top && Math.max(...rows) === top + 4 && changed.every((c) => !was.solid[c] && at.stair[c] && at.solid[c]),
    what + ': one piece, new stair cells in exactly the gap columns at rows ' + top + '..' + (top + 4) + ' (' + pieces + ' pieces, ' + changed.length + ' cells, columns ' + [...cols].sort((a, c) => a - c).join(' ') + ')');
  followers(t, what);
}
// nothing in the world changes on the way: only when it stands at the end of the stair is the piece laid, then the tunnel starts
for (const dir of [1, -1]) {
  const t = toWall(dir, 6), {s} = t, b = beforeStair(t), was = stairCells(s), g = groundSum(s), what = 'R8 gap 6 on the way, heading ' + dir;
  const events = [];
  s.emit = (type) => { if (type === 'step' || type === 'dug') events.push({type, x: b.x, aim: b.aim && {...b.aim}}); };
  check(give(s, b, 'tunnel') === true && b.state === 'walk' && b.aim?.sill === true && stairCells(s) === was && groundSum(s) === g,
    what + ': taken, walking to the stair end, nothing laid or cut yet');
  until(s, () => b.state === 'tunnel', 30);
  check(events.length >= 1 && events[0].type === 'step' && Math.abs(events[0].x - (dir > 0 ? t.end + 1 : t.end)) <= 0.5,
    what + ': the piece is laid with the lemming at the stair end, before any digging (' + events[0]?.type + ' at ' + events[0]?.x.toFixed(1) + ')');
}
// given by a walker that already stands at the very end of the stair: the piece is laid in the next step
for (const dir of [1, -1]) {
  const t = toWall(dir, 8), {s, top} = t, b = onStair(t, 0.4), was = stairCells(s), what = 'R8 at the very end of the stair, heading ' + dir;
  const ok = give(s, b, 'tunnel');
  check(ok && b.aim?.sill === true && b.aim.x === b.x && stairCells(s) === was, what + ': taken with its place where it stands, got ' + (ok ? JSON.stringify(b.aim) : s.refusal.code));
  step(s, DT);
  check(stairCells(s) === was + 40 && b.aim?.job === 'tunnel' && !b.aim.sill && b.y === top, what + ': one step later the piece is across (' + (stairCells(s) - was) + ' cells)');
  until(s, () => !b.aim && b.state !== 'tunnel', 20);
  check((b.x - t.face) * dir > 0 && b.alive, what + ': and it tunnels through');
}
// stairs a builder really built up to a tall wall, from several starting places (whatever gap each leaves)
for (const dir of [1, -1]) {
  const gaps = [], bad = [];
  for (let from = 60; from <= 150; from += 3) {
    const s = empty(), face = dir > 0 ? 200 : 120;
    box(s, dir > 0 ? face : face - 40, 0, dir > 0 ? face + 40 : face, 100, 1);
    const q = laid(s, dir > 0 ? from : 320 - from, dir);
    let end = dir > 0 ? -1 : R8_W;
    s.grid.stair.forEach((v, c) => { if (v) end = dir > 0 ? Math.max(end, c % R8_W) : Math.min(end, c % R8_W); });
    const gap = dir > 0 ? face - end - 1 : end - face;
    if (q.q >= 12 || q.q < 2) continue;
    const t = {s, dir, face, end, top: q.y, foot: dir > 0 ? from : 320 - from}, b = onStair(t, 4), was = groundAt(s);
    gaps.push(gap);
    if (!give(s, b, 'tunnel')) { bad.push(from + ':gap ' + gap + ':' + s.refusal.code); continue; }
    until(s, () => !b.aim && b.state !== 'tunnel', 30);
    if (gone(s, was).n < 840) bad.push(from + ':gap ' + gap + ':' + gone(s, was).n + ' cells');
  }
  check(gaps.length >= 15 && new Set(gaps).size >= 5 && !bad.length,
    'R8 real stairs up to a wall, heading ' + dir + ': ' + gaps.length + ' stairs with gaps ' + [...new Set(gaps)].sort((a, c) => a - c).join(' ') + ', all bored through; ' + bad.length + ' bad ' + bad.slice(0, 4).join(', '));
}

// a wall whose face is not upright, standing out under the stair's top, above the chest, or both (up-and-over's left wall
// is like this), and a ledge or a lump standing free
for (const dir of [1, -1]) for (const [gap, out, down, brow] of [[2, 1, 1, 0], [6, 2, 1, 0], [10, 1, 1, 0], [8, 3, 5, 0], [9, 4, 2, 0], [2, 1, 1, 1], [6, 0, 1, 2], [10, 1, 1, 1], [7, 3, 4, 3]]) {
  const t = toWall(dir, gap), {s, top, face} = t, what = 'R8 a wall with a foot ' + out + ' out and ' + down + ' down, a brow ' + brow + ' out, gap ' + gap + ', heading ' + dir;
  box(s, dir > 0 ? face - out : face, top + down, dir > 0 ? face : face + out, 100, 1);
  box(s, dir > 0 ? face - brow : face, 20, dir > 0 ? face : face + brow, top - 13, 1);
  const before = {wood: s.grid.wood.slice(), solid: s.grid.solid.slice(), stair: s.grid.stair.slice()};
  let touched = -1;
  s.emit = (type) => { if (type === 'step') touched = before.solid.reduce((a, v, c) => a + (v && !before.stair[c] && (s.grid.wood[c] !== before.wood[c] || s.grid.stair[c]) ? 1 : 0), 0); };
  bores(t, onStair(t, 5), what);
  check(touched === 0, what + ': the piece is laid and leaves the ground under it as it was (' + touched + ' cells changed)');
  followers(t, what);
}
for (const dir of [1, -1]) {
  const t = toWall(dir, 9), {s, end, top} = t;
  box(s, dir > 0 ? end + 4 : end - 5, top + 3, dir > 0 ? end + 6 : end - 3, top + 6, 1);
  keeps8(t, onStair(t, 5), 'noWall', 'R8 a ledge standing free in the gap, heading ' + dir);
  for (const [what, y0, y1] of [['a lump at head height', top - 16, top - 12], ['a lump at chest height, low enough to pass', top - 7, top - 4]]) {
    const u = toWall(dir, 9);
    box(u.s, dir > 0 ? u.end + 4 : u.end - 5, y0, dir > 0 ? u.end + 6 : u.end - 3, y1, 1);
    keeps8(u, onStair(u, 5), 'noWall', 'R8 ' + what + ' standing free in the gap, heading ' + dir);
  }
}

// ------------------------------------------------------------------ rules 8, C and D: too far to a wall, or no wall at all
for (const dir of [1, -1]) {
  for (const gap of [11, 20, null]) for (const [place, make] of [['on the top piece', (t) => onStair(t, 5)], ['at the very end', (t) => onStair(t, 0.4)], ['before the stair', (t) => beforeStair(t)]]) {
    const t = toWall(dir, gap);
    keeps8(t, make(t), 'noWall', 'R8 ' + (gap === null ? 'a stair ending in the open' : 'gap ' + gap) + ', heading ' + dir + ', given ' + place);
  }
}

// ------------------------------------------------------------------ rules 8, E: ice or stone at the top
for (const dir of [1, -1]) for (const gap of [0, 1, 6, 10]) for (const [place, make] of [['on the top piece', (t) => onStair(t, 5)], ['before the stair', (t) => beforeStair(t)]]) {
  const t = toWall(dir, gap, 3);
  keeps8(t, make(t), 'hard', 'R8 ice, gap ' + gap + ', heading ' + dir + ', given ' + place);
}

// ------------------------------------------------------------------ rules 8, F: a wall a walker would drop through the stair at
// (open beneath the stair: the wall hangs from above and reaches 13 below the top piece's height)
for (const dir of [1, -1]) {
  for (const [back, at] of [[14, 'at once'], [20, 'walking'], [50, 'walking']]) {
    const probe = toWall(dir, 0);
    const t = toWall(dir, 0, 1, probe.top + 13), what = 'R8 overhang, heading ' + dir + ', given ' + back + ' before it';
    const scout = beforeStair(t), dropped = follow(t.s, scout, () => scout.state === 'fall' && scout.y > t.top + 9, 20);
    check(dropped.done && !dropped.turned, what + ': a walker left alone drops through the stair there and goes on');
    scout.alive = false;
    const b = onStair(t, back), y = b.y;
    bores(t, b, what, at === 'at once' ? y : t.top);
  }
}

// ------------------------------------------------------------------ rules 8, G: turned by a guard on its way up
for (const dir of [1, -1]) {
  const t = toWall(dir, 5), {s} = t, b = beforeStair(t), n = s.counts.tunnel, was = stairCells(s), g = groundSum(s), what = 'R8 turned on its way, heading ' + dir;
  const ok = give(s, b, 'tunnel');
  const guard = onStair(t, 40);
  give(s, guard, 'guard');
  until(s, () => !b.aim, 20);
  check(ok && guard.state === 'guard' && !b.aim && b.state === 'walk' && s.counts.tunnel === n && s.say === GIVEN('tunnel'),
    what + ': a guard in its way, given back (' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
  run(s, 3);
  check(stairCells(s) === was && groundSum(s) === g, what + ': no piece laid and nothing cut');
}

// ------------------------------------------------------------------ rules 8, H: thin plain ground is no floor to a tunnel
// A tunnel is taken only where it gets going. On plain ground up to 10 thick over open space it would take its first
// bite and stop, so it is refused and kept. (Until then it was taken and spent: on 147 ground cells heading right, 168
// heading left, given 60 before the wall, and on 105 given 3 before it.) Such ground is still not a floor to a tunnel.
for (const dir of [1, -1]) for (const thick of [1, 5, 9, 10]) for (const back of [60, 3]) {
  const s = empty(), face = dir > 0 ? 200 : 120, what = 'R8 a floor ' + thick + ' thick, heading ' + dir + ', given ' + back + ' before the wall';
  box(s, 4, 100 + thick, 316, 220, 0);
  box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
  keeps8({s}, put(s, face - dir * back, dir), 'noWall', what);
}
// one row more under it and it has always been floor enough
for (const dir of [1, -1]) {
  const s = empty(), face = dir > 0 ? 200 : 120;
  box(s, 4, 111, 316, 220, 0);
  box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
  bores({s, dir, face, top: 100}, put(s, face - dir * 60, dir), 'R8 a floor 11 thick, heading ' + dir);
}
// a thin floor, a wall only 4 thick and open air behind it: nothing more stands ahead when the floor fails, so it is taken
for (const dir of [1, -1]) for (const back of [60, 3]) {
  const s = empty(), face = dir > 0 ? 200 : 120, what = 'R8 a floor 5 thick and a wall 4 thick, heading ' + dir + ', given ' + back + ' before it';
  box(s, 4, 105, 316, 220, 0);
  box(s, dir > 0 ? face : face - 4, 40, dir > 0 ? face + 4 : face, 100, 1);
  const b = put(s, face - dir * back, dir), n = s.counts.tunnel, was = groundAt(s);
  const ok = give(s, b, 'tunnel');
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  const g = gone(s, was);
  check(ok && s.counts.tunnel === n - 1 && g.n >= 4 * 21 && !isSolid(s, face + dir * 0.5, 90) && !isSolid(s, face + dir * 3.5, 90),
    what + ': taken, spent, and the wall is bored away (' + g.n + ' ground cells, ' + s.say + ')');
}

// ------------------------------------------------------------------ rules 8, I: nothing for nothing
for (const dir of [1, -1]) {
  const s = empty(), a = put(s, 160, dir), b = put(s, 160, dir), n = s.counts.dig, c = whoCuts(s);
  check(give(s, a, 'dig') && give(s, b, 'dig') && s.counts.dig === n - 2, 'R8 two digs at the same spot: both taken');
  until(s, () => a.state !== 'dig' && b.state !== 'dig', 30);
  check(c.took(a) > 0 && c.took(b) === 0, 'R8 one does all the digging (' + c.took(a) + ', ' + c.took(b) + ')');
  check(s.counts.dig === n - 1 && c.lines.filter((l) => l === GIVEN('dig')).length === 1,
    'R8 the one that removed nothing is given back, once, with the line; the other is not (' + s.counts.dig + '/' + n + ', ' + c.lines.join(' | ') + ')');
}
for (const dir of [1, -1]) for (const behind of [0, 5]) {
  const s = empty(), face = dir > 0 ? 200 : 120, what = 'R8 two tunnels, one ' + behind + ' behind the other, heading ' + dir;
  box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
  const a = put(s, face - dir * 8, dir), b = put(s, face - dir * (8 + behind), dir), n = s.counts.tunnel, c = whoCuts(s);
  check(give(s, a, 'tunnel') && give(s, b, 'tunnel'), what + ': both taken');
  until(s, () => a.state !== 'tunnel' && b.state !== 'tunnel', 30);
  const spent = n - s.counts.tunnel, cutters = [a, b].filter((l) => c.took(l) > 0).length;
  // side by side the second has only air; 5 behind, it cuts what the first left when that one came out into the open
  check(c.took(a) + c.took(b) === 840 && (behind ? c.took(b) > 0 : c.took(b) === 0), what + ': bored through between them (' + c.took(a) + ' + ' + c.took(b) + ')');
  check(spent === cutters && spent === (behind ? 2 : 1) && c.lines.filter((l) => l === GIVEN('tunnel')).length === 2 - spent,
    what + ': none is spent having removed nothing (' + spent + ' spent, ' + cutters + ' cut ground)');
}
for (const dir of [1, -1]) {
  const s = empty(), face = dir > 0 ? 200 : 120, what = 'R8 the wall 20 ahead is carved away before it gets there, heading ' + dir;
  box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
  const b = put(s, face - dir * 20, dir), n = s.counts.tunnel;
  check(give(s, b, 'tunnel') === true && b.state === 'tunnel', what + ': begun at once');
  carve(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 39.99 : face - 0.01, 99.99);
  until(s, () => b.state !== 'tunnel', 20);
  check(s.counts.tunnel === n && s.say === GIVEN('tunnel'), what + ': given back (' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
}
for (const job of ['dig', 'tunnel', 'slant']) {
  const s = empty(), n = s.counts[job];
  if (job === 'tunnel') box(s, 200, 40, 240, 100, 1);
  const b = put(s, job === 'tunnel' ? 190 : 100), c = whoCuts(s);
  give(s, b, job);
  until(s, () => b.state !== job, 40);
  run(s, 1);
  check(c.took(b) > 0 && s.counts[job] === n - 1 && !c.lines.some((l) => /given back/.test(l)), 'R8 a ' + job + ' that takes ground is not given back (' + c.took(b) + ' cells)');
}

// ------------------------------------------------------------------ rules 8, J: two tunnels from a stair top with air beneath
// (The fuzz, seed 5900532 on an earlier level 9: floor at 360, the wall's face at 363, stair rows 345..349 up to it.)
{
  const room = () => {
    const w = 480, h = 420, cells = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (j >= 360 || (i >= 363 && i < 403 && j >= 300)) cells[j * w + i] = 1;
    const s = createGame({size: {w, h}, total: 2, need: 1, jobs: {tunnel: 2}, spawn: {x: 160, y: 345, dir: 1, first: 1e9, every: 1},
      backLimit: 0, door: {x: 20, y: 100}, text: {start: '', allHome: ''}}, cells);
    s.spawned = 2; s.home = 1;
    for (let j = 345; j <= 349; j++) for (let i = 290; i < 363; i++) s.grid.solid[j * w + i] = s.grid.stair[j * w + i] = s.grid.wood[j * w + i] = 1;
    return s;
  };
  for (const dt of [1 / 30, 1 / 60, 0.0127]) for (const [xa, xb] of [[312.86, 320], [355.86, 355.74], [320, 355.86]]) {
    const s = room(), a = put(s, xa, 1, 345), b = put(s, xb, 1, 345), n = s.counts.tunnel, c = whoCuts(s);
    const what = 'R8 5900532 from ' + xa + ' and ' + xb + ', steps of ' + dt.toFixed(4);
    const took = give(s, a, 'tunnel') && give(s, b, 'tunnel');
    for (let i = 0; i < 2000 && (a.aim || b.aim || a.state === 'tunnel' || b.state === 'tunnel' || i < 2); i++) step(s, dt);
    const spent = n - s.counts.tunnel, cutters = [a, b].filter((l) => c.took(l) > 0).length;
    check(took && c.took(a) + c.took(b) >= 840, what + ': the whole wall is bored through (' + c.took(a) + ' + ' + c.took(b) + ' cells)');
    check(spent === cutters && spent >= 1, what + ': none spent for nothing (' + spent + ' spent, ' + cutters + ' cut ground)');
  }
  for (const dt of [1 / 30, 1 / 60, 0.0127, 0.0125]) {
    const s = room(), b = put(s, 355.86, 1, 345), n = s.counts.tunnel, c = whoCuts(s);
    const ok = give(s, b, 'tunnel');
    for (let i = 0; i < 2000 && (b.aim || b.state === 'tunnel'); i++) step(s, dt);
    check(ok && c.took(b) >= 840 && s.counts.tunnel === n - 1, 'R8 5900532 one lemming 7 short, steps of ' + dt.toFixed(4) + ': bored through (' + c.took(b) + ' cells)');
  }
}

// ------------------------------------------------------------------ rules 8, K: a slant is as it was
// (the numbers are those of the rules before rules 8, got by running these same cases against them)
{
  const cases = {
    'on a thin floor': (s) => { box(s, 4, 105, 316, 220, 0); return put(s, 100); },
    'on a stair top over air': (s) => { twigs(s, 80, 70, 200, 75); return put(s, 100, 1, 70); },
    'on a stair over ground': (s) => { twigs(s, 80, 96, 200, 100); return put(s, 100, 1, 96); },
    'on a stair top against a wall, air beneath': (s) => { twigs(s, 80, 70, 150, 75); box(s, 150, 20, 190, 100, 1); return put(s, 144, 1, 70); },
    'on a stair top against a wall it can follow down': (s) => { twigs(s, 80, 70, 150, 75); box(s, 150, 20, 230, 100, 1); return put(s, 146, 1, 70); }
  };
  const was = {'on a thin floor': [true, 1, 71, 0, 'walk', 171.4, 220], 'on a stair top over air': [false, 0, 0, 0, 'walk', 196, 70],
    'on a stair over ground': [true, 1, 718, 116, 'slant', 136, 132.00000000000136], 'on a stair top against a wall, air beneath': [true, 1, 44, 6, 'walk', 72.5, 100],
    'on a stair top against a wall it can follow down': [true, 1, 88, 4, 'walk', 74.5, 100]};
  for (const [name, make] of Object.entries(cases)) {
    const s = empty(), b = make(s), n = s.counts.slant, g = groundSum(s), t = stairCells(s);
    const ok = give(s, b, 'slant');
    run(s, 4);
    const got = [ok, n - s.counts.slant, g - groundSum(s), t - stairCells(s), b.state, +b.x.toFixed(1), b.y];
    check(JSON.stringify(got) === JSON.stringify(was[name]), 'R8 a slant ' + name + ' is as before: ' + JSON.stringify(got) + ', was ' + JSON.stringify(was[name]));
  }
}

// ------------------------------------------------------------------ rules 8, L: stair pieces go only with ground
// (The fuzz found pieces gone for nothing where two cutters met: a cut took them a moment before the ground behind them,
// on the promise of the dry run, and the other's cut took that ground first. Now a cut holds them until it takes ground.)
// listen to the events with a shadow of the grids: what went in each carve, and was it all reported?
function carves(s) {
  const w = s.level.size.w, what = () => s.grid.solid.map((v, c) => (!v ? 0 : s.grid.stair[c] ? 2 : 1));
  let shadow = what();
  const cleared = new Set(), out = {alone: 0, outside: 0, unsaid: 0, twigs: 0, dug: 0};
  s.emit = (type, data) => {
    if (type === 'woodCleared') cleared.add(data.j * w + data.i);
    if (type !== 'dug') return;
    out.dug++;
    const now = what();
    let ground = 0, twigs = 0;
    for (let c = 0; c < now.length; c++) {
      if (!shadow[c] || now[c]) continue;
      const i = c % w, j = (c - i) / w;
      if (shadow[c] === 2) { twigs++; if (!cleared.has(c)) out.unsaid++; } else ground++;
      if (i < data.i0 || i > data.i1 || j < data.j0 || j > data.j1) out.outside++;
    }
    out.twigs += twigs;
    if (twigs && !ground) out.alone++;
    shadow = now;
    cleared.clear();
  };
  return out;
}
// x0..x1 as given heading right, mirrored heading left
const mirrored = (x, dir) => dir > 0 ? x : R8_W - x;
const both = (fn, s, x0, y0, x1, y1, dir, v) => fn(s, dir > 0 ? x0 : R8_W - x1, y0, dir > 0 ? x1 : R8_W - x0, y1, v);
// one cutter. The end of each is as it was when the pieces went a moment before the ground (got with
// studio/burrow/rules8/held_compare.mjs): [ground cells gone, stair cells gone, jobs spent, state, x, y] 6 s on.
{
  const lid = (s) => { twigs(s, 120, 93, 200, 97); return put(s, 160, 1, 93); };      // (i)
  const lean = (dir) => (s) => {                                                       // (ii)
    both(box, s, 150, 20, 190, 100, dir, 1);
    both(twigs, s, 144, 86, 147, 90, dir); both(twigs, s, 147, 81, 150, 86, dir);
    return put(s, mirrored(139, dir), dir, 100);
  };
  const down = (dir) => (s) => { both(twigs, s, 80, 94, 200, 97, dir); return put(s, mirrored(100, dir), dir, 94); };      // (iii)
  const courses = (dir) => (s) => { both(twigs, s, 140, 92, 180, 96, dir); both(twigs, s, 140, 97, 180, 100, dir); return put(s, mirrored(160, dir), dir, 92); };
  const raised = (dir) => (s) => {
    both(twigs, s, 100, 97, 150, 100, dir); both(box, s, 150, 20, 190, 100, dir, 1); both(twigs, s, 143, 88, 150, 92, dir);
    return put(s, mirrored(141, dir), dir, 97);
  };
  const cases = [['a dig on a piece 3 above the ground', 'dig', lid, [854, 56, 1, 'dig', 160, 159]]];
  for (const dir of [1, -1]) cases.push(
    ['a tunnel with pieces leaning across its way, heading ' + dir, 'tunnel', lean(dir), [840, 27, 1, 'walk', dir > 0 ? 211.25 : 108.75, 100]],
    ['a slant through a piece into ground, heading ' + dir, 'slant', down(dir), [1182, 87, 1, 'slant', dir > 0 ? 154 : 166, 148]],
    ['a dig through two courses of pieces, heading ' + dir, 'dig', courses(dir), [840, 98, 1, 'dig', 160, 158]],
    ['a tunnel from pieces 3 up into a wall, heading ' + dir, 'tunnel', raised(dir), [840, 28, 1, 'walk', dir > 0 ? 216.5 : 103.5, 100]]);
  for (const [name, job, make, want] of cases) {
    const s = empty(), b = make(s), n = s.counts[job], g = groundSum(s), t = stairCells(s), what = 'R8 held, ' + name;
    const c = carves(s), ok = give(s, b, job);
    run(s, 6);
    const got = [g - groundSum(s), t - stairCells(s), n - s.counts[job], b.state, +b.x.toFixed(2), +b.y.toFixed(2)];
    check(ok && JSON.stringify(got) === JSON.stringify(want), what + ': ends as before, ' + JSON.stringify(got) + ', was ' + JSON.stringify(want));
    check(c.twigs === want[1] && !c.alone, what + ': no carve takes pieces without ground (' + c.alone + ' of ' + c.dug + ' did)');
    check(!c.unsaid, what + ': every stair cell that goes is reported by woodCleared (' + c.unsaid + ' not)');
    check(!c.outside, what + ': each dug box covers all that went in its carve (' + c.outside + ' cells outside)');
  }
}
// two cutters at one place (as in the study's games): the other takes the ground that was promised behind the pieces
for (const dir of [1, -1]) {
  const s = empty(), what = 'R8 held, a tunnel from the far side takes the wall first, heading ' + dir;
  both(box, s, 150, 40, 157, 100, dir, 1);
  both(twigs, s, 145, 84, 148, 90, dir);
  const a = put(s, mirrored(134, dir), dir), b = put(s, mirrored(162, dir), -dir), n = s.counts.tunnel, t = stairCells(s);
  const c = carves(s);
  check(give(s, a, 'tunnel') && give(s, b, 'tunnel'), what + ': both taken');
  run(s, 6);
  check(stairCells(s) === t && !c.alone, what + ': the pieces all stand (' + (t - stairCells(s)) + ' cells gone)');
  check(s.counts.tunnel === n - 1 && a.state !== 'tunnel' && b.state !== 'tunnel', what + ': the first is given back, the other spent (' + s.counts.tunnel + '/' + n + ')');
}
{
  const s = empty(), what = 'R8 held, a second digger takes the thin floor under the pieces first';
  box(s, 4, 100, 316, 220, 0);
  box(s, 120, 100, 200, 103, 1);
  twigs(s, 120, 93, 200, 97);
  const a = put(s, 160, 1, 93), b = put(s, 160, 1, 100), n = s.counts.dig, t = stairCells(s), c = carves(s);
  check(give(s, a, 'dig') && give(s, b, 'dig'), what + ': both taken');
  run(s, 6);
  check(stairCells(s) === t && !c.alone, what + ': the pieces all stand (' + (t - stairCells(s)) + ' cells gone)');
  check(s.counts.dig === n - 1 && a.state !== 'dig' && b.state !== 'dig' && a.alive && b.alive, what + ': the first is given back, the other spent (' + s.counts.dig + '/' + n + ')');
}
// (iv) ice, or the level's edge, met while pieces are held: they stay
for (const dir of [1, -1]) {
  const room = () => {
    const s = empty();
    both(box, s, 150, 40, 190, 100, dir, 1); both(twigs, s, 144, 84, 148, 90, dir);
    return s;
  };
  const s = room(), b = put(s, mirrored(139, dir), dir), n = s.counts.tunnel, t = stairCells(s), g = groundSum(s), what = 'R8 held, the wall turns to ice, heading ' + dir;
  give(s, b, 'tunnel');
  run(s, 0.1);
  both(box, s, 150, 40, 190, 100, dir, 3);
  run(s, 3);
  check(b.state === 'walk' && s.counts.tunnel === n && stairCells(s) === t && groundSum(s) === g && s.say === GIVEN('tunnel'),
    what + ': the pieces stay, given back (' + (t - stairCells(s)) + ' cells gone, ' + s.counts.tunnel + '/' + n + ')');
  const u = empty(), m = what.replace('the wall turns to ice', "the level's edge is met");
  box(u, 0, 0, 4, 100, 0); box(u, 316, 0, 320, 100, 0);
  both(box, u, 314, 40, 318, 100, dir, 1); both(twigs, u, 310, 84, 313, 90, dir);
  const w = put(u, mirrored(303, dir), dir), k = u.counts.tunnel, t2 = stairCells(u), stops = [];
  u.emit = (type, data) => { if (type === 'digStopped') stops.push(data.why); };
  check(give(u, w, 'tunnel') === true, m + ': taken');
  run(u, 0.1);
  both(box, u, 314, 40, 318, 100, dir, 0);
  run(u, 0.9);
  check(stops[0] === 'edge' && u.counts.tunnel === k && stairCells(u) === t2 && u.say === GIVEN('tunnel'),
    m + ': the pieces stay, given back (' + stops.join() + ', ' + (t2 - stairCells(u)) + ' cells gone, ' + u.counts.tunnel + '/' + k + ')');
}
// (v) held pieces that another's cut removes meanwhile, and the same laid again before the job reaches ground
for (const dir of [1, -1]) for (const again of [false, true]) {
  const s = empty(), what = 'R8 held, the pieces are cut by another' + (again ? ' and laid again' : '') + ', heading ' + dir;
  both(box, s, 150, 40, 190, 100, dir, 1); both(twigs, s, 144, 84, 148, 90, dir);
  const b = put(s, mirrored(139, dir), dir), n = s.counts.tunnel, t = stairCells(s), g = groundSum(s);
  let said = 0;
  s.emit = (type) => { if (type === 'woodCleared') said++; };
  give(s, b, 'tunnel');
  run(s, 0.1);
  const held = stairCells(s) === t;
  carve(s, dir > 0 ? 144 : 172, 84, dir > 0 ? 147.99 : 175.99, 89.99);
  const taken = stairCells(s) === 0 && said === t;
  if (again) both(twigs, s, 144, 84, 148, 90, dir);
  run(s, 6);
  check(held && taken, what + ': held, then cut by the other');
  check(stairCells(s) === 0 && said === (again ? 2 * t : t) && g - groundSum(s) === 840 && s.counts.tunnel === n - 1,
    what + ': each cell goes and is reported once' + (again ? ' each time it was laid' : '') + ', the job is done (' + said + ' reports, ' + (g - groundSum(s)) + ' ground)');
}
// (vi) the dry run no longer finds ground: the job ends at the pieces, which stay, and is given back
for (const dir of [1, -1]) {
  const s = empty(), what = 'R8 held, the wall is gone before the job reaches it, heading ' + dir;
  both(box, s, 150, 40, 190, 100, dir, 1); both(twigs, s, 144, 84, 148, 90, dir);
  const b = put(s, mirrored(139, dir), dir), n = s.counts.tunnel, t = stairCells(s);
  give(s, b, 'tunnel');
  run(s, 0.1);
  carve(s, dir > 0 ? 150 : 130, 40, dir > 0 ? 189.99 : 169.99, 99.99);
  run(s, 2);
  check(b.state === 'walk' && s.counts.tunnel === n && stairCells(s) === t && s.say === GIVEN('tunnel'),
    what + ': the pieces stay, given back (' + (t - stairCells(s)) + ' cells gone, ' + s.counts.tunnel + '/' + n + ')');
}

// ------------------------------------------------------------------ rules 8, M: no piece to be laid after all
// (walking to the end of a stair to lay the last piece across: if it cannot, the tunnel is given back there, not begun there)
for (const dir of [1, -1]) for (const [how, change, line] of [
  ['the wall is carved away', (t) => carve(t.s, dir > 0 ? t.face : t.face - 40, 20, dir > 0 ? t.face + 39.99 : t.face - 0.01, 99.99), GIVEN('tunnel')],
  ['only a lump is left of the wall', (t) => {
    carve(t.s, dir > 0 ? t.face : t.face - 40, 20, dir > 0 ? t.face + 39.99 : t.face - 0.01, 99.99);
    box(t.s, dir > 0 ? t.end + 3 : t.end - 4, t.top - 7, dir > 0 ? t.end + 5 : t.end - 2, t.top - 4, 1);
  }, GIVEN('tunnel')],
  ['the wall is turned to ice', (t) => { t.s.grid.solid.forEach((v, c) => { if (v && !t.s.grid.stair[c] && (c - c % R8_W) / R8_W < 100) t.s.grid.hard[c] = 1; }); }, REFUSAL.hard]]) {
  const t = toWall(dir, 6), {s} = t, b = beforeStair(t), n = s.counts.tunnel, what = 'R8 ' + how + ' on its way to the stair end, heading ' + dir;
  const ok = give(s, b, 'tunnel');
  check(ok && b.aim?.sill === true, what + ': taken, on its way');
  change(t);
  const was = stairCells(s), g = groundSum(s);
  let events = 0;
  s.emit = (type) => { if (type === 'step' || type === 'dug' || type === 'tunnelling') events++; };
  until(s, () => !b.aim, 20);
  check(b.state !== 'tunnel' && s.counts.tunnel === n && s.say === line, what + ': given back there (' + b.state + ', ' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
  until(s, () => b.state === 'fall' || (b.x - t.end) * dir > 12, 3);
  const fell = b.state === 'fall' || b.y > t.top;
  run(s, 2);
  check(!events && stairCells(s) === was && groundSum(s) === g && b.alive && fell, what + ': no piece laid, nothing cut, it walks on off the end (' + events + ' events, ' + b.state + ' y ' + b.y + ')');
}

// ------------------------------------------------------------------ rules 8, O: walls that lean out over open space
// A wall is set `gap` columns beyond a stair's high end and then cut back under. The floor a tunnel needs in the wall is
// the row ten below its feet (floored), so with 1, 5 or 10 rows of face left under the feet it would lose its floor at
// the wall's first column, whatever the depth of the cut (3 columns or more): refused and kept. With 11 rows left that
// row is whole: bored through. `cut` changes the wall (its columns: face on, heading dir).
function leaning(dir, gap, cut) {
  const t = toWall(dir, gap);
  cut(t, (n0, n1, y0, y1) => box(t.s, dir > 0 ? t.face + n0 : t.face - n1, y0, dir > 0 ? t.face + n1 : t.face - n0, y1, 0));
  return t;
}
const places8 = [['on the top piece', (t) => onStair(t, 5)], ['at the very end', (t) => onStair(t, 0.4)], ['before the stair', (t) => beforeStair(t)]];
for (const dir of [1, -1]) for (const gap of [0, 3, 8]) for (const [place, make] of places8) {
  const where = ', gap ' + gap + ', heading ' + dir + ', given ' + place;
  for (const n of [3, 6, 12]) {
    for (const rows of [1, 5, 10]) {
      const t = leaning(dir, gap, (u, clear) => clear(0, n, u.top + rows, 100));
      keeps8(t, make(t), 'noWall', 'R8 a wall cut back ' + n + ', ' + rows + ' rows below the feet' + where);
    }
    const t = leaning(dir, gap, (u, clear) => clear(0, n, u.top + 11, 100)), what = 'R8 a wall cut back ' + n + ', 11 rows below the feet' + where;
    bores(t, make(t), what);
    followers(t, what);
  }
  // a face that leans out by so many columns in 12 rows, from the feet down. 1 in 12 leaves the tenth row whole
  for (const lean of [1, 3, 6, 12]) {
    const t = leaning(dir, gap, (u, clear) => {
      for (let j = u.top; j < 100; j++) { const n = Math.min(30, Math.floor((j - u.top + 1) * lean / 12)); if (n) clear(0, n, j, j + 1); }
    });
    const what = 'R8 a face leaning out ' + lean + ' in 12' + where;
    if (lean === 1) bores(t, make(t), what);
    else keeps8(t, make(t), 'noWall', what);
  }
  // a block hanging over open space, its underside so many rows above the feet (less than 0: below them). It has nothing
  // under it anywhere. At 8 above, the row the tunnel looks along for open air is already clear, but the block stands.
  for (const up of [0, 3, 8, -2]) {
    const probe = toWall(dir, gap), t = toWall(dir, gap, 1, probe.top - up);
    keeps8(t, make(t), 'noWall', 'R8 a block hanging with its underside ' + up + ' above the feet' + where);
  }
}
// a brim: the wall stands out right under the stair's top, over open space. The last piece lies on it and leaves it
// ground, not stair, so in those columns it is all the floor there is: 10 deep is none to a tunnel, 11 is. Whether the
// tunnel would ever stand on such a column depends on the fraction of a unit it starts from (walkers set down 0.1 apart
// here), so either answer can be right, but never a piece laid and then nothing bored.
for (const dir of [1, -1]) for (const [gap, out] of [[3, 1], [8, 1], [8, 3]]) for (const deep of [2, 5, 10, 11]) {
  let refused = 0, bored = 0;
  const wrong = [];
  for (let k = 0; k < 10; k++) {
    const t = toWall(dir, gap), {s, top, face, end} = t;
    box(s, dir > 0 ? end + 1 : 4, top + 11, dir > 0 ? 316 : end, 100, 0);
    box(s, dir > 0 ? face - out : face, top, dir > 0 ? face : face + out, top + deep, 1);
    const b = onStair(t, 5 + k / 10), n = s.counts.tunnel, was = groundSum(s), twig = stairCells(s), ok = give(s, b, 'tunnel');
    until(s, () => !b.aim && b.state !== 'tunnel', 30);
    const cells = was - groundSum(s);
    if (!ok && s.counts.tunnel === n && !cells && stairCells(s) === twig) refused++;
    else if (ok && s.counts.tunnel === n - 1 && cells >= 840) bored++;
    else wrong.push(k + ': ' + (ok ? 'taken' : s.refusal.code) + ', ' + cells + ' cells, ' + (stairCells(s) - twig) + ' of new stair, ' + s.say);
  }
  const what = 'R8 a brim ' + out + ' out and ' + deep + ' deep, gap ' + gap + ', heading ' + dir;
  check(!wrong.length && refused + bored === 10, what + ': refused and kept, or bored through (' + refused + ' and ' + bored + '; ' + wrong.slice(0, 2).join(' | ') + ')');
  if (deep === 11) check(bored === 10, what + ': all bored through (' + bored + ')');
}
// stairs a builder really built, up to a wall that leans out over them
for (const dir of [1, -1]) for (const lean of [0, 2, 3, 5]) for (const from of [60, 63, 66]) {
  const s = empty(), what = 'R8 a real stair from ' + from + ' to a wall leaning out ' + lean + ' in 12, heading ' + dir;
  for (let j = 0; j < 100; j++) both(box, s, 190 - Math.floor((100 - j) * lean / 12), j, 260, j + 1, dir, 1);
  const b = put(s, mirrored(from, dir), dir);
  give(s, b, 'build');
  until(s, () => b.state !== 'build', 30);
  if (lean) { keeps8({s}, b, 'noWall', what); continue; }
  const was = groundSum(s), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  check(ok && s.counts.tunnel === n - 1 && was - groundSum(s) >= 840, what + ': bored (' + (was - groundSum(s)) + ' cells)');
}

// ------------------------------------------------------------------ rules 8, P: stopped on its way to lay the last piece
// a guard, or a builder standing there, so far short of the stair's end: it gives the tunnel back, it does not begin there
for (const dir of [1, -1]) for (const who of ['guard', 'builder']) for (const short of [0.5, 2, 5, 10, 40]) {
  const t = toWall(dir, 6), {s} = t, b = beforeStair(t), n = s.counts.tunnel, was = stairCells(s), g = groundSum(s);
  const what = 'R8 a ' + who + ' ' + short + ' short of the stair end, heading ' + dir;
  const ok = give(s, b, 'tunnel'), taken = ok && b.aim?.sill === true;
  const other = onStair(t, short);
  if (who === 'guard') give(s, other, 'guard');
  else { other.state = 'build'; other.t = -1e9; other.q = 0; }       // a builder between two pieces, for as long as need be
  let events = 0;
  s.emit = (type) => { if (type === 'step' || type === 'dug' || type === 'tunnelling') events++; };
  until(s, () => !b.aim, 20);
  check(taken && !b.aim && b.state === 'walk' && s.counts.tunnel === n && s.say === GIVEN('tunnel'),
    what + ': given back (' + b.state + ', ' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
  run(s, 2);
  check(!events && stairCells(s) === was && groundSum(s) === g, what + ': no piece laid, nothing cut (' + events + ' events, ' + (g - groundSum(s)) + ' ground)');
}

// ------------------------------------------------------------------ rules 8, Q: the stair is lengthened while it is on its way
// by so many columns, level with the top piece: flush with the wall, or short of it by less.
// The Tunnel is given back where the stair ended when the player tapped, and the lemming walks on as any walker. (The
// round before had it walk on up the longer stair and tunnel there. That was undone: the same looking again made a Tunnel
// wander to walls far from where the player tapped, and spent a second tunneller on another's leftovers.)
// From giving it: back where it was going, not spent, nothing more laid or cut; then turned by the wall like any walker.
function givenBack(t, b, n, ok, prepare, what) {
  const {s, dir, face} = t, x = b.aim?.x;
  prepare();
  const was = stairCells(s), g = groundSum(s);
  let events = 0;
  s.emit = (type) => { if (type === 'step' || type === 'dug' || type === 'tunnelling') events++; };
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  check(ok && b.state === 'walk' && s.counts.tunnel === n && s.say === GIVEN('tunnel') && Math.abs(b.x - x) < 1,
    what + ': given back at the old end of the stair, spent 0 (' + b.state + ' at ' + b.x.toFixed(1) + ' of ' + x?.toFixed(1) + ', ' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
  const turned = !!until(s, () => b.dir !== dir, 12);
  check(turned && b.alive && (face - b.x) * dir > -1 && (face - b.x) * dir < 3 && !events && stairCells(s) === was && groundSum(s) === g && s.counts.tunnel === n,
    what + ': nothing laid or cut, it walks on and the wall turns it (' + events + ' events, ' + (stairCells(s) - was) + ' of new stair, ' + (g - groundSum(s)) + ' ground, ' + b.state + ' at ' + b.x.toFixed(1) + ', face ' + face + ')');
}
for (const dir of [1, -1]) for (const [gap, add] of [[6, 6], [6, 3], [9, 5]]) {
  const t = toWall(dir, gap), {s, end, top} = t, b = beforeStair(t), what = 'R8 gap ' + gap + ' and the stair lengthened by ' + add + ', heading ' + dir;
  const n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  givenBack(t, b, n, ok, () => { run(s, 0.3); twigs(s, dir > 0 ? end + 1 : end - add, top, dir > 0 ? end + add + 1 : end, top + 5); }, what);
}
// and by a second builder, whose piece climbs: flush (gap 9), or one column short at the new height (gap 10)
for (const dir of [1, -1]) for (const gap of [9, 10]) {
  const t = toWall(dir, gap), {s, top} = t, b = beforeStair(t), what = 'R8 gap ' + gap + ' and a builder adds to the stair, heading ' + dir;
  const n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  givenBack(t, b, n, ok, () => {
    const w = onStair(t, 8);
    give(s, w, 'build');
    until(s, () => w.state !== 'build', 20);
    w.alive = false;
    check(w.q === 1 && w.y < top, what + ': the builder lays one piece (' + w.q + ', feet at ' + w.y + ')');
  }, what);
}

// ------------------------------------------------------------------ rules 8, R: stair pieces are not ground taken
// the wall goes, and the tunnel ends in the open beside stair pieces: only they lie in what it tidies away
for (const dir of [1, -1]) for (const ahead of [16, 18, 20]) {
  const s = empty(), what = 'R8 nothing but pieces ' + ahead + ' ahead when the wall goes, heading ' + dir;
  both(box, s, 170, 20, 200, 100, dir, 1);
  const b = put(s, mirrored(150, dir), dir), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  run(s, 0.2);
  both(box, s, 170, 20, 200, 100, dir, 0);
  const at = Math.floor(b.x) + dir * ahead;
  twigs(s, Math.min(at, at + dir * 15), 85, Math.max(at, at + dir * 15), 89);
  run(s, 5);
  check(ok && b.state === 'walk' && s.counts.tunnel === n && s.say === GIVEN('tunnel'), what + ': given back (' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
}

// ------------------------------------------------------------------ rules 8, S: no sliver in random rooms
// A stair, a wall of some odd shape 0 to 12 beyond its end, and one walker given the tunnel, followed to the end.
{
  const random = createRandom(8), int = (a, z) => a + Math.floor(random() * (z - a + 1));
  const N = 400, sum = {taken: 0, bored: 0, given: 0, pieces: 0}, refused = {}, slivers = [], wasted = [], over = [];
  for (let k = 0; k < N; k++) {
    const dir = int(0, 1) ? 1 : -1, foot = int(20, 130), gap = int(0, 12), thick = int(0, 3) ? 40 : int(3, 8);
    const s = empty();
    // the stair first, for its end and height
    stamp(s, mirrored(foot, dir), dir);
    let end = 0, top = 1e9;                                          // as if heading right
    s.grid.stair.forEach((v, c) => { if (v) { const i = c % R8_W; end = Math.max(end, dir > 0 ? i : R8_W - 1 - i); top = Math.min(top, (c - i) / R8_W); } });
    const near = end + gap + 1, far = Math.min(316, near + thick);
    const wall = (x0, y0, x1, y1, v) => { if (x1 > x0 && y1 > y0) both(box, s, x0, y0, x1, y1, dir, v); };
    const shape = ['upright', 'leaning', 'hanging', 'foot'][int(0, 3)];
    let bottom = 100, a = 0, z = 0;
    if (shape === 'hanging') { a = int(-10, 6); bottom = top - a; }
    wall(near, 20, far, bottom, 1);
    if (shape === 'leaning') { a = int(1, 12); z = int(1, 12); wall(near, top + a, near + z, 100, 0); }
    if (shape === 'foot') { a = int(1, 12); z = int(1, Math.max(1, gap)); if (gap) wall(near - z, top + a, near, 100, 1); }
    const ice = int(0, 3) === 0 ? int(top - 26, top + 6) : null;
    if (ice !== null) wall(near, Math.max(20, ice), far, Math.min(bottom, ice + 3), 3);
    // open space under everything beyond the stair's foot, from some depth; the stair stays
    const open = int(0, 1) ? int(1, 30) : null;
    if (open !== null) for (let j = top + open; j < 220; j++) for (let i = foot; i < 316; i++) {
      const c = j * R8_W + (dir > 0 ? i : R8_W - 1 - i);
      if (!s.grid.stair[c]) s.grid.solid[c] = s.grid.hard[c] = 0;
    }
    // the walker: on the stair, or up to 30 before it on the floor
    let back = int(0, end - foot + 30), b;
    const t = {s, dir, end: dir > 0 ? end : R8_W - 1 - end, foot: mirrored(foot, dir)};
    if (back < end - foot) b = onStair(t, back + 0.4);
    else b = beforeStair(t, Math.max(1, back - (end - foot)));
    const n = s.counts.tunnel, g = groundSum(s), lines = [];
    let pieces = 0, stops = 0, at = null;
    s.emit = (type, data) => {
      if (type === 'step') pieces++;
      if (type === 'digStopped') stops++;
      if (type === 'say') lines.push(s.say);
      if (type === 'tunnelling') at = {x: data.lem.x, y: data.lem.y};
      if (s.counts.tunnel > n) over.push(k);
    };
    const ok = give(s, b, 'tunnel');
    if (!ok) { refused[s.refusal.code] = (refused[s.refusal.code] ?? 0) + 1; if (s.counts.tunnel !== n || pieces || groundSum(s) !== g) wasted.push(k); continue; }
    sum.taken++;
    until(s, () => !b.aim && b.state !== 'tunnel', 40);
    const spent = s.counts.tunnel === n - 1, cells = g - groundSum(s);
    const ahead = !!at && [1, 2, 3, 4, 5, 6, 7, 8, 9].some((d) => isGround(s, at.x + dir * d, at.y - 8) || isGround(s, at.x + dir * d, at.y - 11));
    const bored = spent && (cells >= 189 || (cells > 0 && !ahead));
    const room = k + ' (' + shape + ' ' + a + ',' + z + ', gap ' + gap + ', ' + cells + ' cells)';
    if (s.counts.tunnel > n || s.counts.tunnel < n - 1) over.push(k);
    if (bored) sum.bored++;
    if (!spent) sum.given++;
    if (spent && ahead && cells < 189 && !stops) slivers.push(room);
    if (pieces) sum.pieces++;
    if (pieces && !bored) wasted.push(room);
  }
  const told = sum.taken + ' of ' + N + ' taken (' + sum.bored + ' bored through, ' + sum.given + ' given back, a piece laid in ' + sum.pieces + '), refused ' +
    Object.entries(refused).map(([c, n]) => c + ' ' + n).join(', ');
  console.log('random rooms: ' + told);
  check(sum.bored >= 80 && sum.pieces >= 15, 'R8 random rooms reach both boring and piece laying: ' + told);
  check(!slivers.length, 'R8 random rooms: no tunnel spent on a sliver, ' + slivers.length + ' were: ' + slivers.slice(0, 4).join('; ') + '; ' + told);
  check(!wasted.length, 'R8 random rooms: no piece laid without boring, nothing changed by a refusal, ' + wasted.length + ' wrong: ' + wasted.slice(0, 4).join('; '));
  check(!over.length, 'R8 random rooms: the count never above what the level gives (' + over.length + ')');
}

// ------------------------------------------------------------------ rules 8, T: ice in its bite on a stair, snow where its way leads
// (The independent check, 31 Dec: on Level 9 a lemming 3 to 9 up on a low stair before the key wall, whose upper part is
// ice, was told "Ice and stone cannot be dug." though it had only to walk down to the floor, where the tunnel fits under
// the ice. 28 of 700 random gives there. On a stair the wall its way leads to is asked before the bite where it stands.)
for (const dir of [1, -1]) {
  // a wall 40 thick whose snow is 22 high with ice above it; a stair rising away from it, its foot 10 short of the wall
  const face = dir > 0 ? 200 : 120, foot = face - dir * 10;
  for (const [back, up] of [[7, 3], [17, 6], [27, 9]]) {
    const s = empty(), what = 'R8 ice above, ' + up + ' up on a stair that comes down to the wall, heading ' + dir;
    stamp(s, foot, -dir);
    box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
    box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 78, 3);
    const b = put(s, foot - dir * back, dir, 100 - up);
    check(isStair(s, b.x, b.y + 0.5) && !isSolid(s, b.x, b.y - 0.5), what + ': it stands on a stair piece');
    bores({s, dir, face, top: 100}, b, what);
  }
  // the same wall, ice right down to the floor: refused and kept, with the ice line
  {
    const s = empty();
    stamp(s, foot, -dir);
    box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 3);
    keeps8({s}, put(s, foot - dir * 7, dir, 97), 'hard', 'R8 ice down to the floor, 3 up on a stair that comes down to the wall, heading ' + dir);
  }
  // a stair up to a wall, flush: ice from the top piece's height down, snow above. Given on the piece below the top.
  for (const back of [15, 17, 19, 21]) {
    const t = toWall(dir, 0), {s, face: f, top} = t, what = 'R8 an icy foot, snow above, given ' + back + ' before the wall on the stair, heading ' + dir;
    box(s, dir > 0 ? f : f - 40, top, dir > 0 ? f + 40 : f, 100, 3);
    const b = onStair(t, back);
    check(b.y > top, what + ': it stands below the top piece (' + b.y + ', top ' + top + ')');
    bores(t, b, what);
  }
  // and ice all the way up: refused and kept
  {
    const t = toWall(dir, 0, 3);
    keeps8(t, onStair(t, 17), 'hard', 'R8 a wall of ice, given on the piece below the top, heading ' + dir);
  }
}

// ------------------------------------------------------------------ rules 8, U: thin walls
// (The independent check, 31 Dec, FAULT 1: a thin wall with a pit or shaft behind it and snow beyond was refused.) The
// rule: where the dry run loses its floor, the tunnel is refused only if the wall still stands right beyond what it has
// cut by then. So through a thin wall into a shaft or pit: taken. Floor lost under a thick wall's first columns: refused.
const QUARTERS = [0, 0.25, 0.5, 0.75, 1];
const DISTS = [3, 22, 26, 40];              // the walker: so far before the wall; on a stair, so far short of its high end
// a box over columns n0..n1-1 counted from the wall's face, heading t.dir
const beyond = (t, n0, n1, y0, y1, v) => box(t.s, t.dir > 0 ? t.face + n0 : t.face - n1, y0, t.dir > 0 ? t.face + n1 : t.face - n0, y1, v);
// ground left in the tunnel's rows over the wall's columns
function wallLeft(t, th) {
  let n = 0;
  for (let k = 0; k < th; k++) for (let j = t.top - 21; j < t.top; j++) if (isGround(t.s, t.face + t.dir * (k + 0.5), j + 0.5)) n++;
  return n;
}
// flat ground (the floor is the stair top here), and a wall whose face is 190 columns along
function plain(dir) { return {s: empty(), dir, top: 100, face: dir > 0 ? 190 : 130}; }
const onPlain = (t, d) => put(t.s, t.face - t.dir * d, t.dir);
// a wall th thick at the face, on the flat or at the end of a stair
function wallOf(dir, gap, th) {
  if (gap === null) { const t = plain(dir); beyond(t, 0, th, 40, 100, 1); return t; }
  const t = toWall(dir, gap);
  beyond(t, th, 40, 20, 100, 0);
  return t;
}
// every distance and every quarter: taken, spent once, the wall cut right through, and it comes out into the gap beyond
function opens(mk, th, wd, what) {
  const wrong = [];
  let tries = 0;
  for (const d of DISTS) for (const q of QUARTERS) {
    const t = mk(), {s, dir, face, top} = t, b = t.on === undefined ? onPlain(t, d + q) : onStair(t, d + q), n = s.counts.tunnel;
    tries++;
    const ok = give(s, b, 'tunnel');
    if (!ok) { wrong.push(d + '+' + q + ' refused ' + s.refusal.code); continue; }
    until(s, () => !b.aim && b.state !== 'tunnel', 30);
    run(s, 0.4);
    const left = wallLeft(t, th), past = (b.x - face) * dir;
    if (s.counts.tunnel !== n - 1 || left || !(past > th - 1 && past < th + wd + 1 && b.y > top))
      wrong.push(d + '+' + q + ' ' + (s.counts.tunnel === n ? 'given back' : left + ' cells of wall left, ' + past.toFixed(1) + ' past the face, y ' + b.y.toFixed(0)));
  }
  check(!wrong.length, what + ': taken and cut through, out into the gap; ' + wrong.length + ' of ' + tries + ' wrong: ' + wrong.slice(0, 4).join('; '));
}
for (const dir of [1, -1]) for (const gap of [null, 0, 3, 8]) for (const th of [1, 3, 5, 8]) for (const wd of [8, 12, 16]) {
  opens(() => {
    const t = wallOf(dir, gap, th);
    beyond(t, th, th + wd + 30, 40, 100, 1);           // snow beyond the pit, as high as the wall
    beyond(t, th, th + wd, 20, 170, 0);
    if (gap !== null) t.on = true;
    return t;
  }, th, wd, 'R8 a wall ' + th + ' thick, a pit ' + wd + ' wide, ' + (gap === null ? 'on the flat' : 'stair gap ' + gap) + ', heading ' + dir);
}
// the same with a shaft dug by the game's own Dig (14 wide)
for (const dir of [1, -1]) for (const gap of [null, 0, 3, 8]) for (const th of [1, 3, 5, 8]) {
  opens(() => {
    const t = wallOf(dir, gap, th);
    beyond(t, th, th + 44, 40, 100, 1);
    const w = put(t.s, t.face + t.dir * (th + 6.8), t.dir, gap === null ? 40 : 20);
    if (gap !== null) box(t.s, t.dir > 0 ? t.face + th : t.face - th - 44, 20, t.dir > 0 ? t.face + th + 44 : t.face - th, 40, 1);
    give(t.s, w, 'dig');
    until(t.s, () => w.state !== 'dig', 30);
    t.s.lems.length = 0;
    if (gap !== null) t.on = true;
    return t;
  }, th, 14, 'R8 a wall ' + th + ' thick before a dug shaft, ' + (gap === null ? 'on the flat' : 'stair gap ' + gap) + ', heading ' + dir);
}
// the other side: the floor gives out under the first columns (k0) of a thick wall. One bite would be a sliver.
// (9 thick: under its very first column only. A cut that loses its floor a column on reaches all 9.)
for (const dir of [1, -1]) for (const gap of [null, 0, 3, 8]) for (const [th, k0] of [[9, 0], [12, 0], [12, 1], [40, 0], [40, 1]]) {
  const where = 'R8 a wall ' + th + ' thick, no floor from its column ' + k0 + ', ' + (gap === null ? 'on the flat' : 'stair gap ' + gap) + ', heading ' + dir;
  for (const d of DISTS) {
    const wrong = [];
    for (const q of QUARTERS) {
      const t = wallOf(dir, gap, th);
      if (gap === null) beyond(t, k0, 120, 106, 180, 0);          // 6 deep: a floor to a walker, none to a tunnel
      else beyond(t, k0, 60, t.top + 6, 100, 0);
      const b = gap === null ? onPlain(t, d + q) : onStair(t, d + q), {s} = t, n = s.counts.tunnel, g = groundSum(s), tw = stairCells(s);
      const ok = give(s, b, 'tunnel');
      // (on a stair, from a lower piece, its bite where it stands is stair pieces alone, and the words are those for that)
      const codes = gap !== null && d >= 22 ? ['noWall', 'nothing'] : ['noWall'];
      if (ok || !codes.includes(s.refusal.code) || s.counts.tunnel !== n || b.aim || b.state !== 'walk' || groundSum(s) !== g || stairCells(s) !== tw)
        wrong.push(q + ' ' + (ok ? 'taken' : s.refusal.code));
    }
    check(!wrong.length, where + ', from ' + d + ': refused, kept, nothing changed (' + wrong.join(', ') + ')');
  }
}

// ------------------------------------------------------------------ rules 8, V: no wandering
// A Tunnel taken with its wall 60 ahead; that wall is carved away before it gets there, and another stands 80 further on.
// It is given back where the first stood; it walks on and the second wall turns it like any walker.
for (const dir of [1, -1]) for (const th of [5, 20]) {
  const s = empty(), what = 'R8 the wall (' + th + ' thick) gone before it gets there, another 80 on, heading ' + dir;
  both(box, s, 110, 40, 110 + th, 100, dir, 1);
  both(box, s, 190, 40, 230, 100, dir, 1);
  const b = put(s, mirrored(50, dir), dir), n = s.counts.tunnel, ok = give(s, b, 'tunnel'), x = b.aim?.x, first = mirrored(110, dir);
  check(ok && Math.abs(x - first) <= 1, what + ': taken, on its way to the first wall (' + x + ')');
  run(s, 0.5);
  check(carve(s, dir > 0 ? first : first - th + 0.01, 40, dir > 0 ? first + th - 0.01 : first, 99.99) === null, what + ': carved away');
  const g = groundSum(s);
  let events = 0;
  s.emit = (type) => { if (type === 'step' || type === 'dug' || type === 'tunnelling') events++; };
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  check(b.state === 'walk' && s.counts.tunnel === n && s.say === GIVEN('tunnel') && Math.abs(b.x - first) <= 1.5,
    what + ': given back there (' + b.state + ' at ' + b.x.toFixed(1) + ', ' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
  const turned = !!until(s, () => b.dir !== dir, 12), second = mirrored(190, dir);
  run(s, 1);
  check(turned && b.state === 'walk' && b.dir === -dir && (second - b.x) * dir > 0 && !events && groundSum(s) === g && s.counts.tunnel === n,
    what + ': walks on, turned by the second wall, nothing cut (' + events + ' events, ' + (g - groundSum(s)) + ' cells, ' + b.state + ' at ' + b.x.toFixed(1) + ')');
}

// ------------------------------------------------------------------ rules 8, W: two tunnellers at a gap
// A stair 3, 6 or 9 short of a wall, two lemmings so far apart, both given the Tunnel at once, on the stair or before it.
// The wall is bored through once; a second Tunnel is spent only if its lemming had 168 ground cells or more to take.
{
  const told = [];
  for (const dir of [1, -1]) for (const gap of [3, 6, 9]) for (const place of ['on the stair', 'before the stair']) for (const apart of [0, 1, 2, 5, 8, 20, 40]) {
    const t = toWall(dir, gap), {s} = t, n = s.counts.tunnel;
    const pair = place === 'on the stair' ? [onStair(t, 5), onStair(t, 5 + apart)] : [beforeStair(t, 8), beforeStair(t, 8 + apart)];
    const who = whoCuts(s), oks = pair.map((b) => give(s, b, 'tunnel'));
    until(s, () => pair.every((b) => !b.aim && b.state !== 'tunnel'), 40);
    const cells = pair.map((b) => who.took(b)), spent = n - s.counts.tunnel;
    const what = 'R8 two at gap ' + gap + ', ' + apart + ' apart, ' + place + ', heading ' + dir;
    const end = pair.map((b, k) => (!oks[k] ? 'refused' : cells[k] ? 'bores ' + cells[k] : 'given back'));
    check(oks.some(Boolean) && Math.max(...cells) >= 840 && spent >= 1 && !(spent === 2 && Math.min(...cells) < 168),
      what + ': bored through once, no second spent on leftovers (' + end.join(' / ') + ', spent ' + spent + ')');
    if (dir > 0) told.push('gap ' + gap + ' ' + place + ' ' + apart + ': ' + end.join(' / ') + ', spent ' + spent);
  }
  if (process.env.TELL_PAIRS) console.log(told.join('\n'));
}

// ------------------------------------------------------------------ rules 8, X: lumps before the wall are not the wall
// (The third independent check, 31 Dec: the dry run took the first ground of any kind for the face of the wall it was to
// bore, and no check noticed when that was put back. A stair that stops 4 short of a wall 40 thick; a lump over the top
// piece, 12 to 8 columns before the wall and 5 to 8 above the feet; another in the gap itself, 4 to 13 above the feet.
// No piece can be laid past the second lump, and a tunnel begun on the stair would cut the lumps (135 cells) and stop
// at the stair's end with the wall untouched: a sliver. Refused and kept.)
for (const dir of [1, -1]) {
  const t = toWall(dir, 4), {s, face, top} = t, wall = dir > 0 ? face : face - 1;      // wall: the wall's first column
  const lump = (a, b, up0, up1) => box(s, Math.min(wall - dir * a, wall - dir * b), top - up1, Math.max(wall - dir * a, wall - dir * b) + 1, top - up0 + 1, 1);
  lump(12, 8, 5, 8);
  lump(4, 1, 4, 13);
  const b = onStair(t, 14), g = groundSum(s), n = s.counts.tunnel, was = stairCells(s);
  const ok = give(s, b, 'tunnel');
  for (let i = 0; i < 600 && (b.aim || b.state === 'tunnel' || i < 2); i++) step(s, DT);
  check(!ok && s.counts.tunnel === n && groundSum(s) === g && stairCells(s) === was,
    'R8 lumps before the wall, heading ' + dir + ': refused and kept, nothing cut, no piece laid (' + (ok ? 'taken, ' + (g - groundSum(s)) + ' cells cut, ' + (n - s.counts.tunnel) + ' spent' : s.refusal.code) + ')');
}

console.log(passed + ' checks passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
