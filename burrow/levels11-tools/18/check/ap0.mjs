import {adapt} from './ap.mjs'; import {top, W} from './kit.mjs';
const p = (n, r) => console.log(n.padEnd(52), r.sum.padEnd(14), JSON.stringify(r.T.map((t) => t.join(' '))).slice(0, 420));
p('adaptive, no slip', adapt());
const G = (id, f) => [{id, job: 'guard', when: f}];
p('left Guard too early (#3 at 386)', adapt({stray: G(3, (b) => top(b) && b.dir < 0 && b.x < 388)}));
p('Guard on the left scout', adapt({stray: G(2, (b) => b.glide && top(b) && b.dir < 0 && b.x < 218)}));
p('Guard on the right scout', adapt({stray: G(0, (b) => b.glide && top(b) && b.x > 400)}));
p('left Guard on #2 before he has his Glide', adapt({stray: G(2, (b) => top(b) && b.dir < 0 && b.x < 240)}));
p('Guard on #0 at once (x 260)', adapt({stray: G(0, (b) => top(b) && b.x > 260)}));
