// Which sets of jobs bring the band home from the ice room? The band got there with a Guard first in the run (bypass1.mjs); one Guard stands before the
// deep drop. usage: node ends.mjs <jobs e.g. dig1,tunnel1,slant1> [depth] [cell width] [seconds] [again]
import * as L from './lib.mjs'; import {explore, summary} from './explore.mjs';
const jobs = Object.fromEntries((process.argv[2] || 'dig1,tunnel1,slant1').split(',').filter(Boolean).map((s) => [s.slice(0, -1), +s.slice(-1)]));
const depth = +(process.argv[3] || 3), q = +(process.argv[4] || 5), secs = +(process.argv[5] || 1500), again = +(process.argv[6] || 0);
const root = L.carry(L.createGame(L.level, L.cells), L.scoutFirst(), {stopWhen: (s) => s.lems.some((b) => b.state === 'walk' && b.dir < 0 && b.y > 595 && b.x < 290)}).state;
for (const j of L.JOBS) root.counts[j] = jobs[j] || 0;
console.log('root at', root.time.toFixed(1), 's; tray now', JSON.stringify(root.counts));
summary(explore(root, {depth, q, label: process.argv[2], maxMs: secs * 1000, again, filter: (a) => a[3] !== 'release'}));
