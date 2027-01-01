import {R, F} from './mine.mjs'; import {quick, auto, go} from './auto.mjs'; import {verdict} from './mine.mjs';
const o = {gl: 255, gx: 268, bx: 300, wait: 12};
for (const [job, k, t] of [['guard', 3, 5.23], ['guard', 4, 7.2], ['glide', 3, 6.2]]) { const s = quick(); while (s.time < t) { auto(s, o); R.step(s, F); } console.log(job, k, R.give(s, s.lems[k], job)); go(s, o, 175); console.log(verdict(s), '\n  ' + s.log.slice(0, 9).join('\n  ')); }
