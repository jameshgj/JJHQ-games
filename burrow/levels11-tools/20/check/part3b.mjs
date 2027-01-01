// Part 3, points c and d: where and to whom each Guard can be given.
import * as L from './lib.mjs';
const ice = (b) => b.dir > 0 && b.y > 600 && b.y < 603;
// the first Guard to the scout at each x of the ice room's floor (the floor runs from 270 to the lip at 410)
{ const row = []; for (let x = 270; x <= 409; x += 5) { const r = L.play(L.solution({guard1: {w: (b) => b.id === 0 && ice(b) && b.x > x}})); const t = r.taps.find((t) => t[1] === 'guard1'); row.push(x + ':' + (t ? r.home : '-')); } console.log('first Guard: the scout at x', row.join(' ')); }
// the scout let go; the first Guard to the n-th of the band to come along, near the lip and at other places
for (const nth of [1, 2, 3, 4]) { const row = []; for (const x of [280, 300, 320, 340, 360, 380, 395, 405]) {
  const passed = new Set(); const r = L.play(L.solution({hollowNeeds: ['build2'], stairDone: true, guard1: {w: (b) => { if (b.id === 0 || !ice(b) || b.x <= x) return false; passed.add(b.id); return passed.size === nth; }}}));
  row.push(x + ':' + r.home + (r.lost ? '(lost ' + r.lost + ')' : '')); } console.log('first Guard: number', nth, 'of the band at x', row.join(' ')); }
// the second Guard to the n-th down in the last room, at each x before the well (the well: 14 to 50)
for (const nth of [1, 2, 3, 4]) { const row = []; for (const x of [190, 170, 150, 130, 110, 100, 90, 80, 70, 60, 54, 51]) {
  const passed = new Set(); const r = L.play(L.solution({guard2: {w: (b) => { if (b.dir > 0 || b.y < 780 || b.y > 783 || b.x >= x) return false; passed.add(b.id); return passed.size === nth; }}})); const t = r.taps.find((t) => t[1] === 'guard2');
  row.push(x + ':' + (t ? r.home + (t[5] === 'taken' ? '' : '(ref)') : '-')); } console.log('second Guard: number', nth, 'down at x', row.join(' ')); }
// the hollow opened too soon
for (const [t, need] of [['hollow opened before the first stair', ['dig']], ['after the first stair', ['build1']], ['after the scout tunnel', ['tunnel1']], ['while the second stair is being built', ['build2']]]) {
  const r = L.play(L.solution({hollowNeeds: need}), {limit: 260}); console.log('Tunnel 2', t.padEnd(44), 'home', r.home, 'lost', r.lost, r.stuck ? 'STUCK' : '', 'longest wait', r.time + 's', '| still out', r.left.slice(0, 4).join(' ')); }
