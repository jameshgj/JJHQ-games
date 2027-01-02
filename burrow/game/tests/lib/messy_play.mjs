// Playing by real taps: the moves the scenarios and the clips are made of.
import * as C from './messy_common.mjs';

export class Gone extends Error {}
const brief = (S) => 'time ' + S.time.toFixed(1) + ', job ' + S.job + ', chosen ' + (S.chosen?.id ?? '-') + ', card ' + (S.card ?? '-') + ', home ' + S.home + ', lost ' + S.lost + (S.over ? ', OVER' : '') + ', line "' + S.say + '"';
export const describe = brief;

// wait in game time for something; an error that says what was seen if it never comes
export async function when(p, cond, max = 120, what = cond, inc = 0.1) {
  const r = await C.until(p, cond, max, inc);
  if (r === null) throw new Gone('waited for ' + what + ' and it never came (' + brief(await C.snap(p)) + ')');
  return r;
}
// S1 (2.8): the stuck card waits until nothing in the tray can be given. A test that wants the card on a level left alone
// empties the tray through the game state (only with ?qa=1), and then waits for the card itself, not for G.stuck
export const emptyTray = (p) => p.evaluate(() => { const G = window.__demo; for (const k in G.counts) G.counts[k] = 0; G.job = null; });
export const stuckUp = (p, max = 120) => when(p, 'G.card?.kind === "stuck"', max, 'the stuck card', 0.5);
export const lem = async (p, id) => (await C.snap(p)).lems.find((b) => b.id === id);

// do something, and say what came of it
export async function act(p, fn) {
  await C.step(p, 0);
  const before = await C.snap(p);
  await fn(before);
  await C.step(p, 0);
  const after = await C.snap(p);
  const answers = after.hasAnswers ? await C.answersFrom(p, before.nAnswers) : null;
  return {before, after, answers, kind: answers ? answers.map((a) => a.kind).join('+') || 'none' : 'no G.answers (T2)'};
}
export const press = (p, sel) => act(p, () => C.tapSel(p, sel));
export const pressJob = (p, job) => press(p, C.jobSel(job));
export const tapLem = (p, id, off) => act(p, () => C.tapLem(p, id, off));
export const tapEmpty = (p, prefer) => act(p, async () => { const at = await C.emptyPoint(p, prefer); if (!at) throw new Gone('no empty ground on screen'); await C.tapAt(p, ...at); });

// Dig Down: a walker over the plain snow between the ice, where a Dig is taken (R1 refuses one given on ice)
export const onSnow = (p, what = 'a walker over the plain snow') => when(p, 'L.find((b) => b.state === "walk" && b.y < 310 && b.x > 245 && b.x < 280)?.id', 90, what, 0.05);

// one job to one lemming, as a player does it
export async function giveJob(p, job, id) {
  let S = await C.snap(p);
  const had = S.counts[job];
  if (S.job !== job) await C.tapSel(p, C.jobSel(job));
  await C.tapLem(p, id);
  S = await C.snap(p);
  return S.counts[job] < had;
}

// Nothing in hand. Since 2.2 a job is not put away by tapping it (J2): a button with none left does it (J4). A used-up button if the bar
// has one; else one is used up for the length of the tap (T1: a level's bar may hold one button only)
export async function emptyHand(p) {
  let S = await C.snap(p);
  if (!S.job) return;
  if (S.chosen) { const at = await C.emptyPoint(p); if (at) { await C.tapAt(p, ...at); await C.step(p, 0); } }
  const bar = await C.barJobs(p);
  const k = bar.find((j) => S.counts[j] === 0);
  if (k) await C.tapSel(p, C.jobSel(k));
  else await C.withNone(p, S.job, () => C.tapSel(p, C.jobSel(S.job)));
}

// tap a guard twice (once if it is chosen already)
export async function releaseGuard(p, id) {
  let S = await C.snap(p);
  if (S.chosen?.id !== id) await emptyHand(p);
  S = await C.snap(p);
  if (S.chosen?.id !== id) await C.tapLem(p, id);
  await C.tapLem(p, id);
  return (await lem(p, id))?.state !== 'guard';
}

// play the level's own solution by taps. stop = an expression of G that ends it early. Returns what was done.
export async function solve(p, name, {stop = 'false', releases = true, limit = 400, onTap, only, inc = 0.1} = {}) {
  await C.loadSolution(p, name);
  if (!releases) await p.evaluate(() => { window.__sol = window.__sol.filter((s) => !s.release); });
  if (only) await p.evaluate((k) => { window.__sol = window.__sol.filter((s) => k.includes(s.key)); }, only);
  const done = [];
  let fails = 0;
  for (;;) {
    const due = await C.until(p, '(' + stop + ') ? "stop" : ' + C.NEXT_DUE, limit, inc);
    if (due === 'stop' || due === null) break;
    const ok = due.release ? await releaseGuard(p, due.id) : await giveJob(p, due.job, due.id);
    if (ok) { await p.evaluate((k) => { window.__done[k] = true; }, due.key); done.push(due.key); if (onTap) await onTap(due); }
    else { if (++fails > 12) throw new Gone('the solution step "' + due.key + '" would not take by tapping (' + brief(await C.snap(p)) + ')'); await C.step(p, 0.1); }
  }
  return done;
}

// run on until the level is over or nothing more happens
export const runOut = (p, max = 250) => C.until(p, 'G.over ? "over" : G.stuck ? "stuck" : G.guardsOnly ? "guards" : null', max, 0.25);

// Once the level is over the end card waits for the last lemming to finish going in (E1): step until the card can be seen.
export async function endUp(p, max = 8) {
  const up = () => p.evaluate(() => { const e = document.getElementById('end'); if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return e.getBoundingClientRect().width > 1; });
  for (let t = 0; t < max; t += 0.1) { if (await up()) { await C.step(p, 0.1); await C.wait(60); return true; } await C.step(p, 0.1); await C.settle(p, 20); }
  return false;
}

// First Snow: a glider for everyone while they pace the upper gallery
export async function glideAll(p, each) {
  for (let k = 0; k < 30; k++) {
    const id = await when(p, 'L.find((b) => b.state === "walk" && b.y > 280 && b.y < 330 && !b.glide)?.id ?? (G.spawned >= G.level.total && L.every((b) => b.glide) ? -1 : null)', 90, 'a lemming with no glider in the upper gallery');
    if (id === -1) return;
    if (!(await giveJob(p, 'glide', id))) await C.step(p, 0.2); else if (each) await each(id);
  }
  throw new Gone('could not give all ten a glider');
}
// then the dig a little left of the spot, about x 248
export async function digAt(p, x) {
  const id = await when(p, 'L.find((b) => b.state === "walk" && b.y > 280 && b.y < 330 && Math.abs(b.x - ' + x + ') <= 2.5)?.id', 60, 'a walker at about x ' + x + ' in the upper gallery', 0.05);
  const at = await lem(p, id);
  if (!(await giveJob(p, 'dig', id))) throw new Gone('the dig at x ' + at.x.toFixed(1) + ' was not taken (' + brief(await C.snap(p)) + ')');
  return {id, x: at.x};
}
export const digLeft = (p) => digAt(p, 248);
const LOW = 'b.state === "walk" && b.y > 470 && b.y < 535';
export async function lowerGallery(p, x, dir, what) {
  return when(p, 'L.find((b) => ' + LOW + (dir ? ' && b.dir === ' + dir : '') + ' && Math.abs(b.x - ' + x + ') < 3)?.id', 80, what ?? 'a walker at x ' + x + ' in the lower gallery', 0.05);
}
// the owner's boxed-in game: band in the lower gallery, the dig and the slant spent, a guard between them and the long drop
export async function boxIn(p, note = async () => {}) {
  await note('gliders for all ten');
  await glideAll(p);
  await note('Dig just left of the spot (x 248)');
  await digLeft(p);
  await when(p, 'G.spawned >= 10 && L.filter((b) => ' + LOW + ').length >= 6', 90, 'the band in the lower gallery', 0.25);
  await note('band is in the lower gallery');
  const g = await lowerGallery(p, 200, -1, 'a walker heading for the long drop at x 200');
  if (!(await giveJob(p, 'guard', g))) throw new Gone('the guard was not taken (' + brief(await C.snap(p)) + ')');
  await note('Guard placed before the long drop');
  // the dig and the slant are spent where they open no way down (checked with rules.js): both end on ice or the edge
  if ((await C.snap(p)).counts.slant > 0) { const id = await lowerGallery(p, 360, -1); await giveJob(p, 'slant', id); await note('Slant, into ice'); await when(p, '!G.lems.some((b) => b.alive && b.state === "slant")', 30, 'the slant to stop', 0.25); }
  if ((await C.snap(p)).counts.dig > 0) { const id = await lowerGallery(p, 380, 0); await giveJob(p, 'dig', id); await note('second Dig, on ice'); await when(p, '!G.lems.some((b) => b.alive && (b.state === "dig" || b.aim))', 30, 'the second dig to stop', 0.25); }
  return g;
}

// Soft Landing: gliders for nine only, so one is lost and nine get home (S4)
export const nine = (p) => solve(p, 'soft-landing', {only: ['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'], stop: 'G.lems.filter((b) => b.glide).length >= 9'});
// Stand Guard: the solution until the eighth has reached the door, then the second guard on the leading one of the last
// two: the other is penned behind it. The pass mark is reached and the game is stuck, so the stuck card has "Finish here"
// (S1, S3). It stops at the eighth arrival (home or in the doorway), not at the count of eight, so that it does not hang on
// how long anybody waves at the door: by the time eight are counted home the ninth may already be going in (TAPS 2.7, E1).
// As the solution goes, the first guard has been sent walking by then, and the Tunnel left over could still be given to a walker
// (S1, 1c: "Nobody is getting anywhere."). With `held` it is left standing by the water; `at` takes the second guard's moment
// earlier than the eighth arrival (7: the pass mark is then not reached).
export async function stuckPassed(p, {held = false, at = 8} = {}) {
  await solve(p, 'stand-guard', {releases: !held, stop: 'G.home + G.lems.filter((b) => b.alive && b.state === "exit").length >= ' + at});
  const S = await C.snap(p), door = C.LEVEL['stand-guard'].door;
  const w = S.lems.filter((b) => b.state === 'walk').sort((a, b) => Math.hypot(a.x - door.x, (a.y - door.y) * 3) - Math.hypot(b.x - door.x, (b.y - door.y) * 3));
  if (S.over || w.length < 2) throw new Gone('wanted two walkers left with eight home or in the doorway (' + brief(S) + ', ' + w.length + ' walking)');
  if (!(await giveJob(p, 'guard', w[0].id))) throw new Gone('the second guard was not taken (' + brief(await C.snap(p)) + ')');
  await when(p, 'G.stuck && G.home === ' + at, 90, 'stuck with ' + at + ' home', 0.25);
  await C.step(p, 0.3);
}
// First Snow: the Slant of the owner's boxed-in game, which ends on ice
export async function boxSlant(p) {
  await glideAll(p);
  await digLeft(p);
  await when(p, 'G.spawned >= 10 && L.filter((b) => ' + LOW + ').length >= 6', 90, 'the band in the lower gallery', 0.25);
  const g = await lowerGallery(p, 200, -1);
  await giveJob(p, 'guard', g);
  const id = await lowerGallery(p, 360, -1);
  await giveJob(p, 'slant', id);
}
