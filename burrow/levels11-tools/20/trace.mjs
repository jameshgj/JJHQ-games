// plays demo.js as a plain player would and tells the story: every job with its time and place, every landing over 30, every loss,
// when each one goes home. usage: node trace.mjs [--quiet] ; LEVEL_DIR: another copy of the level
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const C = '/home/claude/work/critter/', d = (process.env.LEVEL_DIR || C + 'levels/last-light') + '/';
const R = await import(C + 'engine/rules.js');
const level = JSON.parse(fs.readFileSync(d + 'level.json')), cells = new Uint8Array(fs.readFileSync(d + 'mask.bin'));
const script = (await import(pathToFileURL(d + 'demo.js').href)).default;
const quiet = process.argv.includes('--quiet');
const t = () => s.time.toFixed(1).padStart(6), at = (b) => '#' + b.id + ' x ' + b.x.toFixed(1) + ' y ' + b.y.toFixed(0) + (b.dir > 0 ? ' >' : ' <');
let longest = 0;
const s = R.createGame(level, cells, (k, e) => {
  if (k === 'landed') { if (!e.lem.gliding) longest = Math.max(longest, e.drop); if (e.drop > 30 && !quiet) console.log(t(), '  landed', at(e.lem), 'after', e.drop.toFixed(0), e.lem.gliding ? '(gliding)' : ''); }
  if (k === 'lost') console.log(t(), '  LOST', e.how, e.x.toFixed(0), e.y.toFixed(0));
  if (k === 'digStopped') console.log(t(), '  stopped', e.why, at(e.lem));
  if (k === 'stuck') console.log(t(), '  STUCK');
});
const done = new Set(); let home = 0, next = 0;
while (!s.over && s.time < 400) {
  for (const a of script) {
    if (done.has(a.key)) continue;
    const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s));
    if (!b) continue;
    const ok = a.release ? R.release(s, b) : R.give(s, b, a.job);
    console.log(t(), a.key.padEnd(9), at(b), ok ? '' : 'REFUSED ' + s.refusal.text);
    if (ok) done.add(a.key); else if (!s.warned?.has(a.key)) (s.warned ??= new Set()).add(a.key);
    if (!ok && ++next > 40) process.exit(1);
  }
  const before = s.lems.map((l) => l.state);
  R.step(s, 1 / 30);
  s.lems.forEach((l, i) => { if (before[i] && before[i] !== l.state && !quiet && ['build', 'tunnel', 'slant', 'dig'].includes(before[i])) console.log(t(), '  ends', before[i], at(l), '->', l.state); });
  if (s.home !== home) { home = s.home; console.log(t(), '  home', home); }
  if (s.stuck) break;
}
console.log('home', s.home, 'lost', s.lost, 'time', s.time.toFixed(1), 'longest fall', longest.toFixed(0), s.over ? s.endReason : s.stuck ? 'STUCK' : 'not over', '| left:', s.lems.filter((l) => l.alive).map((l) => l.state + ' ' + at(l)).join('; '));
