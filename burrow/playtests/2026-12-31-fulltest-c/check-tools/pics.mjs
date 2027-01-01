// each of the ten levels at 390x844 with home: the start card, then the level in play after 7 seconds; and how much of what is on
// the canvas is the level's own start.jpg, put through the same view (a flat stand-in would not match it)
import fs from 'node:fs'; import path from 'node:path';
import * as C from '/home/claude/work/critter/tests/lib/messy_common.mjs';
const B = '/home/claude/work/out/messy/full26/pack', out = '/home/claude/work/out/messy/full26/C/check/D';
const env = await C.launch(B, {home: true});
for (const [i, level] of C.LEVELS.entries()) {
  const t0 = Date.now(), p = await C.openPage(env, '390x844', {level, dpr: 2, play: false}), ready = Date.now() - t0;
  const n = String(i + 1).padStart(2, '0') + '_' + level;
  await C.step(p, 0); await C.wait(600);
  await p.screenshot({path: path.join(out, n + '_card.jpg'), type: 'jpeg', quality: 85, captureBeyondViewport: false});
  await C.startPlaying(p); await C.step(p, 7); await C.wait(300);
  const S = await C.snap(p);
  await p.screenshot({path: path.join(out, n + '_play.png'), captureBeyondViewport: false});
  const m = await p.evaluate(async (level) => {
    const G = window.__demo, v = G.view, cv = document.getElementById('view'), W = cv.width, H = cv.height;
    const im = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = 'levels/' + level + '/start.jpg'; });
    const mk = () => Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas'), {width: W, height: H});
    const a = mk(), b = mk(), x = a.getContext('2d', {willReadFrequently: true}), y = b.getContext('2d', {willReadFrequently: true});
    x.drawImage(cv, 0, 0); y.setTransform(v.z, 0, 0, v.z, -v.x0 * v.z, -v.y0 * v.z); y.imageSmoothingQuality = 'high'; y.drawImage(im, 0, 0, G.level.size.w, G.level.size.h);
    const A = x.getImageData(0, 0, W, H).data, D = y.getImageData(0, 0, W, H).data; let same = 0, all = 0; const colours = new Set();
    for (let k = 0; k < A.length; k += 4 * 7) { if (!D[k + 3]) continue; all++; if (Math.abs(A[k] - D[k]) + Math.abs(A[k + 1] - D[k + 1]) + Math.abs(A[k + 2] - D[k + 2]) <= 24) same++; colours.add((A[k] >> 2) << 12 | (A[k + 1] >> 2) << 6 | A[k + 2] >> 2); }
    return {same: +(100 * same / all).toFixed(1), colours: colours.size, pic: im.naturalWidth + 'x' + im.naturalHeight, loading: {...G.loading}, title: document.querySelector('#title b').textContent, small: document.querySelector('#title small').textContent, out: G.lems.length, t: G.time};
  }, level);
  console.log(n, JSON.stringify(m), 'ready to play after ' + ready + ' ms (real time, local)', 'errors: ' + (p.log.join(' / ') || 'none'), 'card: ' + (S.dom.card?.kind ?? '-'));
  await p.shut();
}
await env.close();
