// Point d: wrong orders and what they cost; and is there a way back? Then the ten taps of part 4.
import {play, clone, R, level} from './lib.mjs'; import {game} from './player.mjs';
const top = (b) => b.y === 330 && b.state === 'walk', W = (b) => b.state === 'walk', alive = (s) => s.lems.filter((b) => b.alive && b.state !== 'dead');
const line = (r) => `${r.s.home}h/${r.s.lost}L/${alive(r.s).length}out t${r.s.time.toFixed(0)}${r.s.stuck ? ' stuck' : ''} [${r.taps.map((t) => (t.e.release ? 'rel' : t.e.job) + '#' + t.where.match(/#(\d+) at \(([\d.]+)/).slice(1).join('@') + (t.ok ? '' : ' REFUSED') + ' ' + t.t.toFixed(1) + 's').join(', ')}]`;
const slope = (b) => b.glide && W(b) && b.y > 420 && b.y < 507 && b.dir > 0;
const gR = (k, x = 400) => ({job: 'guard', when: (b) => b.id === k && top(b) && b.dir > 0 && b.x > x});
const glR = {job: 'glide', when: (b) => b.id === 0 && top(b) && b.x > 300}, tun = {job: 'tunnel', when: (b) => W(b) && b.y === 607 && b.dir < 0 && b.x < 400};
const glL = (id) => ({job: 'glide', when: (b) => b.id === id && top(b) && b.dir < 0 && b.x < 230}), gL = (id) => ({job: 'guard', when: (b) => b.id === id && top(b) && b.dir < 0 && b.x < 190});
const bld = {job: 'build', when: (b) => slope(b) && b.x > 100};
const built = (s) => s.counts.build === 0 && !s.lems.some((b) => b.state === 'build');
const relL = (c = built) => ({release: true, when: (b, s) => b.x < 240 && c(s)}), relR = (c) => ({release: true, when: (b, s) => b.x > 300 && c(s)});
const allDown = (s) => s.spawned === 10 && alive(s).filter((b) => b.y <= 331).length === 1;
const o = {until: 260};
const onTop = (s) => alive(s).filter((b) => b.y <= 331);
const loneRight = (b, s) => built(s) && s.time > 36 && top(b) && b.dir > 0 && onTop(s).every((l) => l === b || l.state === 'guard' || l.dir < 0) && !onTop(s).some((l) => l.state === 'guard' && l.x < 240);
console.log('d1 left first, a right scout from the last of the band', line(play([gR(0), glL(1), gL(2), bld, relL(), {job: 'glide', when: loneRight}, relR((s) => s.counts.glide === 0 && built(s)), tun], o)));
for (const [n, f] of [['step', (b) => b.id === 2 && W(b) && b.y === 553], ['pit, facing right', (b) => b.id === 2 && W(b) && b.y > 612 && b.dir > 0 && b.x < 192], ['pit, facing left', (b) => b.id === 2 && W(b) && b.y > 612 && b.dir < 0]])
  console.log('d7 missed the slope, Build on ' + n, line(play([glR, gR(1), glL(2), gL(3), {job: 'build', when: f}, tun], {until: 110})));
{ const h = {}; for (let T = 22; T < 60; T += 0.5) { const r = play([glR, gR(1), glL(2), gL(3), tun, bld, {release: true, at: T, when: (b) => b.x > 300}, relL((s) => built(s))], {until: 200, log: false}); (h[r.s.home] ??= []).push(T); } console.log('d4 right Guard sent at T (22..60 s), left one once the stair stands: home ->', Object.entries(h).map(([k, v]) => `${k}: ${v.length}x ${v[0]}..${v.at(-1)}`).join(' | ')); }
{ const h = {}; for (let T = 20; T < 40; T += 0.5) { const r = play([glR, gR(1), glL(2), gL(3), tun, bld, {release: true, at: T, when: (b) => b.x < 240}, relR(allDown)], {until: 200, log: false}); (h[r.s.home] ??= []).push(T); } console.log('d5 left Guard sent at T (20..40 s, stair from 33 s): home ->', Object.entries(h).map(([k, v]) => `${k}: ${v.length}x ${v[0]}..${v.at(-1)}`).join(' | ')); }
// way back from two dead ends: try the left Guard's release at every half second for five minutes, the best glider each time
function best(name, pre, s0, rest) { let bst = null; const base = play(pre, {until: s0, log: false}).s; for (let T = s0; T < 330; T += 0.5) { while (base.time < T) R.step(base, 1 / 60); const c = alive(base).filter((b) => top(b) && b.dir < 0).sort((a, b) => a.x - b.x)[0]; if (!c) continue;
  const r = play([{job: 'glide', when: (b) => b.id === c.id}, {release: true, when: (b) => b.x < 240}, {job: 'build', when: (b) => b.id === c.id && slope(b) && b.x > 138}, ...rest], {until: T + 120, s: base, log: false}); const safe = r.s.home + alive(r.s).length; if (!bst || safe > bst[0]) bst = [safe, T, r.s.home, r.s.lost]; } console.log(name, 'most still alive', bst[0], 'at release', bst[1] + 's', 'home', bst[2], 'lost', bst[3]); }
if (process.argv[2] === 'deep') { best('d3 right scout down, both Guards, then left scout:', [glR, gR(1), gL(2), tun], 40, [relR(allDown)]); best('d2 both Guards, no scout at all:', [gR(0), gL(1)], 30, [relR(allDown)]); }
