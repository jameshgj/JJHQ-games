// Contact sheets for a person to look at: one jpg for each moment, six to eight phone frames side by side, each labelled.
//   node tests/lib/messy_clips.mjs --build DIR [--out /home/claude/work/out/messy/clips22] [--size 390x844] [--only a,b]
import fs from 'node:fs';
import path from 'node:path';
import * as C from './messy_common.mjs';
import * as P from './messy_play.mjs';

const opt = C.options({out: '/home/claude/work/out/messy/clips22'});
fs.mkdirSync(opt.out, {recursive: true});
const env = await C.launch(opt.build);
const only = typeof opt.only === 'string' ? opt.only.split(',') : null;
let p = null, frames = [], finger = null;

let size = opt.size;
const open = async (level, o = {}, at = opt.size) => { if (p) await p.shut(); size = at; p = await C.openPage(env, at, {level, dpr: 1, ...o}); return p; };
// a frame, with a mark where the finger has just been
async function shot(label, at = finger) {
  if (at) await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.id = 'messyMark'; d.style.cssText = 'position:fixed;left:' + (x - 17) + 'px;top:' + (y - 17) + 'px;width:30px;height:30px;border:2px solid #ff2fd0;border-radius:50%;z-index:9999;pointer-events:none'; document.body.appendChild(d); }, at);
  frames.push({label, data: await p.screenshot({type: 'jpeg', quality: 85, encoding: 'base64'})});
  await p.evaluate(() => document.getElementById('messyMark')?.remove());
  finger = null;
}
const tapId = async (id) => { finger = await C.bring(p, id); await C.tapAt(p, ...finger); await C.step(p, 0); };
const press = async (sel) => { finger = await C.centre(p, sel); await C.tapSel(p, sel); };
const G = () => C.snap(p);
const said = async () => (await G()).say;
const moved = async (s) => { const a = (await G()).time; await C.step(p, s); return ((await G()).time - a).toFixed(1); };

async function sheet(name, title) {
  const [w, h] = C.SIZES[size], q = await env.browser.newPage();
  await q.setViewport({width: frames.length * (w + 10) + 10, height: h + 110, deviceScaleFactor: 1});
  await q.setContent('<body style="margin:0;background:#222;color:#fff;font:15px/19px sans-serif"><div style="padding:8px 10px;font-weight:700;font-size:18px">' + title + '</div><div style="display:flex;gap:10px;padding:0 10px">' +
    frames.map((f, i) => '<div style="width:' + w + 'px"><div style="height:62px;overflow:hidden">' + (i + 1) + '. ' + f.label.replace(/</g, '&lt;') + '</div><img style="display:block;width:' + w + 'px" src="data:image/jpeg;base64,' + f.data + '"></div>').join('') + '</div></body>', {waitUntil: 'load'});
  const file = path.join(opt.out, name + '.jpg');
  await q.screenshot({path: file, type: 'jpeg', quality: 80});
  await q.close();
  console.log('saved ' + file + ' (' + frames.length + ' frames)');
}

const CLIPS = {
  '01_job_before_each_lemming': ['The job tapped before each of three lemmings', async () => {
    await open('soft-landing'); await P.when(p, 'L.length >= 1 && L[0].x > 90'); await shot('Before');
    for (let n = 1; n <= 3; n++) {
      const id = await P.when(p, 'L.find((b) => b.state === "walk" && !b.glide && b.x > 75 && b.y < 370)?.id');
      await press(C.jobSel('glide')); await shot('Tap Glide (' + (n === 1 ? 'first time' : 'already lit') + '): in hand ' + (await G()).job);
      await tapId(id); const s = await G(); await shot('Tap lemming ' + n + ': ' + s.counts.glide + ' left, in hand ' + s.job + ', chosen ' + (s.chosen?.id ?? 'none'));
      await C.step(p, 1);
    }
  }],
  '02_speed_button': ['The speed button: 1x, 2x, 4x', async () => {
    await open('dig-down'); await P.when(p, 'L.length >= 3');
    await shot('1x, not lit. 2 s of watching moves the game ' + await moved(2) + ' s');
    await press('#fast'); await shot('Tap: 2x, lit');
    await shot('2 s of watching at 2x moves the game ' + await moved(2) + ' s', null);
    await press('#fast'); await shot('Tap: 4x');
    await shot('2 s of watching at 4x moves the game ' + await moved(2) + ' s', null);
    await press('#fast'); await shot('Tap: back to 1x');
  }],
  '03_pause_bar_and_switch': ['The pause bar and the slow-time switch', async () => {
    await open('dig-down'); await P.when(p, 'L.length >= 4'); await shot('Running: no bar');
    await press('#pause'); await shot('Tap Pause: the bar');
    await press('#slowSwitch'); await shot('Tap the switch: Off');
    await press('#slowSwitch'); await shot('Tap again: On');
    const id = await P.onSnow(p).catch(() => null);
    await press(C.jobSel('dig')); await shot('A job taken while paused');
    if (id !== null) { await tapId(id); await shot('And given while paused'); }
    await press('#resume'); await shot('Resume: the bar goes');
  }],
  '04_slow_time_on_and_off': ['Slow time: On (frames 1-4) beside Off (5-8). Each step is 1 s of watching', async () => {
    for (const on of [true, false]) {
      await open('dig-down'); await P.when(p, 'L.length >= 4');
      if (!on) { await press('#pause'); await press('#slowSwitch'); await press('#resume'); }
      const t0 = (await G()).time, at = async () => ((await G()).time - t0).toFixed(1);
      await press(C.jobSel('dig')); await shot((on ? 'On' : 'Off') + ': tap Dig. G.slowed ' + (await G()).slowed);
      for (const k of [1, 2, 3]) { await C.step(p, 1); await shot(k + ' s later: game moved ' + await at() + ' s, slowed ' + (await G()).slowed, null); }
    }
  }],
  '05_dig_on_ice': ['A Dig on ice is refused, not spent', async () => {
    await open('dig-down'); const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.y > 290 && b.y < 310 && b.x > 140 && b.x < 165)?.id', 60, 'a walker on ice', 0.05);
    await shot('A lemming on the ice. Dig left: ' + (await G()).counts.dig);
    await press(C.jobSel('dig')); await shot('Tap Dig');
    await tapId(id); await shot('Tap it: "' + await said() + '" Dig left: ' + (await G()).counts.dig);
    await C.step(p, 0.15); await shot('0.15 s later', null);
    await C.step(p, 1.5); await shot('1.5 s later: still walking, Dig left ' + (await G()).counts.dig, null);
    const s = await P.onSnow(p); await shot('One over the plain snow', null);
    await tapId(s); await shot('Tap it: taken. Dig left ' + (await G()).counts.dig);
    await C.step(p, 1.5); await shot('1.5 s later: digging', null);
  }],
  '06_level_arrows_360': ['The level arrows at 360 wide (sizes are the tap area in pixels)', async () => {
    const sizes = () => p.evaluate(() => ['prev', 'next'].map((i) => { const r = document.getElementById(i).getBoundingClientRect(); return i + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); }).join(', '));
    await open('dig-down', {play: false}, '360x640'); await C.step(p, 0); await shot('Dig Down, start card: ' + await sizes(), null);
    await C.tapSel(p, '#cardA'); await P.when(p, 'L.length >= 2'); await shot('Playing: ' + await sizes(), null);
    for (let k = 0; k < 4; k++) {
      const n = (await G()).name; await press('#next');
      if ((await G()).card === 'leave') await press('#cardA');
      await p.waitForFunction((n) => window.__demo.level && window.__demo.level.text.name !== n && window.__demo.view, {timeout: 60000, polling: 50}, n);
      await C.wait(300); await C.step(p, 0); await shot('Next arrow: ' + (await G()).name + ', ' + await sizes(), null);
    }
  }],
  '07_waiting_hint': ['The waiting hint (real time, nothing touched after Play)', async () => {
    await open('dig-down', {qa: false, play: false});
    await C.tapAt(p, ...(await C.centre(p, '#cardA')));
    const t0 = Date.now(), upto = async (s) => { await C.wait(Math.max(0, s * 1000 - (Date.now() - t0))); return ((Date.now() - t0) / 1000).toFixed(1); };
    for (const s of [2, 6, 8.6, 9.0, 9.4, 12]) { const t = await upto(s); await shot(t + ' s: "' + (await said()).slice(0, 60) + '"', null); }
    finger = await C.centre(p, '#fast'); await C.tapAt(p, ...finger); await shot('Tap the speed button: 2x');
  }],
};

let bad = 0;
for (const [name, [title, fn]] of Object.entries(CLIPS)) {
  if (only && !only.some((o) => name.includes(o))) continue;
  frames = []; finger = null;
  try { await fn(); }
  catch (e) { bad++; console.log(name + ' broke: ' + e.message.split('\n')[0]); if (p) await shot('STOPPED HERE: ' + e.message.slice(0, 120), null).catch(() => {}); }
  if (frames.length) await sheet(name, title + '   (' + size + ', pink circle = the tap just made)');
}
if (p) await p.shut();
await env.close();
process.exit(bad ? 1 : 0);
