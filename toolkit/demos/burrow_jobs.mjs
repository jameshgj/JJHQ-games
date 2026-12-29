// Plays each job of the digging demo by rule in a headless browser and prints what happened, to check the rules a player can reach.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 1, hasTouch: true}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(process.argv[2], {waitUntil: 'load'}); await p.waitForFunction('window.__demo && window.__demo.lems && window.__reset', {timeout: 60000});
const out = await p.evaluate(() => {
  const G = window.__demo, R = {}, S = (n) => { for (let i = 0; i < n * 50; i++) window.__step(0.02); };
  const inA = (x) => x.alive && x.state === 'walk' && x.y > 280 && x.y < 330, pos = (l) => l.state + ' ' + Math.round(l.x) + ',' + Math.round(l.y) + (l.alive ? '' : ' gone');
  // run until some lemming matches, at most `max` seconds
  const until = (f, max) => { for (let i = 0; i < max * 50; i++) { const l = G.lems.find(f); if (l) return l; window.__step(0.02); } return null; };
  const run = (name, pick, job, secs, extra) => { window.__reset(false); const l = until(pick, 60); if (!l) { R[name] = 'no lemming matched'; return; } const at = pos(l), ok = window.__give(l, job), tr = [];
    for (let k = 0; k < secs; k++) { S(1); if (k % Math.max(1, Math.floor(secs / 8)) === 0 || l.state === 'walk' && tr.length && !tr[tr.length - 1].startsWith('walk')) tr.push(pos(l)); }
    R[name] = {at, ok, end: pos(l), trace: tr.join(' | '), say: G.say, home: G.home, lost: G.lost, alive: G.lems.filter(x => x.alive).length, over: G.over, more: extra ? extra(l) : undefined}; };
  run('dig in snow (x~200)', x => inA(x) && x.dir > 0 && x.x > 196 && x.x < 204, 'dig', 40, () => G.lems.filter(x => x.alive).map(pos).join(' ; '));
  run('dig over ice (x~100)', x => inA(x) && x.dir > 0 && x.x > 96 && x.x < 104, 'dig', 14, (l) => { const xs = []; for (let k = 0; k < 20; k++) { for (let i = 0; i < 25; i++) window.__step(0.02); xs.push(Math.round(l.x)); } return 'then x: ' + Math.min(...xs) + '..' + Math.max(...xs) + ' y ' + Math.round(l.y) + ' ; all: ' + G.lems.filter(x => x.alive).map(pos).join(' ; '); });
  run('tunnel right at the right wall', x => inA(x) && x.dir > 0 && x.x > 330, 'tunnel', 24);
  run('tunnel left at the left wall', x => inA(x) && x.dir < 0 && x.x < 52, 'tunnel', 24);
  run('slant right from x~185', x => inA(x) && x.dir > 0 && x.x > 182 && x.x < 190, 'slant', 60, () => G.lems.filter(x => x.alive).map(pos).join(' ; '));
  run('build right from x~60', x => inA(x) && x.dir > 0 && x.x > 56 && x.x < 64, 'build', 16, () => G.lems.filter(x => x.alive).map(pos).join(' ; '));
  run('guard in the gallery', x => inA(x) && x.dir > 0 && x.x > 190, 'guard', 40, (l) => 'max x of the others: ' + Math.round(Math.max(...G.lems.filter(x => x !== l && x.alive).map(x => x.x))) + ' guard at ' + Math.round(l.x));
  run('guard on the surface', x => x.alive && x.state === 'walk' && x.y < 180 && x.x > 30, 'guard', 40, (l) => 'x of the others: ' + G.lems.filter(x => x !== l && x.alive).map(x => Math.round(x.x)).join(','));
  // nobody helps after a dig: everyone follows into the lower gallery and on to the long drop
  window.__reset(false); const d = until(x => inA(x) && x.dir > 0 && x.x > 196 && x.x < 204, 60); window.__give(d, 'dig'); for (let k = 0; k < 400 && !G.over; k++) S(1);
  R['dig, then leave them to it'] = {over: G.over, time: Math.round(G.time), home: G.home, lost: G.lost, title: document.getElementById('endTitle').textContent, text: document.getElementById('endText').textContent, button: document.getElementById('endAgain').textContent, say: G.say};
  return R; });
for (const [k, v] of Object.entries(out)) console.log(k + ': ' + JSON.stringify(v));
// the buttons: try again, then hand back to the demo, then start again from the top bar
const card = await p.evaluate(() => document.getElementById("end").style.display); if (card === "grid") await p.click("#endAgain"); else await p.click("#again"); await new Promise(r => setTimeout(r, 300)); const a = await p.evaluate(() => ({over: window.__demo.over, auto: window.__demo.auto, who: document.getElementById('whoText').textContent, card: document.getElementById('end').style.display}));
await p.click('#whoText'); await new Promise(r => setTimeout(r, 300)); const w = await p.evaluate(() => ({auto: window.__demo.auto, who: document.getElementById('whoText').textContent, dis: document.getElementById('whoText').disabled}));
await p.touchscreen.tap(200, 400); await new Promise(r => setTimeout(r, 200)); const stray = await p.evaluate(() => window.__demo.auto);
await p.click('#fast'); await new Promise(r => setTimeout(r, 200)); const fast = await p.evaluate(() => ({auto: window.__demo.auto, speed: window.__demo.speed}));
await p.click('#again'); await new Promise(r => setTimeout(r, 300)); const ag = await p.evaluate(() => ({auto: window.__demo.auto, speed: window.__demo.speed, time: window.__demo.time.toFixed(1), who: document.getElementById('whoText').textContent}));
console.log('buttons:', JSON.stringify({afterTryAgain: a, afterWatch: w, strayTouchKeepsDemo: stray, fast, afterStartAgain: ag}));
await p.screenshot({path: 'out/burrow_jobs.png'}); if (errs.length) console.log('ERRORS', errs.join(' | ')); await b.close();
