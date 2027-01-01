// for each Build place: how many cells of ice or stone the level's own stair lies over
import fs from 'node:fs';
const R = await import(process.env.RULES);
for (const [name, y, from, to] of [['hold-the-line', 440, 284, 350], ['long-way-round', 360, 170, 240], ['home-before-dark', 300, 160, 238]]) {
  const dir = '/home/claude/work/critter/levels/' + name + '/';
  const level = JSON.parse(fs.readFileSync(dir + 'level.json')), cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
  const out = [];
  for (let bx = from; bx <= to; bx += 2) {
    const s = R.createGame(level, cells);
    let b = 0;
    while (s.time < 40 && !s.over) {
      const l = s.lems[0];
      if (!b && l && l.state === 'walk' && l.dir > 0 && Math.abs(l.y - y) < 12 && l.x >= bx) b = R.give(s, l, 'build') ? 1 : 0;
      for (const q of s.lems) if (q.id) q.alive = false;
      R.step(s, 1 / 30);
    }
    out.push(bx + ':' + s.grid.wood.reduce((a, v, c) => a + (v && s.grid.hard[c] ? 1 : 0), 0));
  }
  console.log(name, out.join(' '));
}
