// back.mjs: the slips the checker called fatal, and the way back the spare Guard gives. For each: how many get home, over many places and moments.
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT} from './lib.mjs';
import {stands} from './build2.mjs';
const shelf = (l) => l.alive && Math.abs(l.y - T) < 8 && l.x > L - 1 && l.x < RL + 1;
const onfoot = (s) => s.lems.filter((l) => shelf(l) && l.state === 'walk');
const guards = (s) => s.lems.filter((l) => l.alive && l.state === 'guard');
const firstLeft = (b, s) => at(b, T) && b.dir < 0 && onfoot(s).every((l) => l === b || l.dir > 0 || l.x >= b.x);       // the first one coming back
const glide0 = {job: 'glide', when: (b) => b.id === 0 && at(b, T) && b.x >= S + 10};
const build = {job: 'build', when: (b) => b.glide && walks(b) && b.dir > 0 && b.x >= 36 && b.x < 145 && b.y > T + 40 && b.y <= F};
const tunnel = {job: 'tunnel', when: (b) => at(b, B) && b.dir < 0 && b.x < 400};
const sendEdge = {release: true, when: (b, s) => stands(s) && b === guards(s).sort((p, q) => p.x - q.x)[0]};
const rest = (b, s) => s.spawned >= 10 && onfoot(s).length === 0 && !s.lems.some((l) => shelf(l) && l.state === 'fall') && b === guards(s).sort((p, q) => p.x - q.x)[0];
const sendRest = [0, 1].map(() => ({release: true, when: rest}));
function table(name, runs) {
  const n = {}; for (const r of runs) n[r.home] = (n[r.home] || 0) + 1;
  const pass = runs.filter((r) => r.home >= 8).length;
  console.log(name + ': ' + runs.length + ' tries, ' + pass + ' pass; by number home ' + Object.entries(n).sort((a, b) => b[0] - a[0]).map((e) => e[0] + ': ' + e[1]).join(', '));
  const bad = runs.filter((r) => r.home < 8).slice(0, 6).map((r) => r.tag); if (bad.length) console.log('   not passed, e.g. ' + bad.join(' | '));
}
const only = process.argv[2];
// 1. the left Guard far too early (in the middle of the band): the third Guard on the first one that then comes to the left edge
if (!only || only === '1') { const runs = [], without = [];
  for (const xg of [380, 400, 415]) for (let gx = xg - 9; gx >= 250; gx -= 6) for (const ex of [185, 205]) for (const third of [true, false]) {
    if (!third && ex === 205) continue;
    const r = play([glide0, {job: 'guard', when: (b) => at(b, T) && b.dir > 0 && !b.glide && b.x >= xg},
      {job: 'glide', after: [1], when: (b, s) => firstLeft(b, s)},
      {job: 'guard', after: [2], when: (b) => at(b, T) && b.dir < 0 && !b.glide && b.x <= gx},
      {job: 'guard', after: third ? [3] : [99], when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x <= ex && !onfoot(s).some((l) => l.glide && l.dir < 0 && l.x >= b.x - 1)},
      build, tunnel, {...sendEdge, when: (b, s) => stands(s) && b.x < xg - 3 && b === guards(s).sort((p, q) => p.x - q.x)[0]}, {release: true, when: (b, s) => stands(s) && b.x < xg - 3 && b === guards(s).sort((p, q) => p.x - q.x)[0]},
      ...sendRest], {end: 220});
    (third ? runs : without).push({...r, tag: 'right guard ' + xg + ', left guard ' + gx + ', third at ' + ex + ': ' + r.home});
  }
  table('1. left Guard too early, no third Guard', without); table('1. left Guard too early, then the third Guard at the left edge', runs); }
// 2. the left Guard lands on the left scout: a new Guard behind it, then send the scout walking: it turns at the new guard and goes over the edge
if (!only || only === '2') { const runs = [];
  for (const xg of [300, 360, 400, 415]) for (const sx of [235, 215, 195, 175, 162]) for (const wait of [1, 2, 4, 8, 12]) {
    let t0 = null;
    const r = play([glide0, {job: 'guard', when: (b) => at(b, T) && b.dir > 0 && !b.glide && b.x >= xg},
      {job: 'glide', after: [1], when: (b, s) => firstLeft(b, s)},
      {job: 'guard', after: [2], when: (b, s) => { if (b.glide && at(b, T) && b.dir < 0 && b.x <= sx) { t0 = s.time; return true; } return false; }},
      {job: 'guard', after: [3], when: (b, s) => s.time >= t0 + wait && s.spawned >= 10 && at(b, T) && !b.glide && onfoot(s).every((l) => l === b || l.x > b.x) },
      {release: true, after: [4], when: (b) => b.glide}, build, tunnel,
      {...sendEdge, after: [5, 6]}, ...sendRest], {end: 220});
    runs.push({...r, tag: 'right guard ' + xg + ', scout stopped at ' + sx + ', ' + wait + ' s: ' + r.home});
  }
  table('2. left Guard on the left scout, then a Guard behind it and the scout sent on', runs); }
// 3. the right Guard lands on the right scout: the same cure on that side
if (!only || only === '3') { const runs = [];
  for (const sx of [270, 300, 330, 360, 390, 415]) for (const wait of [0.5, 1, 2, 3, 5]) for (const ex of [190, 205]) {
    let t0 = null, done = false;
    const r = play([glide0,
      {job: 'guard', when: (b, s) => { if (b.id === 0 && at(b, T) && b.x >= sx) { t0 = s.time; return true; } return false; }},
      {job: 'guard', after: [1], when: (b, s) => s.time >= t0 + wait && at(b, T) && !b.glide && b.x > S + 9 && onfoot(s).every((l) => l === b || l.x < b.x)},
      {release: true, after: [2], when: (b) => b.id === 0},
      {job: 'glide', when: (b, s) => firstLeft(b, s) && b.id !== 0 && b.x < 225},
      {job: 'guard', after: [4], when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x <= ex && !onfoot(s).some((l) => l.glide && l.id !== 0 && l.dir < 0 && l.x >= b.x - 1)},
      build, tunnel, {...sendEdge, after: [6]}, ...sendRest], {end: 220});
    runs.push({...r, tag: 'right scout stopped at ' + sx + ', ' + wait + ' s, left guard ' + ex + ': ' + r.home});
  }
  table('3. right Guard on the right scout, then a Guard behind it and the scout sent on', runs); }
// 4. both Guards stand before the left scout has gone: send the left guard walking, Glide to the next one, the third Guard to the one after
// 5. and both Guards first of all (no scout gone): the same, and the last one up goes down the right side
for (const both of [false, true]) if (!only || only === (both ? '5' : '4')) { const runs = [];
  for (const xg of [300, 360, 400]) for (const wait of [0, 2, 5, 9]) for (const near of [14, 24, 40]) for (const ex of [185, 205]) for (const gap of both ? [12, 16, 24] : [0]) {
    let t0 = null; const g = (d) => d && d.id;
    const acts = [both ? {job: 'guard', when: (b) => b.id === 0 && at(b, T) && b.x >= xg} : glide0,
      both ? {job: 'guard', when: (b) => b.id === 1 && at(b, T) && b.dir < 0 && b.x <= 190} : {job: 'guard', when: (b) => at(b, T) && b.dir > 0 && !b.glide && b.x >= xg},
      both ? {job: 'nothing', when: () => false} : {job: 'guard', after: [1], when: (b) => at(b, T) && b.dir < 0 && b.x <= 190}];
    const left = (d) => (both ? d[1] : d[2]);
    acts.push(
      {release: true, after: [both ? 1 : 2], when: (b, s, d) => { if (b.id !== left(d).id || s.spawned < 10) return false; t0 ??= s.time; if (s.time < t0 + wait) return false;
        const k = onfoot(s).filter((l) => l.dir < 0).sort((p, q) => p.x - q.x)[0]; return !!k && k.x - b.x < near; }},
      {job: 'glide', after: [3], when: (b, s) => firstLeft(b, s)},
      {job: 'guard', after: [4], when: (b, s) => at(b, T) && b.dir < 0 && !b.glide && b.x <= ex && !onfoot(s).some((l) => l.glide && l.dir < 0 && l.x >= b.x - 1)},
      build, tunnel);
    if (!both) acts.push({...sendEdge, after: [5, 6]}, ...sendRest);
    else { let t1 = null;
      // the left guard is sent walking at the moment the last one it turned is far ahead; it gets the second Glide; the right guard is sent just before it comes
      acts.push({release: true, after: [5, 6], when: (b, s, d) => stands(s) && b.id === d[5].id && onfoot(s).filter((l) => l.dir > 0).every((l) => l.x - b.x > 45)},
        {job: 'glide', after: [8], when: (b, s, d) => b.id === d[5].id},
        {release: true, after: [9], when: (b, s, d) => { const k = s.lems[d[5].id]; return b.id === 0 && k.alive && k.dir > 0 && b.x - k.x < gap; }}); }
    const r = play(acts, {end: 240});
    runs.push({...r, tag: 'right guard ' + xg + ', ' + wait + ' s, next within ' + near + ', third at ' + ex + (both ? ', gap ' + gap : '') + ': ' + r.home});
  }
  table(both ? '5. both Guards first of all, then left side as in 4 and the left guard last down the right' : '4. both Guards before the left scout has gone', runs); }
