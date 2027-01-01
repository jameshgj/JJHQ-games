// Part e: awkward taps of my own. Each: what the game answered, then the best my player can do (19 tempers), with the taps it took.
import {newGame, act, tick, clone, band, place} from './lib.mjs'; import {carryOn} from './player.mjs'; import {best, TEMPERS} from './answers.mjs'; import {tapWhen, crossing, res, leftOf} from './common.mjs';
const L = (x, y0 = 399, y1 = 401) => crossing(x, -1, y0, y1), Rt = (x, y0 = 399, y1 = 401) => crossing(x, 1, y0, y1);
const wait = (s, t) => { const e = s.time + t; while (!s.over && s.time < e) tick(s); };
const good = (upTo) => { const s = newGame(); const r = tapWhen(s, L(346), 'build'); if (upTo === 'build') return s; while (r.b.state === 'build') tick(s); if (upTo === 'stair') return s; tapWhen(s, L(235, 360, 386), 'tunnel'); if (upTo === 'tunnel') return s; tapWhen(s, L(120, 400, 410), 'guard'); return s; };
const landed = (s) => s.lems.find((b) => b.alive && b.state === 'walk' && b.y === 407 && b.x < 156 && b.dir < 0);
const C = {
  '1 two Builds in one second at the blue wall': () => { const s = newGame(); tapWhen(s, L(353), 'build'); tapWhen(s, L(353), 'build'); return s; },
  '2 Build, and at once the Guard on the next one right behind the builder': () => { const s = newGame(); tapWhen(s, L(350), 'build'); tapWhen(s, L(354), 'guard'); return s; },
  '3 Guard, Tunnel and Build on the builder while it builds': () => { const s = good('build'); wait(s, 1); const b = s.lems.find((q) => q.state === 'build'); for (const j of ['guard', 'tunnel', 'build']) act(s, b.id, j); return s; },
  '4 Build in the very moment it turns at the blue wall (still facing us)': () => { const s = newGame(); tapWhen(s, (g) => g.lems.find((b) => b.turn > 0 && b.x > 350), 'build'); return s; },
  '5 Guard on the builder the moment the stair is done': () => { const s = good('build'); const b = s.lems.find((q) => q.state === 'build'); while (b.state === 'build') tick(s); act(s, b.id, 'guard'); return s; },
  '6 Guard the very tick the first one lands under the shelf': () => { const s = good('tunnel'); tapWhen(s, landed, 'guard'); return s; },
  '7 Guard on the last unit of the shelf (x 154 to 155)': () => { const s = good('tunnel'); tapWhen(s, L(155, 370, 380), 'guard'); return s; },
  '8 Guard on the ridge, then Build on one it has just turned, towards the shaft': () => { const s = good('guard'); tapWhen(s, (g) => g.lems.find((b) => b.state === 'walk' && b.dir > 0 && b.turn > 0 && b.y > 400 && b.y < 410 && b.x < 156), 'build'); return s; },
  '9 the same, in the last unit before the shaft (x 153)': () => { const s = good('guard'); tapWhen(s, Rt(153, 400, 410), 'build'); return s; },
  '10 Build under the falling ones at the foot of the shaft': () => { const s = good('guard'); tapWhen(s, (g) => g.lems.find((b) => b.state === 'walk' && b.y > 500 && b.x < 170), 'build'); return s; },
  '11 Build in the gallery so that the stair goes over the door (x 320)': () => { const s = good('guard'); tapWhen(s, Rt(320, 500, 530), 'build'); return s; },
  '12 Guard right in front of the door (x 362)': () => { const s = good('tunnel'); tapWhen(s, (g) => g.lems.find((b) => b.alive && b.x < 60 && b.y > 460), 'build'); wait(s, 1); return s; },
  '13 two Tunnels in one second, the second on the next one on the stair': () => { const s = good('stair'); tapWhen(s, L(240, 355, 386), 'tunnel'); tapWhen(s, L(250, 355, 392), 'tunnel'); return s; },
  '14 second Build on the one that follows the builder up the half-built stair': () => { const s = good('build'); wait(s, 4); tapWhen(s, (g) => g.lems.find((b) => b.state === 'walk' && b.dir < 0 && b.y < 396 && b.y > 340 && b.x > 219), 'build'); return s; },
  '15 Guard on the half-built stair, right behind the builder': () => { const s = good('build'); wait(s, 4); tapWhen(s, (g) => g.lems.find((b) => b.state === 'walk' && b.dir < 0 && b.y < 396 && b.y > 340 && b.x > 219), 'guard'); return s; },
  '16 Build on the ridge straight under the ice curtain, walking left (x 124)': () => { const s = good('tunnel'); tapWhen(s, L(124, 400, 410), 'build'); return s; },
  '17 Build on the shelf, walking left (x 175)': () => { const s = good('tunnel'); tapWhen(s, L(175, 370, 380), 'build'); return s; },
  '18 Build on the last units of the ridge before the pit (x 72)': () => { const s = good('tunnel'); tapWhen(s, L(72, 400, 410), 'build'); return s; },
  '19 Guard in the pit on the first one there': () => { const s = good('tunnel'); tapWhen(s, L(40, 460, 470), 'guard'); return s; },
  '20 Guard on the ridge and sent on in the same second': () => { const s = good('guard'); wait(s, 0.4); act(s, s.lems.find((b) => b.state === 'guard').id, 'release'); return s; },
  '21 Tunnel on the ice step with the feet at 377, while another tunnels from the stair': () => { const s = good('tunnel'); tapWhen(s, L(226, 360, 380), 'tunnel'); return s; },
};
const only = process.argv[2];
for (const [name, f] of Object.entries(C)) { if (only && !name.startsWith(only + ' ')) continue; const s = f(), pre = s.info.given.map((g) => `${g.what}#${g.id}@${g.x},${g.y}`).join(' '), no = s.info.refused.map((r) => `${r.what}: "${r.why}"`).join(' '), at = s.time, left = leftOf(s); const b = best(s, 10), first = (() => { const c = clone(s); carryOn(c, {}); return c.home; })();
  console.log(`${name}\n   ${pre} (${at.toFixed(1)} s, tray ${left})${no ? ' refused ' + no : ''} -> plain player ${first}, best ${b.s.home} home [${JSON.stringify(TEMPERS[b.i])}] ${b.s.time.toFixed(0)} s: ${b.s.info.given.slice(s.info.given.length).map((g) => `${g.what}#${g.id}@${g.x},${g.y}`).join(' ')}${b.s.info.deaths ? ' DEATHS' : ''} drop ${b.s.info.maxDrop.toFixed(0)}`); }
