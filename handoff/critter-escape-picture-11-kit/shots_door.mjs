// one critter going in, every 1/30 s from t=1.05, zoomed on the door. node shots_door.mjs <pack> <level> <tag>
import fs from 'node:fs';
import {launch, openPage, loadSolution, step, play, shot, zoomTo, R} from './lib.mjs';
const [build, level, tag] = process.argv.slice(2);
const out = R + '/shots/door'; fs.mkdirSync(out, {recursive: true});
const env = await launch(build);
const p = await openPage(env, '390x844', {level});
await loadSolution(p, level);
const cond = `L.some((b) => b.state === 'exit' && !b.wave && b.t >= 0.8 && b.t < 1.0 && ![5,8,9].includes(window.__coat[b.id]))`;
const ROW = {'break-the-fall': [5,8,1,4,9,2,3,7,6,1], 'long-way-round': [6,3,8,1,9,7,5,4,9,2], 'hold-the-line': [7,8,9,3,5,6,2,1,4,7]};
await p.evaluate((r) => { window.__coat = r; }, ROW[level]);
const ok = await play(p, cond, 200);
if (ok !== true) { console.log('not reached', ok, await p.evaluate(() => JSON.stringify(window.__demo.lems.map((b) => [b.id, b.state, b.x | 0, b.y | 0])))); await env.close(); process.exit(1); }
const who = await p.evaluate(() => { const b = window.__demo.lems.find((b) => b.alive && b.state === 'exit' && !b.wave && b.t >= 0.8 && b.t < 1.0 && ![5,8,9].includes(window.__coat[b.id])); return {id: b.id, lane: b.lane, x: b.x, y: b.y, door: window.__demo.level.door, D: window.__demo.level.doorway, w: window.__demo.level.wayIn}; });
console.log(tag, JSON.stringify(who));
// the others are taken off the level, so that nothing stands in front of the one going in
await p.evaluate((id) => { const G = window.__demo; for (let i = G.lems.length - 1; i >= 0; i--) if (G.lems[i].id !== id) G.lems.splice(i, 1); G.parting.length = 0; G.spawned = G.level.total; }, who.id);
await zoomTo(p, who.door.x - 8, who.door.y - 20, 3.2);
const box = [who.door.x - 26, who.door.y - 40, 52, 52];
for (let k = 0; k <= 10; k++) {
  const t = await p.evaluate((id) => window.__demo.parting.find((q) => q.b.id === id)?.t ?? window.__demo.lems.find((b) => b.id === id).t, who.id);
  const want = 1.05 + k / 30;
  if (want > t) await step(p, want - t);
  await zoomTo(p, who.door.x - 8, who.door.y - 20, 3.2);
  await shot(p, out + '/' + tag + '_' + String(k).padStart(2, '0') + '.png', box);
}
console.log('errors', JSON.stringify(p.log));
await env.close();
