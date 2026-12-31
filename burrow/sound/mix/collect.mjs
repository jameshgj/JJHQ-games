// The sounds and tune layers the page lists for each level's own solution (the demo), 40 s, under ?qa=1
import {launch, open, press} from '/home/claude/work/out/p25/e/reg/lib.mjs'; import fs from 'node:fs';
const env = await launch('/home/claude/work/out/preview_ten_h');
async function run(level, pause) {
  const p = await open(env, [390, 844], 'qa=1&level=' + level);
  await press(p, '#cardA');
  await p.evaluate(() => {
    const G = window.__demo; window.__r = {ev: [], mus: [], i: 0, last: null};
    window.__r.start = G.sounds.at(-1).at; window.__showMe(); window.__qaStep(0);
    window.__r.n = G.sounds.length; window.__r.mus.push([0, G.music.layer, G.music.on]); window.__r.last = G.music.layer + G.music.on;
    window.__go = (to) => {
      const R = window.__r, cv = document.getElementById('view');
      const take = () => {
        for (; R.n < G.sounds.length; R.n++) {
          const s = G.sounds[R.n], b = s.id === null ? null : G.lems.find((x) => x.id === s.id);
          const pan = b && G.view ? Math.max(-1, Math.min(1, (b.x - G.view.x0) * G.view.z / cv.width * 2 - 1)) : 0;
          R.ev.push({t: +(s.at - R.start).toFixed(3), event: s.event, id: s.id, n: s.n, pan: +pan.toFixed(3)});
        }
        const k = G.music.layer + G.music.on;
        if (k !== R.last) { R.mus.push([+(R.i / 30).toFixed(3), G.music.layer, G.music.on]); R.last = k; }
      };
      take();
      while (R.i < to) { window.__qaStep(1 / 30); R.i++; take(); }
    };
  });
  if (pause) {
    await p.evaluate(() => window.__go(300)); await p.click('#pause');
    await p.evaluate(() => window.__go(450)); await p.click('#resume');
  }
  const r = await p.evaluate(() => { window.__go(1200); const G = window.__demo; return {ev: window.__r.ev, mus: window.__r.mus, home: G.home, over: G.over, time: G.time, card: document.getElementById('card').dataset.kind ?? null}; });
  await p.done(); return r;
}
const out = {};
for (const [k, l, pz] of [['L1', 'dig-down'], ['L5', 'level1'], ['L7', 'hold-the-line'], ['L1p', 'dig-down', true]]) {
  out[k] = await run(l, pz);
  const r = out[k], by = r.ev.reduce((o, x) => (o[x.event] = (o[x.event] ?? 0) + 1, o), {});
  console.log(k, r.ev.length, JSON.stringify(by), 'music', JSON.stringify(r.mus), 'home', r.home, 'over', r.over, r.card);
}
console.log('errors', env.errs.slice(0, 3));
fs.writeFileSync('events.json', JSON.stringify(out));
await env.close();
