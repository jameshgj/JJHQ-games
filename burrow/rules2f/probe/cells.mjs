// Every level's own solution on before.js, after_A.js and the final rules: the stair pieces laid ('step' events), the
// cells marked wood/stair, every 'woodCleared' and 'dug', and where every lemming is on every frame.
import fs from 'node:fs';
import crypto from 'node:crypto';
const O = '/home/claude/work/out/rules2f', C = '/home/claude/work/critter';
const load = async (f) => { fs.mkdirSync(O + '/probe/r', {recursive: true}); const p = O + '/probe/r/' + f; fs.copyFileSync(O + '/' + f, p.replace(/\.js$/, '.mjs')); return import(p.replace(/\.js$/, '.mjs')); };
const names = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back', 'level1', 'up-and-over', 'hold-the-line', 'two-ways-down', 'long-way-round', 'home-before-dark'];
const rules = {before: await load('before.js'), afterA: await load('after_A.js'), afterB: await load('after_B.js')};
const {AUTO_SPEED, TAP_SLOW, TAP_AT, nextTap} = await import(C + '/engine/replay.js');
const {settled} = await import(C + '/tests/lib/run.mjs');
const h = (x) => crypto.createHash('sha1').update(typeof x === 'string' ? x : Buffer.from(x)).digest('hex').slice(0, 8);
async function play(R, name) {
  const dir = C + '/levels/' + name + '/';
  const level = JSON.parse(fs.readFileSync(dir + 'level.json')), cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
  const script = (await import(dir + 'demo.js')).default;
  const ev = [], steps = [], path = [];
  const s = R.createGame(level, cells, (t, d) => {
    if (t === 'step') steps.push(JSON.stringify(d));
    if (t === 'step' || t === 'woodCleared' || t === 'dug') ev.push(t + JSON.stringify(d));
  });
  s.script = {};
  let now = 0, tap = null, rel = -Infinity;
  const left = () => tap?.release || script.some((a) => a.release && !s.script[a.key]);
  while (!s.over && !s.hopeless && s.time < 600) {
    now += 1000 / 30;
    if (tap) { if (now - tap.at > TAP_AT.done) { if (tap.release) { R.release(s, tap.b); rel = s.time; } else R.give(s, tap.b, tap.job); tap = null; } }
    else { const n = nextTap(s, script); if (n) tap = {...n, at: now}; }
    R.step(s, (1 / 30) * AUTO_SPEED * (tap ? TAP_SLOW : 1));
    path.push(s.lems.map((b) => b.alive && b.state !== 'exit' ? b.state + b.x.toFixed(3) + ',' + b.y.toFixed(3) : '-').join(' '));
    if (!tap && settled(s, left(), rel)) R.finish(s);
  }
  const g = s.grid;
  return {pieces: steps.length, cells: g.stair.reduce((a, v) => a + v, 0), marked: g.wood.reduce((a, v) => a + v, 0),
    hardUnderWood: g.wood.reduce((a, v, c) => a + (v && g.hard[c] ? 1 : 0), 0),
    steps: h(steps.join()), events: h(ev.join()), solid: h(g.solid), stair: h(g.stair), wood: h(g.wood), path: h(path.join('|')), time: +s.time.toFixed(3), home: s.home};
}
for (const name of names) {
  const r = {};
  for (const k in rules) r[k] = await play(rules[k], name);
  const diff = (a, b) => Object.keys(r[a]).filter((k) => r[a][k] !== r[b][k]);
  console.log(name.padEnd(17), 'pieces', r.before.pieces, '/', r.afterB.pieces, 'stair cells', r.before.cells, '/', r.afterB.cells,
    'wood-marked', r.before.marked, '/', r.afterB.marked, 'ice-or-stone under wood', r.before.hardUnderWood, '/', r.afterB.hardUnderWood,
    '| before->A differs in:', diff('before', 'afterA').join(',') || 'nothing', '| A->B differs in:', diff('afterA', 'afterB').join(',') || 'nothing');
}
