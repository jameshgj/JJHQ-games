// Item 2b: the whole level with no Guard: bridge flush with the wall, then the long stair from two Builds.
import {play, brief, showTaps} from './lib.mjs';
const at = (x, dir = -1, ymin = 0, ymax = 600) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && b.dir === dir && b.y >= ymin && b.y <= ymax && Math.abs(b.x - x) < 3) ?? null;
for (const x of [412.2, 412.6, 422.2, 422.6]) for (const dt of [1 / 60, 1 / 120, 0.02, 1 / 30]) {
  const r = play([{job: 'build', id: 0, x, dir: 1}, {job: 'build', pick: at(250)}, {job: 'build', pick: at(134, -1, 0, 490)}], {dt});
  console.log(`bridge from x ${x}, dt ${dt.toFixed(4)}: ${brief(r)} ${r.endReason ?? ''}\n    ${showTaps(r)}`);
}
// how many of the places over the hole where a player would put it work, by 0.1 unit, with the lemming moved there by hand?
