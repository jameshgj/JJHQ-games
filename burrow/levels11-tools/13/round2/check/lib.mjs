// My own little player for the check of Level 13. Imports only rules.js. No file of the builder's is used.
import {readFileSync} from 'node:fs';
import {createGame, step, give, release, STEP_TIME, STAIR} from '/home/claude/work/critter/engine/rules.js';
export * from '/home/claude/work/critter/engine/rules.js';

const ROOT = '/home/claude/work/critter/levels/';
const cache = new Map();
export function load(name = 'step-by-step') {
  if (!cache.has(name)) cache.set(name, {
    level: JSON.parse(readFileSync(ROOT + name + '/level.json', 'utf8')),
    cells: new Uint8Array(readFileSync(ROOT + name + '/mask.bin'))
  });
  const got = cache.get(name);      // EDIT=roof487 in the environment: the whole run on ground changed in memory
  if (process.env.EDIT && !got.done) { got.cells = edited(got.cells, process.env.EDIT); got.done = true; }
  return got;
}

// A game with a log. taps: a list of
//   {job, id, x, dir, after}  : give `job` to lemming `id` as it passes x walking `dir` (1 right, -1 left), not before time `after`
//   {job, id, t}              : give `job` to lemming `id` at time t
//   {job, pick, ...}          : pick(state) returns the lemming to tap, or null for "not yet"
//   job 'release'             : the double tap on a guard
// A tap is tried once, at its moment; whether it was taken is in its result.
export function play(taps, {name = 'step-by-step', dt = 1 / 60, until = 400, log = false, onStep = null, stopStuck = true, jobs = null, every = null, lip = null, lump = null, edit = null} = {}) {
  const {level: L, cells: C} = load(name);
  let cells = C;
  if (lip) { cells = C.slice(); for (let y = 520; y < 810; y++) for (let x = lip; x < 430; x++) cells[y * 480 + x] = 0; }      // a wider hole, in memory only
  if (lump) { cells = cells.slice(); for (let y = 485; y < lump.y; y++) for (let x = lump.x; x < 470; x++) cells[y * 480 + x] |= 1; }      // snow hanging from the roof over the far side of the hole, in memory only
  if (edit) cells = edited(cells, edit);
  const level = jobs ? {...L, jobs: {...L.jobs, ...jobs}} : L;
  const events = [];
  const state = createGame(level, cells, (type, d) => {
    if (['lost', 'stuck', 'hopeless', 'passed', 'over', 'guardsOnly', 'landed'].includes(type)) {
      const o = {t: +state.time.toFixed(2), type};
      if (type === 'lost') Object.assign(o, {x: +d.x.toFixed(1), y: d.y, how: d.how});
      if (type === 'landed') { o.id = d.lem.id; o.drop = +d.drop.toFixed(0); o.x = +d.lem.x.toFixed(1); if (d.drop < 12) return; }
      events.push(o);
    }
    if (type === 'say' && log) events.push({t: +state.time.toFixed(2), type: 'say', text: state.say});
  });
  const todo = taps.map((t) => ({...t, done: false}));
  const given = [];
  const prev = new Map();
  let stuckAt = null, firstDeath = null;
  while (!state.over && state.time < until) {
    step(state, dt);
    for (const t of todo) {
      if (t.done) continue;
      if (t.seq !== false && todo.some((o) => o !== t && !o.done && todo.indexOf(o) < todo.indexOf(t) && o.seq !== false)) continue;   // taps come in their order
      let b = null;
      if (t.pick) b = t.pick(state);
      else if (t.t !== undefined) { if (state.time >= t.t) b = state.lems[t.id] ?? null; else continue; }
      else {
        const c = state.lems[t.id];
        if (c && c.alive && state.time >= (t.after ?? 0)) {
          const was = prev.get(c.id);
          if ((t.dir === undefined || c.dir === t.dir) && was !== undefined && ((was - t.x) * (c.x - t.x) <= 0)) b = c;
        }
      }
      if (!b && !(t.t !== undefined)) continue;
      t.done = true;
      const ok = b ? (t.job === 'release' ? release(state, b) : give(state, b, t.job)) : false;
      given.push({t: +state.time.toFixed(2), job: t.job, id: b?.id, x: b && +b.x.toFixed(1), y: b && b.y, dir: b?.dir, ok, why: ok ? null : state.refusal?.text});
    }
    for (const b of state.lems) prev.set(b.id, b.x);
    if (onStep) onStep(state);
    if (firstDeath === null && state.lost) firstDeath = +state.time.toFixed(2);
    if (state.stuck && stuckAt === null) { stuckAt = +state.time.toFixed(2); }
    if (state.stuck && stopStuck && todo.every((t) => t.done)) break;
  }
  return {home: state.home, lost: state.lost, out: state.lems.filter((b) => b.alive).length, time: +state.time.toFixed(1), over: state.over,
    stuckAt, firstDeath, hopeless: state.hopeless, given, events, state, endReason: state.endReason};
}

// Ground changed in memory only, kept per name. 'flat': the hollow filled up to y 520 (the floor before the mending).
// 'roofN': the passage's roof (x 248 to 455) hangs down to y N-1, so the air begins at y N.
const made = new Map();
function edited(cells, edit) {
  if (!made.has(edit)) {
    const c = cells.slice();
    for (const e of edit.split('+')) {
      if (e === 'flat') for (let y = 520; y < 543; y++) for (let x = 70; x < 238; x++) c[y * 480 + x] |= 1;
      else if (e.startsWith('roof')) for (let y = 485; y < +e.slice(4); y++) for (let x = 248; x < 430; x++) c[y * 480 + x] |= 1;
      else if (e.startsWith('shaft')) { for (let y = 485; y < +e.slice(5); y++) for (let x = 430; x < 456; x++) c[y * 480 + x] |= 1; }      // the roof over the shaft too, as gen13.py's `roof` would do
      else if (e.startsWith('foot')) { const f = +e.slice(4); for (let x = f; x < 238; x++) for (let y = Math.round(520 + 22 * (238 - x) / (238 - f)); y < 543; y++) c[y * 480 + x] |= 1; }      // a gentler slope: its foot at x f, not 178
      else throw new Error('edit ' + e);
    }
    made.set(edit, c);
  }
  return made.get(edit);
}

export const brief = (r) => `home ${r.home}, lost ${r.lost}, out ${r.out}, t ${r.time}` + (r.firstDeath !== null ? `, first death ${r.firstDeath}` : '') +
  (r.stuckAt !== null ? `, stuck ${r.stuckAt}` : '') + (r.over ? ', over' : '');
export const showTaps = (r) => r.given.map((g) => `${g.t}s ${g.job} -> #${g.id + 1} x ${g.x} y ${g.y} ${g.dir > 0 ? 'right' : 'left'}${g.ok ? '' : ' REFUSED: ' + g.why}`).join('\n    ');
