// Checks a packed page opened straight from disk: every level plays its own solution to a win, rapid and one-by-one level switching
// leaves nothing behind, and there are no console errors but the blocked web font.
// Works for any number of levels from two up. Usage: node tests/check_packed.mjs <packed folder>
import {createRequire} from 'node:module'; import path from 'node:path'; import {pathToFileURL} from 'node:url';
const puppeteer = createRequire('/home/claude/work/x.js')('puppeteer-core');
const url = pathToFileURL(path.resolve(process.argv[2], 'index.html')).href + '?film=1';
const b = await (puppeteer.default ?? puppeteer).launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
const p = await b.newPage(); await p.setViewport({width: 390, height: 845, deviceScaleFactor: 1, hasTouch: true});
const errs = [], font = (s) => s.includes('fonts.googleapis.com'); let bad = 0;
p.on('console', (m) => { if (m.type() === 'error' && !font(m.location().url || '')) errs.push(m.text() + ' ' + (m.location().url || '')); }); p.on('pageerror', (e) => errs.push('PAGE ' + e.message));
await p.setRequestInterception(true); p.on('request', (r) => (/^(file|data):/.test(r.url()) ? r.continue() : r.abort()));
const check = (ok, what) => { console.log((ok ? 'ok    ' : 'FAIL  ') + what); if (!ok) bad++; };
const ready = () => p.waitForFunction('typeof window.__film === "function"', {timeout: 60000});
const at = (name) => p.waitForFunction((n) => window.__demo.level?.text.name === n, {timeout: 60000}, name);
const state = () => p.evaluate(() => { const G = window.__demo; return {name: G.level.text.name, time: G.time, home: G.home, lost: G.lost, lems: G.lems.length, parts: G.parts.length + G.clouds.length + G.rings.length, auto: G.auto, over: G.over, need: G.level.need}; });
// the demo plays itself on the film clock until the level ends; thirty frames a second, at most five minutes
const play = () => p.evaluate(() => { const G = window.__demo; for (let i = 0; i < 9000 && !G.over; i++) window.__film(1 / 30); return {name: G.level.text.name, over: G.over, home: G.home, lost: G.lost, need: G.level.need, total: G.level.total}; });
const report = (r, what) => check(r.over && r.home >= r.need, what + r.name + ': home ' + r.home + ' (needs ' + r.need + '), lost ' + r.lost);

await p.goto(url, {waitUntil: 'load'}); await ready();
const first = await state();
const arrows = await p.evaluate(() => getComputedStyle(document.getElementById('next')).display !== 'none');
check(arrows, 'arrows are shown');
const names = [first.name];
for (;;) {       // go round once to learn the levels, playing each
  const r = await play(); report(r, '');
  if (r.name === 'First Snow') check(r.home === 4 && r.lost === 0, 'level1 is 4 home, 0 lost');
  const was = r.name;
  await p.click('#next'); await p.waitForFunction((n) => window.__demo.level.text.name !== n, {}, was);
  const s = await state();
  check(s.time === 0 && s.lems === 0 && s.parts === 0 && !s.over && s.auto, 'starts clean: ' + s.name);
  if (s.name === names[0]) break;
  names.push(s.name);
}
// five switches one after another, each in the middle of play, then as many more as it takes to be back on the first level
let i = 0;
for (const id of ['next', 'next', 'prev', 'next', 'next']) {
  await p.evaluate(() => { for (let k = 0; k < 240; k++) window.__film(1 / 30); });
  await p.click('#' + id); i = (i + (id === 'next' ? 1 : -1) + names.length) % names.length; await at(names[i]);
}
while (i !== 0) {
  await p.evaluate(() => { for (let k = 0; k < 240; k++) window.__film(1 / 30); });
  await p.click('#next'); i = (i + 1) % names.length; await at(names[i]);
}
check((await state()).name === names[0], 'five switches and the way round end on the first level');
report(await play(), 'after five switches, ');
const r = await state(); if (names[0] === 'First Snow') check(r.home === 4 && r.lost === 0, 'still 4 home, 0 lost');
// quick taps without waiting for any level to load: the last one asked for wins. Two more than a full round, so it does not end where it began
const taps = names.length + 2;
await p.evaluate((n) => { for (let k = 0; k < n; k++) document.getElementById('next').click(); }, taps);
await at(names[taps % names.length]); await new Promise((ok) => setTimeout(ok, 1500));
check((await state()).name === names[taps % names.length], taps + ' quick taps land on ' + names[taps % names.length]);
// one button press does one thing: listeners have not piled up
const toggles = await p.evaluate(() => { const b = document.getElementById('pause'); b.click(); const a = window.__demo.paused; b.click(); return [a, window.__demo.paused, document.querySelectorAll('#tray .job').length]; });
check(toggles[0] === true && toggles[1] === false && toggles[2] === 7, 'pause toggles once per press, seven job buttons');
// the address can name the level
await p.goto(url.replace('?film=1', '?level=stand-guard&film=1'), {waitUntil: 'load'}); await ready();
check((await state()).name === 'Stand Guard', 'level= in the address');
check(!errs.length, 'console errors: ' + (errs.length ? errs.join(' | ') : 'none'));
await b.close(); process.exit(bad ? 1 : 0);
