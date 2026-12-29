import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 1, hasTouch: true}); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(process.argv[2], {waitUntil: 'load'}); await p.waitForFunction('window.__demo && window.__demo.lems && window.__reset', {timeout: 60000});
const code = process.argv[3]; const out = await p.evaluate(code); console.log(JSON.stringify(out)); if (errs.length) console.log('ERRORS', errs.join(' | ')); await b.close();
