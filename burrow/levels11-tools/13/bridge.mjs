// no Guard: a Build to a right-going walker at the end of the passage, then the demo's two places. Which starts work?
import {play, up, ROOT} from './lib.mjs';
for (const fps of [20, 30, 60]) {
  const by = {}; 
  for (let x = 380; x <= 430; x += 0.5) {
    const plan = [{job: 'build', when: (b) => b.dir > 0 && b.x >= x && b.x < x + 1.25 && up(b) < 2},
      {job: 'build', when: (b) => b.dir < 0 && b.x <= 240 && b.x > 237 && up(b) < 2},
      {job: 'build', when: (b, s) => b.dir < 0 && b.x <= 160 && b.x > 100 && up(b) >= 18 && !s.lems.some((l) => l.state === 'build')}];
    const r = play(plan, {limit: 200, dt: 1 / fps}); if (r.log[0]?.ok !== 1) continue;
    const k = r.home + ' home' + (r.log.filter((l) => l.ok === 1).length < 3 ? ' (not all three given)' : ''); (by[k] ||= []).push(x);
  }
  console.log('fps', fps, Object.entries(by).map(([k, v]) => `${k}: x ${v[0]}..${v.at(-1)} (${v.length})`).join('; '));
}
