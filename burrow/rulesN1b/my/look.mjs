// look.mjs TAGPART t id job [version]: replays a scan's state up to time t and draws the cells round the lemming, before and after
import {R, start, clone, run, ground, onStair} from './lib.mjs';
import {worlds} from './worlds.mjs';
const [tag, t_, id_, job, dt_ = '1/30', v = 'joined', pad = '34'] = process.argv.slice(2), dt = +eval(dt_), t = +t_, id = +id_;
const name = tag.split('/')[0]; let w; for (const s of [1]) for (const x of worlds(name, +(process.env.STEP ?? 1))) if (x.tag === tag) { w = x; break; }
const st = start(w.W); let tried = false; const b = () => st.lems.find((l) => l.id === id);
while (st.time < t - dt / 2) { R.joined.step(st, dt); const f = st.lems[0]; if (f && !tried && f.state === 'walk' && !f.turn && (f.x - w.bx) * f.dir >= 0 && f.dir === w.dir) { tried = true; R.joined.give(st, f, 'build'); } }
const draw = (s, x, y, B) => { const o = []; for (let j = Math.floor(y) - 26; j <= Math.floor(y) + 12; j += 1) { let l = String(j).padStart(4) + ' '; for (let i = Math.floor(x) - +pad; i <= Math.floor(x) + +pad; i++) { if (i < 0 || i >= w.W.w) { l += 'X'; continue; } const c = j * w.W.w + i, g = s.grid; const gone = B && B.grid.solid[c] && !g.solid[c]; l += i === Math.floor(x) && j === Math.floor(y) - 1 && !B ? '@' : gone ? '*' : g.stair[c] ? '=' : g.solid[c] ? (g.hard[c] ? (g.wood[c] ? 'I' : '#') : g.wood[c] ? 'w' : 'o') : g.water[c] ? '~' : '.'; } o.push(l); } return o.join('\n'); };
const q = b(); console.log(`t ${st.time.toFixed(3)} id ${id} x ${q.x.toFixed(2)} y ${q.y} dir ${q.dir} state ${q.state} on stair ${onStair(st, q)}`);
const s = clone(st), before = clone(st), p = s.lems.find((l) => l.id === id), x0 = p.x, y0 = p.y; const log = []; s.emit = (e, d) => { if (e === 'say') log.push(s.time.toFixed(2) + ' say: ' + s.say); else if (['landed', 'lost', 'digStopped', 'step'].includes(e)) log.push(s.time.toFixed(2) + ' ' + e + (d.lem ? ' ' + d.lem.id : '')); };
const ok = R[v].give(s, p, job); console.log(v, job, ok ? 'TAKEN' : 'refused ' + s.refusal.code, p.aim ? 'aim ' + JSON.stringify(p.aim) : p.state);
console.log(draw(st, x0, y0)); let last = ''; run(v, s, 16, dt, () => { const k = p.state + p.dir; if (k !== last) { log.push(`${s.time.toFixed(2)} ${p.state} dir ${p.dir} x ${p.x.toFixed(1)} y ${p.y.toFixed(1)}`); last = k; } });
console.log(log.slice(0, 14).join('\n')); console.log(JSON.stringify(ground(before, s)), 'lost', s.lost - before.lost, 'count back', s.counts[job] - before.counts[job] + 1);
if (ok) console.log(draw(s, x0, y0, before).split('\n').slice(0, 40).join('\n'));
