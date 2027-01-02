// The page's two questions about a game in hand (TAPS.md S1, G4, G5). Each is put to a copy: nothing here touches the game
// being played. No DOM.
//   couldGive(state)          could anyone who is out take any job that is left, where it is now? (the rules' own answer)
//   safeToRelease(state, id)  if guard `id` were sent walking now and nobody tapped again, would everyone now alive stay alive?
import * as rules from './rules.js';

export const LOOK_S = 120;      // how far a what-if runs, in seconds of game time, unless the level ends sooner
const DT = 0.05;                // the rules take it in three steps of 1/60 s, as a 60 fps game does

// A game that can be stepped and given jobs without the real one knowing. The level, and the ground that never changes
// (ice and stone, water, earth), are shared; everything the rules write to is copied.
export function copy(state) {
  const g = state.grid;
  return {
    ...state,
    grid: {...g, solid: g.solid.slice(), wood: g.wood.slice(), dug: g.dug.slice(), stair: g.stair.slice()},
    lems: state.lems.map((b) => ({...b, aim: b.aim && {...b.aim}})),
    counts: {...state.counts}, seen: new Set(state.seen),
    random: rules.createRandom(state.level.seed ?? 1), emit: () => {}
  };
}

const out = (b) => b.alive && b.state !== 'dead';

export function couldGive(state) {
  const jobs = rules.JOB_KEYS.filter((k) => state.counts[k] > 0);
  if (state.over || !jobs.length) return false;
  // one copy serves every question: a job that is refused changes nothing, and the first one taken ends the asking
  let trial = null;
  for (const job of jobs)
    for (let i = 0; i < state.lems.length; i++) {
      if (!out(state.lems[i])) continue;
      trial ??= copy(state);
      if (rules.give(trial, trial.lems[i], job)) return true;
    }
  return false;
}

const WORKING = new Set(['dig', 'tunnel', 'slant', 'build']);

export function safeToRelease(state, id) {
  const trial = copy(state);
  trial.stuckCheck = Infinity;         // whether the copy is stuck is nobody's business, and asking costs time
  const alive = trial.lems.filter(out);
  if (!rules.release(trial, trial.lems.find((b) => b.id === id))) return false;
  // Where nobody is working or on the way to work, the ground and the guards stay as they are, and a walker is turned by nothing
  // else: from the place it turns round, and the way it then goes, it always comes to the same next turn. `next` holds the
  // stretches that somebody has walked and lived. A walker whose turns lead round in a ring of them goes that round for ever.
  // When everyone who was alive is home, a guard or on such a ring, the rest of the 120 seconds can lose nobody: it is not run.
  const way = new Map(alive.map((b) => [b, {dir: b.dir, turn: null}])), next = new Map();
  const ring = (k) => {
    for (const seen = new Set(); k !== undefined; k = next.get(k)) { if (seen.has(k)) return true; seen.add(k); }
    return false;
  };
  for (let t = 0; t < LOOK_S && !trial.over; t += DT) {
    rules.step(trial, DT);
    const changing = trial.lems.some((b) => b.alive && (b.aim || WORKING.has(b.state)));
    if (changing) next.clear();
    let turned = false;
    for (const b of alive) {
      if (b.state === 'dead') return false;
      const w = way.get(b);
      if (changing) w.turn = null;
      else if (b.state === 'walk' && b.dir !== w.dir) {
        const at = Math.round(b.x / 2) + ',' + Math.round(b.y) + ',' + b.dir + (b.glide ? 'g' : '');      // a seed lives through drops that others do not
        if (w.turn !== null) next.set(w.turn, at);
        w.turn = at; turned = true;
      }
      w.dir = b.dir;
    }
    if (turned && alive.every((b) => !b.alive || b.state === 'guard' || b.state === 'exit' || ring(way.get(b).turn ?? undefined))) break;
  }
  return true;
}
