// Any lemming made the Guard in the sub-step he lands on the ledge (60 fps): how many pass him and die, frame 0..3
import {landGuard} from './dbg.mjs';
for (const fps of [30, 60]) for (const k of [0, 1, 2]) console.log(fps, 'fps, frame', k, [1, 2, 3, 4].map((id) => { const r = landGuard(fps, id, k); return `#${id}: x ${r.g?.x} lost ${r.lost - (id - 1)} (+${id - 1} gone before)`; }).join(' | '));
