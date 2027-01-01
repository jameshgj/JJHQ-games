// Claim 4: Level 10 up to the Tunnel, real time, real touches, one tap a step as the test of the afternoon had it. What the PAGE saw when it handled the Tunnel's touch.
//   node l10_direct.mjs W H [early] [out.json]     early: the Tunnel is taken in hand before its step is due (a quicker player)
import fs from 'node:fs'; import * as L from './lib.mjs'; import {createGame, give} from '/home/claude/work/critter/engine/rules.js';
const [W, H] = process.argv.slice(2, 4).map(Number), early = process.argv.includes('early'), out = process.argv.find((a) => a.endsWith('.json'));
const dir = L.GAME + '/levels/home-before-dark/', level = JSON.parse(fs.readFileSync(dir + 'level.json', 'utf8')), cells = new Uint8Array(fs.readFileSync(dir + 'mask.bin'));
const b = await L.launch(), p = await L.phone(b, W, H, await L.serve(L.PACK), {before: [L.RECORDER]});
// by the right arrow from Level 1 to Level 10, as the test goes
for (let k = 0; k < 9; k++) { const was = (await L.state(p)).name; await L.tap(p, '#next'); await p.waitForFunction((n) => window.__demo.level && window.__demo.level.text.name !== n && window.__demo.view, {timeout: 60000}, was); await L.wait(150); }
await L.playReady(p); await L.tap(p, '#cardA'); await L.opened(p); await L.solution(p, 'home-before-dark');
await p.evaluate(() => { window.__snapFor = ['tunnel']; });
const used = [], steps = []; let hit = null;
while (!hit) {
  if (early && used.includes('dig1') && (await L.state(p)).job !== 'tunnel') await L.tap(p, L.jobSel('tunnel'));
  const due = await p.waitForFunction((used, DUE) => { const G = window.__demo; if (G.over || G.time > 120) return {stop: true}; return eval(DUE)(used) || false; }, {polling: 'raf', timeout: 300000}, used, L.DUE).then((x) => x.jsonValue());
  if (due.stop || due.release) break;
  if ((await L.state(p)).job !== due.job) await L.tap(p, L.jobSel(due.job));
  const at = await L.where(p, due.id); if (!at) continue;
  const left = (await L.state(p)).counts[due.job];
  await L.tapAt(p, at.x, at.y); await L.wait(60);
  const s = await L.state(p), spent = s.counts[due.job] < left;
  steps.push({key: due.key, wanted: due.id, got: spent ? s.sel : null});
  if (due.key === 'tunnel') hit = {due, at}; else if (spent) used.push(due.key); else await L.wait(120);
}
const r = await p.evaluate(() => { const r = window.__rec.findLast((x) => x.job === 'tunnel'), b64 = (a) => { let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); }; return {...r, snap: {...r.snap, grid: Object.fromEntries(Object.entries(r.snap.grid).map(([n, a]) => [n, b64(a)]))}}; });
// who could have taken it, by the rules, in the very state the page had at that instant: each asked on a fresh copy
const game = () => { const s = createGame(level, cells); Object.assign(s, {time: r.snap.time, lems: structuredClone(r.snap.lems), counts: {...r.snap.counts}, spawned: r.snap.spawned, home: r.snap.home, lost: r.snap.lost}); for (const [n, a] of Object.entries(r.snap.grid)) s.grid[n] = new Uint8Array(Buffer.from(a, 'base64')); return s; };
for (const l of r.lems) { const s = game(); l.can = give(s, s.lems.find((z) => z.id === l.id), 'tunnel'); l.why = l.can ? '' : s.refusal.text; }
const near = [...r.lems].sort((a, z) => a.d - z.d), d0 = near[0].d, right = near.find((l) => l.can && l.d <= d0 + 12), got = r.answers[0];
const wanted = near.find((l) => l.id === hit.due.id);
console.log(JSON.stringify({size: W + 'x' + H, early, steps}));
console.log('due: t ' + hit.due.t.toFixed(3) + ', lemming ' + hit.due.id + ' at x ' + hit.due.x.toFixed(1) + '. Aimed ' + ((hit.at.now - hit.due.at) / 1000).toFixed(3) + ' s later (x ' + hit.at.lx.toFixed(1) + '). The page handled the touch ' + ((r.at - hit.due.at) / 1000).toFixed(3) + ' s after due, t ' + r.time.toFixed(3) + ', at ' + r.x.toFixed(1) + ',' + r.y.toFixed(1) + ' CSS px; ' + r.k.toFixed(3) + ' CSS px a unit');
for (const l of near) console.log('  #' + l.id + ' ' + l.state.padEnd(6) + (l.dir < 0 ? 'left ' : 'right') + ' x ' + l.x.toFixed(1) + ' y ' + l.y.toFixed(1) + '  ' + l.d.toFixed(1) + ' px  ' + (l.can ? 'can take it' : 'cannot: ' + l.why) + (l.id === hit.due.id ? '   <- aimed at' : '') + (l.id === got?.id ? '   <- GOT IT' : ''));
console.log('answers ' + JSON.stringify(r.answers) + ', tunnels ' + r.counts.tunnel + ' -> ' + r.countsAfter.tunnel + '; L1 says #' + right?.id + ': ' + (right?.id === got?.id && got?.kind === 'give' ? 'THE PAGE DID AS L1 SAYS' : 'THE PAGE DID NOT') + '; the one aimed at was ' + (wanted.d - near.find((l) => l.id === got.id).d).toFixed(1) + ' px further than the one that got it');
// where the one that got it ends up
const who = got.id, path = []; for (let k = 0; k < 24; k++) { await L.wait(1000); const z = await p.evaluate((i) => { const b = window.__demo.lems.find((x) => x.id === i); return b && {state: b.state, x: +b.x.toFixed(0), y: +b.y.toFixed(0), dir: b.dir, aim: b.aim?.job ?? null, say: window.__demo.say}; }, who); const key = z.state + (z.aim ? '(on its way)' : ''); if (path.at(-1)?.key !== key || (z.say && path.at(-1)?.say !== z.say)) path.push({key, ...z}); }
console.log('then #' + who + ': ' + path.map((z) => z.key + ' x ' + z.x + ' y ' + z.y + (z.say ? ' "' + z.say + '"' : '')).join(' > '));
await p.screenshot({path: L.HERE + '/l10_' + W + (early ? '_early' : '') + '_after.png'});
if (out) fs.writeFileSync(L.HERE + '/' + out, JSON.stringify({steps, due: hit.due, at: hit.at, handled: {...r, snap: undefined}, near, path}, null, 1));
console.log('log ' + JSON.stringify(p.log)); await b.close();
