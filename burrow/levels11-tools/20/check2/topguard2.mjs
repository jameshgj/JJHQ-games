// The first checker's topguard.mjs on the new shape: a Guard first up in the run, to the 1st, 2nd or 3rd, at ten places of the run, and then
//  lip: no Dig; the scout does all its work and stands before the deep drop, the Guard is sent walking; Tunnel into the bank, then the Slant to one walking back right (the old cheat), else the Slant the usual way
//  hollow: the Dig by one that was turned back, the Guard sent walking so many seconds later (or never), the rest of the solution with the one Guard left: before the deep drop, or before the well
//  glider: as hollow, and the Guard itself gets the glider and is sent walking at once after the Dig
import * as L from './lib2.mjs';
let plays = 0; const places = [404, 380, 350, 320, 290, 262, 230, 190, 140, 106], best = {};
for (const gid of [0, 1, 2]) for (const way of ['lip', 'hollow/ice', 'hollow/well', 'glider']) { const row = []; for (const gx of places) { let top = 0, lost = 0; for (const wait of way === 'lip' ? [0] : [0, 6, 20, 1e9]) for (const digDir of way === 'lip' ? [1] : [-1, 1]) {
  const sid = way === 'glider' ? gid : gid === 0 ? 1 : 0; let t0 = null; const isTop = (b) => b.id === gid;
  const o = {glide: {free: true, w: (b) => b.id === sid && (way === 'glider' ? b.state === 'guard' : b.y < 331 && b.x < 400)}, dig: way === 'lip' ? null : {need: ['top'], w: (b) => !b.glide && L.room(b) === 'run patch' && b.dir === digDir && b.x > 255 && b.x < 291},
    ...(way === 'hollow/well' ? {guard1: null, tunnel2: {need: ['build2']}} : way === 'lip' ? {tunnel2: {need: ['guard1'], w: (b) => b.dir < 0 && L.room(b) === 'bank' && b.x < 268}, slant: {need: ['guard1'], w: (b) => b.y > 590 && b.y < 633 && b.x < 270 && (b.dir > 0 || b.x < 250)}} : {}),
    extra: [{n: 'top', job: 'guard', w: (b) => isTop(b) && b.y < 331 && b.x <= gx}, {n: 'goTop', release: true, need: way === 'lip' ? ['top', 'guard1'] : way === 'glider' ? ['top', 'dig', 'glide'] : ['top', 'dig'], w: (b, s, t) => { if (!isTop(b) || b.y > 331) return false; t0 ??= t; return t >= t0 + wait; }}]};
  const r = L.play(o, {maxT: 330, quietFor: 1}); plays++; top = Math.max(top, r.home); lost = Math.max(lost, r.lost); } row.push(gx + ':' + top + (lost ? '(-' + lost + ')' : '')); best[way] = Math.max(best[way] || 0, ...row.map((a) => +a.split(':')[1].split('(')[0])); } console.log('Guard to number', gid + 1, way.padEnd(11), 'most home (most dead) by place:', row.join(' ')); }
console.log('plays', plays, 'most home', JSON.stringify(best));
