// All drawing, the camera, the HUD, input, the cards, the demo's ghost finger and film mode. The rules are in rules.js.
// How a tap and a prompt must behave is written down in TAPS.md; its numbers (J1, L2, S1 ...) are quoted below.
import * as rules from './rules.js';
import {STAIR, STEP_TIME, EXIT_TIME, TIP, JOB_KEYS, tip} from './rules.js';
import {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} from './replay.js';
import {Sound} from './sound.js';
import {LEVELS} from './levels.js';
import {couldGive, safeToRelease} from './whatif.js';

const SPR = {w: 55, h: 68.75, feet: 0.86, fw: 256, fh: 320, cols: 8};       // one sprite frame in level units and in sheet pixels
// C2: a sheet of five rows has three more cells. A coat whose sheet is still the four-row one shows these in their place
const NEW_ROWS = 1600, FALLBACK = {31: 10, 32: 15, 33: 13};                  // joy: fall2; wave_1: wave; front_blink: front
const HERO = {w: 640, h: 800, cells: {13: 0, 33: 1, 15: 2, 32: 3}};           // Z2: the close-up sheet: which of its four is which cell
// Each of the four is rendered hair by hair, so a change of whole pictures makes the fur shimmer. The blink and the second wave picture are
// therefore the first picture with one soft-edged area of the other laid into it: the eyes, and the arm (x, y, width, height in a cell).
// Under `cut` the frames end in flat fur and bare heels, which are not drawn
HERO.steady = [{over: 0, from: 1, area: [208, 406, 222, 112]}, {over: 2, from: 3, area: [120, 430, 150, 196]}];
HERO.soft = 18; HERO.cut = 684;
// the sheet: 0 to 7 walk; single poses; four frames each of digging down, tunnelling ahead and laying a step; then leaving by the door, seen from behind
const FRAME = {guard: 8, fall: 9, fall2: 10, float: 11, climb: 12, front: 13, land: 14, wave: 15, dig: 16, tunnel: 20, build: 24, exitA: 28, exitB: 29, exitC: 30, joy: 31, wave1: 32, blink: 33};
// T1: the order of the buttons in the job bar. A level's bar holds those it gives (how many there are comes from the level); Climb has none
const BAR = ['guard', 'dig', 'tunnel', 'slant', 'glide', 'build'];
// T4: where the browser keeps the level last opened
const LEVEL_KEY = 'critter-level';
// each job: its name, and for the three that dig a small arrow showing which way
const JOB_LOOK = {
  guard: ['Guard', ''], dig: ['Dig', 'M12 5v13M6.5 12.5L12 18l5.5-5.5'], tunnel: ['Tunnel', 'M5 12h13M12.5 6.5L18 12l-5.5 5.5'],
  slant: ['Slant', 'M7 7l10 10M17 9.5V17H9.5'], climb: ['Climb', 'M12 19V6M6.5 11.5L12 6l5.5 5.5'], glide: ['Glide', ''], build: ['Build', '']
};
const SAY = {
  none: 'None of those left.', chosen: 'Chosen. Pick a job for it.', guard: 'Tap the guard again to send it walking.',
  guardsOnly: 'Only your guard is left. Tap it twice to send it home.'
};
// G5: a hand with its forefinger on the spot and a ring round the fingertip, on a 24 by 24 grid
const HAND = 'M10 21.5C8.6 19.6 6 16.9 6 15.5c0-1.2 1.6-1.7 2.8-.4l1.2 1.3V7.5a1.7 1.7 0 0 1 3.4 0v5.2c3.3.5 5.8 1.1 5.8 3.4 0 2.4-.8 4-1.6 5.400z';
const HAND_RING = 'M8 10.2a4.6 4.6 0 1 1 7.4 0';
const NUMBER = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n) => NUMBER[n] ?? String(n);
const Word = (n) => word(n).replace(/^./, (c) => c.toUpperCase());
// the page's own timers, in seconds. CHOSEN does not run while the game is paused
const CHOSEN_S = 6;
const SPEEDS = [1, 2, 4];                  // P2
const LINE_S = 4;                          // W1: how long a line stays, in seconds of watching
const RISE_S = 0.4, RISE_BY = 31;          // B1: a lemming climbs out of the burrow for this long (game time), from a head's height down
const BRIGHT_S = 3;                        // G5: a new guard's mark is bright for this long
const MARK_W = 36, MARK_H = 22, HEAD = 36;        // G5: the mark's size on screen at zoom 1 (wider if its words need it), and how far above the feet it ends (level units; a head is 30 up)
const MARK_TEXT = 19.5, MARK_END = 5;      // G5: where "×2" starts in the mark, and the room kept after it
const CHIP_S = 0.55;                       // X1
// S1: whether a job in the tray could be given is asked this often (game time), and the answer must have been no for this long
const ASK_S = 0.2, NONE_S = 5;
const WHATIF_S = 1;                        // S1, G4, G5: a guard's what-if is run no more often than this (page time)
// E2: a leaving: up to the threshold, the jump for joy, the wave, turn, in. The rules count it home at EXIT_TIME; the last TAIL of it is
// drawn after that, so that it takes about 1.4 seconds
const TAIL = 0.25, UP_S = 0.12, JUMP_END = 0.6, TURN_AT = 0.98, IN_AT = 1.05, JUMP_HIGH = 14;
const TUCK = 4.5;                          // the `joy` cell is already this far off the ground: its lowest pixel is 21 sheet pixels above the feet
// Z1, Z2: the opening look. The close-up, then the pull back to the whole level; the short one after Start again is the ease alone, from
// Z1's nearer scale. In the close-up it blinks once and then waves
const CLOSE_S = 1.34, OUT_S = 1.2, SHORT_S = 0.4, INTRO_Z = 2.05, CLOSE_Z = 3.2;
const CLOSE_CSS = 360,                   // Z2: the close-up cell's width; the critter fills about 45% of it
       BLINK = [0.34, 0.52], WAVE_AT = 0.66, WAVE_STEP = 0.17;
const HOP_AT = 0.64, PEEK_DOWN = 41;       // the part of the pull back at which it hops; how far under the burrow's rim it sinks to be gone (41: the critter with its hat, in the joy cell)
// CLOSE_S is WAVE_AT and four whole WAVE_STEPs, so that the wave ends upright and the pull back starts without a jerk
const ease = (t) => { const u = Math.min(1, Math.max(0, t)); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; };
const STOPPED = {hard: 'Ice and stone cannot be dug.', edge: 'That is the edge of the level.'};
const IDLE_S = 8, WAITING = 'Waiting? Tap 1\u00d7 at the top to speed up.';       // P3
const FOOT_FADE = 18;       // level units over which the row carried on below the level's foot sinks into the tray's dark
// C3: the three coats whose wearers are little, the same in every level: golden, summer and brown. Drawn at LITTLE of full size about the feet
const LITTLE_COATS = [5, 8, 9], LITTLE = 0.8;
// C1: the nine coats. A row for each level, by its place in the list (levels.js); in it the coat (1 to 9) of each lemming, by its id, the order of
// coming out. Every row holds all nine, one of them twice and not side by side. A fixed table: the same lemming of the same level wears
// the same coat every time. Coat 1 is assets/lem.webp; coat n is assets/lem_n.webp.
// The first of each row is the one shown close up when the level opens: over each ten rows every coat comes first at least once.
const COATS = [
    [5, 8, 1, 4, 9, 2, 3, 7, 6, 1],
    [4, 8, 2, 9, 5, 1, 6, 3, 2, 7],
    [3, 2, 7, 9, 6, 4, 1, 3, 5, 8],
    [8, 3, 4, 5, 9, 2, 1, 6, 7, 4],
    [1, 9, 6, 5, 2, 8, 7, 5, 4, 3],
    [9, 6, 2, 4, 3, 1, 5, 6, 7, 8],
    [7, 8, 9, 3, 5, 6, 2, 1, 4, 7],
    [2, 8, 1, 3, 9, 5, 6, 7, 8, 4],
    [6, 3, 8, 1, 9, 7, 5, 4, 9, 2],
    [8, 6, 4, 2, 1, 3, 9, 5, 1, 7],
    // levels 11 to 20: no row repeats another
    [1, 8, 5, 7, 9, 3, 6, 9, 4, 2],
    [2, 5, 7, 3, 1, 4, 8, 9, 5, 6],
    [3, 2, 9, 7, 4, 6, 1, 7, 8, 5],
    [4, 1, 8, 7, 3, 9, 6, 2, 1, 5],
    [5, 2, 9, 4, 7, 8, 5, 6, 3, 1],
    [6, 8, 7, 9, 5, 2, 9, 4, 1, 3],
    [7, 1, 9, 8, 4, 3, 2, 4, 6, 5],
    [8, 2, 9, 8, 3, 1, 4, 5, 6, 7],
    [9, 3, 2, 6, 7, 4, 5, 9, 8, 1],
    [1, 4, 6, 2, 3, 9, 5, 7, 8, 2],
];
const CLOSE_PX = 12;          // L1: how much further than the nearest lemming the one that can take the job may be
const GUARD_PX = 12;          // G2: a chosen guard still counts as the one tapped with someone this much nearer standing on it
const FILM = /[?&]film=1/.test(location.search), QA = /[?&#]qa=1(?![\w-])/.test(location.href);
// Z1: never in film mode; with ?qa=1 only when the address asks for it
const INTRO = !FILM && (!QA || /[?&#]intro=1(?![\w-])/.test(location.href));
// A7: the way back to the games site shows only on the live site, or when the address asks for it
const HOME = location.hostname.endsWith('github.io') || /[?&#]home=1(?![\w-])/.test(location.href);

// Sound (SN1 to SN7). Style 3 is "Musical", tune B "Kalimba walk". Under ?qa=1 and in film mode no sound is made at all
const TUNE = 'B', STYLE = 3, SOUND_KEY = 'critter-sound', LAYER_S = 4, PER_S = 8, SOUNDS_KEPT = 500;
const LAND_PER_S = 3, STROKE_PER_S = 2;          // SN3: a patter of landings; a worker's strokes, for each lemming
const STROKES = ['dig', 'tunnel', 'slant'];
const WORKING = ['dig', 'tunnel', 'slant', 'build'];
// Loading. One try at a file is given this long (a dead connection must not hang unsaid), and a failed one is made once more after a moment
const TRY_MS = 20000, RETRY_MS = 1000;
// The stand-in's flat colours, for the ground of a level whose picture is still on its way
const GROUND = {sky: [143, 169, 196], snow: [232, 234, 238], ice: [140, 192, 214], soil: [122, 84, 54], stone: [148, 138, 128], water: [90, 167, 189], pool: [94, 122, 74], hollow: [188, 198, 214], earthHollow: [78, 50, 31]};

function smooth(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

// a box blur of an RGBA picture, LW by LH, returned as RGB: each sample becomes the average of those within r of it
function soften(src, LW, LH, r) {
  const a = new Float32Array(LW * LH * 3), out = new Uint8ClampedArray(LW * LH * 3);
  for (let j = 0; j < LH; j++) for (let k = 0; k < 3; k++) {
    let sum = 0, n = 0;
    for (let i = -r; i < LW; i++) {
      const add = i + r, sub = i - r - 1;
      if (add < LW) { sum += src[(j * LW + add) * 4 + k]; n++; }
      if (sub >= 0) { sum -= src[(j * LW + sub) * 4 + k]; n--; }
      if (i >= 0) a[(j * LW + i) * 3 + k] = sum / n;
    }
  }
  for (let i = 0; i < LW; i++) for (let k = 0; k < 3; k++) {
    let sum = 0, n = 0;
    for (let j = -r; j < LH; j++) {
      const add = j + r, sub = j - r - 1;
      if (add < LH) { sum += a[(add * LW + i) * 3 + k]; n++; }
      if (sub >= 0) { sum -= a[(sub * LW + i) * 3 + k]; n--; }
      if (j >= 0) out[(j * LW + i) * 3 + k] = sum / n;
    }
  }
  return out;
}

// The level's own ground in flat colours, from the collision map (bit 0 solid, 1 hard, 2 water, 3 earth), softened: the shape is right
// before the picture is here. A map with no earth bit is soil from the level's snow line down.
function standIn(level, cells) {
  const {w, h} = level.size, earthy = cells.some((c) => c & 8);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'), img = cx.createImageData(w, h), d = img.data;
  for (let i = 0; i < w; i++) {
    let under = false, earth = false;
    for (let j = 0; j < h; j++) {
      const c = cells[j * w + i], deep = earthy ? !!(c & 8) : j >= (level.snowLineY ?? h);
      let col;
      if (c & 1) { under = true; earth = deep; col = c & 2 ? (deep ? GROUND.stone : GROUND.ice) : deep ? GROUND.soil : GROUND.snow; }
      else if (c & 4) col = earth || deep ? GROUND.pool : GROUND.water;
      else col = !under ? GROUND.sky : earth ? GROUND.earthHollow : GROUND.hollow;
      d.set(col, (j * w + i) * 4); d[(j * w + i) * 4 + 3] = 255;
    }
  }
  const soft = soften(d, w, h, 2);
  for (let k = 0; k < w * h; k++) d.set(soft.subarray(k * 3, k * 3 + 3), k * 4);
  cx.putImageData(img, 0, 0);
  cv.naturalWidth = w; cv.naturalHeight = h;       // it stands where a picture stands
  return cv;
}

function load(src) {
  return new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('could not load ' + src)); im.src = src; });
}
function loadInTime(src) {
  return new Promise((ok, no) => { const t = setTimeout(() => no(new Error('no answer for ' + src)), TRY_MS); load(src).then(ok, no).finally(() => clearTimeout(t)); });
}
// Every picture the page shows comes through here: a named file, asked for by a plain GET at one address (so that the browser's cache
// and a service worker can serve it), tried once more if it fails. The entry says 'coming', 'here' (with img) or 'failed'; `done` gives the
// picture or throws. A file that failed is forgotten, so asking again fetches it again.
const files = new Map();
function fetchFile(src) {
  let f = files.get(src);
  if (f) return f;
  files.set(src, f = {state: 'coming', img: null, done: null});
  f.done = loadInTime(src).catch(() => new Promise((ok) => setTimeout(ok, RETRY_MS)).then(() => loadInTime(src))).then(
    (img) => { f.state = 'here'; f.img = img; return img; },
    (err) => { f.state = 'failed'; files.delete(src); throw err; });
  return f;
}
// several named files as one: `here` if they all already are, `got()` their pictures by name, `done` when they have come. The burrow's
// picture may be missing: the page then draws no hole.
function bring(want) {
  const keys = Object.keys(want), all = keys.map((k) => fetchFile(want[k]));
  const got = () => Object.fromEntries(keys.map((k, i) => [k, all[i].img]));
  return {here: all.every((f) => f.img), got, done: Promise.all(all.map((f, i) => (keys[i] === 'hole' ? f.done.catch(() => null) : f.done))).then(got)};
}
async function fetchOk(src) {
  const r = await fetch(src);
  if (!r.ok) throw new Error('could not load ' + src);
  return r;
}

// startGame(name) fetches the level's files from levels/name/. A packed page, which may fetch nothing, hands them over instead:
//   opts.levels  the names of every level on the page, in order; with more than one, arrows beside the title step through them
//   opts.data    for each name {level, cells, script}: level.json parsed, mask.bin as bytes and demo.js's list. No picture is inside the
//                page: each level's are fetched from the files beside it when the level is opened, and the next level's once it can be played.
// With no name (the address asks for none) the level last opened is taken, else the first (T4).
export function startGame(levelName, opts = {}) {
  const canvas = document.getElementById('view'), ctx = canvas.getContext('2d'), stage = document.getElementById('stage');
  const $ = (id) => document.getElementById(id);
  const UI = {hint: $('hintText'), who: $('whoText'), home: $('cHome'), out: $('cOut'), time: $('cTime'), tray: $('tray'),
    finger: $('finger'), end: $('end'), endTitle: $('endTitle'), endText: $('endText'), pauseIcon: $('pauseIcon'), jobs: {}, n: {},
    card: $('card'), cardText: $('cardText'), cardA: $('cardA'), cardB: $('cardB'), finish: $('finish'), ripple: $('ripple'), loading: $('loading'), talk: $('talk'),
    pauseBar: $('pauseBar'), fast: $('fast')};
  const answers = [];       // T2: one entry for every tap on the level and every button press, kept across restarts and levels
  const told = new Set();   // J1, W1: the jobs whose description has been shown in this visit
  const looked = new Set(); // Z1: the levels already played in this visit, which get the short opening
  // ---------------------------------------------------------------- sound
  const AUDIO = !QA && !FILM;
  let soundOn = true, heard = false;           // heard: the player has tapped, so there may be sound (SN1)
  try { soundOn = localStorage.getItem(SOUND_KEY) !== '0'; } catch { /* storage not allowed: on */ }
  const sounds = [], recent = new Map(), music = {tune: TUNE, layer: 'calm', on: false};
  let layerAt = -1e9, playing = null, stepping = false;
  const newEar = () => ({seen: new Map(), home: 0, passed: false, card: null, toomany: false});
  let ear = newEar();                          // what has been heard of this game
  if (AUDIO) { Sound.setStyle(STYLE); Sound.mute(!soundOn); }
  function wake() {
    if (!AUDIO || !soundOn) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* SN6 */ }
    Sound.unlock();
  }
  // where a lemming is across the screen, -1 to 1 (SN3)
  const panOf = (x) => (x === undefined || !G.view ? 0 : Math.max(-1, Math.min(1, (x - G.view.x0) * G.view.z / canvas.width * 2 - 1)));
  // one sound of SN2, by its name. b is the lemming it comes from, n the step for 'build' and 'home'. Thinned (SN3): no one name more
  // than PER_S a second, landings LAND_PER_S, and one worker's strokes STROKE_PER_S
  function sfx(event, b = null, n = null) {
    if (!heard || !soundOn || FILM || document.hidden) return;
    const within = (key) => { const times = (recent.get(key) ?? []).filter((t) => t > fx - 1 + 1e-6); recent.set(key, times); return times; };
    const all = within(event), own = STROKES.includes(event) ? within(event + ':' + b?.id) : null;
    if (all.length >= (event === 'land' ? LAND_PER_S : PER_S) || (own && own.length >= STROKE_PER_S)) return;
    all.push(fx); own?.push(fx);
    sounds.push({at: +fx.toFixed(3), event, id: b?.id ?? null, n});
    if (sounds.length > SOUNDS_KEPT) sounds.shift();
    if (AUDIO) Sound.play(event, {id: b?.id ?? 0, pan: panOf(b?.x), ...(n === null ? {} : {n})});
  }
  const soundHome = (b, n) => sfx('home', b, n);        // each one counted home, n of them now
  const soundCloseUpWave = () => sfx('out');            // Z2: the close-up's wave calls this (step 4f)

  // what the lemmings have done since last looked: strokes of work, a guard's turn, a glider opening, a fall, getting home
  function hearStep() {
    for (const b of G.lems) {
      const was = ear.seen.get(b.id) ?? {};
      const stroke = b.alive && (b.state === 'dig' || b.state === 'tunnel' || b.state === 'slant') ? b.state + Math.floor(b.t * 9 / 4) : null;
      if (stroke && stroke !== was.stroke) sfx(b.state, b);
      const gliding = b.alive && b.gliding && b.fall > 30;       // a seed that opens over a real drop, not over every little step down
      if (gliding && !was.gliding) sfx('glide', b);
      const hurt = b.alive && b.state === 'fall' && !b.gliding && b.fall > rules.FATAL;
      if (hurt && !was.hurt) sfx('fall', b);
      if (b.alive && b.state === 'walk' && was.state === 'walk' && b.dir !== was.dir && G.lems.some((g) => g.alive && g.state === 'guard' && Math.abs(g.y - b.y) < 16 && Math.abs(g.x - b.x) < 14)) sfx('turned', b);
      if (was.state === 'exit' && !b.alive) { soundHome(b, ++ear.home); G.parting.push({b, t: b.t}); }
      ear.seen.set(b.id, {state: b.alive ? b.state : null, dir: b.dir, stroke, gliding, hurt});
    }
    if (G.passed && !ear.passed) { ear.passed = true; sfx('pass'); }
  }
  // what the cards and the menus ask for: a card's own sound as it comes up, and what the tune and the wind are doing
  function hearState() {
    if (stepping) return;                        // after the step's own sounds, so that the last one home is heard before the win
    const kind = cardKind();
    if (kind !== ear.card) {
      ear.card = kind;
      const lostEnd = kind === 'end' && G.home < level.need;
      if (kind === 'stuck') sfx('stuck');
      if ((kind === 'hopeless' || lostEnd) && !ear.toomany && G.hopeless) { ear.toomany = true; sfx('toomany'); }
      if (kind === 'end' && !lostEnd) sfx(G.home === level.total ? 'win10' : 'win8');
    }
    const ended = kind === 'end' || kind === 'watched', won = ended && G.home >= level.need;
    let layer = music.layer;
    if (won) layer = 'end';
    else if (!ended) {
      const want = G.lems.some((b) => b.alive && WORKING.includes(b.state)) ? 'busy' : 'calm';
      if (layer === 'end') { layer = 'calm'; layerAt = -1e9; }
      if (want !== layer && fx - layerAt >= LAYER_S - 1e-6) { layer = want; layerAt = fx; }
    }
    const quiet = kind === 'leave' || (G.paused && !modal && !G.over) || document.hidden;
    const tune = !(ended && !won);                        // SN1: on a lost level's end card the tune stops
    Object.assign(music, {layer, on: heard && soundOn && !quiet && tune});
    if (!AUDIO || !heard) return;
    const now = [soundOn, quiet, tune, layer].join();
    if (now === playing) return;
    playing = now;
    Sound.ambience(soundOn);
    Sound.quiet(quiet);
    Sound.music(soundOn && tune ? TUNE : null, {layer, fade: 0.3});
  }
  // SN4: the button, on the start card and on the pause bar
  function showSound() { for (const id of ['sound', 'soundCard']) { $(id).setAttribute('aria-pressed', String(soundOn)); $(id).setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); } }
  function toggleSound() {
    soundOn = !soundOn; G.soundOn = soundOn; playing = null;
    try { localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0'); } catch { /* kept for the visit only */ }
    if (AUDIO) {
      Sound.mute(!soundOn);
      if (soundOn) wake(); else { Sound.ambience(false); Sound.music(null, {fade: 0.3}); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch { /* as it was */ } }
    }
    showSound();
  }
  function listenForSound() {
    // SN1: the first tap on anything unlocks it, before the button or the level hears of that tap. Later taps wake it again if the phone slept it
    const tapped = (e) => { if (!e.isTrusted) return; heard = true; wake(); };
    for (const type of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(type, tapped, true);
    document.addEventListener('visibilitychange', () => { if (AUDIO) Sound.hush(document.hidden); playing = null; if (G.lems) hearState(); });
    showSound();
  }

  let line = '', lineAt = 0, saying = false, homeShown = 0;       // W1: the words on the line, when they were said, and whether the page is the one saying
  const handPath = new Path2D(HAND), ringPath = new Path2D(HAND_RING);
  const IMG = {}, G = {};
  const sheets = [];              // C1: the sheets of coats 2 to 9 that have arrived, by coat number; kept from level to level
  const heroes = [];              // Z2: the close-up sheet of the level's first coat, once here
  const littleCoat = (coat) => LITTLE_COATS.includes(coat);
  let level, cells, script, burrow, way, doorway, LW, LH, PX, layer, lctx, holes, hctx, scratch, sctx, dirty = null;
  let fx = 0;                      // seconds of page time, for flashes and the ripple; with ?qa=1 only __qaStep moves it
  let modal = null;                // the card that is up and holds the game: 'start', 'leave' or 'watched'
  let ask = null, shown = '', nudgeUntil = 0, ripple = null;
  let waited = false;                      // whether "Waiting?" has been said (P3)
  const flashes = new Map();               // buttons showing a flash or a pulse: element -> {class: when it ends}
  function mark(el, cls, seconds) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); (flashes.get(el) ?? flashes.set(el, {}).get(el))[cls] = fx + seconds; }
  function unmark() {
    for (const [el, ends] of flashes) {
      for (const [cls, until] of Object.entries(ends)) if (fx >= until) { el.classList.remove(cls); delete ends[cls]; }
      if (!Object.keys(ends).length) flashes.delete(el);
    }
  }
  function unnag() { const b = $('fast'); b.classList.remove('nag'); delete flashes.get(b)?.nag; }      // P3's pulse is over
  const names = opts.levels ?? [levelName];
  // T4: the level last opened, if the browser allows storage and the page still holds it
  function remembered() { try { const n = localStorage.getItem(LEVEL_KEY); return names.includes(n) ? n : null; } catch { return null; } }
  let coatsAsked = false;
  // what tests and the card read: the level on screen, and the one fetched ahead ('coming', 'here', 'failed'; next is 'none' until one is asked
  // for, and on the last level, LD6)
  const loading = {level: 'coming', next: 'none'};
  let current = null;              // the pictures the level on screen needs, and the burrow's measures
  let wanted = levelName || remembered() || names[0], loads = 0, running = false, letGo = () => {}, fingers = () => 0;       // letGo forgets any finger or mouse held on the level; fingers counts them
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------------------------------------------------------------- the play area: what the menus leave free

  // In CSS pixels down the stage, measured from the real menus every time, so a turned or resized screen is measured again.
  // top: the foot of the counters. tray: the head of the job tray, or of the card lying just above it. talk: the head of the hint line.
  function menus() {
    const chips = $('chips'), h = stage.clientHeight;
    const low = lowCard(UI.card.dataset.kind);
    const bar = UI.pauseBar.hidden ? null : UI.pauseBar;
    return {h, w: stage.clientWidth, top: bar ? bar.offsetTop + bar.offsetHeight : chips.offsetTop + chips.offsetHeight, tray: low ? UI.card.offsetTop : UI.tray.offsetTop, talk: UI.talk.offsetTop};
  }
  // Where the middle of the view may be, in level units, at a scale of z canvas pixels to the unit. Up and down it may go past the level by the
  // height of the menus, so the top of the level can be brought below the top menus and its foot above the tray.
  function inside(x, y, z, dpr) {
    const m = menus(), vw = canvas.width / z, vh = canvas.height / z, u = dpr / z;
    return [Math.min(LW - vw / 2, Math.max(vw / 2, x)), Math.min(LH - vh / 2 + (m.h - m.tray) * u, Math.max(vh / 2 - m.top * u, y))];
  }

  // ---------------------------------------------------------------- drawing changes to the ground

  function showBuilt(x0, y0, x1, y1) {
    lctx.drawImage(IMG.built, x0 * PX, y0 * PX, (x1 - x0) * PX, (y1 - y0) * PX, x0 * PX, y0 * PX, (x1 - x0) * PX, (y1 - y0) * PX);
  }

  // The inside of a hole the player has made, away from the two places the level picture already knows. Shaded to match the path-traced
  // cavities, whose colours these are: in snow a pale blue-grey back wall with a lighter left face, in soil a dark brown one lit on its right;
  // tunnels darken toward a bright floor lip. Worked out cell by cell from the shape of the opening, then drawn smooth at picture scale.
  function paintHoles() {
    if (!dirty) return;
    const {solid, dug} = G.grid;
    const P = 30, i0 = Math.max(0, dirty[0] - P), j0 = Math.max(0, dirty[1] - P), i1 = Math.min(LW - 1, dirty[2] + P), j1 = Math.min(LH - 1, dirty[3] + P), w = i1 - i0 + 1, h = j1 - j0 + 1;
    dirty = null;
    const img = sctx.createImageData(w, h), d = img.data, pic = IMG.soft, R = 28;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const c = j * LW + i;
      if (!dug[c] || solid[c]) continue;
      let dl = 0, dr = 0, up = 0, dn = 0;
      while (dl < R && i - dl - 1 >= 0 && !solid[c - dl - 1]) dl++;
      while (dr < R && i + dr + 1 < LW && !solid[c + dr + 1]) dr++;
      while (up < R && j - up - 1 >= 0 && !solid[c - (up + 1) * LW]) up++;
      while (dn < R && j + dn + 1 < LH && !solid[c + (dn + 1) * LW]) dn++;
      const pr = pic[c * 3] / 255, pg = pic[c * 3 + 1] / 255, pb = pic[c * 3 + 2] / 255, soil = G.hasEarth ? G.grid.earth[c] === 1 : pr - pb > 0.10;
      const wide = dl + dr + 1, tall = up + dn + 1, sh = smooth(0.7, 1.4, tall / wide), t = dl / Math.max(1, wide - 1), v = up / Math.max(1, tall - 1);
      let r, g, b;
      if (!soil) {
        const m = (1 - 0.03 * t) * sh + (1 - 0.13 * v) * (1 - sh), lf = 0.62 * sh * (1 - smooth(0, 0.3, t));
        r = pr * 0.823 * m; g = pg * 0.861 * m; b = pb * 0.905 * m;
        r += (0.84 - r) * lf; g += (0.855 - g) * lf; b += (0.865 - b) * lf;
        if (dn <= 2) { const f = dn === 0 ? 0.9 : dn === 1 ? 0.6 : 0.28; r += (0.874 - r) * f; g += (0.886 - g) * f; b += (0.90 - b) * f; }
      } else {
        const m = (0.84 + 0.5 * smooth(0.5, 0.9, t)) * sh + (1 - 0.1 * v) * (1 - sh);
        r = Math.min(0.44, pr * 0.68) * m; g = Math.min(0.30, pg * 0.58) * m; b = Math.min(0.17, pb * 0.43) * m;
        if (dn <= 2) { const f = dn === 0 ? 0.8 : dn === 1 ? 0.5 : 0.22; r += (Math.min(0.62, pr * 1.02) - r) * f; g += (Math.min(0.45, pg * 0.96) - g) * f; b += (Math.min(0.30, pb * 0.9) - b) * f; }
      }
      const o = ((j - j0) * w + (i - i0)) * 4;
      d[o] = r * 255; d[o + 1] = g * 255; d[o + 2] = b * 255; d[o + 3] = 255;
    }
    sctx.clearRect(0, 0, scratch.width, scratch.height);
    sctx.putImageData(img, 0, 0);
    // only the middle of what was worked out is drawn, so its border blends with neighbours already there
    const m = 4, a0 = i0 + m, b0 = j0 + m, aw = w - 2 * m, bh = h - 2 * m;
    if (aw <= 0 || bh <= 0) return;
    // The box is snapped to whole picture pixels. On a fraction of a pixel the edge row is only partly cleared but wholly added to again
    // below, so it brightens each time the box passes, which left stripes down every fresh shaft.
    const X = Math.round(a0 * PX), Y = Math.round(b0 * PX), W = Math.round((a0 + aw) * PX) - X, H = Math.round((b0 + bh) * PX) - Y;
    hctx.save(); hctx.beginPath(); hctx.rect(X, Y, W, H); hctx.clip(); hctx.clearRect(X, Y, W, H); hctx.imageSmoothingQuality = 'high';
    // nine copies, each a fraction of a unit off and a ninth as strong, add up to the same picture with its edges softened: slopes come out smooth instead of stepped
    hctx.globalCompositeOperation = 'lighter'; hctx.globalAlpha = 1 / 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) hctx.drawImage(scratch, 0, 0, w, h, (i0 + dx * 0.62) * PX, (j0 + dy * 0.62) * PX, w * PX, h * PX);
    hctx.restore();
  }

  // a new step: the stair the picture knows shows its next slice; any other is drawn as a twig
  function drawStep({top, th, baked, q, i0, i1, j0}) {
    if (baked) {
      const P = level.stair.picture, x = level.stair.x;
      const xa = q === 0 ? P.x0 : x + q * STAIR.run, xb = q === STAIR.n - 1 ? P.x1 : x + (q + 1) * STAIR.run;
      showBuilt(xa, P.y0, xb, P.y1);
      if (q < STAIR.n - 1) for (let k = 0; k < 6; k++) { lctx.globalAlpha = 0.85 - k * 0.14; showBuilt(xb + k * 2, P.y0, xb + k * 2 + 2, P.y1); }     // a soft leading edge, so the pool under the stair does not change along a hard line
      lctx.globalAlpha = 1;
      return;
    }
    const X = i0 * PX, Y = top * PX, W = (i1 - i0 + 1) * PX, H = th * PX, tilt = ((i0 * 7 + j0 * 3) % 5 - 2) * 0.012, g = lctx.createLinearGradient(0, Y, 0, Y + H);
    g.addColorStop(0, '#b08a5e'); g.addColorStop(0.35, '#8a6540'); g.addColorStop(1, '#54381f');
    const pill = (x, y) => { lctx.beginPath(); if (lctx.roundRect) lctx.roundRect(x, y, W, H, H / 2); else lctx.rect(x, y, W, H); lctx.fill(); };
    lctx.save(); lctx.translate(X + W / 2, Y + H / 2); lctx.rotate(tilt); lctx.translate(-W / 2, -H / 2);
    lctx.fillStyle = 'rgba(30,24,22,.28)'; pill(1, 2.5);                                                    // its shadow
    lctx.fillStyle = g; pill(0, 0);
    lctx.fillStyle = 'rgba(232,206,160,.55)'; lctx.fillRect(H * 0.5, H * 0.14, W - H, Math.max(1, H * 0.13));       // the light along its top
    lctx.fillStyle = 'rgba(40,24,12,.5)'; lctx.beginPath(); lctx.ellipse(W * (0.3 + 0.4 * ((i0 * 13) % 7) / 7), H * 0.55, H * 0.16, H * 0.11, 0, 0, 7); lctx.fill(); lctx.restore();   // a knot
  }

  // ---------------------------------------------------------------- particles and clouds

  function puff(x, y, n, col, up) {
    for (let i = 0; i < n; i++) G.parts.push({x: x + (Math.random() - 0.5) * 8, y: y - Math.random() * 3, vx: (Math.random() - 0.5) * 34, vy: -up * (0.4 + Math.random()), t: 0, life: 0.5 + Math.random() * 0.4, r: 1 + Math.random() * 1.6, col});
  }
  // snow or soil at a spot: from the map where it says (bit 3), else from the level's snow line, else from the picture's colour
  const chips = (x, y) => (G.hasEarth || level.snowLineY === undefined ? soilAt(x, y) : y >= level.snowLineY) ? '120,86,56' : '245,248,255';

  // Losing one is gentle, and the cloud it goes in tells you what happened: powder where it came down on snow, a low spreading cloud of dust on dry earth,
  // a splash and a rising wisp of mist at the pool.  kind: 0 snow, 1 dust, 2 mist (the rows of puffs in the picture file)
  function poof(x, y, kind) {
    const R = Math.random;
    for (let i = 0; i < (kind === 2 ? 9 : 12); i++) {
      const mid = i < 3, a = i / 12 * 6.283 + R() * 0.5;
      let r = mid ? R() * 3 : 5 + R() * 5, v = mid ? 3 + R() * 5 : 17 + R() * 16, vx = Math.cos(a) * v, vy = Math.sin(a) * v * 0.8 - 6, life = (mid ? 0.55 : 0.8) + R() * 0.4, s0 = (mid ? 22 : 15) + R() * 6, s1 = (mid ? 40 : 32) + R() * 16, oy = Math.sin(a) * r * 0.85, lift = 3;
      if (kind === 1) { vx = Math.cos(a) * v * 1.5; vy = -Math.abs(Math.sin(a)) * v * 0.3 - 2; oy = -Math.abs(oy) * 0.5 + 7; life *= 1.45; s1 += 6; lift = 1.2; }          // dust rolls out along the ground and hangs
      if (kind === 2) { vx = Math.cos(a) * v * 0.45; vy = -(14 + R() * 22); oy = 6 - R() * 6; life *= 1.15; s0 -= 2; lift = 9; }                                     // mist goes up and thins
      G.clouds.push({x: x + Math.cos(a) * r, y: y + oy, vx, vy, t: -R() * 0.05, life, s0, s1, rot: R() * 6.283, vr: (R() - 0.5) * 1.2, k: i % 3, kind, lift});
    }
    if (kind === 0) for (let i = 0; i < 7; i++) G.parts.push({x: x + (R() - 0.5) * 22, y: y - R() * 10, vx: (R() - 0.5) * 14, vy: -10 - R() * 16, t: 0, life: 1.0 + R() * 0.6, r: 0.5 + R() * 0.6, col: '250,252,255', g: 26});      // a few flakes sift down
    if (kind === 1) for (let i = 0; i < 7; i++) G.parts.push({x: x + (R() - 0.5) * 14, y: y + 10, vx: (R() - 0.5) * 70, vy: -18 - R() * 34, t: 0, life: 0.5 + R() * 0.3, r: 0.5 + R() * 0.7, col: '128,96,66', g: 150});        // crumbs of earth hop
    if (kind === 2) for (let i = 0; i < 14; i++) { const a = -1.571 + (R() - 0.5) * 1.9, v = 38 + R() * 46; G.parts.push({x: x + (R() - 0.5) * 8, y: y + 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.55 + R() * 0.35, r: 0.5 + R() * 0.8, col: '216,238,246', g: 190}); }   // a crown of drops
  }
  function soilAt(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    if (i < 0 || j < 0 || i >= LW || j >= LH) return false;
    if (G.hasEarth) return G.grid.earth[j * LW + i] === 1;
    const c = (j * LW + i) * 3;
    return IMG.soft[c] - IMG.soft[c + 2] > 26;
  }
  function waterTop(x, y) {
    let j = y - 2;
    while (j > y - 40 && rules.isWater(G, x, j - 1)) j--;
    return j;
  }
  function moveEffects(dt) {
    for (const p of G.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 120) * dt; }
    G.parts = G.parts.filter((p) => p.t < p.life);
    for (const c of G.clouds) {
      c.t += dt;
      if (c.t > 0) { const drag = Math.exp(-2.6 * dt); c.vx *= drag; c.vy = c.vy * drag - c.lift * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt; }
    }
    G.clouds = G.clouds.filter((c) => c.t < c.life);
    for (const r of G.rings) r.t += dt;
    G.rings = G.rings.filter((r) => r.t < 0.9);
  }

  // ---------------------------------------------------------------- what the rules report

  const ON = {
    // W1: of what the rules say by themselves, the line takes "Walking on." (G2) and the reason a job was handed back after
    // all (R1, R3: a dig or tunnel that walked to its spot and could not start). The rest is put back to what the page had there
    say: () => {
      // a job handed back after a walk to its spot is a job refused, with its reason
      if (stepping && !saying && G.say !== line && (G.say === rules.REFUSAL.hard || G.say.endsWith(' is given back.'))) sfx('refused');
      if (!saying) { if (G.say === 'Walking on.' || G.say === rules.REFUSAL.hard || G.say.endsWith(' is given back.')) { line = G.say; lineAt = G.clock; } G.say = lineNow(); }
      hud();
    },
    spawn: ({lem}) => {
      lem.ph = Math.random();
      const at = level.burrow;       // B1: it climbs out of the hole if there is one to see, where it comes out
      if (at && burrow && Math.abs(lem.x - at.x) < 16 && Math.abs(lem.y - at.y) < 8) lem.born = G.time;
      sfx('out', lem);
    },
    hopeless: () => hud(),
    digStopped: ({lem, why}) => {                    // X1: chips at the spot, and why
      const face = lem.face && G.time - lem.face.t < 0.25 ? lem.face : {x: lem.x, y: lem.y - 3};
      burst(face.x, face.y, why);
      say(STOPPED[why] ?? STOPPED.hard);
    },
    woodCleared: ({i, j}) => lctx.clearRect(i * PX - 1, j * PX - 1, PX + 2, PX + 2),
    dug: ({i0, j0, i1, j1, baked}) => {
      if (baked) { showBuilt(level.shaft.x0, j0 - 3, level.shaft.x1, j1 + 3); return; }
      if (!dirty) dirty = [i0, j0, i1, j1];
      else dirty = [Math.min(dirty[0], i0), Math.min(dirty[1], j0), Math.max(dirty[2], i1), Math.max(dirty[3], j1)];
    },
    digging: ({lem, dt}) => { lem.face = {x: lem.x, y: lem.y, t: G.time}; if (Math.random() < dt * 14) puff(lem.x, lem.y - 4, 1, chips(lem.x, lem.y), 50); },
    tunnelling: ({lem, fx, dt}) => { lem.face = {x: fx, y: lem.y - (lem.state === 'slant' ? 3 : 10), t: G.time}; if (Math.random() < dt * 12) puff(fx, lem.y - 10, 1, chips(fx, G.hasEarth ? lem.y - 10 : lem.y), 40); },
    shaftThrough: ({y}) => showBuilt(level.shaft.x0, y - 6, level.shaft.belowX1, y + 60),
    landed: ({lem, drop}) => { if (drop > 30) sfx('land', lem); if (drop > 40) puff(lem.x, lem.y, 6, G.hasEarth ? chips(lem.x, lem.y + 2) : '245,248,255', 20); },
    step: drawStep,
    stepPlaced: ({lem}) => { sfx('build', lem, lem.q - 1); puff(lem.x + lem.dir * 4, lem.y, 2, '150,120,84', 14); },
    lost: ({x, y, how}) => {
      sfx(how === 'fall' ? 'land_hard' : 'lost', G.lems.find((b) => b.x === x && b.y === y) ?? {x});
      poof(x, y - 14, how === 'water' ? 2 : (soilAt(x, y + 3) ? 1 : 0));
      if (how === 'water') for (let k = 0; k < 3; k++) G.rings.push({x, y: level.waterRingY ?? waterTop(x, y), t: -k * 0.2});
    },
    released: ({lem, fell}) => { if (!fell) sfx('guard_walk', lem); if (fell && G.chosen?.id === lem.id) unchoose(); },
    passed: () => { if (!G.auto) say(Word(level.need) + ' are home. Bring the rest in.'); },          // S2
    guardsOnly: () => { if (anySafeGuard()) say(SAY.guardsOnly); },
    stuck: () => {},                                        // the card follows G.stuck and the tray: see cardKind and askTray
    over: ({won}) => {
      G.doorHold = Math.min(G.doorHold, 0.15);
      G.job = null; G.chosen = null; G.tap = null; ask = null;
      say('');
      if (G.auto) { G.auto = false; modal = 'watched'; hud(); return; }
      modal = null;
      const all = G.home === level.total, more = won && names.indexOf(wanted) < names.length - 1;
      // S4: a win is its heading alone; a loss is the rules' reason alone
      UI.endTitle.textContent = !won ? '' : all ? 'All ' + word(level.total) + ' home!' : G.home + ' of ' + level.total + ' home.';
      UI.endText.textContent = won ? '' : G.endReason ?? '';
      UI.endTitle.hidden = !won; UI.endText.hidden = won;
      $('endNext').hidden = !more; $('endAgain').classList.toggle('quiet', more);
      hud();
    }
  };
  const emit = (type, data) => { if (Object.prototype.hasOwnProperty.call(ON, type)) ON[type](data); };   // not Object.hasOwn: iPhones before iOS 15.4 lack it

  // ---------------------------------------------------------------- the game, as the page runs it

  const overview = () => ({x: level.camera?.overview?.x ?? LW / 2, y: level.camera?.overview?.y ?? LH / 2, z: 1});

  // T1: one button for each job the level gives; built again for every game. A job used up later keeps its button
  function makeTray() {
    UI.tray.textContent = ''; UI.jobs = {}; UI.n = {};
    for (const key of BAR.filter((k) => level.jobs[k] > 0)) {
      const [name, arrow] = JOB_LOOK[key], b = document.createElement('button'), cell = JOB_KEYS.indexOf(key);       // its place in jobs.webp
      b.className = 'job'; b.setAttribute('aria-label', name); b.dataset.job = key;
      b.innerHTML = '<span class="pic" style="background-position:calc(var(--pic) * ' + -cell + ') 0">' + (arrow ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="' + arrow + '"/></svg>' : '') + '</span><b>' + name + '</b><i></i>';
      b.addEventListener('click', () => pickJob(key));
      UI.tray.appendChild(b); UI.jobs[key] = b; UI.n[key] = b.querySelector('i');
    }
    UI.tray.dataset.n = UI.tray.childElementCount;
  }

  // A fresh game of the level. how: 'start' waits on the start card, 'play' begins at once, 'auto' plays the demo
  function reset(how) {
    if (how !== 'start' && loading.level !== 'here') return false;       // no level is played on the stand-in
    dirty = null;
    hctx.clearRect(0, 0, holes.width, holes.height);
    lctx.clearRect(0, 0, layer.width, layer.height);
    rules.createGame(level, cells, emit, G);
    line = ''; lineAt = 0; noneSince = null; askedAt = -Infinity; verdicts.clear();
    Object.assign(G, {hopeless: false, hopelessReason: null, drawn: {guardMarks: [], arrow: null, burrow: null, rising: [], leaving: [], leaveStage: {}, closeUp: null, coats: [], fallback: [], endRow: [], chips: 0, line: null}, bursts: [], parting: []});
    homeShown = 0;
    Object.assign(G, {say: '', door: 0, doorHold: 0, lastJob: 0, paused: how === 'start', sel: -1, chosen: null, parts: [], clouds: [], rings: [], auto: how === 'auto',
      script: {}, tap: null, zoomed: false, camHold: 0, wide: false, given: null, cam: overview(), camTo: overview(),
      clock: 0, flash: null, no: null, played: false, card: null, answers, speed: 1, idle: 0, looked: false, loading, sounds, music, soundOn});
    ear = newEar();
    modal = how === 'start' ? 'start' : null; ask = null; ripple = null; shown = '';
    // Z1. introHold: the start card lies over the picture already zoomed in on the way in, so that nothing jumps when Play is pressed
    const opening = INTRO && how !== 'auto';
    Object.assign(G, {intro: null, introT: 0, introShort: false, introHold: opening && how === 'start', zoomed: opening});
    if (opening && how === 'play') { G.introShort = looked.has(wanted); looked.add(wanted); G.intro = G.introShort ? 'out' : 'close'; }
    flashes.delete($('zoom')); $('zoom').classList.remove('teach');
    makeTray();
    UI.end.style.display = 'none'; UI.finger.style.opacity = 0; UI.finger.classList.remove('down'); UI.ripple.style.display = 'none';
    $('zoom').classList.toggle('on', G.auto || opening); unnag();
    hud();
    if (running) { aim(0); paint(); }
  }
  // Z1: the view `e` of the way (0 to 1) from zoomed in on the way in to the whole level. The width of what is seen and its middle change
  // together, evenly, so it is one straight pull back with no sideways drift. The first time (Z2) it starts at the pinch's greatest zoom,
  // with the burrow to the right of where the critter stands.
  function introCam(e, fit, dpr) {
    const full = G.introHold ? !looked.has(wanted) : !G.introShort, z0 = full ? CLOSE_Z : INTRO_Z;
    const at = level.burrow ? {x: level.burrow.x, y: level.burrow.y - (full ? 0 : 14)} : {x: 36, y: level.spawn.y - (full ? 0 : 14)}, m = menus(), o = overview();
    const across = full && level.burrow ? (at.x - canvas.width / (fit * z0) * 0.26) : at.x;
    const down = full ? at.y - canvas.height / (fit * z0) * 0.18 : at.y + (m.h - m.tray - m.top) / 2 * dpr / (fit * z0);
    const [x0, y0] = inside(across, down, fit * z0, dpr), [x1, y1] = inside(o.x, o.y, fit * o.z, dpr);
    return {x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e, z: 1 / (1 / z0 + (1 / o.z - 1 / z0) * e)};
  }
  const outFor = () => (G.introShort ? SHORT_S : OUT_S);
  function introStep(dt) {
    const was = G.introT;
    G.introT += dt;
    if (G.intro === 'close') {
      if (was < WAVE_AT && G.introT >= WAVE_AT) soundCloseUpWave();
      if (G.introT >= CLOSE_S - 1e-6) { G.intro = 'out'; G.introT -= CLOSE_S; }
    }
    if (G.intro === 'out' && G.introT >= outFor() - 1e-6) endIntro();
  }
  // the picture is out, by itself or because of a tap: the clock may start. The zoom button's light fades and it pulses twice
  function endIntro() {
    if (!G.intro) return;
    Object.assign(G, {intro: null, zoomed: false, idle: 0, cam: overview(), camTo: overview()});
    $('zoom').classList.remove('on'); mark($('zoom'), 'teach', 1.2);
    hud();
  }

  function say(t) {
    line = t; lineAt = G.clock;
    saying = true; rules.say(G, t ? t : lineNow()); saying = false;
  }
  // W1: what the line holds now. Words go after LINE_S seconds of watching; G4's stays while only guards are left and one is safe
  function lineNow() {
    if (line && G.clock - lineAt >= LINE_S - 1e-6) line = '';
    const home = G.guardsOnly && !G.over && anySafeGuard();       // G4: asked for only where the walk it asks for loses nobody
    if (line === SAY.guardsOnly && !home) line = '';
    return line || (home ? SAY.guardsOnly : '');
  }
  function ageLine() { const t = lineNow(); if (t !== G.say) { G.say = t; hud(); } }
  // J1: a job's description, the first time it is taken in hand in a visit; after that nothing, and words about another job go
  function jobWords(k) {
    if (!told.has(k)) { told.add(k); say(tip(level, k)); }
    else say('');
  }
  function give(b, job) {
    const ok = rules.give(G, b, job);
    if (ok) G.given = {id: b.id, at: fx};
    return ok;
  }

  // ---------------------------------------------------------------- is there a way on? (S1, G4, G5: engine/whatif.js)

  // S1: since when, by the game's clock, nothing in the tray could be given; null while something could. Asked from a little before
  // the game can be called stuck, so that when it is, the answer for the whole of the last five seconds is known
  let noneSince = null, askedAt = -Infinity;
  function askTray() {
    const quiet = G.time - Math.max(G.newAt, G.busyAt, G.homeAt);
    if (G.over || G.auto || (!G.stuck && (G.spawned < level.total || quiet < rules.STUCK_AFTER - NONE_S - 1))) { noneSince = null; askedAt = -Infinity; return; }
    if (G.time - askedAt < ASK_S - 1e-6) return;
    askedAt = G.time;
    if (couldGive(G)) noneSince = null; else noneSince ??= G.time;
  }
  const nothingToGive = () => noneSince !== null && G.time - noneSince >= NONE_S - 1e-6;

  // Would sending this guard walking lose nobody? Asked only while the game is stuck, hopeless or down to its guards
  const verdicts = new Map();
  function safeGuard(b) {
    let v = verdicts.get(b.id);
    if (!v || fx - v.at >= WHATIF_S - 1e-6) verdicts.set(b.id, v = {ok: safeToRelease(G, b.id), at: fx});
    return v.ok;
  }
  const anySafeGuard = () => G.lems.some((b) => b.alive && b.state === 'guard' && safeGuard(b));       // one is enough to speak of

  // ---------------------------------------------------------------- cards

  const cardKind = () => modal ?? (G.over ? (G.parting.length ? null : 'end') : G.auto ? 'watching' : G.hopeless ? 'hopeless' : G.stuck && (G.passed || nothingToGive()) ? 'stuck' : null);       // S5 before S1
  const lowCard = (kind) => kind === 'stuck' || kind === 'hopeless' || kind === 'watching';        // those that lie above the job bar
  // A6: "Level N", from the level's own kicker
  const levelNo = () => /Level \d+/.exec(level.text.kicker ?? '')?.[0] ?? 'Level ' + (names.indexOf(wanted) + 1);
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function cardWords(kind) {
    if (kind === 'start') {
      // Play works only once the level's pictures are here; if they could not be had, the card says so and offers another go
      const failed = loading.level === 'failed', coming = loading.level === 'coming';
      return {text: '<p class="no">' + esc(levelNo()) + '</p><h2>' + esc(level.text.name) + '</h2><p class="mark">Pass mark: ' + level.need + ' of ' + level.total + ' home</p>' + (failed ? '<p>The picture did not load. Check your connection.</p>' : ''),
        a: failed ? 'Try again' : coming ? 'Loading\u2026' : 'Play', off: coming};
    }
    if (kind === 'hopeless') return {text: '<p class="big">' + esc(G.hopelessReason) + '</p>', a: 'Start again'};
    if (kind === 'stuck') {
      // S1: a guard is spoken of only where sending one walking loses nobody. While only guards are left the card then says G4's
      // words in place of its own (and sync() hides the line, so they are not said twice)
      // Once the pass mark is reached the card comes whether or not a job could be given (it holds "Finish here"), and says which
      const safe = anySafeGuard(), g4 = safe && G.guardsOnly, head = nothingToGive() ? 'No way on from here.' : 'Nobody is getting anywhere.';
      return {g4, text: g4 ? '<p class="big">' + SAY.guardsOnly + '</p>' : '<p class="big">' + head + '</p>' + (safe ? '<p>Or tap a guard twice to send it walking.</p>' : ''), a: 'Start again'};
    }
    if (kind === 'leave') return {text: '<h2>Leave this game?</h2>', a: 'Leave', b: 'Keep playing'};
    if (kind === 'watching') return {text: '<p>Watching. Tap Play to try it yourself.</p>', a: 'Play'};
    if (kind === 'watched') return {text: '<h2>That is one way.</h2>', a: 'Play', b: 'Watch again'};
    return null;
  }
  // put on screen whichever card the game now calls for, with everything that goes with it
  function sync() {
    if (!level || !G.lems) return;
    hearState();
    const kind = cardKind(), words = cardWords(kind), key = kind + (words?.text ?? '') + (words?.a ?? '');
    G.card = kind ? {kind} : null;
    const finish = kind === 'stuck' && !!G.passed;       // S3: on the stuck card only, once the pass mark is reached
    if (UI.finish.hidden === finish) { UI.finish.hidden = !finish; shown = ''; }
    const bar = G.paused && !modal && !G.over;
    if (UI.pauseBar.hidden === bar) UI.pauseBar.hidden = !bar;
    if (bar) { const top = ($('chips').offsetTop + $('chips').offsetHeight + 6) + 'px'; if (UI.pauseBar.style.top !== top) UI.pauseBar.style.top = top; }       // under the counters, which may wrap
    const speed = G.speed + '\u00d7';
    if (UI.fast.textContent !== speed) { UI.fast.textContent = speed; UI.fast.classList.toggle('on', G.speed > 1); UI.fast.setAttribute('aria-label', 'Speed ' + speed); }
    UI.pauseIcon.setAttribute('d', G.paused && !modal ? 'M8 5l11 7-11 7z' : 'M9 6v12M15 6v12'); $('pause').setAttribute('aria-label', G.paused && !modal ? 'Play' : 'Pause');
    const nudge = fx < nudgeUntil;
    UI.card.classList.toggle('nudge', nudge); UI.end.classList.toggle('nudge', nudge);
    if (key === shown) return;
    shown = key;
    $('soundCard').hidden = kind !== 'start';
    $('homeCard').hidden = !(HOME && kind === 'start');       // A7: of all the cards, only the start card has it
    UI.end.style.display = kind === 'end' ? 'grid' : 'none';
    if (words) {
      UI.card.dataset.kind = kind; UI.cardText.innerHTML = words.text;
      UI.cardA.textContent = words.a; UI.cardA.classList.toggle('off', !!words.off); UI.cardA.setAttribute('aria-disabled', String(!!words.off));       /* LD3, P1: "Loading…" still flashes when tapped, so it is not disabled */ UI.cardB.textContent = words.b ?? ''; UI.cardB.hidden = !words.b;
    } else delete UI.card.dataset.kind;
    $('shade').style.display = modal ? 'block' : 'none';
    UI.talk.style.visibility = modal === 'start' || modal === 'watched' || kind === 'end' || words?.g4 ? 'hidden' : '';       // the card has the words
    // the hint line sits above whatever lies along the bottom
    UI.talk.style.bottom = lowCard(kind) ? (stage.clientHeight - UI.card.offsetTop + 6) + 'px' : '';
  }
  function nudge() { nudgeUntil = fx + 0.4; UI.card.classList.remove('nudge'); void UI.card.offsetWidth; }
  // T2: every tap and press leaves one entry, and the screen is brought up to date at once
  // SN2: the sound of a tap. A job given is heard from given(); a tap that chooses, lets go or finds nothing is silent
  function answer(kind, id, plays = false) {
    answers.push({at: +fx.toFixed(3), kind, id});
    if (kind === 'refuse') sfx('refused', G.lems.find((b) => b.id === id));
    else if (kind === 'noneLeft') sfx('refused');
    else if (kind === 'inHand') sfx('button');
    else if (kind === 'button') sfx(plays ? 'play' : id === 'pause' ? 'pause' : id === 'fast' ? 'speed' : 'button');
    hud();
  }

  function cardButton(first) {
    const kind = cardKind(), id = first ? 'cardA' : 'cardB';
    const plays = first && ((kind === 'start' && loading.level === 'here') || kind === 'watching' || kind === 'watched');       // the button says "Play"
    if (kind === 'start' && loading.level !== 'here') { if (loading.level === 'failed') { loading.level = 'coming'; arrive(loads); } }
    else if (kind === 'start' || kind === 'stuck' || kind === 'hopeless') reset('play');       // A2: these have the one button
    else if (kind === 'watching') reset('play');
    else if (kind === 'watched') reset(first ? 'play' : 'auto');
    else if (kind === 'leave') {
      const {then, paused} = ask; ask = null; modal = null;
      if (first) then(); else G.paused = paused;
    }
    answer('button', id, plays);
  }
  // A3: with a job given and the level not over, leaving asks first. A7: "All games" on the pause bar asks whatever has happened
  function leaving(then, always) {
    if (modal === 'leave') { nudge(); return; }
    if (!always && (!G.played || G.over || G.auto)) { then(); return; }
    ask = {then, paused: G.paused}; modal = 'leave'; G.paused = true;
  }

  // A7, T6: up one folder to the games home page, in the top window. With ?qa=1 the page only notes where it would have gone
  function goHome() {
    const to = new URL('../', location.href).href;
    if (QA) { G.wentHome = to; return; }
    try { window.top.location.href = to; } catch { location.href = to; }
  }

  // ---------------------------------------------------------------- jobs and lemmings (TAPS.md J, L, G)

  const inPlay = (b) => !!b && b.alive && b.state !== 'dead' && b.state !== 'exit';
  const chosenOne = () => G.chosen && G.lems.find((b) => b.id === G.chosen.id);
  function unchoose() {
    if (!G.chosen) return;
    G.chosen = null; G.sel = -1; G.no = null;
    if (line === SAY.chosen || line === SAY.guard) say('');
  }
  function choose(b, line) { if (G.no && G.no.id !== b.id) G.no = null; G.sel = b.id; G.chosen = {id: b.id, at: G.clock}; say(line); }
  function expire() { if (G.chosen && (G.clock - G.chosen.at >= CHOSEN_S || !inPlay(chosenOne()))) unchoose(); }
  // a job has been given: the choice is over and the one that got it flashes
  function given(b, job) { sfx('job_' + job, b); if (line && line !== tip(level, job)) say(''); G.played = true; G.chosen = null; G.sel = b.id; G.flash = {id: b.id, at: fx}; G.no = null; }

  function hud() {
    if (!G.lems) return;
    UI.home.textContent = 'Home ' + G.home + ' of ' + level.total + (G.passed ? ' \u00b7 passed ' : ' \u00b7 need ') + level.need;
    UI.home.parentElement.classList.toggle('passed', !!G.passed);
    if (G.home > homeShown) mark(UI.home.parentElement, 'bump', 0.25);       // E2
    homeShown = G.home;
    UI.out.textContent = 'Out ' + G.lems.filter((b) => b.alive).length;
    const s = Math.floor(G.time);
    UI.time.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    for (const k of Object.keys(UI.jobs)) { UI.n[k].textContent = G.counts[k]; UI.jobs[k].classList.toggle('sel', G.job === k); UI.jobs[k].classList.toggle('none', G.counts[k] <= 0); }
    G.say = lineNow();
    if (UI.hint.textContent !== G.say) UI.hint.textContent = G.say;
    sync();
  }

  function pickJob(k) {
    if (!G.lems) return;
    if (G.auto) { nudge(); answer('ignored', k); return; }                      // A2
    if (modal || G.over) { nudge(); answer('button', k); return; }
    expire();
    const c = chosenOne();
    if (c) {       // L4, before J1 to J3: the button is for the chosen one, and whatever was in hand stays so
      if (G.counts[k] <= 0) { say(SAY.none); answer('noneLeft', k); }
      else if (give(c, k)) { given(c, k); answer('give', c.id); }
      else { say(G.refusal.text); if (c.state !== 'guard') G.no = {id: c.id, at: fx}; answer('refuse', c.id); }
      return;
    }
    if (G.counts[k] <= 0) { G.job = null; say(SAY.none); answer('noneLeft', k); return; }      // J4
    if (G.job === k) mark(UI.jobs[k], 'pulse', 0.4);                            // J2: it stays in hand
    G.job = k; jobWords(k); answer('inHand', k);      // J1, J3
  }

  // a tap on the level, at (px, py) on the screen
  function tapLevel(px, py) {
    if (!G.view || modal || G.over) return;
    if (G.auto) { showRipple(px, py); nudge(); answer('ignored'); return; }      // A2
    expire();
    const [x, y] = levelPoint(px, py), v = G.view, unit = v.dpr / v.z, reach = Math.max(20, 30 * unit);
    const marked = markAt(px, py);                                                       // G5: a tap on a guard's mark is a tap on that guard
    const near = marked ? [[0, marked]] : G.lems.filter((b) => b.alive && b.state !== 'dead').map((b) => [Math.hypot(b.x - x, (b.y - 14) - y), b])
      .filter(([d]) => d <= reach).sort((a, b) => a[0] - b[0]);
    if (!near.length) { showRipple(px, py); unchoose(); answer('empty'); return; }        // L6
    const [d0, first] = near[0], c = chosenOne();
    // G2
    if (c && c.state === 'guard' && near.some(([d, b]) => b === c && d <= d0 + GUARD_PX * unit)) {
      if (rules.release(G, c)) { G.chosen = null; G.sel = c.id; G.flash = {id: c.id, at: fx}; answer('release', c.id); return; }
    }
    // G1: a tap that lands on a guard goes to the guard, whatever is in hand. Only a glider for a guard without one is given
    const guard = near.find(([d, b]) => b.state === 'guard' && d <= d0 + GUARD_PX * unit)?.[1];
    if (guard) {
      if (G.job === 'glide' && !guard.glide && give(guard, 'glide')) { given(guard, 'glide'); if (G.counts.glide <= 0) G.job = null; answer('give', guard.id); return; }
      choose(guard, SAY.guard); answer('guardChosen', guard.id); return;
    }
    if (G.job) {
      for (const [d, b] of near) {                                               // L1: give() changes nothing when it says no
        if (d > d0 + CLOSE_PX * unit) break;
        const job = G.job;
        if (give(b, job)) { given(b, job); if (G.counts[job] <= 0) G.job = null; answer('give', b.id); return; }
      }
      give(first, G.job);                                                        // L2: for the reason the nearest one cannot
      G.no = {id: first.id, at: fx}; say(G.refusal.text); answer('refuse', first.id);
      return;
    }
    if (first.state === 'exit') { say(rules.REFUSAL.leaving); G.no = {id: first.id, at: fx}; answer('refuse', first.id); return; }      // L5
    if (c === first) { unchoose(); G.flash = {id: first.id, at: fx}; answer('letGo', first.id); return; }               // L4
    choose(first, SAY.chosen); answer('choose', first.id);                                                              // L3
  }

  // the guard whose mark, as last drawn, is under the screen point (px, py); the nearest if two marks overlap
  function markAt(px, py) {
    const pad = 3;
    let best = null, near = 1e9;
    for (const m of G.drawn.guardMarks) {
      const b = G.lems.find((l) => l.id === m.id && l.alive && l.state === 'guard'), d = Math.hypot(px - m.x - m.w / 2, py - m.y - m.h / 2);
      if (b && px >= m.x - pad && px <= m.x + m.w + pad && py >= m.y - pad && py <= m.y + m.h + pad && d < near) { best = b; near = d; }
    }
    return best;
  }

  function showRipple(px, py) {
    const s = stage.getBoundingClientRect();
    ripple = {x: px - s.left, y: py - s.top, at: fx};
    drawRipple();
  }
  function drawRipple() {
    const u = ripple ? (fx - ripple.at) / 0.5 : 1, el = UI.ripple;
    if (u >= 1) { ripple = null; if (el.style.display !== 'none') el.style.display = 'none'; return; }
    el.style.display = 'block'; el.style.opacity = (1 - u).toFixed(2);
    el.style.transform = 'translate(' + ripple.x.toFixed(1) + 'px,' + ripple.y.toFixed(1) + 'px) scale(' + (0.5 + 0.8 * u).toFixed(2) + ')';
  }

  function step(dt) {
    if (G.paused || G.over) return;
    // The demo keeps its own pace, whatever the speed button says (A5). At 2x and 4x the game is stepped more often, never in bigger
    // steps (P2). Nothing else changes the pace (J6).
    const rate = G.auto ? AUTO_SPEED * (G.tap ? TAP_SLOW : 1) : G.speed;
    const n = G.auto ? 1 : Math.max(1, Math.ceil(rate)), game = dt * rate / n, before = G.time;
    for (let i = 0; i < n && !G.over; i++) { stepping = true; rules.step(G, game); stepping = false; moveEffects(game); hearStep(); }
    askTray();
    if (Math.floor(G.time * 2) !== Math.floor(before * 2)) hud();
  }

  // ---------------------------------------------------------------- one frame

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000); frame.last = now;
    if (QA) { aim(0); paint(); }               // T3: the page's own clock is stopped
    else tick(dt);
  }
  function tick(dt) { advance(dt); aim(dt); paint(); }
  // move the game and the page's timers on by dt seconds
  function advance(dt) {
    if (!G.lems) return;
    fx += dt;
    if (G.intro) { introStep(dt); return; }              // Z1: until the picture is out, the game's clock stands still
    if (!G.paused) G.clock += dt;
    autoplay(); step(dt); part(dt); expire(); ageGuards(); moveBursts(dt); waiting(dt); ageLine(); shutDoor(dt); hearState();
  }
  // E2: the last of a leaving, after the rules have counted it home, on the game's pace
  function part(dt) {
    if (G.paused || !G.parting.length) return;
    for (const p of G.parting) p.t += dt * (G.auto ? AUTO_SPEED : G.speed);
    G.parting = G.parting.filter((p) => p.t < EXIT_TIME + TAIL + p.b.wave - 1e-6);
  }
  // E1: the level ends the moment the last one is home; the door still swings shut after it
  function shutDoor(dt) {
    if (!G.over || !(G.door > 0) || G.parting.length) return;
    G.doorHold -= dt;
    if (G.doorHold <= 0) G.door = Math.max(0, G.door - dt / 0.4);
  }
  // G5: when each guard became one
  function ageGuards() { for (const b of G.lems) if (b.state !== 'guard') b.guardAt = undefined; else b.guardAt ??= G.clock; }
  // X1. What the chips are made of: stone where the nearest hard cell is earth, ice where it is not, snow at the edge of the level
  function chipColours(x, y, why) {
    if (why === 'edge') return ['#ffffff', 'rgba(70,100,150,.95)'];
    let best = 1e9, stone = false;
    for (let j = Math.max(0, Math.floor(y) - 24); j <= Math.min(LH - 1, Math.floor(y) + 12); j++)
      for (let i = Math.max(0, Math.floor(x) - 14); i <= Math.min(LW - 1, Math.floor(x) + 14); i++) {
        const c = j * LW + i, d = (i - x) * (i - x) + (j - y) * (j - y);
        if (G.grid.hard[c] && G.grid.solid[c] && d < best) { best = d; stone = G.grid.earth[c] === 1; }
      }
    return stone ? ['#cdb9a0', 'rgba(64,44,28,.95)'] : ['#bfe6ff', 'rgba(20,80,140,.95)'];
  }
  function burst(x, y, why) {
    const bits = [];
    for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.02 + 0.96 * (i + Math.random() * 0.8) / 14), v = 50 + Math.random() * 60; bits.push({vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.8 + Math.random() * 1.8, rot: Math.random() * 6.3}); }
    G.bursts.push({x, y, t: 0, col: chipColours(x, y, why), bits});
  }
  function moveBursts(dt) {
    if (G.paused || !G.bursts.length) return;
    for (const c of G.bursts) c.t += dt;
    G.bursts = G.bursts.filter((c) => c.t < CHIP_S - 1e-6);
  }
  // P3: once a visit, someone sitting and watching them walk is told about the speed button
  function waiting(dt) {
    if (waited || G.paused || G.over || G.auto || modal) return;
    G.idle += dt;
    if (G.idle < IDLE_S - 1e-6 || G.speed !== 1 || G.stuck || G.hopeless || G.guardsOnly || !G.lems.some((b) => b.alive)) return;
    waited = true; say(WAITING); mark(UI.fast, 'nag', 6);
  }
  // where the camera is now
  function aim(dt) {
    if (!G.lems) return;
    follow(dt);
    const dpr = Math.min(2, window.devicePixelRatio || 1), cw = stage.clientWidth, ch = stage.clientHeight, w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    // the camera eases toward where it should look.  At zoom 1 the whole level fills the stage
    const fit = Math.max(w / LW, h / LH);
    if (G.intro || G.introHold) { G.cam = introCam(G.intro === 'out' ? ease(G.introT / outFor()) : 0, fit, dpr); G.camTo = {...G.cam}; }
    const c = G.cam, to = G.camTo, k = Math.min(1, dt * 3.2);
    c.x += (to.x - c.x) * k; c.y += (to.y - c.y) * k; c.z += (to.z - c.z) * k;
    const z = fit * c.z, vw = w / z, vh = h / z, [cx, cy] = inside(c.x, c.y, z, dpr);
    G.view = {z, x0: cx - vw / 2, y0: cy - vh / 2, dpr, fit};
  }
  function paint() {
    if (!G.view) return;
    unmark(); sync();
    draw(G.view.z);
    drawEndRow();
    drawRipple();
    clearHints();
  }

  // ---------------------------------------------------------------- keeping the action out from under the menus

  // The middle of the view, moved as little as it can be from (x, y) so that the lemmings in `list` (most wanted first) are in the play area,
  // above the hint lines. One that cannot be fitted in beside those before it is passed over.
  function frameOn(list, x, y, z, dpr) {
    const m = menus(), s = z / dpr;                                              // s: CSS pixels to the level unit
    const foot = m.talk - m.top >= 100 * s ? m.talk : m.tray;                    // a screen on its side has no room to spare above the hints
    // Where some cannot be fitted in, the view leans their way as far as the others allow, so that they stay on the screen if they can.
    const fit = (now, ats, before, after, p, q, size) => {
      let lo = -1e9, hi = 1e9, lean = 0;
      for (const [at, more] of ats) {
        const a = at + after + more - (q - size / 2) / s, b = at - before + (size / 2 - p) / s;
        if (a <= b && Math.max(lo, a) <= Math.min(hi, b)) { lo = Math.max(lo, a); hi = Math.min(hi, b); }
        else if (!lean) lean = a > hi ? 1 : -1;
      }
      const slack = Math.max(0, Math.min(24, (hi - lo) / 4)), want = lean > 0 ? hi : lean < 0 ? lo : now;
      return Math.min(hi - slack, Math.max(lo + slack, want));
    };
    const [x0, y0] = inside(x, y, z, dpr);
    // a lemming stands from about 50 units above its feet; the extra below is room for it to move while the view catches up
    return inside(fit(x0, list.map((b) => [b.x, 0]), 30, 30, 0, m.w, m.w), fit(y0, list.map((b) => [b.y, b.state === 'fall' && !b.gliding ? 70 : 0]), 54, 28, m.top, foot, m.h), z, dpr);
  }

  // those out and not yet home, most wanted first: the one just given a job, then the furthest along (lowest down, then nearest the door), then guards
  function action() {
    const given = G.given && fx - G.given.at < 4 ? G.given.id : -1;
    const wanted = (b) => G.chosen?.id === b.id || ((G.stuck || G.hopeless || G.guardsOnly) && b.state === 'guard');       // one the player may need to tap now
    const rank = (b) => wanted(b) ? 4e4 : b.id === given ? 3e4 : (b.state === 'guard' ? 0 : 2e4) + b.y - Math.abs(b.x - level.door.x) / 1000;
    return G.lems.filter((b) => b.alive && b.state !== 'dead').sort((a, b) => rank(b) - rank(a));
  }

  // glide the view the camera is heading for toward a new middle: eased, and never faster than `max` CSS pixels a second
  function glideTo(x, y, dt, max, s) {
    const to = G.camTo, most = max * dt / s, ease = Math.min(1, dt * 2.5), by = (d) => Math.max(-most, Math.min(most, d * ease));
    to.x += by(x - to.x); to.y += by(y - to.y);
  }

  function underBar() {
    const v = G.view, c = canvas.getBoundingClientRect(), s = v.z / v.dpr, rects = [UI.pauseBar.getBoundingClientRect()];
    return G.lems.some((b) => {
      const x = c.left + (b.x - v.x0) * s, y = c.top + (b.y - 14 - v.y0) * s;
      return b.alive && rects.some((r) => x > r.left - 4 && x < r.right + 4 && y > r.top - 12 && y < r.bottom + 12);
    });
  }

  // While you are playing and have not dragged or pinched lately, the view keeps the lemmings out from under the menus.
  function follow(dt) {
    if (G.intro || G.introHold) return;
    // while paused the view holds still to be aimed at, unless the pause bar is on top of one of them
    if ((G.auto && !G.paused) || (G.paused && (modal || G.looked || !underBar())) || G.over || !G.view || fx < G.camHold || fingers() > 0) return;
    if (!G.paused) G.looked = false;
    const list = action();
    if (!list.length) return;
    const {dpr, fit} = G.view, z = fit * G.camTo.z, [x0, y0] = inside(G.camTo.x, G.camTo.y, z, dpr);
    G.camTo.x = x0; G.camTo.y = y0;
    const [x, y] = frameOn(list, x0, y0, z, dpr);
    if (G.paused) { G.camTo.x = x; G.camTo.y = y; }       // P4: nothing is moving to be aimed at, and it has a second to get them out
    else glideTo(x, y, dt, (G.job ? 110 : 190) * Math.max(1, G.speed), z / dpr);
  }

  // The hint line fades nearly away when a lemming is under it.
  function clearHints() {
    const v = G.view, c = canvas.getBoundingClientRect(), s = v.z / v.dpr, el = UI.hint, r = el.getBoundingClientRect();
    el.classList.toggle('under', G.lems.some((b) => {
      const x = c.left + (b.x - v.x0) * s, y = c.top + (b.y - v.y0) * s;
      return b.alive && x + 12 * s > r.left && x - 12 * s < r.right && y > r.top && y - 40 * s < r.bottom;
    }));
  }

  function draw(z) {
    ctx.setTransform(z, 0, 0, z, -G.view.x0 * z, -G.view.y0 * z); ctx.imageSmoothingQuality = 'high';
    paintHoles();
    // past the top or foot of the level, behind the menus, its edge row is carried on
    const y1 = G.view.y0 + canvas.height / z, iw = IMG.start.naturalWidth, ih = IMG.start.naturalHeight;
    if (G.view.y0 < 0) ctx.drawImage(IMG.start, 0, 0, iw, 1, 0, G.view.y0 - 1, LW, 2 - G.view.y0);
    if (y1 > LH) {
      ctx.drawImage(IMG.start, 0, ih - 1, iw, 1, 0, LH - 1, LW, y1 - LH + 2);
      // where a card has lifted the foot clear of the tray, that one row would show as stripes: it sinks into the tray's own dark
      const shade = ctx.createLinearGradient(0, LH, 0, LH + FOOT_FADE);
      shade.addColorStop(0, 'rgba(16,13,10,0)'); shade.addColorStop(1, 'rgb(16,13,10)');
      ctx.save(); ctx.fillStyle = shade; ctx.fillRect(0, LH, LW, y1 - LH + 2); ctx.restore();
    }
    const drawn = G.drawn = {guardMarks: [], arrow: null, burrow: null, rising: [], leaving: [], leaveStage: {}, closeUp: null, coats: [], fallback: [], endRow: [], chips: G.bursts.length, line: null};
    ctx.drawImage(IMG.start, 0, 0, LW, LH); drawn.burrow = drawBurrow(); ctx.drawImage(holes, 0, 0, LW, LH);
    drawDoor();
    ctx.drawImage(layer, 0, 0, LW, LH);       // the steps lie over the door's picture: an open door never hides a step laid in front of it
    drawGlow();
    // E1: one going in through the door is behind the others; one saying goodbye on the threshold is in front of them
    const depth = (b) => (b.state !== 'exit' ? b.lane : b.t < IN_AT + b.wave ? 2 + b.t : -b.t);
    for (const p of G.parting) drawLeaving(p.b, p.t);
    for (const b of G.lems.filter((b) => b.alive).sort((a, b) => depth(a) - depth(b))) drawLemming(b);
    drawEffects();
    drawBursts();
    for (const b of G.lems.filter((b) => b.alive && b.state === 'guard').sort((a, b) => (G.chosen?.id === a.id) - (G.chosen?.id === b.id))) drawMark(b);
    drawn.line = G.say && UI.talk.style.visibility !== 'hidden' ? G.say : null;
    if (G.intro && !G.introShort) drawCloseUp();
  }

  // a box in level units as screen pixels (T7)
  function onScreen(x, y, w, h) { const [sx, sy] = toScreen(x, y), r = canvas.getBoundingClientRect(), k = G.view.z / G.view.dpr; return {x: sx + r.left, y: sy + r.top, w: w * k, h: h * k}; }

  // B1: the hole the band climbs out of, under the lemmings; mirrored for a band that sets off to the left
  function drawBurrow() {
    const at = level.burrow, B = burrow;
    if (!at || !B) return null;
    const {w, h, ax, ay} = B.meta;
    ctx.save(); ctx.translate(at.x, at.y); if (at.flip) ctx.scale(-1, 1); ctx.drawImage(B.pic, -ax, -ay, w, h); ctx.restore();
    return onScreen(at.x - (at.flip ? w - ax : ax), at.y - ay, w, h);
  }

  // G5: the walking arrow at a chosen guard's feet, and the mark above its head
  function drawMark(b) {
    const {z, dpr, fit} = G.view, yy = b.y - b.lane * 1.5, chosen = G.chosen?.id === b.id;
    if (chosen) {
      const d = b.sent ?? b.dir, x0 = b.x + d * 14.5, x1 = b.x + d * 27, y = yy - 1;
      const shape = () => { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x1 - d * 5.5, y - 5); ctx.lineTo(x1, y); ctx.lineTo(x1 - d * 5.5, y + 5); ctx.stroke(); };
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(20,16,12,.85)'; ctx.lineWidth = 5.4; shape();
      ctx.strokeStyle = '#F4C152'; ctx.lineWidth = 2.8; shape();
      G.drawn.arrow = b.id;
    }
    // G5: stuck, hopeless or down to the guards, it calls for a tap only if this guard's walk loses nobody
    const bright = chosen || ((G.guardsOnly || G.stuck || G.hopeless) && safeGuard(b)) || G.clock - (b.guardAt ?? G.clock) < BRIGHT_S - 1e-6;
    // on screen a steady size, a little bigger when zoomed in
    const grow = Math.min(1.35, Math.max(1, Math.sqrt(z / dpr / Math.max(fit / dpr, 0.01)))), h = MARK_H * grow;
    // the badge is as wide as its words need in whatever font the phone uses, with room left inside its round end
    const font = '700 ' + (12.5 * grow).toFixed(1) + 'px Inter,system-ui,sans-serif';
    ctx.font = font;
    const w = Math.max(MARK_W * grow, (MARK_TEXT + MARK_END) * grow + ctx.measureText('\u00d72').width);
    const [sx, sy] = toScreen(b.x, yy - HEAD), x = sx - w / 2, y = sy - h;
    const beat = bright && !still.matches ? 0.5 - 0.5 * Math.cos(fx * Math.PI * 2 / 1.4) : 0;        // a slow pulse
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = bright ? 1 : 0.34;
    const pill = (m) => { ctx.beginPath(); const r = (h + 2 * m) / 2; ctx.moveTo(x - m + r, y - m); ctx.arc(x + w + m - r, y - m + r, r, -Math.PI / 2, Math.PI / 2); ctx.arc(x - m + r, y - m + r, r, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); };
    if (bright) { pill(1.5 + 3 * beat); ctx.strokeStyle = 'rgba(244,193,82,' + (0.9 - 0.6 * beat).toFixed(2) + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    pill(0); ctx.fillStyle = 'rgba(20,16,12,.84)'; ctx.fill(); ctx.strokeStyle = bright ? '#F4C152' : 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); ctx.translate(x + 2.5 * grow, y + 1.5 * grow); ctx.scale(0.79 * grow, 0.79 * grow);
    ctx.fillStyle = '#fff'; ctx.fill(handPath); ctx.strokeStyle = '#F4C152'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(ringPath); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.font = font; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('\u00d72', x + MARK_TEXT * grow, y + h / 2 + 0.5);
    ctx.restore();
    const r = canvas.getBoundingClientRect();
    G.drawn.guardMarks.push({id: b.id, bright, x: x + r.left, y: y + r.top, w, h});
  }

  function drawBursts() {
    for (const c of G.bursts) {
      const u = c.t / CHIP_S;
      ctx.save(); ctx.globalAlpha = 1 - smooth(0.6, 1, u); ctx.fillStyle = c.col[0]; ctx.strokeStyle = c.col[1]; ctx.lineWidth = 0.9;
      for (const p of c.bits) {
        const x = c.x + p.vx * c.t, y = c.y + p.vy * c.t + 150 * c.t * c.t;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) { const a = p.rot + c.t * 7 + k * 2.1, r = p.r * (k ? 1 : 1.5); ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawDoor() {
    if (!IMG.door) return;                          // still on its way
    if (!level.doorPicture) { drawPlainDoor(); return; }
    if (!(G.door > 0.01)) return;
    const D = level.doorPicture, a = Math.min(1, G.door * 2), o = Math.max(0, G.door * 2 - 1);
    ctx.globalAlpha = a; ctx.drawImage(IMG.door, 0, 0, D.tw, D.th, D.x, D.y, D.w, D.h);
    if (o > 0) { ctx.globalAlpha = o; ctx.drawImage(IMG.door, D.tw, 0, D.tw, D.th, D.x, D.y, D.w, D.h); }
    ctx.globalAlpha = 1;
  }

  // an arched outline standing on the sill: half-width hw, straight sides up to `spring`
  function arch(cx, sill, spring, hw) {
    ctx.beginPath(); ctx.moveTo(cx - hw, sill); ctx.lineTo(cx - hw, spring); ctx.arc(cx, spring, hw, Math.PI, 0); ctx.lineTo(cx + hw, sill); ctx.closePath();
  }

  // A level with no painted door gets a small red one in the wall: shapes, with the wood and the warm light cut from the door tiles.
  // Closed at G.door 0, ajar at a half, open at 1, hinged on the left.
  function drawPlainDoor() {
    const D = doorway, cx = D.cx, sill = D.sill, spring = D.arch, hw = D.r;
    const a = Math.min(1, G.door * 2), o = Math.max(0, G.door * 2 - 1);
    ctx.save();
    ctx.fillStyle = 'rgba(20,14,12,.28)'; arch(cx + 1.2, sill + 1, spring + 0.6, hw + 3.4); ctx.fill();          // shadow on the wall
    ctx.fillStyle = '#4a3426'; arch(cx, sill + 0.5, spring, hw + 2.8); ctx.fill();                              // the frame
    ctx.strokeStyle = 'rgba(214,178,132,.75)'; ctx.lineWidth = 0.7; arch(cx, sill + 0.5, spring, hw + 2.4); ctx.stroke();
    ctx.fillStyle = '#23150e'; arch(cx, sill, spring, hw); ctx.fill();                                          // the dark inside
    if (a > 0) {
      ctx.save(); arch(cx, sill, spring, hw); ctx.clip(); ctx.globalAlpha = a;
      ctx.drawImage(IMG.door, 314, 66, 16, 26, cx - hw, spring - hw, hw * 2, sill - spring + hw); ctx.restore();
    }
    const w = hw * 2 * (1 - 0.45 * a - 0.33 * o), x0 = cx - hw;                                                  // what we see of the leaf as it swings
    ctx.save(); arch(cx, sill, spring, hw); ctx.clip();
    ctx.translate(x0, 0); ctx.scale(w / (hw * 2), 1); ctx.translate(-x0, 0);
    arch(cx, sill, spring, hw); ctx.clip();
    ctx.fillStyle = '#b8372c'; ctx.fillRect(cx - hw, spring - hw, hw * 2, sill - spring + hw);
    ctx.drawImage(IMG.door, 84, 74, 28, 22, cx - hw, spring - hw, hw * 2, sill - spring + hw);
    ctx.strokeStyle = 'rgba(70,14,10,.55)'; ctx.lineWidth = 0.6; ctx.beginPath();
    for (const k of [-0.34, 0.34]) { ctx.moveTo(cx + k * hw, sill); ctx.lineTo(cx + k * hw, spring - hw); }        // planks
    ctx.stroke();
    ctx.fillStyle = 'rgba(30,8,6,' + (0.3 * o).toFixed(3) + ')'; ctx.fillRect(cx - hw, spring - hw, hw * 2, sill - spring + hw);
    ctx.fillStyle = '#f0c45a'; ctx.beginPath(); ctx.arc(cx + hw * 0.56, sill - (sill - spring) * 0.55, 1.4, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#8d8176'; ctx.fillRect(cx - hw - 3.5, sill, hw * 2 + 7, 2.2);                              // the step
    ctx.restore();
  }

  // only what shows through the doorway
  function clipToDoorway() {
    const D = doorway;
    ctx.beginPath(); ctx.moveTo(D.x0, D.sill);
    for (let k = 0; k <= 10; k++) { const x = D.x0 + (D.x1 - D.x0) * k / 10; ctx.lineTo(x, D.arch - Math.sqrt(Math.max(0, D.r * D.r - (x - D.cx) * (x - D.cx)))); }
    ctx.lineTo(D.x1, D.sill); ctx.closePath(); ctx.clip();
  }

  function coatOf(b) { const row = COATS[Math.max(0, LEVELS.indexOf(wanted)) % COATS.length]; return row[b.id % row.length]; }

  const sheetOf = (coat) => (coat === 1 ? IMG.lem : sheets[coat]);
  // a lemming's coat as it can be drawn now: its own, or the first until that one's sheet is here
  const wornBy = (b) => { const own = coatOf(b); return own === 1 || sheets[own] ? own : 1; };
  // the cell to take from a coat's sheet: a four-row sheet has none of the three new ones
  function cellOf(coat, f) {
    if (f <= 30 || sheetOf(coat).naturalHeight >= NEW_ROWS) return f;
    if (!G.drawn.fallback.some((x) => x.coat === coat && x.cell === f)) G.drawn.fallback.push({coat, cell: f});
    return FALLBACK[f];
  }
  // one cell of a coat's sheet, its feet at (x, y). dark: 0 to 1, how far into shadow
  let shade = null;
  function sprite(cell, coat, x, y, {face = 1, sc = 1, sy = 1, rot = 0, dark = 0} = {}) {
    const f = cellOf(coat, cell);
    let im = sheetOf(coat), sx = (f % SPR.cols) * SPR.fw, top = Math.floor(f / SPR.cols) * SPR.fh;
    if (dark > 0.02) {
      shade ??= Object.assign(document.createElement('canvas'), {width: SPR.fw, height: SPR.fh});
      const s = shade.getContext('2d');
      s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, SPR.fw, SPR.fh); s.drawImage(im, sx, top, SPR.fw, SPR.fh, 0, 0, SPR.fw, SPR.fh);
      s.globalCompositeOperation = 'source-atop'; s.fillStyle = 'rgba(38,16,6,' + dark.toFixed(3) + ')'; s.fillRect(0, 0, SPR.fw, SPR.fh);
      im = shade; sx = 0; top = 0;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(face * sc, sc * sy);
    ctx.drawImage(im, sx + 0.5, top + 0.5, SPR.fw - 1, SPR.fh - 1, -SPR.w / 2, -SPR.h * SPR.feet, SPR.w, SPR.h); ctx.restore();
  }
  function shadow(x, y, sc, fade) { ctx.fillStyle = 'rgba(38,56,92,' + (0.22 * fade).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(x + 1.5, y + 0.6, 9.5 * sc, 2.4 * sc, 0, 0, 7); ctx.fill(); }

  // Z2: the level behind the close-up, softened as a camera close to a small thing would see it, `a` of the way. Scaled down and up again:
  // canvas filters are not to be had on every phone
  const softs = [1, 2, 3].map(() => document.createElement('canvas'));
  function softenView(a) {
    if (a <= 0.01) return;
    const w = canvas.width, h = canvas.height;
    softs.forEach((c, i) => { const cw = Math.ceil(w / (2 << i)), ch = Math.ceil(h / (2 << i)); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; } });
    const into = (to, from) => { const g = to.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, to.width, to.height); };
    const [half, quarter, eighth] = softs;
    into(half, canvas); into(quarter, half); into(eighth, quarter); into(quarter, eighth); into(half, quarter);       // halves down and back up: even, not blocky
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(half, 0, 0, w, h); ctx.restore();
  }
  // Z2: one critter, drawn by the page in the first lemming's coat (it is not one of the band): close up by the burrow, a blink, a wave;
  // then shrinking to its real size as the picture pulls back, and a hop into the hole. On First Snow it walks off to the left.
  // Placed and sized in CSS pixels on the screen.
  function drawCloseUp() {
    const own = coatOf({id: 0}), coat = own === 1 || sheets[own] ? own : 1, t = G.introT, close = G.intro === 'close';
    const {dpr, z, x0, y0} = G.view, W = canvas.width / dpr, H = canvas.height / dpr, unit = z / dpr, k = littleCoat(own) ? LITTLE : 1;
    const at = (x, y) => [(x - x0) * unit, (y - y0) * unit];
    const u = close ? 0 : t / OUT_S, big = Math.min(CLOSE_CSS, W * 0.923), A = [W * (level.burrow ? 0.43 : 0.5), H * 0.69];
    const home = level.burrow ? {x: level.burrow.x - 21, y: level.burrow.y} : {x: 36, y: level.spawn.y};
    let [x, y] = A, w = big, cell, face = 1, sink = null, rot = 0;
    softenView(close ? smooth(0, 0.18, t) : 1 - smooth(0, 0.55, u));
    if (close) {
      const beat = Math.floor((t - WAVE_AT) / WAVE_STEP) % 2;
      cell = t >= BLINK[0] && t < BLINK[1] ? FRAME.blink : t < WAVE_AT ? FRAME.front : beat ? FRAME.wave1 : FRAME.wave;
      w *= 0.9 + 0.1 * smooth(0, 0.16, t) + Math.sin(Math.min(1, t / 0.36) * Math.PI) * 0.035;       // it pops up into view
      if (t >= WAVE_AT) rot = Math.sin((t - WAVE_AT) * Math.PI / WAVE_STEP) * 0.045;
    } else {
      const m = ease(Math.min(1, u / HOP_AT)), [hx, hy] = at(home.x, home.y), real = SPR.w * k * unit;
      w = Math.exp(Math.log(big) + (Math.log(real) - Math.log(big)) * m);
      x = A[0] + (hx - A[0]) * m; y = A[1] + (hy - A[1]) * m;
      cell = u < 0.2 ? FRAME.wave : FRAME.front;
      const q = (u - HOP_AT) / (1 - HOP_AT);
      if (q > 0 && level.burrow) {
        const [bx] = at(level.burrow.x, 0);
        x = hx + (bx - hx) * Math.min(1, q * 1.5);
        y = hy - Math.sin(Math.PI * Math.min(1, q * 1.25)) * 17 * unit + smooth(0.55, 1, q) * PEEK_DOWN * unit;
        cell = FRAME.joy;
        if (q > 0.55 && burrow) sink = at(0, level.burrow.y - burrow.meta.ay + burrow.meta.rimY)[1];
      } else if (q > 0) {
        x = hx + (at(-34, 0)[0] - hx) * q; cell = Math.floor(t * 9) % 8; face = -1;
      }
    }
    const hero = cell in HERO.cells && w * dpr > SPR.fw * 1.15 ? heroes[coat] : null;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high';
    if (sink !== null) { ctx.beginPath(); ctx.rect(0, sink - H, W, H); ctx.clip(); }
    else { ctx.fillStyle = 'rgba(30,42,70,.2)'; ctx.beginPath(); ctx.ellipse(x, y, w * 0.2, w * 0.045, 0, 0, 7); ctx.fill(); }
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(face, 1);
    const h = w * SPR.fh / SPR.fw, top = -h * 275 / SPR.fh;
    if (hero) ctx.drawImage(hero, HERO.cells[cell] * HERO.w, 0, HERO.w, HERO.cut, -w / 2, top, w, h * HERO.cut / HERO.h);
    else { const f = cellOf(coat, cell); ctx.drawImage(sheetOf(coat), (f % SPR.cols) * SPR.fw + 0.5, Math.floor(f / SPR.cols) * SPR.fh + 0.5, SPR.fw - 1, SPR.fh - 1, -w / 2, top, w, h); }
    ctx.restore();
    G.drawn.closeUp = {x, y, w, cell, coat, hero: !!hero, little: k < 1};
  }

  // H1: those who got home, in a row above the end card's words, waving out of step; drawn on the card's own canvas
  function drawEndRow() {
    const el = $('endRow'), show = G.card?.kind === 'end' && G.home >= level.need;
    el.hidden = !show; el.parentElement.classList.toggle('row', show);
    if (!show) return;
    const got = G.lems.filter((b) => !b.alive && b.state === 'exit'), dpr = Math.min(3, window.devicePixelRatio || 1);
    const room = el.parentElement.clientWidth - 16, slot = Math.min(32, (room - 6) / Math.max(1, got.length)), s = slot / 118, w = Math.round(slot * got.length + 6), h = Math.round(232 * s + 4);
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); el.style.width = w + 'px'; el.style.height = h + 'px'; }
    const c = el.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.imageSmoothingQuality = 'high';
    got.forEach((b, i) => {
      const coat = wornBy(b), k = littleCoat(coatOf(b)) ? LITTLE : 1, turn = still.matches ? -1 : Math.floor((fx + i * 0.137) / 0.21) % 4;
      const f = cellOf(coat, turn < 0 ? FRAME.front : turn % 2 ? FRAME.wave1 : FRAME.wave);
      const x = 3 + slot * (i + 0.5), y = h - 3 - (still.matches ? 0 : Math.max(0, Math.sin(fx * 5 + i * 1.7)) * 2);
      c.drawImage(sheetOf(coat), (f % SPR.cols) * SPR.fw + 0.5, Math.floor(f / SPR.cols) * SPR.fh + 0.5, SPR.fw - 1, SPR.fh - 1, x - 128 * s * k, y - 275 * s * k, SPR.fw * s * k, SPR.fh * s * k);
    });
    G.drawn.endRow = got.map((b) => b.id);
  }

  // E1, E2: a lemming reaching the door. The rules hold it in state 'exit' for EXIT_TIME (and b.wave more for the one who makes up the
  // number) before they count it home; the page draws its leaving on the game's clock, and TAIL of it after the count:
  // up to the threshold; a jump for joy, facing us; a wave in two pictures; turn; and away into the doorway, smaller and darker.
  function leavingOf(b, u) {
    const more = b.wave, end = EXIT_TIME + TAIL + more;
    const up = smooth(0, UP_S + 0.04, u), tx = b.x + (doorway.cx - b.x) * up, ty = b.y - 2.5 * up;
    const p = {f: 0, x: tx, y: ty, sc: (0.96 + 0.06 * b.lane) * (1 - 0.1 * up) * (littleCoat(coatOf(b)) ? LITTLE : 1), sy: 1, rot: 0, face: 1, lift: 0, dark: 0, fade: 1, inside: false,
      stage: u < JUMP_END ? 'jump' : u < TURN_AT + more ? 'wave' : 'in', gx: tx, gy: ty, strokes: 0};
    const hop = (from, to, high) => {
      const q = (u - from) / (to - from);
      if (q < 0 || q > 1) return false;
      p.lift = Math.sin(Math.PI * q) * (cellOf(wornBy(b), FRAME.joy) === FRAME.joy ? high - TUCK : high);       // high: ground to feet, as seen
      p.f = FRAME.joy;
      p.sy = q < 0.1 ? 0.88 + 1.5 * q : q > 0.9 ? 1 - 1.2 * (q - 0.9) : 1.03;       // a little crouch before and after
      return true;
    };
    if (u < UP_S) { p.f = Math.floor(b.ph * 8 + u * 12) % 8; p.face = b.dir; }
    else if (u < TURN_AT + more) {
      const jumping = hop(UP_S, JUMP_END, JUMP_HIGH) || (more > 0 && hop(JUMP_END + 0.45, JUMP_END + 0.8, 11));
      if (!jumping) { const w = u - JUMP_END; p.f = Math.floor(w / 0.13) % 2 ? FRAME.wave1 : FRAME.wave; p.rot = Math.sin(w * Math.PI / 0.26) * 0.07; }
      if (u < JUMP_END) p.strokes = 1 - smooth(UP_S + 0.22, JUMP_END, u);        // the three strokes, as it takes off
    } else if (u < IN_AT + more) p.f = FRAME.exitA;
    else {
      const q = Math.min(1, (u - IN_AT - more) / (end - IN_AT - more)), e = smooth(0, 0.92, q);
      p.f = Math.floor((u - IN_AT) / 0.09) % 2 ? FRAME.exitB : FRAME.exitC;
      p.x = tx + (way.x - tx) * e; p.y = ty + (way.y - ty) * e; p.sc *= 1 + (way.s - 1) * e;
      p.lift = Math.abs(Math.sin(q * Math.PI * 3)) * 1.2 * (1 - e);
      p.dark = 0.62 * smooth(0.15, 0.95, q); p.fade = 1 - smooth(0.68, 1, q); p.inside = p.y <= doorway.sill + 0.8;
    }
    return p;
  }
  // E2: three short pale strokes on the ground under one that has just left it
  function drawStrokes(x, y, a) {
    ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = a;
    for (const [dx, lean] of [[-12, -1], [0, 0], [12, 1]]) {
      const x0 = x + dx, y0 = y + (dx ? -1 : 1.5), x1 = x0 + lean * 5.5, y1 = y0 + (dx ? 3 : 5.5);
      for (const [col, wide] of [['rgba(60,30,8,.5)', 3.8], ['#fff4cf', 2.2]]) { ctx.strokeStyle = col; ctx.lineWidth = wide; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    }
    ctx.restore();
  }
  function drawLeaving(b, t = b.t) {
    const p = leavingOf(b, t), coat = wornBy(b);
    G.drawn.leaving.push(b.id); G.drawn.leaveStage[b.id] = p.stage; G.drawn.coats.push({id: b.id, coat, little: littleCoat(coatOf(b))});
    const no = G.no && G.no.id === b.id ? fx - G.no.at : 1;              // L5: tapped on its way out, it still shakes its head
    if (no < 0.45 && !still.matches) p.x += Math.sin(no * 42) * 2.6 * (1 - no / 0.45);
    if (!p.inside) shadow(p.x, p.y, p.sc * (1 - p.lift / 34), p.fade);
    if (p.strokes > 0 && p.lift > 0.5) drawStrokes(p.gx, p.gy, p.strokes);
    ctx.save(); ctx.globalAlpha = p.fade;
    if (p.inside) clipToDoorway();
    sprite(p.f, coat, p.x, p.y - p.lift, p);
    ctx.restore();
  }
  // E1: a soft warm light from the doorway, swelling as each one passes in and dying away behind it.
  // E2: while the door is open the light also lies on the ground in front, about 70 wide, and brightens as each one goes in
  function drawGlow() {
    let g = 0;
    const see = (b, t) => { const from = TURN_AT - 0.1 + b.wave, q = (t - from) / (EXIT_TIME + TAIL + b.wave - from); if (q > 0 && q < 1) g = Math.max(g, Math.sin(Math.PI * q)); };
    for (const b of G.lems) if (b.alive && b.state === 'exit') see(b, b.t);
    for (const p of G.parting) see(p.b, p.t);
    const D = doorway, open = Math.min(1, G.door * 1.5);
    if (open > 0.02) {
      ctx.save(); ctx.translate(D.cx, D.sill + 2); ctx.scale(1, 0.27);
      const R = 37 + 5 * g, pool = ctx.createRadialGradient(0, 0, 3, 0, 0, R), a = open * (0.62 + 0.38 * g);
      pool.addColorStop(0, 'rgba(255,224,140,' + a.toFixed(3) + ')'); pool.addColorStop(0.6, 'rgba(255,196,90,' + (0.6 * a).toFixed(3) + ')'); pool.addColorStop(1, 'rgba(255,180,70,0)');
      ctx.fillStyle = pool; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.restore();
    }
    if (g <= 0.01) return;
    const x = D.cx, y = (D.sill + D.arch) / 2, R = D.r * (3.2 + 0.6 * g), glow = ctx.createRadialGradient(x, y, 2, x, y, R);
    glow.addColorStop(0, 'rgba(255,196,96,' + (0.75 * g).toFixed(3) + ')'); glow.addColorStop(0.45, 'rgba(255,176,72,' + (0.36 * g).toFixed(3) + ')'); glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.save(); ctx.fillStyle = glow; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
    clipToDoorway(); ctx.fillStyle = 'rgba(255,214,140,' + (0.62 * g).toFixed(3) + ')'; ctx.fillRect(D.x0 - 2, D.arch - D.r - 2, D.x1 - D.x0 + 4, D.sill - D.arch + D.r + 4);
    ctx.restore();
  }

  function drawLemming(b) {
    const little = littleCoat(coatOf(b));
    let fade = b.state === 'dead' ? 1 - smooth(0.1, 0.32, b.t) : 1, sc = (little ? LITTLE : 1) * (0.96 + 0.06 * b.lane) * (b.state === 'dead' ? 1 + 0.1 * smooth(0, 0.08, b.t) - 0.5 * smooth(0.1, 0.34, b.t) : 1), xx = b.x, yy = b.y - b.lane * 1.5, f, rot = 0, bob = 0, face = b.dir, inside = false;
    if (b.state === 'walk') f = b.turn > 0 ? FRAME.front : (b.land > 0 ? FRAME.land : Math.floor(b.ph * 8) % 8);
    else if (b.state === 'fall') { f = b.gliding ? FRAME.float : (Math.floor(b.t / 0.14) % 2 ? FRAME.fall2 : FRAME.fall); rot = b.gliding ? Math.sin(G.time * 2.2 + b.id) * 0.07 : 0; }
    else if (b.state === 'dig') { f = FRAME.dig + Math.floor(b.t * 9) % 4; bob = Math.sin(b.t * 18) * 0.5; }
    else if (b.state === 'tunnel' || b.state === 'slant') { f = FRAME.tunnel + Math.floor(b.t * 9) % 4; bob = Math.sin(b.t * 18) * 0.4; if (b.state === 'slant') rot = 0.3 * b.dir; }
    else if (b.state === 'build') { const u = Math.min(0.999, b.t / STEP_TIME); f = FRAME.build + (u < 0.2 ? 3 : u < 0.55 ? 0 : u < 0.8 ? 1 : 2); }      // straighten up, carry, lower, set down
    else if (b.state === 'guard') f = FRAME.guard;
    else if (b.state === 'exit') { drawLeaving(b); return; }
    else f = FRAME.fall;
    // B1: for its first moments it rises out of the burrow, cut off at the rim
    const age = b.born === undefined ? 1e9 : G.time - b.born, rising = age < RISE_S - 1e-6 && b.state !== 'dead';
    if (rising) G.drawn.rising.push(b.id);
    if (b.state !== 'fall' && b.state !== 'dead' && !inside && !rising) { ctx.fillStyle = 'rgba(38,56,92,' + (0.22 * fade).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(xx + 1.5, yy + 0.6, 9.5 * sc, 2.4 * sc, 0, 0, 7); ctx.fill(); }
    const no = G.no && G.no.id === b.id && fx - G.no.at < 0.7 ? fx - G.no.at : -1;
    if (no >= 0 && no < 0.45 && !still.matches) xx += Math.sin(no * 42) * 2.6 * (1 - no / 0.45);
    ringsOf(b, yy, no);              // a tap on one still climbing out is answered like any other
    ctx.save(); ctx.globalAlpha = Math.max(0, fade);
    if (inside) clipToDoorway();                                   // past the sill
    if (rising) {
      const rim = level.burrow.y - burrow.meta.ay + burrow.meta.rimY;
      ctx.beginPath(); ctx.rect(xx - 40, rim - 90, 80, 90); ctx.clip();
      bob += RISE_BY * (1 - smooth(0, RISE_S, age));
    }
    ctx.translate(xx, yy + bob); ctx.rotate(rot); ctx.scale(face * sc, sc);
    // C1: every pose from this lemming's own coat; in the first coat until that one's pictures are here
    const coat = wornBy(b), cell = cellOf(coat, f);
    G.drawn.coats.push({id: b.id, coat, little});
    ctx.drawImage(sheetOf(coat), (cell % SPR.cols) * SPR.fw + 0.5, Math.floor(cell / SPR.cols) * SPR.fh + 0.5, SPR.fw - 1, SPR.fh - 1, -SPR.w / 2, -SPR.h * SPR.feet, SPR.w, SPR.h); ctx.restore();
    if (b.state === 'build') drawBadge(b, yy);          // a guard carries its own mark (G5), drawn over everyone
    else if (b.aim && (b.state === 'walk' || b.state === 'fall')) drawAim(b, yy);       // R3: it keeps its mark while a stair drops it
    if (G.chosen?.id === b.id && b.state !== 'guard') { const t = yy - 41; ctx.fillStyle = '#F4C152'; ctx.strokeStyle = 'rgba(20,16,12,.85)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(b.x - 4.5, t - 6); ctx.lineTo(b.x + 4.5, t - 6); ctx.lineTo(b.x, t); ctx.closePath(); ctx.stroke(); ctx.fill(); }
  }

  function ring(x, y, r, col, width) { ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.33, 0, 0, 7); ctx.stroke(); }
  function ringsOf(b, yy, no) {
    if (b.state === 'exit') return;
    const y = yy - 0.5;
    if (G.chosen?.id === b.id) { ring(b.x, y, 13, 'rgba(20,16,12,.7)', 3); ring(b.x, y, 13, '#F4C152', 1.6); }
    if (G.guardsOnly && b.state === 'guard' && safeGuard(b)) { const u = still.matches ? 0.5 : (fx * 1.1) % 1; ring(b.x, y, 13, '#F4C152', 1.6); ring(b.x, y, 13 + 10 * u, 'rgba(244,193,82,' + (1 - u).toFixed(2) + ')', 1.4); }
    if (G.flash?.id === b.id && fx - G.flash.at < 0.8) { const u = (fx - G.flash.at) / 0.8; ring(b.x, y, 13 + 7 * u, 'rgba(255,255,255,' + (1 - u).toFixed(2) + ')', 2.4); ring(b.x, y, 13, 'rgba(244,193,82,' + (1 - u).toFixed(2) + ')', 1.8); }
    if (no >= 0) { ring(b.x, y, 13, 'rgba(20,16,12,.6)', 3.2); ring(b.x, y, 13, '#ff5a4e', 1.9); }
  }

  // a lemming walking to the spot where it will dig or build carries a small mark of that job
  function drawAim(b, yy) {
    const t = yy - 38;
    ctx.fillStyle = 'rgba(20,16,12,.82)'; ctx.beginPath(); ctx.arc(b.x, t, 5.2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#F4C152'; ctx.lineWidth = 0.9; ctx.beginPath();
    if (b.aim.job === 'tunnel') { const d = b.aim.dir; ctx.moveTo(b.x - 2.8 * d, t); ctx.lineTo(b.x + 2.8 * d, t); ctx.moveTo(b.x + 0.6 * d, t - 2.2); ctx.lineTo(b.x + 2.8 * d, t); ctx.lineTo(b.x + 0.6 * d, t + 2.2); }
    else if (b.aim.job === 'build') { ctx.moveTo(b.x - 2.6, t + 2); ctx.lineTo(b.x - 0.9, t + 2); ctx.lineTo(b.x - 0.9, t); ctx.lineTo(b.x + 0.9, t); ctx.lineTo(b.x + 0.9, t - 2); ctx.lineTo(b.x + 2.6, t - 2); }
    else { ctx.moveTo(b.x, t - 2.8); ctx.lineTo(b.x, t + 2.8); ctx.moveTo(b.x - 2.2, t + 0.6); ctx.lineTo(b.x, t + 2.8); ctx.lineTo(b.x + 2.2, t + 0.6); }
    ctx.stroke();
  }

  function drawBadge(b, yy) {
    ctx.fillStyle = 'rgba(20,16,12,.82)'; ctx.beginPath(); ctx.arc(b.x, yy - 38, 5.2, 0, 7); ctx.fill(); ctx.strokeStyle = '#F4C152'; ctx.lineWidth = 0.9; ctx.beginPath();
    ctx.moveTo(b.x - 2.6, yy - 36); ctx.lineTo(b.x - 0.9, yy - 36); ctx.lineTo(b.x - 0.9, yy - 38); ctx.lineTo(b.x + 0.9, yy - 38); ctx.lineTo(b.x + 0.9, yy - 40); ctx.lineTo(b.x + 2.6, yy - 40);
    ctx.stroke();
  }

  function drawEffects() {
    for (const r of G.rings) if (r.t > 0) { const u = r.t / 0.9; ctx.strokeStyle = 'rgba(225,242,246,' + (0.7 * (1 - u)).toFixed(3) + ')'; ctx.lineWidth = 1.1 - 0.5 * u; ctx.beginPath(); ctx.ellipse(r.x, r.y, 4 + 20 * u, 1.2 + 4.2 * u, 0, 0, 7); ctx.stroke(); }
    for (const c of G.clouds) {
      if (c.t <= 0 || !IMG.puff) continue;        // the dust's picture is not waited for
      const u = c.t / c.life, e = 1 - (1 - u) * (1 - u), sz = c.s0 + (c.s1 - c.s0) * e, al = 0.96 * smooth(0, 0.07, u) * Math.pow(1 - u, 1.25), P = 160;
      const row = c.kind * 2 * P, mist = c.kind === 2;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.globalAlpha = al * (mist ? 0.3 : c.kind === 0 ? 0.6 : 0.42); ctx.drawImage(IMG.puff, c.k * P, row + P, P, P, -sz / 2 + 1.2, -sz / 2 + 1.8, sz, sz);       // its darker copy, a little down and to the right
      ctx.globalAlpha = al; ctx.drawImage(IMG.puff, c.k * P, row, P, P, -sz / 2, -sz / 2, sz, sz); ctx.restore();
    }
    for (const p of G.parts) { ctx.fillStyle = 'rgba(' + p.col + ',' + (0.9 * (1 - p.t / p.life)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  }

  // ---------------------------------------------------------------- playing itself (A2, D1)

  function toScreen(x, y) { const v = G.view; return [(x - v.x0) * v.z / v.dpr, (y - v.y0) * v.z / v.dpr]; }
  // does the demo's next step want the job now in hand? (the first entry of the solution not yet used)
  const nextWants = (job) => { const s = script.find((e) => !G.script[e.key]); return !!s && !s.release && s.job === job; };
  function autoplay() {
    const f = UI.finger;
    if (!G.auto || G.paused || G.over || !G.view) { f.style.opacity = 0; return; }
    const now = G.clock * 1000;
    // where to look: the one digging or building, else whoever is furthest along
    const lowY = level.camera?.lowY ?? level.door.y - 42, lowLead = level.camera?.lowLead ?? 0;
    let focus = null, best = -1e9;
    for (const b of G.lems) {
      if (!b.alive) continue;
      const s = (b.state === 'dig' || b.state === 'build' ? 5000 : 0) + (b.glide ? 2000 : 0) + b.y + (b.y > lowY ? b.x : 0) - (b.state === 'guard' ? 9000 : 0);
      if (s > best) { best = s; focus = b; }
    }
    if (G.tap) focus = G.tap.b;                                                  // whoever is being tapped is what is being shown
    const {dpr, fit} = G.view, m = menus();
    if (fx < G.camHold) { /* you are moving the view yourself */ }
    else if (!focus || G.wide || (!G.tap && G.time < 3.2)) {
      const o = overview(), [x, y] = frameOn(action(), o.x, o.y, fit, dpr);
      G.camTo = {x, y, z: 1};
    } else {        // close in, on the middle of the play area
      const z = fit * 2.05, [x, y] = inside(focus.x + (focus.y > lowY ? lowLead : 0), focus.y - 30 + (m.h - m.tray - m.top) / 2 * dpr / z, z, dpr);
      G.camTo = {x, y, z: 2.05};
    }
    // A tap in progress. It takes the job in hand first if it is not already (or, for a guard, puts one away), then taps the lemming;
    // a guard is tapped twice. The job is given, or the guard sent off, at the same moment whichever way it went.
    if (G.tap) {
      const t = now - G.tap.at, T = G.tap, b = T.b, s = stage.getBoundingClientRect();
      const onButton = T.button && t < TAP_AT.release;
      let px, py, down;
      if (onButton) {
        const r = UI.jobs[T.button].getBoundingClientRect();
        px = r.left - s.left + r.width / 2; py = r.top - s.top + r.height / 2; down = t > TAP_AT.press;
        if (down && !T.pressed) { T.pressed = true; G.job = T.job; jobWords(T.job); hud(); }
      } else {
        [px, py] = toScreen(b.x, b.y - 14); down = t > TAP_AT.again;
        if (T.release) {
          down = down || (t > TAP_AT.release && t < TAP_AT.release + 180);
          if (t > TAP_AT.release + 90 && !T.first) { T.first = true; if (b.alive && b.state === 'guard') { choose(b, SAY.guard); hud(); } }
        }
      }
      f.style.opacity = 1; f.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)' + (down ? ' scale(.8)' : ''); f.classList.toggle('down', down);
      if (t > TAP_AT.done) {
        G.tap = null;
        if (T.release) { if (rules.release(G, b)) { G.chosen = null; G.sel = b.id; G.flash = {id: b.id, at: fx}; } }
        else { G.job = T.job; if (give(b, T.job)) given(b, T.job); if (G.counts[T.job] <= 0 || !nextWants(T.job)) G.job = null; }
        hud();
      }
      return;
    }
    f.style.opacity = 0;
    const next = nextTap(G, script);
    if (next && next.release) G.job = null;
    if (next) G.tap = {...next, at: now, button: next.release || G.job === next.job ? null : next.job};
  }

  // ---------------------------------------------------------------- pointer, wheel and buttons

  // Put the level point (wx, wy) under the screen point (px, py) at zoom zc: what a pinch or the wheel asks for.
  function zoomAt(px, py, zc, wx, wy) {
    const v = G.view, r = canvas.getBoundingClientRect(), Z = v.fit * zc, vw = canvas.width / Z, vh = canvas.height / Z;
    const [cx, cy] = inside(wx - (px - r.left) * v.dpr / Z + vw / 2, wy - (py - r.top) * v.dpr / Z + vh / 2, Z, v.dpr);
    G.cam.z = G.camTo.z = zc; G.cam.x = G.camTo.x = cx; G.cam.y = G.camTo.y = cy;
    G.introHold = false; G.zoomed = zc > 1.02; G.camHold = fx + 5; if (G.paused) G.looked = true; if (!G.auto) $('zoom').classList.toggle('on', G.zoomed);
  }
  function levelPoint(px, py) { const v = G.view, r = canvas.getBoundingClientRect(); return [v.x0 + (px - r.left) * v.dpr / v.z, v.y0 + (py - r.top) * v.dpr / v.z]; }

  function listen() {
    const pts = new Map();
    let drag = null, pinch = null;
    letGo = () => { pts.clear(); drag = null; pinch = null; };
    fingers = () => pts.size;
    canvas.addEventListener('pointerdown', (e) => {
      if (!G.view) return;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* a pointer that has already gone */ }
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if (pts.size === 2) { const [a, b] = [...pts.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, [wx, wy] = levelPoint(mx, my); pinch = {d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: G.cam.z, wx, wy}; drag = null; }
      else if (pts.size === 1) drag = {x: e.clientX, y: e.clientY, cx: G.view.x0 + canvas.width / G.view.z / 2, cy: G.view.y0 + canvas.height / G.view.z / 2, moved: false};
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !G.view) return;
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if (pinch && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, Math.min(3.2, Math.max(1, pinch.z * d / pinch.d)), pinch.wx, pinch.wy); return; }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 8) drag.moved = true;
      if (drag.moved) { const u = G.view.dpr / G.view.z, [x, y] = inside(drag.cx - dx * u, drag.cy - dy * u, G.view.z, G.view.dpr); G.cam.x = G.camTo.x = x; G.cam.y = G.camTo.y = y; G.camHold = fx + 5; if (G.paused) G.looked = true; if (QA) { aim(0); paint(); } }
    });
    canvas.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; drag = null; });
    canvas.addEventListener('pointerup', (e) => {
      pts.delete(e.pointerId);
      if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
      const d = drag;
      drag = null;
      if (!d || d.moved || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;       // L7
      tapLevel(e.clientX, e.clientY);
    });
    window.addEventListener('resize', () => { shown = ''; fitTitle(); });       // a turned screen: the hint line is placed again, the name fitted again
    document.fonts?.addEventListener('loadingdone', fitTitle);                  // the web font may arrive after the name was fitted
    canvas.addEventListener('wheel', (e) => { if (!G.view) return; e.preventDefault(); const [wx, wy] = levelPoint(e.clientX, e.clientY); zoomAt(e.clientX, e.clientY, Math.min(3.2, Math.max(1, G.cam.z * Math.exp(-e.deltaY * 0.0015))), wx, wy); }, {passive: false});
    // a tap on the darkened level behind a card: the card says it is waiting
    for (const el of [$('shade'), UI.end]) el.addEventListener('click', (e) => { if (e.target !== el || !G.lems) return; showRipple(e.clientX, e.clientY); nudge(); answer('ignored'); });
    // Z1: any tap skips the opening look. A tap on the level or a button then does what it always does; the zoom button only skips
    const skip = () => { endIntro(); aim(0); paint(); };
    stage.addEventListener('pointerdown', (e) => { if (G.intro && !e.target.closest('button')) skip(); }, true);
    stage.addEventListener('wheel', () => { if (G.intro) skip(); }, {capture: true, passive: true});
    stage.addEventListener('click', (e) => {
      const b = G.intro && e.target.closest('button');
      if (!b) return;
      skip();
      if (b.id === 'zoom') { e.stopPropagation(); mark(b, 'pressed', 0.2); answer('button', 'zoom'); }
    }, true);
    // every button: does its thing, then leaves its one entry
    const press = (id, then) => $(id).addEventListener('click', (e) => { if (!G.lems) return; then(e.currentTarget); answer('button', id); });
    // P1: every button flashes when tapped, whatever else it does
    stage.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) mark(b, 'pressed', 0.2); if (b && QA) paint(); }, true);
    // P3 counts from the last time the screen was touched
    window.addEventListener('pointerdown', () => { if (G.lems) G.idle = 0; }, true);
    // P4: a look around from before the pause does not hold the view under the bar; one taken while paused does
    press('sound', toggleSound);
    press('soundCard', toggleSound);
    press('pause', () => { if (modal || G.over) nudge(); else { G.paused = !G.paused; G.looked = false; if (G.paused) G.camHold = 0; } });
    press('resume', () => { if (!modal && !G.over) G.paused = false; });
    press('fast', () => { G.speed = SPEEDS[(SPEEDS.indexOf(G.speed) + 1) % SPEEDS.length]; unnag(); if (line === WAITING) say(''); });       // the line that asked for this tap goes with it
    press('zoom', (el) => {
      if (G.auto) { G.wide = !G.wide; G.camHold = 0; el.classList.toggle('on', !G.wide); return; }
      G.zoomed = !G.zoomed; G.introHold = false;
      const b = G.lems.find((x) => x.id === G.sel && x.alive) || G.lems.find((x) => x.alive);
      if (G.zoomed && b) G.given = {id: b.id, at: fx};
      G.camTo = G.zoomed ? {x: b ? b.x : level.camera.overview.x, y: b ? b.y - 30 : level.camera.noLemmingY, z: 2.05} : overview();
      el.classList.toggle('on', G.zoomed);
    });
    press('again', () => { if (modal === 'start') nudge(); else leaving(() => reset('play')); });
    press('endAgain', () => reset('play'));
    // A7: at once from the start and end cards; from the pause bar it always asks first, with A3's card
    if (HOME) { stage.classList.add('home'); $('homePause').hidden = false; $('homeEnd').hidden = false; }
    press('homeCard', goHome);
    press('homePause', () => leaving(goHome, true));
    press('homeEnd', goHome);
    press('endNext', () => { const name = names[names.indexOf(wanted) + 1]; if (name) go(name); });
    press('finish', () => { if (!modal && !G.over && !G.auto && G.passed && G.stuck) rules.finish(G); });
    UI.cardA.addEventListener('click', () => { if (G.lems) cardButton(true); });
    UI.cardB.addEventListener('click', () => { if (G.lems) cardButton(false); });
  }

  // ---------------------------------------------------------------- start

  // B1: the burrow picture's measures. Without them, or without the picture, the page draws no hole
  async function readBurrow() {
    try { return (opts.data ? opts.burrow : await (await fetchOk('assets/burrow.json')).json()) || null; } catch { return null; }
  }
  const levelOf = async (name) => opts.data?.[name]?.level ?? (await fetchOk('levels/' + name + '/level.json')).json();

  // The pictures a level needs before it can be played. A painted level has a second one to reveal the shaft and the stair from; a flat one
  // has neither. The door tiles are the level's own, named by doorPicture.src and kept in its folder, else the shared ones.
  function picturesOf(name, lv, hole) {
    const dir = 'levels/' + name + '/';
    return {start: dir + 'start.jpg', lem: 'assets/lem.webp', door: lv.doorPicture?.src ? dir + lv.doorPicture.src : 'assets/door.webp',
      ...(lv.shaft || lv.stair?.picture ? {built: dir + 'built.jpg'} : {}), ...(lv.burrow && hole ? {hole: 'assets/burrow.webp'} : {})};
  }

  // Everything of one level but its pictures, read before anything on screen is touched.
  async function read(name) {
    const dir = 'levels/' + name + '/', packed = opts.data?.[name];
    const demoAt = '../' + dir + 'demo.js';       // held in a name so that the packer's bundler does not sweep every level's demo in
    const lv = await levelOf(name);
    const [cells, script, hole] = await Promise.all([
      packed ? packed.cells : fetchOk(dir + 'mask.bin').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      packed ? packed.script : import(demoAt).then((m) => m.default),
      lv.burrow ? readBurrow() : null
    ]);
    return {level: lv, cells, script, hole};
  }

  // the level picture at one sample per unit, softened: the colour of the ground a hole is cut into. Null where the pixels may not be
  // read (a page opened from disk, or one walled off from its own files)
  function sampleOf(pic) {
    const mc = document.createElement('canvas'); mc.width = LW; mc.height = LH; const mx = mc.getContext('2d', {willReadFrequently: true});
    mx.imageSmoothingQuality = 'high'; mx.drawImage(pic, 0, 0, LW, LH);
    try { return soften(mx.getImageData(0, 0, LW, LH).data, LW, LH, 3); } catch { return null; } finally { mc.width = mc.height = 0; }
  }

  function setUp(got) {
    for (const c of [layer, holes, scratch]) if (c) c.width = c.height = 0;       // LD2: the old level's canvases are given back first
    ({level, cells, script} = got);
    LW = level.size.w; LH = level.size.h; PX = level.pictureWidth / LW;       // picture pixels per level unit
    const sill = level.door.y - 2;
    doorway = level.doorway ?? {x0: level.door.x - 9, x1: level.door.x + 9, sill, arch: sill - 18, cx: level.door.x, r: 9};
    way = level.wayIn ?? {x: level.door.x, y: sill, s: 0.62};
    freeStandIn();
    Object.assign(IMG, {start: standIn(level, cells), lem: null, door: null, built: null}); burrow = null;
    document.title = level.text.title ?? 'Critter Escape: ' + level.text.name;
    canvas.setAttribute('aria-label', level.text.label ?? level.text.name + ': a cutaway of the ground with small lemmings walking through it');
    // the arrows leave less room, so the game's own name is dropped from the line above the level's
    document.querySelector('#title small').textContent = names.length > 1 ? level.text.kicker.replace(/^Critter Escape · /, '') : level.text.kicker;
    document.querySelector('#title b').textContent = level.text.name;
    fitTitle();
    layer = document.createElement('canvas'); layer.width = level.pictureWidth; layer.height = Math.round(LH * PX); lctx = layer.getContext('2d');
    holes = document.createElement('canvas'); holes.width = layer.width; holes.height = layer.height; hctx = holes.getContext('2d');
    scratch = document.createElement('canvas'); scratch.width = LW; scratch.height = LH; sctx = scratch.getContext('2d', {willReadFrequently: true});
    IMG.soft = sampleOf(IMG.start);
  }
  // the level's pictures take the stand-in's place. Only ever before play, when nothing has been dug or built
  // LD2: the stand-in is a canvas of its own: it is given back when the picture takes its place, or when another level is set up
  function freeStandIn() { const s = IMG.start; if (s && s.getContext) s.width = s.height = 0; }
  function putPictures(p, hole) {
    if (IMG.start !== p.start) freeStandIn();
    Object.assign(IMG, {start: p.start, lem: p.lem, door: p.door, built: p.built ?? null});
    burrow = p.hole ? {meta: hole, pic: p.hole} : null;
    if (layer.width !== p.start.naturalWidth || layer.height !== p.start.naturalHeight) { layer.width = holes.width = p.start.naturalWidth; layer.height = holes.height = p.start.naturalHeight; }
    IMG.soft = sampleOf(p.start) ?? IMG.soft;
  }

  // A name that does not fit on one line between the two arrows is wrapped, so that it can be read whole
  function fitTitle() {
    const b = document.querySelector('#title b');
    b.classList.remove('long');
    if (b.scrollWidth > b.clientWidth) b.classList.add('long');
  }

  // C1: the other eight sheets, fetched once, after the first level can be played, so that nothing waits for them. Each is decoded
  // before it is used, so its first frame does not stall the game. One that cannot be had leaves its lemmings in the first coat.
  function loadCoats(first) {
    for (const n of [first, 2, 3, 4, 5, 6, 7, 8, 9].filter((n, i, all) => n > 1 && all.indexOf(n) === i))
      fetchFile('assets/lem_' + n + '.webp').done.then((im) => im.decode().catch(() => {}).then(() => { sheets[n] = im; })).catch(() => {});
  }
  // the close-up sheet with its second and fourth pictures remade: first*(1 - m) + second*m, m being 1 inside the area and soft at its edge
  function steadied(im) {
    const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
    const sheet = canvasOf(4 * HERO.w, HERO.h), c = sheet.getContext('2d');
    c.drawImage(im, 0, 0);
    const mask = canvasOf(HERO.w, HERO.h), m = mask.getContext('2d'), part = canvasOf(HERO.w, HERO.h), q = part.getContext('2d');
    for (const {over, from, area: [x, y, w, h]} of HERO.steady) {
      const d = HERO.soft, half = d / 2;
      m.clearRect(0, 0, HERO.w, HERO.h);
      for (let i = 0; i < d; i++) {       // rings inwards, from half the soft edge outside the area to half inside it
        const k = i - half, a = (i + 1) / (d + 1);
        m.globalCompositeOperation = 'copy'; m.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')';
        m.save(); m.beginPath(); m.rect(x + k, y + k, w - 2 * k, h - 2 * k); m.clip(); m.fillRect(0, 0, HERO.w, HERO.h); m.restore();
      }
      m.globalCompositeOperation = 'source-over'; m.fillStyle = '#000'; m.fillRect(x + half, y + half, w - d, h - d);
      q.globalCompositeOperation = 'copy'; q.drawImage(im, from * HERO.w, 0, HERO.w, HERO.h, 0, 0, HERO.w, HERO.h);
      q.globalCompositeOperation = 'destination-in'; q.drawImage(mask, 0, 0);
      c.save(); c.beginPath(); c.rect(from * HERO.w, 0, HERO.w, HERO.h); c.clip();
      c.globalCompositeOperation = 'copy'; c.drawImage(im, over * HERO.w, 0, HERO.w, HERO.h, from * HERO.w, 0, HERO.w, HERO.h);
      c.globalCompositeOperation = 'destination-out'; c.drawImage(mask, from * HERO.w, 0);
      c.globalCompositeOperation = 'lighter'; c.drawImage(part, from * HERO.w, 0);
      c.restore();
    }
    return sheet;
  }
  // Z2: the close-up sheet of this level's first coat; only that one is held on to. Never waited for: without it the close-up is drawn
  // from the coat's ordinary cells. A packed page knows which there are
  function loadHero(coat) {
    const src = 'assets/hero_' + coat + '.webp';
    for (const other of files.keys()) if (other.startsWith('assets/hero_') && other !== src) files.delete(other);
    heroes.forEach((_, n) => { if (n !== coat) delete heroes[n]; });
    if (INTRO && !heroes[coat] && (!opts.heroes || opts.heroes.includes(coat))) fetchFile(src).done.then((im) => im.decode().catch(() => {}).then(() => { heroes[coat] = steadied(im); })).catch(() => {});
  }

  // The level on screen can be played: now, and not before, the things nothing waits for are asked for, the next level's pictures among them
  function playable(mine) {
    const first = coatOf({id: 0});
    loadHero(first);
    fetchFile('assets/puff.webp').done.then((im) => { IMG.puff = im; }, () => {});
    if (!coatsAsked) { coatsAsked = true; loadCoats(first); }
    const here = wanted, next = names[names.indexOf(here) + 1];
    // only this level's pictures and the next one's are held on to; the others are in the browser's cache
    for (const src of files.keys()) if (src.startsWith('levels/') && ![here, next].some((n) => n && src.startsWith('levels/' + n + '/'))) files.delete(src);
    if (!next) return;
    loading.next = 'coming';
    Promise.all([levelOf(next), readBurrow()]).then(([lv, hole]) => bring(picturesOf(next, lv, hole)).done)
      .then(() => { if (mine === loads) loading.next = 'here'; }, () => { if (mine === loads) loading.next = 'failed'; });
  }

  // wait for the pictures of the level on screen (or ask again for those that failed), then put them on it
  async function arrive(mine) {
    let p;
    try { p = await bring(current.want).done; } catch {
      if (mine !== loads) return;
      loading.level = 'failed'; aim(0); paint();
      return;
    }
    if (mine !== loads) return;
    putPictures(p, current.hole); loading.level = 'here';
    hud(); aim(0); paint();
    playable(mine);
  }

  // Load a level and show its start card: over its picture if that is here, else over the stand-in until it comes. If another level is
  // asked for while this one loads, this one is dropped.
  async function open(name) {
    const mine = ++loads;
    wanted = name;
    UI.loading.style.display = 'grid';
    if (G.lems) G.paused = true;
    try {
      const got = await read(name);
      if (mine !== loads) return;
      const want = picturesOf(name, got.level, got.hole), pics = bring(want);
      if (FILM) await pics.done;                        // film mode records the demo: it waits for everything
      else pics.done.catch(() => {});                   // arrive() answers for it
      if (mine !== loads) return;
      current = {want, hole: got.hole};
      setUp(got);
      const here = FILM || pics.here;
      if (here) putPictures(pics.got(), got.hole);
      Object.assign(loading, {level: here ? 'here' : 'coming', next: 'none'});
      letGo(); $('fail').style.display = 'none';
      for (const k of Object.keys(G)) delete G[k];
      // film mode records the demo, so it starts there
      reset(FILM ? 'auto' : 'start');
      try { if (names.includes(name)) localStorage.setItem(LEVEL_KEY, name); } catch { /* T4: not allowed, so the next visit starts at the first */ }
    } catch (err) {
      if (mine !== loads) return;
      const f = $('fail');
      f.textContent = 'The game could not start: ' + err.message; f.style.display = 'grid'; UI.loading.style.display = 'none';
      return;
    }
    if (FILM && still.matches) G.paused = true;
    if (!running) {
      running = true;
      if (FILM) window.__film = (dt) => { tick(dt); };
      else { if (QA) { window.__qaStep = qaStep; window.__showMe = () => reset('auto') !== false; } requestAnimationFrame(frame); }       // A2: nothing a player can tap starts the demo
    }
    aim(0); paint();
    UI.loading.style.display = 'none';
    if (loading.level === 'here') playable(mine); else arrive(mine);
  }
  // T3: the only thing that moves time with ?qa=1
  function qaStep(seconds) {
    const n = Math.max(1, Math.ceil(seconds * 30)), h = seconds / n;
    for (let i = 0; i < n; i++) { advance(h); aim(h); if (G.auto) sync(); }
    hud(); paint();
  }

  function go(name) {
    try { const u = new URL(location.href); u.searchParams.set('level', name); u.hash = ''; history.replaceState(null, '', u); } catch { /* some hosts keep the address to themselves */ }
    open(name);
  }
  // the two small arrows beside the title step through the levels
  function makeSwitcher() {
    if (names.length < 2) return;
    $('title').classList.add('many');
    for (const [id, by] of [['prev', -1], ['next', 1]]) $(id).addEventListener('click', () => {
      // counted from the level last asked for, so quick presses add up
      leaving(() => go(names[(names.indexOf(wanted) + by + names.length) % names.length]));
      if (G.lems) answer('button', id);
    });
  }

  listenForSound();
  listen();
  makeSwitcher();
  window.__demo = G; window.__step = step; window.__give = give; window.__reset = (auto) => reset(auto ? 'auto' : 'play');      // lets a test step the game by hand
  open(wanted);
}
