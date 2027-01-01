// A wrong or second job in the pit: pit dug at digX by #1; at 45 s (stair stands) somebody in the pit at place x, walking dir, gets `job`. Then the bot goes on.
import {game, word, walk, inHole} from './bot.mjs';
const jobs = (process.argv[2] ?? 'slant,dig,build,tunnel,guard').split(','), sum = {}, bad = [];
for (let digX = 180; digX <= 229; digX += 7) for (const job of jobs) for (const dir of [1, -1]) for (let k = 0; k < 7; k++) {
  let got = null, tries = 0, at;
  const r = game({digX, noTunnel: true, max: 330, extra: (s, a) => {
    if (got || s.time < 45) return; if (s.time > 60) { got = 'never there'; return; }
    const L = s.lems.filter((b) => walk(b) && inHole(b)); if (!a.lo) { a.lo = Math.min(...s.lems.filter(inHole).map((b) => b.x)) - 6; }
    const b = L.find((q) => q.dir === dir && Math.floor(((q.x - a.lo) / 13) * 7) === k); if (!b) return;
    at = `#${b.id} ${s.time.toFixed(2)}s (${b.x.toFixed(1)},${b.y.toFixed(0)}${dir > 0 ? '>' : '<'})`; got = a.give(b, job) ? 'taken' : s.refusal.code;
  }});
  const v = got === 'taken' ? word(r) : 'refused: ' + got, key = job + (dir > 0 ? ' >' : ' <');
  (sum[key] ??= {})[v] = (sum[key][v] ?? 0) + 1;
  if (got === 'taken' && r.home < 9) bad.push({digX, job, at, end: word(r), told: r.told.slice(-4).join(' | '), deaths: r.deaths.slice(0, 2), left: r.left.slice(0, 200)});
}
console.log(sum); for (const b of bad.slice(0, 12)) console.log(JSON.stringify(b)); console.log('bad', bad.length);
