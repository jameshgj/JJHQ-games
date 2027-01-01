// item 6: how much of the time a walker is where a tap would win
import {level, cells, R, F, up, guard, first} from './lib.mjs';
const DT = 1 / 30;
function run(withFirst) {
  const s = R.createGame(level, cells), taps = withFirst ? [guard(370), first(240)] : [guard(370)];
  let k = 0, start = null, building = false, stuckAt = null, steps = 0, inside = 0, gap = 0, longest = 0, gapAt = 0;
  const cur = new Map(), stays = [], cut = [];
  while (!s.over && s.time < 120) {
    if (k < taps.length) { const b = s.lems.find((l) => l.alive && l.state === 'walk' && !l.aim && taps[k].when(l, s)); if (b) { if (!R.give(s, b, taps[k].job)) throw new Error(s.refusal.text); k++; } }
    R.step(s, DT);
    if (s.stuck && stuckAt === null) stuckAt = +s.time.toFixed(1);
    const busy = s.lems.some((l) => l.alive && l.state === 'build');
    if (start === null) {
      if (withFirst) { if (busy) building = true; else if (building) start = s.time; }
      else if (s.lems.some((l) => l.alive && l.state === 'walk' && l.dir < 0)) start = s.time;
      if (start === null) continue;
    }
    const now = s.lems.filter((b) => b.alive && b.state === 'walk' && b.dir < 0 && (withFirst ? b.x >= 115 && b.x <= 195 && up(b) >= 3 : b.x >= 218 && b.x <= 302 && up(b) < 2)).map((b) => b.id);
    steps++;
    if (now.length) { inside++; gap = 0; } else { gap += DT; if (gap > longest) { longest = gap; gapAt = s.time; } }
    for (const id of now) cur.set(id, (cur.get(id) || 0) + 1);
    for (const [id, c] of cur) if (!now.includes(id)) { stays.push(c * DT); cur.delete(id); }
  }
  for (const c of cur.values()) cut.push(c * DT);
  stays.sort((a, b) => a - b);
  console.log(withFirst ? 'second Build' : 'first Build', JSON.stringify({from: +start.toFixed(2), to: +s.time.toFixed(1), share: +(inside / steps).toFixed(3), longestWithout: +longest.toFixed(2), endingAt: +gapAt.toFixed(1),
    stays: stays.length, shortest: +stays[0].toFixed(2), median: +stays[stays.length >> 1].toFixed(2), longest: +stays.at(-1).toFixed(2), unfinished: cut.length, stuckFlagAt: stuckAt, lost: s.lost, out: s.lems.filter((l) => l.alive).length}));
}
run(true); run(false);
