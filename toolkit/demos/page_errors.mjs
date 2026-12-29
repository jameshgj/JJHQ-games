import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); p.on('console', m => console.log('[' + m.type() + ']', m.text())); p.on('pageerror', e => console.log('PAGE', e.message)); p.on('requestfailed', r => console.log('FAILED', r.url()));
await p.setRequestInterception(true); p.on('request', r => (r.url().startsWith('http://localhost') ? r.continue() : r.abort()));
await p.goto(process.argv[2], {waitUntil: 'load'}); await new Promise(r => setTimeout(r, 6000));
console.log('film', await p.evaluate(() => typeof window.__film), 'fail text:', await p.evaluate(() => document.getElementById('fail').textContent)); await b.close();
