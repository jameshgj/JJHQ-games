// Films the chase demo playing itself: steps the game a frame at a time in a headless browser and saves each frame.
// Usage: node chase_film.mjs <url> <frames dir> [seconds] [fps] [scale]
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [url, out, secs = '34', fps = '24', scale = '1.5'] = process.argv.slice(2); fs.mkdirSync(out, {recursive: true});
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: parseFloat(scale)});
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(url + '?film=1', {waitUntil: 'load'}); await p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
const n = Math.round(parseFloat(secs) * parseFloat(fps));
for (let i = 0; i < n; i++) {
  await p.evaluate((dt) => window.__film(dt), 1 / parseFloat(fps));
  await p.screenshot({path: out + '/f_' + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 92});
  if (i % 48 === 0) console.log('frame', i, 'of', n);
}
await b.close(); console.log('done');
