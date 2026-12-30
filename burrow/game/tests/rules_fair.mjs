// Checks for the fairness rules: releasing a guard, the reasons for a refusal, noticing a boxed-in band,
// the end of a level, and the two kinder digs. Includes the owner's first game on level 1.
// Usage: node tests/rules_fair.mjs
import fs from 'node:fs';
import {createGame, step, give, release, finish, carve, isSolid, REFUSAL} from '../engine/rules.js';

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
  check(t.over && t.home === 0 && t.endReason === 'Too many lost. 2 needed, only 1 left.', 'one alive of two needed: lost, ' + t.endReason);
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
  check(u.over && u.spawned < 3 && u.endReason === 'Too many lost. 3 needed, only 2 left.', 'lost as soon as need is out of reach: ' + u.endReason);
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

// ------------------------------------------------------------------ the starting state
// Every field the page and the rules read must be set by createGame, each with a usable value. (On 29 Dec 2026 an
// edit put a comment in the middle of the line and swallowed five of them; 15,000 messy games did not notice.)
{
  const s = made([], {}, {text: {start: 'Hello.', allHome: ''}});
  const want = {time: 0, over: false, spawned: 0, home: 0, lost: 0, job: null, refusal: null, stuck: false, passed: false,
    guardsOnly: false, endReason: null, say: 'Hello.', lastJob: 0, nudged: false, door: 0, doorHold: 0};
  for (const [k, v] of Object.entries(want)) check(s[k] === v, 'starting state: ' + k + ' is ' + JSON.stringify(s[k]) + ', expected ' + JSON.stringify(v));
  for (const k of ['level', 'grid', 'emit', 'random', 'lems', 'counts', 'seen', 'nextSpawn', 'busyAt', 'homeAt', 'newAt', 'stuckCheck'])
    check(s[k] !== undefined && !(typeof s[k] === 'number' && Number.isNaN(s[k])), 'starting state: ' + k + ' is set');
  run(s, 2);
  for (const k of ['time', 'door', 'doorHold', 'lastJob', 'home', 'lost', 'spawned'])
    check(Number.isFinite(s[k]), 'after two seconds ' + k + ' is still a number (' + s[k] + ')');
}

console.log(passed + ' checks passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
