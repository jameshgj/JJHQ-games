// style 3 effects played warm, tune B's scale set: loudest 100 ms (as out/sound/report.py), mean over 5 random seeds
//   node trim.mjs moments | fit | check
import {createRequire} from 'module'; import fs from 'fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const FILE = '/home/claude/work/critter/engine/sound.js';
const read = (f) => fs.readFileSync(f, 'utf8');
const EV = ['out','job_guard','job_dig','job_tunnel','job_slant','job_glide','job_build','dig','tunnel','slant','build','glide','fall','land','land_hard','turned','guard_walk','refused','home','pass','lost','toomany','stuck','win10','win8','button','play','pause','speed'];
const board = Object.fromEntries(read('/home/claude/work/out/sound/measure.md').split('## Style 3')[1].split('## Tunes')[0].split('\n').filter((l) => EV.includes(l.split('|')[1]?.trim())).map((l) => { const c = l.split('|').map((x) => x.trim()); return [c[1], +c[4]]; }));
const row3 = (src) => src.match(/\{out:-[^}]*button:[^}]*\}\];/g).at(-1).slice(0, -2);
const trims = (src) => Object.fromEntries(row3(src).slice(1, -1).split(',').map((p) => { const [k, v] = p.split(':'); return [k, +v]; }));
const withTrims = (src, t) => src.replace(row3(src), '{' + row3(src).slice(1, -1).split(',').map((p) => { const k = p.split(':')[0]; return k + ':' + t[k].toFixed(1); }).join(',') + '}');
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});
async function measure(src, events, T, seeds = [7, 11, 23, 41, 97]) {
  const p = await b.newPage(); await p.setContent('<p>'); await p.addScriptTag({content: src.replace(/export\s*\{Sound\};?/, '')});
  const r = await p.evaluate(async (EV, T, seeds) => {
    const f = (x, B, A) => { const y = new Float64Array(x.length); for (let i = 0; i < x.length; i++) y[i] = B[0] * x[i] + B[1] * (x[i-1] || 0) + B[2] * (x[i-2] || 0) - A[1] * (y[i-1] || 0) - A[2] * (y[i-2] || 0); return y; };
    const out = {};
    for (const ev of EV) {
      const all = [];
      for (const seed of seeds) {
        let s = seed; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; Math.random = rnd;
        const c = new OfflineAudioContext(1, 44100 * (T + 2.5), 44100);
        Sound.setStyle(3); Sound.ambience(false); Sound.music(null); Sound.unlock(c); Sound.music('B'); Sound.music(null, {fade: 0.0001});
        const go = () => { s = seed * 1009 + 5; rnd(); rnd(); rnd(); Sound.play(ev, {id: 2, n: 0}); };
        if (T) c.suspend(T).then(() => { go(); c.resume(); }); else go();
        const d = (await c.startRendering()).getChannelData(0).subarray(Math.floor(44100 * Math.max(0, T - 0.1)));
        let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v));
        const y = f(f(d, [1.5309, -2.6510, 1.1691], [1, -1.6636, 0.7125]), [1, -2, 1], [1, -1.98917, 0.98920]);
        let sum = 0, best = 0; for (let i = 0; i < y.length; i++) { sum += y[i] * y[i]; if (i >= 4410) sum -= y[i-4410] * y[i-4410]; best = Math.max(best, sum / 4410); }
        all.push([-0.691 + 10 * Math.log10(best), 20 * Math.log10(pk)]);
      }
      const m = (k) => all.reduce((a, x) => a + x[k], 0) / all.length;
      out[ev] = {loud: m(0), peak: m(1), lo: Math.min(...all.map((x) => x[0])), hi: Math.max(...all.map((x) => x[0]))};
    }
    return out;
  }, events, T, seeds);
  await p.close(); return r;
}
const mode = process.argv[2];
const before = read('before/sound.js');
if (mode === 'moments') {
  const src = read(FILE);
  for (const T of [1, 5, 20]) { const r = await measure(src, ['button', 'dig', 'out'], T); console.log('t=' + T, Object.entries(r).map(([k, v]) => `${k} loud ${v.loud.toFixed(2)} peak ${v.peak.toFixed(2)}`).join(' | ')); }
} else if (mode === 'fit') {
  const t0 = trims(before), r0 = await measure(before, EV, 1);
  let t = {...t0}, r = r0;
  for (let pass = 1; pass <= 6; pass++) {
    const off = EV.filter((e) => Math.abs(r[e].loud - board[e]) > (pass < 3 ? 0.15 : 0.35));
    console.log('pass', pass, 'to move', off.length, off.map((e) => e + ' ' + (r[e].loud - board[e]).toFixed(2)).join(', '));
    if (!off.length) break;
    for (const e of off) t[e] = Math.round((t[e] - (r[e].loud - board[e])) * 10) / 10;
    r = await measure(withTrims(before, t), EV, 1);
  }
  fs.writeFileSync(FILE, withTrims(before, t));
  fs.writeFileSync('trim.json', JSON.stringify({before: t0, after: t, warm0: r0, warm1: r, board}));
  console.log('| effect | trim before | trim after | warm before | warm after | board | seed spread after |\n|---|---|---|---|---|---|---|');
  for (const e of EV) console.log(`| ${e} | ${t0[e].toFixed(1)} | ${t[e].toFixed(1)} | ${r0[e].loud.toFixed(1)} | ${r[e].loud.toFixed(1)} | ${board[e].toFixed(1)} | ${r[e].lo.toFixed(1)}..${r[e].hi.toFixed(1)} |`);
  console.log('max |after-board|', Math.max(...EV.map((e) => Math.abs(r[e].loud - board[e]))).toFixed(2));
}
await b.close();
