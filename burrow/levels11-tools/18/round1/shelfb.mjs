// shelfb.mjs: a Build on the shelf (the one fault of point e): every walker there, every 0.2 s, before both guards stand and
// after; then the same on a copy of the mask with a hard roof over the shelf (a cure tried in memory, nothing installed).
import {R, level, cells, at, T, L, RL, FT, DEMO, frame, clone} from './lib2.mjs';
function go(mask, label) {
  const s = R.createGame(level, mask), done = [];
  const tally = {before: {}, after: {}}, worst = {before: null, after: null}; let next = 0.6;
  while (!s.over && s.time < 40) {
    if (s.time >= next) {
      next += 0.2;
      for (const b of s.lems) {
        if (!at(b, T)) continue;
        const c = clone(s), d = [...done]; const bb = c.lems[b.id];
        const phase = done[3] ? 'after' : 'before';
        if (!R.give(c, bb, 'build')) { tally[phase]['refused: ' + c.refusal.text] = (tally[phase]['refused: ' + c.refusal.text] || 0) + 1; continue; }
        const acts = [...DEMO]; while (!c.over && c.time < 200 && !c.stuck) frame(c, acts, d);
        const k = c.lost + ' lost, ' + c.home + ' home'; tally[phase][k] = (tally[phase][k] || 0) + 1;
        if (!worst[phase] || c.lost > worst[phase].lost) worst[phase] = {lost: c.lost, home: c.home, t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), dir: b.dir};
      }
    }
    frame(s, DEMO, done);
  }
  console.log('---', label, '; demo on it:', s.over || s.home ? '' : '');
  console.log(' before the left guard stands:', JSON.stringify(tally.before), '\n   worst', JSON.stringify(worst.before));
  console.log(' after both guards stand:', JSON.stringify(tally.after), '\n   worst', JSON.stringify(worst.after));
  const e = R.createGame(level, mask), dd = []; while (!e.over && e.time < 200 && !e.stuck) frame(e, DEMO, dd);
  console.log(' demo on this mask: home', e.home, 'lost', e.lost, 'at', e.time.toFixed(2));
}
go(cells, 'the level as installed');
for (const head of [20, 24]) {
  const m = cells.slice(); for (let y = 0; y < T - head; y++) for (let x = L; x < RL; x++) m[y * 480 + x] |= 3;
  go(m, 'a roof ' + head + ' above the shelf (ice, x 157..421)');
}
