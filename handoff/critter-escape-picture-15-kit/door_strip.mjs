// One critter going in, every 1/30 s from t=1.05, zoomed on the door (the kit's shots_door.mjs), for Level 15 and Level 7.
// node door_strip.mjs <packed folder> <out folder> [tag]    frames <tag|l15>_NN.png and l7_NN.png; then strip.py <out folder>
import fs from 'node:fs'; import path from 'node:path';
import {launch, openPage, loadSolution, step, play, shot, zoomTo} from './lib.mjs';
const [build, out] = process.argv.slice(2, 4).map((a) => path.resolve(a));
const tag15 = process.argv[4] ?? 'l15';
fs.mkdirSync(out, {recursive: true});
// coats as the page gives them (engine/view.js COATS, by the level's place in the list); 5, 8 and 9 are the little ones
const view = fs.readFileSync('/home/claude/work/critter/engine/view.js', 'utf8');
const COATS = new Function('return ' + /const COATS = (\[[\s\S]*?\n\s*\]);/.exec(view)[1])();
const {LEVELS} = await import('/home/claude/work/critter/engine/levels.js');
const env = await launch(build);
for (const [level, tag] of [['waiting-pit', tag15], ['hold-the-line', 'l7']]) {
  const row = COATS[LEVELS.indexOf(level) % COATS.length];
  const p = await openPage(env, '390x844', {level});
  await loadSolution(p, level);
  await p.evaluate((r) => { window.__coat = r; }, row);
  const who = `b.state === 'exit' && !b.wave && b.t >= 0.8 && b.t < 1.0 && ![5,8,9].includes(window.__coat[b.id % 10])`;
  // Level 7's solution has a guard to be sent on again ("release"); leaving him at the lip does not matter here
  await p.evaluate(() => { window.__sol = window.__sol.filter((s) => !s.release); });
  const ok = await play(p, `L.some((b) => ${who})`, 220);
  if (ok !== true) { console.log(tag, 'NOT REACHED', await p.evaluate(() => JSON.stringify(window.__demo.lems.map((b) => [b.id, b.state, b.x | 0, b.y | 0])))); await p.shut(); continue; }
  const w = await p.evaluate((src) => { const f = new Function('b', 'return ' + src), G = window.__demo, b = G.lems.find((b) => b.alive && f(b)); return {id: b.id, lane: b.lane, x: b.x, y: b.y, door: G.level.door, D: G.level.doorway, w: G.level.wayIn}; }, who);
  console.log(tag, JSON.stringify(w));
  // the others are taken off the level, so that nothing stands in front of the one going in
  await p.evaluate((id) => { const G = window.__demo; for (let i = G.lems.length - 1; i >= 0; i--) if (G.lems[i].id !== id) G.lems.splice(i, 1); G.parting.length = 0; G.spawned = G.level.total; }, w.id);
  await zoomTo(p, w.door.x - 8, w.door.y - 20, 3.2);
  const box = [w.door.x - 26, w.door.y - 40, 52, 52];
  for (let k = 0; k <= 10; k++) {
    const t = await p.evaluate((id) => window.__demo.parting.find((q) => q.b.id === id)?.t ?? window.__demo.lems.find((b) => b.id === id)?.t, w.id);
    const want = 1.05 + k / 30;
    if (want > t) await step(p, want - t);
    await zoomTo(p, w.door.x - 8, w.door.y - 20, 3.2);
    await shot(p, out + '/' + tag + '_' + String(k).padStart(2, '0') + '.png', box);
  }
  console.log(tag, 'page errors', JSON.stringify(p.log)); await p.shut();
}
await env.close();
