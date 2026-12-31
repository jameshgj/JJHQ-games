// Runs levels through rules.js: the designer's solution (with optional delays) and free plans.
// The collision map is never written to: createGame copies it into its own grids.
import {createGame, step, give, release, finish, isSolid, isHard} from '../../engine/rules.js';

export const DT = 1 / 30;                 // a plain player's fixed step, normal speed
export const SAMPLE = 15;                 // the search notes where lemmings are every 15 steps (0.5 s)
export const WALKING = 1, BELOW = 2, AHEAD = 4;

export const QUIET = 30;                  // past the pass mark: this long with nobody getting home ends a run
export const QUIET_RELEASED = 60;         // and this long after a guard is sent walking: it may be crossing the whole level

// Has a run of a level that is still going reached the point where nothing more can happen? Only ever past the pass mark:
// then call finish(). `releaseLeft`: the script still has a guard to send walking. `releasedAt`: when one last was.
export function settled(state, releaseLeft, releasedAt = -Infinity) {
  if (!state.passed || state.over) return false;
  if (state.guardsOnly) return !releaseLeft;
  return state.stuck || (state.time - state.homeAt > QUIET && state.time - releasedAt > QUIET_RELEASED);
}

// Play the designer's script. delay[i] is how long after its `when` first holds that action i is given.
// A game is won when state.passed; it is then played on, so that `state.home` says how many can be brought home.
export function playScript(level, cells, script, delay = null, limit = 600) {
  const state = createGame(level, cells);
  const n = script.length;
  const who = new Array(n).fill(null), due = new Float64Array(n);
  const sent = new Uint8Array(n), accepted = new Uint8Array(n), at = new Float64Array(n);
  let releasesLeft = script.filter((a) => a.release).length, releasedAt = -Infinity;
  // a line that can no longer pass is not played on: the rules keep the level open (state.hopeless), a run need not
  while (!state.over && !state.hopeless && state.time < limit) {
    for (let i = 0; i < n; i++) {
      if (sent[i]) continue;
      const a = script[i];
      if (!who[i]) {
        const lems = state.lems;
        for (let k = 0; k < lems.length; k++)
          if (lems[k].alive && (!a.release || lems[k].state === 'guard') && a.when(lems[k], state)) { who[i] = lems[k]; break; }
        if (!who[i]) continue;
        due[i] = state.time + (delay ? delay[i] : 0);
      }
      if (state.time >= due[i] - 1e-9) {
        sent[i] = 1; at[i] = state.time;
        accepted[i] = (a.release ? release(state, who[i]) : give(state, who[i], a.job)) ? 1 : 0;
        if (a.release) { releasesLeft--; releasedAt = state.time; }
      }
    }
    step(state, DT);
    if (settled(state, releasesLeft > 0, releasedAt)) finish(state);
  }
  return {state, who, sent, accepted, at, won: state.passed, all: state.home === level.total};
}

export function playIdle(level, cells, limit) {
  const state = createGame(level, cells);
  while (!state.over && !state.hopeless && state.time < limit) step(state, DT);
  return state;
}

// Buffers for the trace of one simulation, reused from run to run.
export function createTrace(level, limit) {
  const max = (Math.ceil(limit / DT / SAMPLE) + 2) * level.total;
  return {n: 0, step: new Int32Array(max), id: new Uint8Array(max), flags: new Uint8Array(max),
    deep: new Float64Array(level.total)};
}

const diggable = (state, x, y) => isSolid(state, x, y) && !isHard(state, x, y);

// Play a plan: a list of {k (step number), id, job} sorted by k.
// Returns the score and the actions the game accepted; `trace` is filled with where lemmings walked.
export function playPlan(level, cells, plan, limit, trace) {
  const state = createGame(level, cells);
  const used = [], deep = trace.deep.fill(0), max = trace.step.length;
  let next = 0, n = 0, busy = 0;            // busy: the last step at which anything could still change
  for (let k = 0; !state.over && !state.hopeless && state.time < limit; k++) {
    while (next < plan.length && plan[next].k <= k) {
      const a = plan[next++];
      if (give(state, state.lems[a.id], a.job)) used.push({k, id: a.id, job: a.job});
    }
    step(state, DT);
    if (next >= plan.length && settled(state, false)) finish(state);
    // nothing left to do and everyone only patrolling: stop after 30 quiet seconds (longer than a lap)
    if (next < plan.length || state.spawned < level.total || state.time - state.homeAt < DT) busy = k;
    else {
      const all = state.lems;
      for (let i = 0; i < all.length; i++)
        {
        const b = all[i];        // short hops over rough ground do not count
        if (b.alive && b.state !== 'walk' && b.state !== 'guard' && (b.state !== 'fall' || b.fall > 20)) { busy = k; break; }
      }
      if (k - busy > 30 / DT) break;
    }
    if (k % SAMPLE) continue;
    const lems = state.lems;
    for (let i = 0; i < lems.length; i++) {
      const b = lems[i];
      if (!b.alive || b.state === 'dead') continue;
      if (b.y > deep[b.id]) deep[b.id] = b.y;
      if (b.state !== 'walk' || n >= max) continue;
      let f = WALKING;
      if (diggable(state, b.x, b.y + 3)) f |= BELOW;
      if (diggable(state, b.x + b.dir * 10, b.y - 8)) f |= AHEAD;
      trace.step[n] = k + 1; trace.id[n] = b.id; trace.flags[n] = f; n++;   // k + 1: the next moment a tap can land
    }
  }
  trace.n = n;
  // lemmings home first, then lemmings still alive, then how far down they got and how near the door
  const {door} = level;
  let alive = 0, depth = 0, near = 0, lead = null;
  for (const b of state.lems) {
    if (!b.alive || b.state === 'dead') continue;
    alive++;
    depth += Math.min(deep[b.id], door.y);
    const d = 2000 - Math.abs(b.x - door.x) - 2 * Math.abs(b.y - door.y);
    if (d > near) { near = d; lead = b; }
  }
  depth += state.home * door.y;
  const won = state.passed;
  const score = state.home * 1e6 + (alive + state.home) * 1e3 + depth / 10 + near / 4;
  // where the leading survivor ended up, roughly: the search keeps one plan for each such place
  const place = lead ? Math.floor(lead.y / 100) + ',' + Math.floor(lead.x / 60) : 'none';
  return {score, won, home: state.home, time: state.time, used, place};
}
