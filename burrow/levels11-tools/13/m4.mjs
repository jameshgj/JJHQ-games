// item 4: one Build only, on the ground, either way, at any x in steps of 0.5
import {play, guard, up} from './lib.mjs';
for (const G of [370, null]) for (const fps of [20, 30, 60]) for (const dir of [-1, 1]) {
  let n = 0; const wins = [];
  for (let x = 0; x <= 480; x += 0.5) {
    const a = {job: 'build', after: [], when: (b) => b.dir === dir && up(b) < 2 && (dir < 0 ? b.x <= x && b.x > x - 1.25 : b.x >= x && b.x < x + 1.25)};
    const r = play(G ? [guard(G), a] : [a], {limit: 160, dt: 1 / fps});
    const l = r.log.find((e) => e.job === 'build'); if (!l || l.ok !== 1) continue;
    n++; if (r.home) wins.push(x + ':' + r.home);
  }
  console.log(`guard ${G ?? 'none'} fps ${fps} ${dir < 0 ? 'left' : 'right'}: builds given ${n}, bring anybody home ${wins.length} ${wins.slice(0, 20).join(' ')}`);
}
