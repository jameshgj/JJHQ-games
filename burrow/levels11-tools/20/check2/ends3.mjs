// Part 1, every place: the game is brought to a key moment of the real solution, with a job taken away (spent up in the run, say), and from there every job left, and every Guard sent
// walking, is tried at every place a walker passes, job after job. usage: node ends3.mjs <case> [cell] [depth] [seconds] [states kept a depth] [kept per set of jobs]
import * as L from './lib2.mjs'; import {explore, summary} from './explore2.mjs';
const which = process.argv[2], q = +(process.argv[3] || 4), depth = +(process.argv[4] || 5), secs = +(process.argv[5] || 200), width = +(process.argv[6] || 1e9), perKey = +(process.argv[7] || 1e9);
const top = (gid, gx) => ({n: 'topGuard', job: 'guard', w: (b) => b.id === gid && b.y < 331 && b.x <= gx});
const onIce = (s) => L.room(s.lems[0]) === 'ice floor' && s.lems[0].state === 'walk', inRoom = (r) => (s) => L.room(s.lems[0]) === r && s.lems[0].dir > 0 && s.lems[0].state === 'walk';
const digTurned = {w: (b) => !b.glide && L.room(b) === 'run patch' && b.x > 255 && b.x < 290 && b.id > 1};
const cases = {
  // the scout on the ice floor, both stairs up, the band in the hollow; one Guard is gone without having stood anywhere
  oneGuard: () => [L.orders({guard1: null, tunnel2: null}), onIce, {guard: 1}],
  // the same, the other Guard really stands up in the run (number 2, then number 3), and can be sent walking
  topGuard2: () => [L.orders({guard1: null, tunnel2: null, dig: digTurned, extra: [top(1, 232)]}), onIce, {}],
  topGuard3: () => [L.orders({guard1: null, tunnel2: null, dig: digTurned, extra: [top(2, 310)]}), onIce, {}],
  // the Dig never given: a Guard holds the band in the run while the scout does all its work
  noDig: () => [L.orders({guard1: null, tunnel2: null, dig: null, extra: [top(1, 232)]}), onIce, {}],
  // the Slant gone
  noSlant: () => [L.orders({guard1: null, tunnel2: null}), onIce, {slant: 0}],
  // one Build only: the scout stands before the second stair
  oneBuild: () => [L.orders({build2: null, guard1: null, tunnel2: null}), inRoom('rocks 2'), {build: 0}],
  // one Tunnel only: the scout has its first stair
  oneTunnel: () => [L.orders({tunnel1: null, build2: null, guard1: null, tunnel2: null}), (s) => s.counts.build === 1 && s.lems[0].state === 'walk', {tunnel: 1}],
  // no glider: a first one that dies, and the whole rest of the tray
  noGlide: () => [L.orders({glide: null, dig: {w: (b) => b.id > 0 && L.room(b) === 'run patch' && b.x < 280}}), (s) => s.counts.dig === 0 && s.spawned >= 5, {glide: 0}],
};
const [list, stop, tray] = cases[which](), r = L.carry(L.mk(), list, {stopWhen: stop, maxT: 120}), root = r.s; Object.assign(root.counts, tray);
console.log('==', which, 'root at', root.time.toFixed(1), 's, tray', JSON.stringify(Object.fromEntries(Object.entries(root.counts).filter((e) => e[1]))), '|', root.lems.filter(L.live).map((b) => '#' + b.id + ' ' + L.room(b) + ' ' + b.state[0]).join(', '));
summary(explore(root, {depth, q, label: which, maxMs: secs * 1000, again: 1, tail: 32, width, perKey}), (t) => console.log(String(t).slice(0, 420)), 6);
