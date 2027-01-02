// One scripted real-tap scenario for every rule in TAPS.md, and the owner's own game on First Snow replayed.
//   node tests/scenarios.mjs [--build DIR] [--size 390x844|360x640|430x932] [--only J,L1,REPLAY] [--level name] [--home]
//        [--levels a,b,c] [--whole-list]
// A split run: --levels names the levels of this part (a scenario tied to one level runs in the part that has it; those that go over
// every level go over these), --whole-list adds A6, A6b, T4, LD5a and the "first level of a visit" checks of A1, which are about the
// list as a whole and must run in exactly one part. See messy_common part().
// --home opens the pages with home=1 (A7, live site) and adds the A7/T6 checks.
// --with26 is for a page that has TAPS 2.6: the start card and the pause bar are then expected to have the sound button
// (A1, P4, SN4), and the scenarios registered with scenario26() (tag v26, all of them: --only v26) are run.
// Each check prints PASS or FAIL, the rule's number and, on a failure, what was seen. Exit code 1 if any failed.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import * as C from './lib/messy_common.mjs';
import * as P from './lib/messy_play.mjs';
import {register as registerLoadingSound} from './lib/v26_loading_sound.mjs';   // 2.6: LD3 to LD6, SN1 to SN7
import {register as registerCuter} from './lib/v26_cuter.mjs';                        // 2.6: C2, C3, Z2, E2, H1

const opt = C.options(), PART = C.part(opt);
const only = typeof opt.only === 'string' ? opt.only.split(',') : null;
const env = await C.launch(opt.build, {home: opt.home});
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
const PASSLINE = 'Eight are home. Bring the rest in.', NOWALL = 'No wall ahead to tunnel.', TOTUNNEL = 'It is on its way to tunnel.', EDGE = 'That is the edge of the level.';
const CHOSEN = 'Chosen. Pick a job for it.', GUARDLINE = 'Tap the guard again to send it walking.', ONLYGUARD = 'Only your guard is left. Tap it twice to send it home.';
const isRed = (c) => { const h = /^#(..)(..)(..)$/.exec(c), m = h ? h.slice(1).map((x) => parseInt(x, 16)) : (/rgba?\((\d+), ?(\d+), ?(\d+)/.exec(c) ?? []).slice(1).map(Number); return m[0] > 180 && m[1] < 120 && m[2] < 120; };
const walker = 'L.find((b) => b.state === "walk")?.id';
const hasKind = (r, k) => r.answers && r.answers.length === 1 && [].concat(k).includes(r.answers[0].kind);
const counts = (s) => JSON.stringify(s.counts);

async function ringOn(p, id) { const list = await C.rings(p), s = await S(p), b = s.lems.find((x) => x.id === id); return {list, near: b ? C.ringsNear(list, b) : [], lems: s.lems}; }
const screenXY = (s, x, y) => [s.view.left + (x - s.view.x0) * C.scale(s), s.view.top + (y - s.view.y0) * C.scale(s)];
// every visible word of the page, and the words kept in labels
const allWords = (p) => p.evaluate(() => document.title + ' ' + document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label],[title],[alt],[placeholder]')].map((e) => ['aria-label', 'title', 'alt', 'placeholder'].map((a) => e.getAttribute(a) ?? '').join(' ')).join(' '));
// W2: any sentence of a level's opening words or of its hint that is on the page or in G.say
const levelWords = async (p, name) => {
  const L = C.LEVEL[name].text, on = ((await p.evaluate(() => document.body.innerText + ' ' + window.__demo.say)).replace(/\s+/g, ' '));
  return [L.start, L.lostHint].flatMap((t) => String(t ?? '').split(/(?<=\.)\s+/)).map((t) => t.trim()).filter((t) => t.length > 12 && on.includes(t));
};
// tag the element that shows the line now, so that "hidden" can be asked later
const tagLine = (p) => p.evaluate(() => { const want = String(window.__demo.say).trim(); const all = [...document.querySelectorAll('body *')].filter((e) => !e.closest('#card,#end,#tray') && e.textContent.trim() === want); const e = all.at(-1); document.querySelectorAll('[data-test-line]').forEach((x) => x.removeAttribute('data-test-line')); if (!e) return false; let n = e; while (n.parentElement && n.parentElement !== document.body && n.parentElement.textContent.trim() === want) n = n.parentElement; n.setAttribute('data-test-line', '1'); return true; });
// is that element still to be seen (as words or as an empty box)?
const lineBox = (p) => p.evaluate(() => { const e = document.querySelector('[data-test-line]'); if (!e) return null; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight) return false; const c = getComputedStyle(e); return e.innerText.trim() !== '' || c.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(c.borderTopWidth) > 0; });
const hidden = (s) => s.say === '' && s.drawn?.line === null;
const gone = async (p) => { const s = await S(p); return hidden(s) && (await lineBox(p)) !== true; };
const lineSaw = async (p) => { const s = await S(p); return 'G.say "' + s.say + '", G.drawn.line ' + JSON.stringify(s.drawn?.line) + ', box still seen ' + (await lineBox(p)); };

const strays = (r, colors, ids) => r.list.filter((x) => colors.includes(x.color) && !ids.some((id) => { const b = r.lems.find((y) => y.id === id); return b && C.ringsNear([x], b).length; }));

// ------------------------------------------------------------------ the cards, the demo's hook
const W26 = opt.with26 === true;
const HOME = opt.home ? ['All games'] : [];
const startButtons = (home = !!opt.home) => ['Play', ...(home ? ['All games'] : []), ...(W26 ? ['sound'] : [])];
// The card (or end card) has exactly the buttons TAPS gives it and nothing else to tap; "Show me" is nowhere (A2).
async function cardOnly(p, rule, where, want, box = 'card') {
  const got = (await C.tappables(p, box)).map((e) => (e.id === 'soundCard' ? 'sound' : e.text));
  const words = /.{0,30}show\s*me.{0,30}/i.exec(await allWords(p));
  const watch = await p.evaluate(() => { const e = document.getElementById('endWatch'); if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return e.getBoundingClientRect().width > 1; });
  check(rule, where + ': to tap there is exactly ' + want.map((w) => '"' + w + '"').join(', ') + '; "Show me" is nowhere, no #endWatch', sameList([...got].sort(), [...want].sort()) && !words && !watch, 'to tap: ' + JSON.stringify(got) + (words ? ', words "' + words[0] + '"' : '') + (watch ? ', #endWatch shown' : ''));
}
// A2: the demo starts only by the hook (with ?qa=1) and in film mode
async function showMe(p) {
  if (!(await p.evaluate(() => typeof window.__showMe === 'function'))) throw new Error('there is no window.__showMe() with ?qa=1 (A2)');
  await p.evaluate(() => { window.__showMe(); });
  await C.step(p, 0);
}

const SCENARIOS = [];
const scenario = (tag, level, fn) => SCENARIOS.push({tag, level, fn});
// for 2.6 (part 2): skipped unless --with26; "--only v26" selects all of them
const scenario26 = (tag, level, fn) => SCENARIOS.push({tag, level, fn, v26: true});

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
  check('W1', 'a job taken again says nothing (J1: only the first time)', hidden(r.after) || !r.after.say.includes(C.tipFor('dig-down', 'dig')), line(r.after));
  await C.step(p, 4.6);
  r = await P.pressJob(p, 'dig');
  check('J1', 'taken again after the words have gone: nothing is said, the line is empty and hidden', hidden(r.after) && !r.after.dom.lineShown && r.after.job === 'dig', 'G.say "' + r.after.say + '", drawn ' + JSON.stringify(r.after.drawn?.line));
  r = await C.withNone(p, 'dig', () => P.pressJob(p, 'dig'));      // T1: the bar has no button the level never had
  check('J4', 'a job with none left takes nothing in hand and says so', r.after.job === null && !lit(r.after).length && r.after.say === C.REFUSAL.none, 'job ' + r.after.job + ', line ' + line(r.after));
  check('J4', 'kind noneLeft', hasKind(r, 'noneLeft'), r.kind);
});
scenario('J4b', 'stand-guard', async () => {
  const p = await open('stand-guard');
  await P.pressJob(p, 'tunnel');
  const r = await C.withNone(p, 'guard', () => P.pressJob(p, 'guard'));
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
  for (const b of ['#pause', '#resume', '#fast', '#fast', '#fast', '#zoom', '#zoom']) { await P.press(p, b); await held(b); }
  await P.tapEmpty(p); await held('empty ground');
  let s = await S(p); const [W, H] = s.inner;
  await C.drag(p, [W / 2, H / 2], [W / 2 - 60, H / 2 - 40]); await C.step(p, 0); await held('a drag');
  await C.pinch(p, W / 2, H / 2, 30, 60); await C.step(p, 0); await held('a pinch');
  await C.step(p, 9); await held('9 s of play');
  check('J5', 'nothing else puts the job away (pause, speed, zoom, empty ground, drag, pinch, time)', !lost.length, lost.join('; '));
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
// J6 (2.5): there is no slow time. The game's clock is measured: one watch second is 1, 2 or 4 game seconds, whatever was tapped.
const noSwitch = (p) => p.evaluate(() => ({fields: ['slowOn', 'slowed'].filter((k) => k in window.__demo), sw: !!document.getElementById('slowSwitch'), words: /slow\s*time/i.test(document.body.innerText)}));
const clean = (n) => !n.fields.length && !n.sw && !n.words;
const runs = async (p, speed, what) => {
  const s = await S(p), d = await moved(p, 1);
  check('J6', 'at ' + speed + 'x, ' + what + ': one watch second moves the game ' + speed + ' s', s.speed === speed && !s.paused && about(d, speed, 0.06 * speed + 0.04), 'speed ' + s.speed + ', moved ' + d.toFixed(2) + ', job ' + s.job + ', chosen ' + s.chosen?.id);
};
scenario('J6', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 4');
  let n = await noSwitch(p);
  check('J6', 'no slow time in play: no G.slowOn, no G.slowed, no #slowSwitch, no words about it', clean(n), JSON.stringify(n));
  await P.press(p, '#pause'); n = await noSwitch(p);
  check('J6', 'nor on the pause bar', clean(n), JSON.stringify(n));
  await P.press(p, '#resume');
  for (const speed of [1, 2, 4]) {
    for (let k = 0; k < 3 && (await S(p)).speed !== speed; k++) await P.press(p, '#fast');
    await P.emptyHand(p);
    await P.pressJob(p, 'dig');
    await runs(p, speed, 'just after a job button tap');
    await P.pressJob(p, 'dig');
    await runs(p, speed, 'just after a tap on the lit button again');
    await P.emptyHand(p);
    const c = await P.tapLem(p, (await S(p)).lems.find((b) => b.state === 'walk').id);
    if (!c.after.chosen) check('J6', 'set up a chosen lemming at ' + speed + 'x', false, c.kind);
    await runs(p, speed, 'just after choosing a lemming');
    await C.step(p, 6);
  }
});
scenario('J6d', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.length >= 4');
  await P.pressJob(p, 'dig'); await C.step(p, 2.5);
  await P.pressJob(p, 'glide');
  await runs(p, 1, 'another job taken in hand (J3)');
  await P.tapEmpty(p);
  await runs(p, 1, 'a tap on empty ground with a job in hand');
  await C.withNone(p, 'tunnel', () => P.pressJob(p, 'tunnel'));
  await runs(p, 1, 'a button with none left');
  await P.emptyHand(p);
  const id = (await S(p)).lems.find((b) => b.state === 'walk' && !b.glide).id;
  await P.tapLem(p, id);
  await P.pressJob(p, 'glide');
  await runs(p, 1, 'a job given to a chosen lemming (L4)');
});
// real time, no ?qa=1: what the player feels (run with the machine otherwise idle)
scenario('J6c', 'dig-down', async () => {
  const p = await open('dig-down', {qa: false, play: false});
  if ((await S(p)).card === 'start') await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  await p.waitForFunction('!window.__demo.intro && window.__demo.time > 0.3', {timeout: 30000, polling: 50});        // after the opening look (Z1)
  const rate = async (ms) => { const a = await p.evaluate(() => [window.__demo.time, performance.now()]); await C.wait(ms); const b = await p.evaluate(() => [window.__demo.time, performance.now()]); return (b[0] - a[0]) / ((b[1] - a[1]) / 1000); };
  const before = [], after = [];
  for (let k = 0; k < 3; k++) {
    await C.wait(2300);
    before.push(await rate(1200));
    await C.tapAt(p, ...(await C.centre(p, C.jobSel('dig'))));
    after.push(await rate(1200));
  }
  const mid = (a) => [...a].sort((x, y) => x - y)[1], r = mid(after) / mid(before);
  check('J6', 'real time: the clock runs as fast just after a job button tap as just before it', Math.abs(r - 1) < 0.2 && (await S(p)).job === 'dig', 'after/before ' + r.toFixed(2) + '; before ' + before.map((x) => x.toFixed(2)) + ', after ' + after.map((x) => x.toFixed(2)));
});

// ------------------------------------------------------------------ T1: the job bar holds only the level's jobs (2.8)
const NAMES = {guard: 'Guard', dig: 'Dig', tunnel: 'Tunnel', slant: 'Slant', glide: 'Glide', build: 'Build'};
const readBar = (p) => p.evaluate(() => { const t = document.getElementById('tray').getBoundingClientRect();
  return {tray: {x: t.left, w: t.width, y: t.top, h: t.height}, buttons: [...document.querySelectorAll('#tray button')].map((b) => { const r = b.getBoundingClientRect(), pic = b.querySelector('.pic').getBoundingClientRect(), name = b.querySelector('b');
    return {job: b.dataset.job, name: name.textContent, n: +b.querySelector('i').textContent, x: r.left, w: r.width, y: r.top, h: r.height, pic: pic.width, grey: +getComputedStyle(b).opacity, cut: name.scrollWidth > name.clientWidth + 1 || pic.top < r.top - 0.5 || name.getBoundingClientRect().bottom > r.bottom + 0.5,
      on: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === b}; })}; });
scenario('T1', 'dig-down', async () => {
  for (const size of ['390x844', '360x640']) for (const name of PART.levels) {
    const p = await C.openPage(env, size, {level: name, dpr: 1}); pages.push(p); current = p;
    const L = C.LEVEL[name], want = C.barOf(L), {tray, buttons: b} = await readBar(p), where = size + ' ' + L.text.name;
    check('T1', where + ': a button for each job the level gives and no other, in the bar\'s order, with its name and number', sameList(b.map((x) => x.job), want) && b.every((x) => x.name === NAMES[x.job] && x.n === L.jobs[x.job]), 'want ' + want + ', saw ' + b.map((x) => x.job + ':' + x.name + ' ' + x.n));
    const gaps = b.slice(1).map((x, i) => x.x - (b[i].x + b[i].w)), share = Math.min(96, (tray.w - 12 - 5 * (b.length - 1)) / b.length);       // 6 px at each side, 5 between
    const left = b[0].x - tray.x, right = tray.x + tray.w - (b.at(-1).x + b.at(-1).w);
    check('T1', where + ': equal widths sharing the tray, none over 96 px, gaps of 5, centred, 68 px high', b.every((x) => Math.abs(x.w - share) < 0.6 && Math.abs(x.h - 68) < 0.6) && gaps.every((g) => Math.abs(g - 5) < 0.6) && Math.abs(left - right) < 1, 'want ' + share.toFixed(1) + ', widths ' + b.map((x) => x.w.toFixed(1)) + ', gaps ' + gaps.map((g) => g.toFixed(1)) + ', sides ' + left.toFixed(1) + ' / ' + right.toFixed(1));
    const pic = b.length === 6 ? 46 : 50;
    check('T1', where + ': the pictures are ' + pic + ' px, names and pictures inside their buttons, each button on top at its middle', b.every((x) => Math.abs(x.pic - pic) < 0.6 && !x.cut && x.on), b.map((x) => x.job + ' pic ' + x.pic + (x.cut ? ' cut' : '') + (x.on ? '' : ' covered')).join(', '));
    // taps land: the middle and near both side edges of every button take that job in hand
    const missed = [];
    for (const x of b) for (const fx of [0.5, 0.12, 0.88]) {
      await P.emptyHand(p);
      await C.tapAt(p, x.x + x.w * fx, x.y + x.h / 2); await C.step(p, 0);
      const s = await S(p);
      if (s.job !== x.job || !sameList(lit(s), [x.job])) missed.push(x.job + ' at ' + fx + ': in hand ' + s.job + ', lit ' + lit(s));
    }
    check('T1', where + ': a tap in the middle or near either side of each button takes that job', !missed.length, missed.join('; '));
    // a used-up job: the count set by the test itself, except on Home Before Dark below, where it is used up by play
    await P.emptyHand(p);
    await p.evaluate((j) => { window.__demo.counts[j] = 0; }, want[0]);
    await C.step(p, 0.5); await C.wait(300);       // the last tap's flash (P1) shrinks a button while it lasts
    const u = (await readBar(p)).buttons;
    check('T1', where + ': used up, ' + want[0] + ' keeps its button, place and width, greyed, with 0', sameList(u.map((x) => [x.job, Math.round(x.x), Math.round(x.w)]), b.map((x) => [x.job, Math.round(x.x), Math.round(x.w)])) && u[0].n === 0 && u[0].grey < 0.6, JSON.stringify(u[0]));
    const r = await P.pressJob(p, want[0]);
    check('J4', where + ': a tap on it takes nothing in hand and says so', r.after.job === null && r.after.say === C.REFUSAL.none && hasKind(r, 'noneLeft'), r.kind + ', job ' + r.after.job + ', line ' + line(r.after));
    await C.tapSel(p, '#again'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA'); await C.step(p, 0);
    const again = (await readBar(p)).buttons;
    check('T1', where + ': Start again builds the bar again', sameList(again.map((x) => [x.job, x.n]), want.map((j) => [j, L.jobs[j]])), again.map((x) => x.job + ' ' + x.n).join(', '));
    await p.shut();
  }
});
scenario('T1b', 'home-before-dark', async () => {
  const p = await open('home-before-dark');
  const before = (await readBar(p)).buttons;
  await P.solve(p, 'home-before-dark', {stop: 'G.counts.build === 0'});
  await C.step(p, 0.5); await C.wait(300);
  const s = await S(p), after = (await readBar(p)).buttons;
  check('T1', 'the one Build given by real taps: its button stays in its place, greyed, with 0, and Build is not in hand (J5)', s.counts.build === 0 && s.job !== 'build' && sameList(after.map((x) => [x.job, Math.round(x.x)]), before.map((x) => [x.job, Math.round(x.x)])) && after.at(-1).job === 'build' && after.at(-1).n === 0 && after.at(-1).grey < 0.6, counts(s) + ', job ' + s.job + ', ' + JSON.stringify(after));
  await C.tapSel(p, '#prev'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA');
  const next = C.LEVELS[C.LEVELS.indexOf('home-before-dark') - 1];
  await p.waitForFunction((n) => window.__demo.level.text.name === n && window.__demo.view, {timeout: 60000, polling: 50}, C.LEVEL[next].text.name);
  await C.ready(p); await C.step(p, 0.5);
  const other = (await readBar(p)).buttons;
  check('T1', 'changing level builds the bar again', sameList(other.map((x) => [x.job, x.n]), C.barOf(C.LEVEL[next]).map((j) => [j, C.LEVEL[next].jobs[j]])), other.map((x) => x.job + ' ' + x.n).join(', '));
});

// ------------------------------------------------------------------ T4: the level last opened
scenario('T4', 'dig-down', async () => {
  const p = await open('dig-down', {noLevel: true, play: false});
  const keys = () => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  const name = async () => (await S(p)).name, first = C.LEVEL[C.LEVELS[0]].text.name, at = C.LEVELS.length - 1;
  check('T4', 'a first visit opens on the first level', (await name()) === first, await name());
  await C.tapSel(p, '#prev');       // round to the last level of the build
  await p.waitForFunction((n) => window.__demo.level.text.name === n && window.__demo.view, {timeout: 60000, polling: 50}, C.LEVEL[C.LEVELS[at]].text.name);
  await C.ready(p);
  const url = (query) => p.url0.split('?')[0] + '?qa=1' + (opt.home ? '&home=1' : '') + query;
  await C.load(p, url(''));
  check('T4', 'a new visit with no level= opens on the level last opened', (await name()) === C.LEVEL[C.LEVELS[at]].text.name, await name());
  await C.load(p, url('&level=' + C.LEVELS[1]));
  check('T4', 'a level= in the address comes first', (await name()) === C.LEVEL[C.LEVELS[1]].text.name, await name());
  await C.load(p, url(''));
  check('T4', 'and that level is then the one remembered', (await name()) === C.LEVEL[C.LEVELS[1]].text.name, await name());
  const kept = await keys();
  check('T4', 'only the level is stored (and the sound setting, if it was touched): no scores, no names', Object.keys(kept).every((k) => k === 'critter-level' || k === 'critter-sound') && kept['critter-level'] === C.LEVELS[1], JSON.stringify(kept));
  await p.evaluate(() => localStorage.setItem('critter-level', 'no-such-level'));
  await C.load(p, url(''));
  check('T4', 'a remembered level the page no longer holds: the first level', (await name()) === first, await name());
  // storage not allowed: every use of it throws
  await p.evaluateOnNewDocument(() => { Object.defineProperty(window, 'localStorage', {get() { throw new DOMException('denied', 'SecurityError'); }}); });
  await C.load(p, url('&level=' + C.LEVELS[1]));
  check('T4', 'storage not allowed: the level asked for still opens', (await name()) === C.LEVEL[C.LEVELS[1]].text.name, await name());
  await C.load(p, url(''));
  check('T4', 'storage not allowed: a visit with no level= opens on the first', (await name()) === first, await name());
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
  const bar = await C.barJobs(p);
  for (const k of bar) await one(C.jobSel(k), 'job ' + k);
  await C.withNone(p, bar[0], () => one(C.jobSel(bar[0]), 'job ' + bar[0] + ' (none left)'));
  await one('#pause', 'Pause');
  if (W26) await one('#sound', 'the sound button on the pause bar');
  await one('#resume', 'Resume');
  await one('#pause', 'Pause a second time'); await one('#pause', 'the pause button while paused');
  await one('#zoom', 'zoom'); await one('#zoom', 'zoom again');
  await one('#fast', 'speed 1x'); await one('#fast', 'speed 2x'); await one('#fast', 'speed 4x');
  await one('#next', 'next arrow');
  await C.wait(600); await C.ready(p);
  await C.step(p, 0);
  if (W26) await one('#soundCard', 'the sound button on the start card');
  await showMe(p);
  await one('#cardA', '"Play" on the watching bar');
  await one('#prev', 'previous arrow');
  await C.wait(600); await C.ready(p);
  await C.step(p, 0);
  if ((await S(p)).card === 'start') await one('#cardA', 'Play');
  await P.giveJob(p, 'dig', await P.onSnow(p));
  await one('#again', 'Start again with a job given (asks)');
  await one('#cardB', '"Keep playing"');
  await one('#next', 'next arrow with a job given');
  await one('#cardA', '"Leave"');
  const q = await open('stand-guard');
  await P.stuckPassed(q);
  const two = async (sel, what) => { const c = await C.centre(q, sel); if (!c) { missing.push(what + ' (not on screen)'); return; } await pressedSince(q); await C.tapAt(q, ...c); n++; if (!(await pressedSince(q)).includes(sel.slice(1))) missing.push(what); await C.step(q, 0.3); };
  await two('#finish', '"Finish here" on the stuck card'); await P.endUp(q); await two('#endAgain', 'Play again on the end card');
  check('P1', n + ' button taps: each shows the pressed flash', !missing.length && n >= 22 + bar.length, n + ' taps; no flash: ' + missing.join('; '));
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
  await P.emptyTray(p); await P.stuckUp(p);
  await one(p, '#cardA', '"Start again" on the stuck card');
  if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  await P.emptyTray(p); await P.stuckUp(p);
  await showMe(p);
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25);
  await one(p, '#cardB', '"Watch again"');
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25);
  await one(p, '#cardA', '"Play" after watching');
  p = await open('soft-landing');
  await P.when(p, 'G.over', 120, 'lost', 0.25); await P.endUp(p);
  await one(p, '#endAgain', '"Play again" on the end card of a lost level');
  p = await open('stand-guard');
  await P.stuckPassed(p);
  await P.press(p, '#finish');
  await P.endUp(p);
  await one(p, '#endNext', '"Next level"');
  p = await open('soft-landing');
  await P.when(p, 'G.hopeless && !G.over', 90, 'the hopeless card', 0.1); await C.step(p, 0.3);
  await one(p, '#cardA', '"Start again" on the hopeless card');
  if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA');
  check('P1', 'the buttons on the stuck, hopeless, watched and end cards flash too (' + n + ' taps)', !missing.length && n >= 7, 'no flash: ' + missing.join('; '));
});
scenario('P2e', 'dig-down', async () => {
  const four = async (p) => { for (let k = 0; k < 3 && (await S(p)).speed !== 4; k++) await P.press(p, '#fast'); };
  for (const [button, what] of [['#endAgain', 'Play again'], ['#endNext', 'Next level']]) {
    const p = await open('soft-landing');
    await four(p); await P.nine(p); await P.runOut(p); await P.endUp(p); await P.press(p, button);
    await C.wait(600); await C.ready(p); await C.step(p, 0);
    const s = await S(p);
    check('P2', '"' + what + '" after a 4x game: the new game is at 1x', speedLooks(s, 1), speedSaw(s));
  }
  const p = await open('dig-down', {play: false});
  await four(p); await showMe(p); await C.step(p, 1); await four(p);
  await C.tapSel(p, '#cardA'); await C.step(p, 0);
  const s = await S(p);
  check('P2', '"Play" from the watching bar after setting 4x: your game is at 1x', !s.auto && speedLooks(s, 1), speedSaw(s) + ', auto ' + s.auto);
});
// The demo is started by the hook, which only ?qa=1 has, so its pace is measured with the stopped clock: the same watch
// seconds must move it just as far whatever the speed button says.
const demoRun = async (when) => {
  const p = await open('dig-down', {play: false});
  const four = async () => { for (let k = 0; k < 3 && (await S(p)).speed !== 4; k++) await C.tapSel(p, '#fast'); };
  if (when === 'before') await four();
  const on = (await S(p)).speed;
  await showMe(p);
  await C.step(p, 1);
  if (when === 'during') { await C.tapSel(p, '#fast'); await C.tapSel(p, '#fast'); }
  const t0 = (await S(p)).time;
  for (let k = 0; k < 10; k++) await C.step(p, 0.5);
  const s = await S(p);
  await p.shut();
  return {moved: s.time - t0, auto: s.auto, shows: s.dom.fast.text, on, speed: s.speed};
};
const demoSaw = (n, f) => 'game seconds in 5 watch seconds ' + n.moved.toFixed(2) + ' untouched, ' + f.moved.toFixed(2) + ' with the button, which reads ' + f.shows + ', auto ' + f.auto;
scenario('A5b', 'dig-down', async () => {
  const n = await demoRun(), f = await demoRun('during');
  check('A5', 'tapping the speed button while watching leaves the demo at its own pace', f.auto && n.moved > 1 && Math.abs(f.moved / n.moved - 1) < 0.05, demoSaw(n, f));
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
  await four(); await P.press(p, '#next'); await C.wait(600); await C.ready(p); await C.step(p, 0);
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
  // TAPS does not say whether the opening look (Z1), with its clock standing, counts towards the 8 s: either is taken
  const tapped = Date.now();
  await p.waitForFunction('!window.__demo.intro && window.__demo.time > 0', {timeout: 30000, polling: 50});
  const begun = Date.now(), until = (t) => C.wait(Math.max(0, t - Date.now()));
  await until(tapped + 6000);
  let s = await S(p);
  check('P3', 'not before 8 s without a touch', s.say !== WAITLINE, line(s) + ' at 6 s');
  await until(begun + 9500);
  s = await S(p);
  note('P3: the clock started ' + ((begun - tapped) / 1000).toFixed(1) + ' s after Play; the speed line is looked for 9.5 s after that');
  const look = await fastLook(p);
  check('P3', 'after 8 s untouched, lemmings out, 1x: the line says it', s.say === WAITLINE && s.dom.lineShown, line(s) + ' 9.5 s after the clock started, ' + s.lems.length + ' out');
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
  await C.wait(800); await C.ready(p);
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
  check('P4', 'Pause stops the game and shows the bar, no word "Paused"', s.paused && !!s.dom.bar && !/Paused/i.test(s.dom.barText) && !!s.dom.resume, 'paused ' + s.paused + ', bar "' + s.dom.barText + '"');
  await barOnly(p, 'the pause bar at ' + opt.size);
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
  const q = await C.openPage(env, '360x640', {level: 'dig-down', dpr: 1}); pages.push(q); current = q;
  await P.press(q, '#pause');
  await barOnly(q, 'the pause bar at 360x640');
});
// P4, J6: exactly its buttons, on one line, and no words but theirs
async function barOnly(p, where) {
  const r = await barLook(p);
  const want = ['resume', ...(W26 ? ['sound'] : []), ...(opt.home ? ['homePause'] : [])];
  const got = (await C.tappables(p, 'pauseBar')).map((e) => e.id);
  const mids = r.bs.map((b) => (b.y + b.b) / 2);
  check('P4', where + ': ' + want.map((i) => '#' + i).join(', ') + ' and nothing else (no switch, no words), on one line', sameList(got, want) && !r.text.replace(/Resume|All games/g, '').trim() && !!mids.length && Math.max(...mids) - Math.min(...mids) <= 4 && r.h <= 64 && r.x >= -0.5 && r.r <= r.w + 0.5 && r.bs.every((b) => b.x >= -0.5 && b.r <= r.w + 0.5 && b.b - b.y <= 56), 'buttons ' + got + ', words "' + r.text + '", bar ' + Math.round(r.h) + ' high, ' + Math.round(r.x) + '-' + Math.round(r.r) + ' of ' + r.w);
}

scenario('P5', 'dig-down', async () => {
  for (const name of PART.levels) {
    const small = [];
    let n = 0;
    for (const size of Object.keys(C.SIZES)) {
    const p = await C.openPage(env, size, {level: name, dpr: 1, play: false}); pages.push(p);
    for (const id of ['prev', 'next']) {
      const r = await p.evaluate((i) => { const b = document.getElementById(i).getBoundingClientRect(); const hit = [[2, b.height / 2], [b.width - 2, b.height / 2], [b.width / 2, 2], [b.width / 2, b.height - 2], [b.width / 2, b.height / 2]].every(([dx, dy]) => document.elementFromPoint(b.left + dx, b.top + dy)?.closest('button')?.id === i); return [b.width, b.height, b.left >= 0 && b.right <= innerWidth, hit]; }, id);
      n++;
      if (r[0] < 43.9 || r[1] < 43.9 || !r[2] || !r[3]) small.push(size + ' ' + name + ' #' + id + ' ' + r[0].toFixed(0) + 'x' + r[1].toFixed(0) + (r[3] ? '' : ' (partly covered)'));
    }
    await p.shut();
  }
    check('P5', name + ': both level arrows are at least 44 x 44 at three sizes (' + n + ' looked at)', !small.length, small.slice(0, 6).join('; '));
  }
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
// 2.4: a tap that lands on a guard goes to the guard, whatever is in hand and whoever stands by it
scenario('L1b', 'stand-guard', async () => {
  for (const [held, on] of [['guard', 'guard'], ['guard', 'walker'], ['tunnel', 'walker']]) {
    const p = await open('stand-guard');
    const g = await placeGuard(p);
    const w = await P.when(p, 'L.find((b) => b.id !== ' + g + ' && b.state === "walk" && Math.abs(b.y - G.lems[' + g + '].y) < 4 && Math.abs(b.x - G.lems[' + g + '].x) < 9)?.id', 60, 'a walker up against the guard', 0.05);
    await P.pressJob(p, held);
    const s = await S(p), G0 = C.bodyXY(s, s.lems.find((b) => b.id === g)), W0 = C.bodyXY(s, s.lems.find((b) => b.id === w));
    const gap = Math.abs(G0[0] - W0[0]);
    const r = await P.act(p, () => C.tapAt(p, ...(on === 'guard' ? G0 : W0)));
    const what = held + ' in hand, walker ' + gap.toFixed(0) + ' px from the guard, tap on the ' + on;
    check('G1', what + ': the guard is chosen, nothing given or spent, the job stays', r.after.chosen?.id === g && hasKind(r, 'guardChosen') && r.answers[0].id === g && counts(r.after) === counts(r.before) && r.after.job === held && (await P.lem(p, w)).state === 'walk' && (await P.lem(p, g)).state === 'guard', r.kind + ' ' + JSON.stringify(r.answers) + ', chosen ' + r.after.chosen?.id + ', ' + counts(r.after) + ', job ' + r.after.job + ', walker ' + (await P.lem(p, w)).state);
    check('G1', what + ': the line says "' + GUARDLINE + '"', r.after.say === GUARDLINE && r.after.dom.lineShown, line(r.after));
    const red = (await ringOn(p, g)).near.filter((x) => isRed(x.full));
    check('G1', what + ': no red "no" on it', !red.length, red.length + ' red ring(s)');
    await p.shut();
  }
  // a lone guard, with a job in hand that it cannot take
  const p = await open('stand-guard');
  const g = await placeGuard(p);
  await C.step(p, 6); await alone(p, g);
  await P.pressJob(p, 'tunnel');
  const s = await S(p);
  const r2 = await P.tapLem(p, g);
  check('L2', 'a lone guard tapped with Tunnel in hand: nothing given, the job stays', counts(r2.after) === counts(s) && r2.after.job === 'tunnel', counts(r2.after) + ', job ' + r2.after.job);
  const red = (await ringOn(p, g)).near.filter((x) => isRed(x.full));
  check('G1', 'and only G1 shows: chosen, its own line, kind guardChosen, no red "no"', r2.after.chosen?.id === g && r2.after.say === GUARDLINE && hasKind(r2, 'guardChosen') && !red.length, 'chosen ' + r2.after.chosen?.id + ', ' + r2.kind + ', line ' + line(r2.after) + ', red rings ' + red.length);
  const r3 = await P.tapLem(p, g);
  check('G2', 'a second tap releases it, with a job in hand', (await P.lem(p, g)).state !== 'guard' && hasKind(r3, 'release') && r3.after.say === 'Walking on.', r3.kind + ', ' + (await P.lem(p, g)).state + ', line ' + line(r3.after));
});
// L1 between two walkers: the one tapped has its glider already, the other beside it gets the next one
scenario('L1c', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'L.filter((b) => b.state === "walk" && b.y > 280 && b.y < 330).length >= 4', 60, 'four pacing the upper gallery', 0.25);
  await P.pressJob(p, 'glide');
  const first = await P.when(p, 'L.find((b) => b.state === "walk" && b.y > 280 && b.y < 330 && b.x > 60)?.id');
  await P.tapLem(p, first);
  const w = await P.when(p, 'L.find((b) => b.id !== ' + first + ' && b.state === "walk" && !b.glide && Math.abs(b.y - G.lems[' + first + '].y) < 4 && Math.abs(b.x - G.lems[' + first + '].x) < 9)?.id', 60, 'two walkers together, one with a glider', 0.05);
  const s = await S(p), a = C.bodyXY(s, s.lems.find((b) => b.id === first));
  const r = await P.act(p, () => C.tapAt(p, ...a));
  check('L1', 'two together: tapping the one that cannot take it gives the job to the other', (await P.lem(p, w)).glide && hasKind(r, 'give') && r.answers[0].id === w, r.kind + ' ' + JSON.stringify(r.answers) + ', other has glider ' + (await P.lem(p, w)).glide + ', line ' + line(r.after));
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
  const s1 = await S(p);
  await P.pressJob(p, 'glide');
  const r1 = await P.tapLem(p, g);
  check('G1', 'Glide in hand, a guard that has its glider already: the tap chooses the guard, nothing spent', hasKind(r1, 'guardChosen') && r1.after.chosen?.id === g && counts(r1.after) === counts(s1), r1.kind + ', chosen ' + r1.after.chosen?.id + ', ' + counts(r1.after));
  await C.step(p, 7);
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
  // 2.5: once the game is also stuck the card says G4's words and the line is hidden; until then the line says them
  const once = (z) => (z.dom.card?.kind === 'stuck' ? z.dom.card.cardText === ONLYGUARD && !z.dom.lineShown && z.drawn?.line === null : !z.dom.card && z.say === ONLYGUARD && z.dom.lineShown);
  const saw = (z) => 'stuck ' + z.stuck + ', card ' + JSON.stringify(z.dom.card?.cardText) + ', line "' + z.say + '", line shown ' + z.dom.lineShown + ', drawn ' + JSON.stringify(z.drawn?.line);
  check('G4', 'the words "' + ONLYGUARD + '" show once, in the line or (stuck) on the card', once(s), saw(s));
  await C.step(p, 10); s = await S(p);
  check('W1', 'they are still there 10 s later', once(s), saw(s));
  await C.until(p, 'G.stuck ? true : null', 100, 0.25); await C.step(p, 0.3); s = await S(p);
  check('S1', 'left alone with only the guard, the game is stuck in the end and the card is up', s.stuck && s.dom.card?.kind === 'stuck', saw(s));
  if (s.dom.card) {
    check('S1', "(2.5) with only guards left the stuck card says G4's words in place of its own", s.dom.card.cardText === ONLYGUARD && !/No way on|Or tap a guard/.test(s.dom.card.text), s.dom.card.text);
    check('S1', '(2.5) and the line is hidden while the card is up', !s.dom.lineShown && s.drawn?.line === null, saw(s));
    await cardOnly(p, 'S1', "the stuck card with G4's words, the mark reached", ['Start again', 'Finish here']);
    const n = await p.evaluate(() => (document.body.innerText.match(/Only your guard is left/g) ?? []).length);
    check('S1', 'the sentence is on the screen exactly once', n === 1, n + ' times');
  }
  const m = s.drawn?.guardMarks?.[0];
  check('G5', 'while only guards are left the mark is bright', !!m && m.bright === true, JSON.stringify(s.drawn?.guardMarks));
  if (m) {
    const shots = new Set();
    for (let k = 0; k < 10; k++) { await C.step(p, 0.23); shots.add(await p.screenshot({clip: {x: Math.max(0, m.x - 3), y: Math.max(0, m.y - 3), width: m.w + 6, height: m.h + 6}, encoding: 'base64'})); }
    check('G5', 'the bright mark pulses (its picture changes over 2.3 s)', shots.size > 2, shots.size + ' different pictures of it');
  }
  const g = s.lems.find((b) => b.state === 'guard').id, looks = [];
  for (let k = 0; k < 10; k++) { await C.step(p, 0.17); looks.push((await ringOn(p, g)).near.map((x) => [x.r.toFixed(1), x.alpha.toFixed(2), x.lw.toFixed(2), x.full].join('/')).join(' ')); }
  check('G4', "the guard's ring pulses", looks.some((x) => x) && new Set(looks).size > 2, new Set(looks).size + ' different looks: ' + [...new Set(looks)].slice(0, 3).join(' ; '));
  await P.releaseGuard(p, g);
  await C.step(p, 0.3); s = await S(p);
  check('S1', 'the guard released: the card goes and the line is back ("Walking on.")', !s.dom.card && s.say === 'Walking on.' && s.dom.lineShown, 'card ' + s.dom.card?.kind + ', line "' + s.say + '", shown ' + s.dom.lineShown);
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
async function cardChecks(p, s, guard, passed = false, head = 'No way on from here.') {
  const c = s.dom.card;
  check('S1', 'the stuck card says "' + head + '"' + (guard ? ' (guard standing)' : ''), stuckCard(s) && c.text.includes(head), c ? c.kind + ': ' + c.text : 'no card; G.stuck ' + s.stuck);
  if (!c) return;
  await cardOnly(p, 'S1', 'the stuck card ' + (passed ? 'after the pass mark' : 'before the pass mark'), passed ? ['Start again', 'Finish here'] : ['Start again']);
  check('S1', 'its first button is "Start again"', c.a === 'Start again', '"' + c.a + '"');
  check('S1', guard ? 'with a guard it adds "Or tap a guard twice to send it walking."' : 'with no guard it says nothing about guards', guard === c.text.includes('Or tap a guard twice to send it walking.'), c.text);
  check('S3', passed ? 'once the pass mark is reached it has a second button, "Finish here", on the card' : 'before the pass mark it has no "Finish here"', passed ? s.dom.finishOnCard === true && s.dom.finishText === 'Finish here' && s.dom.finishCount === 1 : s.dom.finishCount === 0, '#finish shown ' + s.dom.finishCount + ', on the card ' + s.dom.finishOnCard + ', "' + s.dom.finishText + '"');
  check('S1', 'it sits just above the job bar', s.dom.trayRect && c.rect.b <= s.dom.trayRect.y + 2 && s.dom.trayRect.y - c.rect.b < 90 && c.rect.y > s.inner[1] * 0.45, 'card ' + Math.round(c.rect.y) + '-' + Math.round(c.rect.b) + ', tray top ' + Math.round(s.dom.trayRect?.y));
}
scenario('S1', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'G.stuck', 120, 'an idle Dig Down to be stuck', 0.5);
  await C.step(p, 6);
  let s = await S(p);
  check('S1', '(2.8) stuck with Digs still to give: no card', s.stuck && !s.dom.card && s.card === null && s.counts.dig > 0, 'stuck ' + s.stuck + ', card ' + s.dom.card?.kind + ', ' + counts(s));
  const digs = s.counts.dig;
  await P.emptyTray(p); await C.step(p, 4.6);
  s = await S(p);
  check('S1', '(2.8) nothing to give for 4.6 s: still no card', s.stuck && !s.dom.card, 'stuck ' + s.stuck + ', card ' + s.dom.card?.kind);
  await C.step(p, 1.2);
  s = await S(p);
  await cardChecks(p, s, false);
  const lemy = await C.hit(p, s.inner[0] / 2, s.inner[1] * 0.4);
  const r = await P.tapLem(p, s.lems[0].id);
  check('S1', 'the card does not block taps on the level', lemy.what === 'level' && r.after.chosen?.id === s.lems[0].id, 'middle of the screen is ' + lemy.what + ', tap gave ' + r.kind);
  await P.tapLem(p, s.lems[0].id);              // let go of it
  await p.evaluate((n) => { window.__demo.counts.dig = n; }, digs); await C.step(p, 0.4);
  s = await S(p);
  check('S1', '(2.8) a job can be given again: the card goes, stuck or not', s.stuck && !stuckCard(s), 'stuck ' + s.stuck + ', card ' + s.dom.card?.kind);
  await P.giveJob(p, 'dig', await P.onSnow(p));
  await C.step(p, 0.2);
  s = await S(p);
  check('S1', 'the card goes as soon as the game is no longer stuck', !s.stuck && !stuckCard(s), 'G.stuck ' + s.stuck + ', card ' + s.dom.card?.kind);
});
// S1, G5 (2.8). The band held between two guards, one before the water and one at the drop, and the player thinking: sending
// either walking would lose lemmings, and a Build is still in the tray. The first guard goes on lemming 0 at the water's edge,
// the second where the level's own solution puts its guard.
const marksOf = (s) => (s.drawn?.guardMarks ?? []).map((m) => m.id + (m.bright ? ' bright' : ' faint')).join(', ');
const faint = (s, n) => s.drawn?.guardMarks?.length === n && s.drawn.guardMarks.every((m) => !m.bright);
const SENTENCE = 'Or tap a guard twice to send it walking.';
async function holdBand(p, level, x0, x1) {
  const a = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.dir > 0 && b.x >= ' + x0 + ' && b.x < ' + x1 + ')?.id', 60, 'lemming 0 before the water', 1 / 30);
  if (!(await P.giveJob(p, 'guard', a))) throw new Error('the guard before the water was not taken');
  await P.solve(p, level, {only: ['guard'], stop: 'window.__done.guard', inc: 1 / 30});
  const s = await S(p), b = s.lems.find((x) => x.state === 'guard' && x.id !== a)?.id;
  if (b === undefined) throw new Error('the guard at the drop was not set');
  return [a, b];
}
for (const [tag, level, x0, x1] of [['S1h', 'hold-the-line', 312, 322], ['S1i', 'long-way-round', 196, 208], ['S1j', 'home-before-dark', 196, 208]]) scenario(tag, level, async () => {
  const p = await open(level);
  const [, drop] = await holdBand(p, level, x0, x1);
  await C.step(p, 0.3);
  let s = await S(p);
  check('G5', level + ': the guard just set at the drop has a bright mark', s.drawn?.guardMarks?.find((m) => m.id === drop)?.bright === true, marksOf(s));
  await C.step(p, 30);
  s = await S(p);
  check('S1', level + ': set up: two guards, nobody lost, stuck after 30 s, a job still to give', s.stuck && s.lost === 0 && s.lems.filter((b) => b.state === 'guard').length === 2 && s.counts.build > 0, P.describe(s) + ', stuck ' + s.stuck + ', ' + counts(s));
  check('S1', level + ': (2.8) no card while a job can be given', !s.dom.card && s.card === null, 'card ' + s.dom.card?.kind + ' ' + s.dom.card?.text);
  check('G5', level + ': (2.8) both marks faint: sending either walking would lose lemmings', faint(s, 2), marksOf(s));
  await P.emptyTray(p); await C.step(p, 6);
  s = await S(p);
  check('S1', level + ': (2.8) nothing left to give: the card says "No way on from here." and not a word of the guards', stuckCard(s) && s.dom.card.cardText === 'No way on from here.', s.dom.card ? s.dom.card.cardText : 'no card, stuck ' + s.stuck);
  check('G5', level + ': (2.8) and both marks stay faint', faint(s, 2), marksOf(s));
  const went = await P.releaseGuard(p, drop);
  check('S1', level + ': (2.8) the player may still send it: two taps and it walks', went, 'state ' + (await P.lem(p, drop))?.state);
  await C.step(p, 20);
  s = await S(p);
  check('S1', level + ': and the walk the card did not ask for does lose lemmings', s.lost > 0, P.describe(s) + ', lost ' + s.lost);
});
// (1c) the pass mark reached, two left out (a walker and a guard) with no way on, and a Tunnel in the tray that the walker
// would take: the card comes all the same, as soon as the game is stuck, in other words, and "Finish here" ends the level
const ANYWHERE = 'Nobody is getting anywhere.';
scenario('S3c', 'stand-guard', async () => {
  let p = await open('stand-guard');
  await P.stuckPassed(p);
  let s = await S(p);
  check('S1', '(1c) passed and stuck with a Tunnel still to give: the card is up at once, "' + ANYWHERE + '" and the sentence about the guard', stuckCard(s) && s.dom.card.text.includes(ANYWHERE) && s.dom.card.text.includes(SENTENCE) && !s.dom.card.text.includes('No way on') && s.counts.tunnel === 1 && s.lems.length === 2, (s.dom.card?.text ?? 'no card') + ', ' + counts(s) + ', out ' + s.lems.length);
  await cardOnly(p, 'S1', '(1c) the card with a job still to give', ['Start again', 'Finish here']);
  await p.evaluate(() => { window.__demo.counts.tunnel = 0; }); await C.step(p, 6);
  s = await S(p);
  check('S1', '(1c) nothing left to give: the same card says "No way on from here." with "Finish here"', stuckCard(s) && s.dom.card.text.includes('No way on from here.') && !s.dom.card.text.includes(ANYWHERE) && s.dom.finishOnCard === true, s.dom.card?.text ?? 'no card');
  await p.evaluate(() => { window.__demo.counts.tunnel = 1; });
  for (let k = 0; k < 40 && !(await S(p)).dom.card?.text.includes(ANYWHERE); k++) await C.step(p, 0.3);
  s = await S(p);
  check('S1', '(1c) a job possible again: "' + ANYWHERE + '" again, the card never gone', stuckCard(s) && s.dom.card.text.includes(ANYWHERE) && s.dom.finishOnCard === true, s.dom.card?.text ?? 'no card');
  const home = s.home;
  const r = await P.press(p, '#finish');
  await P.endUp(p); s = await S(p);
  check('S3', '(1c) "Finish here" ends the level with the result so far', r.after.over && r.after.home === home && !!s.dom.end && s.dom.end.all.includes(home + ' of 10 home.'), 'over ' + r.after.over + ', ' + s.dom.end?.all);
  // the walker would indeed take it: the same state again, and the Tunnel tried on it as it paces
  p = await open('stand-guard');
  await P.stuckPassed(p);
  const w = (await S(p)).lems.find((b) => b.state === 'walk').id;
  let took = false;
  for (let k = 0; k < 40 && !took; k++) { took = await P.giveJob(p, 'tunnel', w); if (!took) await C.step(p, 0.3); }
  s = await S(p);
  check('S1', '(1c) the walker does take the Tunnel, and with that the card goes', took && !stuckCard(s), 'taken ' + took + ', card ' + s.dom.card?.kind + ', stuck ' + s.stuck);
});
// (b) Stand Guard after the tunnel: both guards standing, a walker penned below, and nothing left that can be given (the
// Tunnel left over is taken away through the game state): the sentence, and both marks bright
scenario('S1s', 'stand-guard', async () => {
  const p = await open('stand-guard');
  await P.stuckPassed(p, {held: true, at: 7});
  await p.evaluate(() => { window.__demo.counts.tunnel = 0; }); await C.step(p, 6);
  let s = await S(p);
  check('S1', '(2.8) nothing can be given and both guards are safe: "No way on from here." and "' + SENTENCE + '"', stuckCard(s) && s.dom.card.text.includes('No way on from here.') && s.dom.card.text.includes(SENTENCE) && !s.passed && s.lems.filter((b) => b.state === 'guard').length === 2 && s.lems.length === 3, (s.dom.card?.text ?? 'no card') + ', ' + counts(s) + ', out ' + s.lems.length);
  check('G5', '(2.8) and both marks are bright', s.drawn?.guardMarks?.length === 2 && s.drawn.guardMarks.every((m) => m.bright), marksOf(s));
  const first = s.lems.filter((b) => b.state === 'guard').sort((a, b) => a.y - b.y)[0].id, lost = s.lost;
  await P.releaseGuard(p, first); await C.step(p, 40);
  s = await S(p);
  check('S1', '(2.8) and sending one walking, as it asks, loses nobody', s.lost === lost, 'lost ' + lost + ' -> ' + s.lost);
});
// the level's own opening, Build and one Guard: the walk is deadly while the stair goes over and harmless once the band is across
scenario('S1k', 'long-way-round', async () => {
  const p = await open('long-way-round');
  await P.solve(p, 'long-way-round', {only: ['build', 'guard'], stop: 'window.__done.guard', inc: 1 / 30});
  const g = (await S(p)).lems.find((b) => b.state === 'guard').id;
  await C.step(p, 30);
  let s = await S(p);
  check('S1', 'Build and Guard and then nothing for 30 s: no card, the mark faint', !s.dom.card && faint(s, 1), 'card ' + s.dom.card?.kind + ', ' + marksOf(s));
  await P.when(p, 'G.stuck', 90, 'the band to be stuck', 0.5); await C.step(p, 6);
  s = await S(p);
  check('S1', '(2.8) stuck with a Tunnel to give: no card', s.stuck && !s.dom.card, 'stuck ' + s.stuck + ', card ' + s.dom.card?.kind);
  check('G5', '(2.8) the band is across, so the guard is safe to send: its mark is bright while stuck', s.drawn?.guardMarks?.[0]?.bright === true, marksOf(s));
  // three taken out through the game state, so that too many are lost with the guard still safe
  await p.evaluate(() => { const G = window.__demo; let n = 0; for (const b of G.lems) if (n < 3 && b.alive && b.state === 'walk') { b.alive = false; b.state = 'dead'; G.lost++; n++; } });
  await C.step(p, 2);
  s = await S(p);
  check('G5', '(2.8) hopeless with a guard that is safe to send: its mark is bright', s.hopeless === true && s.drawn?.guardMarks?.[0]?.bright === true, 'hopeless ' + s.hopeless + ', ' + marksOf(s));
  await P.releaseGuard(p, g); await C.step(p, 60);
  s = await S(p);
  check('S1', '(2.8) and sent walking it loses nobody', s.lost === 3, 'lost ' + s.lost);
});
// G4 (2.8) where the walk is deadly: only the two guards left (the others counted home through the game state), neither safe
scenario('G4b', 'long-way-round', async () => {
  const p = await open('long-way-round');
  const ids = await holdBand(p, 'long-way-round', 196, 208);
  await P.when(p, 'G.spawned >= G.level.total', 60, 'the whole band out', 0.25);
  await C.step(p, 5);
  await p.evaluate(() => { const G = window.__demo; for (const b of G.lems) if (b.alive && b.state !== 'guard') { b.alive = false; b.state = 'exit'; G.home++; } });
  await C.step(p, 5);
  let s = await S(p);
  check('G4', 'set up: only the two guards are out', s.guardsOnly && s.lems.length === 2 && s.lost === 0, P.describe(s));
  check('G4', '(2.8) neither is safe to send walking: the line does not ask for it', s.say !== ONLYGUARD && s.drawn?.line !== ONLYGUARD, line(s));
  const rings = [];
  for (let k = 0; k < 6; k++) { await C.step(p, 0.17); for (const id of ids) rings.push(...(await ringOn(p, id)).near.map((x) => x.r.toFixed(1))); }
  check('G4', '(2.8) and no ring pulses on either', !rings.length, rings.length + ' rings seen: ' + rings.slice(0, 5).join());
  check('G5', '(2.8) both marks faint', faint(await S(p), 2), marksOf(await S(p)));
  await P.when(p, 'G.stuck', 90, 'stuck', 0.5); await C.step(p, 6);
  s = await S(p);
  check('S1', '(2.8) the stuck card says only "No way on from here." and offers "Finish here"', stuckCard(s) && s.dom.card.cardText === 'No way on from here.' && s.dom.finishOnCard === true, (s.dom.card?.text ?? 'no card') + ', finish ' + s.dom.finishOnCard);
});
scenario('S2', 'dig-down', async () => {
  const p = await open('dig-down');
  const mark = async () => p.evaluate(() => { const e = document.getElementById('cHome'); if (!e) return null; const c = e.parentElement, a = getComputedStyle(e), b = getComputedStyle(c); return [e.className, c.className, a.color, b.color, b.backgroundColor, b.borderColor, e.textContent.replace(/\d+/, 'n')].join('|'); });
  const passOnScreen = (s) => /(\b8\b|\beight\b)/i.test(s.dom.chips.replace(s.dom.timeText, ''));
  let s = await S(p);
  check('S2', 'the pass mark is on screen at the start', passOnScreen(s), 'top of screen reads "' + s.dom.chips + '"');
  check('T7', 'G.hopeless is false and G.drawn has its fields', s.hopeless === false && Array.isArray(s.drawn?.guardMarks) && Array.isArray(s.drawn?.rising) && typeof s.drawn?.chips === 'number' && 'arrow' in s.drawn && 'burrow' in s.drawn && 'line' in s.drawn, 'hopeless ' + s.hopeless + ', drawn ' + JSON.stringify(s.drawn));
  const before = await mark();
  await P.solve(p, 'dig-down', {stop: 'G.home >= 7'});
  await P.when(p, 'G.home >= 7', 150, 'seven home', 0.25);
  s = await S(p);
  check('S3', 'no Finish button before the pass mark', s.dom.finishCount === 0 && !s.passed, 'finish shown at home ' + s.home);
  await P.when(p, 'G.passed', 60, 'the pass mark', 0.05);
  s = await S(p);
  check('S2', 'the line says "' + PASSLINE + '"', s.say === PASSLINE && s.dom.lineShown && s.drawn?.line === PASSLINE, line(s) + ', drawn ' + JSON.stringify(s.drawn?.line));
  check('S2', 'there is no Finish button in play', s.dom.finishCount === 0 && !s.stuck, s.dom.finishCount + ' #finish visible');
  check('S2', 'the home counter shows the mark is passed', (await mark()) !== before, 'counter looks as before: ' + s.dom.homeText);
  check('S2', 'the pass mark is still on screen', passOnScreen(s), '"' + s.dom.chips + '"');
  const said = await p.evaluate((want) => { const G = window.__demo; let n = 1, last = G.say, early = false, shown = 0; for (let t = 0; t < 120 && !G.over; t += 0.1) { window.__qaStep(0.1); if (G.say === want && last !== want) n++; last = G.say; const e = document.getElementById('finish'); if (e && e.getBoundingClientRect().width > 1 && !G.stuck) shown++; } return {n, shown, over: G.over, home: G.home, lost: G.lost, out: G.lems.filter((b) => b.alive && b.state !== 'dead').length}; }, PASSLINE);
  check('S2', 'and says it once (not again when the next gets home)', said.n === 1, said.n + ' times');
  check('S2', 'no Finish button appears while the rest come in', said.shown === 0, 'seen in ' + said.shown + ' looks');
  s = await S(p);
  check('S3', 'the level goes on past the pass mark and ends when the last one is home', said.over && said.home === 10 && said.out === 0, JSON.stringify(said));
});
scenario('S3', 'stand-guard', async () => {
  const p = await open('stand-guard');
  await P.stuckPassed(p);
  await C.step(p, 0.3);
  let s = await S(p);
  check('S3', 'passed and stuck with lemmings out: the level is not over', !s.over && s.stuck && s.passed && s.home >= 8, P.describe(s));
  await cardChecks(p, s, true, true, ANYWHERE);          // (2.8, 1c) the Tunnel left over could still be given to the walker
  const home = s.home;
  const r = await P.press(p, '#finish');
  const up = await P.endUp(p);
  check('S3', '"Finish here" ends the level with the result so far', r.after.over && r.after.home === home && up && hasKind(r, 'button') && r.answers[0].id === 'finish', 'over ' + r.after.over + ', ' + r.kind + ' ' + JSON.stringify(r.answers));
  await P.endUp(p); s = await S(p);
  check('S4', 'passed with some left behind: "' + home + ' of 10 home."', !!s.dom.end && s.dom.end.all.includes(home + ' of 10 home.'), s.dom.end?.all);
  await P.endUp(p);
  await cardOnly(p, 'S4', 'the end card after "Finish here"', ['Next level', 'Play again', ...HOME], 'end');
  check('S3', '#finish is gone with the stuck card', s.dom.finishCount === 0, s.dom.finishCount + ' visible');
});
scenario('S3b', 'level1', async () => {
  // #finish exists nowhere else: every other state of the page
  const bad = [];
  const look = async (p, where) => { const s = await S(p); if (s.dom.finishCount) bad.push(where); };
  let p = await open('dig-down', {play: false}); await C.step(p, 0); await look(p, 'start card');
  await C.tapSel(p, '#cardA'); await look(p, 'playing');
  await P.press(p, '#pause'); await look(p, 'pause bar'); await P.press(p, '#resume');
  await P.giveJob(p, 'dig', await P.onSnow(p)); await P.press(p, '#again'); await look(p, 'leave card'); await P.press(p, '#cardB');
  p = await open('dig-down', {play: false}); await showMe(p); await C.step(p, 30); await look(p, 'watching');
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25); await look(p, 'watched card');
  p = await open('dig-down'); await P.solve(p, 'dig-down', {stop: 'G.passed'}); await P.when(p, 'G.passed', 150); await look(p, 'passed, playing');
  await P.press(p, '#pause'); await look(p, 'passed, paused');
  p = await open('dig-down'); await P.emptyTray(p); await P.stuckUp(p, 150); await look(p, 'stuck card before the pass mark');
  check('S3', '"Finish here" is nowhere but on a stuck card after the pass mark', !bad.length, 'seen on: ' + bad.join(', '));
});
scenario('S4', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.nine(p);
  await P.when(p, 'G.home >= 8', 120, 'eight home', 0.1);
  let s = await S(p);
  check('S3', 'pass mark reached and one lost or about to be: not over while any is out', !s.over || (s.home + s.lost === 10), P.describe(s));
  await P.runOut(p); await P.endUp(p);
  s = await S(p);
  check('R5', 'the level ended only when nobody was left out', s.over && s.lems.filter((b) => b.state !== 'dead').length === 0 && s.home + s.lost === 10, P.describe(s) + ', ' + s.lems.length + ' out');
  check('S4', 'one lost: the end card says "9 of 10 home."', !!s.dom.end && s.dom.end.all.includes('9 of 10 home.'), P.describe(s) + ' | ' + s.dom.end?.all);
  await cardOnly(p, 'S4', 'the end card, 9 of 10', ['Next level', 'Play again', ...HOME], 'end');
  check('W2', 'no opening words or hint on that end card', !(await levelWords(p, 'soft-landing')).length, (await levelWords(p, 'soft-landing')).join(' | '));
});
scenario('S4b', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.solve(p, 'dig-down');
  await P.runOut(p); await P.endUp(p);
  const s = await S(p);
  check('S4', 'all home: "All ten home!"', s.over && s.home === 10 && s.dom.end?.title === 'All ten home!', P.describe(s) + ' | ' + s.dom.end?.title);
  await cardOnly(p, 'S4', 'the end card, all ten home', ['Next level', 'Play again', ...HOME], 'end');
  check('W2', 'no opening words or hint on that end card', !(await levelWords(p, 'dig-down')).length, (await levelWords(p, 'dig-down')).join(' | '));
  let r = await P.press(p, '#endAgain');
  check('A3', 'Play again on the end card does not ask', !r.after.over && r.after.time < 1 && r.after.card !== 'leave', 'card ' + r.after.card + ', time ' + r.after.time);
});
scenario('S4c', 'level1', async () => {
  const p = await open('level1');
  await P.solve(p, 'level1');
  await P.runOut(p, 350); await P.endUp(p);
  const s = await S(p);
  check('S4', 'First Snow, all home: "All ten home!" and, no longer the last level, "Next level"', s.over && s.home === 10 && s.dom.end?.title === 'All ten home!' && s.dom.end?.next === 'Next level', P.describe(s) + ' | ' + JSON.stringify(s.dom.end));
});
const hopelessCard = (s) => s.dom.card && s.dom.card.kind === 'hopeless';
const REASON = /Too many lost\. 8 needed, only (\d+) left\./;
scenario('S5', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.when(p, 'G.lost >= 2', 90, 'two lost', 0.05);
  let s = await S(p);
  check('S5', 'two lost: the mark can still be reached, no card', !s.over && s.hopeless === false && !hopelessCard(s), P.describe(s) + ', hopeless ' + s.hopeless);
  await P.when(p, 'G.lost >= 3', 30, 'the third lost', 0.05);
  await C.step(p, 0.6);
  s = await S(p);
  check('R5', 'the third lost does not end the level: G.hopeless is true and it goes on', !s.over && s.hopeless === true && !s.dom.end, P.describe(s) + ', hopeless ' + s.hopeless + ', end card ' + !!s.dom.end);
  const c = s.dom.card, m = REASON.exec(c?.text ?? '');
  check('S5', 'a card with data-kind "hopeless" says the rules\' reason', hopelessCard(s) && !!m && m[1] === '7', JSON.stringify(c));
  await cardOnly(p, 'S5', 'the too-many-lost card', ['Start again']);
  check('S5', 'it has no "Finish here"', s.dom.finishCount === 0, 'finish ' + s.dom.finishCount);
  check('T1', 'G.card names that card', s.card === 'hopeless' || s.card === 'stuck', 'G.card ' + s.card);
  if (!c) return;
  check('S5', 'it sits just above the job bar, like the stuck card', c.rect.b <= s.dom.trayRect.y + 2 && s.dom.trayRect.y - c.rect.b < 90 && c.rect.y > s.inner[1] * 0.45, 'card ' + Math.round(c.rect.y) + '-' + Math.round(c.rect.b) + ', tray ' + Math.round(s.dom.trayRect.y));
  await P.when(p, 'G.lost >= 4', 30, 'a fourth lost', 0.05); await C.step(p, 0.6); s = await S(p);
  check('R5', 'the card during play keeps "only 7 left" after a further loss (2.5)', REASON.exec(s.dom.card?.text ?? '')?.[1] === '7', s.dom.card?.text + ', lost ' + s.lost);
  const t = s.time; await C.step(p, 1); s = await S(p);
  check('S5', 'play goes on behind it', s.time > t + 0.8 && !s.over && !s.paused, 'time ' + t.toFixed(1) + ' -> ' + s.time.toFixed(1) + ', paused ' + s.paused);
  const id = await P.when(p, walker);
  const r = await P.tapLem(p, id);
  check('S5', 'the card does not block taps on the level', hasKind(r, 'choose') && r.after.chosen?.id === id, r.kind);
  const g = await P.pressJob(p, 'glide');
  check('S5', 'and a job can still be given', hasKind(g, 'give') && g.after.counts.glide === 9, g.kind + ', glide ' + g.after.counts.glide);
  await P.when(p, 'G.over', 150, 'nobody left out', 0.25); await P.endUp(p);
  s = await S(p);
  check('R5', 'it ends, lost, when nobody is left out', s.over && s.home + s.lost === 10 && s.home < 8 && !!s.dom.end, P.describe(s));
  check('R5', 'the reason at the end gives the count as it ended: "... only ' + s.home + ' home." (2.5)', s.endReason === 'Too many lost. 8 needed, only ' + s.home + ' home.' && s.dom.end?.text === s.endReason, 'endReason "' + s.endReason + '", end card "' + s.dom.end?.text + '", home ' + s.home);
  const e = s.dom.end;
  const rest = e ? e.all.replace(s.endReason, ' ').replace(/Play again|All games/g, ' ').trim() : '';
  check('S4', "lost: the rules' reason and nothing else (no hint)", !!e && e.all.includes(s.endReason) && rest.split(/\s+/).filter(Boolean).length <= 5 && !(await levelWords(p, 'soft-landing')).length, 'card: ' + e?.all);
  await cardOnly(p, 'S4', 'lost: the end card (no "Next level")', ['Play again', ...HOME], 'end');
});
scenario('S5b', 'stand-guard', async () => {
  // too many lost AND stuck: three drown, then a guard pens the rest
  const p = await open('stand-guard');
  await P.when(p, 'G.lost >= 3', 90, 'three drowned', 0.05);
  const g = await P.when(p, 'L.find((b) => b.state === "walk" && b.dir > 0 && b.y > 420 && b.x > 330)?.id', 30, 'a walker heading for the water', 0.05);
  await P.giveJob(p, 'guard', g);
  await P.when(p, 'G.stuck', 90, 'stuck as well', 0.25); await C.step(p, 0.5);
  let s = await S(p);
  check('S5', 'hopeless and stuck: the hopeless card is the one shown', s.hopeless === true && s.stuck && hopelessCard(s) && REASON.test(s.dom.card.text), 'hopeless ' + s.hopeless + ', stuck ' + s.stuck + ', card ' + JSON.stringify(s.dom.card));
  let r = await P.press(p, '#cardA');
  check('S5', 'its "Start again" starts the level again without asking', r.after.time < 1 && r.after.card !== 'leave' && r.after.counts.guard === 2 && r.after.hopeless === false, P.describe(r.after) + ', card ' + r.after.card);
});

// ------------------------------------------------------------------ starting, watching, leaving
scenario('A1', 'dig-down', async () => {
  for (const name of PART.levels) {
    const p = await open(name, {play: false});
    await C.step(p, 0);
    const s = await S(p), L = C.LEVEL[name], c = s.dom.card;
    const no = C.numberOf(L), need = c && /\b(8|eight)\b/i.test(c.text.replace('Level ' + no, ''));
    check('A1', name + ': opens on a start card with number, name and pass mark', c?.kind === 'start' && c.text.includes('Level ' + no) && c.text.includes(L.text.name) && need, c ? c.kind + ': ' + c.text : 'no card');
    await cardOnly(p, 'A1', name + ': the start card', startButtons());
    const rest = (c?.text ?? '').replace('Level ' + no, ' ').replace(L.text.name, ' ').replace(/Play|All games/g, ' ').trim().split(/\s+/).filter((w) => /\w/.test(w));
    const buttons = await p.evaluate(() => [...document.querySelectorAll('#card button, #card a')].filter((e) => e.getBoundingClientRect().width > 1).length);
    check('A1', name + ': nothing else on it (the pass mark in a few words, and its buttons)', !!c && rest.length <= 9 && buttons === startButtons().length, 'other words (' + rest.length + '): "' + rest.join(' ') + '", buttons ' + buttons);
    check('W2', name + ': no opening words or hint on the start card', !(await levelWords(p, name)).length, (await levelWords(p, name)).join(' | '));
    await C.step(p, 6);
    const t = await S(p);
    check('A1', name + ': paused and nothing plays itself', s.paused && !t.auto && t.time === 0, 'paused ' + s.paused + ', after 6 s: time ' + t.time.toFixed(1) + ', auto ' + t.auto);
    await C.tapSel(p, '#cardA'); await C.step(p, 0);
    const u = await S(p);
    check('W1', name + ': after Play the line is empty and hidden (no idle line)', hidden(u) && !u.dom.lineShown, 'G.say "' + u.say + '", drawn ' + JSON.stringify(u.drawn?.line));
    await C.step(p, 6);
    check('W2', name + ': 6 s into play no opening words or hint', !(await levelWords(p, name)).length, (await levelWords(p, name)).join(' | '));
    await p.shut();
  }
  if (!PART.whole) return;
  const q = await open('level1', {noLevel: true, qa: false, play: false});
  await C.wait(3000);
  const s = await S(q);
  check('A1', 'first level of a visit (real time): start card, not playing itself', s.dom.card?.kind === 'start' && s.time === 0 && !s.auto, 'card ' + s.dom.card?.kind + ', time ' + s.time.toFixed(1) + ', auto ' + s.auto);
  check('A6', 'the first level of a visit is Dig Down', s.name === 'Dig Down', s.name);
});
scenario('A2', 'dig-down', async () => {
  const p = await open('dig-down', {play: false});
  await showMe(p);
  await C.step(p, 2);
  let s = await S(p);
  const c = s.dom.card;
  await cardOnly(p, 'A2', 'the watching bar', ['Play']);
  check('A2', 'window.__showMe() starts the demo: a bar "Watching. Tap Play to try it yourself." with a Play button', s.auto && c?.kind === 'watching' && c.text.includes('Watching. Tap Play to try it yourself.') && c.a === 'Play', 'auto ' + s.auto + ', card ' + JSON.stringify(c));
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
  await cardOnly(p, 'A2', 'the watched card', ['Play', 'Watch again']);
  await C.tapSel(p, '#cardB'); await C.step(p, 3); s = await S(p);
  check('A2', '"Watch again" plays it again', s.auto && s.time < 10 && s.dom.card?.kind === 'watching', 'auto ' + s.auto + ', time ' + s.time + ', card ' + s.dom.card?.kind);
  await C.tapSel(p, '#cardA'); await C.step(p, 0); s = await S(p);
  check('A2', '"Play" on the bar gives a fresh game of your own', !s.auto && !s.over && s.home === 0 && s.time < 1 && s.counts.dig === 3, P.describe(s) + ', auto ' + s.auto);
});
// 2.5: nothing a player can tap starts the demo; film mode does, and without ?qa=1 the hook (if there at all) does not
scenario('A2b', 'dig-down', async () => {
  const p = await open('dig-down', {qa: false, play: false});
  const had = await p.evaluate(() => { const has = typeof window.__showMe === 'function'; if (has) window.__showMe(); return has; });
  await C.wait(1500);
  let s = await S(p);
  check('A2', 'without ?qa=1 and without film mode window.__showMe starts nothing', !s.auto && s.time === 0 && s.card === 'start', 'hook there: ' + had + ', auto ' + s.auto + ', time ' + s.time + ', card ' + s.card);
  await C.tapAt(p, ...(await C.centre(p, '#cardA'))); await C.wait(3000); s = await S(p);
  check('A2', 'and Play there gives a game of your own, not the demo', !s.auto && Object.values(s.counts).join() === Object.values((await S(await open('dig-down'))).counts).join(), 'auto ' + s.auto + ', counts ' + counts(s));
  const f = await open('dig-down', {film: true});
  const n0 = counts(await S(f));
  await C.film(f, 1); s = await S(f);
  check('A2', 'film mode (?film=1) opens straight into the demo', s.auto === true && s.card !== 'start', 'auto ' + s.auto + ', card ' + s.card);
  await C.film(f, 25); s = await S(f);
  check('A2', 'and __film(dt) moves it on: the demo gives its jobs', s.time > 10 && counts(s) !== n0, 'time ' + s.time.toFixed(1) + ', counts ' + n0 + ' -> ' + counts(s));
});
scenario('A3', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.giveJob(p, 'dig', await P.onSnow(p));
  await C.step(p, 2);
  for (const b of ['#prev', '#next', '#again']) {
    const r = await P.press(p, b), c = r.after.dom.card;
    check('A3', b + ' with a job given asks first', c?.kind === 'leave' && c.text.includes('Leave this game?') && c.a === 'Leave' && c.b === 'Keep playing' && r.after.name === r.before.name && r.after.time === r.before.time, 'level ' + r.after.name + ', time ' + r.after.time.toFixed(1) + ', card ' + JSON.stringify(c));
    if (c?.kind !== 'leave') return;
    if (b === '#prev') await cardOnly(p, 'A3', 'the leave card', ['Leave', 'Keep playing']);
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
  check('A4', 'no button or link at all inside the play area (no Finish in play either)', buttons.length === 0, buttons.join(', '));
});
scenario('A5', 'dig-down', async () => {
  const n = await demoRun(), f = await demoRun('before');
  if (f.on !== 4) note('A5: could not set 4x from the start card (it is covered or ignores the tap), so A5 is trivially met there');
  check('A5', 'the demo plays at its own pace with the button set to 4x before it starts', f.auto && n.moved > 1 && Math.abs(f.moved / n.moved - 1) < 0.05, demoSaw(n, f));
});
scenario('A6', 'dig-down', async () => {
  const p = await open('dig-down', {noLevel: true, play: false});
  const names = [], numbers = [], lesson = [];
  const want = C.LEVELS.map((n) => C.LEVEL[n].text.name);        // T2: the build's levels, however many
  const ten = ['Dig Down', 'Stand Guard', 'Soft Landing', 'Turn Back', 'First Snow', 'Up and Over', 'Hold the Line', 'Two Ways Down', 'The Long Way Round', 'Home Before Dark'];
  check('A6', 'the list (T2) starts with the ten of A6 and the build keeps its order', sameList(want.slice(0, 10), ten.slice(0, want.length)) && sameList(C.LEVELS, C.LISTED.filter((n) => C.LEVELS.includes(n))), C.LEVELS.join(', '));
  const look = async (where) => { const t = await allWords(p); const m = /.{0,30}lesson.{0,30}/i.exec(t); if (m) lesson.push(where + ': "' + m[0] + '"'); };
  for (let k = 0; k < want.length; k++) {
    await C.step(p, 0);
    const s = await S(p), n = s.name; names.push(n);
    numbers.push(/Level (\d+)/.exec(s.dom.card?.text ?? '')?.[1] ?? '?');
    await look(n + ' start card');
    await C.tapSel(p, '#cardA'); await C.step(p, 2); await look(n + ' playing');
    await P.press(p, '#pause'); await look(n + ' paused'); await P.press(p, '#resume');
    if (k === want.length - 1) break;
    await C.tapSel(p, '#next');
    await p.waitForFunction((n) => window.__demo.level && window.__demo.level.text.name !== n && window.__demo.view, {timeout: 60000, polling: 50}, n).catch(() => {});
    await C.ready(p);
  }
  check('A6', 'the levels come in order: ' + want.join(', '), sameList(names, want), names.join(', '));
  const nos = C.LEVELS.map((n) => C.LISTED.indexOf(n) + 1);
  check('A6', 'each is called Level N by its place in the list (' + nos[0] + ' to ' + nos.at(-1) + ')', numbers.join() === nos.join(), numbers.join());
  // A6 does not say whether the arrows stop or go round at the ends (accepted 30 Dec: they go round): either is taken, nothing beyond the last level is not
  await C.tapSel(p, '#next'); await C.wait(1500); await C.ready(p); await C.step(p, 0);
  const after = (await S(p)).name;
  check('A6', 'after the last level the right arrow stops, or goes round to Level 1', after === want.at(-1) || after === want[0], after);
  note('A6: the right arrow on the last level led to ' + after);
  await C.tapSel(p, '#prev'); await C.wait(500); await C.ready(p); await C.step(p, 0);
  await showMe(p); await C.step(p, 3); await look('watching');
  const q = await open('dig-down'); await P.solve(q, 'dig-down'); await P.runOut(q); await P.endUp(q);
  const m = /.{0,30}lesson.{0,30}/i.exec(await allWords(q)); if (m) lesson.push('end card: "' + m[0] + '"');
  check('A6', 'the word "Lesson" is nowhere (words, title, labels)', !lesson.length, lesson.slice(0, 5).join('; '));
});

// the end card's "Next level" all the way from the first level to the last. Each win is set by the test itself (all ten put home), not played:
// the real wins are WIN below
scenario('A6b', 'dig-down', async () => {
  const p = await open('dig-down');
  for (let n = 0; n < C.LEVELS.length; n++) {
    const name = C.LEVEL[C.LEVELS[n]].text.name, no = C.numberOf(C.LEVEL[C.LEVELS[n]]);
    await p.evaluate(() => { const G = window.__demo; G.spawned = G.level.total; G.home = G.level.total; for (const b of G.lems) b.alive = false; window.__qaStep(0.1); });
    await C.step(p, 2); await P.endUp(p);
    const s = await S(p), last = n === C.LEVELS.length - 1;
    check('A6', 'Level ' + no + ' won: ' + (last ? 'no "Next level"' : '"Next level" is offered'), s.name === name && !!s.dom.end && (last ? !s.dom.end.next : s.dom.end.next === 'Next level'), s.name + ', ' + JSON.stringify(s.dom.end));
    if (last || !s.dom.end?.next) break;
    await C.tapSel(p, '#endNext');
    await p.waitForFunction((n) => window.__demo.level.text.name !== n && window.__demo.view, {timeout: 60000, polling: 50}, name);
    await C.ready(p); await C.step(p, 0);
    const t = await S(p), want = C.LEVEL[C.LEVELS[n + 1]].text.name, then = C.numberOf(C.LEVEL[C.LEVELS[n + 1]]);
    check('A6', '"Next level" from Level ' + no + ' leads to Level ' + then + ', ' + want + ', on its start card', t.name === want && t.dom.card?.kind === 'start' && t.dom.card.text.includes('Level ' + then), t.name + ', ' + t.dom.card?.text);
    await C.tapSel(p, '#cardA'); await C.step(p, 0.1);
  }
});
// 2.5: a name too long for the top bar wraps on to two smaller lines and is never cut off. Every name, two phone sizes.
scenario('A6c', 'dig-down', async () => {
  for (const size of ['390x844', '360x640']) for (const name of PART.levels) {
    const p = await C.openPage(env, size, {level: name, dpr: 1, play: false}); pages.push(p); current = p;
    await C.step(p, 0);
    const want = C.LEVEL[name].text.name;
    const t = await p.evaluate((want) => {
      const norm = (x) => x.replace(/\s+/g, ' ').trim();
      const els = [...document.querySelectorAll('body *')].filter((e) => !e.closest('#card,#end') && norm(e.textContent) === want && e.getBoundingClientRect().top < 100 && e.getBoundingClientRect().width > 0);
      const e = els.at(-1); if (!e) return {found: false, top: [...document.querySelectorAll('#title, #top')].map((x) => x.innerText).join(' | ')};
      const g = document.createRange(); g.selectNodeContents(e); const rs = [...g.getClientRects()].filter((r) => r.width > 0.5);
      const lines = new Set(rs.map((r) => Math.round((r.top + r.bottom) / 2 / 4))).size;
      const cut = [];
      for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n), b = n.getBoundingClientRect(); if (c.overflowX !== 'visible' || c.overflowY !== 'visible' || c.textOverflow === 'ellipsis') for (const r of rs) if (r.left < b.left - 0.5 || r.right > b.right + 0.5 || r.top < b.top - 1.5 || r.bottom > b.bottom + 1.5) cut.push('outside ' + (n.id || n.tagName)); }
      for (const r of rs) {
        if (r.left < 0 || r.right > innerWidth || r.top < 0) cut.push('off screen');
        for (const id of ['prev', 'next', 'pause', 'again', 'zoom', 'fast']) { const q = document.getElementById(id); if (!q) continue; const rr = document.createRange(); rr.selectNodeContents(q); const b = (id === 'prev' || id === 'next') ? rr.getBoundingClientRect() : q.getBoundingClientRect(); if (b.width && Math.min(r.right, b.right) - Math.max(r.left, b.left) > 0.5 && Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top) > 1) cut.push('under or over #' + id); }
      }
      const ell = getComputedStyle(e).textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth;
      return {found: true, lines, cut: [...new Set(cut)], ell, px: parseFloat(getComputedStyle(e).fontSize), w: Math.round(Math.max(...rs.map((r) => r.right)) - Math.min(...rs.map((r) => r.left)))};
    }, want);
    check('A6', size + ' "' + want + '" is whole in the top bar, one line or two', t.found && !t.ell && !t.cut.length && t.lines >= 1 && t.lines <= 2, JSON.stringify(t));
    await p.shut();
  }
});

// every level won by real touches, the job button and then the lemming, with its own demo.js saying when and whom
scenario('WIN', 'dig-down', async () => {
  for (const name of PART.levels) {
    const p = await open(name);
    try {
      await P.solve(p, name, {inc: 1 / 30, limit: 400});
      await P.runOut(p, 350); await P.endUp(p);
      const s = await S(p);
      check('WIN', name + ': won with ten home by real taps', s.over && s.home === 10 && s.dom.end?.title === 'All ten home!', P.describe(s) + ' | ' + s.lems.map((b) => b.id + ' ' + b.state + ' ' + Math.round(b.x) + ',' + Math.round(b.y)).join('; '));
    } catch (e) { check('WIN', name + ': won with ten home by real taps', false, e.message.split('\n')[0]); }
    await p.shut();
  }
});

// ------------------------------------------------------------------ loading
scenario('LD1', 'level1', async () => {
  const p = await open('level1', {slow: true});
  await p.cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 562, downloadThroughput: 180000, uploadThroughput: 84375});
  const t0 = Date.now();
  p.goto(p.url0, {timeout: 200000}).catch(() => {});
  const look = () => p.evaluate(() => { const e = document.getElementById('loading'); const vis = e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0 && e.getBoundingClientRect().width > 0;
    const c = document.getElementById('card'); const coming = /Loading/.test(document.getElementById('cardA')?.innerText ?? ''); return {text: vis ? e.innerText.trim() : coming ? 'Loading…' : '', ready: !!(window.__demo && window.__demo.view && c && getComputedStyle(c).display !== 'none' && !coming)}; }).catch(() => ({text: '', ready: false}));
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
    await C.ready(p); await C.wait(300); await C.step(p, 0);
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
  for (const name of PART.levels) {
    const p = await open(name, {play: false});
    await showMe(p);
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
  await P.emptyTray(p);            // (2.8) the card waits while a job can be given: the Guard, the Tunnel and the Builds are taken away
  const t0 = s.time;
  await C.until(p, 'G.card?.kind === "stuck" || G.time - ' + t0 + ' > 30', 90, 0.25);
  s = await S(p);
  check('REPb', 'with nothing left to give, the stuck card appears within 30 s of game time', s.stuck && stuckCard(s) && s.time - t0 <= 30.5, 'after ' + (s.time - t0).toFixed(1) + ' s: stuck ' + s.stuck + ', card ' + s.dom.card?.kind + ' | ' + s.lems.map((b) => b.state + ' ' + Math.round(b.x) + ',' + Math.round(b.y)).join('; '));
  if (!s.stuck) return;
  await cardChecks(p, s, true);            // (2.8) the guard stands before the long drop, but all ten carry seeds: sending it loses nobody, so it is spoken of
  let r = await P.tapLem(p, g);
  const r2 = await P.tapLem(p, g);
  check('REPb', 'tapping the guard twice sends it walking', (await P.lem(p, g))?.state === 'walk', r.kind + ' then ' + r2.kind + ', state ' + (await P.lem(p, g))?.state);
  await C.step(p, 0.2); s = await S(p);
  check('REPb', 'and the card clears', !s.stuck && !stuckCard(s), 'stuck ' + s.stuck + ', card ' + s.dom.card?.kind);
  // the same place again, for the card's own buttons
  await C.tapSel(p, '#again'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA'); if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  await P.boxIn(p);
  await P.emptyTray(p); await P.stuckUp(p, 45);
  r = await P.press(p, '#cardA');
  check('A3', '"Start again" on the stuck card does not ask', r.after.card !== 'leave' && r.after.time < 1 && r.after.counts.dig === 2, P.describe(r.after));
  if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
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

// ------------------------------------------------------------------ 2.4: W1, the line
scenario('W1', 'soft-landing', async () => {
  const p = await open('soft-landing');
  await P.pressJob(p, 'glide');
  let s = await S(p);
  check('W1', 'the words for a job show, and G.drawn.line is them', s.dom.lineShown && s.drawn?.line === s.say && s.say !== '', line(s) + ', drawn ' + JSON.stringify(s.drawn?.line));
  await tagLine(p);
  await C.step(p, 3.5); s = await S(p);
  check('W1', 'still there after 3.5 s of watching', s.say === C.tipFor('soft-landing', 'glide') && s.dom.lineShown, line(s));
  await C.step(p, 1);
  check('W1', 'gone, and hidden, after 4.5 s', await gone(p), await lineSaw(p));
  const id = await P.when(p, walker);
  await P.tapLem(p, id);
  await P.when(p, 'L.every((b) => b.id === ' + id + ' || Math.abs(b.x - G.lems[' + id + '].x) > 26)', 20, 'the glider to stand clear');
  await P.tapLem(p, id);
  s = await S(p);
  check('W1', 'the reason a tap was refused shows', s.say === C.REFUSAL.glider && s.dom.lineShown, line(s));
  await tagLine(p);
  await P.press(p, '#pause'); await C.step(p, 10); s = await S(p);
  check('W1', 'the 4 seconds are of watching: still there after 10 s paused', s.say === C.REFUSAL.glider, line(s));
  await P.press(p, '#resume'); await C.step(p, 4.5);
  check('W1', 'and gone after 4.5 s of watching', await gone(p), await lineSaw(p));
});
scenario('W1b', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.pressJob(p, 'dig'); await C.step(p, 4.6);
  await C.tapSel(p, '#next');
  await p.waitForFunction('window.__demo.level && window.__demo.level.text.name === "Stand Guard" && window.__demo.view', {timeout: 60000, polling: 50});
  await C.ready(p);
  await C.ready(p); await C.wait(300); await C.step(p, 0); if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  let r = await P.pressJob(p, 'guard');
  check('J1', 'a job not taken before in this visit says what it does, on the next level too', r.after.say === C.tipFor('stand-guard', 'guard') && r.after.dom.lineShown, line(r.after));
  await C.step(p, 4.6);
  await C.tapSel(p, '#prev');
  await p.waitForFunction('window.__demo.level && window.__demo.level.text.name === "Dig Down" && window.__demo.view', {timeout: 60000, polling: 50});
  await C.ready(p);
  await C.ready(p); await C.wait(300); await C.step(p, 0); if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  r = await P.pressJob(p, 'dig');
  check('J1', 'a job taken before in this visit says nothing, on coming back to its level', hidden(r.after) && r.after.job === 'dig', line(r.after));
  await C.tapSel(p, '#again'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA'); if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  r = await P.pressJob(p, 'dig');
  check('J1', 'nor after Start again', hidden(r.after) && r.after.job === 'dig', line(r.after));
});

// ------------------------------------------------------------------ 2.4: G5, the guard's mark
async function markPlaced(p, g, where) {
  const s = await S(p), list = s.drawn?.guardMarks ?? [], m = list.find((x) => x.id === g), b = s.lems.find((x) => x.id === g);
  if (!m) { check('G5', where + ': the standing guard has a mark', false, JSON.stringify(list)); return null; }
  const [sx, feet] = screenXY(s, b.x, b.y), k = C.scale(s);
  check('G5', where + ': the mark is just above its head, clear of the face', m.y + m.h <= feet - 27 * k + 1 && m.y + m.h >= feet - 32 * k - 40 && Math.abs(m.x + m.w / 2 - sx) <= Math.max(14, m.w / 2 + 4), 'mark ' + JSON.stringify(m) + ', feet at ' + Math.round(sx) + ',' + Math.round(feet) + ', ' + k.toFixed(2) + ' px per unit');
  check('G5', where + ': it is big enough to read and on screen', m.w >= 20 && m.h >= 11 && m.x >= 0 && m.y >= 0 && m.x + m.w <= s.inner[0] && m.y + m.h <= s.inner[1], JSON.stringify(m));
  return m;
}
scenario('G5', 'stand-guard', async () => {
  const p = await open('stand-guard');
  await P.when(p, 'L.length >= 1', 10);
  let s = await S(p);
  check('G5', 'no guard, no mark and no arrow', s.drawn?.guardMarks?.length === 0 && s.drawn?.arrow === null, JSON.stringify(s.drawn));
  const g = await placeGuard(p);
  await C.step(p, 0.3);
  const mk = async () => (await S(p)).drawn?.guardMarks?.find((x) => x.id === g);
  check('G5', 'bright when a lemming has just become a guard', (await mk())?.bright === true, JSON.stringify((await S(p)).drawn?.guardMarks));
  await C.step(p, 2.2);
  check('G5', 'still bright at 2.5 s', (await mk())?.bright === true, JSON.stringify(await mk()));
  await C.step(p, 1.5);
  check('G5', 'faint in ordinary play after 3 s', (await mk())?.bright === false, JSON.stringify(await mk()));
  s = await S(p);
  check('G5', 'exactly the standing guards are marked; no arrow while none is chosen', s.drawn?.guardMarks?.length === 1 && s.drawn.arrow === null, JSON.stringify(s.drawn));
  await alone(p, g);
  let m = await markPlaced(p, g, 'zoomed out');
  await P.press(p, '#zoom'); await C.step(p, 0.3);
  await C.bring(p, g); await C.step(p, 0.3);
  if (await mk()) await markPlaced(p, g, 'zoomed the other way'); else check('G5', 'zoomed the other way: the guard has a mark', false, JSON.stringify((await S(p)).drawn?.guardMarks));
  await P.press(p, '#zoom'); await C.step(p, 0.3);
  await C.bring(p, g); await C.step(p, 0.3);
  m = await mk();
  if (!m) return check('G5', 'the mark is there to tap', false, 'none');
  let r = await P.act(p, () => C.tapAt(p, m.x + m.w / 2, m.y + m.h / 2));
  check('G5', 'a tap on the mark is a tap on the guard: it chooses it', hasKind(r, 'guardChosen') && r.after.chosen?.id === g, r.kind + ', chosen ' + r.after.chosen?.id);
  s = await S(p);
  check('G5', 'while chosen: the mark is bright and the arrow is at its feet', (await mk())?.bright === true && s.drawn?.arrow === g, 'mark ' + JSON.stringify(await mk()) + ', arrow ' + s.drawn?.arrow);
  await C.step(p, 6.5); s = await S(p);
  check('G5', 'when the choice lapses: faint again (stuck or not: this guard is not safe to send walking), no arrow', !s.chosen && (await mk())?.bright === false && s.drawn?.arrow === null, 'chosen ' + s.chosen?.id + ', mark ' + JSON.stringify(await mk()) + ', arrow ' + s.drawn?.arrow);
  await alone(p, g);
  m = await mk();
  await P.act(p, () => C.tapAt(p, m.x + m.w / 2, m.y + m.h / 2));
  m = await mk();
  r = await P.act(p, () => C.tapAt(p, m.x + m.w / 2, m.y + m.h / 2));
  s = await S(p);
  check('G5', 'two taps on the mark send it walking; mark and arrow go', hasKind(r, 'release') && (await P.lem(p, g)).state !== 'guard' && s.drawn?.guardMarks?.length === 0 && s.drawn?.arrow === null, r.kind + ', ' + (await P.lem(p, g)).state + ', ' + JSON.stringify(s.drawn));
});
scenario('G5b', 'stand-guard', async () => {
  const p = await open('stand-guard');
  const g = await placeGuard(p);
  await P.when(p, 'G.stuck', 90, 'the penned band to be stuck', 0.25); await C.step(p, 0.4);
  let s = await S(p);
  check('G5', '(2.8) stuck with the guard before the water, whose walk would drown some: the mark is faint', s.stuck && s.drawn?.guardMarks?.find((x) => x.id === g)?.bright === false, 'stuck ' + s.stuck + ', ' + JSON.stringify(s.drawn?.guardMarks));
  check('S1', '(2.8) and with a Tunnel still to give there is no card', !s.dom.card && s.counts.tunnel > 0, 'card ' + s.dom.card?.kind + ', ' + counts(s));
  const q = await open('stand-guard');
  await P.when(q, 'G.lost >= 3', 90, 'three drowned', 0.05);
  const h = await P.when(q, 'L.find((b) => b.state === "walk" && b.dir > 0 && b.y > 420 && b.x > 330)?.id', 30, 'a walker heading for the water', 0.05);
  await P.giveJob(q, 'guard', h);
  await C.step(q, 5);
  s = await S(q);
  check('G5', '(2.8) hopeless, and sending the guard walking would drown more: the mark is faint', s.hopeless === true && s.drawn?.guardMarks?.find((x) => x.id === h)?.bright === false, 'hopeless ' + s.hopeless + ', ' + JSON.stringify(s.drawn?.guardMarks));
});

// 2.5, R1: a Build that could lay no piece is refused and not spent. First Snow, walking right at x 231 to 236 on the top gallery.
const NOROOM = 'No room to build here.';
const PINCH = 'L.find((b) => b.id === 0 && b.state === "walk" && b.dir > 0 && b.y > 280 && b.y < 330 && b.x >= 232 && b.x <= 234.5)?.id';
scenario('R1c', 'level1', async () => {
  for (const way of ['job button then lemming', 'lemming then job button']) {
    const p = await open('level1');
    // zoomed in, so that the one walking behind is well over 12 pixels further from the touch (L1) and cannot take the job instead
    await C.tapSel(p, '#zoom'); await C.step(p, 0);
    const id = await P.when(p, PINCH, 60, 'lemming 0 at x 233 on the top gallery', 1 / 30);
    const n = (await S(p)).counts.build;
    let r;
    if (way === 'job button then lemming') { await P.pressJob(p, 'build'); r = await P.tapLem(p, id); }
    else { await P.press(p, '#pause'); await P.tapLem(p, id); r = await P.pressJob(p, 'build'); }
    const b = await P.lem(p, id);
    check('R1', 'Build with no room (' + way + '): refused, the count unchanged, the lemming walks on', hasKind(r, 'refuse') && r.after.counts.build === n && b.state === 'walk' && !b.aim, r.kind + ', build ' + n + ' -> ' + r.after.counts.build + ', ' + b.state + ' aim ' + b.aim + ' at ' + b.x.toFixed(1) + ',' + Math.round(b.y));
    check('R1', 'Build with no room (' + way + '): the line says "' + NOROOM + '"', r.after.say === NOROOM && r.after.dom.lineShown, line(r.after));
    await p.shut();
  }
});
// 2.5, R1: a Build on its way to its spot that finds it cannot lay there is given back. No level is known to lead a builder to such a
// spot in ordinary play, so the test sets the state itself: a walker "on its way to build" at x 233 of the place above, the build taken.
scenario('R1d', 'level1', async () => {
  const p = await open('level1');
  const id = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.dir > 0 && b.y > 280 && b.y < 330 && b.x >= 224 && b.x <= 227)?.id', 60, 'lemming 0 at x 225 on the top gallery', 1 / 30);
  const n = (await S(p)).counts.build;
  await p.evaluate((id) => { const G = window.__demo, b = G.lems[id]; G.counts.build--; b.aim = {x: 233, y: b.y, dir: 1, baked: false, job: 'build'}; }, id);
  await C.until(p, 'G.lems[' + id + '].aim ? null : true', 10, 1 / 30);
  await C.step(p, 0.1);
  const s = await S(p), b = s.lems.find((x) => x.id === id);
  check('R1', 'a Build that cannot lay where it walked to is given back: the count returns, nothing is being built', s.counts.build === n && b.state === 'walk' && !b.aim, 'build ' + n + ' -> ' + s.counts.build + ', ' + b.state + ' aim ' + b.aim + ' at ' + b.x.toFixed(1));
  check('W1', 'and the line says so, as for a dig that never reached its spot', s.say === 'It never reached the spot, so the build is given back.' && s.dom.lineShown, line(s));
});

// 2.5, G5: "x2" never touches the badge's edge, whatever font the phone falls back to. The web font is blocked in every test page;
// the second time a wide face takes its place. Measured in the pixels of the mark's own box (T7): in its middle rows the light
// letters must stop short of the badge's right end.
scenario('G5c', 'stand-guard', async () => {
  for (const size of ['390x844', '360x640']) for (const wide of [false, true]) {
    const p = await C.openPage(env, size, {level: 'stand-guard', dpr: 3, play: false}); pages.push(p); current = p;
    if (wide) await p.evaluate(async () => { for (const weight of ['400', '500', '600', '700', '800']) { const f = new FontFace('Inter', 'local("DejaVu Sans Bold"), local("DejaVuSans-Bold")', {weight}); document.fonts.add(f); await f.load(); } });
    await C.tapSel(p, '#cardA'); await C.step(p, 0);
    const g = await placeGuard(p);
    for (const view of ['as it opens', 'zoomed the other way']) {
      if (view !== 'as it opens') { await P.press(p, '#zoom'); await C.step(p, 0.5); await C.bring(p, g); }
      await C.step(p, 0.3);
      let s = await S(p);
      if (!s.drawn?.guardMarks?.find((x) => x.id === g)?.bright) { await P.tapLem(p, g); await C.step(p, 0.3); s = await S(p); }   // chosen: bright
      const m = s.drawn?.guardMarks?.find((x) => x.id === g);
      const tag = size + (wide ? ', wide fallback font' : ', the phone\'s fallback font') + ', ' + view;
      if (!m) { check('G5', tag + ': the mark is there to measure', false, JSON.stringify(s.drawn?.guardMarks)); continue; }
      const png = await p.screenshot({encoding: 'base64', clip: {x: m.x, y: m.y, width: m.w, height: m.h}});
      const r = await p.evaluate(async (png) => {
        const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode();
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(i, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data, light = (u, v) => { const k = 4 * (v * c.width + u); return Math.min(d[k], d[k + 1], d[k + 2]) > 150; };
        // the letters: light pixels right of the middle, in the middle band of rows
        let right = -1, count = 0;
        for (let v = Math.round(c.height * 0.3); v < c.height * 0.7; v++) for (let u = Math.round(c.width * 0.45); u < c.width - 2; u++) if (light(u, v)) { count++; if (u > right) right = u; }
        return {w: c.width, h: c.height, gap: c.width - 1 - right, count};
      }, png);
      check('G5', tag + ': "×2" stays clear of the badge\'s edge (at least 1.5 pixels of badge after it)', r.count > 10 && r.gap / 3 >= 1.5, 'gap ' + (r.gap / 3).toFixed(1) + ' css px, mark ' + m.w.toFixed(1) + ' x ' + m.h.toFixed(1) + ', light pixels ' + r.count);
      if (process.env.MARKS) await p.screenshot({path: process.env.MARKS + '/mark_' + size + (wide ? '_wide' : '') + '_' + view.split(' ')[0] + '.png', clip: {x: m.x - 6, y: m.y - 6, width: m.w + 12, height: m.h + 12}});
    }
    await p.shut();
  }
});

// R3 (2.5): a lemming on its way to a job keeps its mark while a stair drops it. The mark is whatever is drawn over its head for the
// pending job: the same frame with the job and without it must differ there. The drop itself is set by the test (state "fall").
scenario('R3m', 'level1', async () => {
  // First Snow: a Tunnel given to the first walker on the top gallery is a long walk from its wall, so it stays pending
  const p = await open('level1');
  const id = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.dir > 0 && b.x >= 80 && b.x < 95)?.id', 30, 'lemming 0 at x 80', 1 / 30);
  await P.pressJob(p, 'tunnel');
  const r = await P.tapLem(p, id);
  const on = (await P.lem(p, id))?.aim === 'tunnel';
  check('R3', 'set up a lemming on its way to tunnel', on, r.kind + ', ' + line(r.after) + ', aim ' + (await P.lem(p, id))?.aim);
  if (!on) return;
  await P.press(p, '#pause');
  await C.step(p, 7);          // any flash and the line are over (paused: nothing else moves)
  for (const state of ['walk', 'fall']) {
    await p.evaluate((id, state) => { const b = window.__demo.lems[id]; b.state = state; b.t = 0.05; if (state === 'fall') b.fall = 0; window.__qaStep(0.000001); }, id, state);
    const s = await S(p), b = s.lems.find((x) => x.id === id), k = C.scale(s), [x, y] = C.bodyXY(s, b);
    const clip = {x: x - 9 * k, y: y - 36 * k, width: 18 * k, height: 18 * k};
    const a = await p.screenshot({encoding: 'base64', clip});
    const aim = await p.evaluate((id) => { const b = window.__demo.lems[id], a = b.aim; b.aim = null; window.__qaStep(0.000001); window.__aim = a; return !!a; }, id);
    const z = await p.screenshot({encoding: 'base64', clip});
    await p.evaluate((id) => { window.__demo.lems[id].aim = window.__aim; window.__qaStep(0.000001); }, id);
    check('R3', 'the mark of a pending job is drawn over its head while it ' + (state === 'walk' ? 'walks' : 'drops'), aim && a !== z, 'had aim ' + aim + ', the two pictures are ' + (a === z ? 'the same' : 'different'));
  }
});

// ------------------------------------------------------------------ 2.4: B1, the burrow
scenario('B1', 'dig-down', async () => {
  for (const name of PART.levels) {
    const p = await open(name);
    let s = await S(p);
    const B = C.LEVEL[name].burrow;
    // B1: only a band that walks in from beyond the edge of the picture may have no burrow
    const sp = C.LEVEL[name].spawn, walksIn = sp.x < 0 || sp.x > C.LEVEL[name].size.w;
    if (!B) {
      check('B1', name + ': no burrow, so the band must walk in from the edge of the picture (not appear in mid-air)', walksIn, 'no level.burrow, and they come out at x ' + sp.x + ', y ' + sp.y);
      check('B1', name + ': no burrow drawn', s.drawn?.burrow === null, 'drawn ' + JSON.stringify(s.drawn?.burrow));
    } else {
      const d = s.drawn?.burrow, at = B ? screenXY(s, B.x, B.y - 3) : null;
      check('B1', name + ': the burrow is drawn where the level puts it', !!B && !!d && d.w > 12 && d.h > 6 && at[0] >= d.x - 2 && at[0] <= d.x + d.w + 2 && at[1] >= d.y - 2 && at[1] <= d.y + d.h + 4, 'level.burrow ' + JSON.stringify(B) + ' at screen ' + JSON.stringify(at?.map(Math.round)) + ', drawn ' + JSON.stringify(d));
    }
    const seen = await p.evaluate(() => { const G = window.__demo; const born = new Map(), bad = [], early = [], air = []; for (let t = 0; t < 5; t += 0.05) { window.__qaStep(0.05); for (const b of G.lems) { if (!born.has(b.id)) { born.set(b.id, G.time); if (b.state === 'fall') air.push(b.id); } const age = G.time - born.get(b.id), r = (G.drawn?.rising ?? []).includes(b.id); if (age < 0.28 && !r) early.push(b.id + ' at ' + age.toFixed(2)); if (age > 0.5 && r) bad.push(b.id + ' at ' + age.toFixed(2)); } } return {n: born.size, early: early.slice(0, 4), bad: bad.slice(0, 4), air: air.slice(0, 4)}; });
    check('B1', name + ': none is falling when it first appears', !seen.air.length, JSON.stringify(seen.air));
    if (!B) check('B1', name + ': nothing is ever drawn climbing out', seen.bad.length === 0 && (await p.evaluate(() => window.__demo.drawn?.rising?.length === 0)) && seen.early.length > 0, JSON.stringify(seen));
    else check('B1', name + ': each lemming is drawn rising for its first 0.4 s, then walks (' + seen.n + ' watched)', seen.n >= 3 && !seen.early.length && !seen.bad.length, JSON.stringify(seen));
    await p.shut();
  }
});
scenario('B1b', 'dig-down', async () => {
  const p = await open('dig-down');
  await P.when(p, 'L.length >= 1', 5, 'the first lemming', 0.05);
  let s = await S(p);
  const id = s.lems[0].id, up = s.drawn?.rising?.includes(id);
  const r = await P.tapLem(p, id);
  check('B1', 'it can be tapped from the moment it comes out (still climbing)', up === true && hasKind(r, 'choose') && r.after.chosen?.id === id, 'rising ' + up + ', ' + r.kind + ', chosen ' + r.after.chosen?.id);
});

// ------------------------------------------------------------------ 2.4: X1, R6, a dig that stops
async function stops(p, what, want) {
  const r = await C.until(p, 'G.lems.some((b) => b.alive && ["dig", "tunnel", "slant"].includes(b.state)) ? null : (G.lems.some((b) => b.alive) ? true : null)', 60, 0.05);
  let s = await S(p);
  check('X1', what + ': the line says why it stopped', r === true && s.say === want && s.dom.lineShown, 'line "' + s.say + '"');
  check('X1', what + ': a burst of chips', s.drawn?.chips >= 1, 'G.drawn.chips ' + s.drawn?.chips);
  await C.step(p, 0.25);
  check('X1', what + ': still showing at a quarter second', (await S(p)).drawn?.chips >= 1, 'chips ' + (await S(p)).drawn?.chips);
  await C.step(p, 0.65);
  check('X1', what + ': gone by 0.9 s', (await S(p)).drawn?.chips === 0, 'chips ' + (await S(p)).drawn?.chips);
}
scenario('X1', 'level1', async () => {
  const p = await open('level1');
  await P.boxSlant(p);
  await stops(p, 'a Slant that meets ice', ICE);
});
scenario('X1b', 'level1', async () => {
  const p = await open('level1');
  const id = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.dir > 0 && b.y < 330 && b.y > 280 && Math.abs(b.x - 318.7) < 2)?.id', 60, 'the first lemming at x 319 going right', 0.05);
  await P.giveJob(p, 'slant', id);
  await stops(p, 'a Slant that meets the edge of the level', EDGE);
});

// ------------------------------------------------------------------ 2.4: R2, a stair is a floor, never a wall
scenario('R2', 'level1', async () => {
  const p = await open('level1');
  await P.when(p, 'G.spawned >= 6 && L.filter((b) => b.state === "walk" && b.y > 280 && b.y < 330).length >= 4', 40, 'the band in the upper gallery', 0.25);
  const turns = (secs) => p.evaluate((secs) => { const G = window.__demo, last = new Map(), at = []; let n = 0, lo = 1e9, hi = -1e9; for (let t = 0; t < secs; t += 0.1) { window.__qaStep(0.1); for (const b of G.lems) { if (!b.alive || b.state !== 'walk' || b.y > 335 || b.y < 180) continue; lo = Math.min(lo, b.x); hi = Math.max(hi, b.x); const was = last.get(b.id); if (was && was.dir !== b.dir) at.push(Math.round(b.x)); last.set(b.id, {dir: b.dir}); } } return {at, lo: Math.round(lo), hi: Math.round(hi)}; }, secs);
  const before = await turns(30);
  const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.dir < 0 && b.y > 280 && b.y < 330 && b.x > 320 && b.x < 345)?.id', 60, 'a walker going left, to build the wrong way', 0.05);
  const took = await P.giveJob(p, 'build', id), x0 = (await P.lem(p, id)).x;
  await C.until(p, 'G.lems[' + id + '].state !== "build" ? true : null', 30, 0.1);
  const after = await turns(40);
  const fresh = after.at.filter((x) => !before.at.some((y) => Math.abs(x - y) <= 14));
  check('R2', 'a stair built the wrong way at x ' + Math.round(x0) + ' turns nobody round: walkers turn only where they did before', took && !fresh.length && after.lo <= before.lo + 14 && after.hi >= before.hi - 14, 'turns before ' + [...new Set(before.at)].join() + ', new ones after ' + [...new Set(fresh)].join() + '; range before ' + before.lo + '-' + before.hi + ', after ' + after.lo + '-' + after.hi);
});

// ------------------------------------------------------------------ 2.4: R3, a Tunnel is never wasted
scenario('R3', 'stand-guard', async () => {
  const p = await open('stand-guard');
  const g = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.y > 420 && b.dir > 0 && b.x > 340)?.id', 60, 'the first lemming by the water');
  const right = await P.when(p, 'L.find((b) => b.id !== 0 && b.state === "walk" && b.y > 420 && b.dir > 0 && b.x > 240 && b.x < 300 && L.every((o) => o === b || Math.abs(o.x - b.x) > 24))?.id', 60, 'a walker alone, heading for the water', 0.05);
  await P.pressJob(p, 'tunnel');
  let r = await P.tapLem(p, right);
  check('R3', 'no wall ahead: refused, not spent, "' + NOWALL + '"', hasKind(r, 'refuse') && r.after.counts.tunnel === 2 && r.after.say === NOWALL && (await P.lem(p, right)).state === 'walk', r.kind + ', tunnel ' + r.after.counts.tunnel + ', ' + line(r.after));
  await P.emptyHand(p);
  await P.giveJob(p, 'guard', g); await P.emptyHand(p);
  const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.y > 420 && b.y < 440 && b.dir < 0 && b.x > 262 && b.x < 300 && L.every((o) => o === b || Math.abs(o.x - b.x) > 24))?.id', 90, 'a walker alone, some way short of the wall', 0.05);
  await P.pressJob(p, 'tunnel');
  r = await P.tapLem(p, id);
  let b = await P.lem(p, id);
  check('R3', 'a wall further on: taken and spent, it walks on', hasKind(r, 'give') && r.after.counts.tunnel === 1 && b.state === 'walk', r.kind + ', tunnel ' + r.after.counts.tunnel + ', state ' + b.state + ', ' + line(r.after));
  r = await P.tapLem(p, id);
  check('R3', 'another job tapped onto it: "' + TOTUNNEL + '", nothing spent', hasKind(r, 'refuse') && r.after.counts.tunnel === 1 && r.after.say === TOTUNNEL, r.kind + ', tunnel ' + r.after.counts.tunnel + ', ' + line(r.after));
  await P.emptyHand(p);
  await P.tapLem(p, id);
  r = await P.pressJob(p, 'guard');
  check('R3', 'the same for a Guard, lemming first', hasKind(r, 'refuse') && r.after.say === TOTUNNEL && r.after.counts.guard === 1 && (await P.lem(p, id)).state === 'walk', r.kind + ', guard ' + r.after.counts.guard + ', ' + line(r.after));
  const x = await C.until(p, 'G.lems[' + id + '].state === "tunnel" ? Math.round(G.lems[' + id + '].x) : null', 30, 0.05);
  check('R3', 'and starts when it gets to the wall', x !== null && x < 215, 'started tunnelling at x ' + x);
});

// ------------------------------------------------------------------ 2.4: R4, a slant breaks through (the owner's case)
scenario('R4', 'turn-back', async () => {
  const p = await open('turn-back');
  await P.solve(p, 'turn-back', {only: ['guard'], stop: 'window.__done.guard'});
  const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.y < 370 && b.dir < 0 && b.x > 172 && b.x < 184)?.id', 90, 'a walker going left at x 178', 0.05);
  const took = await P.giveJob(p, 'slant', id);
  await C.until(p, 'G.passed || G.stuck || G.hopeless ? true : null', 200, 0.25);
  const s = await S(p);
  check('R4', 'Turn Back: a Slant at x 178, walking left, gets through (eight home)', took && s.passed && !s.hopeless, P.describe(s));
});

// ------------------------------------------------------------------ 2.4: P4, the pause bar on one line
const barLook = (p) => p.evaluate(() => {
  const bar = document.getElementById('pauseBar').getBoundingClientRect();
  const bs = [...document.querySelectorAll('#pauseBar button, #pauseBar a')].filter((e) => e.getBoundingClientRect().width > 1).map((e) => { const r = e.getBoundingClientRect(); return {id: e.id, x: r.left, r: r.right, y: r.top, b: r.bottom, lines: Math.round(e.scrollHeight) }; });
  // points of the bar that are not on a button
  const gaps = [];
  for (let x = bar.left + 1.5; x < bar.right - 1; x += 3) for (const y of [bar.top + bar.height / 2, bar.top + 2.5, bar.bottom - 2.5]) {
    if (bs.every((b) => x < b.x - 9 || x > b.r + 9 || y < b.y - 9 || y > b.b + 9)) gaps.push([x, y, 2]);
    else if (bs.every((b) => x < b.x - 0.5 || x > b.r + 0.5 || y < b.y - 0.5 || y > b.b + 0.5)) gaps.push([x, y, 1]);
  }
  gaps.sort((a, b) => b[2] - a[2]);
  return {h: bar.height, x: bar.left, r: bar.right, y: bar.top, b: bar.bottom, w: innerWidth, bs, gaps: gaps.slice(0, 40), text: document.getElementById('pauseBar').innerText.replace(/\s+/g, ' ').trim()};
});
scenario('P4b', 'dig-down', async () => {
  const through = [];
  for (const name of PART.levels) {
    const bad = [];
    for (const size of Object.keys(C.SIZES)) for (const home of [false, true]) {
    const p = await C.openPage(env, size, {level: name, dpr: 1, home}); pages.push(p);
    await P.press(p, '#pause');
    const r = await barLook(p), where = size + ' ' + name + (home ? ' home=1' : '');
    const mids = r.bs.map((b) => (b.y + b.b) / 2), ids = r.bs.map((b) => b.id).join();
    const want = ['resume', ...(W26 ? ['sound'] : []), ...(home ? ['homePause'] : [])].join();
    if (ids !== want) bad.push(where + ': buttons ' + ids);
    if (Math.max(...mids) - Math.min(...mids) > 4 || r.h > 64 || r.x < -0.5 || r.r > r.w + 0.5 || r.bs.some((b) => b.r > r.w + 0.5 || b.x < -0.5 || b.b - b.y > 56)) bad.push(where + ': not one line (bar ' + Math.round(r.h) + ' high, middles ' + mids.map(Math.round) + ')');
    if (r.text.replace(/Resume|All games/g, '').trim()) bad.push(where + ': words "' + r.text + '"');
    // with "All games" the bar has two buttons for certain, so there is a "between"
    if (home && name === 'dig-down' && (size === '360x640' || size === '390x844')) {
      let tried = 0;
      for (const [x, y] of r.gaps) {
        if ((await C.hit(p, x, y)).what !== 'level') continue;
        const a = await P.act(p, () => C.tapAt(p, x, y)), on = await C.lastHit(p);
        if (on.what !== 'level') continue;              // the browser's fingertip reached a button: too near one to judge
        tried++;
        if (!a.answers || a.answers.length !== 1 || !['empty', 'choose', 'letGo', 'guardChosen'].includes(a.answers[0].kind) || a.after.card) through.push(size + ' tap at ' + Math.round(x) + ',' + Math.round(y) + ': ' + a.kind);
        break;
      }
      if (!tried) through.push(size + ': no point of the bar between its buttons lets a finger through (' + r.gaps.length + ' gaps looked at)');
    }
    await p.shut();
    }
    check('P4', name + ': the pause bar is one line at three sizes, with and without "All games": its buttons only, no other words', !bad.length, bad.slice(0, 5).join('; ') + (bad.length > 5 ? ' (+' + (bad.length - 5) + ')' : ''));
  }
  if (PART.has('dig-down')) check('P4', 'a tap on the bar between its buttons goes through to the level', !through.length, through.join('; '));
});
// real time: a lemming under the bar is brought out within a second
scenario('P4c', 'turn-back', async () => {
  const under = async (p) => { const s = await S(p), r = await barLook(p); const all = s.lems.filter((b) => b.state !== 'dead').map((b) => ({id: b.id, at: C.bodyXY(s, b)})); const ys = all.map((e) => e.at[1]); return {s, all, hid: all.filter((e) => e.at[0] >= r.x && e.at[0] <= r.r && e.at[1] >= r.y && e.at[1] <= r.b).map((e) => e.id), bar: r, spread: ys.length ? Math.max(...ys) - Math.min(...ys) : 0}; };
  for (const [size, level, drag] of [['360x640', 'turn-back', false], ['360x640', 'dig-down', true], ['390x844', 'soft-landing', true], ['360x640', 'level1', true]]) {
    const p = await C.openPage(env, size, {level, dpr: 1, qa: false, play: false, home: opt.home}); pages.push(p); current = p;
    await C.tapAt(p, ...(await C.centre(p, '#cardA')));
    await C.wait(drag ? 4000 : 12000);
    if (drag) {
      // drag the view until the highest lemming sits where the bar will be
      const s = await S(p), top = Math.max(...['pause', 'prev', 'fast'].map(() => 0), await p.evaluate(() => document.getElementById('pause').getBoundingClientRect().bottom));
      const hi = s.lems.map((b) => C.bodyXY(s, b)).sort((a, b) => a[1] - b[1])[0];
      if (hi) { const dy = top + 30 - hi[1]; await C.drag(p, [s.inner[0] / 2, s.inner[1] * 0.55], [s.inner[0] / 2, s.inner[1] * 0.55 + Math.max(-300, Math.min(300, dy))]); }
    }
    await C.tapAt(p, ...(await C.centre(p, '#pause')));
    await C.wait(1300);
    const u = await under(p);
    check('P4', size + ' ' + level + (drag ? ' (dragged up under the bar)' : ' (12 s of play)') + ': a second after Pause no lemming is hidden under the bar', u.s.paused && (!u.hid.length || u.spread > u.s.inner[1] * 0.55), 'hidden: ' + u.hid.join() + ' of ' + u.all.length + ', spread ' + Math.round(u.spread) + ' px, bar ' + Math.round(u.bar.y) + '-' + Math.round(u.bar.b));
    await p.shut();
  }
});

// ------------------------------------------------------------------ A7, T6: "All games" (2.3)
const HOMES = ['homeCard', 'homePause', 'homeEnd'];
const parentOf = (p) => new URL('../', p.url0).href;
const clearWent = (p) => p.evaluate(() => { delete window.__demo.wentHome; });
// which of the three are on screen, and whether the words show anywhere
const homeLook = async (p) => {
  const s = await S(p);
  const words = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { if (!/^\s*All games\s*$/i.test(e.textContent) || e.children.length) return false; const r = e.getBoundingClientRect(); for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return r.width > 1; }).length);
  return {s, shown: HOMES.filter((i) => s.dom.homes[i]), words};
};
// the button where it belongs: the words, the height, its place after the others, and nothing over it
async function placed(p, id, after, where) {
  const r = await p.evaluate((id, after) => {
    const e = document.getElementById(id); if (!e) return null;
    const b = e.getBoundingClientRect(), box = id === 'homeCard' ? document.getElementById('card') : id === 'homePause' ? document.getElementById('pauseBar') : document.getElementById('end');
    const others = after.map((i) => document.getElementById(i)).filter((o) => o && o.getBoundingClientRect().width > 1 && getComputedStyle(o).display !== 'none').map((o) => o.getBoundingClientRect());
    const on = [[b.width / 2, b.height / 2], [8, b.height / 2], [b.width - 8, b.height / 2], [b.width / 2, 4], [b.width / 2, b.height - 4]].every(([dx, dy]) => document.elementFromPoint(b.left + dx, b.top + dy)?.closest('button,a') === e);
    return {text: e.innerText.trim(), h: b.height, w: b.width, inside: !!box && box.contains(e), after: others.every((o) => b.top >= o.bottom - 2 || (b.top < o.bottom && b.left >= o.right - 2)), on, n: others.length, fits: b.left >= 0 && b.top >= 0 && b.right <= innerWidth + 0.5 && b.bottom <= innerHeight + 0.5};
  }, id, after);
  check('A7', where + ': #' + id + ' reads "All games", is at least 44 high, after the other buttons, in its place and tappable', r && r.text === 'All games' && r.h >= 43.9 && r.inside && r.after && r.on && r.fits && r.n > 0, JSON.stringify(r));
}
const only1 = async (p, id, where) => { const l = await homeLook(p); check('A7', where + ': ' + (id ? '"All games" shows once, as #' + id : 'no "All games"'), sameList(l.shown, id ? [id] : []) && l.words === (id ? 1 : 0), 'shown ' + (l.shown.join() || 'none') + ', the words ' + l.words + ' time(s), card ' + l.s.dom.card?.kind); };
// press it: one answer, the flash, and (unless it asks) gone to the parent at once
async function pressHome(p, id, where, asks = false) {
  await C.wait(300); await p.evaluate(() => { window.__pressed = []; });
  const r = await P.press(p, '#' + id);
  const flashed = await p.evaluate((i) => window.__pressed.includes(i), id);
  check('P1', where + ': #' + id + ' shows the pressed flash', flashed, 'no "pressed" seen');
  check('T6', where + ': one answer, {button, ' + id + '}', r.answers?.length === 1 && r.answers[0].kind === 'button' && r.answers[0].id === id, JSON.stringify(r.answers));
  if (asks) {
    const c = r.after.dom.card;
    check('A7', where + ': asks first with the leave card ("Leave", "Keep playing"), not gone yet', c?.kind === 'leave' && c.text.includes('Leave this game?') && c.a === 'Leave' && c.b === 'Keep playing' && r.after.wentHome === null, 'card ' + JSON.stringify(c) + ', wentHome ' + r.after.wentHome);
  } else check('A7', where + ': goes at once, to the folder above the game', r.after.wentHome === parentOf(p) && r.after.card !== 'leave', 'wentHome ' + r.after.wentHome + ' (want ' + parentOf(p) + '), card ' + r.after.card);
  return r;
}
const atSize = async (size, level, o = {}) => { const p = await C.openPage(env, size, {level, dpr: 1, home: true, ...o}); pages.push(p); current = p; return p; };

// every card and bar, without home=1: nothing of it anywhere
scenario('A7a', 'dig-down', async () => {
  let p = await open('dig-down', {play: false, home: false}); await C.step(p, 0);
  await only1(p, null, 'no home=1, start card');
  await C.tapSel(p, '#cardA'); await only1(p, null, 'no home=1, playing');
  await P.press(p, '#pause'); await only1(p, null, 'no home=1, pause bar'); await P.press(p, '#resume');
  await P.giveJob(p, 'dig', await P.onSnow(p)); await P.press(p, '#pause'); await only1(p, null, 'no home=1, pause bar after a job');
  await P.press(p, '#next'); await only1(p, null, 'no home=1, leave card'); await P.press(p, '#cardB'); await P.press(p, '#resume');
  await P.emptyTray(p); await P.stuckUp(p, 150); await only1(p, null, 'no home=1, stuck card');
  p = await open('dig-down', {play: false, home: false}); await showMe(p); await C.step(p, 2); await only1(p, null, 'no home=1, watching bar');
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25); await only1(p, null, 'no home=1, watched card');
  p = await open('dig-down', {home: false}); await P.solve(p, 'dig-down'); await P.runOut(p); await P.endUp(p); await only1(p, null, 'no home=1, end card (all ten)');
  p = await open('soft-landing', {home: false}); await P.nine(p); await P.runOut(p); await P.endUp(p); await only1(p, null, 'no home=1, end card (passed)');
  p = await open('soft-landing', {home: false}); await P.when(p, 'G.hopeless', 90, 'hopeless', 0.25); await C.step(p, 0.3); await only1(p, null, 'no home=1, hopeless card');
  await P.when(p, 'G.over', 150, 'lost', 0.25); await P.endUp(p); await only1(p, null, 'no home=1, end card (lost)');
});
scenario('A7b', 'dig-down', async () => {
  let p = await open('dig-down', {play: false, home: true}); await C.step(p, 0);
  await only1(p, 'homeCard', 'start card'); await placed(p, 'homeCard', ['cardA'], 'start card');
  check('A7', 'G.wentHome is not set before anything is pressed', (await S(p)).wentHome === null, (await S(p)).wentHome);
  await pressHome(p, 'homeCard', 'start card');
  await clearWent(p);
  await C.tapSel(p, '#cardA'); await only1(p, null, 'playing (none in the top bar or play area)');
  // the pause bar ALWAYS asks first (2.4): before any job, with a job only in hand, a lemming only chosen, a refused job
  await P.press(p, '#pause'); await only1(p, 'homePause', 'pause bar'); await placed(p, 'homePause', W26 ? ['resume', 'sound'] : ['resume'], 'pause bar');
  await pressHome(p, 'homePause', 'pause bar before any job', true);
  await P.press(p, '#cardB');
  check('A7', 'before any job, "Keep playing" returns to the paused game with the bar showing', (await S(p)).paused && !!(await S(p)).dom.bar && (await S(p)).wentHome === null, P.describe(await S(p)));
  await P.press(p, '#resume'); await only1(p, null, 'after Resume');
  const ice = await P.when(p, 'L.find((b) => b.state === "walk" && b.y > 290 && b.y < 310 && b.x > 140 && b.x < 165)?.id', 60, 'a walker on ice', 0.05);
  await P.pressJob(p, 'dig'); await P.tapLem(p, ice);
  await P.press(p, '#pause'); await pressHome(p, 'homePause', 'pause bar with a job in hand and one refused, none given', true); await P.press(p, '#cardB');
  await P.press(p, '#resume');
  const id = await P.onSnow(p); await P.giveJob(p, 'dig', id); await C.step(p, 1);
  await P.press(p, '#pause');
  const before = await S(p);
  await pressHome(p, 'homePause', 'pause bar after a job was given', true);
  await only1(p, (await S(p)).dom.homes.homePause ? 'homePause' : null, 'leave card up (only the bar behind it may still show its own)');
  check('A7', 'the leave card holds no "All games"', await p.evaluate(() => !document.querySelector('#card #homeCard:not([hidden]), #card #homePause:not([hidden]), #card #homeEnd:not([hidden])')?.getBoundingClientRect().width && !/All games/i.test(document.getElementById('card').innerText)), 'found on the card');
  await P.press(p, '#cardB');
  let s = await S(p);
  check('A7', '"Keep playing": back to the paused game, pause bar still showing, not gone', s.paused && !!s.dom.bar && !s.dom.card && s.wentHome === null && s.time === before.time && counts(s) === counts(before) && !!s.dom.homes.homePause, 'paused ' + s.paused + ', bar ' + !!s.dom.bar + ', card ' + s.dom.card?.kind + ', wentHome ' + s.wentHome + ', time ' + before.time + ' -> ' + s.time);
  await pressHome(p, 'homePause', 'pause bar after "Keep playing"', true);
  const r = await P.press(p, '#cardA');
  check('A7', '"Leave" goes to the folder above the game', r.after.wentHome === parentOf(p) && hasKind(r, 'button'), 'wentHome ' + r.after.wentHome);
});
scenario('A7c', 'level1', async () => {
  // the lemming-first way of giving counts too (L4), and a new game asks no more
  const p = await open('level1', {home: true});
  const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.x > 60)?.id');
  await P.tapLem(p, id); await P.pressJob(p, 'glide');
  await P.press(p, '#pause'); await pressHome(p, 'homePause', 'after a job given to a chosen lemming', true);
  await P.press(p, '#cardB'); await P.press(p, '#resume');
  await P.press(p, '#again'); if ((await S(p)).card === 'leave') await P.press(p, '#cardA');
  if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
  await P.press(p, '#pause'); await pressHome(p, 'homePause', 'after Start again, nothing given in the new game', true);
  const r = await P.press(p, '#cardA');
  check('A7', 'nothing given: "Leave" then goes', r.after.wentHome === parentOf(p), 'wentHome ' + r.after.wentHome);
});
// the end cards, and the start card of every level, at the smallest phone
const fitsAll = async (p, box, what) => {
  const r = await p.evaluate((box) => { const c = document.getElementById(box); const b = c.getBoundingClientRect(); const all = [...c.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().width > 1 && getComputedStyle(e).display !== 'none'); const out = all.filter((e) => { const r = e.getBoundingClientRect(); return r.top < -0.5 || r.bottom > innerHeight + 0.5 || r.left < 0 || r.right > innerWidth + 0.5 || document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') !== e || document.elementFromPoint(r.left + r.width / 2, r.bottom - 3)?.closest('button') !== e; }).map((e) => e.id); const scrolls = [c, ...c.querySelectorAll('*')].some((e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY)); return {top: Math.round(b.top), bottom: Math.round(b.bottom), h: innerHeight, out, scrolls, n: all.length, ids: all.map((e) => e.id).join()}; }, box);
  check('A7', what + ' fits at 360x640 without scrolling', r.top >= -0.5 && r.bottom <= r.h + 0.5 && !r.out.length && !r.scrolls && r.n >= 2, JSON.stringify(r));
};
scenario('A7d', 'dig-down', async () => {
  for (const name of PART.levels) {
    const p = await atSize('360x640', name, {play: false}); await C.step(p, 0);
    await only1(p, 'homeCard', name + ' start card at 360'); await placed(p, 'homeCard', ['cardA'], name + ' start card at 360');
    await fitsAll(p, 'card', name + ': the start card');
    await p.shut();
  }
});
for (const [tag, level, what, run] of [
  ['A7e', 'dig-down', 'all ten', async (p) => { await P.solve(p, 'dig-down'); await P.runOut(p); }],
  ['A7f', 'stand-guard', 'passed, some left ("Finish here", with Next level)', async (p) => { await P.stuckPassed(p); await P.press(p, '#finish'); }],
  ['A7g', 'soft-landing', '9 of 10', async (p) => { await P.nine(p); await P.runOut(p); }],
  ['A7h', 'soft-landing', 'lost', async (p) => { await P.when(p, 'G.over', 150, 'lost', 0.25); }],
  ['A7j', 'stand-guard', 'lost, Stand Guard', async (p) => { await P.when(p, 'G.over', 250, 'lost', 0.25); }],
  ['A7k', 'turn-back', 'lost, Turn Back', async (p) => { await P.when(p, 'G.over', 250, 'lost', 0.25); }],
  ['A7l', 'level1', 'all ten, First Snow', async (p) => { await P.solve(p, 'level1'); await P.runOut(p, 350); }],
]) scenario(tag, level, async () => {
  const p = await atSize('360x640', level);
  await run(p); await P.endUp(p);
  const where = 'end card, ' + what + ', at 360';
  check('A7', where + ': set up', !!(await S(p)).dom.end, P.describe(await S(p)));
  await only1(p, 'homeEnd', where); await placed(p, 'homeEnd', ['endAgain', 'endNext'], where);
  await fitsAll(p, 'end', 'the ' + where);
  await pressHome(p, 'homeEnd', where);
});
// nowhere else: stuck card, watching bar, watched card
scenario('A7m', 'dig-down', async () => {
  let p = await open('dig-down', {home: true});
  await P.emptyTray(p); await P.stuckUp(p, 150); await only1(p, null, 'stuck card');
  await P.press(p, '#pause'); await only1(p, 'homePause', 'stuck and paused: only the pause bar has it');
  p = await open('soft-landing', {home: true}); await P.when(p, 'G.hopeless', 90, 'hopeless', 0.25); await C.step(p, 0.3); await only1(p, null, 'hopeless card');
  p = await open('dig-down', {play: false, home: true}); await showMe(p); await C.step(p, 2);
  await only1(p, null, 'watching bar');
  await C.until(p, 'G.card && G.card.kind === "watched"', 200, 0.25); await only1(p, null, 'watched card');
});
// the taller pause bar: what it covers, and giving a job under it, high on the screen
scenario('A7n', 'dig-down', async () => {
  for (const size of ['360x640', '390x844', '430x932']) for (const name of PART.levels) {
    const p = await atSize(size, name);
    await P.when(p, 'L.length >= 3', 30);
    await P.press(p, '#pause'); await C.step(p, 1);
    const r = await p.evaluate(() => {
      const bar = document.getElementById('pauseBar').getBoundingClientRect(), tray = document.getElementById('tray').getBoundingClientRect();
      const top = ['pause', 'again', 'prev', 'next', 'zoom', 'fast'].map((i) => document.getElementById(i));
      const clash = [], blocked = [];
      for (const e of [...top, ...document.querySelectorAll('#tray button')]) {
        const b = e.getBoundingClientRect();
        if (b.left < bar.right && b.right > bar.left && b.top < bar.bottom && b.bottom > bar.top) clash.push(e.id || e.dataset.job);
        if (![[b.width / 2, b.height / 2], [b.width / 2, b.height - 3], [b.width / 2, 3]].every(([dx, dy]) => document.elementFromPoint(b.left + dx, b.top + dy)?.closest('button') === e)) blocked.push(e.id || e.dataset.job);
      }
      return {top: Math.round(bar.top), bottom: Math.round(bar.bottom), left: bar.left, right: bar.right, w: innerWidth, tray: Math.round(tray.top), clash, blocked};
    });
    check('A7', size + ' ' + name + ': the pause bar covers no top-bar or job button and is on screen', !r.clash.length && !r.blocked.length && r.left >= -0.5 && r.right <= r.w + 0.5 && r.bottom < r.tray, JSON.stringify(r));
    let s = await S(p);
    const job = ['guard', 'glide', 'dig', 'build', 'tunnel', 'slant'].find((k) => s.counts[k] > 0);      // one the level has: Up and Over has Build only
    const high = s.lems.filter((b) => b.state === 'walk').sort((a, b) => a.y - b.y)[0];
    const id = high.id;
    await P.pressJob(p, job);
    const at = C.bodyXY(await S(p), (await S(p)).lems.find((b) => b.id === id)), under = await C.hit(p, ...at);
    const t = await P.tapLem(p, id);
    check('L8', size + ' ' + name + ': paused with the taller bar, ' + job + ' is taken and given (lemming at screen y ' + Math.round(at[1]) + ', bar ends ' + r.bottom + ')', under.what === 'level' && t.after.paused && (hasKind(t, 'give') || (job === 'dig' && t.after.say === ICE) || (job === 'build' && t.after.say === NOROOM) || (job === 'tunnel' && t.after.say === NOWALL)), 'under the finger: ' + (under.id ?? under.what) + ', ' + t.kind + ', ' + line(t.after));
    await p.shut();
  }
});
// for real, without ?qa=1: the build in a sub-folder, a stub page above it
scenario('A7r', 'dig-down', async () => {
  const stub = '<!doctype html><title>games</title><body>STUB games page';
  const server = http.createServer((q, r) => {
    const u = q.url.split('?')[0];
    if (u === '/site/' || u === '/site/index.html') { r.writeHead(200, {'content-type': 'text/html'}); r.end(stub); return; }
    if (u === '/site/wrap.html') { r.writeHead(200, {'content-type': 'text/html'}); r.end('<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><iframe src="critter/index.html?home=1&level=dig-down" style="border:0;position:fixed;left:0;top:0;width:100vw;height:100vh"></iframe>'); return; }
    let f = u.startsWith('/site/critter/') ? path.join(env.build, u.slice('/site/critter/'.length) || 'index.html') : null;
    if (!f || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, {'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.webp') ? 'image/webp' : 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const site = 'http://127.0.0.1:' + server.address().port + '/site/';
  const ready = async (f) => { await C.ready(f, 120000); await C.wait(500); };
  const press = async (p, f, sel) => { const c = await f.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); await C.rawTap(p, ...c); await C.wait(400); };
  const went = async (p, what) => { await p.waitForFunction((u) => location.href === u && document.body.textContent.includes('STUB'), {timeout: 20000}, site).catch(() => {}); check('A7', what + ': the top window is on the games page, one folder up', p.url() === site, p.url()); };
  try {
    for (const route of ['start card', 'pause bar', 'pause bar after a job', 'end card', 'inside a frame']) {
      const p = await C.openPage(env, opt.size, {slow: true}); pages.push(p); current = p;
      const framed = route === 'inside a frame';
      await p.goto(framed ? site + 'wrap.html' : site + 'critter/index.html?home=1&level=' + (route === 'end card' ? 'soft-landing' : 'dig-down'), {waitUntil: 'load', timeout: 120000});
      let f = p;
      if (framed) { await C.wait(500); f = p.frames()[1]; }
      await ready(f);
      if (route === 'start card' || framed) await press(p, f, '#homeCard');
      else if (route === 'end card') { await press(p, f, '#cardA'); await press(p, f, '#fast'); await press(p, f, '#fast'); await p.waitForFunction('window.__demo.over', {timeout: 150000, polling: 200}); await C.wait(1500); await press(p, f, '#homeEnd'); }
      else {
        await press(p, f, '#cardA');
        if (route === 'pause bar after a job') {
          await p.waitForFunction('window.__demo.lems.some((b) => b.alive && b.state === "walk" && b.x > 245 && b.x < 265 && b.dir > 0 && b.y < 310)', {timeout: 60000, polling: 30});
          await press(p, f, '#pause');
          let s = await S(p); const b = s.lems.find((x) => x.state === 'walk' && x.x > 235 && x.x < 290 && x.y < 310);
          // the view may still be moving just after Pause: wait, then read where the lemming is and tap that
          await press(p, f, C.jobSel('dig')); await C.wait(1500); s = await S(p); await C.rawTap(p, ...C.bodyXY(s, s.lems.find((x) => x.id === b.id))); await C.wait(400);
          s = await S(p);
          await press(p, f, '#homePause');
          check('A7', 'for real, pause bar after a job: it asks and the page stays', (await S(p)).card === 'leave' && p.url().includes('/critter/') && s.counts.dig === 2, 'card ' + (await S(p)).card + ', dig ' + s.counts.dig + ', ' + p.url());
          await press(p, f, '#cardA');
        } else { await press(p, f, '#pause'); await press(p, f, '#homePause'); check('A7', 'for real, pause bar with no job given: it asks and the page stays', (await S(p)).card === 'leave' && p.url().includes('/critter/'), 'card ' + (await S(p)).card + ', ' + p.url()); await press(p, f, '#cardA'); }
      }
      await went(p, 'for real, ' + route);
      await p.shut();
    }
  } finally { server.close(); server.closeAllConnections?.(); }
});
// the live site's host name, without home=1; and names that only look like it
scenario('A7s', 'dig-down', async () => {
  for (const [host, shows] of [['someone.github.io', true], ['someone.github.io.example.com', false], ['github.example.com', false]]) {
    const p = await C.openPage(env, opt.size, {level: 'dig-down', dpr: 1, play: false, home: false, base: 'https://' + host + '/games/critter/index.html'}); pages.push(p); current = p;
    await C.step(p, 0);
    await only1(p, shows ? 'homeCard' : null, host + ' (no home=1), start card');
    if (shows) {
      await pressHome(p, 'homeCard', host); await clearWent(p);
      await C.tapSel(p, '#cardA'); await P.press(p, '#pause'); await only1(p, 'homePause', host + ', pause bar');
    } else { await C.tapSel(p, '#cardA'); await P.press(p, '#pause'); await only1(p, null, host + ', pause bar'); }
    await p.shut();
  }
});

// ------------------------------------------------------------------ 2.5: Z1, the opening look (only what Z2 keeps)
const zoomLook = (p) => p.evaluate(() => { const e = document.getElementById('zoom'); if (!e) return null; const anims = e.getAnimations({subtree: true}).filter((a) => a.playState !== 'finished'); return {lit: e.classList.contains('sel') || e.classList.contains('on') || e.getAttribute('aria-pressed') === 'true', cls: e.className, anims: anims.map((a) => (a.animationName ?? a.transitionProperty ?? 'animation') + ' x' + a.effect.getTiming().iterations), pulse: anims.filter((a) => a.animationName).map((a) => a.animationName + ' x' + a.effect.getTiming().iterations), css: getComputedStyle(e).animationName}; });
// Step the stopped clock until the look is over (and at most `max` watch seconds): what was seen at every step
const lookRun = (p, inc = 0.05, max = 6) => p.evaluate((inc, max) => {
  const G = window.__demo, seen = [];
  const look = () => ({intro: G.intro ?? null, time: G.time, timer: (document.getElementById('cTime')?.innerText ?? '').trim(), spawned: G.spawned, lost: G.lost, out: G.lems.filter((b) => b.alive).length, counts: Object.values(G.counts).join(), z: G.view.z, x0: G.view.x0, burrow: G.drawn?.burrow ? {...G.drawn.burrow} : null, lit: ['sel', 'on'].some((c) => document.getElementById('zoom').classList.contains(c)) || document.getElementById('zoom').getAttribute('aria-pressed') === 'true'});
  seen.push(look());
  for (let t = 0; t < max && G.intro != null; t += inc) { window.__qaStep(inc); seen.push(look()); }
  return seen;
}, inc, max);
const introSeq = (seen) => seen.map((e) => e.intro).filter((v, i, a) => i === 0 || v !== a[i - 1]);
const introSecs = (seen, inc = 0.05) => seen.filter((e) => e.intro !== null).length * inc;
const clockStill = (seen) => seen.filter((e) => e.intro !== null).every((e) => e.time === 0 && /^0:00\b/.test(e.timer.replace(/^\D*/, '')) && e.spawned === 0 && e.lost === 0 && e.out === 0 && e.counts === seen[0].counts);
const introSaw = (seen) => 'G.intro ' + introSeq(seen).map(String).join(' > ') + ', ' + introSecs(seen).toFixed(2) + ' s; ' + JSON.stringify(seen.filter((e) => e.intro !== null).at(-1) ?? seen[0]);
const partSecs = (seen, names, inc = 0.05) => seen.filter((e) => names.includes(e.intro)).length * inc;
// an ordinary game of the level (no look): the scale of the whole level, and the zoom button's own zoomed-in scale
async function scales(level) {
  const p = await open(level);
  await C.step(p, 1);
  const a = await S(p);
  await C.tapSel(p, '#zoom'); await C.step(p, 1); await C.wait(600); await C.step(p, 1);
  const b = await S(p);
  await p.shut();
  return {whole: a.view.z, zoomed: b.view.z, inner: a.inner};
}
const fullSeq = (seq) => sameList(seq, ['close', 'out', null]) || (!W26 && sameList(seq, ['peek', 'out', null]));
const shortSeq = (seq) => sameList(seq, ['out', null]);

for (const [tag, level] of [['Z1', 'dig-down'], ['Z1b', 'level1']]) scenario(tag, level, async () => {
  const name = C.LEVEL[level].text.name;
  const own = await scales(level);
  const p = await open(level, {intro: true, play: false});
  await C.step(p, 0);
  await C.tapSel(p, '#cardA');
  await C.step(p, 0);                                       // a frame of the look's first picture
  const where = await S(p);
  const zl0 = await zoomLook(p);
  const seen = await lookRun(p), seq = introSeq(seen);
  check('Z1', name + ': after Play the look plays: ' + (W26 ? "'close'" : "'peek' (or 'close')") + ", then 'out', then null", fullSeq(seq), introSaw(seen));
  check('Z1', name + ': until it is over the clock stands at 0:00, nobody comes out, nothing is lost, no job count changes', seen[0].intro !== null && clockStill(seen), introSaw(seen));
  check('Z1', name + ': the whole look takes 1.6 to 3.4 watch seconds', introSecs(seen) >= 1.55 && introSecs(seen) <= 3.45, introSecs(seen).toFixed(2) + ' s');
  const one = partSecs(seen, ['peek', 'close']), out = partSecs(seen, ['out']);
  check('Z1', name + ': the first part (' + (W26 ? "'close'" : "'peek'") + ') takes 0.7 to 1.9 watch seconds', one >= 0.65 && one <= 1.95, one.toFixed(2) + ' s; ' + introSaw(seen));
  check('Z1', name + ": the way out ('out') takes 0.9 to 1.6 watch seconds", out >= 0.85 && out <= 1.65, out.toFixed(2) + ' s; ' + introSaw(seen));
  const first = seen[0], last = seen.at(-1);
  check('Z1', name + ': the last picture is the whole level (the scale of an ordinary game, within 2 per cent)', about(last.z, own.whole, 0.02 * own.whole), 'z ' + last.z.toFixed(3) + ', whole level ' + own.whole.toFixed(3));
  if (!W26) {                                               // 2.6 starts closer (Z2)
    check('Z1', name + ": the first picture has the zoom button's own zoomed-in scale (within 3 per cent)", own.zoomed > own.whole * 1.05 && about(first.z, own.zoomed, 0.03 * own.zoomed), 'z ' + first.z.toFixed(3) + ', after one press of #zoom ' + own.zoomed.toFixed(3) + ', whole ' + own.whole.toFixed(3));
    const [W, H] = where.inner, B = C.LEVEL[level].burrow;
    if (B) {
      const d = first.burrow, cx = d && d.x + d.w / 2, cy = d && d.y + d.h / 2;
      check('Z1', name + ': the first picture shows the way in: the burrow hole is on the screen', !!d && cx >= 0 && cx <= W && cy >= 0 && cy <= H, 'G.drawn.burrow ' + JSON.stringify(d) + ', screen ' + W + 'x' + H);
    } else {
      const left = screenXY({...where, view: {...where.view, x0: first.x0, z: first.z}}, 0, 0)[0];
      check('Z1', name + ": the first picture shows the way in: the level's left side is on the screen", left >= -2 && left <= W, "the level's left side is at screen x " + left.toFixed(1) + ' of ' + W);
    }
  }
  check('Z1', name + ': it starts zoomed in, with the zoom button lit, and ends on a wider picture with the light off', first.z > last.z * 1.15 && first.lit === true && last.lit === false, 'z ' + first.z.toFixed(2) + ' -> ' + last.z.toFixed(2) + ', lit ' + first.lit + ' -> ' + last.lit + ' (' + JSON.stringify(zl0) + ')');
  // the two pulses, as they come to rest: an animation on the button, or its class or animation-name changing
  const zooms = [];
  for (let k = 0; k < 8; k++) { zooms.push(await zoomLook(p)); await C.step(p, 0.1); await C.wait(60); }
  await C.wait(2500); await C.step(p, 2);
  const rest = await zoomLook(p);
  // a CSS animation is a pulse, a transition (the light fading) is not; with none, the class or animation-name changing
  const animated = zooms.filter((z) => z.pulse.length);
  const pulsing = animated.length ? animated : zooms.filter((z) => z.cls !== rest.cls || z.css !== rest.css);
  check('Z1', name + ': as the picture comes to rest the zoom button pulses', pulsing.length > 0, 'seen ' + JSON.stringify(zooms.slice(0, 4)) + ', at rest ' + JSON.stringify(rest));
  note('Z1: the zoom button at rest after the look: ' + JSON.stringify(rest) + '; while pulsing: ' + JSON.stringify(pulsing[0] ?? null));
  // "twice" can be read where the pulse is a CSS animation: the number of times it runs
  const runsOf = animated.flatMap((z) => z.pulse);
  if (runsOf.length) check('Z1', name + ': it pulses twice', runsOf.some((x) => / x2$/.test(x)), [...new Set(runsOf)].join(', '));
  else note('Z1: the pulse is not an animation that can be counted: "twice" was not checked');
  const t0 = (await S(p)).time; await C.step(p, 3);
  const s = await S(p);
  check('Z1', name + ': when it is over the clock runs and the lemmings come out', about(s.time - t0, 3, 0.15) && s.spawned > 0 && s.lems.length > 0 && s.intro === null, 'time ' + t0.toFixed(2) + ' -> ' + s.time.toFixed(2) + ', out ' + s.lems.length);
});
scenario('Z1c', 'dig-down', async () => {
  const plain = await open('dig-down');
  const whole = (await S(plain)).view.z;
  for (const [what, after, act] of [
    ['a tap on the level, at once', 0.1, async (p) => { const [W, H] = (await S(p)).inner; await C.tapAt(p, W / 2, H * 0.55); }],
    ['a tap on a job button, on the way out', null, async (p) => { await C.tapAt(p, ...(await C.centre(p, C.jobSel('dig')))); }]]) {
    const p = await open('dig-down', {intro: true, play: false});
    await C.step(p, 0); await C.tapSel(p, '#cardA');
    if (after === null) await P.when(p, 'G.intro === "out"', 5, "the look's way out", 0.05); else await C.step(p, after);
    const before = await S(p);
    await act(p); await C.step(p, 0);
    const s = await S(p), d = await moved(p, 1);
    check('Z1', what + ', skips the look: G.intro null, the picture straight out, the clock starts', before.intro !== null && s.intro === null && about(s.view.z, whole, 0.02 * whole) && about(d, 1, 0.1), 'G.intro ' + before.intro + ' -> ' + s.intro + ', z ' + s.view.z.toFixed(2) + ' (whole level ' + whole.toFixed(2) + '), 1 s moved ' + d.toFixed(2));
  }
});
scenario('Z1c', 'dig-down', async () => {
  for (const sel of ['#pause', '#fast', '#zoom']) {
    const p = await open('dig-down', {intro: true, play: false});
    await C.step(p, 0); await C.tapSel(p, '#cardA'); await C.step(p, 0.1);
    const before = await S(p);
    await C.tapAt(p, ...(await C.centre(p, sel)));
    const at = await S(p);                                  // straight after the tap, before the clock is stepped
    await C.step(p, 0);
    const s = await S(p), z = await zoomLook(p);
    check('Z1', 'a tap on ' + sel + ' during the look skips it at once: G.intro null', before.intro !== null && at.intro === null && s.intro === null, 'G.intro ' + before.intro + ' -> ' + at.intro + ' -> ' + s.intro);
    note('Z1: after a tap on ' + sel + ' during the look: paused ' + s.paused + ', speed ' + s.speed + 'x, zoom button ' + (z.lit ? 'lit' : 'not lit'));
  }
});
scenario('Z1d', 'dig-down', async () => {
  const whole = {'dig-down': (await scales('dig-down')).whole, 'soft-landing': (await scales('soft-landing')).whole};
  const p = await open('dig-down', {intro: true, play: false});
  const play = async () => { await C.ready(p); await C.step(p, 0); if ((await S(p)).card === 'start') { await C.tapSel(p, '#cardA'); await C.step(p, 0); } };
  const arrow = async (sel, name) => {
    await C.tapSel(p, sel); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA');
    await p.waitForFunction('window.__demo.level && window.__demo.level.text.name === "' + name + '" && window.__demo.view', {timeout: 60000, polling: 50});
    await play();
  };
  const short = (seen) => shortSeq(introSeq(seen)) && introSecs(seen) >= 0.25 && introSecs(seen) <= 0.65 && clockStill(seen);
  const eases = (what, seen, z) => {
    const a = seen[0], b = seen.at(-1);
    check('Z1', what + ': a quick ease out, its first picture closer than its last, its last the whole level', a.intro !== null && a.z > b.z * 1.01 && about(b.z, z, 0.02 * z), 'z ' + a.z.toFixed(3) + ' -> ' + b.z.toFixed(3) + ', whole level ' + z.toFixed(3));
  };
  await play(); await lookRun(p); await C.step(p, 1);
  await C.tapSel(p, '#again');
  if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA');
  await play();
  let seen = await lookRun(p);
  check('Z1', "after \"Start again\" on the same level: the short version, 'out' only, about 0.4 s, clock still until then", short(seen), introSaw(seen));
  eases('after "Start again"', seen, whole['dig-down']);
  await arrow('#next', 'Stand Guard');
  seen = await lookRun(p);
  check('Z1', 'the next level, played for the first time in the visit, gets the full look', fullSeq(introSeq(seen)) && introSecs(seen) >= 1.55, introSaw(seen));
  await C.step(p, 1);
  await arrow('#prev', 'Dig Down');
  seen = await lookRun(p);
  check('Z1', 'a level already played in this visit, come back to by the arrow, does not get the full look again (no first part, over within 0.65 s)', !introSeq(seen).some((v) => v === 'peek' || v === 'close') && introSecs(seen) <= 0.65, introSaw(seen));
  note('Z1: coming back to Dig Down by the arrow: ' + (introSecs(seen) ? 'G.intro ' + introSeq(seen).map(String).join(' > ') + ', ' + introSecs(seen).toFixed(2) + ' s' : 'no look at all'));
  const q = await open('soft-landing', {intro: true, play: false});
  await C.step(q, 0); await C.tapSel(q, '#cardA'); await lookRun(q);
  await P.when(q, 'G.over', 150, 'the level to end by itself', 0.25); await P.endUp(q);
  await C.tapSel(q, '#endAgain'); await C.ready(q); await C.step(q, 0);
  if ((await S(q)).card === 'start') { await C.tapSel(q, '#cardA'); await C.step(q, 0); }
  seen = await lookRun(q);
  check('Z1', "after \"Play again\" on the end card: the short version, 'out' only, about 0.4 s", short(seen), introSaw(seen));
  eases('after "Play again"', seen, whole['soft-landing']);
});
scenario('Z1e', 'dig-down', async () => {
  const p = await open('dig-down', {play: false});
  await C.step(p, 0); await C.tapSel(p, '#cardA');
  const a = await S(p), d = await moved(p, 1);
  check('Z1', 'with ?qa=1 alone the look is skipped: G.intro stays null and the clock runs at once', a.intro === null && about(d, 1) && (await S(p)).intro === null, 'G.intro ' + a.intro + ', 1 s moved ' + d.toFixed(2));
  for (const intro of [false, true]) {
    const f = await open('dig-down', {film: true, intro});
    const seen = await f.evaluate(() => { const G = window.__demo, v = []; for (let i = 0; i < 90; i++) { v.push(G.intro ?? null); window.__film(1 / 30); } return {v: [...new Set(v)], time: G.time}; });
    check('Z1', 'never in film mode (?film=1' + (intro ? '&intro=1' : '') + ')', sameList(seen.v, [null]) && seen.time > 1.5, 'G.intro seen ' + JSON.stringify(seen.v) + ', time after 3 s of film ' + seen.time.toFixed(2));
  }
});
// real time, no ?qa=1 (with the real-time set, the machine otherwise idle)
scenario('Z1r', 'dig-down', async () => {
  const p = await open('dig-down', {qa: false, intro: false, play: false});
  await p.evaluate(() => { const rec = window.__look = []; const tick = () => { const G = window.__demo; rec.push({at: performance.now(), intro: G.intro ?? null, time: G.time}); if (rec.length < 2000) setTimeout(tick, 40); }; tick(); });
  await C.tapAt(p, ...(await C.centre(p, '#cardA')));
  await C.wait(6500);
  const rec = await p.evaluate(() => window.__look);
  const on = rec.filter((e) => e.intro !== null), seq = introSeq(rec).filter((v, i) => !(i === 0 && v === null));
  const secs = on.length ? (on.at(-1).at - on[0].at) / 1000 : 0;
  check('Z1', 'for real (no ?qa=1): after Play the look plays for a while, then G.intro is null', fullSeq(seq) && secs > 1.2 && secs < 5, 'G.intro ' + seq.map(String).join(' > ') + ', ' + secs.toFixed(2) + ' s');
  check('Z1', 'for real: the clock stays at 0 until it is over, then runs', on.length > 0 && on.every((e) => e.time === 0) && rec.at(-1).time > 1, 'largest time during it ' + Math.max(0, ...on.map((e) => e.time)).toFixed(2) + ', at the end ' + rec.at(-1).time.toFixed(2));
});

// ------------------------------------------------------------------ 2.5: E1, going home
// Every step of the stopped clock, whoever takes it, is written down: who is drawn leaving, who the rules have counted.
const recordHome = (p) => p.evaluate(() => {
  const f = window.__qaStep, G = window.__demo, rec = window.__home = []; let watch = 0;
  // the end card is "on the page" as soon as it is displayed at all, whatever its opacity (it fades in on the real clock)
  const shown = (id) => { const e = document.getElementById(id); if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return false; } return e.getBoundingClientRect().width > 1; };
  const note = () => rec.push({need: G.level.need, exit: G.lems.filter((b) => b.state === 'exit').map((b) => b.id), watch, t: G.time, paused: !!G.paused, over: !!G.over, home: G.home, total: G.level.total, lv: (G.drawn?.leaving ?? []).map((x) => (typeof x === 'object' ? x.id : x)), hasList: Array.isArray(G.drawn?.leaving), counter: (document.getElementById('cHome')?.innerText ?? '').replace(/\s+/g, ' ').trim(), end: shown('end')});
  const g = (s) => { const r = f(s); if (!G.paused) watch += s; note(); return r; };
  g.counted = f.counted; window.__qaStep = g; note();
});
const homeRec = (p) => p.evaluate(() => window.__home);
// id -> {from, to, watch, game}: from the step it is first listed to the step it is first gone
function stays(rec) {
  const out = new Map();
  for (const e of rec) {
    for (const id of e.lv) if (!out.has(id)) out.set(id, {from: e, to: null});
    for (const [id, v] of out) if (!v.to && !e.lv.includes(id)) v.to = e;
  }
  return [...out].map(([id, v]) => ({id, from: v.from, to: v.to, watch: v.to ? v.to.watch - v.from.watch : null, game: v.to ? v.to.t - v.from.t : null}));
}
async function playHome(speed) {
  const p = await open('dig-down');
  for (let k = 0; k < 3 && (await S(p)).speed !== speed; k++) await P.press(p, '#fast');
  await recordHome(p);
  await P.solve(p, 'dig-down', {inc: 0.05 / speed});
  await C.until(p, 'G.over', 400, 0.05 / speed);
  await P.endUp(p);
  const rec = await homeRec(p), s = await S(p);
  await p.shut();
  return {rec, s};
}
// TAPS says "about 1.2 seconds" (2.6: 1.4). The rules also hold ONE lemming of a level back to wave, the one that makes the
// pass mark, which TAPS does not mention: that one only may stay longer, up to 2.7 s. It is the need-th to be listed; if two
// are first listed at the same step, either of them.
const ownTime = (g, lo = 0.9, hi = 1.8) => g !== null && g >= lo && g <= hi;
const wavers = (list, need) => list.filter((x) => x.from === list[need - 1]?.from).map((x) => x.id);
// the lemmings whose stay, in seconds of the game's clock, is outside what is allowed (of two that may wave, one only)
const wrongStays = (list, wave) => {
  let longer = 0;
  return list.filter((x) => !(ownTime(x.game) || (wave.includes(x.id) && ownTime(x.game, 1.8, 2.7) && ++longer === 1)));
};
const staySaid = (list, wrong, need) => wrong.map((x) => 'lemming ' + x.id + (x.game === null ? ' was never gone from the list' : ' was drawn leaving for ' + x.game.toFixed(2) + ' s of the game\'s clock') + '; it was number ' + (list.indexOf(x) + 1) + ' to reach the door, and the level needs ' + need).join('. ');
const noteLong = (list, wave, k = 1) => {
  for (const x of list) if (x.watch !== null && x.watch * k > 1.8) note('E1: at ' + k + 'x lemming ' + x.id + ' was drawn leaving for ' + x.watch.toFixed(2) + ' watch s (' + x.game.toFixed(2) + ' game s), longer than the rest; ' + (wave.includes(x.id) ? 'it is the one that makes the pass mark' : 'it is NOT the one that makes the pass mark') + '; it was number ' + (list.indexOf(x) + 1) + ' to be listed (TAPS does not mention a longer stay)');
};
const staySaw = (list) => list.map((x) => x.id + ':' + (x.watch === null ? 'never gone' : x.watch.toFixed(2) + 'w/' + x.game.toFixed(2) + 'g')).join(' ');
scenario('E1', 'dig-down', async () => {
  const {rec, s} = await playHome(1);
  const list = stays(rec);
  check('E1', 'G.drawn.leaving lists every lemming that goes home while it is drawn leaving', rec.every((e) => e.hasList) && s.home === 10 && list.length === 10, 'home ' + s.home + ', listed ' + list.length + ': ' + staySaw(list));
  const wave = wavers(list, rec[0].need);
  check('E1', 'each is in it for about 1.2 s of the game\'s clock (0.9 to 1.8; only the one that makes the pass mark, number ' + rec[0].need + ' to be listed, may be longer, up to 2.7)', list.length > 0 && !wrongStays(list, wave).length, staySaid(list, wrongStays(list, wave), rec[0].need) + ' (all: ' + staySaw(list) + ')');
  noteLong(list, wave);
  // every lemming the rules have on its way out through the door is listed from that very step (one step allowed)
  const late = [], outs = new Set();
  let beside = 0;
  rec.forEach((e, i) => {
    for (const id of e.exit) if (!outs.has(id)) {
      outs.add(id);
      if (e.lv.some((o) => o !== id)) beside++;
      if (!e.lv.includes(id) && !rec[i + 1]?.lv.includes(id)) late.push({id, t: +e.t.toFixed(2), listed: e.lv});
    }
  });
  if (!outs.size) note('E1: no lemming was ever seen in a state "exit" on the page: that each is listed from the step it goes out was not judged');
  else {
    check('E1', 'every lemming is listed from the very step the rules have it on its way out through the door, also when another is already leaving (' + outs.size + ' seen going out, ' + beside + ' of them beside another)', !late.length, JSON.stringify(late.slice(0, 4)));
  }
  const ticks = [];
  for (let i = 1; i < rec.length; i++) if (rec[i].home > rec[i - 1].home) {
    const e = rec[i], shown = Math.max(...(e.counter.match(/\d+/g) ?? [-1]).slice(0, 1).map(Number));
    ticks.push({ok: shown === e.home, t: +e.t.toFixed(2), home: e.home, counter: e.counter, before: rec[i - 1].lv, now: e.lv});
  }
  check('E1', 'the home counter shows the new number at the step the rules count a lemming home', ticks.length >= 2 && ticks.every((x) => x.ok), JSON.stringify(ticks.filter((x) => !x.ok).slice(0, 3)) + ' (' + ticks.length + ' ticks)');
  // TAPS does not say whether the picture outlasts the count: written down, not judged
  const counted = list.filter((x) => x.to && x.to.home > rec[rec.indexOf(x.to) - 1].home).length;
  note('E1: ' + counted + ' of ' + list.length + ' left G.drawn.leaving at the very step they were counted home (the picture ends with the count, it does not run on after it)');
  const full = rec.findIndex((e) => e.home === e.total), endAt = rec.findIndex((e) => e.end);
  check('E1', 'the end card is never on the page, not even fading in, while G.drawn.leaving lists anybody, and comes once the list is empty', full >= 0 && endAt >= full && rec.every((e) => !(e.end && e.lv.length)), 'all home at step ' + full + ', card first on the page at step ' + endAt + ' of ' + rec.length + ', ' + JSON.stringify(rec.find((e) => e.end && e.lv.length) ?? rec[endAt] ?? null));
  const both = rec.filter((e) => e.lv.length >= 2);
  if (!both.length) return check('E1', 'set up: a moment with two leaving at once in this play of Dig Down (a stable level), to see that neither waits', false, 'none in ' + rec.length + ' steps: ' + staySaw(list));
  const ids = [...new Set(both.flatMap((e) => e.lv))], two = list.filter((x) => ids.includes(x.id));
  // how long each takes is judged above, once: here only that one is first listed while another is still listed
  const together = two.some((x) => two.some((y) => y !== x && y.from.t > x.from.t && (!x.to || y.from.t < x.to.t)));
  check('E1', 'two leaving at once overlap, neither waiting: one is first listed while another is still listed (' + two.length + ' overlapped)', together, staySaw(two));
});
scenario('E1b', 'dig-down', async () => {
  const one = await playHome(1), base = stays(one.rec);
  noteLong(base, wavers(base, one.rec[0].need));
  // the 0.9 to 1.8 band is E1's to judge: here only that the speed changes the watch time and not the game time
  const gone = (a) => a.every((x) => x.to), close = (a, b) => Math.abs(a - b) <= 0.12;
  for (const speed of [2, 4]) {
    const {rec, s} = await playHome(speed), list = stays(rec);
    noteLong(list, wavers(list, rec[0].need), speed);
    // The last pictures may run on after the level has ended, when G.time stands still: a stay is therefore measured on the
    // watch and multiplied by the speed; while the level is on, G.time must agree with it.
    const was = gone(base) ? base.map((x) => x.watch).sort((x, y) => x - y) : [], now = gone(list) ? list.map((x) => x.watch * speed).sort((x, y) => x - y) : [];
    const sameGame = gone(base) && gone(list) && now.length === was.length && now.every((g, i) => close(g, was[i]));
    const onWatch = gone(list) && list.every((x) => (x.to.over ? x.game <= x.watch * speed + 0.12 : close(x.watch * speed, x.game)));
    check('E1', 'at ' + speed + 'x each stays as long by the game\'s clock as at 1x, and ' + (speed === 2 ? 'half' : 'a quarter') + ' of that on the player\'s watch', s.speed === speed && list.length >= 8 && sameGame && onWatch, 'speed ' + s.speed + '; at 1x ' + staySaw(base) + '; at ' + speed + 'x ' + staySaw(list));
  }
});
scenario('E1c', 'dig-down', async () => {
  const p = await open('dig-down');
  await recordHome(p);
  await P.solve(p, 'dig-down', {inc: 0.05, stop: 'G.drawn.leaving.length > 0'});
  await P.when(p, 'G.drawn.leaving.length > 0', 200, 'somebody to be drawn leaving', 0.05);
  await C.step(p, 0.3);
  await P.press(p, '#pause');
  const a = await S(p); await C.step(p, 4); const b = await S(p);
  check('E1', 'paused, the leaving does not move on: after 4 watch seconds the same are still leaving', a.paused && a.drawn.leaving.length > 0 && sameList(a.drawn.leaving, b.drawn.leaving) && a.time === b.time, 'leaving ' + JSON.stringify(a.drawn?.leaving) + ' -> ' + JSON.stringify(b.drawn?.leaving) + ', time ' + a.time + ' -> ' + b.time);
  await P.press(p, '#resume');
  const first = (await S(p)).drawn.leaving.map((x) => (typeof x === 'object' ? x.id : x))[0];
  await C.until(p, '!G.drawn.leaving.map((x) => typeof x === "object" ? x.id : x).includes(' + first + ')', 5, 0.05);
  const one = stays(await homeRec(p)).find((x) => x.id === first);
  check('E1', 'and it takes up where it stopped: its time without the pause is about 1.2 s', !!one && ownTime(one.game), staySaw(one ? [one] : []));
});

// ------------------------------------------------------------------ 2.5: C1, coats
// G.drawn.coats as a list of [id, coat]: TAPS names no format, so the coat is whatever goes with the id, compared as found
const COATS = `(() => { const c = window.__demo.drawn?.coats; if (!c) return null; const val = (e) => { if (e === null || typeof e !== 'object') return JSON.stringify(e); if ('coat' in e) return JSON.stringify(e.coat); const o = {...e}; delete o.id; delete o.little; return JSON.stringify(o); };
  return Array.isArray(c) ? c.map((e) => (Array.isArray(e) ? [Number(e[0]), JSON.stringify(e[1])] : [Number(e.id), val(e)])) : Object.entries(c).map(([k, v]) => [Number(k), val(v)]); })()`;
// Run on until every lemming of the level has been drawn (or 60 s): {coats: id -> coat, changed: ids whose coat changed}
const gather = (p, film = false) => p.evaluate((src, film) => {
  const G = window.__demo, coats = {}, changed = [], shape = JSON.stringify(G.drawn?.coats ?? null).slice(0, 300);
  let raw = shape;
  for (let t = 0; t < 70; t += 0.2) {
    if (film) { for (let i = 0; i < 6; i++) window.__film(1 / 30); } else window.__qaStep(0.2);
    for (const [id, c] of eval(src) ?? []) { if (id in coats && coats[id] !== c) changed.push(id); coats[id] = c; }
    if ((G.drawn?.coats?.length ?? 2) > 1 || Object.keys(G.drawn?.coats ?? {}).length > 1) raw = JSON.stringify(G.drawn.coats).slice(0, 300);
    if (Object.keys(coats).length >= G.level.total) break;
  }
  return {coats, changed: [...new Set(changed)], raw, total: G.level.total};
}, COATS, film);
// the other eight coats' pictures load behind the game: wait for the network to be quiet before judging
const sheetsIn = async (p) => { await p.waitForNetworkIdle({idleTime: 1200, timeout: 90000}).catch(() => {}); await C.wait(800); await C.step(p, 0); };
const order = (g) => Array.from({length: g.total}, (_, i) => g.coats[i]);
const orderSaw = (g) => order(g).map((x) => x ?? '-').join(' ');
const sameCoats = (a, b) => sameList(order(a), order(b)) && !b.changed.length;
scenario('C1', 'dig-down', async () => {
  const orders = {};
  for (const name of PART.levels) {
    const n = C.LEVELS.indexOf(name);
    const title = C.LEVEL[name].text.name;
    let p = await open(name); await sheetsIn(p);
    const a = await gather(p);
    const tally = {}; for (const c of Object.values(a.coats)) tally[c] = (tally[c] ?? 0) + 1;
    const uses = Object.values(tally).sort().join();
    check('C1', title + ': in the ten, all nine coats appear, one of them twice', Object.keys(a.coats).length === 10 && uses === '1,1,1,1,1,1,1,1,2' && !a.changed.length, 'coats by id ' + orderSaw(a) + (a.changed.length ? '; changed during play: ' + a.changed : ''));
    if (n === 0) note('C1: G.drawn.coats reads like ' + a.raw);
    note('C1: ' + title + ' order ' + orderSaw(a));
    orders[name] = order(a).join();
    await C.tapSel(p, '#again'); if ((await S(p)).card === 'leave') await C.tapSel(p, '#cardA'); if ((await S(p)).card === 'start') await C.tapSel(p, '#cardA');
    const b = await gather(p);
    check('C1', title + ': a second play has the same lemming in the same coat', sameCoats(a, b), orderSaw(a) + ' | then ' + orderSaw(b));
    await p.shut();
    p = await open(name, {play: false}); await sheetsIn(p); await showMe(p);
    const d = await gather(p);
    check('C1', title + ': and so has the demo', sameCoats(a, d), orderSaw(a) + ' | demo ' + orderSaw(d));
    await p.shut();
    p = await open(name, {film: true}); await p.waitForNetworkIdle({idleTime: 1200, timeout: 90000}).catch(() => {}); await C.wait(800);
    const f = await gather(p, true);
    check('C1', title + ': and film mode', sameCoats(a, f), orderSaw(a) + ' | film ' + orderSaw(f));
    await p.shut();
  }
  for (const name of PART.levels) {
    const n = C.LEVELS.indexOf(name);
    if (!n) continue;
    const before = C.LEVELS[n - 1], was = orders[before] ?? order((await ordinaryCoats(before)).g).join();
    check('C1', C.LEVEL[name].text.name + ': its order of coats is not that of the level before it', orders[name] !== was, before + ' and ' + name + ': ' + was);
  }
  const twins = [], seen = PART.levels.map((name) => [C.LEVELS.indexOf(name) + 1, orders[name]]);
  seen.forEach(([i, o]) => seen.forEach(([j, q]) => { if (j > i && o === q) twins.push(i + '=' + j); }));
  if (twins.length) note('C1: levels with the same order of coats: ' + twins.join(', '));
});
// the pixels of the game's canvas in a box given in CSS pixels
const grab = (p, box) => p.evaluate(({x, y, w, h}) => { const v = document.getElementById('view'), r = v.getBoundingClientRect(), k = v.width / r.width; const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(v, (x - r.left) * k, (y - r.top) * k, w * k, h * k, 0, 0, c.width, c.height); return Array.from(g.getImageData(0, 0, c.width, c.height).data); }, box);
const differing = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 40) n++; return n / (a.length / 4); };
// the pixel proof: a walker standing alone is looked at, and then the same place with nobody there
async function reallyDrawn(p, what) {
  await C.step(p, 0.05);
  const b = await C.until(p, 'L.find((x) => x.state === "walk" && L.every((o) => o === x || Math.hypot(o.x - x.x, o.y - x.y) > 26))?.id', 60, 0.05);
  if (b === null) return check('C1', what + ' set up: a walker standing alone to look at', false, JSON.stringify((await S(p)).lems.map((x) => [x.state, Math.round(x.x), Math.round(x.y)])));
  const s = await S(p), k = C.scale(s), l = s.lems.find((x) => x.id === b);
  const [fx, fy] = screenXY(s, l.x, l.y), box = {x: fx - 7 * k, y: fy - 24 * k, w: 14 * k, h: 22 * k};
  const there = await grab(p, box);
  const empty = 'L.every((o) => Math.abs(o.x - ' + l.x + ') > 24 || Math.abs(o.y - ' + l.y + ') > 40)';
  await P.when(p, empty, 60, 'the place to be empty', 0.05);
  const without = await grab(p, box);
  const d = differing(there, without);
  check('C1', what + ' and a lemming really is drawn there, not blank (the pixels at its place differ from the same place empty)', d > 0.08, (d * 100).toFixed(0) + '% of the box differs');
}
// the coats of an ordinary game of the level (every sheet in), and the first of them: the smallest number, or "snow"
async function ordinaryCoats(level) {
  const p = await open(level); await sheetsIn(p);
  const g = await gather(p);
  await p.shut();
  const vals = Object.values(g.coats).map((v) => JSON.parse(v));
  const first = vals.length && vals.every((v) => typeof v === 'number') ? JSON.stringify(Math.min(...vals))
    : vals.length && vals.every((v) => typeof v === 'string') ? JSON.stringify('snow') : null;
  return {g, first};
}
const allFirst = (what, a, first) => {
  const one = new Set(Object.values(a.coats));
  check('C1', what + ' everybody is listed, all in the FIRST coat', Object.keys(a.coats).length === 10 && first !== null && one.size === 1 && one.has(first),
    (first === null ? 'shape not understood; ' : 'the first coat is ' + first + '; ') + 'coats by id ' + orderSaw(a));
};
scenario('C1b', 'dig-down', async () => {
  const {first} = await ordinaryCoats('dig-down');
  const p = await C.openPage(env, opt.size, {level: 'dig-down', dpr: 1, slow: true}); pages.push(p); current = p;
  const refused = new Set();
  await p.setRequestInterception(true);
  p.on('request', (r) => { const m = /\/(lem_[2-9]\.webp)(\?|$)/.exec(r.url()); if (m) { refused.add(m[1]); r.abort('blockedbyclient'); } else r.continue(); });
  await C.load(p, p.url0); await C.startPlaying(p);
  await p.waitForNetworkIdle({idleTime: 1200, timeout: 90000}).catch(() => {});
  const a = await gather(p);
  check('C1', 'the eight extra sheets are refused (the check really blocked them)', refused.size === 8, 'refused ' + refused.size + ': ' + [...refused].join(' '));
  note('C1b: with the eight sheets refused every lemming is listed with coat ' + [...new Set(Object.values(a.coats))].join(', '));
  allFirst('with them refused', a, first);
  await reallyDrawn(p, 'with them refused');
});
// sheets that come late: held back (neither answered nor refused) while the game runs, then let through
scenario('C1c', 'dig-down', async () => {
  const {g, first} = await ordinaryCoats('dig-down');
  const p = await C.openPage(env, opt.size, {level: 'dig-down', dpr: 1, slow: true}); pages.push(p); current = p;
  const held = [];
  let holding = true;
  await p.setRequestInterception(true);
  p.on('request', (r) => { if (holding && /\/lem_[2-9]\.webp(\?|$)/.test(r.url())) held.push(r); else r.continue(); });
  // not C.load: it waits for the page's load event, which a held picture may put off for ever
  await p.goto(p.url0, {waitUntil: 'domcontentloaded', timeout: 180000});
  p.qa = true; p.stepName = '__qaStep';
  await C.ready(p); await C.settle(p); await C.startPlaying(p);
  await C.wait(2000);
  const a = await gather(p);
  check('C1', 'late sheets, set up: the extra sheets are asked for and held back', held.length > 0, 'held ' + held.length);
  note('C1c: ' + held.length + ' of the extra sheets were asked for while held back');
  allFirst('while the sheets are on their way', a, first);
  await reallyDrawn(p, 'while the sheets are on their way');
  const before = (await S(p)).lems.map((b) => b.id);
  holding = false;
  for (const r of held) await r.continue().catch(() => {});
  await sheetsIn(p);
  const latest = {};
  let secs = 0, right = false;
  for (; secs < 5 && !right; secs += 0.2) {
    await C.step(p, 0.2); await C.wait(60);
    for (const [id, c] of (await p.evaluate(COATS)) ?? []) latest[id] = c;
    right = Array.from({length: g.total}, (_, i) => latest[i] === g.coats[i]).every(Boolean);
  }
  const got = {coats: latest, total: g.total};
  check('C1', 'once they have arrived, within a few seconds nine coats are listed among the ten, each lemming in the coat it has in an ordinary game',
    right && new Set(Object.values(latest)).size === 9, 'alive at the release ' + before.length + '; after ' + secs.toFixed(1) + ' s ' + orderSaw(got) + ' | ordinary ' + orderSaw(g));
});
// one coat for its whole life: the level played by its own solution to the end, every step written down
scenario('C1d', 'dig-down', async () => {
  const p = await open('dig-down'); await sheetsIn(p);
  await p.evaluate((src) => {
    const f = window.__qaStep, G = window.__demo, life = window.__life = {};
    const note = () => {
      const leaving = (G.drawn?.leaving ?? []).map((x) => (typeof x === 'object' ? x.id : x)), listed = new Set();
      for (const [id, c] of eval(src) ?? []) {
        listed.add(id);
        const e = life[id] ??= {coats: [], states: [], door: 0, unlisted: 0}, state = G.lems.find((b) => b.id === id)?.state ?? '?';
        if (e.coats.at(-1) !== c) e.coats.push(c);
        if (!e.states.includes(state)) e.states.push(state);
        if (leaving.includes(id)) e.door++;
      }
      for (const id of leaving) if (!listed.has(id)) (life[id] ??= {coats: [], states: [], door: 0, unlisted: 0}).unlisted++;
    };
    const g = (s) => { const r = f(s); note(); return r; };
    g.counted = f.counted; window.__qaStep = g; note();
  }, COATS);
  await P.solve(p, 'dig-down', {inc: 0.05});
  await C.until(p, 'G.over', 400, 0.05);
  await P.endUp(p);
  const life = await p.evaluate(() => window.__life), s = await S(p), ids = Object.keys(life);
  const states = [...new Set(ids.flatMap((i) => life[i].states))];
  note('C1d: states the lemmings were listed in over the whole game: ' + states.join(', '));
  check('C1', 'set up: Dig Down played to the end, all ten home, and listed at work, falling and on the way out', s.home === 10 && ids.length === 10 && ['dig', 'fall', 'exit'].every((x) => states.includes(x)), 'home ' + s.home + ', ids ' + ids.length + ', states ' + states.join(' '));
  const unlisted = ids.filter((i) => !life[i].door || life[i].unlisted);
  check('C1', 'every lemming is listed with its coat while it is drawn going in at the door', !unlisted.length, unlisted.map((i) => i + ': ' + life[i].door + ' frames listed, ' + life[i].unlisted + ' not').join('; '));
  const changed = ids.filter((i) => life[i].coats.length !== 1);
  check('C1', "no lemming's coat ever changes, from the first frame it is listed in to the last", ids.length === 10 && !changed.length, changed.map((i) => i + ': ' + life[i].coats.join(' > ')).join('; '));
});
// from the drawing itself: which source picture each listed lemming is drawn from (drawImage is wrapped before the page loads)
scenario('C1e', 'dig-down', async () => {
  const p = await C.openPage(env, opt.size, {level: 'dig-down', dpr: 1, slow: true}); pages.push(p); current = p;
  await p.evaluateOnNewDocument(() => {
    const ids = new WeakMap(), P = CanvasRenderingContext2D.prototype, drawImage = P.drawImage;
    let n = 0;
    window.__draws = null;
    P.drawImage = function (img, ...a) {
      // a cell (up to 400 wide) of a big sheet (1500 wide or more) drawn on the game's canvas
      const W = img.naturalWidth || img.width;
      if (window.__draws && this.canvas.id === 'view' && a.length >= 8 && W >= 1500 && a[2] <= 400) {
        if (!ids.has(img)) ids.set(img, ++n);
        const [, , , , dx, dy, dw, dh] = a, m = this.getTransform(), x = dx + dw / 2, y = dy + dh / 2;
        window.__draws.push({src: ids.get(img), x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f, w: Math.abs(m.a * dw), h: Math.abs(m.d * dh)});
      }
      return drawImage.call(this, img, ...a);
    };
  });
  await C.load(p, p.url0); await C.startPlaying(p); await sheetsIn(p);
  const seen = await p.evaluate((src) => {
    const G = window.__demo, seen = {};
    for (let t = 0; t < 60; t += 0.2) {
      window.__draws = []; window.__qaStep(0.2);
      const v = G.view, L = G.lems.filter((b) => b.alive && b.state === 'walk');
      for (const [id, c] of eval(src) ?? []) {
        const b = L.find((o) => o.id === id);
        if (!b || L.some((o) => o !== b && Math.abs(o.x - b.x) < 8 && Math.abs(o.y - b.y) < 30)) continue;       // only one that stands clear
        const px = (b.x - v.x0) * v.z, py = (b.y - 10 - v.y0) * v.z;
        const mine = window.__draws.filter((d) => Math.abs(d.x - px) < 4 * v.z && Math.abs(d.y - py) < d.h / 2 && d.w > 30 * v.z && d.w < 90 * v.z);
        const e = seen[id] ??= {coat: c, srcs: [], n: 0};
        for (const d of mine) { if (!e.srcs.includes(d.src)) e.srcs.push(d.src); e.n++; }
      }
      window.__draws = null;
      if (Object.keys(seen).length >= G.level.total && Object.values(seen).every((e) => e.n >= 3)) break;
    }
    return seen;
  }, COATS);
  const ids = Object.keys(seen), saw = ids.map((i) => i + ': coat ' + seen[i].coat + ' from picture ' + (seen[i].srcs.join('+') || '-') + ' (' + seen[i].n + ')').join('; ');
  const found = ids.length === 10 && ids.every((i) => seen[i].n >= 3);
  check('C1', 'set up: the drawing of each of the ten is seen (a cell of a sheet, at its place, while it stands clear)', found, saw || 'none');
  if (!found) return;
  const byCoat = {};
  for (const i of ids) (byCoat[seen[i].coat] ??= new Set()).add(seen[i].srcs.join('+'));
  const each = Object.values(byCoat).map((x) => [...x]);
  check('C1', 'different coats are drawn from different pictures, the two that share a coat from the same one: nine pictures in all',
    each.length === 9 && each.every((x) => x.length === 1 && !x[0].includes('+')) && new Set(each.map((x) => x[0])).size === 9, saw);
});

// ------------------------------------------------------------------ 2.5: R1's stair sentence, as the player meets it
const NOTHING = 'There is nothing there to dig.';
// A walker that stands on a stair, alone, with no ground (solid that is not a stair piece) anywhere near the first bite
const ON_STAIR = (job) => `L.find((b) => { const g = G.grid, W = G.level.size.w; if (b.state !== 'walk' || b.aim || b.x < 30 || b.x > W - 30) return false;
  const at = (a, x, y) => a[Math.floor(y) * W + Math.floor(x)] === 1;
  let stair = false; for (let dy = -1; dy <= 3; dy++) if (at(g.stair, b.x, b.y + dy)) stair = true; if (!stair) return false;
  for (let dx = ${job === 'slant' ? '-8' : job === 'dig' ? '-10' : '0'}; dx <= ${job === 'dig' ? '10' : '22'}; dx++) for (let dy = ${job === 'dig' ? '0' : job === 'slant' ? '-6' : '-20'}; dy <= ${job === 'tunnel' ? '6' : '18'}; dy++) { const x = b.x + dx * ${job === 'dig' ? '1' : 'b.dir'}, y = b.y + dy; if (at(g.solid, x, y) && !at(g.stair, x, y)) return false; }
  return L.every((o) => o === b || Math.hypot(o.x - b.x, o.y - b.y) > 34); })?.id`;
// stair pieces on the whole level
const stairs = (p) => p.evaluate(() => window.__demo.grid.stair.reduce((n, v) => n + (v === 1 ? 1 : 0), 0));
const TUNNEL_NONE = 'No wall ahead to tunnel.';
// one job given to the lemming found: refused, not spent, the line, the job in hand (no time passes)
async function refusedOnStair(p, name, job, id) {
  const at = await P.lem(p, id), n = (await S(p)).counts[job];
  await P.pressJob(p, job);
  const r = await P.tapLem(p, id), b = await P.lem(p, id);
  const where = C.LEVEL[name].text.name + ', ' + job + ' on a stair over nothing at ' + Math.round(at.x) + ',' + Math.round(at.y);
  note('R1e: checked on ' + where);
  const lines = job === 'tunnel' ? [NOTHING, TUNNEL_NONE] : [NOTHING];
  check('R1', where + ': refused, not spent, still walking', hasKind(r, 'refuse') && r.after.counts[job] === n && b.state === 'walk' && !b.aim, r.kind + ', ' + job + ' ' + n + ' -> ' + r.after.counts[job] + ', ' + b.state);
  check('R1', where + ': the line says ' + lines.map((l) => '"' + l + '"').join(' or ') + ' and the job stays in hand', lines.includes(r.after.say) && r.after.dom.lineShown && r.after.job === job, 'line ' + line(r.after) + ', job ' + r.after.job);
  if (job === 'tunnel') note('R1e: the line for the Tunnel on the stair was ' + line(r.after));
}
// and the second after: the stair is whole and the walker walks on over it
async function stairAfter(p, name, id, at, had) {
  const where = C.LEVEL[name].text.name + ', a second after the refusals';
  const path = [await P.lem(p, id)];
  for (let i = 0; i < 10; i++) { await C.step(p, 0.1); const l = await P.lem(p, id); if (l) path.push(l); }
  const has = await stairs(p), went = path.reduce((d, q, i) => d + (i ? Math.abs(q.x - path[i - 1].x) : 0), 0);
  check('R1', where + ': the stair is still whole', had > 0 && has === had, 'stair pieces (cells) ' + had + ' -> ' + has);
  // it walks on, at least 8 units; if it then drops, it has come to the stair's end (no piece from where it is seen off it, nor just beyond)
  let k = 0;
  while (k < path.length && path[k].state === 'walk') k++;
  const last = path[k - 1], on = last ? (last.x - at.x) * at.dir : 0;
  const more = k < path.length && last ? await p.evaluate((x, y, dir) => { const G = window.__demo, W = G.level.size.w; for (let i = 0; i <= 3; i++) for (let dy = -8; dy <= 6; dy++) if (G.grid.stair[Math.floor(y + dy) * W + Math.floor(x + dir * i)] === 1) return true; return false; }, path[k].x, last.y, at.dir) : false;
  check('R1', where + ': the walker walks on over it', on > 8 && !more, 'walked on ' + on.toFixed(1) + (more ? ', then left the stair with pieces still ahead' : '') + '; went ' + went.toFixed(1) + ': ' + path.map((q) => q.state + '@' + Math.round(q.x) + ',' + Math.round(q.y)).join(' '));
}
scenario('R1e', 'level1', async () => {
  const builds = (name) => /job:\s*'build'/.test(fs.readFileSync(path.join(C.GAME, 'levels', name, 'demo.js'), 'utf8'));
  const names = ['level1', ...C.LEVELS.filter((n) => n !== 'level1')].filter((n) => builds(n) && (C.LEVEL[n].jobs.dig || C.LEVEL[n].jobs.slant));
  const tried = [];
  // No pieces are being laid while we look, so that the stair can be compared before and after; and the stair goes on ahead of
  // the walker (a piece 10 units on), so that there is some of it left to walk over.
  const laid = (job) => '(() => { if (G.lems.some((o) => o.alive && (o.state === "build" || o.aim?.job === "build"))) return null; const g = G.grid, W = G.level.size.w; ' +
    'const id = ' + ON_STAIR(job) + '; const b = G.lems.find((o) => o.id === id); if (!b) return null; ' +
    'for (let dy = -10; dy <= 10; dy++) if (g.stair[Math.floor(b.y + dy) * W + Math.floor(b.x + b.dir * 10)] === 1) return id; return null; })()';
  for (const name of opt.level ? names.filter((n) => n === opt.level) : names) {
    const p = await open(name);
    let id = null, job = null, why = 'no walker alone on a stair over nothing was found';
    try {
      await P.solve(p, name, {stop: 'window.__done.build', limit: 200});
      const s = await S(p);
      job = s.counts.dig > 0 ? 'dig' : s.counts.slant > 0 ? 'slant' : null;
      if (!job) why = 'no Dig or Slant left';
      else if (!(await p.evaluate(() => !!(window.__demo.grid?.stair && window.__demo.grid?.solid)))) why = 'the page shows no ground to read';
      else id = await C.until(p, laid(job), 60, 0.05);
    } catch (e) { why = e.message.split('\n')[0].slice(0, 120); }
    if (id === null) {
      tried.push(name + ': ' + why);
      if (name === 'level1') check('R1', 'set up: a moment for a Dig or Slant on a stair over nothing on First Snow (the check reads the page\'s ground from G.grid, which TAPS does not promise)', false, why);
      await p.shut(); continue;
    }
    const at = await P.lem(p, id), had = await stairs(p), left = ['slant', 'tunnel'].filter((o) => o !== job);
    await refusedOnStair(p, name, job, id);
    // nothing was spent: the Slant and the Tunnel, where the level gives them, are tried the same way; on the same walker at
    // the same moment where the ground allows it (the clock has not moved), else at a later moment
    const later = [];
    for (const other of left) {
      if (!((await S(p)).counts[other] > 0)) note('R1e: the ' + other + ' was not tried on ' + C.LEVEL[name].text.name + ': the level gives none, or none is left');
      else if ((await C.until(p, '(' + ON_STAIR(other) + ') === ' + id + ' ? 1 : null', 0)) === 1) await refusedOnStair(p, name, other, id);
      else later.push(other);
    }
    await stairAfter(p, name, id, at, had);
    for (const other of later) {
      const next = await C.until(p, laid(other), 60, 0.05);
      if (next === null) { note('R1e: the ' + other + ' was not tried on ' + C.LEVEL[name].text.name + ': no walker alone on a stair over nothing was found'); continue; }
      const there = await P.lem(p, next), whole = await stairs(p);
      await refusedOnStair(p, name, other, next);
      await stairAfter(p, name, next, there, whole);
    }
    return;
  }
  note('R1e: no moment found at run time, nothing checked (' + tried.join('; ') + ')');
});

// ------------------------------------------------------------------ 2.6 (part 2): its scenarios live in two files of their own
// Each registers its scenarios with scenario26(): tag v26, skipped unless --with26. What they are handed:
const T = {PART, scenario26, check, note, open, track: (p) => { pages.push(p); current = p; return p; }, S, opt, env, W26,
  sameList, hasKind, allWords, cardOnly, barOnly, showMe, moved, about, fitsAll, lit, line, hidden, screenXY};
registerLoadingSound(T);
registerCuter(T);

// ------------------------------------------------------------------ run
const started = Date.now();
const EACH = ['T1', 'P5', 'A1', 'A6c', 'WIN', 'D1', 'B1', 'P4b', 'A7d', 'A7n', 'C1', 'C3'];     // they go over the levels of the part
const LIST = ['A6', 'A6b', 'T4', 'LD5a'];                                                        // about the list as a whole
const inPart = (sc) => (LIST.includes(sc.tag) ? PART.whole : EACH.includes(sc.tag) ? PART.levels.length > 0 || (sc.tag === 'A1' && PART.whole) : PART.has(sc.level));
const first = (sc) => (opt.home && sc.tag.startsWith('A7') ? 2 : 0) + (sc.level === 'level1' ? 1 : 0);
for (const sc of [...SCENARIOS].sort((a, b) => first(b) - first(a))) {      // the 2.3 checks first, then First Snow
  if (sc.v26 && !W26) continue;
  if (only && !only.some((o) => (o === 'v26' && sc.v26) || sc.tag === o || sc.tag.startsWith(o + '-') || sc.tag.replace(/[a-z]$/, '') === o)) continue;
  if (!inPart(sc)) continue;
  if (sc.tag.startsWith('A7') && !opt.home && !only) continue;                  // the 2.3 checks run with --home (they set home=1 per page)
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
console.log('\n' + opt.size + '  ' + opt.build + (opt.home ? '  with home=1' : '  without home=1') + '  (' + PART.says + ')');
console.log(results.length + ' checks, ' + (results.length - failed.length) + ' pass, ' + failed.length + ' fail; rules touched: ' + rules.sort().join(' '));
console.log('failing rules: ' + ([...new Set(failed.map((r) => r.rule))].join(' ') || 'none') + '; took ' + Math.round((Date.now() - started) / 1000) + ' s');
if (typeof opt.json === 'string') fs.writeFileSync(opt.json, JSON.stringify({build: opt.build, size: opt.size, results, notes: [...notes]}, null, 1));
process.exit(failed.length ? 1 : 0);
