// The pacing of the self-playing demo, shared by the view (ghost finger) and tests/sim.mjs. No DOM here.
// These are not game rules: they say when the demo's "player" taps, and how fast the clock runs meanwhile.

export const AUTO_SPEED = 1.7;       // the demo runs this much faster than a player's game
export const TAP_SLOW = 0.25;        // and time slows to this while it is tapping
export const TAP_AT = {press: 200, release: 420, again: 760, done: 900};      // milliseconds after a tap starts

// The next unused entry of the solution that some lemming matches, marked as used; or null.
// An entry is {key, job, when}: give `job` to a lemming, returned as {job, b}.
// Or {key, release: true, when}: send a guard walking again, returned as {release: true, b}; only a guard can match.
// `when(b, state)` is asked of each lemming that is out.
export function nextTap(state, script) {
  for (const s of script) {
    if (state.script[s.key]) continue;
    const b = state.lems.find((x) => x.alive && (!s.release || x.state === 'guard') && s.when(x, state));
    if (b) {
      state.script[s.key] = true;
      return s.release ? {release: true, b} : {job: s.job, b};
    }
  }
  return null;
}
