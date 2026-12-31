// Rules 8, the lead's first look: a stair built left against the left wall of up-and-over (as check3/tunstair2.mjs does),
// then what a Tunnel does at each place on the stair, with the gap between the last piece and the wall.
// Usage: node stairlook.mjs [rules.js path]
import fs from 'node:fs';
const ROOT = '/home/claude/work/critter';
const R = await import(process.argv[2] ?? ROOT + '/engine/rules.js');
const d = ROOT + '/levels/up-and-over/';
const level = JSON.parse(fs.readFileSync(d + 'level.json')), cells = new Uint8Array(fs.readFileSync(d + 'mask.bin'));
level.jobs = {...level.jobs, tunnel: 9, build: 9};
const DT = 1 / 30;
const ground = (s) => { let n = 0; for (let i = 0; i < s.grid.solid.length; i++) n += s.grid.solid[i] && !s.grid.stair[i]; return n; };
function clone(s) { const g = {}; for (const k in s.grid) g[k] = s.grid[k].slice();
  return {...s, grid: g, lems: s.lems.map((l) => ({...l, aim: l.aim ? {...l.aim} : null})), seen: new Set(s.seen), counts: {...s.counts}}; }
const rows = [];
for (let X = 108; X <= 200; X += 4) {
  const s = R.createGame(level, cells, () => {});
  while (!s.lems[0]) R.step(s, DT);
  const b = s.lems[0]; s.spawned = 10; b.dir = -1; b.x = X; b.y = 560;
  if (!R.give(s, b, 'build')) { console.log('X', X, 'build refused:', s.refusal.text); continue; }
  let k = 0; while (b.state === 'build' && k++ < 2000) R.step(s, DT);
  // the stair as built: leftmost stair cell and its row; the wall face at the builder's chest height
  const w = level.size.w; let left = 1e9, topRow = 1e9;
  for (let c = 0; c < s.grid.stair.length; c++) if (s.grid.stair[c]) { const i = c % w, j = (c - i) / w; if (j < topRow) topRow = j; }
  for (let c = 0; c < s.grid.stair.length; c++) if (s.grid.stair[c]) { const i = c % w, j = (c - i) / w; if (j === topRow && i < left) left = i; }
  let wall = null; for (let i = Math.floor(b.x); i >= 0; i--) if (R.isGround(s, i + 0.5, b.y - 10.5)) { wall = i + 1; break; }
  let under = 0; while (!R.isGround(s, b.x, b.y + under + 0.5) && under < 400) under++;
  const head = `X ${X}: pieces ${b.q}, builder ends x ${b.x.toFixed(1)} y ${b.y}, top piece left end x ${left} (row ${topRow}), wall face x ${wall}, gap ${left - wall}, ground ${under} below`;
  const seen = [];
  for (let n = 0; n < 40; n++) {
    if (b.state === 'walk' && b.dir < 0 && b.y < 556) {
      const c = clone(s), q = c.lems[0], g0 = ground(c), n0 = c.counts.tunnel, at = q.x.toFixed(1) + ',' + q.y;
      const ok = R.give(c, q, 'tunnel');
      let r;
      if (!ok) r = 'refused (' + c.refusal.code + ')';
      else {
        const walked = !!q.aim, aim = q.aim ? q.aim.x.toFixed(1) + ',' + q.aim.y : '';
        for (let i = 0; i < 900 && (q.aim || q.state === 'tunnel' || i < 2); i++) R.step(c, DT);
        const dug = g0 - ground(c);
        r = (c.counts.tunnel === n0 ? 'given back' : dug < 200 ? 'SPENT on ' + dug + ' cells' : 'tunnelled ' + dug) + (walked ? ' (walked to ' + aim + ')' : ' (at once)') + ' ends ' + q.state + ' ' + q.x.toFixed(0) + ',' + q.y.toFixed(0);
      }
      seen.push(at + ' ' + r);
    } else seen.push(`${b.x.toFixed(1)},${b.y.toFixed(0)} [${b.state} dir ${b.dir}]`);
    R.step(s, DT);
  }
  console.log(head); for (const l of seen) console.log('     ' + l);
}
