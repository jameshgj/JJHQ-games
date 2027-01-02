import {play, count} from './lib.mjs';
import demo from '/home/claude/work/critter/levels/both-sides/demo.js';
for (const dt of [1/60, 1/30, 1/50, 1/20, 1/120]) { const r = play(demo.map((d) => ({...d})), {dt, until: 400}); if (dt === 1/60) for (const l of r.log.filter((l) => /TAP|LOST|OVER|STUCK/.test(l))) console.log('  ' + l); console.log((1/dt).toFixed(0) + '/s', count(r.s)); }
