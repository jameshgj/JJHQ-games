// Checks the camera controls of the digging demo with real multi-touch events: pinch out, pinch in, drag, and that a tap still picks a lemming afterwards.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(process.argv[2], {waitUntil: 'load'}); await p.waitForFunction('window.__demo && window.__demo.view', {timeout: 60000});
const cdp = await p.createCDPSession(); const wait = (ms) => new Promise(r => setTimeout(r, ms));
const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts.map(([x, y], id) => ({x, y, id, radiusX: 8, radiusY: 8, force: 1}))});
const cam = () => p.evaluate(() => { const G = window.__demo; return {auto: G.auto, z: +G.cam.z.toFixed(2), x: Math.round(G.cam.x), y: Math.round(G.cam.y), zoomOn: document.getElementById('zoom').classList.contains('on'), wide: G.wide}; });
const out = {};
await wait(4500); out.demoFollowing = await cam();
// pinch out while the demo plays: the view widens and the demo keeps playing
await touch('touchStart', [[150, 400], [240, 400]]); for (let k = 1; k <= 8; k++) { await touch('touchMove', [[150 + k * 5, 400], [240 - k * 5, 400]]); await wait(16); } await touch('touchEnd', []); await wait(100); out.afterPinchOutInDemo = await cam();
await wait(6000); out.demoTakesTheCameraBack = await cam();
// the magnifier in the demo: whole level, then back to following
await p.tap('#zoom'); await wait(1600); out.demoWide = await cam(); await p.tap('#zoom'); await wait(1600); out.demoCloseAgain = await cam();
// take over by tapping a job, then pinch in on the upper gallery, drag, and tap a lemming
await p.tap('#tray button:nth-child(6)'); await wait(200); out.tookOver = await cam();
await p.tap('#zoom'); await wait(1500); out.wholeLevel = await cam();
await touch('touchStart', [[180, 240], [220, 240]]); for (let k = 1; k <= 10; k++) { await touch('touchMove', [[180 - k * 6, 240], [220 + k * 6, 240]]); await wait(16); } await touch('touchEnd', []); await wait(150); out.afterPinchIn = await cam();
await touch('touchStart', [[200, 400]]); for (let k = 1; k <= 8; k++) { await touch('touchMove', [[200 + k * 8, 400 + k * 6]]); await wait(16); } await touch('touchEnd', []); await wait(150); out.afterDrag = await cam();
await p.tap('#zoom'); await wait(1500); await p.tap('#zoom'); await wait(1800); out.zoomedOnOne = await cam();
const pos = await p.evaluate(() => { const G = window.__demo, v = G.view, c = document.getElementById('view').getBoundingClientRect(), vis = (l) => { const x = (l.x - v.x0) * v.z / v.dpr, y = (l.y - 14 - v.y0) * v.z / v.dpr; return x > 20 && x < 370 && y > 120 && y < 720; }, l = G.lems.find(x => x.alive && x.state === 'walk' && !x.glide && vis(x)); if (!l) return null; G.job = 'glide'; return {id: l.id, x: c.left + (l.x - v.x0) * v.z / v.dpr, y: c.top + (l.y - 14 - v.y0) * v.z / v.dpr}; });
if (pos && pos.x > 5 && pos.x < 385 && pos.y > 100 && pos.y < 740) { await touch('touchStart', [[pos.x, pos.y]]); await wait(30); await touch('touchEnd', []); await wait(150); out.tapAfterZoom = await p.evaluate((id) => { const G = window.__demo, l = G.lems.find(x => x.id === id); return {glide: l.glide, sel: G.sel, say: G.say}; }, pos.id); } else out.tapAfterZoom = 'lemming off screen: ' + JSON.stringify(pos);
await p.screenshot({path: 'out/burrow_pinch.png'}); console.log(JSON.stringify(out, null, 1)); if (errs.length) console.log('ERRORS', errs.join(' | ')); await b.close();
