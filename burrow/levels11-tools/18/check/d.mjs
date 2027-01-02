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
console.log('d0 plan            ', line(play([glR, gR(1), glL(2), gL(3), tun, bld, relL(), relR(allDown)], o)));
console.log('d1 left first, right scout last', line(play([gR(0), glL(1), gL(2), bld, relL(),
  {job: 'glide', when: (b, s) => built(s) && top(b) && b.dir > 0 && b.x > 200 && alive(s).filter((l) => l.y <= 331).length === 2},
  {release: true, when: (b, s) => b.x > 300 && s.counts.glide === 0 && alive(s).filter((l) => l.y <= 331).length === 2 && s.lems.some((l) => l.glide && l.y === 330 && l.dir > 0 && l.x > 330)}, tun], o)));
console.log('d4 right Guard sent first, stair up', line(play([glR, gR(1), glL(2), gL(3), tun, bld, relR(built), relL((s) => built(s) && !s.lems.some((b) => b.state === 'guard' && b.x > 300))], o)));
for (const q of [0, 3, 6, 9]) console.log(`d5 left Guard sent when the stair has ${q} twigs`, line(play([glR, gR(1), glL(2), gL(3), tun, {...bld, when: (b) => slope(b) && b.x > 60}, relL((s) => s.lems.some((b) => b.state === 'build' && b.q >= q)), relR(allDown)], o)));
console.log('d5b left Guard sent as the left scout lands', line(play([glR, gR(1), glL(2), gL(3), tun, bld, relL((s) => s.lems.some((b) => b.glide && b.id === 2 && b.y >= 500)), relR(allDown)], o)));
console.log('d6 Tunnel missed (scout let go home)', line(play([glR, gR(1), glL(2), gL(3), bld, relL(), {...relR(allDown)}], o)));
for (const [n, f] of [['step', (b) => b.glide && W(b) && b.y === 553], ['pit right', (b) => b.glide && b.id === 2 && W(b) && b.y > 612 && b.dir > 0 && b.x < 192], ['pit left', (b) => b.glide && b.id === 2 && W(b) && b.y > 612 && b.dir < 0], ['hall, right scout', (b) => b.id === 0 && W(b) && b.y === 607], ['ledge, right scout', (b) => b.id === 0 && W(b) && b.y === 535 && b.dir < 0], ['upslope', (b) => b.glide && W(b) && b.y < 500 && b.y > 340 && b.dir < 0]])
  console.log('d7 Build on ' + n, line(play([glR, gR(1), glL(2), gL(3), {job: 'build', when: f}, tun, bld, relL((s) => built(s) && s.time > 60), relR(allDown)], {until: 150})));
console.log('d8 all down the left, no right scout', line(play([gR(0), glL(1), gL(2), bld, relL(), {job: 'glide', when: (b, s) => b.state === 'guard' && allDown(s)}, relR((s) => allDown(s) && s.counts.glide === 0)], {until: 200})));
// way back from two dead ends: try the left Guard's release at every half second for five minutes, the best glider each time
function best(name, pre, s0, rest) { let bst = null; const base = play(pre, {until: s0, log: false}).s; for (let T = s0; T < 330; T += 0.5) { while (base.time < T) R.step(base, 1 / 60); const c = alive(base).filter((b) => top(b) && b.dir < 0).sort((a, b) => a.x - b.x)[0]; if (!c) continue;
  const r = play([{job: 'glide', when: (b) => b.id === c.id}, {release: true, when: (b) => b.x < 240}, {job: 'build', when: (b) => b.id === c.id && slope(b) && b.x > 138}, ...rest], {until: T + 120, s: base, log: false}); const safe = r.s.home + alive(r.s).length; if (!bst || safe > bst[0]) bst = [safe, T, r.s.home, r.s.lost]; } console.log(name, 'most still alive', bst[0], 'at release', bst[1] + 's', 'home', bst[2], 'lost', bst[3]); }
if (process.argv[2] === 'deep') { best('d3 right scout down, both Guards, then left scout:', [glR, gR(1), gL(2), tun], 40, [relR(allDown)]); best('d2 both Guards, no scout at all:', [gR(0), gL(1)], 30, [relR(allDown)]); }
