// Offline renders of the page's sound, from events.json, through engine/sound.js as the page calls it
import {createRequire} from 'module'; import fs from 'fs';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const code = fs.readFileSync('/home/claude/work/critter/engine/sound.js', 'utf8').replace(/export\s*\{Sound\};?/, '');
const data = JSON.parse(fs.readFileSync('events.json'));
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'], protocolTimeout: 900000});

// in the page. o: {secs, ev:[{t,i,event,id,n,pan}], mus:[[t,layer,on]], tune, wind, bypass}
async function inPage(o) {
  const SR = 44100, Q = 128;
  const seed = (k) => { let s = (k * 7919 + 101) % 2147483646 + 1; Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) Math.random(); };
  let pumpFn = null; window.setInterval = (f) => { pumpFn = f; return 1; }; window.clearInterval = () => { pumpFn = null; }; window.setTimeout = () => 0;
  const c = new OfflineAudioContext(2, Math.ceil(SR * o.secs), SR);
  if (o.bypass) {
    c.createDynamicsCompressor = () => { const g = BaseAudioContext.prototype.createGain.call(c); for (const k of ['threshold', 'knee', 'ratio', 'attack', 'release']) g[k] = {value: 0}; return g; };
    c.createWaveShaper = () => BaseAudioContext.prototype.createGain.call(c);
  }
  Sound.setStyle(3); Sound.mute(false); seed(1); Sound.unlock(c);
  // the tune sets the scale the effects are played in (G for tune B): where no tune is wanted, start it and drop it before its first note
  if (!o.tune) { Sound.music('B', {layer: 'calm'}); Sound.music(null, {fade: 0.0001}); }
  const render = c.startRendering.bind(c);
  Object.defineProperty(c, 'startRendering', {value: undefined, configurable: true});       // so the module behaves as it does live
  const at = new Map(), add = (t, f) => { const k = Math.round(t * SR / Q); if (!at.has(k)) at.set(k, []); at.get(k).push(f); };
  for (const [t, layer, on] of o.mus) add(t, () => {
    if (o.wind) Sound.ambience(true);
    Sound.quiet(!on); seed(500000 + Math.round(t * 1000));
    if (o.tune) Sound.music('B', {layer, fade: 0.3});
  });
  if (o.tune) for (let k = 1; k * 0.15 < o.secs; k++) add(k * 0.15, () => { if (pumpFn) { seed(1000 + k); pumpFn(); } });
  for (const e of o.ev) add(e.t, () => { seed(100000 + e.i); Sound.play(e.event, {id: e.id ?? 0, pan: e.pan, ...(e.n === null ? {} : {n: e.n})}); });
  for (const [k, fs_] of [...at].sort((a, b) => a[0] - b[0])) {
    if (k === 0) continue;
    const t = k * Q / SR; if (t >= o.secs) continue;
    c.suspend(t).then(() => { for (const f of fs_) f(); c.resume(); });
  }
  for (const f of at.get(0) ?? []) f();
  const buf = await render();
  const L = buf.getChannelData(0), R = buf.getChannelData(1), d = new Float32Array(L.length * 2);
  for (let i = 0; i < L.length; i++) { d[2 * i] = L[i]; d[2 * i + 1] = R[i]; }
  const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return btoa(s);
}
async function render(name, o) {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('pageerror', e.message));
  await p.setContent('<p>'); await p.addScriptTag({content: code});
  fs.writeFileSync('wav/' + name + '.f32', Buffer.from(await p.evaluate(inPage, o), 'base64'));
  await p.close();
}
const solo = [];
for (const k of ['L1', 'L5', 'L7', 'L1p']) {
  const r = data[k], ev = r.ev.map((e, i) => ({...e, i}));
  const base = {secs: 40, ev, mus: r.mus, tune: true, wind: true};
  await render(k + '_mix', base);
  await render(k + '_mixby', {...base, bypass: true});
  if (k === 'L1p') continue;
  await render(k + '_tw', {...base, ev: []});
  await render(k + '_fx', {...base, tune: false, wind: false});
  await render(k + '_twby', {...base, ev: [], bypass: true});
  await render(k + '_fxby', {...base, tune: false, wind: false, bypass: true});
  await render(k + '_windby', {...base, ev: [], tune: false, bypass: true});
  for (const e of ev) { await render(`solo_${k}_${e.i}`, {secs: 1.2, ev: [{...e, t: 0.01}], mus: [], bypass: true}); }
  console.log(k, 'done');
}
await b.close();
