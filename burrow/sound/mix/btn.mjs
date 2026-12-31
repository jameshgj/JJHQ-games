import {createRequire} from 'module'; import fs from 'fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const code = fs.readFileSync('/home/claude/work/critter/engine/sound.js', 'utf8').replace(/export\s*\{Sound\};?/, '');
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
for (const ev of ['button', 'out', 'land', 'pause']) for (const bypass of [true, false]) {
  const row = [];
  for (const T of [0, 0.02, 0.2, 1, 3]) {
    const p = await b.newPage(); await p.setContent('<p>'); await p.addScriptTag({content: code});
    row.push(await p.evaluate(async (ev, T, bypass) => {
      let s = 7; Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647;
      const c = new OfflineAudioContext(1, 44100 * 5, 44100);
      if (bypass) { c.createDynamicsCompressor = () => { const g = BaseAudioContext.prototype.createGain.call(c); for (const k of ['threshold', 'knee', 'ratio', 'attack', 'release']) g[k] = {value: 0}; return g; }; c.createWaveShaper = () => BaseAudioContext.prototype.createGain.call(c); }
      Sound.setStyle(3); Sound.unlock(c);
      if (T) c.suspend(T).then(() => { Sound.play(ev, {id: 0}); c.resume(); }); else Sound.play(ev, {id: 0});
      const d = (await c.startRendering()).getChannelData(0); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return +(20 * Math.log10(m)).toFixed(1);
    }, ev, T, bypass));
    await p.close();
  }
  console.log(ev, bypass ? 'bypass' : 'full  ', 'peak dBFS at t=0, .02, .2, 1, 3:', row.join(' '));
}
await b.close();
