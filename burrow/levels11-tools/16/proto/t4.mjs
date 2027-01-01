import {build} from './shape3.mjs'; import {play, R} from './lib.mjs';
const q = {H: 23, ...JSON.parse(process.argv[2] ?? '{}')}; const L = build(q), p = L.p;
const walk = (b) => b.state === 'walk' && !b.aim, noB = (s) => !s.lems.some((l) => l.alive && l.state === 'build');
const onF = (b) => walk(b) && Math.abs(b.y - p.F) < 2 && b.x < p.xf && b.x > p.rf, inPit = (b) => walk(b) && b.y > p.pitY - 14 && b.y <= p.pitY && b.x < p.rf;
const B1 = {job: 'build', when: (b) => walk(b) && b.dir < 0 && b.y === p.yR && b.x <= 340 && b.x > 338};
const T1 = {job: 'tunnel', after: [0], when: (b, s) => walk(b) && b.dir < 0 && b.y < p.yR - 2 && b.x < 345 && b.x > p.xs && noB(s)};
// rescue from the pit: a stair from its left part, then a tunnel over the ice foot
const rescue = (a, n = 1) => [{job: 'build', after: [a], when: (b, s) => inPit(b) && b.dir > 0 && b.x < 34 && noB(s) && s.lems.filter((l) => l.alive && l.state !== 'guard' && l.y > p.pitY - 14 && l.y <= p.pitY && l.x < p.rf).length >= n && s.lems.every((l) => !l.alive || l.y > p.F - 3)}, {job: 'tunnel', after: [a + 1], when: (b, s) => inPit(b) && b.dir > 0 && noB(s)}];
const show = (nm, r) => console.log(nm.padEnd(46), 'home', r.home, 'lost', r.lost, 't', r.t, r.stuck ? 'stuck' : '', JSON.stringify(r.done.map((d) => d && [d.t, d.id, d.x, d.y])));
console.log('F', p.F, 'pit', p.pitY);
show('solution, guard on the first at F', play(L, [B1, T1, {job: 'guard', after: [1], when: (b) => onF(b) && b.dir < 0 && b.x < 115}]));
const nth = (k) => { const seen = new Set(); return (b, s) => { for (const l of s.lems) if (onF(l) && l.dir < 0 && l.x < 120) seen.add(l.id); return onF(b) && b.dir < 0 && b.x < 100 && [...seen][k - 1] === b.id; }; };
for (const k of [1, 2, 3, 4]) { show('guard on number ' + k, play(L, [B1, T1, {job: 'guard', after: [1], when: nth(k)}])); show('  and the rescue', play(L, [B1, T1, {job: 'guard', after: [1], when: nth(k)}, ...rescue(2)], {stopStuck: false})); }
show('no guard: rescue of all', play(L, [B1, T1, ...rescue(1, 10)], {stopStuck: false}));
let r1 = ''; for (let x = 153; x >= 70; x -= 12) { const r = play(L, [B1, T1, {job: 'build', after: [1], when: (b) => onF(b) && b.dir < 0 && b.x <= x}]); r1 += x + ':' + r.home + ' '; } console.log('no guard: the spare Build to the first on F at x:', r1);
// a stray Build on the ice shelf or in the tunnel's mouth, then the guard as soon as somebody is on F left of the curtain
let r2 = ''; for (let x = 216; x >= 155; x -= 4) { const r = play(L, [B1, T1, {job: 'build', after: [1], when: (b) => walk(b) && b.dir < 0 && b.y < p.iceTop + 3 && b.x <= x && b.x < p.xw}, {job: 'guard', after: [1], when: (b) => onF(b) && b.dir < 0 && b.x < 95}], {stopStuck: false, limit: 200}); r2 += x + ':' + (r.done[2] ? r.home : '-') + ' '; } console.log('stray Build on the shelf at x, guard after:', r2);
// pit rescue window
let r3 = ''; for (let x = 13; x <= 55; x += 1) { const r = play(L, [B1, T1, {job: 'build', after: [1], when: (b, s) => inPit(b) && b.dir > 0 && Math.abs(b.x - x) < 0.5 && s.time > 45}, rescue(2)[1]].map((a, i) => i === 3 ? {...a, after: [2]} : a), {stopStuck: false, limit: 200}); r3 += x + ':' + (r.done[2] ? r.home : '-') + ' '; } console.log('pit: Build (right walker) at x, then a Tunnel:', r3);
