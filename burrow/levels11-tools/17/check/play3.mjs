import {R, game, until, res, pos, out, walkers} from './h.mjs';
const mk = () => { const s = game(); s.T = (job, b) => { const ok = R.give(s, b, job); console.log('  t', s.time.toFixed(1), job, '#' + b.id, 'at', b.x.toFixed(0), b.y.toFixed(0), b.dir > 0 ? '>' : '<', ok ? 'taken' : 'REFUSED: ' + s.refusal.text); return ok; }; return s; };
// --- game 2 to its end: the guard is sent walking when the rest are home
{ const s = mk(); let b; const T = s.T; console.log('GAME 2, with the guard released at the end');
  until(s, (s) => s.lems[0]?.x >= 312); T('guard', s.lems[0]);
  until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir < 0 && b.x <= 135))); T('slant', b);
  until(s, (s) => b.state !== 'slant'); until(s, () => false, 2);
  until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.x < 52 && b.y > 515))); T('tunnel', b);
  until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.y > 535 && b.x >= 362)), 60); T('build', b);
  let says = new Set(); let last = -1;
  until(s, (s) => { if (s.home !== last) { last = s.home; console.log('  home', s.home, 'line under the picture: "' + s.say + '"'); } return s.home >= 9; }, 90);
  until(s, () => false, 1.5); R.release(s, s.lems[0]); console.log('  guard released, walks', s.lems[0].dir);
  until(s, () => false, 90); console.log('  ', JSON.stringify(res(s)), s.endReason); }
// --- try 3: let them turn at the left wall and Slant to the RIGHT from there
for (const x of [94, 97, 100, 104, 110]) { const s = mk(); let b; const T = s.T; console.log('TRY 3, slant right at x', x);
  until(s, (s) => s.lems[0]?.x >= 312); T('guard', s.lems[0]);
  if (until(s, (s) => (b = s.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.turn <= 0 && b.x >= x && b.x < 120 && b.y < 445)), 60)) T('slant', b); else { console.log('nobody there'); continue; }
  until(s, (s) => b.state !== 'slant', 30); console.log('  slant over', b.state, b.x.toFixed(0), b.y.toFixed(0), '"' + s.say + '"'); }
