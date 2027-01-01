// node replay.mjs fps job:id:time job:id:time ...   ("release" is a job too). Prints what happens.
import {play} from './lib.mjs';
const [fps, ...t] = process.argv.slice(2);
play(t.map((q) => { const [job, id, at] = q.split(':'); return job === 'release' ? {release: true, id: +id, t: +at - 2e-3} : {job, id: +id, t: +at - 2e-3, retry: true}; }), {fps: +fps, log: true, max: 260});
