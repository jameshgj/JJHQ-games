// One scripted real-tap scenario for every rule in TAPS.md, and the owner's own game on First Snow replayed.
//   node tests/scenarios.mjs [--build DIR] [--size 390x844|360x640|430x932] [--only J,L1,REPLAY] [--level name]
// Each check prints PASS or FAIL, the rule's number and, on a failure, what was seen. Exit code 1 if any failed.
import fs from 'node:fs';
import * as C from './lib/messy_common.mjs';
import * as P from './lib/messy_play.mjs';

const opt = C.options();
const only = typeof opt.only === 'string' ? opt.only.split(',') : null;
const env = await C.launch(opt.build);
const results = [], notes = new Set();
let pages = [], current = null;

function check(rule, name, ok, saw = '') {
  results.push({rule, name, ok: !!ok, saw: ok ? '' : String(saw)});
  console.log((ok ? 'PASS ' : 'FAIL ') + rule.padEnd(4) + ' ' + name + (ok ? '' : '  :: saw ' + saw));
}
const note = (t) => { if (!notes.has(t)) { notes.add(t); console.log('NOTE ' + t); } };
async function open(level, o = {}) {
  const p = await C.openPage(env, opt.size, {level, dpr: 1, ...o});
  pages.push(p); current = p;
  return p;
}
const S = (p) => C.snap(p);
const line = (s) => '"' + s.say + '"';
const lit = (s) => C.JOB_KEYS.filter((k) => s.dom.tray[k]?.lit);
const sameList = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const CHOSEN = 'Chosen. Pick a job for it.', GUARDLINE = 'Tap the guard again to send it walking.', ONLYGUARD = 'Only your guard is left. Tap it twice to send it home.';
const isRed = (c) => { const h = /^#(..)(..)(..)$/.exec(c), m = h ? h.slice(1).map((x) => parseInt(x, 16)) : (/rgba?\((\d+), ?(\d+), ?(\d+)/.exec(c) ?? []).slice(1).map(Number); return m[0] > 180 && m[1] < 120 && m[2] < 120; };
const walker = 'L.find((b) => b.state === "walk")?.id';
const hasKind = (r, k) => r.answers && r.answers.length === 1 && [].concat(k).includes(r.answers[0].kind);
const counts = (s) => JSON.stringify(s.counts);

async function ringOn(p, id) { const list = await C.rings(p), s = await S(p), b = s.lems.find((x) => x.id === id); return {list, near: b ? C.ringsNear(list, b) : [], lems: s.lems}; }
const strays = (r, colors, ids) => r.list.filter((x) => colors.includes(x.color) && !ids.some((id) => { const b = r.lems.find((y) => y.id === id); return b && C.ringsNear([x], b).length; }));

const SCENARIOS = [];
const scenario = (tag, level, fn) => SCENARIOS.push({tag, level, fn});

// ------------------------------------------------------------------ jobs
scenario('J1', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 2');
  let r = await P.pressJob(p, 'dig');
  check('J1', 'a job button with some left takes the job in hand', r.after.job === 'dig', 'G.job ' + r.after.job);
  check('J1', 'its button, and only it, is lit', sameList(lit(r.after), ['dig']), 'lit: ' + lit(r.after));
  check('J1', 'the line says what it does', r.after.say.includes(C.tipFor('dig-down', 'dig')) && r.after.dom.lineShown, line(r.after) + (r.after.dom.lineShown ? '' : ' (not on screen)'));
  check('J1', 'one answer, kind inHand', hasKind(r, 'inHand'), r.kind);
  r = await P.pressJob(p, 'dig');
  check('J2', 'the lit button again: the job stays in hand and lit', r.after.job === 'dig' && sameList(lit(r.after), ['dig']), 'job ' + r.after.job + ', lit ' + lit(r.after));
  check('J2', 'kind inHand (not putAway)', hasKind(r, 'inHand'), r.kind);
  r = await P.pressJob(p, 'climb');
  check('J4', 'a job with none left takes nothing in hand and says so', r.after.job === null && !lit(r.after).length && r.after.say === C.REFUSAL.none, 'job ' + r.after.job + ', line ' + line(r.after));
  check('J4', 'kind noneLeft', hasKind(r, 'noneLeft'), r.kind);
  await P.pressJob(p, 'dig');
  r = await P.pressJob(p, 'glide');
  check('J4', 'with another job in hand, an empty button leaves nothing in hand', r.after.job === null && !lit(r.after).length && r.after.say === C.REFUSAL.none, 'job ' + r.after.job + ', lit ' + lit(r.after) + ', line ' + line(r.after));
});
scenario('J3', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 2');
  await P.pressJob(p, 'dig');
  const r = await P.pressJob(p, 'glide');
  check('J3', 'another job button: that one is in hand instead', r.after.job === 'glide' && sameList(lit(r.after), ['glide']) && hasKind(r, 'inHand'), 'job ' + r.after.job + ', lit ' + lit(r.after) + ', ' + r.kind);
});
scenario('J5', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.pressJob(p, 'glide');
  const seen = [];
  for (let n = 0; n < 10; n++) {
    const id = await P.when(p, 'L.find((b) => b.state === "walk" && !b.glide && b.y < 370)?.id', 30, 'lemming ' + n + ' on the shelf');
    const r = await P.tapLem(p, id);
    seen.push(r.after.counts.glide + ':' + r.after.job + ':' + (lit(r.after).join() || '-'));
    if (r.after.counts.glide !== 9 - n) { check('J5', 'ten gliders given one after another', false, 'after tap ' + (n + 1) + ' count ' + r.after.counts.glide + ', ' + r.kind + ', line ' + line(r.after)); return; }
  }
  check('J5', 'the job stays in hand while any are left (9 gives)', seen.slice(0, 9).every((x, n) => x === (9 - n) + ':glide:glide'), seen.join(' '));
  check('J5', 'when the last is given it is put away', seen[9] === '0:null:-', seen[9]);
});
scenario('J5b', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 3');
  await P.pressJob(p, 'glide');
  const lost = [];
  const held = async (what) => { const s = await S(p); if (s.job !== 'glide' || !sameList(lit(s), ['glide'])) { lost.push(what + ' (job ' + s.job + ', lit ' + lit(s) + ')'); await P.pressJob(p, 'glide'); } };
  for (const b of ['#pause', '#slowSwitch', '#slowSwitch', '#resume', '#fast', '#fast', '#fast', '#zoom', '#zoom']) { await P.press(p, b); await held(b); }
  await P.tapEmpty(p); await held('empty ground');
  let s = await S(p); const [W, H] = s.inner;
  await C.drag(p, [W / 2, H / 2], [W / 2 - 60, H / 2 - 40]); await C.step(p, 0); await held('a drag');
  await C.pinch(p, W / 2, H / 2, 30, 60); await C.step(p, 0); await held('a pinch');
  await C.step(p, 9); await held('9 s of play');
  check('J5', 'nothing else puts the job away (pause, switch, speed, zoom, empty ground, drag, pinch, time)', !lost.length, lost.join('; '));
  await P.press(p, '#again'); if ((await S(p)).card === 'leave') await P.press(p, '#cardA');
  s = await S(p);
  check('J5', 'a new game starts with nothing in hand', s.job === null && !lit(s).length && s.time < 1, 'job ' + s.job + ', lit ' + lit(s));
});
// J2 as the owner plays: the job button before every lemming
scenario('J2', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.when(p, 'L.length >= 1 && L[0].x > 90');
  const given = [], saw = [];
  let everChosen = false, unlit = false;
  for (let n = 1; n <= 3; n++) {
    const id = await P.when(p, 'L.find((b) => b.state === "walk" && !b.glide && b.x > 75 && b.y < 370)?.id', 30, 'lemming ' + n);
    await p.evaluate(() => { window.__pressed = []; });
    const a = await P.pressJob(p, 'glide');
    const flashed = await p.evaluate(() => window.__pressed.includes('glide') || document.querySelector('[data-job="glide"]').getAnimations({subtree: true}).length > 0);
    if (n > 1) check('J2', 'tap ' + n + ' on the lit button: still in hand, lit, a pulse, kind inHand', a.after.job === 'glide' && sameList(lit(a.after), ['glide']) && hasKind(a, 'inHand') && flashed, 'job ' + a.after.job + ', lit ' + lit(a.after) + ', ' + a.kind + ', pressed class seen ' + flashed);
    const r = await P.tapLem(p, id);
    given.push((await P.lem(p, id)).glide);
    saw.push(a.kind + '>' + r.kind);
    everChosen ||= !!a.after.chosen || !!r.after.chosen;
    unlit ||= r.after.job !== 'glide' || !sameList(lit(r.after), ['glide']);
    await C.step(p, 1);
  }
  check('J2', 'job, lemming, job, lemming, job, lemming: each of the three gets it', given.every(Boolean) && (await S(p)).counts.glide === 7, saw.join(' ') + ', given ' + given);
  check('J2', 'the job stays lit throughout and no lemming is ever "chosen"', !everChosen && !unlit, 'chosen seen ' + everChosen + ', unlit seen ' + unlit + ' (' + saw.join(' ') + ')');
});

const moved = async (p, s) => { const a = (await S(p)).time; await C.step(p, s); return (await S(p)).time - a; };
const about = (x, want, tol = 0.09) => Math.abs(x - want) <= tol;
scenario('J6', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 4');
  let s = await S(p);
  check('J6', 'the setting is On when the page is first opened', s.slowOn === true, 'G.slowOn ' + s.slowOn);
  await P.pressJob(p, 'dig'); s = await S(p);
  let d = await moved(p, 1);
  check('J6', 'after a job button tap time runs at half speed', s.slowed === true && about(d, 0.5), 'G.slowed ' + s.slowed + ', 1 s moved the game ' + d.toFixed(2));
  d = await moved(p, 0.8);
  check('J6', 'still half at 1.8 s', about(d, 0.4), d.toFixed(2) + ' in 0.8 s');
  await C.step(p, 0.4); s = await S(p); d = await moved(p, 1);
  check('J6', 'gone after 2 s, the job still in hand', s.slowed === false && about(d, 1) && s.job === 'dig', 'slowed ' + s.slowed + ', ' + d.toFixed(2) + ' in 1 s, job ' + s.job);
  await P.pressJob(p, 'dig'); d = await moved(p, 0.6); s = await S(p);
  check('J6', 'a tap on the lit button (J2) slows again', s.slowed === true && about(d, 0.3), 'slowed ' + s.slowed + ', ' + d.toFixed(2) + ' in 0.6 s');
  await P.press(p, '#pause'); await C.step(p, 6); await P.press(p, '#resume').catch(() => P.press(p, '#pause')); s = await S(p); d = await moved(p, 0.6);
  check('J6', 'the 2 seconds do not pass while paused', s.slowed === true && about(d, 0.3), 'just after 6 s of pause: slowed ' + s.slowed + ', ' + d.toFixed(2) + ' in 0.6 s');
  const snow = await P.onSnow(p);
  await P.pressJob(p, 'dig');
  const r = await P.tapLem(p, snow);
  d = await moved(p, 1);
  check('J6', 'back to speed as soon as the job is given', hasKind(r, 'give') && r.after.slowed === false && about(d, 1), r.kind + ', slowed ' + r.after.slowed + ', ' + d.toFixed(2) + ' in 1 s');
  await C.step(p, 2.5);
  await P.emptyHand(p);
  s = await S(p);
  check('J6', 'nothing slows after a button with none left (nothing in hand)', !s.slowed && about(await moved(p, 1), 1), 'slowed ' + s.slowed);
  const c = await P.tapLem(p, (await S(p)).lems.find((b) => b.state === 'walk').id);
  d = await moved(p, 1);
  check('J6', 'choosing a lemming does not slow time', !!c.after.chosen && c.after.slowed === false && about(d, 1), 'chosen ' + c.after.chosen?.id + ', slowed ' + c.after.slowed + ', ' + d.toFixed(2) + ' in 1 s');
  await C.step(p, 6);
  await P.press(p, '#fast'); await P.pressJob(p, 'dig'); s = await S(p); d = await moved(p, 1);
  check('J6', 'at 2x the slow is half of 2x', s.speed === 2 && s.slowed === true && about(d, 1, 0.15), 'speed ' + s.speed + ', slowed ' + s.slowed + ', ' + d.toFixed(2) + ' in 1 s');
  await C.step(p, 2.5); await P.press(p, '#fast'); await P.pressJob(p, 'dig'); s = await S(p); d = await moved(p, 1);
  check('J6', 'at 4x the slow is half of 4x', s.speed === 4 && s.slowed === true && about(d, 2, 0.3), 'speed ' + s.speed + ', slowed ' + s.slowed + ', ' + d.toFixed(2) + ' in 1 s');
});
scenario('J6d', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 4');
  const half = async (what) => { const s = await S(p), d = await moved(p, 0.3); return [s.slowed === true && about(d, 0.15, 0.05), what + ': slowed ' + s.slowed + ', ' + d.toFixed(2) + ' in 0.3 s, job ' + s.job]; };
  const full = async (what) => { const s = await S(p), d = await moved(p, 0.3); return [s.slowed === false && about(d, 0.3, 0.05), what + ': slowed ' + s.slowed + ', ' + d.toFixed(2) + ' in 0.3 s, job ' + s.job]; };
  await P.pressJob(p, 'dig'); await C.step(p, 2.5);
  await P.pressJob(p, 'glide');
  check('J6', 'taking another job in hand (J3) slows', ...await half('Dig, 2.5 s, Glide'));
  await P.tapEmpty(p);
  check('J6', 'a tap on empty ground does not end the slow', ...await half('after empty ground'));
  await P.pressJob(p, 'climb');
  check('J6', 'the slow ends when a button with none left empties the hand', ...await full('after Climb'));
  await P.emptyHand(p);
  const id = (await S(p)).lems.find((b) => b.state === 'walk' && !b.glide).id;
  await P.tapLem(p, id);
  const r = await P.pressJob(p, 'glide');
  check('J6', 'a job given to a chosen lemming (L4) starts no slow', ...await full('chosen, then Glide (' + r.kind + ')'));
  await P.pressJob(p, 'glide'); await P.press(p, '#pause'); await P.press(p, '#slowSwitch'); await P.press(p, '#resume');
  check('J6', 'switched Off in the middle of a slow: time runs at once at full speed', ...await full('after switching Off'));
});
scenario('J6b', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 4');
  await P.press(p, '#pause');
  await C.tapSel(p, '#slowSwitch').catch(() => {});
  const off = await S(p);
  check('J6', 'the switch turns the setting Off', off.slowOn === false && /: ?Off/.test(off.dom.switchText), 'G.slowOn ' + off.slowOn + ', switch "' + off.dom.switchText + '"');
  await P.press(p, '#resume').catch(() => P.press(p, '#pause'));
  const saw = [];
  for (let k = 0; k < 3; k++) {
    await P.pressJob(p, 'dig');
    const s = await S(p), d = await moved(p, 1);
    saw.push(s.slowed + ':' + d.toFixed(2));
  }
  check('J6', 'Off: time never slows after a job tap (first tap and re-taps)', saw.every((x) => x.startsWith('false') && about(+x.split(':')[1], 1)), saw.join(' '));
});
scenario('J6c', 'dig-down', async () => {
  // real time, no ?qa=1: what the player feels
  const p = await open('dig-down', {qa: false, play: false});
  const s0 = await S(p);
  if (s0.card === 'start') await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  const rate = async (ms) => { const a = await p.evaluate(() => [window.__demo.time, performance.now()]); await C.wait(ms); const b = await p.evaluate(() => [window.__demo.time, performance.now()]); return (b[0] - a[0]) / ((b[1] - a[1]) / 1000); };
  await C.wait(1500);
  const base = await rate(2000);
  await C.tapAt(p, ...(await C.centre(p, C.jobSel('dig'))));
  const slow = (await rate(1500)) / base;
  await C.wait(1200);
  const after = (await rate(1500)) / base;
  check('J6', 'real time: about half speed just after a job tap, full again 2.7 s later', Math.abs(slow - 0.5) < 0.13 && Math.abs(after - 1) < 0.13, slow.toFixed(2) + ' of normal, then ' + after.toFixed(2));
});

// ------------------------------------------------------------------ speed, pause and buttons
const pressedSince = (p) => p.evaluate(() => window.__pressed.splice(0));
scenario('P1', 'dig-down', async () => {
  const p = await open('dig-down');
  const missing = [], lingering = [];
  let n = 0;
  const one = async (sel, what) => {
    const c = await C.centre(p, sel);
    if (!c) { missing.push(what + ' (not on screen)'); return; }
    const id = sel.startsWith('#') ? sel.slice(1) : /"(\w+)"/.exec(sel)[1];
    await pressedSince(p);
    await C.tapAt(p, ...c);
    const got = await pressedSince(p);
    n++;
    if (!got.includes(id)) missing.push(what);
    await C.step(p, 0.5); await C.wait(350);
    if (await p.evaluate((s) => document.querySelector(s)?.classList.contains('pressed'), sel)) lingering.push(what);
  };
  const s = await S(p);
  check('P1', 'set up: a fresh level at time zero', s.time === 0, 'time ' + s.time);
  await one('#again', 'Start again on a level at time zero');
  if ((await S(p)).card === 'start') await one('#cardA', 'Play on the start card');
  for (const k of C.JOB_KEYS) await one(C.jobSel(k), 'job ' + k + ((await S(p)).counts[k] ? '' : ' (none left)'));
  await one('#pause', 'Pause');
  await one('#slowSwitch', 'the slow-time switch');
  await one('#slowSwitch', 'the switch again');
  await one('#resume', 'Resume');
  await one('#pause', 'Pause a second time'); await one('#pause', 'the pause button while paused');
  await one('#zoom', 'zoom'); await one('#zoom', 'zoom again');
  await one('#fast', 'speed 1x'); await one('#fast', 'speed 2x'); await one('#fast', 'speed 4x');
  await one('#next', 'next arrow');
  await C.wait(600); await p.waitForFunction('window.__demo.view && window.__demo.level', {timeout: 60000});
  await C.step(p, 0);
  await one('#cardB', '"Show me" on the start card');
  await one('#cardA', '"Play" on the watching bar');
  await one('#prev', 'previous arrow');
  await C.wait(600); await p.waitForFunction('window.__demo.view && window.__demo.level', {timeout: 60000});
  await C.step(p, 0);
  if ((await S(p)).card === 'start') await one('#cardA', 'Play');
  await P.giveJob(p, 'dig', await P.onSnow(p));
  await one('#again', 'Start again with a job given (asks)');
  await one('#cardB', '"Keep playing"');
  await one('#next', 'next arrow with a job given');
  await one('#cardA', '"Leave"');
  const q = await open('dig-down');
  await P.solve(q, 'dig-down', {stop: 'G.passed'}); await P.when(q, 'G.passed', 150);
  const two = async (sel, what) => { const c = await C.centre(q, sel); if (!c) { missing.push(what + ' (not on screen)'); return; } await pressedSince(q); await C.tapAt(q, ...c); n++; if (!(await pressedSince(q)).includes(sel.slice(1))) missing.push(what); await C.step(q, 0.3); };
  await two('#finish', 'Finish'); await two('#endAgain', 'Play again on the end card');
  check('P1', n + ' button taps: each shows the pressed flash', !missing.length && n >= 30, n + ' taps; no flash: ' + missing.join('; '));
  check('P1', 'and the flash is brief', !lingering.length, 'still "pressed" 0.5 s later: ' + lingering.join('; '));
});

scenario('P1b', 'dig-down', async () => {
  const missing = [];
  let n = 0;
  const one = async (p, sel, what) => {
    const c = await C.centre(p, sel);
    if (!c) { missing.push(what + ' (not on screen)'); return; }
    const id = sel.startsWith('#') ? sel.slice(1) : /"(\w+)"/.exec(sel)[1];
    await C.step(p, 0.5); await C.wait(300); await pressedSince(p);
    await C.tapAt(p, ...c); await C.step(p, 0); n++;
    if (!(await pressedSince(p)).includes(id)) missing.push(what);
  };
  let p = await open('dig-down');
  await P.when(p, 'L.length >= 2');
  await P.tapLem(p, (await S(p)).lems[0].id);
  await one(p, C.jobSel('dig'), 'a job button with a lemming chosen');
  await P.when(p, 'G.stuck', 120, 'stuck', 0.5);
  await one(p, '#cardA', '"Start again" on the stuck card');
  if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  await P.when(p, 'G.stuck', 120, 'stuck again', 0.5);
  await one(p, '#cardB', '"Show me" on the stuck card');
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25);
  await one(p, '#cardB', '"Watch again"');
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25);
  await one(p, '#cardA', '"Play" after watching');
  p = await open('soft-landing');
  await P.when(p, 'G.over', 120, 'lost', 0.25); await C.step(p, 1);
  await one(p, '#endWatch', '"Show me" on the end card');
  p = await open('dig-down');
  await P.solve(p, 'dig-down', {stop: 'G.passed'}); await P.when(p, 'G.passed', 150);
  await P.press(p, '#finish');
  await one(p, '#endNext', '"Next level"');
  check('P1', 'the buttons on the stuck, watched and end cards flash too (' + n + ' taps)', !missing.length && n >= 7, 'no flash: ' + missing.join('; '));
});
scenario('P2e', 'dig-down', async () => {
  const four = async (p) => { for (let k = 0; k < 3 && (await S(p)).speed !== 4; k++) await P.press(p, '#fast'); };
  for (const [button, what] of [['#endAgain', 'Play again'], ['#endNext', 'Next level']]) {
    const p = await open('dig-down');
    await P.solve(p, 'dig-down', {stop: 'G.passed'}); await P.when(p, 'G.passed', 150);
    await four(p); await P.press(p, '#finish'); await P.press(p, button);
    await C.wait(600); await p.waitForFunction('window.__demo.view && window.__demo.level', {timeout: 60000}); await C.step(p, 0);
    const s = await S(p);
    check('P2', '"' + what + '" after a 4x game: the new game is at 1x', speedLooks(s, 1), speedSaw(s));
  }
  const p = await open('dig-down', {play: false});
  await four(p); await C.tapSel(p, '#cardB'); await C.step(p, 1); await four(p);
  await C.tapSel(p, '#cardA'); await C.step(p, 0);
  const s = await S(p);
  check('P2', '"Play" from the watching bar after setting 4x: your game is at 1x', !s.auto && speedLooks(s, 1), speedSaw(s) + ', auto ' + s.auto);
});
scenario('A5b', 'dig-down', async () => {
  // the demo slows itself round its own taps, so the same stretch of it is timed twice, without and with the button tapped
  const run = async (tap) => {
    const p = await open('dig-down', {qa: false, play: false});
    await C.tapAt(p, ...(await C.centre(p, '#cardB')));
    await C.wait(800);
    if (tap) for (let k = 0; k < 2; k++) await C.tapAt(p, ...(await C.centre(p, '#fast')));
    const a = await p.evaluate(() => [window.__demo.time, performance.now()]); await C.wait(5000); const z = await p.evaluate(() => [window.__demo.time, performance.now()]);
    const s = await S(p);
    await p.shut();
    return {rate: (z[0] - a[0]) / ((z[1] - a[1]) / 1000), auto: s.auto, shows: s.dom.fast.text};
  };
  const n = await run(false), f = await run(true);
  check('A5', 'tapping the speed button while watching leaves the demo at its own pace', f.auto && Math.abs(f.rate / n.rate - 1) < 0.15, 'game seconds per second ' + n.rate.toFixed(2) + ' untouched, ' + f.rate.toFixed(2) + ' with two taps, button ' + f.shows + ', auto ' + f.auto);
});

const speedLooks = (s, v) => s.speed === v && s.dom.fast.text === v + '×' && s.dom.fast.lit === v > 1;
const speedSaw = (s) => 'G.speed ' + s.speed + ', button "' + s.dom.fast.text + '", lit ' + s.dom.fast.lit;
scenario('P2', 'dig-down', async () => {
  const p = await open('dig-down');
  let s = await S(p);
  check('P2', 'a game starts at 1x, shown in words, not lit', speedLooks(s, 1), speedSaw(s));
  await C.step(p, 1);
  for (const v of [2, 4, 1]) {
    await P.press(p, '#fast'); s = await S(p);
    const d = await moved(p, 1);
    check('P2', 'next tap: ' + v + 'x shown, lit above 1x, the game runs that fast', speedLooks(s, v) && about(d, v, 0.15 * v), speedSaw(s) + ', 1 s moved ' + d.toFixed(2));
  }
  const four = async () => { for (let k = 0; k < 3 && (await S(p)).speed !== 4; k++) await P.press(p, '#fast'); };
  await four(); await P.press(p, '#again'); if ((await S(p)).card === 'leave') await P.press(p, '#cardA');
  s = await S(p);
  check('P2', 'Start again: the new game is at 1x', speedLooks(s, 1), speedSaw(s));
  if (s.card === 'start') await C.tapSel(p, '#cardA');
  await four(); await P.press(p, '#next'); await C.wait(600); await p.waitForFunction('window.__demo.view && window.__demo.level', {timeout: 60000}); await C.step(p, 0);
  s = await S(p);
  check('P2', 'another level: starts at 1x', speedLooks(s, 1), speedSaw(s));
});
for (const [tag, level, limit] of [['P2b', 'dig-down', 400], ['P2c', 'level1', 400]]) scenario(tag, level, async () => {
  const run = async (v) => {
    const p = await open(level);
    for (let k = 0; k < 3 && (await S(p)).speed !== v; k++) await P.press(p, '#fast');
    await P.solve(p, level, {inc: 0.05 / v});
    await C.until(p, 'G.over', limit, 0.25 / v);
    const s = await S(p);
    await p.shut();
    return {over: s.over, home: s.home, lost: s.lost, time: s.time, reason: s.endReason, speed: s.speed};
  };
  const a = await run(1), b = await run(4);
  check('P2', level + ' played to the end at 4x gives the same result as at 1x', a.over && b.over && b.speed === 4 && a.home === b.home && a.lost === b.lost && Math.abs(a.time - b.time) < 3, '1x ' + JSON.stringify(a) + ' | 4x ' + JSON.stringify(b));
});
scenario('P2d', 'stand-guard', async () => {
  const run = async (v) => {
    const p = await open('stand-guard');
    for (let k = 0; k < 3 && (await S(p)).speed !== v; k++) await P.press(p, '#fast');
    await C.until(p, 'G.over', 300, 0.1 / v);
    const s = await S(p); await p.shut();
    return {over: s.over, home: s.home, lost: s.lost, time: +s.time.toFixed(1)};
  };
  const a = await run(1), b = await run(4);
  check('P2', 'left alone, the level ends the same at 4x as at 1x', a.over && b.over && a.lost === b.lost && a.home === b.home && Math.abs(a.time - b.time) < 0.5, '1x ' + JSON.stringify(a) + ' | 4x ' + JSON.stringify(b));
});

const WAITLINE = 'Waiting? Tap 1× at the top to speed up.';
const fastLook = (p) => p.evaluate(() => { const e = document.getElementById('fast'); return {cls: e.className, anims: e.getAnimations({subtree: true}).length, style: getComputedStyle(e).animationName}; });
scenario('P3', 'dig-down', async () => {
  const p = await open('dig-down', {qa: false, play: false});
  if ((await S(p)).card === 'start') await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  const plain = await fastLook(p);
  await C.wait(6000);
  let s = await S(p);
  check('P3', 'not before 8 s without a touch', s.say !== WAITLINE, line(s) + ' at 6 s');
  await C.wait(3500);
  s = await S(p);
  const look = await fastLook(p);
  check('P3', 'after 8 s untouched, lemmings out, 1x: the line says it', s.say === WAITLINE && s.dom.lineShown, line(s) + ' at 9.5 s, ' + s.lems.length + ' out');
  check('P3', 'and the speed button pulses', look.anims > 0 || look.cls !== plain.cls || look.style !== plain.style, JSON.stringify(plain) + ' -> ' + JSON.stringify(look));
  await C.tapAt(p, ...(await C.centre(p, C.jobSel('dig'))));
  await C.wait(10000);
  s = await S(p);
  check('P3', 'only once in a visit', s.say !== WAITLINE, line(s) + ' after another 10 s');
});
scenario('P3b', 'dig-down', async () => {
  const p = await open('dig-down', {qa: false, play: false});
  if ((await S(p)).card === 'start') await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  await C.tapAt(p, ...(await C.centre(p, '#fast')));
  await C.wait(10000);
  const s = await S(p);
  check('P3', 'not said above 1x', s.speed === 2 && s.say !== WAITLINE, 'speed ' + s.speed + ', ' + line(s));
});

scenario('P3c', 'dig-down', async () => {
  const p = await open('dig-down', {qa: false, play: false});
  if ((await S(p)).card === 'start') await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  await C.wait(5000);
  const at = await C.emptyPoint(p); await C.tapAt(p, ...at);
  await C.wait(5000);
  let s = await S(p);
  check('P3', 'a touch starts the 8 s again (nothing 10 s after Play, 5 s after a tap)', s.say !== WAITLINE, line(s));
  await C.wait(4500);
  s = await S(p);
  check('P3', 'and it is said once 8 s have passed since that touch', s.say === WAITLINE && s.dom.lineShown, line(s) + ' 9.5 s after the tap');
  await C.tapAt(p, ...(await C.centre(p, '#next')));                    // no ?qa=1 here, so no stepped taps
  if ((await S(p)).card === 'leave') await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  await C.wait(800); await p.waitForFunction('window.__demo.view && window.__demo.level', {timeout: 60000});
  if ((await S(p)).card === 'start') await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  await C.wait(10000);
  s = await S(p);
  check('P3', 'not said a second time on the next level of the same visit', s.say !== WAITLINE, s.name + ': ' + line(s));
});

scenario('P4', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 3');
  let s = await S(p);
  check('P4', 'no pause bar while the game runs', !s.dom.bar, 'bar ' + JSON.stringify(s.dom.bar));
  const snow = await P.onSnow(p);
  await P.press(p, '#pause'); s = await S(p);
  const top = await p.evaluate(() => Math.max(...['pause', 'prev', 'fast'].map((i) => document.getElementById(i).getBoundingClientRect().bottom)));
  check('P4', 'Pause stops the game and shows the bar: "Paused", Resume, the switch', s.paused && !!s.dom.bar && s.dom.barText.includes('Paused') && !!s.dom.resume && !!s.dom.slowSwitch && /Slow time when I pick a job: ?On/.test(s.dom.switchText), 'paused ' + s.paused + ', bar "' + s.dom.barText + '", switch "' + s.dom.switchText + '"');
  if (!s.dom.bar) return;
  check('P4', 'the bar is just under the top bar, inside the screen, clear of the job bar', s.dom.bar.y >= top - 2 && s.dom.bar.y - top < 80 && s.dom.bar.b < s.dom.trayRect.y - 100 && s.dom.bar.x >= -1 && s.dom.bar.r <= s.inner[0] + 1, 'bar ' + Math.round(s.dom.bar.y) + '-' + Math.round(s.dom.bar.b) + ', top bar ends ' + Math.round(top) + ', tray ' + Math.round(s.dom.trayRect.y));
  const t = s.time; await C.step(p, 3); s = await S(p);
  check('P4', 'nothing moves while paused', s.time === t, t + ' -> ' + s.time);
  const under = await C.hit(p, s.inner[0] / 2, s.dom.bar.b + 20);
  await P.pressJob(p, 'dig');
  const r = await P.tapLem(p, snow);
  check('P4', 'it does not block the level, and jobs can be taken and given while paused', under.what === 'level' && hasKind(r, 'give') && r.after.paused && !!r.after.dom.bar, 'under the bar: ' + under.what + ', ' + r.kind);
  await P.press(p, '#resume'); s = await S(p);
  const d = await moved(p, 1);
  check('P4', 'Resume goes on and the bar goes', !s.paused && !s.dom.bar && d > 0.4, 'paused ' + s.paused + ', bar ' + !!s.dom.bar + ', moved ' + d.toFixed(2));
  await P.press(p, '#pause'); await P.press(p, '#slowSwitch'); s = await S(p);
  check('P4', 'the switch turns to Off', s.slowOn === false && /: ?Off/.test(s.dom.switchText), 'slowOn ' + s.slowOn + ', "' + s.dom.switchText + '"');
  await P.press(p, '#slowSwitch'); s = await S(p);
  check('P4', 'and back to On', s.slowOn === true && /: ?On/.test(s.dom.switchText), 'slowOn ' + s.slowOn + ', "' + s.dom.switchText + '"');
  await P.press(p, '#slowSwitch'); await P.press(p, '#resume');
  await P.press(p, '#next'); if ((await S(p)).card === 'leave') await P.press(p, '#cardA');
  await C.wait(600); await p.waitForFunction('window.__demo.view && window.__demo.level', {timeout: 60000}); await C.step(p, 0);
  s = await S(p);
  check('P4', 'the setting is kept on another level', s.name !== 'Dig Down' && s.slowOn === false, s.name + ', slowOn ' + s.slowOn);
  await C.load(p, p.url0); s = await S(p);
  check('P4', 'and remembered after the page is opened again', s.slowOn === false, 'slowOn ' + s.slowOn + ' after a reload');
});

scenario('P5', 'dig-down', async () => {
  const small = [];
  let n = 0;
  for (const size of Object.keys(C.SIZES)) for (const name of C.LEVELS) {
    const p = await C.openPage(env, size, {level: name, dpr: 1, play: false}); pages.push(p);
    for (const id of ['prev', 'next']) {
      const r = await p.evaluate((i) => { const b = document.getElementById(i).getBoundingClientRect(); const hit = [[2, b.height / 2], [b.width - 2, b.height / 2], [b.width / 2, 2], [b.width / 2, b.height - 2], [b.width / 2, b.height / 2]].every(([dx, dy]) => document.elementFromPoint(b.left + dx, b.top + dy)?.closest('button')?.id === i); return [b.width, b.height, b.left >= 0 && b.right <= innerWidth, hit]; }, id);
      n++;
      if (r[0] < 43.9 || r[1] < 43.9 || !r[2] || !r[3]) small.push(size + ' ' + name + ' #' + id + ' ' + r[0].toFixed(0) + 'x' + r[1].toFixed(0) + (r[3] ? '' : ' (partly covered)'));
    }
    await p.shut();
  }
  check('P5', 'both level arrows are at least 44 x 44 on every level at three sizes (' + n + ' looked at)', !small.length, small.slice(0, 6).join('; '));
});

// ------------------------------------------------------------------ R1: ice is refused, not spent
const ICE = 'Ice and stone cannot be dug.';
scenario('R1', 'dig-down', async () => {
  const p = await open('dig-down');
  const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.y > 290 && b.y < 310 && b.x > 140 && b.x < 165)?.id', 60, 'a walker on the ice of the first gallery', 0.05);
  await P.pressJob(p, 'dig');
  const n = (await S(p)).counts.dig;
  let r = await P.tapLem(p, id);
  let b = await P.lem(p, id);
  check('R1', 'Dig given on ice: refused, the count unchanged', hasKind(r, 'refuse') && r.after.counts.dig === n && b.state === 'walk' && !b.aim, r.kind + ', dig ' + n + ' -> ' + r.after.counts.dig + ', ' + b.state + ' at ' + Math.round(b.x) + ',' + Math.round(b.y));
  check('R1', 'the line says "' + ICE + '"', r.after.say === ICE && r.after.dom.lineShown, line(r.after));
  await C.step(p, 1);
  await P.emptyHand(p);
  await P.tapLem(p, id);
  r = await P.pressJob(p, 'dig');
  b = await P.lem(p, id);
  check('R1', 'the same by lemming first: refused, not spent, stays chosen', hasKind(r, 'refuse') && r.after.counts.dig === n && r.after.chosen?.id === id && r.after.say === ICE, r.kind + ', dig ' + r.after.counts.dig + ', chosen ' + r.after.chosen?.id + ', ' + line(r.after));
});
scenario('R1b', 'turn-back', async () => {
  const p = await open('turn-back');
  const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.y > 355 && b.y < 370 && b.x >= 306 && b.x <= 312)?.id', 60, 'a walker over hard ground at x 308', 0.05);
  await P.pressJob(p, 'slant');
  const n = (await S(p)).counts.slant;
  const r = await P.tapLem(p, id);
  const b = await P.lem(p, id);
  check('R1', 'Slant given on ice or stone: refused, the count unchanged, the line', hasKind(r, 'refuse') && r.after.counts.slant === n && b.state === 'walk' && r.after.say === ICE, r.kind + ', slant ' + n + ' -> ' + r.after.counts.slant + ', ' + b.state + ' at ' + Math.round(b.x) + ',' + Math.round(b.y) + ', ' + line(r.after));
});

// ------------------------------------------------------------------ lemmings
scenario('L1', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 4');
  const snow = await P.onSnow(p);
  await P.pressJob(p, 'dig');
  const s = await S(p), b = s.lems.find((x) => x.id === snow);
  const r = await P.tapLem(p, b.id);
  check('L1', 'with a job in hand a tap gives it to the lemming', r.after.counts.dig === s.counts.dig - 1 && hasKind(r, 'give') && r.answers[0].id === b.id, r.kind + ' ' + JSON.stringify(r.answers) + ', dig ' + r.after.counts.dig);
  const ring = await ringOn(p, b.id);
  check('L1', 'the lemming that got it flashes a ring', ring.near.length > 0, 'no stroked ring at lemming ' + b.id);
  await C.step(p, 2.5);
  const later = await ringOn(p, b.id);
  check('L1', 'the flash is only for a moment', later.near.length === 0, later.near.length + ' ring(s) still on it 2.5 s later, colour ' + later.near[0]?.color);
});
scenario('L1b', 'stand-guard', async () => {
  const p = await open('stand-guard');
  const g = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.y > 420 && b.dir > 0 && b.x > 340)?.id', 60, 'the first lemming by the water');
  await P.giveJob(p, 'guard', g);
  const w = await P.when(p, 'L.find((b) => b.id !== ' + g + ' && b.state === "walk" && Math.abs(b.y - G.lems[' + g + '].y) < 4 && Math.abs(b.x - G.lems[' + g + '].x) < 11)?.id', 60, 'a walker up against the guard', 0.05);
  let s = await S(p);
  if (s.job !== 'guard') { await P.pressJob(p, 'guard'); s = await S(p); }
  const gap = Math.abs(C.bodyXY(s, s.lems.find((b) => b.id === w))[0] - C.bodyXY(s, s.lems.find((b) => b.id === g))[0]);
  const r = await P.tapLem(p, g);
  check('L1', 'two together (' + gap.toFixed(0) + ' px): tapping the one that cannot take it gives the job to the other', (await P.lem(p, w)).state === 'guard' && hasKind(r, 'give'), r.kind + ' ' + JSON.stringify(r.answers) + ', walker ' + (await P.lem(p, w)).state + ', line ' + line(r.after));
  // a guard, with a job in hand that it cannot take and nobody else near
  await P.releaseGuard(p, w);
  await P.when(p, 'L.every((b) => b.id === ' + g + ' || Math.hypot(b.x - G.lems[' + g + '].x, b.y - G.lems[' + g + '].y) > 22)', 90, 'the guard to stand alone');
  await P.pressJob(p, 'tunnel');
  s = await S(p);
  const r2 = await P.tapLem(p, g);
  check('L2', 'a lone guard tapped with Tunnel in hand: nothing given, the job stays', counts(r2.after) === counts(s) && r2.after.job === 'tunnel', counts(r2.after) + ', job ' + r2.after.job);
  const red = (await ringOn(p, g)).near.filter((x) => isRed(x.full));
  check('G1', 'and only G1 shows: chosen, its own line, kind guardChosen, no red "no"', r2.after.chosen?.id === g && r2.after.say === GUARDLINE && hasKind(r2, 'guardChosen') && !red.length, 'chosen ' + r2.after.chosen?.id + ', ' + r2.kind + ', line ' + line(r2.after) + ', red rings ' + red.length);
  const r3 = await P.tapLem(p, g);
  check('G2', 'a second tap releases it, with a job in hand', (await P.lem(p, g)).state !== 'guard' && hasKind(r3, 'release') && r3.after.say === 'Walking on.', r3.kind + ', ' + (await P.lem(p, g)).state + ', line ' + line(r3.after));
});
scenario('L2', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.pressJob(p, 'glide');
  const id = await P.when(p, walker);
  await P.tapLem(p, id);
  await P.when(p, 'L.every((b) => b.id === ' + id + ' || Math.abs(b.x - G.lems[' + id + '].x) > 26)', 20, 'the glider to stand clear of the others');
  await C.step(p, 1.6);
  const s = await S(p), h0 = await C.pictureHash(p);
  const r = await P.tapLem(p, id);
  check('L2', 'nobody can take it: nothing given, the job stays in hand', counts(r.after) === counts(s) && r.after.job === 'glide', counts(r.after) + ', job ' + r.after.job);
  check('L2', "the line gives the rules' reason", r.after.say === C.REFUSAL.glider && r.after.refusal?.text === C.REFUSAL.glider, line(r.after) + ', refusal ' + JSON.stringify(r.after.refusal));
  check('L2', 'kind refuse, with that lemming', hasKind(r, 'refuse') && r.answers[0].id === id, r.kind + ' ' + JSON.stringify(r.answers));
  const red = (await C.rings(p)).filter((x) => /^#(e|f|d|c)[0-9a-f]?[0-5]/i.test(x.color) || /rgba?\(2\d\d, ?\d\d?,/.test(x.color));
  let moved = (await C.pictureHash(p)) !== h0;
  check('L2', 'that lemming shows a "no" (red ring or shake: the picture changes)', moved, red.length ? '' : 'the picture is the same as before the tap');
});
scenario('L3', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 4');
  let s = await S(p);
  const [a, b] = [s.lems[0].id, s.lems[3].id];
  let r = await P.tapLem(p, a);
  check('L3', 'a tap with no job chooses the lemming', r.after.chosen?.id === a && hasKind(r, 'choose') && r.answers[0].id === a, r.kind + ', chosen ' + JSON.stringify(r.after.chosen));
  check('L3', 'the line says "Chosen. Pick a job for it."', r.after.say === CHOSEN && r.after.dom.lineShown, line(r.after));
  let ring = await ringOn(p, a);
  const gold = [...new Set(ring.near.map((x) => x.color))];
  check('L3', 'a ring is on it', ring.near.length > 0, 'no stroked ring at the chosen lemming');
  check('L3', 'and on nobody else', !strays(ring, gold, [a]).length, strays(ring, gold, [a]).length + ' other ring(s)');
  await C.step(p, 1.5); ring = await ringOn(p, a);
  check('L3', 'the ring follows it', ring.near.length > 0, 'ring not at the lemming 1.5 s later');
  r = await P.tapLem(p, b);
  ring = await ringOn(p, b);
  check('L3', 'choosing another moves the choice and the ring', r.after.chosen?.id === b && ring.near.length > 0 && !strays(ring, gold, [b]).length, 'chosen ' + r.after.chosen?.id + ', rings elsewhere ' + strays(ring, gold, [b]).length);
  await C.step(p, 5.4);
  const c1 = (await S(p)).chosen;
  await C.step(p, 1.1);
  s = await S(p); ring = await ringOn(p, b);
  check('L3', 'the choice lasts 6 seconds: there at 5.4, gone at 6.5', c1?.id === b && !s.chosen && !ring.near.length && s.say !== CHOSEN, 'at 5.4 s ' + JSON.stringify(c1) + ', at 6.5 s ' + JSON.stringify(s.chosen) + ', rings ' + ring.near.length + ', line ' + line(s));
  await P.tapLem(p, a); await P.press(p, '#pause'); await C.step(p, 9);
  s = await S(p);
  check('L3', '?qa=1: paused seconds do not count', s.chosen?.id === a, 'chosen ' + JSON.stringify(s.chosen));
});
scenario('L3b', 'soft-landing', async () => {
  const p = await open('soft-landing');
  const id = await P.when(p, 'L.find((b) => b.state === "fall")?.id', 60, 'a lemming falling');
  await P.tapLem(p, id);
  const c = (await S(p)).chosen;
  await C.until(p, '!G.lems.some((b) => b.id === ' + id + ' && b.alive && b.state !== "dead")', 20, 0.1);
  const s = await S(p);
  check('L3', 'the choice goes when the lemming dies', c?.id === id && !s.chosen && s.lost >= 1, 'chosen before ' + c?.id + ', after ' + JSON.stringify(s.chosen) + ', lost ' + s.lost);
});
scenario('L4', 'soft-landing', async () => {
  const p = await open('soft-landing');
  const id = await P.when(p, walker);
  await P.tapLem(p, id);
  let r = await P.pressJob(p, 'glide');
  check('L4', 'chosen then a job button: that lemming gets it at once', (await P.lem(p, id)).glide && r.after.counts.glide === 9 && hasKind(r, 'give'), r.kind + ', glide count ' + r.after.counts.glide);
  check('L4', 'the job is not left in hand', r.after.job === null && !lit(r.after).length && !r.after.chosen, 'job ' + r.after.job + ', lit ' + lit(r.after) + ', chosen ' + JSON.stringify(r.after.chosen));
  await C.step(p, 1.6);
  await P.tapLem(p, id);
  r = await P.pressJob(p, 'glide');
  check('L4', 'a job it cannot take: the line says why and it stays chosen', r.after.say === C.REFUSAL.glider && r.after.chosen?.id === id && r.after.counts.glide === 9 && hasKind(r, 'refuse'), r.kind + ', line ' + line(r.after) + ', chosen ' + r.after.chosen?.id);
  r = await P.tapLem(p, id);
  check('L4', 'tapping the chosen lemming again lets go', !r.after.chosen && hasKind(r, 'letGo'), r.kind + ', chosen ' + JSON.stringify(r.after.chosen));
});
scenario('L5', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.solve(p, 'dig-down', {stop: 'G.lems.some((b) => b.alive && b.state === "exit")'});
  const id = await P.when(p, 'L.find((b) => b.state === "exit")?.id', 90, 'a lemming going in at the door', 0.05);
  await P.emptyHand(p);
  let s;
  let r = await P.tapLem(p, id);
  check('L5', 'a tap on one going home says so and chooses nothing', !r.after.chosen && r.after.say === C.REFUSAL.leaving, 'chosen ' + JSON.stringify(r.after.chosen) + ', line ' + line(r.after) + ', ' + r.kind);
  await P.pressJob(p, 'dig');
  s = await S(p);
  if ((await P.lem(p, id))?.state === 'exit' && s.lems.every((b) => b.id === id || Math.abs(b.x - s.lems.find((x) => x.id === id).x) > 40)) {
    r = await P.tapLem(p, id);
    check('L5', 'nor can it be given a job', counts(r.after) === counts(s) && r.after.say === C.REFUSAL.leaving, counts(r.after) + ', line ' + line(r.after));
  }
});
scenario('L6', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 3');
  await P.pressJob(p, 'glide');
  let r = await P.tapEmpty(p);
  const at = await C.emptyPoint(p);
  check('L6', 'empty ground: kind empty, job stays in hand, nothing spent', hasKind(r, 'empty') && r.after.job === 'glide' && counts(r.after) === counts(r.before), r.kind + ', job ' + r.after.job);
  const rp = r.after.dom.ripple;
  check('L6', 'a small ripple where the finger was', rp && Math.hypot(rp.x + rp.w / 2 - at[0], rp.y + rp.h / 2 - at[1]) < 14 && rp.w < 90, 'ripple ' + JSON.stringify(rp) + ', tap at ' + at.map(Math.round));
  await C.step(p, 2);
  check('L6', 'the ripple goes', !(await S(p)).dom.ripple, 'still shown 2 s later');
  await P.emptyHand(p);
  const s = await S(p);
  await P.tapLem(p, s.lems[0].id);
  r = await P.tapEmpty(p);
  check('L6', 'empty ground lets go of a chosen lemming', !r.after.chosen && hasKind(r, 'empty'), r.kind + ', chosen ' + JSON.stringify(r.after.chosen));
});
scenario('L7', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 3');
  await P.pressJob(p, 'glide');
  const s = await S(p), at = await C.bring(p, s.lems[0].id);
  let r = await P.act(p, () => C.drag(p, at, [at[0] + 12, at[1] + 2]));
  check('L7', 'a 12 px drag from a lemming is not a tap', r.answers?.length === 0 && counts(r.after) === counts(r.before), r.kind + ', glide ' + r.after.counts.glide);
  r = await P.act(p, async () => { const a = await C.bring(p, s.lems[0].id); await C.drag(p, a, [a[0], a[1] - 90]); });
  check('L7', 'a long drag is not a tap', r.answers?.length === 0 && counts(r.after) === counts(r.before), r.kind);
  r = await P.act(p, async () => { const a = await C.bring(p, s.lems[0].id); await C.pinch(p, a[0] < 60 ? 60 : Math.min(a[0], s.inner[0] - 60), a[1], 22, 50); });
  check('L7', 'a pinch is not a tap', r.answers?.length === 0 && counts(r.after) === counts(r.before), r.kind);
  r = await P.act(p, async () => { const a = await C.bring(p, s.lems[0].id); await C.pinch(p, Math.max(40, Math.min(a[0], s.inner[0] - 40)), a[1], 14, 14); });
  check('L7', 'two fingers down and up without moving is not a tap', r.answers?.length === 0 && counts(r.after) === counts(r.before), r.kind);
  r = await P.act(p, async () => { const a = await C.bring(p, s.lems[0].id); await C.drag(p, a, [a[0] + 3, a[1] + 3], 2); });
  check('L7', 'a finger that wobbles 4 px still taps', hasKind(r, 'give') && r.after.counts.glide === r.before.counts.glide - 1, r.kind + ', line ' + line(r.after));
});
scenario('L8', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 3');
  await P.press(p, '#pause');
  const t = (await S(p)).time;
  let r = await P.pressJob(p, 'glide');
  check('L8', 'paused: a job can be taken in hand', r.after.job === 'glide' && r.after.paused, 'job ' + r.after.job);
  const s = await S(p);
  r = await P.tapLem(p, s.lems[0].id);
  check('L8', 'paused: it can be given', hasKind(r, 'give') && r.after.counts.glide === 9 && r.after.paused && r.after.time === t, r.kind + ', time ' + t + ' -> ' + r.after.time);
  await P.emptyHand(p);
  r = await P.tapLem(p, s.lems[1].id);
  check('L8', 'paused: a lemming can be chosen', r.after.chosen?.id === s.lems[1].id && r.after.paused, 'chosen ' + JSON.stringify(r.after.chosen) + ', ' + r.kind);
});

// ------------------------------------------------------------------ guards
async function placeGuard(p) {
  const g = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.y > 420 && b.dir > 0 && b.x > 340)?.id', 60, 'the first lemming by the water');
  await P.giveJob(p, 'guard', g);
  await P.emptyHand(p);
  return g;
}
const alone = (p, g) => P.when(p, 'L.every((b) => b.id === ' + g + ' || Math.hypot(b.x - G.lems[' + g + '].x, b.y - G.lems[' + g + '].y) > 22)', 90, 'the guard to stand alone');
scenario('G1', 'stand-guard', async () => {
  const p = await open('stand-guard');
  const g = await placeGuard(p);
  await C.step(p, 5); await alone(p, g);
  let r = await P.tapLem(p, g);
  check('G1', 'a tap on a guard chooses it, with a ring', r.after.chosen?.id === g && hasKind(r, 'guardChosen') && (await ringOn(p, g)).near.length > 0, r.kind + ', chosen ' + JSON.stringify(r.after.chosen));
  check('G1', 'the line says "' + GUARDLINE + '"', r.after.say === GUARDLINE && r.after.dom.lineShown, line(r.after));
  const sent = (await P.lem(p, g)).sent;
  r = await P.tapLem(p, g);
  const b = await P.lem(p, g);
  check('G2', 'a tap on the chosen guard releases it', b.state === 'walk' && hasKind(r, 'release') && !r.after.chosen, r.kind + ', state ' + b.state + ', chosen ' + JSON.stringify(r.after.chosen));
  check('G2', 'the line says "Walking on."', r.after.say === 'Walking on.', line(r.after));
  check('G2', 'it walks after the band it was holding', sent !== null && b.dir === sent, 'dir ' + b.dir + ', the band went ' + sent);
});
scenario('G1b', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 1 && L[0].x > 60');
  const g = (await S(p)).lems[0].id;
  await P.giveJob(p, 'guard', g);
  await P.emptyHand(p);
  let s;
  await alone(p, g);
  await P.pressJob(p, 'glide');
  const r = await P.tapLem(p, g);
  const b = await P.lem(p, g);
  check('G1', 'Glide in hand: a guard with no glider gets one and stays a guard', b.glide && b.state === 'guard' && hasKind(r, 'give'), r.kind + ', glide ' + b.glide + ', state ' + b.state);
  // with a guard chosen, a job it cannot take
  await P.emptyHand(p);
  await P.tapLem(p, g);
  const r2 = await P.pressJob(p, 'dig');
  check('L4', 'guard chosen, then Dig: the reason is given and it stays chosen', r2.after.say === C.REFUSAL.guard && r2.after.chosen?.id === g && r2.after.job === null, 'line ' + line(r2.after) + ', chosen ' + r2.after.chosen?.id + ', job ' + r2.after.job + ', ' + r2.kind);
  await C.step(p, 7);          // the choice above lapses
  await P.tapLem(p, g);
  await C.step(p, 7);
  const r3 = await P.tapLem(p, g);
  check('G1', 'after the choice has lapsed, one tap chooses the guard again (does not release it)', (await P.lem(p, g)).state === 'guard' && r3.kind === 'guardChosen', r3.kind + ', ' + (await P.lem(p, g)).state);
});
scenario('G3', 'level1', async () => {
  const p = await open('level1');
  await P.glideAll(p); await P.digLeft(p);
  const g = await P.lowerGallery(p, 300, -1);
  await P.giveJob(p, 'guard', g);
  const id = await P.lowerGallery(p, 320, -1);
  await P.giveJob(p, 'slant', id);
  const y0 = (await P.lem(p, g)).y;
  const fell = await C.until(p, 'G.lems[' + g + '].state !== "guard" ? G.lems[' + g + '].state : null', 25, 0.05);
  await C.step(p, 1);
  const y1 = (await P.lem(p, g))?.y;
  check('G3', 'a guard whose ground is dug away falls', fell === 'fall' || (fell !== null && y1 > y0 + 4), 'state ' + fell + ', y ' + Math.round(y0) + ' -> ' + Math.round(y1));
  const walked = await C.until(p, 'G.lems[' + g + '].state === "walk" ? 1 : null', 20, 0.1);
  await C.step(p, 1);
  check('G3', 'and walks on, with nothing left chosen on it and no error', walked === 1 && !p.log.length, 'walking ' + walked + ', ' + p.log.join(' | '));
});
scenario('G4', 'stand-guard', async () => {
  const p = await open('stand-guard');
  await P.solve(p, 'stand-guard', {releases: false, stop: 'G.guardsOnly'});
  await P.when(p, 'G.guardsOnly', 120, 'only the guard left', 0.25);
  await C.step(p, 0.3);
  let s = await S(p);
  check('G4', 'the line says "' + ONLYGUARD + '"', s.say === ONLYGUARD && s.dom.lineShown, line(s));
  const g = s.lems.find((b) => b.state === 'guard').id, looks = [];
  for (let k = 0; k < 10; k++) { await C.step(p, 0.17); looks.push((await ringOn(p, g)).near.map((x) => [x.r.toFixed(1), x.alpha.toFixed(2), x.lw.toFixed(2), x.full].join('/')).join(' ')); }
  check('G4', "the guard's ring pulses", looks.some((x) => x) && new Set(looks).size > 2, new Set(looks).size + ' different looks: ' + [...new Set(looks)].slice(0, 3).join(' ; '));
  await P.releaseGuard(p, g);
  await P.runOut(p);
  s = await S(p);
  check('G2', 'tapped twice it goes home: all ten', s.over && s.home === 10, P.describe(s));
});

// a walker on top of a chosen guard: the second tap releases it (G2), with or without a job in hand
scenario('G2b', 'stand-guard', async () => {
  for (const held of [null, 'tunnel']) {
    const p = await open('stand-guard');
    const g = await placeGuard(p);
    await C.step(p, 6);
    const near = (d) => 'L.find((b) => b.id !== ' + g + ' && b.state === "walk" && Math.abs(b.y - G.lems[' + g + '].y) < 4 && Math.abs(b.x - G.lems[' + g + '].x) < ' + d + ' && (G.lems[' + g + '].x - b.x) * b.dir > 0)?.id';
    await P.when(p, '(L.every((b) => b.id === ' + g + ' || Math.abs(b.x - G.lems[' + g + '].x) > 24) && ' + near(40) + ') ?? null', 90, 'a walker on its way to the lone guard', 0.05);
    if (held) await P.pressJob(p, held);
    await P.tapLem(p, g);
    const c = (await S(p)).chosen?.id;
    const w = await C.until(p, near(9.5), 5, 0.05);
    if (c !== g || w === null) { check('G2', 'set up a walker on a chosen guard', false, 'chosen ' + c + ', walker ' + w); continue; }
    const s = await S(p), at = C.bodyXY(s, s.lems.find((b) => b.id === w));
    const r = await P.act(p, () => C.tapAt(p, ...at));
    check('G2', 'walker on top of the chosen guard' + (held ? ', Tunnel in hand' : '') + ': a tap on the walker releases the guard', (await P.lem(p, g)).state !== 'guard' && hasKind(r, 'release') && counts(r.after) === counts(r.before) && r.after.job === held, r.kind + ', guard ' + (await P.lem(p, g)).state + ', job ' + r.after.job);
  }
});
// a lemming chosen while a job is in hand (only a guard can be): the job buttons act on it (L4), the hand is left alone
scenario('L4b', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 1 && L[0].x > 60');
  const g = (await S(p)).lems[0].id;
  await P.giveJob(p, 'guard', g);
  await P.emptyHand(p);
  let s;
  await alone(p, g);
  await P.pressJob(p, 'dig');
  await P.tapLem(p, g);
  s = await S(p);
  if (s.chosen?.id !== g || s.job !== 'dig') { check('L4', 'set up a chosen guard with Dig in hand', false, 'chosen ' + s.chosen?.id + ', job ' + s.job); return; }
  for (const k of ['dig', 'tunnel']) {
    const r = await P.pressJob(p, k);
    check('L4', 'guard chosen, Dig in hand, tap ' + k + ': the reason, still chosen, Dig still in hand', r.after.say === C.REFUSAL.guard && r.after.chosen?.id === g && r.after.job === 'dig' && sameList(lit(r.after), ['dig']) && hasKind(r, 'refuse'), r.kind + ', line ' + line(r.after) + ', chosen ' + r.after.chosen?.id + ', job ' + r.after.job + ', lit ' + lit(r.after));
    if (r.after.chosen?.id !== g) return;
  }
  const r = await P.pressJob(p, 'glide');
  check('L4', 'guard chosen, Dig in hand, tap Glide: the guard gets it, Dig stays in hand', (await P.lem(p, g)).glide && r.after.job === 'dig' && sameList(lit(r.after), ['dig']) && hasKind(r, 'give'), r.kind + ', job ' + r.after.job + ', glide ' + (await P.lem(p, g)).glide);
});

// ------------------------------------------------------------------ stuck, passed, over
const stuckCard = (s) => s.dom.card && s.dom.card.kind === 'stuck';
function cardChecks(s, guard) {
  const c = s.dom.card;
  check('S1', 'the stuck card says "No way on from here."' + (guard ? ' (guard standing)' : ''), stuckCard(s) && c.text.includes('No way on from here.'), c ? c.kind + ': ' + c.text : 'no card; G.stuck ' + s.stuck);
  if (!c) return;
  check('S1', 'it has "Start again" and "Show me"', c.a === 'Start again' && c.b === 'Show me', '"' + c.a + '" / "' + c.b + '"');
  check('S1', guard ? 'with a guard it adds "Or tap a guard twice to send it walking."' : 'with no guard it says nothing about guards', guard === c.text.includes('Or tap a guard twice to send it walking.'), c.text);
  check('S1', 'it sits just above the job bar', s.dom.trayRect && c.rect.b <= s.dom.trayRect.y + 2 && s.dom.trayRect.y - c.rect.b < 90 && c.rect.y > s.inner[1] * 0.45, 'card ' + Math.round(c.rect.y) + '-' + Math.round(c.rect.b) + ', tray top ' + Math.round(s.dom.trayRect?.y));
}
scenario('S1', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'G.stuck', 120, 'an idle Dig Down to be stuck', 0.5);
  let s = await S(p);
  cardChecks(s, false);
  const lemy = await C.hit(p, s.inner[0] / 2, s.inner[1] * 0.4);
  const r = await P.tapLem(p, s.lems[0].id);
  check('S1', 'the card does not block taps on the level', lemy.what === 'level' && r.after.chosen?.id === s.lems[0].id, 'middle of the screen is ' + lemy.what + ', tap gave ' + r.kind);
  await P.giveJob(p, 'dig', await P.onSnow(p));
  await C.step(p, 0.2);
  s = await S(p);
  check('S1', 'the card goes as soon as the game is no longer stuck', !s.stuck && !stuckCard(s), 'G.stuck ' + s.stuck + ', card ' + s.dom.card?.kind);
});
scenario('S2', 'dig-down', async () => {
  const p = await open('dig-down');
  const mark = async () => p.evaluate(() => { const e = document.getElementById('cHome'); if (!e) return null; const c = e.parentElement, a = getComputedStyle(e), b = getComputedStyle(c); return [e.className, c.className, a.color, b.color, b.backgroundColor, b.borderColor, e.textContent.replace(/\d+/, 'n')].join('|'); });
  const passOnScreen = (s) => /(\b8\b|\beight\b)/i.test(s.dom.chips.replace(s.dom.timeText, ''));
  let s = await S(p);
  check('S2', 'the pass mark is on screen at the start', passOnScreen(s), 'top of screen reads "' + s.dom.chips + '"');
  const before = await mark();
  await P.solve(p, 'dig-down', {stop: 'G.home >= 7'});
  await P.when(p, 'G.home >= 7', 150, 'seven home', 0.25);
  s = await S(p);
  check('S2', 'no Finish button before the pass mark', !s.dom.finish && !s.passed, 'finish shown at home ' + s.home);
  await P.when(p, 'G.passed', 60, 'the pass mark', 0.05);
  s = await S(p);
  const want = 'Eight are home. Bring the rest in, or tap Finish.';
  check('S2', 'the line says "' + want + '"', s.say === want && s.dom.lineShown, line(s));
  check('S2', 'a Finish button appears', !!s.dom.finish, 'no #finish visible');
  check('S2', 'the home counter shows the mark is passed', (await mark()) !== before, 'counter looks as before: ' + s.dom.homeText);
  check('S2', 'the pass mark is still on screen', passOnScreen(s), '"' + s.dom.chips + '"');
  const said = await p.evaluate((want) => { const G = window.__demo; let n = 1, last = G.say, h = G.home; for (let t = 0; t < 40 && !G.over && G.home < 9; t += 0.1) { window.__qaStep(0.1); if (G.say === want && last !== want) n++; last = G.say; } return {n, home: G.home, was: h, say: G.say}; }, want);
  check('S2', 'and says it once (not again when the next gets home)', said.n === 1, said.n + ' times');
  s = await S(p);
  if (s.over) { note('S3: everyone was home before Finish could be tried'); return; }
  const home = s.home;
  const r = await P.press(p, '#finish');
  check('S3', 'Finish ends the level with the result so far', r.after.over && r.after.home === home && !!r.after.dom.end && hasKind(r, 'button'), 'over ' + r.after.over + ', ' + r.kind);
  check('S4', 'passed with some left behind: "' + home + ' of 10 home."', !!r.after.dom.end && r.after.dom.end.all.includes(home + ' of 10 home.'), r.after.dom.end?.all);
  check('S4', 'it offers Next level and Play again, not Show me', r.after.dom.end?.next === 'Next level' && r.after.dom.end?.again === 'Play again' && !r.after.dom.end?.watch, JSON.stringify(r.after.dom.end));
});
scenario('S4', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.solve(p, 'soft-landing', {only: ['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'], stop: 'G.lems.filter((b) => b.glide).length >= 9'});
  await P.runOut(p);
  const s = await S(p);
  check('S4', 'one lost: the end card says "9 of 10 home."', s.over && !!s.dom.end && s.dom.end.all.includes('9 of 10 home.'), P.describe(s) + ' | ' + s.dom.end?.all);
});
scenario('S4b', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.solve(p, 'dig-down');
  await P.runOut(p);
  const s = await S(p);
  check('S4', 'all home: "All ten home!"', s.over && s.home === 10 && s.dom.end?.title === 'All ten home!', P.describe(s) + ' | ' + s.dom.end?.title);
  check('S4', 'it offers Next level and Play again, not Show me', s.dom.end?.next === 'Next level' && s.dom.end?.again === 'Play again' && !s.dom.end?.watch, JSON.stringify(s.dom.end));
  let r = await P.press(p, '#endAgain');
  check('A3', 'Play again on the end card does not ask', !r.after.over && r.after.time < 1 && r.after.card !== 'leave', 'card ' + r.after.card + ', time ' + r.after.time);
});
scenario('S4c', 'level1', async () => {
  const p = await open('level1');
  await P.solve(p, 'level1');
  await P.runOut(p, 350);
  const s = await S(p);
  check('S4', 'First Snow, all home: "All ten home!" and, as the last level, no Next level', s.over && s.home === 10 && s.dom.end?.title === 'All ten home!' && !s.dom.end?.next, P.describe(s) + ' | ' + JSON.stringify(s.dom.end));
});
scenario('S5', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.when(p, 'G.lost >= 2', 90, 'two lost', 0.05);
  let s = await S(p);
  check('S5', 'two lost: the mark can still be reached, the level goes on', !s.over, P.describe(s));
  await P.when(p, 'G.lost >= 3', 30, 'the third lost', 0.05);
  await C.step(p, 0.6);        // its poof
  s = await S(p);
  check('S5', 'the third lost ends the level at once', s.over && !!s.dom.end, P.describe(s));
  const e = s.dom.end;
  check('S4', "lost: the rules' reason, then the level's hint", !!e && e.all.includes(s.endReason) && e.all.includes(C.LEVEL['soft-landing'].text.lostHint.trim()) && e.all.indexOf(s.endReason) < e.all.indexOf(C.LEVEL['soft-landing'].text.lostHint.trim()), 'reason "' + s.endReason + '" | card: ' + e?.all);
  check('S4', 'lost: "Play again" and "Show me", no Next level', e?.again === 'Play again' && e?.watch === 'Show me' && !e?.next, JSON.stringify(e));
  const r = await P.press(p, '#endWatch');
  check('A3', 'Show me on the end card starts the demo without asking', r.after.auto && r.after.card !== 'leave', 'auto ' + r.after.auto + ', card ' + r.after.card);
});

// ------------------------------------------------------------------ starting, watching, leaving
scenario('A1', 'dig-down', async () => {
  for (const name of C.LEVELS) {
    if (opt.level && opt.level !== name) continue;
    const p = await open(name, {play: false});
    await C.step(p, 0);
    const s = await S(p), L = C.LEVEL[name], c = s.dom.card;
    const need = c && new RegExp('\\b(8|eight)\\b', 'i').test(c.text);
    check('A1', name + ': opens on a start card with name, opening words and pass mark', c?.kind === 'start' && c.text.includes(L.text.name) && c.text.includes(L.text.start) && need, c ? c.kind + ': ' + c.text : 'no card');
    check('A1', name + ': buttons "Play" and "Show me"', c?.a === 'Play' && c?.b === 'Show me', c ? '"' + c.a + '" / "' + c.b + '"' : 'no card');
    await C.step(p, 6);
    const t = await S(p);
    check('A1', name + ': paused and nothing plays itself', s.paused && !t.auto && t.time === 0, 'paused ' + s.paused + ', after 6 s: time ' + t.time.toFixed(1) + ', auto ' + t.auto);
    await p.shut();
  }
  const q = await open('level1', {noLevel: true, qa: false, play: false});
  await C.wait(3000);
  const s = await S(q);
  check('A1', 'first level of a visit (real time): start card, not playing itself', s.dom.card?.kind === 'start' && s.time === 0 && !s.auto, 'card ' + s.dom.card?.kind + ', time ' + s.time.toFixed(1) + ', auto ' + s.auto);
  check('A6', 'the first level of a visit is Dig Down', s.name === 'Dig Down', s.name);
});
scenario('A2', 'dig-down', async () => {
  const p = await open('dig-down', {play: false});
  await C.tapSel(p, '#cardB');
  await C.step(p, 2);
  let s = await S(p);
  const c = s.dom.card;
  check('A2', 'Show me: a bar "Watching. Tap Play to try it yourself." with a Play button', s.auto && c?.kind === 'watching' && c.text.includes('Watching. Tap Play to try it yourself.') && c.a === 'Play', 'auto ' + s.auto + ', card ' + JSON.stringify(c));
  await P.when(p, 'L.length >= 2', 20);
  s = await S(p);
  const r = await P.tapLem(p, s.lems[0].id);
  check('A2', 'a tap on the level does nothing during it', !r.after.chosen && counts(r.after) === counts(r.before) && r.after.job === r.before.job && hasKind(r, 'ignored') && r.after.auto, r.kind + ', auto ' + r.after.auto + ', chosen ' + JSON.stringify(r.after.chosen));
  const v0 = (await S(p)).view;
  const d = await P.act(p, async () => { const [W, H] = s.inner; await C.pinch(p, W / 2, H / 2, 25, 90); await C.step(p, 0); await C.drag(p, [W / 2, H / 2], [W / 2 - 80, H / 2 - 110]); });
  const v1 = d.after.view;
  check('A2', 'drag and pinch still work', d.after.auto && (Math.abs(v1.z - v0.z) > 0.05 || Math.abs(v1.x0 - v0.x0) + Math.abs(v1.y0 - v0.y0) > 5) && d.answers?.length === 0, 'view ' + JSON.stringify(v0) + ' -> ' + JSON.stringify(v1) + ', ' + d.kind);
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25);
  s = await S(p);
  const w = s.dom.card;
  check('A2', 'at its end: "That is one way." with "Play" and "Watch again"', w?.kind === 'watched' && w.text.includes('That is one way.') && w.a === 'Play' && w.b === 'Watch again', P.describe(s) + ' | ' + JSON.stringify(w) + ' | end card ' + !!s.dom.end);
  if (s.home !== 10) note('the Dig Down demo ended with ' + s.home + ' home, not 10');
  if (!w) return;
  await C.tapSel(p, '#cardB'); await C.step(p, 3); s = await S(p);
  check('A2', '"Watch again" plays it again', s.auto && s.time < 10 && s.dom.card?.kind === 'watching', 'auto ' + s.auto + ', time ' + s.time + ', card ' + s.dom.card?.kind);
  await C.tapSel(p, '#cardA'); await C.step(p, 0); s = await S(p);
  check('A2', '"Play" on the bar gives a fresh game of your own', !s.auto && !s.over && s.home === 0 && s.time < 1 && s.counts.dig === 3, P.describe(s) + ', auto ' + s.auto);
});
scenario('A3', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.giveJob(p, 'dig', await P.onSnow(p));
  await C.step(p, 2);
  for (const b of ['#prev', '#next', '#again']) {
    const r = await P.press(p, b), c = r.after.dom.card;
    check('A3', b + ' with a job given asks first', c?.kind === 'leave' && c.text.includes('Leave this game?') && c.a === 'Leave' && c.b === 'Keep playing' && r.after.name === r.before.name && r.after.time === r.before.time, 'level ' + r.after.name + ', time ' + r.after.time.toFixed(1) + ', card ' + JSON.stringify(c));
    if (c?.kind !== 'leave') return;
    const k = await P.press(p, '#cardB');
    check('A3', b + ': "Keep playing" keeps the game', k.after.name === r.before.name && k.after.time === r.before.time && counts(k.after) === counts(r.before) && !k.after.dom.card && hasKind(k, 'button'), 'card ' + k.after.dom.card?.kind + ', time ' + k.after.time);
  }
  let s = await S(p);
  await P.press(p, '#again');
  let r = await P.press(p, '#cardA');
  check('A3', '"Leave" after Start again restarts the level', r.after.name === s.name && r.after.time < 1 && r.after.counts.dig === 3, P.describe(r.after));
  if (r.after.card === 'start') await P.press(p, '#cardA');
  r = await P.press(p, '#again');
  check('A3', 'with no job given Start again does not need to ask', r.after.card !== 'leave', 'it asked');
  if (r.after.card === 'leave') await P.press(p, '#cardB');
  if ((await S(p)).card === 'start') await P.press(p, '#cardA');
  await P.giveJob(p, 'dig', await P.onSnow(p));
  await P.press(p, '#next');
  r = await P.press(p, '#cardA');
  await C.wait(500); await C.step(p, 0); s = await S(p);
  check('A3', '"Leave" after the next arrow goes to the next level', s.name === 'Stand Guard', s.name);
});
scenario('A4', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 5');
  await P.giveJob(p, 'glide', (await S(p)).lems[0].id);
  await C.step(p, 8);
  const buttons = await p.evaluate(() => { const tray = document.getElementById('tray').getBoundingClientRect().top; let top = 0; for (const i of ['top', 'chips']) top = Math.max(top, document.getElementById(i)?.getBoundingClientRect().bottom ?? 0);
    return [...document.querySelectorAll('button,a')].filter((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width && c.visibility !== 'hidden' && c.display !== 'none' && c.pointerEvents !== 'none' && r.top + r.height / 2 > top && r.top + r.height / 2 < tray && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button,a') === e; }).map((e) => (e.id || e.textContent.trim().slice(0, 40))); });
  check('A4', 'no button or link inside the play area that restarts, leaves or starts the demo', buttons.every((b) => b === 'finish'), buttons.join(', '));
});
scenario('A5', 'dig-down', async () => {
  const run = async (fast) => {
    const p = await open('dig-down', {qa: false, play: false});
    if (fast) for (let k = 0; k < 2; k++) await C.tapAt(p, ...(await C.centre(p, '#fast')));
    const on = await p.evaluate(() => document.getElementById('fast').classList.contains('on') || document.getElementById('fast').getAttribute('aria-pressed') === 'true');
    const b = await C.centre(p, '#cardB');
    if (b) await C.tapAt(p, ...b); else return null;
    await C.wait(800);
    const a = await p.evaluate(() => [window.__demo.time, performance.now()]); await C.wait(5000); const z = await p.evaluate(() => [window.__demo.time, performance.now()]);
    await p.shut();
    return {rate: (z[0] - a[0]) / ((z[1] - a[1]) / 1000), on};
  };
  const n = await run(false), f = await run(true);
  if (!n || !f) { check('A5', 'the speed button does not change the demo', false, 'no "Show me" on a start card'); return; }
  if (!f.on) note('A5: could not set 4x from the start card (it is covered or ignores the tap), so A5 is trivially met there');
  check('A5', 'the demo plays at its own pace at 4x', Math.abs(f.rate / n.rate - 1) < 0.15, 'game seconds per second ' + n.rate.toFixed(2) + ' without, ' + f.rate.toFixed(2) + ' with');
});
scenario('A6', 'dig-down', async () => {
  const p = await open('dig-down', {noLevel: true, play: false});
  const names = [];
  for (let k = 0; k < 5; k++) {
    await C.step(p, 0);
    const n = (await S(p)).name; names.push(n);
    if (k === 4) break;
    await C.tapSel(p, '#next');
    await p.waitForFunction((n) => window.__demo.level && window.__demo.level.text.name !== n && window.__demo.view, {timeout: 60000, polling: 50}, n).catch(() => {});
  }
  const want = ['Dig Down', 'Stand Guard', 'Soft Landing', 'Turn Back', 'First Snow'];
  check('A6', 'the levels come in order: ' + want.join(', '), sameList(names, want), names.join(', '));
});

// ------------------------------------------------------------------ loading
scenario('LD1', 'level1', async () => {
  const p = await open('level1', {slow: true});
  await p.cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 562, downloadThroughput: 180000, uploadThroughput: 84375});
  const t0 = Date.now();
  p.goto(p.url0, {timeout: 200000}).catch(() => {});
  const look = () => p.evaluate(() => { const e = document.getElementById('loading'); const vis = e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0 && e.getBoundingClientRect().width > 0;
    const c = document.getElementById('card'); return {text: vis ? e.innerText.trim() : '', ready: !!(window.__demo && window.__demo.view && c && getComputedStyle(c).display !== 'none')}; }).catch(() => ({text: '', ready: false}));
  await C.wait(2000);
  let s = await look();
  check('LD1', 'a loading sign with words within 2 s on fast 3G', s.text.length > 3 || s.ready, 'at 2 s no visible #loading');
  let gaps = 0, readyAt = 0;
  while (Date.now() - t0 < 90000) {
    s = await look();
    if (s.ready) { readyAt = (Date.now() - t0) / 1000; break; }
    if (!s.text) gaps++;
    await C.wait(700);
  }
  note('LD1: playable after ' + readyAt.toFixed(1) + ' s on fast 3G (served without compression)');
  check('LD1', 'and it stays until the level can be played', readyAt > 0 && gaps === 0, readyAt ? gaps + ' looks with no sign before it was playable' : 'not playable after 90 s');
  await C.wait(600); s = await look();
  check('LD1', 'then it goes', !s.text, '"' + s.text + '"');
});
scenario('LD2', 'dig-down', async () => {
  const p = await open('dig-down');
  for (let k = 0; k < 2; k++) {
    const n0 = await p.evaluate(() => { window.__made = []; return window.__canvases.length; });
    const sizes0 = await p.evaluate(() => window.__canvases.map((c) => (!c.isConnected && c.width * c.height >= 200000 ? c.width + 'x' + c.height : null)));
    const name = (await S(p)).name;
    await C.tapSel(p, '#next');
    await p.waitForFunction((n) => window.__demo.level && window.__demo.level.text.name !== n && window.__demo.view, {timeout: 60000, polling: 50}, name);
    await C.wait(300); await C.step(p, 0);
    const r = await p.evaluate((n0) => ({made: window.__canvases.slice(n0).map((c) => c.width + 'x' + c.height), now: window.__canvases.slice(0, n0).map((c) => (!c.isConnected && c.width * c.height >= 200000 ? c.width + 'x' + c.height : null)), at: window.__made}), n0);
    const big = sizes0.filter(Boolean);
    const still = r.now.filter((x, i) => x && r.made.includes(x));
    const early = r.at.length ? r.at[0].held.filter((i) => sizes0[i] && r.made.includes(sizes0[i])) : [];
    check('LD2', 'change ' + (k + 1) + ": the old level's canvases are set to 0 x 0", big.length > 0 && !still.length, big.length ? 'still held: ' + still.join(', ') : 'saw no level-sized canvas to begin with');
    check('LD2', 'change ' + (k + 1) + ': and before the new ones are made', !early.length, 'when the first new canvas was made these were still held: ' + early.map((i) => sizes0[i]).join(', '));
  }
});

// ------------------------------------------------------------------ the demo's finger
scenario('D1', 'dig-down', async () => {
  for (const name of C.LEVELS) {
    if (opt.level && opt.level !== name) continue;
    const p = await open(name, {play: false});
    await C.tapSel(p, '#cardB');
    const r = await p.evaluate(() => {
      const G = window.__demo, log = []; let last = '';
      for (let t = 0; t < 400; t += 0.1) {
        window.__qaStep(0.1);
        const e = {job: G.job ?? null, ch: G.chosen?.id ?? null, counts: Object.values(G.counts).join(), guards: G.lems.filter((b) => b.alive && b.state === 'guard').map((b) => b.id), card: G.card?.kind ?? null};
        const k = JSON.stringify(e); if (k !== last) { log.push({t: +G.time.toFixed(1), ...e}); last = k; }
        if (e.card === 'watched' || (G.over && t > 5 && !G.auto)) break;
      }
      return {log, home: G.home, over: G.over, card: G.card?.kind, job: G.job, answers: (G.answers ?? []).map((a) => a.kind)};
    });
    const jobs = r.log.map((e) => e.job).filter((j, i, a) => i === 0 || j !== a[i - 1]);
    const retaken = [];
    for (let i = 1; i < r.log.length; i++) { const a = r.log[i - 1], b = r.log[i]; if (a.job && !b.job && a.counts === b.counts) { const next = r.log.slice(i).find((e) => e.job); if (next && next.job === a.job) retaken.push(a.job + ' at ' + b.t + ' s'); } }
    check('D1', name + ': takes a job only when it is not already in hand (never puts it away and takes it again)', !retaken.length && !r.answers.includes('noneLeft') && !r.answers.includes('refuse'), retaken.join(', ') + ' | jobs ' + jobs.join('>') + ' | ' + r.answers.join(','));
    check('D1', name + ': the job is put away when the script ends', r.job === null, 'still ' + r.job);
    const released = [];
    for (let i = 1; i < r.log.length; i++) for (const g of r.log[i - 1].guards) if (!r.log[i].guards.includes(g)) released.push({g, chosenBefore: r.log[i - 1].ch === g, t: r.log[i].t});
    const hasRelease = /release: true/.test(fs.readFileSync(C.GAME + '/levels/' + name + '/demo.js', 'utf8'));
    if (hasRelease) check('D1', name + ': releases its guard with two taps (chosen, then sent)', released.length >= 1 && released.every((x) => x.chosenBefore), JSON.stringify(released));
    check('D1', name + ': the demo ends on "watched" with all ten home', r.card === 'watched' && r.home === 10, 'card ' + r.card + ', home ' + r.home + ', over ' + r.over);
    await p.shut();
  }
});

// ------------------------------------------------------------------ the owner's own game, First Snow
scenario('REPLAY-a', 'level1', async () => {
  const p = await open('level1');
  await P.glideAll(p);
  const d = await P.digLeft(p);
  const end = await C.until(p, 'G.lems[' + d.id + '].state === "fall" && G.lems[' + d.id + '].y > 320 ? "through" : /cannot be dug/.test(G.say) ? "stopped" : null', 40, 0.1);
  const b = await P.lem(p, d.id);
  check('REPa', 'Dig given at x ' + d.x.toFixed(0) + ' walks to the clear place and the hole goes through', end === 'through', end + ', digger ' + JSON.stringify(b) + ', line ' + line(await S(p)));
});
for (const [tag, x, where] of [['REPLAY-e', 230, 'over the ice patch'], ['REPLAY-f', 218, 'near the left end of the window']]) scenario(tag, 'level1', async () => {
  const p = await open('level1');
  await P.glideAll(p);
  const d = await P.digAt(p, x);
  const end = await C.until(p, 'G.lems[' + d.id + '].state === "fall" && G.lems[' + d.id + '].y > 320 ? "through" : /cannot be dug/.test(G.say) || !G.lems[' + d.id + '].alive ? "stopped" : null', 40, 0.1);
  const b = await P.lem(p, d.id);
  check('REPa', 'Dig given at x ' + d.x.toFixed(0) + ' (' + where + ') walks to the shaft and goes through', end === 'through' && Math.abs(b.x - 262) < 12, end + ', digger ' + JSON.stringify(b) + ', line ' + line(await S(p)));
});
scenario('REPLAY-b', 'level1', async () => {
  const p = await open('level1');
  const g = await P.boxIn(p);
  let s = await S(p);
  check('REPb', 'no dig and no slant left', s.counts.dig === 0 && s.counts.slant === 0, counts(s));
  check('R1', 'a Slant and a Dig that remove something and then meet ice or stone are spent, as before', s.counts.dig === 0 && s.counts.slant === 0, counts(s));
  const t0 = s.time;
  await C.until(p, 'G.stuck || G.time - ' + t0 + ' > 30', 90, 0.25);
  s = await S(p);
  check('REPb', 'the stuck card appears within 30 s of game time', s.stuck && stuckCard(s) && s.time - t0 <= 30.5, 'after ' + (s.time - t0).toFixed(1) + ' s: stuck ' + s.stuck + ', card ' + s.dom.card?.kind + ' | ' + s.lems.map((b) => b.state + ' ' + Math.round(b.x) + ',' + Math.round(b.y)).join('; '));
  if (!s.stuck) return;
  cardChecks(s, true);
  let r = await P.tapLem(p, g);
  const r2 = await P.tapLem(p, g);
  check('REPb', 'tapping the guard twice sends it walking', (await P.lem(p, g))?.state === 'walk', r.kind + ' then ' + r2.kind + ', state ' + (await P.lem(p, g))?.state);
  await C.step(p, 0.2); s = await S(p);
  check('REPb', 'and the card clears', !s.stuck && !stuckCard(s), 'stuck ' + s.stuck + ', card ' + s.dom.card?.kind);
  // the same place again, for the card's own buttons
  await C.tapSel(p, '#again'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA'); if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  await P.boxIn(p);
  await P.when(p, 'G.stuck', 45, 'stuck again', 0.5);
  r = await P.press(p, '#cardA');
  check('A3', '"Start again" on the stuck card does not ask', r.after.card !== 'leave' && r.after.time < 1 && r.after.counts.dig === 2, P.describe(r.after));
  if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  await P.boxIn(p);
  await P.when(p, 'G.stuck', 45, 'stuck a third time', 0.5);
  r = await P.press(p, '#cardB');
  check('A3', '"Show me" on the stuck card does not ask', r.after.auto && r.after.card !== 'leave', 'auto ' + r.after.auto + ', card ' + r.after.card);
});
scenario('REPLAY-c', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 4');
  let s = await S(p);
  await P.tapLem(p, s.lems[0].id);
  let r = await P.pressJob(p, 'glide');
  check('REPc', 'lemming, then job: given', (await P.lem(p, s.lems[0].id)).glide && r.after.counts.glide === 9 && r.after.job === null, r.kind + ', glide ' + r.after.counts.glide);
  await P.pressJob(p, 'glide');
  await C.step(p, 1);
  r = await P.tapLem(p, s.lems[2].id);
  check('REPc', 'job, then lemming: given, and the job stays in hand', r.after.counts.glide === 8 && r.after.job === 'glide', r.kind + ', glide ' + r.after.counts.glide + ', job ' + r.after.job);
});
scenario('REPLAY-d', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 6');
  await P.giveJob(p, 'glide', (await S(p)).lems[0].id);
  await P.emptyHand(p);
  await C.step(p, 6);
  const s = await S(p), [W, H] = s.inner, R = C.reach(s) + 8;
  let taps = 0, level = 0; const bad = [];
  for (let y = 6; y < H; y += 46) for (let x = 8; x < W; x += 47) {
    const now = await S(p);
    if (now.lems.some((b) => { const [bx, by] = C.bodyXY(now, b); return Math.hypot(bx - x, by - y) < R; })) continue;
    const h = await C.hit(p, x, y);
    if (h.what === 'button' || h.what === 'off') continue;
    let edge = false;               // within a fingertip of a button the browser may give the tap to the button
    for (const [dx, dy] of [[11, 0], [-11, 0], [0, 11], [0, -11], [8, 8], [-8, -8], [8, -8], [-8, 8]]) if ((await C.hit(p, x + dx, y + dy)).what === 'button') edge = true;
    if (edge) continue;
    const r = await P.act(p, () => C.tapAt(p, x, y));
    const on = await C.lastHit(p);      // where the browser actually sent it
    if (on.what === 'button') { bad.push('(' + x + ',' + y + ') went to button ' + on.id); break; }
    taps++; if (on.what === 'level') level++;
    const intact = r.after.name === s.name && r.after.time === s.time && counts(r.after) === counts(s) && !r.after.auto && !r.after.over && r.after.lems.length === s.lems.length;
    const kindOk = on.what !== 'level' ? (r.answers?.length === 0 || r.answers?.every((a) => a.kind === 'empty')) : hasKind(r, 'empty');
    if (!intact || !kindOk) { bad.push('(' + x + ',' + y + ') on ' + (h.id ?? h.what) + ': ' + r.kind + (intact ? '' : ', game changed: ' + P.describe(r.after))); if (!intact) break; }
  }
  check('REPd', taps + ' stray taps all over the screen (' + level + ' on the level): game running, progress intact', !bad.length && taps > 40, bad.slice(0, 4).join(' | '));
});

// ------------------------------------------------------------------ run
const started = Date.now();
for (const sc of [...SCENARIOS].sort((a, b) => (b.level === 'level1') - (a.level === 'level1'))) {      // First Snow first
  if (only && !only.some((o) => sc.tag === o || sc.tag.startsWith(o + '-') || sc.tag.replace(/[a-z]$/, '') === o)) continue;
  if (opt.level && sc.level !== opt.level && !['A1', 'D1'].includes(sc.tag)) continue;
  pages = [];
  try { await sc.fn(); }
  catch (e) {
    const rule = sc.tag.startsWith('REPLAY') ? 'REP' + sc.tag.slice(-1) : sc.tag.replace(/[a-z]$/, '');
    check(rule, 'scenario ' + sc.tag + ' ran to its end', false, e.message.split('\n')[0] + (current ? [...current.notes].map((n) => ' [' + n + ']').join('') : ''));
  }
  for (const p of pages) {
    for (const n of p.notes) note(n);
    if (p.log.length) check('ERR', 'no console or page errors in scenario ' + sc.tag, false, [...new Set(p.log)].join(' | '));
    await p.shut();
  }
}
await env.close();
const failed = results.filter((r) => !r.ok);
const rules = [...new Set(results.map((r) => r.rule))];
console.log('\n' + opt.size + '  ' + opt.build);
console.log(results.length + ' checks, ' + (results.length - failed.length) + ' pass, ' + failed.length + ' fail; rules touched: ' + rules.sort().join(' '));
console.log('failing rules: ' + ([...new Set(failed.map((r) => r.rule))].join(' ') || 'none') + '; took ' + Math.round((Date.now() - started) / 1000) + ' s');
if (typeof opt.json === 'string') fs.writeFileSync(opt.json, JSON.stringify({build: opt.build, size: opt.size, results, notes: [...notes]}, null, 1));
process.exit(failed.length ? 1 : 0);
