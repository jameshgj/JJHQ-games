// every style 3 effect alone: at the context's first instant (as the sound board measured it) and after 1 s (as in play)
import {createRequire} from 'module'; import fs from 'fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const code = fs.readFileSync('/home/claude/work/critter/engine/sound.js', 'utf8').replace(/export\s*\{Sound\};?/, '');
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const EV = ['out','job_guard','job_dig','job_tunnel','job_slant','job_glide','job_build','dig','tunnel','slant','build','glide','fall','land','land_hard','turned','guard_walk','refused','home','pass','lost','toomany','stuck','win10','win8','button','play','pause','speed'];
const p = await b.newPage(); await p.setContent('<p>'); await p.addScriptTag({content: code});
const rows = await p.evaluate(async (EV) => {
  const out = [];
  const kw = (d) => { const f = (x, B, A) => { const y = new Float64Array(x.length); for (let i = 0; i < x.length; i++) y[i] = B[0] * x[i] + B[1] * (x[i-1] || 0) + B[2] * (x[i-2] || 0) - A[1] * (y[i-1] || 0) - A[2] * (y[i-2] || 0); return y; };
    return f(f(d, [1.5309, -2.6510, 1.1691], [1, -1.6636, 0.7125]), [1, -2, 1], [1, -1.98917, 0.98920]); };
  for (const ev of EV) {
    const r = [ev];
    for (const T of [0, 1]) {
      let s = 7; Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;
      const c = new OfflineAudioContext(1, 44100 * (T + 3), 44100);
      Sound.setStyle(3); Sound.ambience(false); Sound.music(null); Sound.unlock(c); Sound.music('B'); Sound.music(null, {fade: 0.0001});
      if (T) c.suspend(T).then(() => { Sound.play(ev, {id: 2, n: 0}); c.resume(); }); else Sound.play(ev, {id: 2, n: 0});
      const d = (await c.startRendering()).getChannelData(0); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v));
      const y = kw(d); let sum = 0, best = 0; for (let i = 0; i < y.length; i++) { sum += y[i] * y[i]; if (i >= 4410) sum -= y[i-4410] * y[i-4410]; best = Math.max(best, sum / 4410); }
      r.push(+(20 * Math.log10(m)).toFixed(1), +(-0.691 + 10 * Math.log10(best)).toFixed(1));
    }
    out.push(r);
  }
  return out;
}, EV);
const t = ['event, peak and loudest-100ms at t=0, peak and loudest-100ms at t=1 s'].concat(rows.map((r) => r.join(' ')));
fs.writeFileSync('warm.txt', t.join('\n') + '\n'); console.log(t.join('\n'));
await b.close();
