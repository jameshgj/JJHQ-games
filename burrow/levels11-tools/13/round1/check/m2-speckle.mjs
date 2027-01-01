import {play, brief, showTaps} from './lib.mjs';
const G = {job: 'guard', id: 0, x: 300, dir: 1};
const near = (x, lo, hi, w = 0.45) => (s) => s.lems.find((b) => b.alive && b.state === 'walk' && !(b.turn > 0) && b.dir < 0 && b.y >= lo && b.y <= hi && Math.abs(b.x - x) < w) ?? null;
const look = (x1, d) => {
  const ends = []; let track = null; const path = [];
  const r = play([G, {job: 'build', pick: near(x1, 520, 520)}, {job: 'build', pick: (s) => s.lems.some((o) => o.state === 'build') ? null : near(x1 - d, 400, 519.5)(s)}],
    {until: 150, onStep: (s) => {
      for (const b of s.lems) { const k = b.id; const was = ends[k]; if (b.state === 'walk' && b.x < 100 && b.y < 500) ends[k] = {x: b.x, y: b.y, dir: b.dir};
        else if (was && b.state === 'fall') { path.push(`#${k + 1} at ${was.x.toFixed(1)},${was.y} falls`); ends[k] = null; }
        if (was && b.state === 'walk' && was.dir < 0 && b.dir > 0) path.push(`#${k + 1} turns at ${b.x.toFixed(1)},${b.y}`); }
    }});
  const {stair} = r.state.grid; let top = null, left = null;
  for (let x = 60; x < 100 && left === null; x++) for (let y = 460; y < 500; y++) if (stair[y * 480 + x]) { left = x; top = y; break; }
  console.log(`x1 ${x1} x2 ${r.given[2]?.x}: ${brief(r)} | the stair's last piece begins at column ${left}, top ${top}; columns of crack to the rock: ${left - 70}; lip 473, ${top - 473} up | ${[...new Set(path)].slice(0, 4).join('; ')}`);
  return r;
};
for (let d = 2; d <= 60; d += 2) look(206, d);
