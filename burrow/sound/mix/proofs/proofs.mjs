import {launch, open, step, until, press, st, tap, ready, SIZES, tapWin} from '/home/claude/work/out/p25/d/reg/lib.mjs';
import fs from 'node:fs';
const OUT = '/home/claude/work/out/soundmix/proofs/';
const env = await launch('/home/claude/work/out/soundmix/pack'), {check} = env;
const S = (p) => p.evaluate(() => ({s: window.__demo.sounds, m: {...window.__demo.music}, on: window.__demo.soundOn, ac: window.__ac ?? 0}));
const count = (s, name) => s.filter((x) => x.event === name).length;
const worst = (s) => { let w = 0, who = ''; for (const a of s) { const n = s.filter((b) => b.event === a.event && b.at >= a.at && b.at < a.at + 1 - 1e-6).length; if (n > w) { w = n; who = a.event; } } return [w, who]; };
const COUNTAC = () => { for (const k of ['AudioContext', 'webkitAudioContext']) if (window[k]) { const A = window[k]; window[k] = class extends A { constructor(...a) { super(...a); window.__ac = (window.__ac ?? 0) + 1; } }; } };
// every qa step is taken in thirtieths, noting each change of the tune's layer against stepped time
const WATCH = () => { const step = window.__qaStep; let T = 0; window.__layers = []; let last = 'calm';
  window.__qaStep = (s) => { const n = Math.max(1, Math.ceil(s * 30 - 1e-6)); for (let i = 0; i < n; i++) { step(s / n); T += s / n; const l = window.__demo.music.layer; if (l !== last) { window.__layers.push({t: +T.toFixed(2), from: last, to: l, working: window.__demo.lems.filter((b) => b.alive && ['dig', 'tunnel', 'slant', 'build'].includes(b.state)).length}); last = l; } } window.__T = T; }; };
async function start(size, query) {
  const p = await open(env, size, query);
  await p.evaluate(WATCH);
  return p;
}
const gives = (p) => p.evaluate(() => window.__demo.answers.filter((a) => a.kind === 'give').length);
const tally = (s) => Object.entries(s.reduce((o, x) => (o[x.event] = (o[x.event] ?? 0) + 1, o), {})).map(([k, v]) => k + ' ' + v).join(', ');

for (const size of SIZES) {
  const at = size.join('x');
  // ---- level 1, won by taps with all ten
  {
    const p = await start(size, 'qa=1&level=dig-down');
    await p.evaluate(COUNTAC);
    await step(p, 2);
    let r = await S(p);
    check(r.s.length === 0 && !r.m.on && r.on === true, at + ' before the first tap: nothing in G.sounds, no music');
    await press(p, '#cardA'); r = await S(p);
    check(count(r.s, 'play') === 1 && r.m.on && r.m.tune === 'B', at + ' the first tap is Play: "play" heard, tune B on');
    await step(p, 1);
    await press(p, '#pause'); let q = await S(p);
    await press(p, '#resume'); r = await S(p);
    check(!q.m.on && r.m.on && count(r.s, 'pause') === 1, at + ' pause: G.music.on false; Resume: true');
    await press(p, '[data-job="guard"]');                        // none of those here
    const w = await tapWin(p, 'dig-down'); await step(p, 3);
    r = await S(p);
    const refusals = await p.evaluate(() => window.__demo.answers.filter((a) => a.kind === 'refuse' || a.kind === 'noneLeft').length);
    const homes = r.s.filter((x) => x.event === 'home').map((x) => x.n);
    check(w.s.home === 10, at + ' dig-down won by taps: ' + w.s.home + ' home ' + w.problems.join());
    check(count(r.s, 'job_dig') === await gives(p), at + ' one job_dig for each dig given: ' + count(r.s, 'job_dig'));
    check(refusals >= 1 && count(r.s, 'refused') === refusals, at + ' one refused for each refused tap: ' + count(r.s, 'refused') + ' of ' + refusals);
    check(count(r.s, 'out') === 10, at + ' out ten times: ' + count(r.s, 'out'));
    check(homes.join() === '1,2,3,4,5,6,7,8,9,10', at + ' home with n in order: ' + homes.join());
    check(count(r.s, 'pass') === 1 && count(r.s, 'win10') === 1 && count(r.s, 'win8') === 0 && count(r.s, 'toomany') === 0, at + ' pass once, win10 once');
    const i10 = r.s.findIndex((x) => x.event === 'home' && x.n === 10), iw = r.s.findIndex((x) => x.event === 'win10');
    check(iw > i10 && r.m.layer === 'end' && r.m.on, at + ' win10 after the tenth home; layer "end" on the end card');
    check(count(r.s, 'dig') > 0, at + ' dig strokes: ' + count(r.s, 'dig'));
    const layers = await p.evaluate(() => window.__layers);
    const cb = layers.filter((l) => l.to !== 'end');
    check(cb.some((l) => l.to === 'busy') && cb.some((l) => l.to === 'calm') && cb.every((l, i) => !i || l.t - cb[i - 1].t >= 4 - 0.05), at + ' layer to busy and back, never twice within 4 s: ' + JSON.stringify(layers));
    check(r.ac === 0, at + ' ?qa=1: no audio context made');
    console.log('      ' + tally(r.s));
    await p.done();
  }
  // ---- two levels with every other sound of work
  for (const [name, must] of [['stand-guard', ['job_guard', 'turned', 'guard_walk', 'job_tunnel', 'tunnel']], ['level1', ['job_glide', 'glide', 'job_dig', 'job_build', 'build', 'land']]]) {
    const p = await start(size, 'qa=1&level=' + name);
    await press(p, '#cardA'); const w = await tapWin(p, name); await step(p, 3); const r = await S(p);
    const jobs = r.s.filter((x) => x.event.startsWith('job_')).length, n = await gives(p);
    check(w.s.over && jobs === n && must.every((m) => count(r.s, m) > 0), at + ' ' + name + ': home ' + w.s.home + ', ' + jobs + ' job sounds for ' + n + ' gives; ' + must.map((m) => m + ' ' + count(r.s, m)).join(', '));
    if (name === 'level1') { const b = r.s.filter((x) => x.event === 'build').map((x) => x.n); check(b.join() === b.map((_, i) => i).join(), at + ' build climbs piece by piece: ' + b.join()); check(count(r.s, 'glide') >= 10 && count(r.s, 'glide') <= count(r.s, 'land'), at + ' glide as each seed opens over a drop: ' + count(r.s, 'glide') + ', landings ' + count(r.s, 'land')); }
    await p.done();
  }
  // ---- Level 6 (the most strokes) at 4x
  {
    const p = await start(size, 'qa=1&level=up-and-over');
    await press(p, '#cardA'); await press(p, '#fast'); await press(p, '#fast');
    const w = await tapWin(p, 'up-and-over'); await step(p, 3); const r = await S(p), [most, who] = worst(r.s);
    check(w.s.over && most <= 8 && count(r.s, 'speed') === 2, at + ' Level 6 at 4x (home ' + w.s.home + '): no name more than 8 in any second; most ' + most + ' (' + who + ') of ' + r.s.length);
    console.log('      ' + tally(r.s));
    await p.done();
  }
  // ---- one lost, the level passed with fewer: fall, land_hard, win8
  {
    const p = await start(size, 'qa=1&level=dig-down');
    await press(p, '#cardA'); await until(p, (G) => G.lems.length > 0);
    await p.evaluate(() => { const b = window.__demo.lems[0]; b.state = 'fall'; b.gliding = false; b.fall = 176; b.y -= 12; });
    const w = await tapWin(p, 'dig-down'); await step(p, 3); const r = await S(p);
    check(w.s.home === 9 && count(r.s, 'fall') === 1 && count(r.s, 'land_hard') === 1 && count(r.s, 'win8') === 1 && count(r.s, 'win10') === 0, at + ' nine home: fall ' + count(r.s, 'fall') + ', land_hard ' + count(r.s, 'land_hard') + ', win8 ' + count(r.s, 'win8') + ' (home ' + w.s.home + ')');
    await p.done();
  }
  // ---- too many lost: once with its card, and no more at the end card; the tune stops
  {
    const p = await start(size, 'qa=1&level=dig-down');
    await press(p, '#cardA'); await until(p, (G) => G.lems.length > 2);
    await p.evaluate(() => { for (const b of window.__demo.lems.slice(0, 3)) { b.state = 'fall'; b.gliding = false; b.fall = 176; b.y -= 12; } });
    await until(p, (G) => G.hopeless); await step(p, 1); let r = await S(p);
    check(count(r.s, 'toomany') === 1 && (await st(p)).kind === 'hopeless', at + ' too-many-lost card: toomany ' + count(r.s, 'toomany'));
    await p.evaluate(() => { window.__demo.nextSpawn = window.__demo.nextSpawn; });
    await until(p, (G) => G.stuck || G.over, 200); r = await S(p);
    check(count(r.s, 'toomany') === 1, at + ' still once later');
    await p.done();
  }
  // ---- stuck
  {
    const p = await start(size, 'qa=1&level=dig-down');
    await press(p, '#cardA'); await until(p, (G) => G.stuck, 200); await step(p, 1); const r = await S(p);
    check(count(r.s, 'stuck') === 1 && (await st(p)).kind === 'stuck', at + ' stuck card: stuck ' + count(r.s, 'stuck'));
    await p.done();
  }
  // ---- the button
  for (const home of ['', '&home=1']) {
    const p = await start(size, 'qa=1&level=long-way-round' + home), tag = at + (home ? ' with All games' : '');
    const layout = await p.evaluate(() => { const b = document.getElementById('soundCard').getBoundingClientRect(), c = document.getElementById('card').getBoundingClientRect();
      const hit = [...document.querySelectorAll('#cardText > *')].some((e) => { const g = document.createRange(); g.selectNodeContents(e); return [...g.getClientRects()].some((r) => r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom); });
      return {w: b.width, h: b.height, hit, right: c.right - b.right, top: b.top - c.top, fits: c.top >= 0 && c.bottom <= innerHeight, pressed: document.getElementById('soundCard').getAttribute('aria-pressed')}; });
    check(layout.w >= 44 && layout.h >= 44 && !layout.hit && layout.right < 10 && layout.top < 10 && layout.fits && layout.pressed === 'true', tag + ' start card: button ' + layout.w + 'x' + layout.h + ' in the top right corner, over no words');
    await p.screenshot({path: OUT + 'card_' + size[0] + (home ? '_home' : '') + '.png'});
    await press(p, '#cardA'); await step(p, 1); await press(p, '#pause');
    const bar = await p.evaluate(() => [...document.querySelectorAll('#pauseBar button')].filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(); return {id: e.id, x: r.left, r: r.right, y: r.top + r.height / 2, h: r.height}; }));
    check(bar.map((b) => b.id).join() === (home ? 'resume,sound,homePause' : 'resume,sound') && bar.every((b) => Math.abs(b.y - bar[0].y) < 1 && b.h >= 44 && b.x >= 0 && b.r <= size[0]), tag + ' pause bar on one line: ' + bar.map((b) => b.id).join(', '));
    await p.screenshot({path: OUT + 'bar_' + size[0] + (home ? '_home' : '') + '.png'});
    await press(p, '#sound'); let r = await S(p); const n = r.s.length;
    const icon = await p.evaluate(() => document.getElementById('sound').getAttribute('aria-pressed'));
    await press(p, '#resume'); await step(p, 4); r = await S(p);
    check(!r.on && !r.m.on && icon === 'false' && r.s.length === n, tag + ' button off: G.soundOn false, nothing more listed');
    await p.screenshot({path: OUT + 'off_' + size[0] + '.png'});
    if (!home) {
      await p.reload({waitUntil: 'load'}); await ready(p); r = await S(p);
      check(r.on === false && await p.evaluate(() => document.getElementById('soundCard').getAttribute('aria-pressed')) === 'false', tag + ' stays off after a reload');
      await press(p, '#next'); await ready(p); r = await S(p);
      check(r.on === false, tag + ' stays off after "Next level"');
      await press(p, '#soundCard'); r = await S(p);
      check(r.on === true && r.m.on && count(r.s, 'button') >= 1, tag + ' and on again from the start card');
    }
    await p.done();
  }
}
check(!env.errs.length, 'no page or console errors: ' + (env.errs.join(' | ') || 'none'));
console.log((env.n - env.bad) + ' of ' + env.n + ' passed'); await env.close(); process.exit(env.bad ? 1 : 0);
