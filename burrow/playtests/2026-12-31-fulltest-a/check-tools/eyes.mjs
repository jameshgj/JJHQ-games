// Part 4: the real page with my own eyes. No ?qa=1, none of the tests' library: real clock, real touches, own server.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import {createRequire} from 'node:module';
const puppeteer = createRequire('/home/claude/work/')('puppeteer-core');
const B = '/home/claude/work/out/messy/full26/pack', OUT = '/home/claude/work/out/messy/full26/A/check/shots/'; fs.mkdirSync(OUT, {recursive: true});
const LEVELS = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back', 'level1', 'up-and-over', 'hold-the-line', 'two-ways-down', 'long-way-round', 'home-before-dark'];
const TYPE = {'.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json'};
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/games/') { r.writeHead(200, {'content-type': 'text/html'}); return r.end('<title>stub</title>GAMES HOME'); } u = u.replace(/^\/games\/critter/, ''); if (u === '/' ) u = '/index.html'; const f = path.join(B, u); if (!q.url.startsWith('/games/critter/') || !f.startsWith(B) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': TYPE[path.extname(f)] ?? 'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((ok) => server.once('listening', ok)); const base = 'http://127.0.0.1:' + server.address().port + '/games/critter/?home=1';
const browser = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--mute-audio', '--autoplay-policy=user-gesture-required']});
const faults = [], log = (...a) => console.log(...a), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function open(level, dpr = 2) {
  const c = await browser.createBrowserContext(), p = await c.newPage();
  await p.setViewport({width: 390, height: 844, deviceScaleFactor: dpr, isMobile: true, hasTouch: true});
  p.on('console', (m) => { if (['error', 'warning', 'warn'].includes(m.type())) faults.push(level + ': console ' + m.type() + ': ' + m.text().slice(0, 200) + ' ' + (m.location()?.url ?? '')); });
  p.on('pageerror', (e) => faults.push(level + ': page error: ' + String(e.message).slice(0, 200)));
  p.on('requestfailed', (r) => faults.push(level + ': failed request ' + r.url() + ' ' + r.failure()?.errorText));
  p.on('response', (r) => { if (r.status() >= 400) faults.push(level + ': ' + r.status() + ' ' + r.url()); });
  // watch what reaches the loudspeaker: every node joined to a context's destination is also joined to an analyser
  await p.evaluateOnNewDocument(() => { const W = window.__ears = {made: [], an: []}; const AC = window.AudioContext, join = AudioNode.prototype.connect; if (!AC) return;
    window.AudioContext = class extends AC { constructor(...a) { super(...a); W.made.push({at: performance.now(), tapped: !!navigator.userActivation?.hasBeenActive, ctx: this}); } };
    AudioNode.prototype.connect = function (to, ...r) { if (to instanceof AudioDestinationNode) { const an = to.context.createAnalyser(); an.fftSize = 32768; join.call(this, an); W.an.push(an); } return join.call(this, to, ...r); };
    W.level = () => Math.max(0, ...W.an.map((an) => { const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length); })); });
  await p.goto(base + '&level=' + level, {waitUntil: 'domcontentloaded'});
  return p;
}
const shot = (p, name, clip) => p.screenshot({path: OUT + name + '.jpg', type: 'jpeg', quality: 82, ...(clip ? {clip} : {})});
const ears = (p) => p.evaluate(() => ({made: window.__ears.made.map((m) => ({afterTap: m.tapped, state: m.ctx.state})), rms: +window.__ears.level().toFixed(5)}));
const dom = (p) => p.evaluate(() => { const t = (i) => document.getElementById(i)?.innerText.replace(/\s+/g, ' ').trim(), vis = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; } return !!e && e.getBoundingClientRect().width > 1; };
  const r = (i) => { const e = document.getElementById(i); if (!vis(e)) return null; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round); };
  return {home: t('cHome'), out: t('cOut'), time: t('cTime'), dig: t('tray') && document.querySelector('[data-job=dig]')?.innerText.replace(/\s+/g, ' '), guard: document.querySelector('[data-job=guard]')?.innerText.replace(/\s+/g, ' '), card: vis(document.getElementById('card')) ? t('card') : null, end: vis(document.getElementById('end')) ? t('end') : null, resume: r('resume'), sound: r('sound'), homePause: r('homePause'), bar: r('pauseBar'), demo: typeof window.__demo}; });
const tapOn = async (p, sel) => { const e = await p.$(sel), b = await e.boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); };
const find = (cond) => `(() => { const G = window.__demo, v = G.view, b = G.lems.find((b) => b.alive && (${cond})); if (!b) return null; const r = document.getElementById('view').getBoundingClientRect(); return {id: b.id, x: b.x, y: b.y, dir: b.dir, state: b.state, v: {...v}, r: [r.x, r.y, r.width, r.height]}; })()`;
const XY = (q) => { const k = q.v.z / q.v.dpr; return [q.r[0] + (q.x - q.v.x0) * k, q.r[1] + (q.y - 12 - q.v.y0) * k]; };
async function touchLem(p, cond, ms = 90000) { const h = await p.waitForFunction(find(cond), {timeout: ms, polling: 20}), q = await h.jsonValue(); const at = XY(q); await p.touchscreen.tap(...at); return {...q, v: undefined, r: undefined, at: at.map(Math.round), view: q.v}; }
const ready = (p) => p.waitForFunction(() => document.getElementById('cardA')?.innerText.trim() === 'Play', {timeout: 30000, polling: 50});
const part = process.argv[2];
if (part === 'ten') {
  for (const n of LEVELS) { const p = await open(n, 1); await wait(2000); const d = await dom(p); await shot(p, 'ten_' + n); log(n + ': ' + d.card + ' | ' + d.home + ' | window.__demo ' + d.demo); await p.browserContext().close(); }
}
if (part === 'extra') {
  let p = await open('level1', 1); await ready(p); await tapOn(p, '#cardA'); await wait(2800); await tapOn(p, '[data-job=guard]');      // G6: a Guard at the very side of First Snow
  const q = await touchLem(p, "b.state === 'walk' && b.x < 20"); await wait(150); log('G6: touched lemming ' + q.id + ' at x ' + q.x.toFixed(1) + ' -> ' + JSON.stringify(await p.evaluate(() => ({line: window.__demo.say, guards: window.__demo.counts.guard, last: window.__demo.answers?.at(-1)})))); await p.browserContext().close();
  const c = await browser.createBrowserContext(); p = await c.newPage(); await p.setViewport({width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true}); await p.setRequestInterception(true); let asked = 0;      // LD4: the picture refused
  p.on('request', (r) => { if (/start\.jpg/.test(r.url()) && r.url().includes('dig-down')) { asked++; return r.abort().catch(() => {}); } r.continue().catch(() => {}); });
  await p.goto(base + '&level=dig-down', {waitUntil: 'domcontentloaded'}); await p.waitForFunction(() => /did not load/.test(document.getElementById('cardText').innerText), {timeout: 30000, polling: 100}); await wait(400);
  log('LD4: after ' + asked + ' requests the card reads: ' + JSON.stringify(await p.evaluate(() => ({words: document.getElementById('cardText').innerText, buttons: [...document.querySelectorAll('#card button')].filter((e) => e.getBoundingClientRect().width > 1).map((e) => e.innerText.trim() || e.id)})))); await shot(p, 'ld4_failed');
}
if (part === 'pull') {       // the opening on the real clock, filmed (no screenshots, which hold the page up), and how long each stage lasts
  for (const lv of ['dig-down', 'level1']) { const p = await open(lv, 1); await ready(p); await wait(1500); const c = await p.createCDPSession(), fr = [];
    c.on('Page.screencastFrame', (f) => { fr.push([f.metadata.timestamp, f.data]); c.send('Page.screencastFrameAck', {sessionId: f.sessionId}).catch(() => {}); });
    await p.evaluate(() => { window.__st = []; let was; const go = () => { const G = window.__demo, k = String(G.intro) + (G.time > 0 ? '+clock' : ''); if (k !== was) { window.__st.push([k, Math.round(performance.now()), G.spawned]); was = k; } requestAnimationFrame(go); }; go(); });
    await c.send('Page.startScreencast', {format: 'jpeg', quality: 75, maxWidth: 390, maxHeight: 844, everyNthFrame: 1}); await tapOn(p, '#cardA'); await wait(4200); await c.send('Page.stopScreencast');
    log(lv + ': stages ' + JSON.stringify(await p.evaluate(() => window.__st)) + ', ' + fr.length + ' frames'); const t0 = fr[0][0]; fr.forEach(([t, d]) => fs.writeFileSync(OUT + 'pull_' + lv + '_' + (t - t0).toFixed(2).padStart(5, '0') + '.jpg', Buffer.from(d, 'base64'))); await p.browserContext().close(); }
}
if (part === 'stuck') {
  const p = await open('dig-down'); await ready(p); await tapOn(p, '#cardA'); await wait(3000); await tapOn(p, '#fast'); await wait(150); await tapOn(p, '#fast');
  await p.waitForFunction(() => window.__demo.stuck, {timeout: 120000, polling: 100}); await wait(600); await tapOn(p, '#fast'); await wait(300); const say = async (t) => log(t, JSON.stringify(await p.evaluate(() => ({chosen: window.__demo.chosen?.id ?? null, line: window.__demo.say, last: window.__demo.answers?.at(-1) ?? null, card: window.__demo.card?.kind ?? null, time: +window.__demo.time.toFixed(1), speed: window.__demo.speed}))));
  await say('stuck:'); await touchLem(p, "b.state === 'walk' && b.x > 200"); await wait(250); await say('a walker touched:'); const b = await p.evaluate(() => { const r = document.getElementById('cardText').getBoundingClientRect(), at = [r.x + r.width / 2, r.y + r.height / 2]; return {at, hit: document.elementFromPoint(...at)?.id}; }); await shot(p, 'stuck_card'); await p.touchscreen.tap(...b.at); await wait(250); await say('the card\'s words touched at ' + b.at.map(Math.round) + ' (under the finger: #' + b.hit + '):');
  await tapOn(p, '#cardA'); await wait(1200); await say('"Start again" touched:'); log(JSON.stringify(await dom(p)).slice(0, 120));
}
if (part === 'whole') {
  for (const n of LEVELS) { const p = await open(n, 1); await ready(p); await tapOn(p, '#cardA'); await p.waitForFunction(() => window.__demo.intro === null && window.__demo.time > 0.3, {timeout: 15000, polling: 50}); await wait(250); await shot(p, 'whole_' + n); await p.browserContext().close(); }
}
if (part === 'dig') {
  const S = 390 / 480, p = await open('dig-down'); await ready(p); log('before any tap: sound', JSON.stringify(await ears(p))); await shot(p, 'dig_01_start');
  const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(2); await tapOn(p, '#cardA');
  await wait(450); await shot(p, 'dig_02_close'); log('close-up shot taken by ' + at()); await wait(150); await shot(p, 'dig_03_wave'); log('second shot by ' + at());
  await wait(Math.max(0, 1650 - (Date.now() - t0))); await shot(p, 'dig_04_pull'); log('pull back shot by ' + at()); await wait(Math.max(0, 2250 - (Date.now() - t0))); await shot(p, 'dig_05_pull2'); log('by ' + at());
  await p.waitForFunction(() => /[1-9]/.test(document.getElementById('cOut').innerText.replace(/^Out/, '')), {timeout: 9000, polling: 30}); await wait(120); await shot(p, 'dig_06_out', {x: 20, y: 150, width: 195, height: 195}); log('first one out by ' + at(), JSON.stringify(await dom(p)));
  await tapOn(p, '[data-job=dig]'); const left = async () => +(/\d+/.exec((await dom(p)).dig) ?? [NaN])[0], start = await left(); const g1 = await touchLem(p, "b.state === 'walk' && b.y < 310 && b.dir > 0 && b.x > 249 && b.x < 258"); await shot(p, 'dig_07_given'); log('first Dig: ' + start + ' -> ' + await left() + ' left at ' + at() + ', touched ' + JSON.stringify(g1), JSON.stringify(await dom(p)), 'sound', JSON.stringify(await ears(p)));
  await wait(1200); await shot(p, 'dig_08_digging');
  await tapOn(p, '#pause'); await wait(500); await shot(p, 'dig_09_pause'); await wait(700); const e1 = await ears(p); const d1 = await dom(p); await wait(1500); const d2 = await dom(p); log('paused: time ' + d1.time + ' -> ' + d2.time + ', bar ' + d2.bar + ', resume ' + d2.resume + ', sound ' + d2.sound + ', all games ' + d2.homePause + '; loudness while paused ' + e1.rms);
  await tapOn(p, '#sound'); await wait(200); await tapOn(p, '#resume'); await wait(1500); log('sound off and resumed: loudness ' + (await ears(p)).rms); await tapOn(p, '#pause'); await wait(200); await tapOn(p, '#sound'); await wait(200); await tapOn(p, '#resume'); await wait(900); log('sound on again: loudness ' + (await ears(p)).rms);
  const g2 = await touchLem(p, "b.state === 'walk' && b.y > 430 && b.y < 445 && b.x > 355 && b.x < 371"); await wait(100); log('second Dig: ' + await left() + ' left at ' + at() + ', touched lemming ' + g2.id, JSON.stringify(await dom(p)));
  await wait(1500); await shot(p, 'dig_10_second');
  const door = {x: 390 * S - 75, y: 875 * S - 105, width: 145, height: 145}; let k = 0;
  await p.waitForFunction(() => /(Home )?[1-9]\d* of/.test(document.getElementById('cHome').innerText) || !document.getElementById('end').hidden && getComputedStyle(document.getElementById('end')).display !== 'none' && document.getElementById('end').getBoundingClientRect().width > 1, {timeout: 120000, polling: 50}); log('first home by ' + at(), JSON.stringify(await dom(p)));
  for (const t1 = Date.now(); Date.now() - t1 < 4200; k++) { await shot(p, 'door_' + String(k).padStart(2, '0'), door); await wait(60); } log(k + ' looks at the door');
  await p.waitForFunction(() => { const e = document.getElementById('end'); if (!e) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return false; } return e.getBoundingClientRect().width > 1; }, {timeout: 150000, polling: 100}); await wait(1500); await shot(p, 'dig_12_end'); log('end card by ' + at(), JSON.stringify(await dom(p)), 'sound', JSON.stringify(await ears(p)));
  await tapOn(p, '#homeEnd'); await wait(900); log('"All games" on the end card led to ' + p.url().replace(/^http:\/\/[^/]+/, '') + ' (' + (await p.evaluate(() => document.body.innerText)) + ')');
}
if (part === 'guard') {
  const p = await open('stand-guard'); await ready(p); await tapOn(p, '#cardA'); await wait(3200); await tapOn(p, '[data-job=guard]');
  const left = async () => +(/\d+/.exec((await dom(p)).guard) ?? [NaN])[0], start = await left(); const q = await touchLem(p, "b.id === 0 && b.state === 'walk' && b.y > 420 && b.dir > 0 && b.x > 340"), [x, y] = q.at; const g = Date.now(); await wait(700); await shot(p, 'guard_1_new'); log('guard: ' + start + ' -> ' + await left() + ' left', JSON.stringify(await dom(p)));
  await wait(Math.max(0, 5200 - (Date.now() - g))); await shot(p, 'guard_2_faint'); await p.touchscreen.tap(x + 2, y); await wait(350); await shot(p, 'guard_3_chosen'); await p.touchscreen.tap(x + 2, y); await wait(350); await shot(p, 'guard_4_sent'); log(JSON.stringify(await dom(p)));
}
log('faults: ' + (faults.length ? '\n  ' + [...new Set(faults)].join('\n  ') : 'none'));
await browser.close(); server.close(); process.exit(0);
