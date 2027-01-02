// Page shots of Level 15 at 390x844, density 2, each at a moment found from the game's own state; each as the whole
// screen (<name>.png) and zoomed on the action (<name>_zoom.png).  node shots.mjs <packed folder> <out folder>
import fs from 'node:fs'; import path from 'node:path';
import {launch, openPage, loadSolution, step, play, shot, zoomTo} from './lib.mjs';
const [build, out] = process.argv.slice(2).map((a) => path.resolve(a));
if (!out) { console.error('usage: node shots.mjs <packed folder> <out folder>'); process.exit(2); }
fs.mkdirSync(out, {recursive: true});
const env = await launch(build);
const errors = [], report = {};
const fresh = async (keys) => {          // keys: which of the solution's taps are given (null: all of them)
  const p = await openPage(env, '390x844', {level: 'waiting-pit'});
  await loadSolution(p, 'waiting-pit');
  if (keys) await p.evaluate((k) => { window.__sol = window.__sol.filter((s) => k.includes(s.key)); }, keys);
  return p;
};
const state = (p) => p.evaluate(() => { const G = window.__demo; return {time: +G.time.toFixed(2), home: G.home, lost: G.lost, door: +(G.door ?? 0).toFixed(2), over: !!G.over, card: G.card?.kind ?? null,
  lems: G.lems.filter((b) => b.alive).map((b) => b.id + ':' + b.state + (b.state === 'build' ? '#' + b.q : '') + (b.state === 'exit' ? '#' + b.t.toFixed(2) : '') + '@' + Math.round(b.x) + ',' + Math.round(b.y) + (b.dir > 0 ? '>' : '<'))}; });
// the whole screen, then the view moved to (x, y) at zoom z, shot, and put back
async function both(p, name, reached, at) {
  const s = await state(p); report[name] = {reached, ...s};
  console.log(name, reached ? 'reached' : 'NOT REACHED', 'time', s.time, 'home', s.home, 'lost', s.lost, 'door', s.door, s.card ? 'card ' + s.card : '', s.lems.join(' '));
  await shot(p, out + '/' + name + '.png');
  const v = await p.evaluate(() => { const G = window.__demo; return {cam: {...G.cam}, camTo: {...G.camTo}, zoomed: G.zoomed, camHold: G.camHold}; });
  await zoomTo(p, at[0], at[1], at[2] ?? 2.6); await shot(p, out + '/' + name + '_zoom.png');
  await p.evaluate((v) => { Object.assign(window.__demo, v); }, v); await step(p, 0);
}
const until = async (p, name, cond, at, max = 200) => { const r = await play(p, cond, max); await both(p, name, r === true, at); return r === true; };
const inPit = "L.filter((b) => b.state === 'walk' && b.y > 345 && b.y < 395 && b.x > 95 && b.x < 140)";

let p = await fresh();
await until(p, 'a_start', "L.length >= 3 && L[0].x > 245", [230, 345]);
await until(p, 'b_first_stair', "L.some((b) => b.state === 'build' && b.q >= 6) && L.filter((b) => b.state === 'walk' && b.dir < 0 && b.x < 320).length >= 2", [320, 365]);
await until(p, 'c_digging', "L.some((b) => b.state === 'dig' && b.x > 96 && b.x < 136 && b.y >= 348)", [125, 345, 3]);
await until(p, 'e_hole', "L.some((b) => b.state === 'fall' && b.x > 445 && b.x < 462 && b.y > 440 && b.y < 500)", [420, 450]);
await until(p, 'f_second_stair', "L.some((b) => b.state === 'build' && b.y > 540 && b.x < 345 && b.q >= 6)", [305, 545, 2.8]);
await until(p, 'd_waiting', inPit + '.length >= 3 && ' + inPit + '.map((b) => b.x).sort((a, b) => a - b).every((x, i, a) => !i || x - a[i - 1] >= 3)', [120, 355, 3]);
await until(p, 'g_tunnel', "L.some((b) => b.state === 'tunnel' && b.x >= 204)", [190, 370, 3]);
await until(p, 'h_hollow', "L.some((b) => b.state === 'walk' && b.x > 232 && b.x < 300 && b.y > 395 && b.y < 422)", [265, 390, 3]);
await until(p, 'i_way_out', "L.some((b) => b.state === 'walk' && b.dir > 0 && b.x >= 313 && b.x <= 322 && b.y > 390 && b.y < 422)", [310, 395, 3.2]);
await until(p, 'j_on_stair', "L.filter((b) => b.state === 'walk' && b.dir > 0 && b.x > 330 && b.x < 445 && b.y < 398 && b.y > 355).length >= 2", [390, 370, 2.6]);
await until(p, 'k_door', "G.door > 0.95 && L.some((b) => b.state === 'exit' && b.t > b.wave + 1.06 && b.t < b.wave + 1.16)", [165, 550, 3.2]);
errors.push(...p.log); await p.shut();

// the way out: one critter coming out, 6 units before the step (x 318), on it, and 6 past it, all close on (318, 392)
p = await fresh();
let walker = null;
for (const [name, x] of [['o_way_before', 312], ['o_way_on', 318], ['o_way_past', 324]]) {
  const r = await play(p, walker === null ? `L.some((b) => b.state === 'walk' && b.dir > 0 && b.x >= ${x} && b.x < ${x} + 2.5 && b.y > 392 && b.y < 422)` : `L.some((b) => b.id === ${walker} && b.x >= ${x})`, 120);
  walker ??= await p.evaluate((x) => window.__demo.lems.find((b) => b.alive && b.state === 'walk' && b.dir > 0 && b.x >= x && b.x < x + 2.5 && b.y > 392 && b.y < 422)?.id ?? null, x);
  await both(p, name, r === true, [318, 392, 4]);
}
errors.push(...p.log); await p.shut();

p = await fresh([]);
await until(p, 'l_no_taps_water', "G.lems.some((b) => b.state === 'dead' && b.how === 'water')", [395, 390]);
errors.push(...p.log); await p.shut();

p = await fresh(['build1']);
let who = null;
for (const h of [380, 450, 520, 600]) {
  const r = await play(p, who === null ? `L.some((b) => b.state === 'fall' && b.x > 28 && b.x < 72 && b.y >= ${h} && b.y < ${h + 12})` : `L.some((b) => b.state === 'fall' && b.id === ${who} && b.y >= ${h})`, 60);
  who ??= await p.evaluate((h) => window.__demo.lems.find((b) => b.alive && b.state === 'fall' && b.x < 72 && b.y >= h)?.id ?? null, h);
  await both(p, 'm_shaft_' + h, r === true, [70, h - 15, 2.6]);
}
errors.push(...p.log); await p.shut();

// n: the ten carry all nine coats; with all of them out, stand them in the hollow, then in the cave over the hill (positions set by hand, clock stopped)
p = await fresh();
const out10 = await play(p, "L.length >= 10", 40);
const stand = (pts) => p.evaluate((pts) => { window.__demo.lems.filter((b) => b.alive).forEach((b, i) => { const [x, y] = pts[i]; Object.assign(b, {x, y: y + b.lane * 1.5, state: 'walk', dir: 1, turn: 0, land: 0, born: undefined, t: 0, ph: 0.1 * i}); }); }, pts);
// the seventh out wears a coat the first already has: he waits over the hill, so that the nine others have more room
await stand([...Array(10)].map((_, i) => { if (i === 6) return [120, 330]; const x = 219 + (i - (i > 6)) * 11.7; return [x, 420 - (x - 214) * 11 / 96]; })); await step(p, 0);
await both(p, 'n_coats_hollow', out10 === true, [267, 395, 3.6]);
await stand([...Array(10)].map((_, i) => [78 + i * 14, 330])); await step(p, 0);
await both(p, 'n_coats_hill', out10 === true, [141, 310, 2.5]);
errors.push(...p.log); await p.shut();
fs.writeFileSync(out + '/moments.json', JSON.stringify(report, null, 1));
console.log('not reached:', Object.keys(report).filter((k) => !report[k].reached).join(' ') || 'none');
console.log('page errors', JSON.stringify(errors));
await env.close();
