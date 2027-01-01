// Rules 8: one try of a level's sweep replayed with a trace, to see why a row changed between two rules files.
// The demo's Tunnel number <which> (1 or 2) is held back and given "early" to the first walker heading <dir> in the
// sweep's bin of (x, y). Usage: node sweeptry.mjs <game folder> <level> <which> <dir> <x> <y>
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [root, name, which, D, X, Y] = [process.argv[2], process.argv[3], +process.argv[4], +process.argv[5], +process.argv[6], +process.argv[7]];
const R = await import(pathToFileURL(path.join(root, 'engine/rules.js')).href);
const dir = path.join(root, 'levels', name);
const level = JSON.parse(fs.readFileSync(path.join(dir, 'level.json'), 'utf8')), cells = new Uint8Array(fs.readFileSync(path.join(dir, 'mask.bin')));
const script = (await import(pathToFileURL(path.join(dir, 'demo.js')).href)).default;
const FRAME = 1 / 30, key = D + ',' + Math.floor(X / 5) + ',' + Math.round(Y / 12), posKey = (b) => b.dir + ',' + Math.floor(b.x / 5) + ',' + Math.round(b.y / 12);
const s = R.createGame(level, cells); s.script = {};
const ground = () => { let n = 0; for (let i = 0; i < s.grid.solid.length; i++) n += s.grid.solid[i] && !s.grid.stair[i]; return n; };
const log = [];
s.emit = (type, d) => { if (type === 'lost') log.push(s.time.toFixed(2) + ' LOST ' + d.how + ' at ' + Math.round(d.x) + ',' + Math.round(d.y)); };
const tunnels = script.map((a, i) => (a.job === 'tunnel' ? i : -1)).filter((i) => i >= 0), held = tunnels[which - 1], sent = new Array(script.length).fill(false);
let who = null, was = null, g0 = 0, moved = false;
while (!s.over && !s.hopeless && s.time < 400) {
  if (!moved) {
    const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && posKey(l) === key);
    if (b) { g0 = ground(); const ok = R.give(s, b, 'tunnel'); moved = true; who = b;
      log.push(s.time.toFixed(2) + ' moved tunnel to lemming ' + b.id + ' at ' + b.x.toFixed(1) + ',' + b.y + (ok ? ': taken, ' + b.state + (b.aim ? ', on its way to ' + b.aim.x.toFixed(1) + ',' + b.aim.y : '') : ': REFUSED, ' + s.refusal.text) + ' (tunnels left ' + s.counts.tunnel + ')');
      if (!ok) break; }
  }
  for (let i = 0; i < script.length; i++) { const a = script[i]; if (sent[i] || i === held) continue;
    const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && a.when(l, s)); if (!b) continue;
    if (a.release ? R.release(s, b) : R.give(s, b, a.job)) sent[i] = true; }
  if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
  R.step(s, FRAME);
  if (who && who.state !== was) { if (was === 'tunnel' || who.state === 'tunnel') log.push(s.time.toFixed(2) + ' lemming ' + who.id + ' is now ' + who.state + ' at ' + who.x.toFixed(1) + ',' + who.y.toFixed(1) + ', ground gone since the give ' + (g0 - ground()) + ', tunnels left ' + s.counts.tunnel + ' | ' + s.say); was = who.state; }
  if (s.stuck) break;
}
console.log(log.join('\n'));
console.log('end: t ' + s.time.toFixed(1) + ' home ' + s.home + ' lost ' + s.lost + ' stuck ' + s.stuck);
