// Step 3 on the built level. usage: node step3.mjs <section>   (first|second|guards|strayB|extraT|pit|gallery)
import fs from 'node:fs';
import {L, R, play, walk, noB, inRoom, onRidge, inPit, B1, T1, G, rescue, rel} from './h.mjs';
import * as H from './h.mjs';
const sec = process.argv[2], out = [], T0 = Date.now();
const log = (x) => out.push(x);
const count = {}; const tally = (k, h) => { const c = count[k] ??= {plays: 0, ten: 0, eight: 0, less: 0}; c.plays++; if (h === 10) c.ten++; else if (h >= 8) c.eight++; else c.less++; };
const ranges = (xs) => { const r = []; for (const x of xs) { const l = r.at(-1); if (l && x - l[1] <= 1) l[1] = x; else r.push([x, x]); } return r.map(([a, b]) => a === b ? '' + a : a + '-' + b).join(','); };

// answers after a prefix of taps that has used no Guard: guard the ridge; if that fails, the pit rescue
const G_ = (pre, x = 115, k = 1) => [...pre, G([pre.length - 1], x, k)];
const plain = (pre) => play([...pre, G([pre.length - 1])]).home;

if (sec === 'first') {
  // every x, both directions: the straight way (tunnel, guard); where that fails, a second Build (either way) then tunnel and guard
  for (const dir of [-1, 1]) {
    const need = [], never = [], none = [];
    for (let x = 219; x <= 355; x++) {
      const q = play([B1(x, dir), T1([0]), G([1])]);
      if (!q.done[0]) { none.push(x); continue; }
      tally('first dir ' + dir, q.home);
      if (q.home >= 8) continue;
      need.push(x);
      let ans = null;
      for (let x2 = 340; x2 >= 230 && !ans; x2 -= 4) for (const d2 of [-1]) { const r = play([B1(x, dir), B1(x2, d2, [0]), T1([1]), G([2])]); if (r.home >= 8) { ans = [x2, d2, r.home]; break; } }
      if (!ans) never.push(x);
    }
    log(`first Build dir ${dir}: refused/never reached ${ranges(none)}; straight way fails at ${ranges(need)}; of those no second-Build answer at ${ranges(never) || 'none'}`);
  }
}
if (sec === 'second') {
  // every wrong first Build (every x, both ways, step 1), then the second at every x (left walker, step 1)
  const {first} = {first: []};
  for (const dir of [-1, 1]) for (let x = 219; x <= 355; x++) { const q = play([B1(x, dir), T1([0]), G([1])]); if (q.done[0] && q.home < 8) first.push([x, dir]); }
  log('wrong first Builds: ' + first.length);
  const rows = []; const no = [];
  for (const [x, dir] of first) {
    const good = [];
    for (let x2 = 230; x2 <= 355; x2++) { const r = play([B1(x, dir), B1(x2, -1, [0]), T1([1]), G([2])]); if (!r.done[1]) continue; tally('second dir1st ' + dir, r.home); if (r.home >= 8) good.push(x2); }
    rows.push(`first ${x} dir ${dir}: second Build good at ${ranges(good) || 'NONE'}`); if (!good.length) no.push([x, dir]);
  }
  log('first Builds with no second-Build answer: ' + JSON.stringify(no));
  const n = rows.map((r) => r.split('good at ')[1]); log('rows:'); out.push(...rows);
}
if (sec === 'guards') {
  for (let k = 1; k <= 5; k++) {
    const a = play([B1(), T1([0]), G([1], 115, k)]), b = play([B1(), T1([0]), G([1], 115, k), ...rescue([2], 3)]);
    log(`guard on number ${k}: alone ${a.home}, with rescue ${b.home}`);
  }
  log('guard on number 1..5 by x on the ridge (left walker), alone / with rescue:');
  for (let k = 1; k <= 5; k++) { const bad = [], worst = []; for (let x = 155; x >= 67; x--) { const g = {job: 'guard', after: [1], when: G([1], x, k).when}; const a = play([B1(), T1([0]), g]); tally('guard k=' + k, a.home); if (a.home < 8) { bad.push(x); const b = play([B1(), T1([0]), G([1], x, k), ...rescue([2], 3)]); tally('guard k=' + k + ' +rescue', b.home); if (b.home < 8) worst.push(x); } } log(` k=${k}: alone short at x ${ranges(bad.reverse()) || 'none'}; even with rescue short at ${ranges(worst.reverse()) || 'none'}`); }
  // the Guard at every place, both directions; let go later; followed by whatever is left
  const place = {
    room: {xs: [219, 355], on: (b) => walk(b) && inRoom(b) && b.y > 398 || walk(b) && b.y === 377 && b.x > 217 && b.x < 229, early: true},
    stair: {xs: [219, 345], on: (b) => walk(b) && inRoom(b) && b.y < 398 && b.y > 300},
    tunnel: {xs: [184, 218], on: (b) => walk(b) && b.y < 377.5 && b.x >= 184 && b.x <= 218},
    shelf: {xs: [154, 184], on: (b) => walk(b) && b.y <= 378 && b.y > 300 && b.x >= 154 && b.x < 184},
    ridge: {xs: [67, 155], on: (b) => walk(b) && Math.abs(b.y - 407) < 2 && b.x > 66 && b.x < 156},
    pit: {xs: [12, 65], on: inPit}};
  for (const [name, p] of Object.entries(place)) for (const dir of [-1, 1]) {
    const no = [], never = [];
    for (let x = p.xs[0]; x <= p.xs[1]; x++) {
      const g = (after) => ({job: 'guard', after, when: (b) => p.on(b) && b.dir === dir && Math.floor(b.x) === x});
      let ans = 0, given = false;
      for (const delay of [1, 8, 20]) {
        let q;
        if (p.early) q = play([g([]), rel(0, delay), B1(340, -1, [1]), T1([2]), ...rescue([3])]);
        else if (name === 'pit') q = play([B1(), T1([0]), g([1]), rel(2, delay), ...rescue([3])]);
        else q = play([B1(), T1([0]), g([1]), rel(2, delay), ...rescue([3])]);
        if (!q.done[p.early ? 0 : 2]) break; given = true; ans = Math.max(ans, q.home); if (ans >= 8) break;
      }
      if (!given) { never.push(x); continue; }
      tally('guard ' + name, ans);
      if (ans < 8) no.push(x);
    }
    log(`guard in ${name} dir ${dir}: nobody there at ${ranges(never) || '-'}; let go + rescue short at ${ranges(no) || 'none'}`);
  }
}
if (sec === 'strayB') {
  // a stray Build at every place beyond the wall, before and after the Guard
  const place = {tunnel: [184, 217, (b) => b.y < 377.5 && b.y > 300], shelf: [154, 183, (b) => b.y <= 378 && b.y > 300], ridge: [67, 155, (b) => Math.abs(b.y - 407) < 2]};
  for (const [name, [a, z, on]] of Object.entries(place)) for (const dir of [-1, 1]) for (const when of ['before', 'after']) {
    const no = [], never = [];
    for (let x = a; x <= z; x++) {
      const S = (after) => ({job: 'build', after, when: (b, s) => walk(b) && noB(s) && on(b) && b.dir === dir && Math.floor(b.x) === x});
      let best = -1;
      if (when === 'before') {
        for (const [gx, k] of [[115, 1], [95, 1], [150, 1], [75, 1], [115, 2], [140, 2], [115, 3]]) { const q = play([B1(), T1([0]), S([1]), {...G([1], gx, k), after: [2]}]); if (!q.done[2]) break; best = Math.max(best, q.home); if (best >= 8) break; }
        if (best >= 0 && best < 8) for (const delay of [1, 10]) { const q = play([B1(), T1([0]), S([1]), {...G([2]), after: [2]}, rel(3, delay)]); best = Math.max(best, q.home); }
      } else { const q = play([B1(), T1([0]), G([1]), S([2])]); if (q.done[3]) best = q.home; }
      if (best < 0) { never.push(x); continue; }
      tally('stray ' + name + ' ' + when, best); if (best < 8) no.push(x);
    }
    log(`stray Build ${name} dir ${dir} ${when} the guard: no walker/refused at ${ranges(never) || '-'}; no answer at ${ranges(no) || 'none'}`);
  }
}
if (sec === 'extraT') {
  // one extra Tunnel on every walker in every cave, at every x it can be taken
  const caves = {room: [219, 355, (b) => inRoom(b) && b.y > 398], stair: [219, 345, (b) => inRoom(b) && b.y < 398], shelfAndTunnel: [154, 217, (b) => b.y <= 378 && b.y > 300], ridge: [67, 155, (b) => Math.abs(b.y - 407) < 2], underShelf: [156, 184, (b) => b.y > 380 && b.y < 455], gallery: [156, 468, (b) => b.y > 480], pit: [12, 65, (b) => b.y > 453 && b.y < 468]};
  for (const [name, [a, z, on]] of Object.entries(caves)) for (const dir of [-1, 1]) {
    const no = [], taken = [];
    for (let x = a; x <= z; x++) {
      const E = (after) => ({job: 'tunnel', after, when: (b) => walk(b) && on(b) && b.dir === dir && Math.floor(b.x) === x});
      let q, best = -1;
      if (name === 'room') { q = play([E([]), B1(340, -1, [0]), T1([1]), G([2])]); if (!q.done[0]) continue; best = q.home; }
      else if (name === 'pit') { q = play([B1(), T1([0]), rescue([1])[0], E([2]), {...rescue([1], 2)[1], after: [2]}]); if (!q.done[3]) continue; best = q.home; }
      else { q = play([B1(), T1([0]), G([1]), E([name === 'stair' || name === 'shelfAndTunnel' ? 1 : 2])]); if (!q.done[3]) continue; best = q.home;
        if (best < 8) for (const [gx, k] of [[150, 1], [90, 1], [115, 2], [115, 3]]) { const r = play([B1(), T1([0]), E([1]), {...G([1], gx, k), after: [2]}]); if (r.done[2]) best = Math.max(best, r.home); } }
      taken.push(x); tally('extraT ' + name, best); if (best < 8) no.push(x);
    }
    log(`extra Tunnel ${name} dir ${dir}: accepted at ${ranges(taken) || 'nowhere'}; no answer at ${ranges(no) || 'none'}`);
  }
}
if (sec === 'pit') {
  // no guard: everybody in the pit; the second Build there at every x, both ways, then the Tunnel
  for (const dir of [-1, 1]) {
    const ok = [], no = [], never = [];
    for (let x = 12; x <= 65; x++) {
      const B = {job: 'build', after: [1], when: (b, s) => inPit(b) && b.dir === dir && Math.floor(b.x) === x && noB(s) && s.time > 40 && rescue([1])[0].when({...b, x: 13, dir: 1}, s)};
      const q = play([B1(), T1([0]), B, {...rescue([1], 2)[1], after: [2]}]);
      if (!q.done[2]) { never.push(x); continue; } tally('pit dir ' + dir, q.home); (q.home >= 8 ? ok : no).push(x);
    }
    log(`pit Build dir ${dir}: home>=8 at ${ranges(ok) || 'none'}; short at ${ranges(no) || 'none'}; no walker/refused ${ranges(never) || '-'}`);
    // those that fall short: a second try, a Tunnel-less rescue is not possible (one Build spent); is it the Tunnel's timing?
    const still = [];
    for (const x of no) { let best = 0; for (const tx of [12, 20, 28, 36, 44, 52, 58]) for (const td of [-1, 1]) { const B = {job: 'build', after: [1], when: (b, s) => inPit(b) && b.dir === dir && Math.floor(b.x) === x && noB(s) && s.time > 40 && rescue([1])[0].when({...b, x: 13, dir: 1}, s)}; const q = play([B1(), T1([0]), B, {job: 'tunnel', after: [2], when: (b, s) => walk(b) && noB(s) && b.dir === td && b.y > 420 && b.x >= tx && b.x < tx + 8}]); best = Math.max(best, q.home); } if (best < 8) still.push(x); }
    log(`  of the short ones, no answer with any Tunnel: ${ranges(still) || 'none'}`);
  }
}
if (sec === 'gallery') {
  for (const job of ['build', 'guard']) for (const dir of [-1, 1]) {
    const no = [], never = [], need = [];
    for (let x = 157; x <= 467; x++) {
      const g = (after) => ({job, after, when: (b, s) => walk(b) && noB(s) && b.y > 470 && b.dir === dir && Math.floor(b.x) === x});
      let q, best;
      if (job === 'build') { q = play([B1(), T1([0]), G([1]), g([2])]); if (!q.done[3]) { q = play([B1(), T1([0]), ...rescue([1]), g([2])]); if (!q.done[4]) { never.push(x); continue; } } best = q.home; }
      else { const base = [B1(), T1([0]), ...rescue([1])]; q = play([...base, g([3])]); if (!q.done[4]) { never.push(x); continue; } best = q.home; if (best < 8) { need.push(x); for (const d of [1, 10, 25]) best = Math.max(best, play([...base, g([3]), rel(4, d)]).home); } }
      tally('gallery ' + job, best); if (best < 8) no.push(x);
    }
    log(`gallery ${job} dir ${dir}: nobody there ${ranges(never) || '-'}; ${job === 'guard' ? 'must be let go at ' + (ranges(need) || 'none') + '; ' : ''}no answer at ${ranges(no) || 'none'}`);
  }
}
log(`counts ${JSON.stringify(count)}`);
log(`deaths ${H.deaths}, longest fall ${Math.round(H.maxFall)}, ${((Date.now() - T0) / 1000).toFixed(0)} s`);
fs.writeFileSync(`step3-${sec}.txt`, out.join('\n') + '\n');
