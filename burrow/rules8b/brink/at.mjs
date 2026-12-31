// Draw the cells around one place after a Build (new rules, or old with OLD=1), and walk a real follower over it.
// Usage: node at.mjs level x y dir
import fs from 'node:fs';
const BASE = '/home/claude/work/out/rules8';
const R = await import(BASE + (process.env.OLD ? '/game_before' : '/brink/critter') + '/engine/rules.js');
const [name, X, Y, D] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5]];
const dir = BASE + '/game_before/levels/' + name + '/';
const level = JSON.parse(fs.readFileSync(dir + 'level.json')); level.jobs = {...level.jobs, build: 9};
const s = R.createGame(level, new Uint8Array(fs.readFileSync(dir + 'mask.bin')));
s.spawned = level.total; s.passed = true; s.home = level.need; s.stuckCheck = 1e9;
const lem = () => ({id: 0, x: X, y: Y, dir: D, state: 'walk', ph: 0, t: 0, turn: 0, land: 0, wave: 0, fall: 0, glide: false, gliding: false, through: false, alive: true, lane: 0, v: 24, aim: null});
const steps = []; s.emit = (t, d) => { if (t === 'step') steps.push(d); };
const b = lem(); s.lems = [b];
console.log(R.give(s, b, 'build') ? 'taken' : s.refusal.text);
for (let k = 0; k < 600 && b.aim; k++) R.step(s, 1 / 30);
for (let k = 0; k < 40 && b.state === 'build'; k++) { b.t = 1; R.step(s, 0.001); }
console.log('pieces', steps.length, steps[0] && JSON.stringify(steps[0]), 'builder', b.x.toFixed(1), b.y, b.state);
const w = level.size.w, x0 = Math.floor(X) - 6, x1 = Math.floor(X) + 24;
const [a, z] = D > 0 ? [x0, x1] : [Math.floor(X) - 24, Math.floor(X) + 6];
console.log('      ' + [...Array(z - a + 1).keys()].map((i) => (a + i) % 10).join(''));
for (let j = Y - 22; j <= Y + 14; j++) { let r = ''; for (let i = a; i <= z; i++) { const c = j * w + i; r += i === Math.floor(X) && j === Y - 1 ? '@' : s.grid.stair[c] ? '=' : s.grid.solid[c] ? (s.grid.hard[c] ? 'H' : '#') : s.grid.water[c] ? '~' : '.'; } console.log(String(j).padStart(5), r); }
const q = lem(); s.lems = [q];
for (let k = 0; k < 400; k++) { R.step(s, 0.02); if (k % 8 === 0 || q.state !== 'walk') process.stdout.write(q.x.toFixed(1) + ',' + q.y + (R.isStair(s, q.x, q.y + 0.5) ? 's' : '') + (q.state === 'walk' ? '' : ':' + q.state) + ' '); if (q.state !== 'walk' || R.isStair(s, q.x, q.y + 0.5) || Math.abs(q.x - X) > 24 || q.dir !== D) break; }
console.log();
