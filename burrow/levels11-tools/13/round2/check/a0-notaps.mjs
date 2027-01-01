// No taps at all: what happens, and when does each one die?
import {play, brief} from './lib.mjs';
const tr = [];
let last = -1;
const r = play([], {stopStuck: false, onStep: (s) => { if (Math.floor(s.time) !== last) { last = Math.floor(s.time); tr.push(last + 's: ' + s.lems.filter((b) => b.alive).map((b) => `#${b.id + 1}@${b.x.toFixed(0)},${b.y.toFixed(0)}${b.state === 'walk' ? (b.dir > 0 ? '>' : '<') : b.state[0]}`).join(' ')); } }});
console.log(brief(r), r.endReason);
console.log(r.events.map((e) => JSON.stringify(e)).join('\n'));
console.log(tr.slice(0, 14).join('\n'));
