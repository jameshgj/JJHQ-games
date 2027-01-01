// one case of guards.mjs d, told step by step. usage: node dcase.mjs <x of the first guard> <wait>
import {R, F, fresh, play, verdict} from './lib.mjs';
const gx = +process.argv[2], wait = +process.argv[3]; let t1 = null, t2 = null, last = '';
const s = fresh();
const say = (q, w) => console.log(q.time.toFixed(2), w, q.lems.filter((l) => l.alive && l.y < 410).map((l) => l.id + (l.state === 'guard' ? 'G' : '') + ':' + l.x.toFixed(1) + (l.dir > 0 ? '>' : '<')).join(' '));
play(s, {g: null, k: null, bx: 346, patient: () => t2 === null || !s.did.built, each: (q) => {
  const a = q.lems[0]; if (!a) return;
  if (t1 === null && a.state === 'walk' && a.x >= gx && R.give(q, a, 'guard')) { t1 = q.time; say(q, 'first guard'); }
  if (t1 !== null && t2 === null && q.time >= t1 + wait) {
    const near = q.lems.filter((l) => l !== a && l.alive && l.state === 'walk' && l.x < a.x).sort((u, v) => v.x - u.x)[0];
    if (near && R.give(q, near, 'guard')) { t2 = q.time; q.did.guard = true; R.give(q, a, 'glide'); say(q, 'second guard #' + near.id); }
  }
  if (t2 !== null && !q.did.sent && q.time > t2 + 0.6) { say(q, 'before sending #0'); q.did.sent = R.release(q, a); }
  if (q.did.sent && q.time < t2 + 3 && Math.round(q.time * 30) % 15 === 0) say(q, '');
  if (s.deaths.length !== +last) { last = s.deaths.length; say(q, 'lost ' + last); }
}}, 120);
console.log(verdict(s));
