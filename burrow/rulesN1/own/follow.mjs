// A stair built from (x, y), a Tunnel given at its top, a follower walking up behind: where and why is the follower lost?
// Usage: node follow.mjs <game tree> <level> x,y,dir [x,y,dir ...]      (the same set-up as line (b)'s survey.mjs)
import fs from 'node:fs'; import {pathToFileURL} from 'node:url';
const [T, name, ...places] = process.argv.slice(2), DT = 1 / 30;
const R = await import(pathToFileURL(T + '/engine/rules.js').href), d = T + '/levels/' + name + '/';
const L = JSON.parse(fs.readFileSync(d + 'level.json')), cells = new Uint8Array(fs.readFileSync(d + 'mask.bin'));
L.jobs = {...L.jobs, tunnel: 9, build: 9};
for (const p of places) {
  const [x, y, dir] = p.split(',').map(Number), events = [];
  const s = R.createGame(L, cells, (type, data) => events.push([type, data?.lem?.id, data?.why ?? data?.how ?? data?.cause]));
  while (!s.lems[0]) R.step(s, DT); s.spawned = 10; s.nextSpawn = 1e9; s.home = 8;
  const b = s.lems[0]; Object.assign(b, {x, y, dir, state: 'walk', turn: 0, land: 0});
  if (!R.give(s, b, 'build')) { console.log(p, 'no Build'); continue; }
  for (let k = 0; b.state === 'build' && k < 800; k++) R.step(s, DT);
  const top = [b.x, b.y]; const ok = R.give(s, b, 'tunnel');
  for (let i = 0; i < 1500 && (b.aim || b.state === 'tunnel' || i < 2); i++) R.step(s, DT);
  const end = [b.x, b.y, b.state];
  const f = {...b, id: 99, x, y, dir, state: 'walk', aim: null, turn: 0, land: 0, alive: true, fall: 0, through: false, t: 0}; s.lems = [b, f];
  const path = []; let t = 0;
  while (f.alive && f.state !== 'dead' && (f.x - end[0]) * dir <= 2 && t++ < 1200) { R.step(s, DT); if (path.at(-1)?.[2] !== f.state) path.push([Math.round(f.x), Math.round(f.y), f.state]); }
  console.log(p, 'top', top.map(Math.round).join(), ok ? 'tunnel taken' : 'refused ' + s.refusal.code, 'ends', end.map((v) => typeof v === 'number' ? Math.round(v) : v).join(), '| tunneller after', Math.round(b.x) + ',' + Math.round(b.y), b.state, b.alive ? '' : 'LOST', '| follower', f.alive && f.state !== 'dead' ? 'lives at' : 'LOST at', Math.round(f.x) + ',' + Math.round(f.y), 'path', path.map((q) => q.join()).join(' '), '| water below', R.isWater(s, f.x, f.y - 2));
}
