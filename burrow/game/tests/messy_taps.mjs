// A messy player, by real taps, seeded. After every action the whole of TAPS.md that can be judged at a glance is checked.
//   node tests/messy_taps.mjs [--build DIR] [--size 390x844|360x640|430x932] [--games N per level] [--seed S] [--level name]
//                             [--actions 55] [--out DIR] [--home] [--with26] [--log FILE] [--levels a,b,c]
//   node tests/messy_taps.mjs --replay SEED [--build DIR] [--size WxH] [--home] [--with26]   plays that one game again, saving pictures
// With N levels in the build (T2), game number SEED plays level SEED % N, in the page's order; one game in three starts from the level's own solution.
// --with26: the page has TAPS 2.6 (sound button, loading by level, little ones, the ones who got home). Without it the page
// of 2.5 is expected, and a sound button on it is a failure (so that a forgotten switch is seen at once).
// Nothing a player can tap starts the demo (A2), so now and then the tester starts it itself with window.__showMe(); that
// is written in the action list like any tap, and the same seed does it again at the same place.
import fs from 'node:fs';
import path from 'node:path';
import * as C from './lib/messy_common.mjs';

const opt = C.options({games: 4, actions: 55, out: '/home/claude/work/out/messy'});
const V26 = !!opt.with26;
const CHOSEN = 'Chosen. Pick a job for it.', GUARDLINE = 'Tap the guard again to send it walking.', ONLYGUARD = 'Only your guard is left. Tap it twice to send it home.';
const R = C.REFUSAL;
const RED = /#ff5a4e|rgba?\(255, ?90, ?78/i;        // the page's "no" ring
const WATER = /225, ?242, ?246/;       // the splash rings on the pool, which are not anybody's ring
const PASSLINE = /are home\. Bring the rest in\.$/, NOWALL = 'No wall ahead to tunnel.', TOTUNNEL = 'It is on its way to tunnel.';
const REASON = /Too many lost\. \d+ needed, only \d+ left\./;
const LINE_STAYS = 4.3;                  // W1: a line stays 4 s of watching and then goes, except G4's
const playable = (k) => !k || k === 'stuck' || k === 'hopeless';       // cards play goes on behind (S1, S5)
const ICE = 'Ice and stone cannot be dug.', DIGS = ['dig', 'tunnel', 'slant'];      // R1: a job that could remove nothing is refused
const NOROOM = 'No room to build here.';                                          // R1 (2.5): a Build that could lay nothing
const MAYREFUSE = [...DIGS, 'build'];                                                      // whether it could cannot be told from here
const oneVoice = (z) => z.guardsOnly && z.dom.card?.kind === 'stuck' && z.dom.card.cardText === ONLYGUARD;      // S1 with G4 (2.5): the card says it, not the line
const env = await C.launch(opt.build, {home: opt.home});
const found = new Map();                  // failure key -> {rule, text, seed, level, step, actions, games:Set}
const totals = {};

// ------------------------------------------------------------------ what this file reads besides the lib's snap
const EXTRA = () => {
  const G = window.__demo, q = (i) => document.getElementById(i);
  const vis = (e) => { if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const label = (b) => (b.id === 'sound' || b.id === 'soundCard' ? b.id : b.textContent.replace(/\s+/g, ' ').trim());
  const buttons = (root) => (vis(root) ? [...root.querySelectorAll('button,a,input,select,[role=button]')].filter(vis).map(label) : []);
  let words = String(G.say ?? '');
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) if (!n.parentElement.closest('script,style,noscript,template')) words += ' ' + n.textContent;
  for (const e of document.body.querySelectorAll('[aria-label],[title],[alt]')) words += ' ' + ['aria-label', 'title', 'alt'].map((a) => e.getAttribute(a) ?? '').join(' ');
  const sound = (i) => { const e = q(i); if (!vis(e)) return null; const r = e.getBoundingClientRect(); return {pressed: e.getAttribute('aria-pressed'), x: r.left, y: r.top, w: r.width, h: r.height, ow: e.offsetWidth, oh: e.offsetHeight}; };       // ow, oh: the size as laid out, which the pressed flash does not shrink
  const card = buttons(q('card'));
  if (vis(q('soundCard')) && !card.includes('soundCard')) card.push('soundCard');
  return {showMe: /show\s*me/i.test(words), slowNames: ['slowOn', 'slowed'].filter((k) => k in G), slowSwitch: !!q('slowSwitch'), intro: G.intro === undefined ? 'undefined' : G.intro,
    cardButtons: card, endButtons: buttons(q('end')), barButtons: buttons(q('pauseBar')),
    soundCard: sound('soundCard'), sound: sound('sound'), soundOn: G.soundOn, hasSounds: Array.isArray(G.sounds), loading: G.loading ? {level: G.loading.level, next: G.loading.next} : null,
    leaving: Array.isArray(G.drawn?.leaving) ? G.drawn.leaving.map((z) => (typeof z === 'object' ? z.id : z)) : null, leaveStage: G.drawn?.leaveStage ? {...G.drawn.leaveStage} : null,
    endRow: Array.isArray(G.drawn?.endRow) ? [...G.drawn.endRow] : null, coats: Array.isArray(G.drawn?.coats) ? G.drawn.coats.map((c) => ({id: c.id, coat: c.coat, little: c.little})) : null};
};
// The cards fade in by CSS animations, which run on the real clock even with ?qa=1: a card part way in (still see-through)
// is waited for, or it would be read as not there.
const cardsIn = (p) => p.evaluate(() => Promise.race([Promise.all(['end', 'card'].flatMap((i) => document.getElementById(i)?.getAnimations({subtree: true}) ?? [])
  .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {}))), new Promise((ok) => setTimeout(ok, 2500))]));
const look = async (p) => { await cardsIn(p); return Object.assign(await C.snap(p), await p.evaluate(EXTRA)); };
const littleCoats = new Map();           // C3 (2.6): coat -> little or not, the same in every level of the run
const SOUND = /^sound(Card)?$/;

// ------------------------------------------------------------------ what TAPS.md says a tap should do

const live = (b) => b.state !== 'dead';
// G6: a Guard is refused for a lemming within 24 units of the level's left or right side
const EDGE = 'That is the edge of the level.', atSide = (S, b) => b.x < 24 || b.x > S.size.w - 24;
const can = (S, b, job) => !(job === 'guard' && atSide(S, b)) && S.counts[job] > 0 && b.state !== 'dead' && b.state !== 'exit' && (b.aim !== 'tunnel' && (job === 'glide' ? !b.glide : b.state === 'walk' && !b.aim));      // R3: a pending tunnel takes nothing
function why(S, b, job) {
  if (b.state === 'exit') return R.leaving;
  if (job === null) return null;
  if (S.counts[job] <= 0) return R.none;
  if (job === 'climb') return R.climb;
  if (b.state === 'dead') return R.gone;
  if (b.aim === 'tunnel') return TOTUNNEL;
  if (job === 'glide') return b.glide ? R.glider : null;
  if (job === 'guard' && b.state === 'walk' && !b.aim && atSide(S, b)) return EDGE;          // G6
  return {guard: R.guard, dig: R.digging, tunnel: R.digging, slant: R.digging, build: R.building, fall: R.falling}[b.state] ?? (b.aim === 'build' ? R.headingBuild : b.aim ? R.heading : null);
}
// every answer TAPS.md allows for a tap on the level at (x, y): the margins cover "about 30 pixels" and ties
function expectLevel(S, x, y) {
  if (S.auto) return new Set(['ignored']);
  const out = new Set(), R0 = C.reach(S);
  for (const [dx, dy] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) for (const reach of [R0 - 2.5, R0, R0 + 2.5]) for (const tie of [11, 12, 13]) for (const dead of [false, true]) {
    const near = S.lems.filter((b) => dead || live(b)).map((b) => { const [bx, by] = C.bodyXY(S, b); return {b, d: Math.hypot(bx - x - dx, by - y - dy)}; }).filter((e) => e.d <= reach).sort((a, z) => a.d - z.d);
    const chosen = S.chosen?.id;
    // G5: a tap on a guard's mark is a tap on that guard (2 px in from its edge for certain, 2 px out as a maybe)
    // TAPS.md gives the mark no slop of its own: up to 6 px outside its box is a maybe too (the page answered from 2.6 px above it)
    const inBox = (m, e) => x + dx >= m.x - e && x + dx <= m.x + m.w + e && y + dy >= m.y - e && y + dy <= m.y + m.h + e;
    const marks = (S.drawn?.guardMarks ?? []).filter((m) => inBox(m, 6) && S.lems.some((b) => b.id === m.id && b.state === 'guard'));
    for (const m of marks) out.add(S.job === 'glide' && !S.lems.find((b) => b.id === m.id).glide && S.counts.glide > 0 ? 'give:' + m.id : (m.id === chosen ? 'release:' : 'guardChosen:') + m.id);
    if (marks.some((m) => x >= m.x + 2 && x <= m.x + m.w - 2 && y >= m.y + 2 && y <= m.y + m.h - 2)) continue;
    if (!near.length) { out.add('empty'); continue; }
    const N = near[0].b;
    // G2 comes before L1 and L3: a chosen guard no further than 12 px beyond the nearest is released, job in hand or not
    if (near.some((e) => e.b.id === chosen && e.b.state === 'guard' && e.d <= near[0].d + tie)) { out.add('release:' + chosen); continue; }
    // G1 (2.4): a guard as near as anyone (within the 12 px) takes the tap, with or without a job in hand
    const guard = near.find((e) => e.b.state === 'guard' && e.d <= near[0].d + tie);
    if (guard) { out.add(S.job === 'glide' && !guard.b.glide && S.counts.glide > 0 ? 'give:' + guard.b.id : 'guardChosen:' + guard.b.id); continue; }
    if (S.job) {
      const c = near.filter((e) => e.d <= near[0].d + tie && can(S, e.b, S.job));
      // whether a dig would meet only ice (R1) cannot be told from here: then the refusal, or the next one in reach, may be right
      for (const e of MAYREFUSE.includes(S.job) ? c : c.slice(0, 1)) out.add('give:' + e.b.id);       // nor whether a Build could lay anything
      if (c.length && MAYREFUSE.includes(S.job)) out.add('refuse:' + N.id);
      if (!c.length) out.add(N.state === 'guard' ? 'guardChosen:' + N.id : 'refuse:' + N.id);          // G1: that is the only answer for a guard
    } else if (N.id === chosen) out.add((N.state === 'guard' ? 'release:' : 'letGo:') + N.id);
    else if (N.state === 'exit') out.add('refuse:' + N.id);
    else if (N.state === 'dead') out.add('empty');
    else out.add((N.state === 'guard' ? 'guardChosen:' : 'choose:') + N.id);
  }
  return out;
}
function expectJob(S, k) {
  if (S.auto || S.over) return new Set(['ignored', 'button', 'inHand', 'noneLeft', 'putAway']);
  const c = S.chosen && S.lems.find((b) => b.id === S.chosen.id), out = new Set();
  if (c) {
    if (S.counts[k] <= 0) { out.add('noneLeft'); out.add('refuse'); }
    else { out.add(can(S, c, k) ? 'give' : 'refuse'); if (MAYREFUSE.includes(k)) out.add('refuse'); }          // L4 comes before J1 to J3
  } else out.add(S.counts[k] <= 0 ? 'noneLeft' : 'inHand');          // J2: the lit button again keeps the job
  return out;
}

// ------------------------------------------------------------------ one game

async function game(seed, {replay = false} = {}) {
  const level = C.LEVELS[seed % C.LEVELS.length], solutionStart = Math.floor(seed / C.LEVELS.length) % 3 === 0;
  const rand = (() => { let a = (seed * 2654435761 + 12345) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
  const pick = (list) => list[Math.floor(rand() * list.length)], between = (a, b) => a + rand() * (b - a);
  const p = await C.openPage(env, opt.size, {level, dpr: 1, play: false});
  const actions = [], mine = new Set();
  let lostSince = null, emptyAt = null, S, hooked = false, soundTapped = false, newGame = false, leaveFor = null, cardUnder = null, lineSince = 0, lineWas = '', passSaid = 0, told = new Set(), demoTold = new Set(), guardSince = new Map(), endedByFinish = false, markTaps = 0, step = 0, logged = 0, given = false, ringColors = new Set(), recent = new Map(), result = 'unfinished';

  async function fail(rule, text, detail = '') {
    const key = rule + ' ' + text.replace(/-?\d+(\.\d+)?/g, 'N');
    if (mine.has(key)) return;
    mine.add(key);
    const full = text + (detail ? '  [' + detail + ']' : '');
    if (!found.has(key)) found.set(key, {rule, text: full, seed, level, step: actions.length, actions: [...actions], games: new Set()});
    found.get(key).games.add(seed);
    if (replay) {
      const file = path.join(opt.out, 'replay_' + seed + '_step' + actions.length + '_' + rule + '.png');
      await p.screenshot({path: file});
      console.log('  FAIL ' + rule + ' ' + full + '\n    picture: ' + file);
    }
  }
  const say = (t) => { actions.push(t + (S ? '   (t=' + S.time.toFixed(1) + ')' : '')); if (replay) console.log(' ' + String(actions.length).padStart(3) + ' ' + actions.at(-1)); };

  // ---------------- at a glance after every action: A2, J6, T5, Z1, E1, the cards' and the bar's buttons, and the 2.6 sound and loading
  async function glance(before) {
    const A = S, kind = A.dom.card?.kind ?? null;
    if (A.showMe) await fail('A2', 'the words "Show me" are on the page', 'card ' + kind);
    if (before && !hooked && A.auto && !before.auto && !['watching', 'watched'].includes(before.dom.card?.kind)) await fail('A2', 'something a player did started the demo', 'card was ' + (before.dom.card?.kind ?? 'none') + ', now ' + kind);
    if (A.slowSwitch) await fail('J6', 'there is a #slowSwitch', 'card ' + kind);
    if (A.slowNames.length) await fail('J6', 'G still has a slow-time field', A.slowNames.join(' '));
    if (A.intro !== null) await fail('Z1', 'G.intro is not null with ?qa=1 and no intro=1', String(A.intro));
    if (A.drawn && !A.leaving) await fail('E1', 'there is no G.drawn.leaving list');
    if (A.dom.end && A.leaving?.length) await fail('E1', 'the end card is up while a lemming is still being drawn leaving', 'leaving ' + A.leaving.join());
    await cardButtons();
    if (A.dom.bar && A.paused) {
      const want = ['Resume', ...(V26 ? ['sound'] : []), ...(opt.home ? ['All games'] : [])];
      if ([...A.barButtons].sort().join('|') !== [...want].sort().join('|')) await fail('P4', 'the pause bar does not have just its buttons', 'it has ' + A.barButtons.join(', ') + '; wanted ' + want.join(', '));
      else if (A.dom.barText.toLowerCase().replace(/\s+/g, '') !== want.filter((w) => w !== 'sound').join('').toLowerCase().replace(/\s+/g, '')) await fail('P4', 'the pause bar has words besides its buttons', '"' + A.dom.barText + '"');
    }
    if (!V26) {
      if (A.soundCard || A.sound) await fail('A1', 'there is a sound button: this page has TAPS 2.6, run the test with --with26');
      return;
    }
    // ---- 2.6
    if (typeof A.soundOn !== 'boolean' || !A.hasSounds) await fail('SN7', 'G.soundOn or the list G.sounds is missing', 'soundOn ' + A.soundOn);
    if (before && !soundTapped && A.soundOn !== before.soundOn) await fail('SN4', 'sound was turned on or off by something other than the sound button', before.soundOn + ' -> ' + A.soundOn);
    for (const [id, b] of [['#soundCard', A.soundCard], ['#sound', A.sound]]) {
      if (!b) continue;
      if (b.pressed !== String(A.soundOn)) await fail('SN4', 'aria-pressed of ' + id + ' does not say whether sound is on', 'aria-pressed ' + b.pressed + ', G.soundOn ' + A.soundOn);
      if (b.ow < 43.5 || b.oh < 43.5) await fail('SN4', id + ' is smaller than 44 pixels', b.ow + 'x' + b.oh);
    }
    if (kind === 'start' && !A.soundCard) await fail('SN4', 'no sound button on the start card');
    if (!A.loading) await fail('LD6', 'there is no G.loading');
    else {
      if (A.loading.level !== 'here' && (!kind || playable(kind)) && !A.over) await fail('LD3', 'a level is being played before its picture is here', 'G.loading.level ' + A.loading.level + ', card ' + kind);
      if (kind === 'start' && /^Play/.test(A.dom.card.a) && A.loading.level !== 'here') await fail('LD3', 'the start card reads "Play" before the picture is here', 'G.loading.level ' + A.loading.level);
    }
    for (const c of A.coats ?? []) {
      if (typeof c.little !== 'boolean') { await fail('C3', 'G.drawn.coats does not say whether a lemming is little', JSON.stringify(c)); continue; }
      // C1: until a coat's sheet has arrived its wearer is drawn in the first coat, and C3: a little one stays little all its life.
      // So an entry in the first coat may be a stand-in for any coat, and teaches nothing about the first coat.
      if (c.coat === 1) continue;
      if (littleCoats.has(c.coat) && littleCoats.get(c.coat) !== c.little) await fail('C3', 'a coat is little in one place and not in another', 'coat ' + c.coat);
      littleCoats.set(c.coat, c.little);
    }
    if ([...littleCoats.values()].filter(Boolean).length > 3) await fail('C3', 'more than three coats are little', [...littleCoats].filter((z) => z[1]).map((z) => z[0]).join());
    for (const id of A.leaving ?? []) if (!['jump', 'wave', 'in'].includes(A.leaveStage?.[id])) await fail('E2', "G.drawn.leaveStage does not give 'jump', 'wave' or 'in' for one who is leaving", id + ': ' + A.leaveStage?.[id]);
  }
  // S1, S4, S5, A1, A2: each card has only the buttons TAPS.md gives it
  async function cardButtons() {
    const A = S, kind = A.dom.card?.kind ?? null, home = opt.home, check = async (rule, what, got, want) => {
      if ([...got].sort().join('|') !== [...want].sort().join('|')) await fail(rule, 'the ' + what + ' does not have just its own buttons', 'it has ' + (got.join(', ') || 'none') + '; wanted ' + want.join(', '));
    };
    if (A.dom.end) {
      const last = C.LEVELS.map((n) => C.LEVEL[n].text.name).at(-1);
      await check('S4', 'end card', A.endButtons, [...(A.home >= A.need && A.name !== last ? ['Next level'] : []), 'Play again', ...(home ? ['All games'] : [])]);
    } else if (kind) {
      const loading = V26 && kind === 'start' && /^Loading/.test(A.dom.card.a) && A.loading?.level !== 'here';
      const want = {start: [loading ? A.dom.card.a : 'Play', ...(home ? ['All games'] : []), ...(V26 ? ['soundCard'] : [])],
        stuck: ['Start again', ...(A.passed ? ['Finish here'] : [])], hopeless: ['Start again'], leave: ['Leave', 'Keep playing'], watching: ['Play'], watched: ['Play', 'Watch again']}[kind];
      const got = A.cardButtons.filter((b) => !(SOUND.test(b) && !V26));          // without --with26 that is told once, in glance
      if (want) await check({start: 'A1', stuck: 'S1', hopeless: 'S5', leave: 'A3', watching: 'A2', watched: 'A2'}[kind], kind + ' card', got, want);
      else await fail('T1', 'a card of a kind TAPS.md does not name', kind);
    }
  }

  // ---------------- A7: where "All games" shows, and what a press of it does
  const PARENT = new URL('../', p.url0).href;
  async function a7Shows() {
    const k = S.dom.card?.kind ?? null, h = S.dom.homes;
    const want = !opt.home ? [] : [k === 'start' && 'homeCard', S.dom.bar && 'homePause', S.dom.end && 'homeEnd'].filter(Boolean);
    const got = Object.keys(h).filter((i) => h[i]);
    // the pause bar lies behind a card: whether it is still drawn under one is not asked
    const extra = got.filter((i) => !want.includes(i)), missing = want.filter((i) => !got.includes(i) && !(i === 'homePause' && (k || S.dom.end)));
    if (extra.length || missing.length) await fail('A7', '"All games" is not where A7 puts it', 'shown ' + (got.join() || 'none') + ', wanted ' + (want.join() || 'none') + ', card ' + k);
  }
  async function a7Press(before, on, a) {
    const id = on.what === 'button' ? on.id : null, kind = before.dom.card?.kind;
    if (id && /^home(Card|Pause|End)$/.test(id)) {
      if (a?.kind !== 'button' || a.id !== id) await fail('T6', 'a press of ' + id + ' was not answered {button, id}', JSON.stringify(a));
      if (S.name !== before.name || S.time !== before.time) await fail('A7', 'a press of ' + id + ' changed the game', before.name + ' ' + before.time + ' -> ' + S.name + ' ' + S.time);
      if (id === 'homePause' && !before.over) {
        leaveFor = 'home'; cardUnder = kind ?? null;          // S5, S1: a hopeless or stuck card may already be up behind the pause bar
        if (S.dom.card?.kind !== 'leave' || S.wentHome !== before.wentHome) await fail('A7', '"All games" on the pause bar did not ask first', 'card ' + S.dom.card?.kind + ', wentHome ' + S.wentHome);
      } else {
        await p.evaluate(() => { delete window.__demo.wentHome; });      // so that the next press is judged afresh
        if (S.wentHome !== PARENT || S.dom.card?.kind === 'leave') await fail('A7', '"All games" did not go at once', id + ', given ' + given + ', wentHome ' + S.wentHome + ', card ' + S.dom.card?.kind);
      }
    } else if (kind === 'leave' && leaveFor === 'home' && (id === 'cardA' || id === 'cardB')) {
      leaveFor = null;
      if (id === 'cardA') {
        if (S.wentHome !== PARENT) await fail('A7', '"Leave" did not go to the games page', 'wentHome ' + S.wentHome);
        await p.evaluate(() => { delete window.__demo.wentHome; });
      } else if (S.wentHome !== null || !S.paused || !S.dom.bar || (S.dom.card?.kind ?? null) !== cardUnder || S.time !== before.time) await fail('A7', '"Keep playing" did not return to the paused game with the bar showing', 'wentHome ' + S.wentHome + ', paused ' + S.paused + ', bar ' + !!S.dom.bar + ', card ' + S.dom.card?.kind);
    } else {
      if (S.wentHome !== null) { await fail('A7', 'G.wentHome was set by something other than "All games"', (on.id ?? on.what) + ' ' + S.wentHome); await p.evaluate(() => { delete window.__demo.wentHome; }); }
      if (kind === 'leave' && id && S.dom.card?.kind !== 'leave') leaveFor = null;       // a job button only nudges the card: it stays, and so does what it asks
    }
  }

  // ---------------- what must hold after every action
  // W1, W2: the line is hidden with nothing to say, goes after 4 s, never holds a level's opening words or hint
  async function line(before) {
    const A = S;
    if (!before || newGame) { lineWas = ''; lineSince = A.watch; passSaid = 0; }
    if (A.say !== lineWas) { if (PASSLINE.test(A.say) && !PASSLINE.test(lineWas)) passSaid++; lineWas = A.say; lineSince = A.watch; }
    else if (before && A.nAnswers !== before.nAnswers) lineSince = A.watch;       // the same words said again
    if (passSaid > 1) { await fail('S2', 'the pass line was said more than once'); passSaid = 1; }
    const L = C.LEVELS.map((n) => C.LEVEL[n]).find((x) => x.text.name === A.name)?.text ?? {};
    for (const t of [L.start, L.lostHint]) if (t && A.say.includes(t.trim())) await fail('W2', "a level's opening words or hint are on the line", '"' + A.say + '"');
    if (A.auto || A.over || !playable(A.dom.card?.kind)) return;
    if (A.dom.card?.kind === 'stuck') {
      if (oneVoice(A)) {                                      // S1 (2.5): G4's words in place of the card's own, and no line
        if (A.dom.lineShown || A.drawn?.line !== null) await fail('S1', 'only guards left: the line should be hidden while the stuck card is up', 'say "' + A.say + '", drawn ' + JSON.stringify(A.drawn?.line));
        return;
      }
      // S1 (2.8): "Nobody is getting anywhere." is the passed card's words while a job could still be given
      if (!A.dom.card.text.includes('No way on from here.') && !(A.passed && A.dom.card.text.includes('Nobody is getting anywhere.'))) await fail('S1', 'the stuck card has neither of its own headings nor, with only guards left, G4\'s words', A.dom.card.text);
      if (A.guardsOnly && A.dom.card.text.includes('Or tap a guard')) await fail('S1', "only guards left: the card speaks of the guard in S1's words, not G4's", A.dom.card.text);
    }
    if (A.say && A.drawn?.line !== A.say) await fail('W1', 'G.say has words but G.drawn.line is not them', 'say "' + A.say + '", drawn ' + JSON.stringify(A.drawn?.line));
    if (!A.say && A.drawn?.line !== null) await fail('W1', 'nothing to say but G.drawn.line is not null', JSON.stringify(A.drawn?.line));
    if (A.say && A.say !== ONLYGUARD && !A.paused && A.watch - lineSince > LINE_STAYS) await fail('W1', 'the line stayed longer than 4 s of watching', '"' + A.say + '" for ' + (A.watch - lineSince).toFixed(1) + ' s');
  }
  // G5: exactly the standing guards carry a mark, bright when the player may need it; the arrow is the chosen guard's
  function marks() {
    const A = S, guards = A.lems.filter((b) => b.state === 'guard');
    for (const id of guardSince.keys()) if (!guards.some((g) => g.id === id)) guardSince.delete(id);
    for (const g of guards) if (!guardSince.has(g.id) || newGame) guardSince.set(g.id, {watch: A.watch, time: A.time});
    if (A.over || A.auto || !playable(A.dom.card?.kind) || !A.drawn) { if (!A.drawn) fail('T7', 'there is no G.drawn'); return; }
    const M = A.drawn.guardMarks ?? [];
    for (const m of M) if (!guards.some((g) => g.id === m.id)) fail('G5', 'a mark on a lemming that is not a standing guard', 'id ' + m.id);
    for (const g of guards) {
      const [x, y] = C.bodyXY(A, g), onScreen = x > 20 && x < A.inner[0] - 20 && y > 100 && y < A.inner[1] - 120, m = M.find((z) => z.id === g.id);
      if (!m) { if (onScreen) fail('G5', 'a standing guard with no mark', 'id ' + g.id); continue; }
      // 2.8: stuck, hopeless or down to the guards, a mark is bright only if that guard's walk is safe, which cannot be told from
      // outside (tests/whatif.mjs and the scenarios do): what is held here is that the words and the marks agree
      const need = A.chosen?.id === g.id, trouble = A.guardsOnly || A.stuck || A.hopeless, t = guardSince.get(g.id);
      const unsaid = A.dom.card?.kind === 'stuck' && !/Or tap a guard|Only your guard is left/.test(A.dom.card.text);
      if (need && !m.bright) fail('G5', 'the mark of the chosen guard is faint', 'chosen ' + A.chosen?.id);
      if (!need && m.bright && unsaid && A.watch - t.watch > 3.6 && A.time - t.time > 3.6 && !A.paused) fail('G5', 'the stuck card does not speak of a guard, yet a mark is bright', A.dom.card.text);
      if (!need && !trouble && m.bright && A.watch - t.watch > 3.6 && A.time - t.time > 3.6 && !A.paused) fail('G5', 'the mark is still bright in ordinary play', 'guard for ' + (A.watch - t.watch).toFixed(1) + ' s');
    }
    const spoken = A.dom.card?.kind === 'stuck' && /Or tap a guard|Only your guard is left/.test(A.dom.card.text);
    if (spoken && guards.length && !M.some((m) => m.bright)) fail('G5', 'the card sends the player to a guard and no mark is bright', A.dom.card.text);
    const want = guards.some((g) => g.id === A.chosen?.id) ? A.chosen.id : null;
    if ((A.drawn.arrow ?? null) !== want) fail('G5', 'G.drawn.arrow is not the chosen guard', 'arrow ' + A.drawn.arrow + ', chosen guard ' + want);
    const B = C.LEVELS.map((n) => C.LEVEL[n]).find((x) => x.text.name === A.name);
    if (B && !B.burrow && (A.drawn.burrow !== null || A.drawn.rising?.length)) fail('B1', 'a burrow or a climbing lemming on a level with no burrow', JSON.stringify(A.drawn));
    for (const id of A.drawn.rising ?? []) if (!A.lems.some((b) => b.id === id)) fail('B1', 'G.drawn.rising names a lemming that is not out', String(id));
    if (!(A.drawn.chips >= 0)) fail('T7', 'G.drawn.chips is not a number', String(A.drawn.chips));
  }
  async function invariants(before, ringList) {
    const A = S;
    await glance(before);
    await line(before);
    marks();
    await a7Shows();
    for (const e of p.log.slice(logged)) await fail('ERR', e);
    logged = p.log.length;
    const lit = C.JOB_KEYS.filter((k) => A.dom.tray[k]?.lit), want = A.job ? [A.job] : [];
    if (lit.join() !== want.join()) await fail('J1', 'the lit button is not G.job', 'G.job ' + A.job + ', lit ' + (lit.join() || 'none'));
    for (const k of C.JOB_KEYS) {
      if (A.dom.tray[k] && A.dom.tray[k].n !== A.counts[k]) await fail('J5', 'a job button number is not G.counts', k + ' shows ' + A.dom.tray[k].n + ', counts ' + A.counts[k]);
      if (A.counts[k] < 0) await fail('J5', 'a job count is below zero', k + ' ' + A.counts[k]);
    }
    if (A.job && A.counts[A.job] <= 0) await fail('J5', 'a job with none left is in hand', A.job);
    // J5: nothing puts a job away but the last one given, a button with none left (J4), or a new game
    if (before && !newGame && before.job && !A.job && A.counts[before.job] > 0 && A.name === before.name && A.time >= before.time && !A.over && !A.auto && !before.over) {
      const kinds = A.hasAnswers ? (await C.answersFrom(p, before.nAnswers)).map((a) => a.kind) : [];
      // within one burst another job can be taken in hand (J3) and its last one given (J5)
      const usedUp = kinds.includes('give') && kinds.includes('inHand') && C.JOB_KEYS.some((k) => before.counts[k] > 0 && A.counts[k] === 0);
      if (!kinds.includes('noneLeft') && !usedUp) await fail('J5', 'a job in hand was put away by something else', before.job + ' was in hand, answers since: ' + (kinds.join() || 'none'));
    }
    // T5, P2, P4
    if (![1, 2, 4].includes(A.speed)) await fail('P2', 'G.speed is not 1, 2 or 4', String(A.speed));
    else if (A.dom.fast.text !== A.speed + '×' || A.dom.fast.lit !== A.speed > 1) await fail('P2', 'the speed button does not show G.speed', 'G.speed ' + A.speed + ', "' + A.dom.fast.text + '", lit ' + A.dom.fast.lit);
    if (A.paused && !A.dom.card && !A.over && !A.auto) {
      if (!A.dom.bar) await fail('P4', 'paused with no pause bar');
      else {
        if (A.dom.trayRect && A.dom.bar.b > A.dom.trayRect.y) await fail('P4', 'the pause bar covers the job bar');
        if (/Paused/i.test(A.dom.barText)) await fail('P4', 'the pause bar has the word "Paused"', A.dom.barText);
        const row = [A.dom.resume, V26 && A.sound, A.dom.homes.homePause].filter(Boolean), mids = row.map((r) => r.y + r.h / 2);
        if (row.some((r, i) => i && r.x < row[i - 1].x)) await fail('P4', 'the pause bar is not in the order "Resume", sound, "All games"', row.map((r) => Math.round(r.x)).join());
        if (Math.max(...mids) - Math.min(...mids) > 4 || A.dom.bar.h > 64) await fail('P4', 'the pause bar is not on one line', 'height ' + A.dom.bar.h + ', middles ' + mids.map(Math.round));
      }
    }
    if (!A.paused && A.dom.bar) await fail('P4', 'the pause bar is still there with the game running');
    const chosen = A.chosen && A.lems.find((b) => b.id === A.chosen.id);
    if (A.chosen && (!chosen || chosen.state === 'dead' || chosen.state === 'exit')) await fail('L3', 'G.chosen is a lemming that died or went home', JSON.stringify(A.chosen) + ' ' + chosen?.state);
    if (ringList && !A.over && !A.auto) {
      if (chosen && chosen.state !== 'dead' && chosen.state !== 'exit') {
        const near = C.ringsNear(ringList, chosen);
        if (!near.length) await fail('L3', 'no ring on the chosen lemming', 'id ' + chosen.id + ' ' + chosen.state);
        // a ring's colour is learnt only from one centred at the chosen lemming's feet: the doorway has a painted arc of its
        // own (20 units above the sill), which a lemming chosen at the door would otherwise teach the test as a ring colour
        near.filter((r) => !WATER.test(r.color) && !RED.test(r.color) && Math.abs(r.x - chosen.x) < 4 && Math.abs(r.y - chosen.y) < 8).forEach((r) => ringColors.add(r.color));
      }
      // G5: the guard's mark (a tapping fingertip on a badge) has gold circles of its own inside its box: they are not rings on a lemming
      const inMark = (r) => { const s = C.scale(A), sx = A.view.left + (r.x - A.view.x0) * s, sy = A.view.top + (r.y - A.view.y0) * s; return (A.drawn?.guardMarks ?? []).some((m) => sx >= m.x && sx <= m.x + m.w && sy >= m.y && sy <= m.y + m.h); };
      for (const r of ringList.filter((x) => ringColors.has(x.color) && !inMark(x))) {
        const ok = A.lems.some((b) => C.ringsNear([r], b).length && (b.id === A.chosen?.id || (recent.get(b.id) ?? 0) > 0 || (A.guardsOnly && b.state === 'guard')));
        if (!ok) await fail('L3', 'a ring is on a lemming that is not chosen (or on nobody)', 'ring at ' + Math.round(r.x) + ',' + Math.round(r.y) + ' radius ' + r.r.toFixed(1) + ' ' + r.full + ' alpha ' + r.alpha.toFixed(2) + ' width ' + r.lw.toFixed(1) + ', chosen ' + (A.chosen?.id ?? '-') + '; ' + A.lems.filter((b) => C.ringsNear([r], b).length).map((b) => b.id + ' ' + b.state).join());
      }
    }
    const kind = A.dom.card?.kind ?? null;
    const same = (a, b) => a === b || (b === 'hopeless' && a === 'stuck');       // T1 names no 'hopeless': either is taken
    if (A.hasCard && A.card && A.card !== 'end' && !same(A.card, kind)) await fail('T1', 'G.card says a card that is not on screen', 'G.card ' + A.card + ', #card ' + kind);
    if (kind && !same(A.card, kind)) await fail('T1', 'a card is on screen that G.card does not name', 'G.card ' + A.card + ', #card ' + kind);
    if (!A.auto && !A.over) {
      const lost = A.total - A.lost < A.need;
      // R5 gives no instant: the page says it once the splash of the drowning lemming is over (0.45 s seen), so up to 0.6 s of game time is allowed
      if (!lost || A.hopeless) lostSince = null; else if (lostSince === null || A.time < lostSince) lostSince = A.time;
      if ((A.hopeless && !lost) || (lostSince !== null && A.time - lostSince > 0.6)) await fail('R5', 'G.hopeless does not say whether the pass mark can still be reached', 'hopeless ' + A.hopeless + ', lost ' + A.lost);
      if (A.hopeless && !['hopeless', 'start', 'leave'].includes(kind)) await fail('S5', 'too many lost and no hopeless card', 'card ' + kind + ', stuck ' + A.stuck);
      if (kind === 'hopeless' && (!A.hopeless || !REASON.test(A.dom.card.text))) await fail('S5', "a hopeless card without G.hopeless or the rules' reason", A.dom.card.text);
      if (A.stuck && A.passed && !A.hopeless && kind !== 'stuck' && kind !== 'leave' && kind !== 'start') await fail('S1', 'the pass mark reached, G.stuck, and no stuck card', 'card ' + kind);
      // S1 (2.8): before the pass mark the card waits for five seconds with nothing to give. From outside that is certain only with an empty tray, or
      // with only guards left and no glider
      const nothing = Object.values(A.counts).every((n) => n <= 0) || (A.guardsOnly && !A.counts.glide);
      if (!nothing || newGame || (emptyAt !== null && A.time < emptyAt)) emptyAt = null;
      if (nothing) emptyAt ??= A.time;
      if (A.stuck && !A.hopeless && emptyAt !== null && A.time - emptyAt > 6 && kind !== 'stuck' && kind !== 'leave' && kind !== 'start') await fail('S1', 'G.stuck, nothing to give for 6 s, and no stuck card', 'card ' + kind + ', counts ' + JSON.stringify(A.counts));
      if (!A.stuck && kind === 'stuck') await fail('S1', 'a stuck card without G.stuck');
      if (kind === 'stuck' && A.passed && !A.dom.finishOnCard) await fail('S3', 'the stuck card after the pass mark has no "Finish here"', 'home ' + A.home);
      if (A.dom.finishCount && !(kind === 'stuck' && A.passed && A.stuck)) await fail('S3', '#finish shows somewhere other than a stuck card after the pass mark', 'card ' + kind + ', passed ' + A.passed + ', stuck ' + A.stuck);
      if (!new RegExp('\\b(' + A.need + '|' + C.WORDS[A.need] + ')\\b', 'i').test(A.dom.chips.replace(A.dom.timeText, ''))) await fail('S2', 'the pass mark is not on screen', '"' + A.dom.chips + '"');
      if (!kind && A.say && !A.dom.lineShown) await fail('J1', 'the line (G.say) is not on screen', '"' + A.say + '"');
    }
    const out = A.lems.filter(live).length;
    if (A.home + A.lost + out !== A.spawned) await fail('S5', 'home + lost + out is not the number released', A.home + '+' + A.lost + '+' + out + ' != ' + A.spawned);
    if (!A.dom.homeText.includes(String(A.home))) await fail('S2', 'the home counter does not show G.home', '"' + A.dom.homeText + '", home ' + A.home);
    for (const b of A.lems) if (b.x < A.backLimit - 3 || b.x > A.size.w + 3 || b.y < -5 || b.y > A.size.h + 5) await fail('LVL', 'a lemming is outside the level', b.id + ' at ' + Math.round(b.x) + ',' + Math.round(b.y));
    if (A.over && !A.auto && before && !before.over && !endedByFinish && (A.lems.some(live) || A.spawned < A.total)) await fail('R5', 'the level ended with lemmings still out and no "Finish here"', A.home + ' home, ' + A.lost + ' lost, ' + A.lems.filter(live).length + ' out');
    if (A.over && !A.auto && kind !== 'watched') await endCard();
  }
  async function endCard() {
    if (!S.dom.end) { await C.step(p, 2); S = await look(p); }
    if (S.dom.end && S.leaving?.length) await fail('E1', 'the end card is up while a lemming is still being drawn leaving', 'leaving ' + S.leaving.join());
    await cardButtons();
    if (V26) {           // H1: those who got home, in a row on the card of a passed level
      if (S.home >= S.need && (S.endRow?.length !== S.home)) await fail('H1', 'the row on the end card is not the ones who got home', 'row ' + JSON.stringify(S.endRow) + ', home ' + S.home);
      if (S.home < S.need && S.endRow?.length) await fail('H1', 'a lost level\'s card has a row', JSON.stringify(S.endRow));
    }
    const e = S.dom.end;
    if (!e) return fail('S4', 'the level is over with no end card', 'home ' + S.home + ', lost ' + S.lost + ', card ' + S.card);
    const hint = (C.LEVELS.map((n) => C.LEVEL[n]).find((L) => L.text.name === S.name)?.text.lostHint ?? '').trim();
    if (S.home === S.total) { if (!e.all.includes('All ten home!')) await fail('S4', 'all home, but the end card does not say "All ten home!"', e.all); }
    else if (S.home >= S.need) { if (!e.all.includes(S.home + ' of ' + S.total + ' home.')) await fail('S4', 'passed, but the end card does not give "' + S.home + ' of 10 home."', e.all); }
    else {
      if (!e.all.includes(S.endReason) || (hint && e.all.includes(hint))) await fail('S4', "lost: the end card should give the rules' reason and no hint", e.all + ' | reason ' + S.endReason);
      const m = /^Too many lost\. \d+ needed, only (\d+) home\.$/.exec(S.endReason ?? '');        // R5 (2.5): the count as it ended
      if (!m || +m[1] !== S.home) await fail('R5', 'the reason at the end of a lost level does not give the count as it ended', '"' + S.endReason + '", home ' + S.home);
    }
  }

  // ---------------- one finger down and up, and everything that must follow from it
  async function tap(x, y, label) {
    say(label + ' @' + Math.round(x) + ',' + Math.round(y));
    soundTapped = false; hooked = false;
    const before = S, expL = before.view ? expectLevel(before, x, y) : new Set(), sig0 = await C.domSig(p), pic0 = await C.pictureHash(p);
    const stillLit = await p.evaluate(() => { window.__down = null; window.__pressed = []; return [...document.querySelectorAll('button.pressed')].map((b) => b.getAttribute('data-job') ?? b.id); });
    await C.tapAt(p, x, y);
    const flashed = await p.evaluate(() => [...window.__pressed, ...[...document.querySelectorAll('button.pressed')].map((b) => b.getAttribute('data-job') ?? b.id)]);
    const list = await C.rings(p);
    S = await look(p);
    const on = await C.lastHit(p);
    soundTapped = on.what === 'button' && SOUND.test(on.id);
    // LD3: while its picture is on the way the start card's button does nothing but flash
    if (V26 && on.what === 'button' && on.id === 'cardA' && before.dom.card?.kind === 'start' && /^Loading/.test(before.dom.card.a) && S.dom.card?.kind === 'start') {
      if (!flashed.includes(on.id)) await fail('P1', 'no pressed flash on the Loading button');
      if (S.name !== before.name || S.time !== before.time || !S.paused || S.auto) await fail('LD3', 'the Loading button did something', 'time ' + before.time + ' -> ' + S.time + ', paused ' + S.paused);
      return invariants(before, list);
    }
    // Start again at time zero makes a new game with neither the name nor the clock to show it
    const reset = S.name !== before.name || S.time < before.time - 0.001 || (on.what === 'button' && !on.disabled && on.id === 'again' && S.dom.card?.kind !== 'leave')
      || (on.what === 'button' && /^card[AB]$/.test(on.id) && ['watching', 'watched'].includes(before.dom.card?.kind));
    newGame = reset;
    if (reset) { recent.clear(); ringColors = new Set(); }
    let answers = [];
    if (S.hasAnswers) answers = await C.answersFrom(p, reset ? Math.max(0, S.nAnswers - 1) : before.nAnswers);
    else await fail('T2', 'there is no G.answers');
    const a = answers[0], kinds = answers.map((x) => x.kind).join('+') || 'none';
    if (replay) console.log('        -> on ' + (on.id ?? on.what) + ': ' + kinds + ' ' + (a?.id ?? '') + ' | chosen ' + (S.chosen?.id ?? '-') + ', job ' + S.job + ', "' + S.say + '"');
    const counted = on.what === 'level' ? !before.over : on.what === 'button' && !on.disabled;
    if (on.what === 'button' && !flashed.includes(on.id)) await fail('P1', 'no pressed flash on the button ' + on.id, 'card was ' + (before.dom.card?.kind ?? 'none') + ', t=' + before.time.toFixed(1) + ', paused ' + before.paused);
    // A2: while the demo plays a tap gives nothing
    if (before.auto && !reset && (on.what === 'level' || C.JOB_KEYS.includes(on.id)) && JSON.stringify(S.counts) !== JSON.stringify(before.counts)) await fail('A2', 'a tap during the demo changed a job count', JSON.stringify(before.counts) + ' -> ' + JSON.stringify(S.counts));
    if (on.what === 'button' && on.id === 'finish') { endedByFinish = true; if (!S.over || S.home !== before.home) await fail('S3', '"Finish here" did not end the level with the result so far', 'over ' + S.over + ', home ' + before.home + ' -> ' + S.home); }
    if (reset) endedByFinish = false;
    await a7Press(before, on, a);
    if (!reset) await controls(before, on, a);
    else if (V26 && S.soundOn !== before.soundOn) await fail('SN4', 'the sound choice was not kept into the new game', before.soundOn + ' -> ' + S.soundOn);
    if (S.hasAnswers && !reset && counted && answers.length !== 1) await fail('T2', 'not exactly one answer for a ' + (on.what === 'level' ? 'tap on the level' : 'press of ' + on.id), answers.length + ': ' + kinds);
    if (reset) await restarted(before, on);
    else if (on.what === 'level' && !before.over && a) {
      const got = a.kind === 'empty' || a.kind === 'ignored' ? a.kind : a.kind + ':' + a.id;
      if (!expL.has(got) && !(a.id == null && [...expL].some((e) => e.startsWith(a.kind)))) await fail(ruleFor(before, expL), 'a tap on the level answered "' + a.kind + '" where TAPS.md allows ' + [...expL].map((e) => e.split(':')[0]).join(' or '), 'got ' + got + ', allowed ' + [...expL].join(' ') + '; job ' + before.job + ', chosen ' + (before.chosen?.id ?? '-'));
      else await effects(before, a, before.job, false, [x, y]);
      if (['give', 'refuse', 'letGo', 'release'].includes(a.kind)) recent.set(a.id, 2);          // the page may flash whoever it answered about
      if (a.kind === 'guardChosen') { const g = S.lems.find((b) => b.id === a.id); if (g && C.ringsNear(list, g).some((r) => RED.test(r.full))) await fail('G1', 'a guard tapped with a job in hand shows the red "no" as well as its own line', 'job ' + before.job); }
      if (a.kind === 'empty' && before.chosen) recent.set(before.chosen.id, 2);                  // or whoever it has just let go
    } else if (on.what === 'button' && a) {
      if (C.JOB_KEYS.includes(on.id) && ['leave', 'start', 'watched'].includes(before.dom.card?.kind)) {
        // a card holds the game: the job buttons may be dead, but must not act
        if (a.kind === 'give' || Object.values(S.counts).join() !== Object.values(before.counts).join()) await fail('A3', 'a job was given while the ' + before.dom.card.kind + ' card was up');
      } else if (C.JOB_KEYS.includes(on.id)) {
        const exp = expectJob(before, on.id);
        if (!exp.has(a.kind)) await fail(before.chosen ? 'L4' : before.counts[on.id] <= 0 ? 'J4' : before.job === on.id ? 'J2' : 'J1', 'a job button answered "' + a.kind + '" where TAPS.md allows ' + [...exp].join(' or '), on.id + ', job ' + before.job + ', chosen ' + (before.chosen?.id ?? '-'));
        else if (!before.auto && !before.over) await effects(before, a, on.id, true);
        if (['give', 'refuse'].includes(a.kind) && before.chosen) recent.set(before.chosen.id, 2);
      } else if (a.kind !== 'button' && !(before.auto && a.kind === 'ignored')) await fail('T2', 'the button ' + on.id + ' answered "' + a.kind + '"');
    } else if (on.what === 'other' && !before.over) {
      // the card's shade, a menu strip: not a tap on the level, so it must change nothing
      if (JSON.stringify(S.counts) !== JSON.stringify(before.counts) || answers.some((z) => !['ignored', 'empty', 'button', 'letGo'].includes(z.kind))) await fail('L6', 'a tap that was neither on the level nor on a button did something', on.id + ': ' + kinds);
    }
    // A3: asking first
    if (on.what === 'button' && ['prev', 'next', 'again'].includes(on.id) && given && !before.over && !before.auto && before.dom.card?.kind !== 'leave') {
      if (S.dom.card?.kind !== 'leave') await fail('A3', '#' + on.id + ' with a job given did not show the leave card', 'card ' + S.dom.card?.kind + ', time ' + S.time.toFixed(1));
    }
    // principle 1: something visible
    if (counted && !reset && a?.kind !== 'ignored') {
      const changed = sig0 !== await C.domSig(p) || pic0 !== await C.pictureHash(p);
      const ripple = a?.kind === 'empty' && S.dom.ripple;
      // a second "no" in the same words: the line already says why (L2's shake itself is checked in scenarios.mjs)
      const saidAlready = (a?.kind === 'refuse' || a?.kind === 'noneLeft') && Object.values(R).includes(S.say);
      // a second tap in the same instant of the stopped clock: the flash of the first is still showing
      const stillShowing = on.what === 'button' && stillLit.includes(on.id);
      if (!changed && !ripple && !saidAlready && !stillShowing) await fail('P1', 'nothing visible changed after a ' + (on.what === 'level' ? 'tap on the level' : 'press of ' + on.id) + ' (' + kinds + ')', 'line "' + S.say + '"');
    }
    if (Object.values(S.counts).join() !== Object.values(before.counts).join() && answers.some((z) => z.kind === 'give')) given = true;
    await invariants(before, list);
  }
  // P2, P4, SN4: what the speed button, the pause button, Resume and the sound button do, and that nothing else does it
  async function controls(b0, on, a) {
    const id = on.what === 'button' && !on.disabled ? on.id : null, kind = b0.dom.card?.kind, free = !b0.auto && !b0.over && playable(kind);
    if (id === 'fast' && free) { const want = {1: 2, 2: 4, 4: 1}[b0.speed]; if (S.speed !== want) await fail('P2', 'a tap on the speed button did not go to the next speed', b0.speed + 'x -> ' + S.speed + 'x, want ' + want + 'x'); }
    else if (id !== 'fast' && S.speed !== b0.speed && !b0.auto && !S.auto && !(S.speed === 1 && /^(again|prev|next|card[AB]|end\w+)$/.test(id ?? ''))) await fail('P2', 'the speed changed without the speed button', (on.id ?? on.what) + ': ' + b0.speed + ' -> ' + S.speed);
    if (V26 && id && SOUND.test(id)) {          // SN4: it turns sound off or on and changes nothing else
      if (a?.kind !== 'button') await fail('SN4', 'the sound button was not answered "button"', JSON.stringify(a));
      if (S.soundOn !== !b0.soundOn) await fail('SN4', 'the sound button did not turn sound off or on', b0.soundOn + ' -> ' + S.soundOn);
      const rest = (z) => JSON.stringify([z.counts, z.time, z.paused, z.job, z.chosen?.id ?? null, z.speed, z.dom.card?.kind ?? null, z.name, z.over, z.say]);
      if (rest(S) !== rest(b0)) await fail('SN4', 'the sound button changed something besides the sound', rest(b0) + ' -> ' + rest(S));
    }
    if (free && id === 'resume' && S.paused) await fail('P4', 'Resume did not go on');
    if (free && id === 'pause' && S.paused === b0.paused) await fail('P4', 'the pause button did not change between paused and running', 'paused ' + S.paused);
    if (free && (id === 'fast' || id === 'sound') && b0.paused !== S.paused) await fail('P4', id + ' changed whether the game is paused', b0.paused + ' -> ' + S.paused);
  }
  function ruleFor(S0, exp) {
    const e = [...exp].join(' ');
    if (/release/.test(e)) return 'G2'; if (/guardChosen/.test(e)) return 'G1'; if (S0.auto) return 'A2';
    if (e === 'empty') return 'L6'; if (/give/.test(e)) return 'L1'; if (/refuse/.test(e)) return S0.job ? 'L2' : 'L5'; if (/letGo/.test(e)) return 'L4'; return 'L3';
  }
  async function effects(b0, a, job, byButton, at) {
    const same = JSON.stringify(S.counts) === JSON.stringify(b0.counts), lem = S.lems.find((z) => z.id === (byButton ? b0.chosen?.id : a.id)), was = b0.lems.find((z) => z.id === (byButton ? b0.chosen?.id : a.id));
    const bad = (rule, t, d = '') => fail(rule, a.kind + ': ' + t, d);
    if (a.kind === 'refuse' && was?.aim === 'tunnel' && S.say !== TOTUNNEL && S.say !== R.none) await bad('R3', 'a lemming on its way to tunnel was refused in other words', S.say);
    if (a.kind === 'refuse' && job === 'tunnel' && S.say === NOWALL && S.counts.tunnel !== b0.counts.tunnel) await bad('R3', 'a refused tunnel was spent');
    if (a.kind === 'give') {
      const d = C.JOB_KEYS.filter((k) => S.counts[k] !== b0.counts[k]);
      if (d.join() !== job || b0.counts[job] - S.counts[job] !== 1) await bad('L1', 'the count of the job given did not fall by one', job + ': ' + b0.counts[job] + ' -> ' + S.counts[job]);
      const stopped = /edge of the level/.test(S.say) && lem?.state === 'walk';
      if (DIGS.includes(job) && S.say === ICE && lem?.state === 'walk' && !lem.aim) await bad('R1', 'a ' + job + ' that removed nothing was taken and spent', JSON.stringify(lem));
      const through = ['dig', 'tunnel', 'slant'].includes(job) && lem?.state === 'fall';                 // broke through at once
      if (job === 'guard' && was && atSide(b0, was)) await bad('G6', 'a Guard was given within 24 units of the side', 'x ' + was.x.toFixed(1));
      const took = stopped || through || lem && (job === 'glide' ? lem.glide : job === 'guard' ? lem.state === 'guard' : lem.state === job || lem.aim === job);
      if (!took) await bad('L1', 'the lemming named did not get the job', job + ', it is ' + JSON.stringify(lem));
      if (byButton) { if (S.chosen) await bad('L4', 'still chosen'); const kept = b0.job && S.counts[b0.job] > 0 ? b0.job : null; if (S.job !== kept) await bad('L4', 'what was in hand did not stay as it was', b0.job + ' -> ' + S.job); }
      else { const hand = S.counts[job] > 0 ? job : null; if (S.job !== hand) await bad('J5', 'job in hand should be ' + hand, 'is ' + S.job); }
      return;
    }
    if (!same && a.kind !== 'ignored') await bad('L2', 'a job count changed', JSON.stringify(S.counts));
    if (a.kind === 'choose') { if (S.chosen?.id !== a.id) await bad('L3', 'G.chosen is not it', JSON.stringify(S.chosen)); if (S.say !== CHOSEN) await bad('L3', 'the line is not "' + CHOSEN + '"', S.say); }
    if (a.kind === 'letGo' && S.chosen) await bad('L4', 'still chosen');
    if (a.kind === 'guardChosen') { if (S.chosen?.id !== a.id) await bad('G1', 'the guard is not chosen', JSON.stringify(S.chosen)); if (S.say !== GUARDLINE && !oneVoice(S)) await bad('G1', 'the line is not "' + GUARDLINE + '"', S.say); }
    if (a.kind === 'release') { if (lem?.state === 'guard') await bad('G2', 'it is still a guard'); if (S.say !== 'Walking on.') await bad('G2', 'the line is not "Walking on."', S.say); if (S.chosen) await bad('G2', 'still chosen'); }
    if (a.kind === 'empty') {
      if (S.chosen) await bad('L6', 'the chosen lemming was not let go');
      if (S.job !== b0.job) await bad('L6', 'the job in hand changed', b0.job + ' -> ' + S.job);
      const r = S.dom.ripple;
      if (!r || Math.hypot(r.x + r.w / 2 - at[0], r.y + r.h / 2 - at[1]) > 16) await bad('L6', 'no ripple where the finger was', JSON.stringify(r));
    }
    if (a.kind === 'refuse') {
      const tried = byButton ? job : b0.job;
      // R1 (widened in 2.4): refused for ice or stone, the level's edge or open air, each with its own line; R3: a tunnel with no wall ahead
      const why1 = [ICE, 'That is the edge of the level.', 'There is nothing there to dig.', ...(tried === 'tunnel' ? [NOWALL] : [])];
      if (DIGS.includes(tried) && was && can(b0, was, tried) && !why1.includes(S.say)) await bad('R1', 'a dig the lemming could take was refused without one of the R1 or R3 lines', tried + ', "' + S.say + '"');
      if (tried === 'build' && was && !was.aim && can(b0, was, tried) && S.say !== NOROOM) await bad('R1', 'a Build the lemming could take was refused in other words than "' + NOROOM + '"', '"' + S.say + '"');
      if (S.job !== b0.job) await bad('L2', 'the job in hand changed', b0.job + ' -> ' + S.job);
      if (byButton && S.chosen?.id !== b0.chosen?.id) await bad('L4', 'the lemming did not stay chosen');
      const reason = was && why(b0, was, byButton ? job : b0.job);
      if (reason && S.say !== reason) await bad(was.state === 'exit' ? 'L5' : byButton ? 'L4' : 'L2', 'the line is not the reason for that lemming', 'want "' + reason + '", got "' + S.say + '", it is ' + was.state);
    }
    if (a.kind === 'inHand') {
      if (S.job !== job) await bad('J1', 'G.job is not ' + job, S.job);
      const t = C.tipFor(Object.keys(C.LEVEL).find((n) => C.LEVEL[n].text.name === S.name), job);
      if (!told.has(job) && demoTold.has(job)) { /* the demo said it in this visit: saying it again or not are both taken */ }
      else if (!told.has(job)) { if (S.say !== t) await bad('J1', 'taken for the first time in the visit, the line does not say what the job does', S.say); }
      else if (S.say === t && b0.say !== t) await bad('W1', 'what the job does was said again', S.say);
      told.add(job);
    }
    if (a.kind === 'putAway' && S.job) await bad('J2', 'still in hand', S.job);
    if (a.kind === 'noneLeft') { if (S.job && !(byButton && b0.chosen && S.job === b0.job)) await bad('J4', 'a job is in hand', S.job); if (S.say !== R.none) await bad('J4', 'the line is not "None of those left."', S.say); }
  }
  // the level changed or began again
  async function restarted(before, on) {
    const k = before.dom.card?.kind;
    const allowed = !given || before.over || before.auto || (on.what === 'button' && ((k === 'leave' && on.id === 'cardA') || ((k === 'stuck' || k === 'hopeless') && on.id === 'cardA') || /^end/.test(on.id) || (/watch/.test(k ?? '') && /card[AB]/.test(on.id)) || (k === 'start' && /card[AB]/.test(on.id))));
    if (!allowed) await fail('A3', 'the level restarted or changed without the leave card, after a job had been given', 'by ' + (on.id ?? on.what) + ', card was ' + k + ', ' + before.name + ' t=' + before.time.toFixed(1) + ' -> ' + S.name + ' t=' + S.time.toFixed(1));
    given = false;
    if (!S.auto && S.speed !== 1) await fail('P2', 'a new game did not start at 1x', 'speed ' + S.speed);
    if (!S.auto && S.job) await fail('J5', 'a new game has a job in hand', S.job);
  }

  // ---------------- other things a finger does
  function demoWords(Z) {
    if (!Z.auto || !Z.say) return;
    const level = Object.keys(C.LEVEL).find((n) => C.LEVEL[n].text.name === Z.name);
    for (const k of C.JOB_KEYS) if (Z.say === C.tipFor(level, k)) demoTold.add(k);
  }
  async function wait(s) {
    say('wait ' + s.toFixed(1) + ' s');
    newGame = false; soundTapped = false; hooked = false;
    const before = S;
    // J1: a demo takes jobs too and the line says what they do; while watching, step 2 s at a time so that those words are seen
    if (before.auto) for (let t = s; t > 0; t -= 2) { await C.step(p, Math.min(2, t)); demoWords(await C.snap(p)); }
    else await C.step(p, s);
    const list = await C.rings(p);
    S = await look(p);
    demoWords(S);
    if (!before.paused) for (const [k, v] of recent) recent.set(k, v - s);
    if (!before.paused && !before.auto && !before.over && !S.over && S.name === before.name && playable(before.dom.card?.kind) && [1, 2, 4].includes(before.speed)) {
      // J6, P2: exactly the speed the button shows, whatever was tapped before
      const got = S.time - before.time, full = before.speed * s;
      if (Math.abs(got - full) > 0.12 * before.speed) await fail(got < full ? 'J6' : 'P2', 'the game clock ran at the wrong rate', s.toFixed(1) + ' s at ' + before.speed + 'x moved ' + got.toFixed(2) + ' s');
    }
    if (S.name !== before.name || S.time < before.time) { if (!before.auto) await fail('A3', 'the level restarted by itself while waiting', before.name + ' -> ' + S.name); given = false; }
    await invariants(before, list);
  }
  async function gesture(label, fn) {
    say(label);
    newGame = false; soundTapped = false; hooked = false;
    const before = S;
    await fn();
    const list = await C.rings(p);
    S = await look(p);
    if (S.hasAnswers && S.nAnswers !== before.nAnswers) await fail('L7', 'a drag or a pinch was answered as a tap', (await C.answersFrom(p, before.nAnswers)).map((a) => a.kind).join());
    if (JSON.stringify(S.counts) !== JSON.stringify(before.counts)) await fail('L7', 'a drag or a pinch gave a job');
    await invariants(before, list);
  }
  const press = async (sel, label) => { const c = await C.centre(p, sel); if (!c) return false; await tap(c[0], c[1], label); return true; };
  async function lemmingPoint(id, spread) {
    const n = S.nAnswers, at = await C.bring(p, id);
    S = await look(p);
    if (S.hasAnswers && S.nAnswers !== n) await fail('L7', 'a drag to bring a lemming into view was answered as a tap');
    if (!at) return null;
    const b = S.lems.find((z) => z.id === id);
    if (!b) return null;
    const [x, y] = C.bodyXY(S, b), big = rand() < spread, d = spread < 0 ? 0 : big ? 30 : 9;
    const px = x + between(-d, d), py = y + between(-d, d), h = await C.hit(p, px, py);
    return h.what === 'level' ? [px, py] : [x, y];
  }
  const someone = () => {
    const l = S.lems.filter(live); if (!l.length) return null;
    const g = l.filter((b) => b.state === 'guard'), c = S.chosen && l.find((b) => b.id === S.chosen.id), r = rand();
    if (c && r < 0.18) return c; if (g.length && r < 0.42) return pick(g);
    const busy = l.filter((b) => b.state !== 'walk'); if (busy.length && r < 0.6) return pick(busy);
    return pick(l);
  };
  const tapSomeone = async (b = someone(), spread = 0.18) => {
    if (!b) return wait(between(0.5, 3));
    const at = await lemmingPoint(b.id, spread);
    if (!at) return wait(between(0.3, 1.5));
    await tap(at[0], at[1], 'tap lemming ' + b.id + ' (' + b.state + ')');
  };
  const bar = () => Object.keys(S.dom.tray);       // T1: the level's jobs, each with its button
  const jobButton = () => { const some = bar().filter((k) => S.counts[k] > 0), r = rand(); return S.job && r < 0.2 ? S.job : some.length && r < 0.82 ? pick(some) : pick(bar()); };
  const pressJob = (k = jobButton()) => press(C.jobSel(k), 'tap job:' + k);
  const tapMark = async () => {
    const m = pick((S.drawn?.guardMarks ?? []).filter((z) => z.x > 0 && z.y > 0));
    if (!m) return tapSomeone();
    const x = m.x + m.w * between(0.2, 0.8), y = m.y + m.h * between(0.2, 0.8);
    if ((await C.hit(p, x, y)).what !== 'level') return wait(0.3);
    markTaps++;
    await tap(x, y, 'tap the mark of guard ' + m.id);
    if (rand() < 0.45) { const n = S.drawn?.guardMarks?.find((z) => z.id === m.id); if (n) await tap(n.x + n.w / 2, n.y + n.h / 2, 'tap that mark again'); }
  };
  const pauseBar = async () => { if (S.dom.bar && rand() < 0.18) { const b = S.dom.bar, x = between(b.x + 2, b.r - 2), y = between(b.y + 2, b.b - 2); return tap(x, y, 'tap somewhere on the pause bar'); } const sel = opt.home && rand() < 0.22 ? '#homePause' : V26 && rand() < 0.4 ? '#sound' : '#resume'; if (!(await press(sel, 'tap ' + sel))) await press('#pause', 'tap #pause'); };
  const topBar = async () => {
    if (S.paused && S.dom.bar && rand() < 0.65) return pauseBar();
    const r = rand(), id = r < 0.3 ? 'pause' : r < 0.5 ? 'fast' : r < 0.75 ? 'zoom' : r < 0.85 ? 'again' : r < 0.93 ? 'next' : 'prev';
    const level0 = S.name;
    await press('#' + id, 'tap #' + id);
    if (S.name !== level0 || ((id === 'next' || id === 'prev') && !S.dom.card)) await levelReady();
  };
  async function levelReady() {
    await C.wait(350);
    await p.waitForFunction('window.__demo.view && window.__demo.level', {timeout: 60000, polling: 50});
    await C.step(p, 0); S = await look(p);
    await waitPlay();
  }
  // LD3 (2.6): the start card may read "Loading…" for a moment: one tap on it (it does nothing), then wait for "Play".
  // How long that lasts is not the seed's to decide, so nothing here draws from the random stream.
  async function waitPlay() {
    if (!V26 || S.dom.card?.kind !== 'start') return;
    if (/^Loading/.test(S.dom.card.a)) await press('#cardA', 'tap the Loading button');
    try { await p.waitForFunction(() => window.__demo.card?.kind !== 'start' || (window.__demo.loading?.level === 'here' && /^Play/.test(document.getElementById('cardA').textContent.trim())), {timeout: 30000, polling: 50}); }
    catch { await fail('LD3', 'the start card never came to read "Play"', 'G.loading ' + JSON.stringify(S.loading)); }
    await C.step(p, 0); S = await look(p);
  }
  // A2: the tester's own start of the demo (nothing a player can tap does it)
  async function startDemo() {
    say("the tester starts the demo by the hook window.__showMe()");
    totals.demos = (totals.demos ?? 0) + 1;
    const before = S;
    newGame = true; soundTapped = false; hooked = true;
    if (!(await p.evaluate(() => { if (typeof window.__showMe !== 'function') return false; window.__showMe(); return true; }))) return fail('A2', 'with ?qa=1 there is no window.__showMe');
    given = false; endedByFinish = false; leaveFor = null; recent.clear(); ringColors = new Set();
    const list = await C.rings(p);
    S = await look(p);
    demoWords(S);
    if (!S.auto || S.dom.card?.kind !== 'watching') await fail('A2', 'window.__showMe() did not start the demo under the watching bar', 'auto ' + S.auto + ', card ' + S.dom.card?.kind);
    else if (!S.dom.card.text.includes('Watching. Tap Play to try it yourself.')) await fail('A2', 'the watching bar does not say "Watching. Tap Play to try it yourself."', S.dom.card.text);
    await invariants(before, list);
  }
  // what the player does while it watches: mostly things that must be ignored
  async function watching() {
    const r = rand(), [W] = S.inner;
    if (r < 0.14) return press('#cardA', 'tap Play on the watching bar');
    if (r < 0.34) return tapSomeone();
    if (r < 0.43) return somethingElse('empty');
    if (r < 0.52) return pressJob();
    if (r < 0.62) { const id = pick(['pause', 'pause', 'fast', 'fast', 'zoom', 'again']); return press('#' + id, 'tap #' + id); }
    if (r < 0.66 && W) return somethingElse('drag');
    if (r < 0.70) return somethingElse('pinch');
    if (S.paused && rand() < 0.6) return press('#pause', 'tap #pause (go on)');
    return wait(between(1, 14));
  }
  async function cardTap() {
    const buttons = S.dom.end ? ['#endAgain', '#endNext', ...(opt.home ? ['#homeEnd'] : [])]
      : ['#cardA', '#cardB', ...(opt.home && rand() < 0.5 ? ['#homeCard'] : []), ...(V26 && S.dom.card?.kind === 'start' && rand() < 0.4 ? ['#soundCard'] : [])];
    const there = [];
    for (const b of buttons) if (await C.centre(p, b)) there.push(b);
    if (!there.length) return false;
    const b = pick(there), kind = S.dom.end ? 'end' : S.dom.card?.kind, level0 = S.name;
    await press(b, 'tap ' + b + ' of the ' + kind + ' card');
    if (b === '#endNext' || (kind === 'leave' && b === '#cardA')) { await levelReady(); if (S.name !== level0) given = false; }
    return true;
  }
  async function somethingElse(kind) {
    const [W, H] = S.inner;
    if (kind === 'between') {
      const l = S.lems.filter(live), pairs = [];
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = C.bodyXY(S, l[i]), b = C.bodyXY(S, l[j]), d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 40) pairs.push([l[i], l[j], d]); }
      if (!pairs.length) return tapSomeone();
      const [a, b] = pick(pairs); await lemmingPoint(a.id, 0);
      const a1 = S.lems.find((z) => z.id === a.id), b1 = S.lems.find((z) => z.id === b.id);
      if (!a1 || !b1) return wait(0.5);
      const A = C.bodyXY(S, a1), B = C.bodyXY(S, b1), f = between(0.2, 0.8), x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f;
      if ((await C.hit(p, x, y)).what !== 'level') return wait(0.3);
      return tap(x, y, 'tap between lemmings ' + a.id + ' (' + a1.state + ') and ' + b.id + ' (' + b1.state + ')');
    }
    if (kind === 'empty') { const at = await C.emptyPoint(p, between(0.15, 0.85)); if (at) return tap(at[0] + between(-4, 4), at[1] + between(-4, 4), 'tap empty ground'); return wait(0.5); }
    if (kind === 'drag') {
      const b = someone(); let from = [between(30, W - 30), between(H * 0.2, H * 0.75)];
      if (b && rand() < 0.6) { const q = C.bodyXY(S, b); if ((await C.hit(p, q[0], q[1])).what === 'level') from = q; }
      if ((await C.hit(p, from[0], from[1])).what !== 'level') return wait(0.3);
      const len = rand() < 0.5 ? between(11, 22) : between(30, 160), ang = between(0, 6.283), to = [from[0] + len * Math.cos(ang), from[1] + len * Math.sin(ang)];
      return gesture('drag ' + Math.round(len) + ' px from ' + from.map(Math.round) + ' towards ' + to.map(Math.round), () => C.drag(p, from, to));
    }
    if (kind === 'pinch') {
      const x = between(90, W - 90), y = between(H * 0.3, H * 0.65), a = between(15, 70), z = rand() < 0.2 ? a : between(15, 80);
      if ((await C.hit(p, x - a, y)).what !== 'level' || (await C.hit(p, x + a, y)).what !== 'level') return wait(0.3);
      return gesture('pinch at ' + Math.round(x) + ',' + Math.round(y) + ' from ' + Math.round(a) + ' to ' + Math.round(z), () => C.pinch(p, x, y, a, z));
    }
    if (kind === 'double') {
      const r = rand();
      if (r < 0.55) { const b = someone(); if (!b) return wait(1); const at = await lemmingPoint(b.id, 0); if (!at) return wait(1); await tap(at[0], at[1], 'double tap 1/2 on lemming ' + b.id + ' (' + b.state + ')'); return tap(at[0], at[1], 'double tap 2/2'); }
      if (r < 0.8) { const k = jobButton(); await pressJob(k); return pressJob(k); }
      if (r < 0.9) { const at = await C.emptyPoint(p, between(0.2, 0.8)); if (!at) return wait(1); await tap(...at, 'double tap 1/2 on empty ground'); return tap(...at, 'double tap 2/2'); }
      await press('#pause', 'double tap 1/2 #pause'); return press('#pause', 'double tap 2/2 #pause');
    }
    // five taps as fast as they can come
    const points = [];
    for (let k = 0; k < 5; k++) {
      const r = rand(), b = someone();
      if (r < 0.55 && b) { const q = C.bodyXY(S, b); if ((await C.hit(p, q[0], q[1])).what === 'level') points.push([q[0] + between(-8, 8), q[1] + between(-8, 8)]); }
      else if (r < 0.75) { const c = await C.centre(p, C.jobSel(jobButton())); if (c) points.push(c); }
      else points.push([between(20, W - 20), between(H * 0.18, H * 0.78)]);
    }
    if (!points.length) return wait(0.5);
    say('burst of ' + points.length + ' taps at ' + points.map((q) => q.map(Math.round).join(',')).join('  '));
    const before = S;
    soundTapped = false; hooked = false;
    await p.evaluate(() => { window.__downs = []; const f = (e) => window.__downs.push(e.target.id === 'view' || e.target.id === 'ripple' ? 'level' : e.target.closest('button') ? (e.target.closest('button').id === 'again' ? 'again' : /^sound/.test(e.target.closest('button').id) ? 'sound' : 'button') : 'other'); window.__df && removeEventListener('pointerdown', window.__df, true); window.__df = f; addEventListener('pointerdown', f, true); });
    for (const q of points) await C.rawTap(p, ...q);
    await C.settle(p, 60);
    const list = await C.rings(p);
    S = await look(p);
    const downs = await p.evaluate(() => window.__downs.splice(0));
    soundTapped = downs.includes('sound');
    const want = downs.filter((d) => d !== 'other').length;
    const answers = S.hasAnswers ? await C.answersFrom(p, before.nAnswers) : [];
    const reset = S.name !== before.name || S.time < before.time - 0.001 || (downs.includes('again') && S.dom.card?.kind !== 'leave') || (['watching', 'watched'].includes(before.dom.card?.kind) && !['watching', 'watched'].includes(S.dom.card?.kind));
    newGame = reset;
    if (S.hasAnswers && !reset && !before.over && !S.over && !S.dom.card && !before.dom.card && answers.length !== want) await fail('T2', 'a burst of taps did not give one answer each', answers.length + ' for ' + want + ': ' + answers.map((a) => a.kind).join());
    for (const a of answers) { if (a.kind === 'inHand') told.add(a.id);   // J1: taken in hand inside a burst is still the first time
      if (a.kind === 'give') given = true; if (['give', 'refuse', 'letGo', 'release'].includes(a.kind)) recent.set(a.id, 2); if (['give', 'refuse'].includes(a.kind) && typeof a.id !== 'number' && before.chosen) recent.set(before.chosen.id, 2); }
    // A3: a burst that began the level again (a card's Start again) leaves a game with a job given only if a count has been spent since
    if (reset) { const L = C.LEVELS.map((n) => C.LEVEL[n]).find((x) => x.text.name === S.name); given = C.JOB_KEYS.some((k) => S.counts[k] < (L.jobs[k] ?? 0)); }
    await invariants(before, list);
  }

  // ---------------- the game
  try {
    await C.step(p, 0); S = await look(p);
    await glance(null);
    await waitPlay();
    if (V26 && S.card === 'start' && rand() < 0.25) { await press('#soundCard', 'tap the sound button on the start card'); if (rand() < 0.5) await press('#soundCard', 'tap it again'); }
    if (S.card === 'start' && opt.home && rand() < 0.2) await press('#homeCard', 'tap All games on the start card');
    if (S.card === 'start') await press('#cardA', 'tap Play on the start card');
    else { await fail('A1', 'no start card'); if (S.auto) await press('#again', 'tap #again'); }

    if (solutionStart) {
      await C.loadSolution(p, level);
      const n = await p.evaluate(() => window.__sol.length), k = 1 + Math.floor(rand() * n);
      say('-- play ' + k + ' of the ' + n + ' steps of the solution --');
      for (let i = 0; i < k && !S.over; i++) {
        const due = await C.until(p, C.NEXT_DUE, 150, 0.1);
        S = await look(p);
        if (!due) break;
        say('wait until the solution\'s "' + due.key + '" is due');
        if (due.release) {
          if (S.job === 'glide' && bar().length > 1) await pressJob(bar().find((k) => k !== 'glide'));      // G2 works with a job in hand; only a glider would go to the guard instead
          if (S.chosen?.id !== due.id) await tapSomeone(S.lems.find((b) => b.id === due.id), 0);
          await tapSomeone(S.lems.find((b) => b.id === due.id), 0);
        } else { if (S.job !== due.job || rand() < 0.5) await pressJob(due.job); const b = S.lems.find((z) => z.id === due.id); if (b) await tapSomeone(b, 0); }
        await p.evaluate((key) => { window.__done[key] = true; }, due.key);
      }
    } else await wait(between(1, 16));

    for (step = 0; step < +opt.actions; step++) {
      if (S.auto && S.dom.card?.kind === 'watching') { await watching(); continue; }
      if (!S.auto && !S.dom.end && S.dom.card?.kind !== 'leave' && rand() < 0.014) { await startDemo(); continue; }
      if (S.dom.end) { if (rand() < 0.3 || step > +opt.actions - 8) break; await cardTap(); continue; }
      if (S.dom.card && !playable(S.dom.card.kind) && rand() < 0.7) { if (await cardTap()) continue; }
      if (['stuck', 'hopeless'].includes(S.dom.card?.kind) && rand() < 0.12) { await cardTap(); continue; }
      if (S.drawn?.guardMarks?.length && rand() < 0.07) { await tapMark(); continue; }
      if (S.paused && S.dom.bar && !S.dom.card && rand() < 0.25) { await pauseBar(); continue; }
      if (S.paused && !S.dom.card && rand() < 0.3) { await press('#pause', 'tap #pause (go on)'); continue; }
      if (S.dom.finish && rand() < 0.35) { await press('#finish', 'tap "Finish here"'); continue; }
      const r = rand();
      if (r < 0.19) await pressJob();
      else if (r < 0.27) { await pressJob(S.job ?? jobButton()); await tapSomeone(); }      // the owner's way: the job, then the lemming, every time
      else if (r < 0.46) await tapSomeone();
      else if (r < 0.53) await somethingElse('between');
      else if (r < 0.61) await somethingElse('empty');
      else if (r < 0.67) await somethingElse('double');
      else if (r < 0.74) { if (S.drawn?.guardMarks?.length && rand() < 0.45) await tapMark(); else if (S.paused && S.dom.bar) await pauseBar(); else await topBar(); }
      else if (r < 0.78) await somethingElse('drag');
      else if (r < 0.81) await somethingElse('pinch');
      else if (r < 0.84) await somethingElse('burst');
      else if (r < 0.97) await wait(between(0.1, 3));
      else await wait(between(8, 22));
      if (r < 0.84 && rand() < 0.45) await wait(between(0.05, 1.1));
    }

    // ---------------- and then it is left alone: the game must come to an end, or say why not
    say('-- left alone --');
    for (let k = 0; k < 6 && !S.dom.end; k++) {
      const kind = S.dom.card?.kind;
      if (kind === 'leave') await press('#cardB', 'tap Keep playing');
      else if (kind === 'start' || kind === 'watching' || kind === 'watched') await press('#cardA', 'tap Play (' + kind + ')');
      else if (S.paused) await press('#pause', 'tap #pause (go on)');
      else break;
    }
    const t0 = S.time;
    const how = await C.until(p, 'G.over ? "over" : G.stuck ? "stuck" : G.guardsOnly ? "guards" : null', 600, 1);
    if (how === 'stuck' || how === 'guards') await C.step(p, 6);          // S1 (2.8): the card's five seconds; a line's four
    const before = S;
    const list = await C.rings(p); S = await look(p);
    hooked = false; soundTapped = false;
    say('left alone for ' + (S.time - t0).toFixed(0) + ' game seconds');
    if (S.time - t0 >= 2) recent.clear();      // with no time gone, the 0.8 s flash on a lemming just let go is still on screen
    await invariants(before, list);
    if (how === 'over') { result = S.home >= S.need ? (S.home === S.total ? 'won all' : 'won') : 'lost'; await endCard(); }
    else if (how === 'stuck') {
      // S1 (2.8): with a job still to give there may be no card: the player is thinking
      result = S.dom.card?.kind === 'stuck' || S.dom.card?.kind === 'hopeless' ? 'stuck card' : 'stuck, a job still to give';
      const nothing = Object.values(S.counts).every((n) => n <= 0) || (S.guardsOnly && !S.counts.glide);
      if (S.hopeless && S.dom.card?.kind !== 'hopeless') await fail('S5', 'left alone: G.stuck and hopeless without the hopeless card', 'card ' + S.dom.card?.kind);
      if (!S.hopeless && S.stuck && (nothing || S.passed) && S.dom.card?.kind !== 'stuck') await fail('S1', 'left alone: G.stuck, ' + (S.passed ? 'passed' : 'nothing to give') + ', and no stuck card', 'card ' + S.dom.card?.kind);
      const g = S.lems.find((b) => b.state === 'guard');
      if (g && rand() < 0.7) {           // a mistake can be recovered from
        if (S.job === 'glide' && bar().length > 1) await pressJob(bar().find((k) => k !== 'glide'));      // G2 works with a job in hand; only a glider would go to the guard instead
        const mine = () => S.lems.find((b) => b.id === g.id);
        for (let k = 0; k < 5 && mine()?.state === 'guard'; k++) {           // a passer-by may take a tap: tap again a moment later
          if (S.chosen?.id !== g.id) await tapSomeone(mine(), -1); else await wait(0.1);
          if (S.chosen?.id === g.id) await tapSomeone(mine(), -1); else await wait(0.7);
        }
        if (mine()?.state === 'guard') await fail('G2', 'five goes at tapping a guard twice from the stuck card did not send it walking', 'line "' + S.say + '"');
        else if (S.stuck || S.dom.card?.kind === 'stuck') await fail('S1', 'the stuck card stayed after the guard was released');
      } else if (S.dom.finish && rand() < 0.6) await press('#finish', 'tap "Finish here"');
      else if (rand() < 0.5) await press('#cardA', 'tap Start again on the card');
    } else if (how === 'guards') {
      result = 'guards only';
      // G4 (2.8): said only where a guard's walk is safe, and then a mark is bright; where none is, no mark is
      const said = oneVoice(S) || S.say === ONLYGUARD, bright = (S.drawn?.guardMarks ?? []).some((m) => m.bright && m.id !== S.chosen?.id);
      if (said !== bright && !S.over && !S.hopeless && !S.chosen) await fail('G4', 'only guards are left and the words and the marks disagree', 'said ' + said + ', a bright mark ' + bright + ', line "' + S.say + '", card ' + S.dom.card?.text);
    } else {
      result = 'SITTING';
      await fail('S1', 'left alone 600 s: not over, no stuck card, no guards-only line, just sitting there', S.lems.map((b) => b.id + ' ' + b.state + ' ' + Math.round(b.x) + ',' + Math.round(b.y)).join('; ') + ' | card ' + S.dom.card?.kind + ', paused ' + S.paused);
    }
  } catch (e) {
    result = 'broke';
    await fail('RUN', 'the game could not be played on: ' + e.message.split('\n')[0]).catch(() => {});
  }
  for (const n of p.notes) totals.notes = (totals.notes ?? new Set()).add(n);
  await p.shut();
  return {level, result, solutionStart, actions: actions.length, failures: mine.size};
}

// ------------------------------------------------------------------ run

const started = Date.now();
if (opt.replay !== undefined) {
  fs.mkdirSync(opt.out, {recursive: true});
  const r = await game(+opt.replay, {replay: true});
  console.log('game ' + opt.replay + ', ' + r.level + ', ' + opt.size + ': ' + r.result + ', ' + r.failures + ' distinct failure(s)');
} else {
  const names = C.part(opt).levels;             // --levels a,b or --level a: those only; seeds stay those of the whole run
  const seeds = [];
  for (let k = 0; k < +opt.games; k++) for (const n of names) seeds.push((+opt.seed + k) * C.LEVELS.length + C.LEVELS.indexOf(n));
  const per = {};
  let done = 0;
  for (const seed of seeds) {
    let r;
    try { r = await game(seed); }
    catch (e) {
      console.log('game ' + seed + ' did not open: ' + e.message.split('\n')[0]);
      r = {level: C.LEVELS[seed % C.LEVELS.length], result: 'broke', actions: 0, failures: 1};
      if (!env.browser.connected) break;
    }
    const s = per[r.level] ??= {games: 0, clean: 0, actions: 0, results: {}};
    s.games++; s.clean += r.failures ? 0 : 1; s.actions += r.actions; s.results[r.result] = (s.results[r.result] ?? 0) + 1;
    if (++done % 10 === 0) { console.log(done + '/' + seeds.length + ' games, ' + found.size + ' distinct failures, ' + Math.round((Date.now() - started) / 1000) + ' s'); report(per, false); }
  }
  report(per, true);
}
function report(per, print) {
  const list = [...found.values()].sort((a, z) => z.games.size - a.games.size);
  const lines = [opt.size + '  ' + opt.build + '  seeds from ' + opt.seed + (opt.home ? '  --home' : '') + (V26 ? '  --with26' : '')];
  for (const [n, s] of Object.entries(per)) lines.push(n.padEnd(13) + s.games + ' games, ' + s.clean + ' clean, ' + s.actions + ' actions; ended: ' + Object.entries(s.results).map(([k, v]) => k + ' ' + v).join(', '));
  const all = Object.values(per), sum = (k) => all.reduce((n, s) => n + s[k], 0);
  lines.push('total: ' + sum('games') + ' games, ' + sum('clean') + ' clean, ' + sum('actions') + ' actions');
  lines.push(list.length + ' distinct failure(s); the demo started by the hook ' + (totals.demos ?? 0) + ' time(s)' + (totals.notes ? '; notes: ' + [...totals.notes].join('; ') : ''));
  for (const f of list) lines.push('\n[' + f.rule + '] ' + f.text + '\n   in ' + f.games.size + ' game(s); replay: node tests/messy_taps.mjs --replay ' + f.seed + ' --size ' + opt.size + ' --build ' + opt.build + (opt.home ? ' --home' : '') + (V26 ? ' --with26' : '') + '   (' + f.level + ', step ' + f.step + ')' + '\n   actions:\n     ' + f.actions.map((a, i) => (i + 1) + '. ' + a).join('\n     '));
  if (print) console.log('\n' + lines.join('\n'));
  if (typeof opt.log === 'string') fs.writeFileSync(opt.log, lines.join('\n') + '\n');
}
if (opt.replay !== undefined) report({}, true);
if (opt.replay === undefined) console.log('took ' + Math.round((Date.now() - started) / 1000) + ' s');
await env.close();
process.exit(found.size ? 1 : 0);
