// For Turn Back: give the one Slant at every spot and in both walking directions, and see how the level ends.
// usage: node probe.mjs <critter dir> [level]
import fs from 'node:fs'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
const root = path.resolve(process.argv[2]), name = process.argv[3] || 'turn-back';
const R = await import(pathToFileURL(path.join(root, 'engine/rules.js')).href);
const level = JSON.parse(fs.readFileSync(path.join(root, 'levels', name, 'level.json'), 'utf8'));
const cells = new Uint8Array(fs.readFileSync(path.join(root, 'levels', name, 'mask.bin')));
const FRAME = 1 / 30;
function run(dir, x0, x1, withGuard) {
  const s = R.createGame(level, cells); let slanter = null, guard = null, refusal = null, t = 0, released = false;
  while (!s.over && s.time < 240) {
    if (withGuard && !guard) { const b = s.lems.find((l) => l.alive && l.id === 0 && l.state === 'walk' && l.y < 370 && l.dir > 0 && l.x > 350); if (b && R.give(s, b, 'guard')) guard = b; }
    if (!slanter && !refusal) {
      const b = s.lems.find((l) => l.alive && l.state === 'walk' && l.y < 370 && l.dir === dir && l.x >= x0 && l.x < x1 && l !== guard);
      if (b) { if (R.give(s, b, 'slant')) slanter = {b, x: b.x, y: b.y}; else refusal = s.refusal?.text || 'refused'; }
    }
    if (s.guardsOnly && !released) { for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b); released = true; }
    if (s.stuck && s.time > 60) break;
    R.step(s, FRAME);
  }
  const b = slanter?.b;
  return {home: s.home, lost: s.lost, stuck: !!s.stuck, over: s.over, t: Math.round(s.time), given: slanter ? [Math.round(slanter.x), Math.round(slanter.y)] : null, refusal,
          slanterEnd: b ? [b.state, Math.round(b.x), Math.round(b.y), b.alive] : null};
}
console.log('level', name, 'jobs', JSON.stringify(level.jobs), 'spawn', JSON.stringify(level.spawn), 'door', JSON.stringify(level.door));
for (const dir of [1, -1]) for (let x = 190; x < 380; x += 10) {
  const r = run(dir, x, x + 10, true);
  if (!r.given && !r.refusal) continue;
  console.log((dir > 0 ? 'walking right' : 'walking left ') + ' x ' + x + '-' + (x + 10), JSON.stringify(r));
}
