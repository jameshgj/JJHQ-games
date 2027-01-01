// Plays of Level 15 for the measurements. The level folder comes from LEVEL_DIR, else the installed one.
import fs from 'node:fs';
const C = '/home/claude/work/critter/';
export const R = await import(C + 'engine/rules.js');
export const DIR = process.env.LEVEL_DIR || C + 'levels/waiting-pit';
export const level = JSON.parse(fs.readFileSync(DIR + '/level.json'));
export const cells = new Uint8Array(fs.readFileSync(DIR + '/mask.bin'));
const bp = JSON.parse(fs.readFileSync(DIR + '/blueprint.json'));
export const G = bp.geometry;        // the numbers gen15.py used: H S L2 T PL PR P W1 w1 HX RW FX WX x0 DX L CM RS SX
export function fresh(emit) { const s = R.createGame(level, cells); s.deaths = []; s.pieces = 0; s.emit = emit || ((t, d) => { if (t === 'lost') s.deaths.push({how: d.how, x: Math.round(d.x), y: Math.round(d.y), t: +s.time.toFixed(2)}); if (t === 'stepPlaced') s.pieces++; }); return s; }
export function clone(s) {
  const c = {...s, grid: {}, lems: s.lems.map((b) => ({...b, aim: b.aim ? {...b.aim} : null})), counts: {...s.counts}, seen: new Set(s.seen), deaths: s.deaths.slice()};
  for (const k in s.grid) c.grid[k] = s.grid[k].slice();
  c.emit = (t, d) => { if (t === 'lost') c.deaths.push({how: d.how, x: Math.round(d.x), y: Math.round(d.y), t: +c.time.toFixed(2)}); if (t === 'stepPlaced') c.pieces++; };
  return c;
}
export const walker = (b) => b.alive && b.state === 'walk' && !b.aim;
export const on = (b, y, r = 9) => Math.abs(b.y - y) < r;
const floor1 = (x) => { const q = G.plate; for (let i = 1; i < q.length; i++) if (x <= q[i][0]) return q[i - 1][1] + (q[i][1] - q[i - 1][1]) * (x - q[i - 1][0]) / (q[i][0] - q[i - 1][0]); return q[q.length - 1][1]; };
// where a lemming is, in words
export function zone(s, b) {
  const {H, S, L2, T, PL, PR, P, W1, w1, HX, FX, WX, L, CM, RS, SX} = G;
  if (R.isStair(s, b.x, b.y + 0.5) && b.y < S + 2 && b.x > P) return 'on the first stair';
  if (R.isStair(s, b.x, b.y + 0.5) && b.y > S + 60) return 'on the second stair';
  if (R.isStair(s, b.x, b.y + 0.5)) return 'on another stair';
  if (b.x < P && b.y > H + 8 && !(b.x > RS && b.y < floor1(b.x) + 9)) return b.x < PR + 2 ? 'pit' : b.y > H + 20 ? 'tunnel or hollow' : 'hill';
  if (b.y < H + 1.5) return b.x < L ? 'shaft' : b.x < PL ? 'hill, stone by the lip' : b.x < PR ? 'hill, snow patch' : b.x < SX ? 'hill, ice left of the burrow' : 'hill, burrow to chute';
  if (b.x < P) return 'first chute';
  if (b.y < S + 2) return b.x < W1 ? 'shore' : 'far bank';
  if (b.y < L2 - 2) return 'falling';
  if (b.x >= HX - 4) return 'landing';
  if (b.x > FX) return 'second chute';
  return b.x > WX ? 'foot of the second chute' : 'door side';
}
// An able player who goes by the idea. o: {xb1, xd, k (which returner digs), xb2, hold: {job: until this time}, lateTunnel, off: [jobs it never gives]}
export function able(s, c, o = {}) {
  const {H, S, L2, T, PL, PR, P, W1, FX, WX} = G, off = o.off || [];
  const give = (key, b, job) => { if (R.give(s, b, job)) { c[key] = {id: b.id, x: b.x, t: s.time}; return true; } (c.no ||= []).push(key + ': ' + s.refusal.text); return false; };
  for (const b of s.lems) if (walker(b) && b.dir < 0 && on(b, H, 2) && b.x < G.SX && !c.back.includes(b.id)) c.back.push(b.id);
  if (!c.b1 && s.counts.build > 0 && !off.includes('build')) { const b = s.lems.find((l) => walker(l) && l.dir > 0 && on(l, S) && l.x >= (o.xb1 ?? 345) && l.x < W1); if (b) give('b1', b, 'build'); }
  if (!c.dig && s.counts.dig > 0 && !off.includes('dig')) { const id = c.back[(o.k ?? 1) - 1], b = id !== undefined && s.lems[id]; if (b && walker(b) && b.dir < 0 && on(b, H, 2) && b.x <= (o.xd ?? 112) && b.x > PL) give('dig', b, 'dig'); }
  if (!c.b2 && s.counts.build > 0 && !off.includes('build')) { const b = s.lems.find((l) => walker(l) && l.dir < 0 && l.y > T - 9 && l.x <= (o.xb2 ?? 328) && l.x > WX + 9); if (b) give('b2', b, 'build'); }
  if (!c.tun && s.counts.tunnel > 0 && c.dig && !off.includes('tunnel') && s.time >= (o.tunAt ?? 0)) {
    const busy = s.lems.some((l) => l.alive && (l.state === 'build' || l.state === 'dig' || (l.state === 'walk' && l.dir < 0 && l.x > PR && l.y < S + 2)));
    if (o.tunAt !== undefined || (s.spawned >= level.total && !busy)) { const b = s.lems.find((l) => walker(l) && zone(s, l) === 'pit' && l.dir > 0); if (b) give('tun', b, 'tunnel'); }
  }
}
export function play({s = fresh(), c = {back: []}, o = {}, dt = 1 / 30, limit = 260, each = null, until = null} = {}) {
  while (!s.over && s.time < limit) {
    if (each) each(s, c);
    able(s, c, o);
    R.step(s, dt);
    if (until && until(s, c)) break;
    if (s.stuck && !(s.counts.tunnel > 0 && c.dig && !c.tun && o.tunAt !== undefined && s.time < o.tunAt + 60)) break;
  }
  return {s, c, home: s.home, lost: s.lost, time: s.time, stuck: s.stuck};
}
