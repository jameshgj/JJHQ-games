// What if the hole were wider (its lip further left)? No Guard; the first lemming gets a Build at every frame before the lip.
import {play} from './lib.mjs';
for (const lip of [430, 424, 420, 416, 412, 408, 404, 400, 396, 392]) {
  let hold = 0, n = 0, min = 99, max = 0; const where = [];
  for (let f = 40; f < 530; f++) {
    const t = f / 60; if (250 + (t - 0.6) * 22.3 < lip - 62) continue; 
    const r = play([{job: 'build', id: 0, t}], {until: 45, stopStuck: false, lip});
    const g = r.given[0]; if (!g?.ok) continue; n++;
    const {stair} = r.state.grid; let end = null;
    for (let i = 469; i >= lip && end === null; i--) for (let j = 485; j < 520; j++) if (stair[j * 480 + i]) { end = i; break; }
    if (end !== null) { min = Math.min(min, 469 - end); max = Math.max(max, 469 - end); }
    if (r.lost === 0) { hold++; where.push(g.x); }
  }
  const nt = play([], {until: 40, stopStuck: false, lip});
  console.log(`lip ${lip}: ${n} Builds in the last 62 units before it, ${hold} hold the band with no Guard${hold ? ' (x ' + where[0] + '..' + where.at(-1) + ')' : ''}; gap between bridge and far wall ${min} to ${max}; no taps: first death ${nt.firstDeath} s`);
}
