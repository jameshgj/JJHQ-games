// The wins that skip the idea, as plain lists of taps from the first second of the game. usage: node cheats.mjs [name] [step, default 30]
// Each tap: [seconds, job, lemming (0 is the first out)]. All begin with a Guard up in the run; nobody ever digs the patch or enters the hollow.
import * as L from './lib.mjs';
const head = [[8.267, 'glide', 0], [9.967, 'guard', 1], [21.233, 'build', 0], [26.833, 'tunnel', 0], [31.367, 'build', 0], [36.833, 'release', 1], [45.5, 'guard', 0]];
export const plans = {
  // Guard, Tunnel into the foot of the bank, Slant by one walking back to the right in it: the slope comes out walking TO the door. The Dig is never used.
  tunnelSlant: [...head, [65.1, 'tunnel', 3], [70.8, 'slant', 3], [99, 'release', 0]],
  // the Dig at the foot of the bank is a lift: whoever drops in rides down with the digger; a Slant to the right from its floor. One Tunnel is never used.
  digSlant: [...head, [70.967, 'dig', 2], [81.233, 'slant', 8], [110, 'release', 0]],
};
const which = process.argv[2] && process.argv[2] !== 'all' ? [process.argv[2]] : Object.keys(plans), fps = +(process.argv[3] || 30);
if (process.argv[1].endsWith('cheats.mjs')) for (const n of which) {
  const s = L.createGame(L.level, L.cells), pl = plans[n], said = []; let i = 0, quiet = 0;
  while (!s.over && s.time < 400 && quiet < 20) { while (i < pl.length && s.time >= pl[i][0] - 0.01) { const [t, j, id] = pl[i++], b = s.lems[id], at = Math.round(b.x) + ',' + Math.round(b.y) + (b.dir > 0 ? ' walking right' : ' walking left'); const ok = j === 'release' ? L.release(s, b) : L.give(s, b, j); said.push(`   ${s.time.toFixed(1)} s ${j} to number ${id + 1} at ${at}${ok ? '' : ' REFUSED ' + s.refusal.code}`); } L.step(s, 1 / fps); quiet = s.stuck ? quiet + 1 / fps : 0; }
  console.log(`${n}: home ${s.home}, lost ${s.lost}, ${s.time.toFixed(0)} s, left in the tray ${JSON.stringify(Object.fromEntries(Object.entries(s.counts).filter((e) => e[1])))}`); console.log(said.join('\n'));
}
