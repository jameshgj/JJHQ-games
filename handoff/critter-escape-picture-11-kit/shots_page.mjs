import fs from 'node:fs';
import {launch, openPage, loadSolution, step, play, shot, zoomTo, snap, R} from './lib.mjs';
const build = process.argv[2] ?? R + '/pack';
const out = R + '/shots/page'; fs.mkdirSync(out, {recursive: true});
const env = await launch(build);
const errors = [];
const fresh = async (sol = true) => { const p = await openPage(env, '390x844', {level: 'break-the-fall'}); await loadSolution(p, 'break-the-fall'); if (!sol) await p.evaluate(() => { window.__sol = []; }); return p; };
const until = async (p, name, cond, max = 200) => { const r = await play(p, cond, max); const S = await snap(p); console.log(name, r, 'time', S.time.toFixed(2), 'home', S.home, 'lost', S.lost, JSON.stringify(S.lems.map((b) => [b.id, b.state, Math.round(b.x), Math.round(b.y), b.dir]))); return r === true; };
const both = async (p, name, z) => { await shot(p, out + '/' + name + '.png'); if (z) { const v = await p.evaluate(() => { const G = window.__demo; return {cam: {...G.cam}, camTo: {...G.camTo}, zoomed: G.zoomed, camHold: G.camHold}; });
  await zoomTo(p, z[0], z[1], z[2] ?? 2.6); await shot(p, out + '/' + name + '_zoom.png'); await p.evaluate((v) => { Object.assign(window.__demo, v); }, v); await step(p, 0); } };

let p = await fresh();
await until(p, 'a', 'L.length >= 2'); await both(p, 'a_start', [200, 370]);
await until(p, 'b', "L.some((b) => b.state === 'guard') && L.some((b) => b.state === 'walk' && b.dir < 0 && b.y < 384 && b.x > 290 && b.x < 345)"); await both(p, 'b_guard', [330, 380]);
await until(p, 'c1', "L.some((b) => b.state === 'slant' && b.t > 0.9)"); await both(p, 'c1_cutting', [240, 420]);
await until(p, 'c2', "L.some((b) => b.state === 'walk' && b.y > 497 && b.y < 503 && b.x < 380)"); await both(p, 'c2_slope_open', [230, 440]);
await until(p, 'd', "L.filter((b) => b.y > 495 && b.y < 505 && b.x < 380).length >= 3 && L.some((b) => b.y > 495 && b.y < 505 && b.dir > 0 && b.x > 370 && b.x < 381)"); await both(p, 'd_cave', [320, 480]);
await until(p, 'e', "L.some((b) => b.state === 'fall' && b.x > 378 && b.y > 548 && b.y < 590)"); await both(p, 'e_fall', [400, 550]);
await until(p, 'f1', "L.some((b) => b.state === 'exit' && b.t > 0.3 && b.t < 0.45)"); await both(p, 'f1_door_jump', [425, 595, 3]);
await until(p, 'f2', "L.some((b) => b.state === 'exit' && b.t > 0.95 && b.t < 1.05)"); await both(p, 'f2_door_open', [425, 595, 3]);
errors.push(...p.log); await p.shut();

p = await fresh(false);
for (const h of [415, 470, 535, 598]) { await until(p, 'g' + h, `L.some((b) => b.state === 'fall' && b.x > 378 && b.y >= ${h} && b.y < ${h + 14})`); await both(p, 'g_fall_' + h, [405, h - 20]);
  await p.evaluate(() => { window.__first ??= window.__demo.lems.find((b) => b.alive && b.state === 'fall')?.id; }); }
errors.push(...p.log); await p.shut();

// h: the ten of this level carry all nine coats; stand them against the sky and against the trees (positions set by hand, clock stopped)
p = await fresh(false);
await until(p, 'h', 'L.length >= 10', 30);
for (const [name, cols, x0, y0, dx, dy, z] of [['h_coats_sky', 5, 392, 250, 18, 42, [428, 270, 3.2]], ['h_coats_trees', 5, 392, 540, 18, 36, [428, 555, 3.2]]]) {
  await p.evaluate((cols, x0, y0, dx, dy) => { const G = window.__demo; G.lems.filter((b) => b.alive).forEach((b, i) => { Object.assign(b, {x: x0 + (i % cols) * dx, y: y0 + Math.floor(i / cols) * dy + b.lane * 1.5, state: 'walk', dir: 1, turn: 0, land: 0, born: undefined, t: 0, ph: 0.1 * i}); }); }, cols, x0, y0, dx, dy);
  await step(p, 0); await both(p, name, z);
}
errors.push(...p.log);
console.log('errors', JSON.stringify(errors));
await env.close();
