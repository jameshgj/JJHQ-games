import {launch, openPage, loadSolution, step, play, shot, zoomTo, R} from './lib.mjs';
const env = await launch(R + '/pack'); const out = R + '/shots/page';
for (const part of [0, 1]) {
  const p = await openPage(env, '390x844', {level: 'break-the-fall'}); await loadSolution(p, 'break-the-fall'); await p.evaluate(() => { window.__sol = []; });
  await play(p, 'L.length >= 10', 30);
  await p.evaluate((part) => { const G = window.__demo; let n = 0; G.lems.filter((b) => b.alive).forEach((b, i) => { const here = Math.floor(i / 5) === part;
    Object.assign(b, {x: here ? 394 + (i % 5) * 19 : 20 + i * 12, y: here ? 566 + b.lane * 1.5 : 380, state: 'walk', dir: 1, turn: 0, land: 0, born: undefined, t: 0, ph: 0.1 * i}); }); }, part);
  await step(p, 0); await zoomTo(p, 428, 555, 3.2); await shot(p, out + '/h_trees_' + part + '.png', [380, 515, 100, 75]);
  console.log('errors', JSON.stringify(p.log)); await p.shut();
}
await env.close();
