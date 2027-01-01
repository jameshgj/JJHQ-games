// The checker's own harness for Level 14. Nothing here comes from the builder's scripts except the idea of how to copy a game.
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
export const R = await import(C + 'engine/rules.js');
const D = C + 'levels/the-scout/';
export const level = JSON.parse(fs.readFileSync(D + 'level.json', 'utf8'));
export const cells = new Uint8Array(fs.readFileSync(D + 'mask.bin'));
export const W = 480, H = 1040, F = 1 / 30;
export function watch(s) {
  s.log = s.log || [];
  s.emit = (t, e) => {
    if (t === 'lost') s.log.push(`${s.time.toFixed(2)} LOST #${s.lems.findIndex((b) => b.state === 'dead' && b.t === 0)} ${e.how} at ${e.x.toFixed(0)},${e.y.toFixed(0)}`);
    if (t === 'landed' && e.drop > 30) s.log.push(`${s.time.toFixed(2)} landed #${e.lem.id} drop ${e.drop.toFixed(0)}${e.lem.gliding ? ' (glide)' : ''} at ${e.lem.x.toFixed(0)},${e.lem.y.toFixed(0)}`);
    if (t === 'stuck') s.log.push(`${s.time.toFixed(2)} STUCK`);
    if (t === 'hopeless') s.log.push(`${s.time.toFixed(2)} HOPELESS`);
  };
  return s;
}
export const fresh = (lv = level, c = cells) => watch(R.createGame(lv, c));
export const give = (s, b, job) => {
  const ok = R.give(s, b, job);
  s.log.push(`${s.time.toFixed(2)} ${job} #${b ? b.id : '-'} at ${b ? b.x.toFixed(1) + ',' + b.y.toFixed(0) + (b.dir > 0 ? ' >' : ' <') : ''}${ok ? '' : ' REFUSED: ' + s.refusal.code}`);
  return ok;
};
export const free = (s, b) => { const ok = R.release(s, b); s.log.push(`${s.time.toFixed(2)} sent walking #${b.id} ${b.dir > 0 ? '>' : '<'}`); return ok; };
// orders: a list of {when(s) -> true, act(s)}; each is done once, in any order
export function play(s, orders, limit = 240, dt = F) {
  const left = orders.slice();
  while (!s.over && s.time < limit) {
    for (let i = 0; i < left.length; i++) { const r = left[i](s); if (r) { left.splice(i, 1); i--; } }
    R.step(s, dt);
    if (s.stuck && !left.length) break;
  }
  return s;
}
export const verdict = (s) => `${s.home} home, ${s.lost} lost, ${s.lems.filter((b) => b.alive).length} out, t ${s.time.toFixed(1)}${s.over ? ' over' : ''}${s.stuck ? ' stuck' : ''}`;
