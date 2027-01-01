// Contact sheets for a person to look at: one jpg for each moment, six to eight phone frames side by side, each labelled.
//   node tests/lib/messy_clips.mjs --build DIR [--out /home/claude/work/out/messy/clips24] [--size 390x844] [--only a,b]
// Runs on a page with or without TAPS 2.6: where the start card reads "Loading…" (LD3) it is waited out before Play.
import fs from 'node:fs';
import path from 'node:path';
import * as C from './messy_common.mjs';
import * as P from './messy_play.mjs';

const opt = C.options({out: '/home/claude/work/out/messy/clips24'});
fs.mkdirSync(opt.out, {recursive: true});
const env = await C.launch(opt.build);                   // the a7 sheets set home=1 themselves: --only a7
const only = typeof opt.only === 'string' ? opt.only.split(',') : null;
let p = null, frames = [], finger = null;

let size = opt.size;
const open = async (level, o = {}, at = opt.size) => {
  if (p) await p.shut(); size = at; p = await C.openPage(env, at, {level, dpr: 1, ...o, play: false});
  if (o.qa !== false) await p.waitForFunction(() => !window.__demo.loading || window.__demo.loading.level === 'here', {timeout: 60000, polling: 50});
  if (o.play !== false) await C.startPlaying(p);
  return p;
};
// a frame, with a mark where the finger has just been
async function shot(label, at = finger) {
  if (at) await p.evaluate(([x, y]) => { const d = document.createElement('div'); d.id = 'messyMark'; d.style.cssText = 'position:fixed;left:' + (x - 17) + 'px;top:' + (y - 17) + 'px;width:30px;height:30px;border:2px solid #ff2fd0;border-radius:50%;z-index:9999;pointer-events:none'; document.body.appendChild(d); }, at);
  // the cards fade in by CSS animations, which run on the real clock even with ?qa=1: a frame taken at once would miss them
  await p.evaluate(() => Promise.race([Promise.all(['end', 'card'].flatMap((i) => document.getElementById(i)?.getAnimations({subtree: true}) ?? [])
    .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {}))), new Promise((ok) => setTimeout(ok, 2500))]));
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
  '03_pause_bar': ['The pause bar: jobs are taken and given while paused', async () => {
    // the walker to be tapped is waited for before the pause: nobody walks anywhere in a paused game
    await open('dig-down'); await P.when(p, 'L.length >= 4'); const id = await P.onSnow(p); await shot('Running: no bar');
    await press('#pause'); await shot('Tap Pause: the bar');
    await press(C.jobSel('dig')); await shot('A job taken while paused');
    await tapId(id); await shot('And given while paused. Dig left ' + (await G()).counts.dig);
    await press('#resume'); await shot('Resume: the bar goes');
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
      await C.wait(400); await C.step(p, 0.5); await C.wait(400); await shot('Next arrow: ' + (await G()).name + ', ' + await sizes(), null);
    }
  }],
  '07_waiting_hint': ['The waiting hint (real time, nothing touched after Play)', async () => {
    await open('dig-down', {qa: false, play: false});
    await C.tapAt(p, ...(await C.centre(p, '#cardA')));
    const t0 = Date.now(), upto = async (s) => { await C.wait(Math.max(0, s * 1000 - (Date.now() - t0))); return ((Date.now() - t0) / 1000).toFixed(1); };
    for (const s of [2, 6, 8.6, 9.0, 9.4, 12]) { const t = await upto(s); await shot(t + ' s: "' + (await said()).slice(0, 60) + '"', null); }
    finger = await C.centre(p, '#fast'); await C.tapAt(p, ...finger); await shot('Tap the speed button: 2x');
  }],
  'c24_1_start_cards_and_line': ['2.4: start cards (number, name, pass mark) and fewer words, 360 wide', async () => {
    for (const n of C.LEVELS) { await open(n, {play: false}, '360x640'); await C.step(p, 0); await shot('Start card', null); }
    await open('dig-down', {}, '360x640'); await C.step(p, 1); await shot('Playing: no line', null);
    await press(C.jobSel('dig')); await shot('Dig taken the first time: what it does');
    await C.step(p, 4.5); await shot('4.5 s later: the line has gone', null);
    await press(C.jobSel('dig')); await shot('Taken again: nothing said');
  }],
  'c24_2_guard_and_mark': ['2.4: the guard\'s mark, and the tap that goes to the guard', async () => {
    await open('stand-guard', {}, '360x640');
    const g = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.y > 420 && b.dir > 0 && b.x > 340)?.id', 60);
    await press(C.jobSel('guard')); await tapId(g); await C.step(p, 0.3); await shot('New guard: mark bright');
    await C.step(p, 4); await shot('4 s later: faint', null);
    await tapId(g); await shot('Tap the guard (Guard still in hand): chosen, bright, arrow');
    await press('#zoom'); await C.bring(p, g); await C.step(p, 0.2); await shot('Zoomed', null);
    await tapId(g); await shot('Tap again: walking on');
  }],
  'c24_3_burrow_and_chips': ['2.4: the burrow, a lemming climbing out, chips where a dig stops', async () => {
    for (const n of C.LEVELS.slice(0, 4)) { await open(n, {}, '360x640'); await C.step(p, 0.75); await shot(n + ': 0.15 s after the first came out; rising ' + JSON.stringify((await G()).drawn?.rising), null); }
    await open('level1', {}, '360x640'); await P.boxSlant(p); await C.until(p, 'G.lems.some((b) => b.alive && b.state === "slant") ? null : true', 60, 0.05); await shot('Slant meets stone: chips, "' + await said() + '"', null);
  }],
  'c24_4_cards': ['2.4: hopeless card, stuck card with "Finish here", pause bar at 360', async () => {
    await open('soft-landing', {}, '360x640'); await P.when(p, 'G.hopeless', 90, 'hopeless', 0.1); await C.step(p, 0.6); await shot('Too many lost: the level goes on', null);
    await open('stand-guard', {}, '360x640'); await P.stuckPassed(p); await shot('Passed and stuck: "Finish here"', null);
    await open('dig-down', {home: true}, '360x640'); await P.when(p, 'L.length >= 3'); await press('#pause'); await shot('Pause bar, one line, with "All games"');
  }],
  'c24_5_close_ups': ['2.4: close-ups (3x): climbing out of the burrow hole, and chips where a slant stops on stone', async () => {
    // a third of the screen each way, at three device pixels to the point, round a place given in level units
    const close = async (label, x, y) => { const s = await G(), k = C.scale(s), w = 120, h = 213, sx = s.view.left + (x - s.view.x0) * k, sy = s.view.top + (y - s.view.y0) * k;
      frames.push({label, data: await p.screenshot({type: 'jpeg', quality: 90, encoding: 'base64', clip: {x: Math.max(0, Math.min(360 - w, sx - w / 2)), y: Math.max(0, Math.min(640 - h, sy - h / 2)), width: w, height: h}})}); };
    for (const n of ['dig-down', 'turn-back']) {
      await open(n, {dpr: 3}, '360x640'); await C.until(p, 'G.lems.length ? true : null', 5, 0.05); const b = C.LEVEL[n].burrow;
      for (const t of [0.05, 0.15, 0.2]) { await C.step(p, t); await close(n + ': climbing out, rising ' + JSON.stringify((await G()).drawn?.rising), b.x, b.y); }
    }
    await open('level1', {dpr: 3}, '360x640'); await P.boxSlant(p);
    let at = null;                                                                  // where the slant last was before the chips flew
    for (let i = 0; i < 1800; i++) { const z = await G(); if (z.drawn?.chips) break; const d = z.lems.find((l) => l.state === 'slant'); if (d) at = d; await C.step(p, 0.05); }
    await shot('A slant stops on stone: chips and the line "' + await said() + '"', null);
    if (at) { await close('the same, 3x', at.x, at.y); await C.step(p, 0.1); await close('0.1 s later, 3x', at.x, at.y); }
  }],
  'c24_6_turn_back_slant': ['2.4: Turn Back, a Slant given to a left-walker at about x 178 breaks through into the cave', async () => {
    await open('turn-back', {}, '360x640');
    const g = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.y < 370 && b.dir > 0 && b.x > 350)?.id', 60, 'the first at the edge', 0.05);
    await press(C.jobSel('guard')); await tapId(g);
    const id = await P.when(p, 'L.find((b) => b.state === "walk" && b.y < 370 && b.dir < 0 && b.x > 174 && b.x < 182)?.id', 90, 'a left-walker at x 178', 0.05);
    await press(C.jobSel('slant')); await shot('Tap Slant'); await tapId(id);
    const x = (await G()).lems.find((b) => b.id === id).x; await shot('Given at x ' + Math.round(x), null);
    for (const t of [1.5, 2, 2]) { await C.step(p, t); const b = (await G()).lems.find((z) => z.id === id); await shot(b.state + ' at ' + Math.round(b.x) + ',' + Math.round(b.y) + ' "' + await said() + '"', null); }
    await C.until(p, 'G.lems.find((b) => b.id === ' + id + ')?.state === "slant" ? null : true', 60, 0.1); await C.step(p, 0.2);
    let b = (await G()).lems.find((z) => z.id === id); await shot('Slant over: ' + b.state + ' at ' + Math.round(b.x) + ',' + Math.round(b.y), null);
    await C.step(p, 5); b = (await G()).lems.find((z) => z.id === id); await shot('5 s later: ' + b.state + ' at ' + Math.round(b.x) + ',' + Math.round(b.y), null);
  }],
  'c25_1_new_levels': ['2.5: the five new levels, start card and the demo (started by the test) part way through (360 wide)', async () => {
    for (const n of C.LEVELS.slice(5)) {
      await open(n, {play: false}, '360x640'); await C.step(p, 0); await shot(C.LEVEL[n].text.name + ': start card', null);
      const on = n === 'up-and-over' ? 12 : 25;               // the demo of Up and Over is over after about 25 s of watching
      await p.evaluate(() => window.__showMe()); await C.step(p, on); await shot('The demo, ' + on + ' s on', null);
    }
  }],
  'c25_2_changes': ['2.5: no room to build, only the guard left, a lost level\'s reason (360 wide)', async () => {
    await open('level1', {}, '360x640'); await press('#zoom');
    const id = await P.when(p, 'L.find((b) => b.id === 0 && b.state === "walk" && b.dir > 0 && b.y > 280 && b.y < 330 && b.x >= 232 && b.x <= 234.5)?.id', 60, 'lemming 0 at x 233', 1 / 30);
    await press(C.jobSel('build')); await tapId(id); await shot('Build with no room: "' + await said() + '", ' + (await G()).counts.build + ' left');
    await open('stand-guard', {}, '360x640'); await P.solve(p, 'stand-guard', {releases: false, stop: 'G.guardsOnly'}); await C.until(p, 'G.stuck ? true : null', 120, 0.25); await C.step(p, 0.4); await shot('Only the guard left and stuck: said once', null);
    await open('stand-guard', {}, '360x640'); await P.when(p, 'G.hopeless', 120, 'hopeless', 0.1); await C.step(p, 0.6); await shot('Too many lost, during play', null);
    await P.when(p, 'G.over', 250, 'over', 0.25); await C.step(p, 1); await shot('The end: the count as it ended', null);
    await open('long-way-round', {}, '360x640'); await C.step(p, 0.5); await shot('The longest name in the top bar', null);
  }],
  'a7_1_all_games_three_places': ['"All games": the three places (home=1)', async () => {
    const sm = {home: true};
    await open('dig-down', {play: false, ...sm}, '360x640'); await C.step(p, 0); await shot('Start card: after "Play"', null);
    await C.tapSel(p, '#cardA'); await P.when(p, 'L.length >= 2'); await shot('Playing: nowhere', null);
    await press('#pause'); await shot('Pause bar: after "Resume"');
    await open('dig-down', sm, '360x640'); await P.solve(p, 'dig-down'); await P.runOut(p); await C.step(p, 1); await shot('End card, all ten', null);
    await open('stand-guard', sm, '360x640'); await P.stuckPassed(p); await press('#finish'); await shot('"Finish here": end card with Next level');
    await open('soft-landing', sm, '360x640'); await P.when(p, 'G.over', 150, 'lost', 0.25); await C.step(p, 1); await shot('End card, lost', null);
    await open('dig-down', {play: false, home: false}, '360x640'); await C.step(p, 0); await shot('Without home=1: as before', null);
  }],
  'a7_2_pause_bar_path': ['"All games" from the pause bar after a job (with ?qa=1 the page stays and notes where it would go)', async () => {
    const went = async () => (await G()).wentHome ? 'would go to ' + new URL((await G()).wentHome).pathname : 'not gone';
    await open('dig-down', {home: true}, '360x640'); const id = await P.onSnow(p); await press(C.jobSel('dig')); await tapId(id); await C.step(p, 1); await shot('A job has been given');
    await press('#pause'); await shot('Pause');
    await press('#homePause'); await shot('"All games": it asks first; ' + await went());
    await press('#cardB'); await shot('"Keep playing": paused, bar still there; ' + await went());
    await press('#homePause'); await shot('"All games" again');
    await press('#cardA'); await shot('"Leave": ' + await went());
  }],
};

let bad = 0;
for (const [name, [title, fn]] of Object.entries(CLIPS)) {
  if (only ? !only.some((o) => name.includes(o)) : name.startsWith('a7')) continue;
  frames = []; finger = null;
  try { await fn(); }
  catch (e) { bad++; console.log(name + ' broke: ' + e.message.split('\n')[0]); if (p) await shot('STOPPED HERE: ' + e.message.slice(0, 120), null).catch(() => {}); }
  if (frames.length) await sheet(name, title + '   (' + size + ', pink circle = the tap just made)');
}
if (p) await p.shut();
await env.close();
process.exit(bad ? 1 : 0);
