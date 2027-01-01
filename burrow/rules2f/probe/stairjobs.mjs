// Extra Dig, Tunnel and Slant on and beside a stair, on a level's own solution (Levels 7, 9 and 10).
// Usage: RULES=<rules.mjs> node stairjobs.mjs <level> <BX from> <BX to> <BX step> [every Nth frame] [--base]
// The solution's Build goes to lemming 0 at x >= BX; the rest of the solution is its own. At every Nth frame until 35 s
// each walker on or by the stair is offered each job (one more than the level gives, so the solution keeps its own), and
// the level is played out. "lost" = the extra tap lost more than the same play without it; "cut" = ice or stone was removed.
import fs from 'node:fs';
const R = await import(process.env.RULES);
const [name, from, to, by, nth] = process.argv.slice(2);
const dir = '/home/claude/work/critter/levels/' + name + '/';
const level = JSON.parse(fs.readFileSync(dir + 'level.json')), cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
const script = (await import(dir + 'demo.js')).default;
const SHELF = {'hold-the-line': 440, 'long-way-round': 360, 'home-before-dark': 300}[name];
const F = 1 / 30, N = Number(nth || 3), baseOnly = process.argv.includes('--base');
const clone = (s) => {
  const o = {...s, grid: {}, lems: s.lems.map((l) => ({...l, aim: l.aim ? {...l.aim} : null})), counts: {...s.counts}, seen: new Set(s.seen), script: {}, emit: () => {}};
  for (const k in s.grid) o.grid[k] = s.grid[k].slice();
  return o;
};
const hardLeft = (s) => s.grid.solid.reduce((a, v, c) => a + (v && s.grid.hard[c] ? 1 : 0), 0);
function play(s, sent, bx, limit, each) {
  let freed = false;
  while (!s.over && !s.hopeless && s.time < limit) {
    for (let i = 0; i < script.length; i++) {
      if (sent[i]) continue;
      const a = script[i];
      const when = a.key === 'build' ? (l) => l.id === 0 && l.state === 'walk' && Math.abs(l.y - SHELF) < 12 && l.dir > 0 && l.x >= bx && l.x < bx + 10 : a.when;
      const b = s.lems.find((l) => l.alive && (!a.release || l.state === 'guard') && when(l, s));
      if (b && (a.release ? R.release(s, b) : R.give(s, b, a.job))) sent[i] = 1;
    }
    if (s.guardsOnly) for (const b of s.lems) if (b.alive && b.state === 'guard') R.release(s, b);
    each?.(s, sent);
    R.step(s, F);
    if (s.stuck) {
      const g = s.lems.filter((b) => b.alive && b.state === 'guard');
      if (freed || !g.length) break;
      freed = true;
      for (const b of g) R.release(s, b);
    }
  }
  return {home: s.home, lost: s.lost, over: s.over, stuck: s.stuck};
}
const total = {taken: {}, onStair: {}, lost: {}, lostOnStair: {}, cut: {}}, cases = [], rows = [];
for (let bx = Number(from); bx <= Number(to); bx += Number(by)) {
  const first = () => R.createGame(level, cells, () => {}, {script: {}});
  const s0 = first(), ice = hardLeft(s0), base = play(s0, [], bx, 250);
  if (baseOnly) { console.log('build', bx, JSON.stringify(base), 'stair cells', s0.grid.stair.reduce((a, v) => a + v, 0)); continue; }
  const row = {bx, base: base.home, taken: {}, onStair: {}, lost: {}, lostOnStair: {}, cut: {}};
  let k = 0;
  play(first(), [], bx, 35, (s, sent) => {
    if (k++ % N) return;
    for (const b of s.lems) {
      if (!b.alive || b.state !== 'walk' || b.aim || b.x < bx - 40 || b.x > bx + 150 || b.y > SHELF + 4 || b.y < SHELF - 60) continue;
      for (const job of ['dig', 'tunnel', 'slant']) {
        const c = clone(s);
        c.counts[job]++;
        if (!R.give(c, c.lems[b.id], job)) continue;
        const on = !!s.grid.wood[Math.floor(b.y + 0.5) * level.size.w + Math.floor(b.x)];      // stood on a stair piece
        row.taken[job] = (row.taken[job] || 0) + 1;
        if (on) row.onStair[job] = (row.onStair[job] || 0) + 1;
        const r = play(c, sent.slice(), bx, 250);
        const lost = r.lost > base.lost, cut = hardLeft(c) < ice;
        if (lost) row.lost[job] = (row.lost[job] || 0) + 1;
        if (lost && on) row.lostOnStair[job] = (row.lostOnStair[job] || 0) + 1;
        if (cut) row.cut[job] = (row.cut[job] || 0) + 1;
        if (lost || cut) cases.push({bx, job, id: b.id, x: +b.x.toFixed(1), y: b.y, dir: b.dir, t: +s.time.toFixed(2), home: r.home, lost: r.lost, cut, on});
      }
    }
  });
  for (const w of ['taken', 'onStair', 'lost', 'lostOnStair', 'cut']) for (const j in row[w]) total[w][j] = (total[w][j] || 0) + row[w][j];
  rows.push(row);
  console.log('build', bx, 'no extra tap:', base.home, 'home | taken', JSON.stringify(row.taken), '| lost somebody', JSON.stringify(row.lost), '| cut ice/stone', JSON.stringify(row.cut), '| on a stair: taken', JSON.stringify(row.onStair), 'lost', JSON.stringify(row.lostOnStair));
}
if (!baseOnly) {
  console.log('TOTAL taken', JSON.stringify(total.taken), 'lost somebody', JSON.stringify(total.lost), 'cut ice/stone', JSON.stringify(total.cut), '| on a stair: taken', JSON.stringify(total.onStair), 'lost', JSON.stringify(total.lostOnStair));
  fs.writeFileSync('stairjobs_' + name + '_' + process.env.RULES.split('/').pop().replace('.mjs', '') + '_' + from + '.json', JSON.stringify({rows, cases}));
}
