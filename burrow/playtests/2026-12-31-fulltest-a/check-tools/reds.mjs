// Checker's own rules-only probe of the four reds (Stand Guard), no browser. Written without using the helper's probe.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const eng = '/home/claude/work/critter/engine/', lev = '/home/claude/work/critter/levels/stand-guard/';
const level = JSON.parse(fs.readFileSync(lev + 'level.json')), cells = new Uint8Array(fs.readFileSync(lev + 'mask.bin'));
const script = (await import(pathToFileURL(lev + 'demo.js').href)).default, {nextTap} = await import(pathToFileURL(eng + 'replay.js').href);
const now = await import(pathToFileURL(eng + 'rules.js').href);
const src = fs.readFileSync(eng + 'rules.js', 'utf8'), a = "=== need ? 0.85 : 0;";
if (src.split(a).length !== 2) throw new Error('the line of the longer wave was not found once');
fs.writeFileSync('_old_rules.mjs', src.replace(a, '=== need - 1 ? 0.85 : 0;').replace(/from '\.\//g, "from '" + eng));
const old = await import(pathToFileURL(process.cwd() + '/_old_rules.mjs').href);
const out = (s, st) => s.lems.filter((b) => b.alive && b.state === st).map((b) => b.id);
function play(R, dt, hook = () => false) {
  const s = R.createGame(level, cells); s.script = {}; const log = []; let arrived = 0, home = 0;
  while (!s.over && s.time < 400) {
    for (let t; (t = nextTap(s, script)) && !hook.done; ) { if (t.release) R.release(s, t.b); else R.give(s, t.b, t.job); }
    R.step(s, dt);
    const inDoor = out(s, 'exit').length;
    if (s.home + inDoor > arrived) { arrived = s.home + inDoor; log.push({what: 'arrival ' + arrived, t: s.time, home: s.home, door: out(s, 'exit'), walk: out(s, 'walk'), guard: out(s, 'guard')}); }
    if (s.home > home) { home = s.home; log.push({what: 'home ' + home, t: s.time, home, door: out(s, 'exit'), walk: out(s, 'walk'), guard: out(s, 'guard')}); }
    if (hook(s, arrived)) break;
  }
  return {s, log};
}
const f = (r) => r.what.padEnd(11) + r.t.toFixed(2).padStart(7) + '  home ' + r.home + '  doorway [' + r.door + ']  walking [' + r.walk + ']' + (r.guard.length ? '  guard [' + r.guard + ']' : '');
for (const [name, R] of [['rules as they are', now], ['longer stay to the seventh, as before 2.7', old]]) {
  const {s, log} = play(R, 1 / 30);
  console.log('== ' + name + ': ends ' + (s.passed ? 'won' : 'lost') + ' with ' + s.home + ' home at ' + s.time.toFixed(2)); for (const r of log.filter((r) => /arrival (7|8|9|10)|home (7|8|9|10)/.test(r.what))) console.log('  ' + f(r));
  for (const dt of [1 / 60, 0.05, 0.1]) { const l = play(R, dt).log.find((r) => r.what === 'home 8'); console.log('  steps of ' + dt.toFixed(3) + ': ' + f(l)); }
}
// the recipe of the tests: from a moment on, Guard to the walker nearest the door, then wait for "stuck"
for (const [name, when] of [['OLD recipe (home >= 8)', (s) => s.home >= 8], ['MENDED recipe (home + doorway >= 8)', (s) => s.home + out(s, 'exit').length >= 8]]) for (const delay of [0, 0.25, 0.5, 1, 1.5, 2, 2.5, 3]) {
  let t0 = null; const r = play(now, 1 / 30, (s) => { if (t0 === null && when(s)) t0 = s.time; return t0 !== null && s.time >= t0 + delay - 1e-9; }).s;
  const w = out(r, 'walk').map((id) => r.lems.find((b) => b.id === id)).sort((p, q) => Math.hypot(p.x - level.door.x, (p.y - level.door.y) * 3) - Math.hypot(q.x - level.door.x, (q.y - level.door.y) * 3));
  const head = name + ', tap ' + delay.toFixed(2) + ' s later (' + r.time.toFixed(2) + '): walking ' + w.length;
  if (w.length < 2) { console.log(head + ' -> the set-up gives up here'); continue; }
  const ok = now.give(r, w[0], 'guard'); let stuckAt = null, first = null; const T = r.time;
  while (!r.over && r.time < T + 90 && stuckAt === null) { now.step(r, 1 / 30); if (r.stuck) { stuckAt = r.time; first = {home: r.home, passed: r.passed, guard: out(r, 'guard'), walk: out(r, 'walk'), door: out(r, 'exit'), lost: r.lost, only: r.guardsOnly}; } }
  console.log(head + ', guard given ' + ok + ' -> ' + (stuckAt ? 'stuck after ' + (stuckAt - T).toFixed(1) + ' s: ' + JSON.stringify(first) : 'never stuck; over ' + r.over + ' home ' + r.home));
}
