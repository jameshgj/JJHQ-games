import fs from 'node:fs';
import {createGame, step, give} from '/home/claude/work/critter/engine/rules.js';
const dir = '/home/claude/work/critter/levels/blue-ice/';
const level = JSON.parse(fs.readFileSync(dir + 'level.json'));
const cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
const script = (await import(dir + 'demo.js')).default;
const s = createGame(level, cells); s.script = {};
const sent = {};
s.emit = (t, d) => { if (t === 'digStopped' || t === 'lost') console.log(t, s.time.toFixed(1), d.why || d.how); if (t==='landed') {} };
const ref = {};
for (let f = 0; f < 30 * 200 && !s.over; f++) {
  for (const a of script) {
    if (sent[a.key]) continue;
    const b = s.lems.find((l) => l.alive && a.when(l, s));
    if (!b) continue;
    if (give(s, b, a.job)) { sent[a.key] = 1; console.log('t', s.time.toFixed(1), a.key, b.id, b.x.toFixed(1), b.y, b.dir); }
    else if (ref[a.key] !== s.refusal.code) { ref[a.key] = s.refusal.code; console.log('refused', a.key, s.refusal.code, b.x.toFixed(1), b.y, b.dir); }
  }
  step(s, 1 / 30);
  if (f % 300 === 0) console.log(s.time.toFixed(0), 'home', s.home, s.lems.filter(l=>l.alive).map((l) => l.id + ':' + Math.round(l.x) + ',' + Math.round(l.y) + (l.state==='walk'?(l.dir>0?'>':'<'):l.state)).join(' '));
}
console.log('end', s.time.toFixed(1), s.home, s.over, s.counts);
