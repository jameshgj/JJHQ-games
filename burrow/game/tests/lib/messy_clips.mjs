// Contact sheets for a person to look at: one jpg for each moment, six to eight phone frames side by side, each labelled.
//   node tests/lib/messy_clips.mjs --build DIR [--out /home/claude/work/out/messy/clips] [--size 390x844] [--only a,b]
import fs from 'node:fs';
import path from 'node:path';
import * as C from './messy_common.mjs';
import * as P from './messy_play.mjs';

const opt = C.options({out: '/home/claude/work/out/messy/clips'});
fs.mkdirSync(opt.out, {recursive: true});
const env = await C.launch(opt.build);
const only = typeof opt.only === 'string' ? opt.only.split(',') : null;
let p = null, frames = [], finger = null;

const open = async (level, o = {}) => { if (p) await p.shut(); p = await C.openPage(env, opt.size, {level, dpr: 1, ...o}); return p; };
// a frame, with a mark where the finger has just been
async function shot(label, at = finger) {
  if (at) await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.id = 'messyMark'; d.style.cssText = 'position:fixed;left:' + (x - 17) + 'px;top:' + (y - 17) + 'px;width:30px;height:30px;border:2px solid #ff2fd0;border-radius:50%;z-index:9999;pointer-events:none'; document.body.appendChild(d); }, at);
  frames.push({label, data: await p.screenshot({type: 'jpeg', quality: 85, encoding: 'base64'})});
  await p.evaluate(() => document.getElementById('messyMark')?.remove());
  finger = null;
}
const tapId = async (id) => { finger = await C.bring(p, id); await C.tapAt(p, ...finger); await C.step(p, 0); };
const press = async (sel) => { finger = await C.centre(p, sel); await C.tapSel(p, sel); };
const firstWalker = () => P.when(p, 'L.find((b) => b.state === "walk")?.id');

async function sheet(name, title) {
  const [w, h] = C.SIZES[opt.size], q = await env.browser.newPage();
  await q.setViewport({width: frames.length * (w + 10) + 10, height: h + 110, deviceScaleFactor: 1});
  await q.setContent('<body style="margin:0;background:#222;color:#fff;font:15px/19px sans-serif"><div style="padding:8px 10px;font-weight:700;font-size:18px">' + title + '</div><div style="display:flex;gap:10px;padding:0 10px">' +
    frames.map((f, i) => '<div style="width:' + w + 'px"><div style="height:62px;overflow:hidden">' + (i + 1) + '. ' + f.label.replace(/</g, '&lt;') + '</div><img style="display:block;width:' + w + 'px" src="data:image/jpeg;base64,' + f.data + '"></div>').join('') + '</div></body>', {waitUntil: 'load'});
  const file = path.join(opt.out, name + '.jpg');
  await q.screenshot({path: file, type: 'jpeg', quality: 80});
  await q.close();
  console.log('saved ' + file + ' (' + frames.length + ' frames)');
}

const CLIPS = {
  '01_start_card': ['The start card', async () => {
    for (const n of C.LEVELS) { await open(n, {play: false}); await C.step(p, 0); await shot('Start card: ' + C.LEVEL[n].text.name); }
    await press('#cardB'); await C.step(p, 3); await shot('"Show me": watching');
    await press('#cardA'); await shot('"Play" from the bar: your own game');
  }],
  '02_job_first_three_gliders': ['Job first, three gliders in a row (the job stays in hand)', async () => {
    await open('soft-landing'); await P.when(p, 'L.length >= 1 && L[0].x > 90'); await shot('Before');
    await press(C.jobSel('glide')); await shot('Tap Glide: in hand');
    for (let n = 1; n <= 3; n++) {
      const id = await P.when(p, 'L.find((b) => b.state === "walk" && !b.glide && b.x > 75)?.id'); await tapId(id); await shot('Tap lemming ' + n + ': given, Glide still in hand'); await C.step(p, 1.2);
    }
    await shot('A moment later'); await press(C.jobSel('glide')); await shot('Tap Glide again: put away');
  }],
  '03_lemming_first': ['Lemming first, then the job', async () => {
    await open('soft-landing'); await P.when(p, 'L.length >= 3'); await shot('Before');
    const id = await firstWalker(); await tapId(id); await shot('Tap a lemming: chosen, ring');
    await C.step(p, 1); await shot('1 s later, the ring follows');
    await press(C.jobSel('glide')); await shot('Tap Glide: that one gets it');
    await C.step(p, 1.5); await shot('Job not left in hand');
    await tapId(id); await shot('Choose it again');
    await tapId(id); await shot('Tap it again: let go');
    finger = await C.emptyPoint(p); await C.tapAt(p, ...finger); await C.step(p, 0); await shot('Tap empty ground: ripple');
  }],
  '04_refusal': ['A refusal, with its reason', async () => {
    await open('soft-landing'); await P.when(p, 'L.length >= 1 && L[0].x > 90');
    await press(C.jobSel('glide')); const id = await firstWalker(); await tapId(id); await shot('A glider given'); await C.step(p, 1.5);
    await tapId(id); await shot('Glide on the same one again: refused'); await C.step(p, 0.15); await shot('0.15 s later (the "no")');
    await press(C.jobSel('climb')); await shot('A job with none left');
    await tapId(id); await shot('No job: choose it'); await press(C.jobSel('glide')); await shot('Glide: says why, stays chosen');
  }],
  '05_guard_choose_release': ['Choosing and releasing a guard', async () => {
    await open('stand-guard');
    const g = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.y > 420 && b.dir > 0 && b.x > 340)?.id', 60);
    await press(C.jobSel('guard')); await tapId(g); await shot('Guard given by the water');
    await press(C.jobSel('guard')); await shot('Guard put away');
    await C.step(p, 6); await P.when(p, 'L.every((b) => b.id === ' + g + ' || Math.hypot(b.x - G.lems[' + g + '].x, b.y - G.lems[' + g + '].y) > 25)', 60);
    await tapId(g); await shot('Tap the guard: chosen');
    await tapId(g); await shot('Tap again: walking on');
    await C.step(p, 1.5); await shot('1.5 s later'); await C.step(p, 2); await shot('3.5 s later');
  }],
  '06_boxed_in': ["The owner's boxed-in game, through the stuck card to recovery", async () => {
    await open('level1');
    const notes = [];
    const g = await P.boxIn(p, async (t) => { if (t !== 'gliders for all ten') await shot(t, null); });
    await P.when(p, 'G.stuck', 45, 'the stuck card', 0.5); await shot('No way on: the stuck card');
    await tapId(g); await shot('Tap the guard: chosen');
    await tapId(g); await shot('Tap again: it walks, the card goes');
  }],
  '07_pass_mark_finish': ['The pass mark and Finish', async () => {
    await open('dig-down'); await shot('Start: pass mark on screen');
    await P.solve(p, 'dig-down', {stop: 'G.home >= 6'});
    await P.when(p, 'G.home >= 7', 150, 'seven home', 0.25); await shot('Seven home: no Finish yet');
    await P.when(p, 'G.passed', 60, 'the pass mark', 0.05); await shot('Eight home: line and Finish');
    await C.step(p, 1); await shot('1 s later');
    await press('#finish'); await shot('Tap Finish: end card');
  }],
  '08_end_cards': ['The three end cards', async () => {
    await open('dig-down'); await P.solve(p, 'dig-down'); await P.runOut(p); await C.step(p, 1); await shot('All ten home');
    await open('soft-landing'); await P.solve(p, 'soft-landing', {only: ['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'], stop: 'G.lems.filter((b) => b.glide).length >= 9'}); await P.runOut(p); await C.step(p, 1); await shot('Passed, one lost');
    await open('dig-down'); await P.solve(p, 'dig-down', {stop: 'G.home >= 8'}); await P.when(p, 'G.passed', 100); await press('#finish'); await shot('Finished with some left behind');
    await open('soft-landing'); await P.when(p, 'G.over', 90, 'the level to be lost', 0.25); await C.step(p, 1); await shot('Lost (no gliders)');
    await open('level1'); await P.solve(p, 'level1'); await P.runOut(p, 350); await C.step(p, 1); await shot('Last level, all home: no Next level');
    await open('stand-guard'); await P.when(p, 'G.over', 200, 'the level to be lost', 0.25); await C.step(p, 1); await shot('Lost: water');
  }],
  '09_leave_card': ['Leaving asks first', async () => {
    await open('dig-down'); await P.when(p, 'L.length >= 3'); await press(C.jobSel('dig')); await tapId(await firstWalker()); await C.step(p, 2); await shot('A job has been given');
    await press('#next'); await shot('Next arrow: asks');
    await press('#cardB'); await shot('Keep playing');
    await press('#again'); await shot('Start again arrow: asks');
    await press('#cardB'); await press('#prev'); await shot('Previous arrow: asks');
    await press('#cardA'); await C.wait(800); await C.step(p, 0); await shot('Leave');
  }],
  '10_loading': ['The loading sign on a fast 3G connection', async () => {
    await open('level1', {slow: true});
    await p.cdp.send('Network.emulateNetworkConditions', {offline: false, latency: 562, downloadThroughput: 180000, uploadThroughput: 84375});
    const t0 = Date.now();
    p.goto(p.url0, {timeout: 200000}).catch(() => {});
    for (const s of [1, 2, 5, 12, 20, 30, 45]) {
      await C.wait(Math.max(0, s * 1000 - (Date.now() - t0)));
      await shot(((Date.now() - t0) / 1000).toFixed(0) + ' s', null);
      if (await p.evaluate(() => !!(window.__demo && window.__demo.view)).catch(() => false)) break;
    }
    await C.wait(1500); await shot(((Date.now() - t0) / 1000).toFixed(0) + ' s: ready', null);
  }],
};

let bad = 0;
for (const [name, [title, fn]] of Object.entries(CLIPS)) {
  if (only && !only.some((o) => name.includes(o))) continue;
  frames = []; finger = null;
  try { await fn(); }
  catch (e) { bad++; console.log(name + ' broke: ' + e.message.split('\n')[0]); if (p) await shot('STOPPED HERE: ' + e.message.slice(0, 120), null).catch(() => {}); }
  if (frames.length) await sheet(name, title + '   (' + opt.size + ', pink circle = the tap just made)');
}
if (p) await p.shut();
await env.close();
process.exit(bad ? 1 : 0);
