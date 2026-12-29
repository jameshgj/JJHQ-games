// The pacing of the self-playing demo, shared by the view (ghost finger) and tests/sim.mjs. No DOM here.
// These are not game rules: they say when the demo's "player" taps, and how fast the clock runs meanwhile.

export const AUTO_SPEED = 1.7;       // the demo runs this much faster than a player's game
export const TAP_SLOW = 0.25;        // and time slows to this while it is tapping
export const TAP_AT = {press: 200, release: 420, again: 760, done: 900};      // milliseconds after a tap starts

// The next unused entry of the solution that some lemming matches, marked as used; or null.
export function nextTap(state, script) {
  for (const s of script) {
    if (state.script[s.key]) continue;
    const b = state.lems.find((x) => x.alive && s.when(x));
    if (b) { state.script[s.key] = true; return {job: s.job, b}; }
  }
  return null;
}
