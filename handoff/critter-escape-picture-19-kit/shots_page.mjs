// node shots_page.mjs <pack> <out folder> [shot-group ...]   groups: play fall coats (all if none)
// 390x844 phone at twice the density. Every shot is found from the game's state; each once as the page shows it (<name>.png) and once zoomed (<name>_zoom.png).
import fs from 'node:fs';
import {launch, openPage, step, snap, loadSolution, wait as C_wait} from '/home/claude/work/out/pic19/wt/burrow/game/tests/lib/messy_common.mjs';
import {releaseGuard, endUp} from '/home/claude/work/out/pic19/wt/burrow/game/tests/lib/messy_play.mjs';
const [build, out, ...only] = process.argv.slice(2);
const want = (g) => (only.length ? only.includes(g) : g !== 'end');
fs.mkdirSync(out, {recursive: true});
const env = await launch(build);
const errors = [], missed = [], meta = {};
const LV = 'long-winter';
const fresh = async (sol = true) => { const p = await openPage(env, '390x844', {level: LV}); await loadSolution(p, LV); if (!sol) await p.evaluate(() => { window.__sol = []; }); return p; };
// run until cond (an expression of G and L), giving the solution's jobs the moment they are due; the guard is sent walking by two real taps
const play = async (p, cond, max = 200) => {
  for (let guard = 0; guard < 20; guard++) {
    const r = await p.evaluate((src, max) => {
      const G = window.__demo, f = new Function('G', 'L', 'return (' + src + ')'), inc = 1 / 30;
      for (;;) {
        const L = G.lems.filter((b) => b.alive);
        if (f(G, L)) return {ok: true};
        if (G.time > max || G.over) return {ok: false};
        for (const s of window.__sol) {
          if (window.__done[s.key]) continue;
          const b = L.find((x) => (!s.release || x.state === 'guard') && x.state !== 'dead' && s.when(x, G));
          if (!b) continue;
          if (s.release) return {release: b.id, key: s.key};
          G.job = s.job; const given = window.__give(b, s.job); G.job = null;
          if (given) { window.__done[s.key] = true; (window.__gave ??= []).push(s.key + ' #' + b.id + ' t ' + G.time.toFixed(2)); }
        }
        window.__qaStep(inc);
      }
    }, cond, max);
    if (r.release === undefined) return r.ok;
    const cam = await view(p);
    const ok = await releaseGuard(p, r.release);
    await p.evaluate((k) => { window.__done[k] = true; }, r.key);
    const S = await snap(p);
    console.log('release: guard #' + r.release + (ok ? ' sent walking' : ' NOT released') + ' by two taps, t ' + S.time.toFixed(2));
    await p.evaluate(() => { const G = window.__demo; G.chosen = null; G.job = null; });
    await restore(p, cam);
  }
  return false;
};
const view = (p) => p.evaluate(() => { const G = window.__demo; return {cam: {...G.cam}, camTo: {...G.camTo}, zoomed: G.zoomed, camHold: G.camHold}; });
const restore = async (p, v) => { await p.evaluate((v) => { Object.assign(window.__demo, v); }, v); await step(p, 0); };
const zoomTo = async (p, x, y, z) => { await p.evaluate((x, y, z) => { const G = window.__demo; G.zoomed = true; G.camHold = 1e9; G.intro = null; G.cam = {x, y, z}; G.camTo = {x, y, z}; }, x, y, z); await step(p, 0); };
const info = async (p, name) => { const S = await snap(p); console.log(name, 'time', S.time.toFixed(2), 'home', S.home, 'lost', S.lost, 'states', JSON.stringify(S.lems.map((b) => [b.id, b.state, Math.round(b.x), Math.round(b.y), b.dir > 0 ? 'R' : 'L']))); meta[name] = {time: +S.time.toFixed(2), home: S.home, lost: S.lost}; return S; };
const both = async (p, name, z) => {
  await info(p, name);
  await p.screenshot({path: out + '/' + name + '.png'});
  if (z) { const v = await view(p); await zoomTo(p, z[0], z[1], z[2] ?? 2.6); const S = await snap(p); meta[name].view = S.view; await p.screenshot({path: out + '/' + name + '_zoom.png'}); await restore(p, v); }
};
const shoot = async (p, name, cond, z, max) => { if (await play(p, cond, max)) await both(p, name, z); else { missed.push(name); console.log(name, 'NOT REACHED'); await info(p, name + ' (state when given up)'); } };

if (want('end')) {
  const p = await fresh(); await play(p, 'G.over'); const up = await endUp(p, 12); await C_wait(2000); await step(p, 0.5); await C_wait(1000); await both(p, 'l_end'); console.log('end card visible', up); errors.push(...p.log); await p.shut();
}
if (want('play')) {
  const p = await fresh();
  const id0 = 'L.find((b) => b.id === 0)';
  await shoot(p, 'a_start', 'L.length >= 3', [80, 272]);
  await shoot(p, 'b_glide_1', 'L.some((b) => b.id === 0 && b.state === "fall" && b.y >= 440)', [342, 440]);
  await shoot(p, 'b_glide_2', 'L.some((b) => b.id === 0 && b.state === "fall" && b.y >= 530)', [342, 530]);
  await shoot(p, 'c_pit', 'L.filter((b) => b.state === "walk" && b.x >= 180 && b.x <= 240 && b.y >= 315 && b.y <= 348).length >= 8', [205, 315]);
  await shoot(p, 'd_build', `${id0}?.state === "build" && ${id0}.x <= 335`, [385, 555]);
  await shoot(p, 'e_stairs', `${id0}?.state === "walk" && ${id0}.dir < 0 && Math.abs(${id0}.y - 570) < 3 && ${id0}.x <= 260`, [320, 535]);
  await shoot(p, 'f_slant', `${id0}?.state === "fall" && ${id0}.x < 170 && ${id0}.y >= 576 && ${id0}.y <= 600`, [145, 580]);
  await shoot(p, 'g_low_way', `${id0}?.state === "walk" && Math.abs(${id0}.y - 616) < 3 && ${id0}.x >= 160 && ${id0}.x <= 200`, [165, 600]);
  await shoot(p, 'h_guard', `${id0}?.state === "guard"`, [290, 625]);
  await shoot(p, 'i_band_1', 'L.some((b) => b.id > 0 && b.state === "fall" && b.x > 320 && b.y >= 440 && b.y <= 500) && L.some((b) => b.id > 0 && b.state === "walk" && b.x >= 270 && b.x <= 395 && b.y > 512 && b.y < 565)', [345, 490]);
  await shoot(p, 'i_band_2', 'L.filter((b) => b.id > 0 && b.state === "walk" && b.y > 505 && b.y <= 575 && b.x < 400).length >= 5 && L.some((b) => b.id > 0 && Math.abs(b.y - 570) < 3)', [300, 540]);
  await shoot(p, 'j_turned', 'L.filter((b) => b.state === "walk" && b.dir < 0 && Math.abs(b.y - 644) < 3 && b.x > 100 && b.x < 280).length >= 3', [200, 625]);
  await shoot(p, 'k1_door_jump', 'L.some((b) => b.state === "exit" && b.t > 0.3 && b.t < 0.45)', [64, 620, 3]);
  await shoot(p, 'k2_door_open', 'L.some((b) => b.state === "exit" && b.t > 0.95 && b.t < 1.05)', [64, 620, 3]);
  // the end card
  await play(p, 'G.over');
  const up = await endUp(p, 12);
  await C_wait(2000); await step(p, 0.5); await C_wait(1000);
  await both(p, 'l_end');
  const E = await snap(p); console.log('end card visible', up, JSON.stringify(E.dom.end), 'over', E.over, 'taps given', JSON.stringify(await p.evaluate(() => window.__gave)));
  errors.push(...p.log); await p.shut();
}
if (want('fall')) {
  const p = await fresh(false);
  for (const h of [430, 480, 540, 595]) await shoot(p, 'm_fall_' + h, `L.some((b) => b.state === "fall" && b.x > 320 && b.y >= ${h} && b.y < ${h + 14})`, [355, h - 20], 60);
  errors.push(...p.log); await p.shut();
}
if (want('coats')) {
  const p = await fresh(false);
  const ok = await play(p, 'L.length >= 10', 40); await info(p, 'coats: ten out ' + ok);
  const row = (n, x0, x1, y) => Array.from({length: n}, (_, i) => [x0 + (x1 - x0) * i / (n - 1), y]);
  for (const [name, spots, z] of [
    ['n_coats_cleft', [...row(5, 352, 428, 420), ...row(5, 352, 428, 510)], [390, 465, 2.8]],
    ['n_coats_gallery_1', [...row(5, 216, 332, 570), ...row(5, 70, 140, 290)], [274, 555, 2.8]],
    ['n_coats_gallery_2', [...row(5, 70, 140, 290), ...row(5, 216, 332, 570)], [274, 555, 2.8]],
    ['n_coats_passage', [...row(5, 96, 212, 644), ...row(5, 236, 332, 644)], [214, 628, 1.55]],
    ['n_coats_hollow', [...row(5, 348, 412, 674), ...row(5, 348, 412, 704)], [380, 678, 3]]]) {
    await p.evaluate((spots) => { const G = window.__demo; G.lems.filter((b) => b.alive).forEach((b, i) => { Object.assign(b, {x: spots[i][0], y: spots[i][1] + b.lane * 1.5, state: 'walk', dir: 1, turn: 0, land: 0, fall: 0, glide: false, born: undefined, t: 0, ph: 0.1 * i}); }); }, spots);
    await step(p, 0); await both(p, name, z);
    console.log(name, 'coats drawn', JSON.stringify(await p.evaluate(() => window.__demo.drawn.coats.map((c) => c.coat).sort())));
  }
  errors.push(...p.log); await p.shut();
}
fs.writeFileSync(out + '/shots_' + (only.join('_') || 'all') + '.json', JSON.stringify(meta, null, 1));
console.log('not reached', JSON.stringify(missed));
console.log('errors', JSON.stringify(errors));
await env.close();
