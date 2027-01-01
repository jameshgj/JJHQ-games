// ae18.mjs [a b c1 c2 d e]: points a to e for Level 18. FPS=.. for the frame rate.
import {R, level, cells, play, at, walks, T, F, A, B, L, RL, S, FT, DEMO, G1, Gd1, G2, Gd2, Tn, Bd, Rel1, Rel2, stands, frame, run, newGame, clone, bands} from './lib2.mjs';
const want = process.argv.slice(2); const on = (k) => !want.length || want.includes(k);
const W = 480, H = 1040;
const res = (r) => r.home + ' home' + (r.lost ? ', ' + r.lost + ' lost' : '') + (r.stuck ? ', stuck' : '');
console.log('=== FPS', Math.round(1 / FT));
{ const r = play(DEMO); console.log('demo:', res(r), 'at', r.time, 's'); }

if (on('a')) {
  console.log('--- a. cells');
  const g = newGame().grid, sol = (x, y) => g.solid[y * W + x], hard = (x, y) => g.hard[y * W + x];
  const airCol = (x, y0, y1) => { for (let y = y0; y < y1; y++) if (sol(x, y)) return 'BLOCKED at ' + y; return 'open'; };
  const floorOf = (x, y0) => { let y = y0; while (y < H && !sol(x, y)) y++; return y; };
  for (const [name, xs] of [['left', [150, 152, 154, 156]], ['right', [422, 424, 430, 440, 459]]])
    for (const x of xs) console.log(name, 'x', x, 'floor', floorOf(x, T - 30), 'drop', floorOf(x, T - 30) - T, airCol(x, T - 40, floorOf(x, T - 30)));
  console.log('lip cells: left', sol(L - 1, T), sol(L, T), ' right', sol(RL - 1, T), sol(RL, T));
  // every floor a walker can stand on, and the first wall each way from it
  const floor = (x, y) => y < H && sol(x, y) && (() => { for (let k = 1; k <= 17; k++) if (sol(x, y - k)) return false; return true; })();
  const walls = new Map();
  for (const y of [T, F, A, B, B + level.burrow.y * 0, 535]) for (let x = 2; x < W - 2; x++) {
    if (!floor(x, y)) continue;
    for (const d of [-1, 1]) {
      const nx = x + d; if (floor(nx, y)) continue;
      let up = 0; for (let k = 1; k <= 9; k++) if (sol(nx, y - k)) up = k;
      let head = up ? sol(nx, y - up - 17) || (up === 9 && sol(nx, y - 10)) : 0;
      if (!head) continue;                  // not a wall: a step, or a drop
      let soft = 0, n = 0; for (let j = y - 21; j < y; j++) if (sol(nx, j)) { n++; if (!hard(nx, j)) soft++; }
      walls.set(nx + ',' + y + ',' + d, {x: nx, floor: y, going: d > 0 ? 'right' : 'left', solidRows: n, softRows: soft, ok: soft === 0});
    }
  }
  console.table([...walls.values()]);
}

if (on('b')) {
  console.log('--- b. no taps');
  const r = play([], {end: 60, stopStuck: false});
  console.log('first lemming out at', level.spawn.first, 's; first death', r.deaths[0].t, '=', +(r.deaths[0].t - level.spawn.first).toFixed(2), 's after;', r.lost, 'lost in all');
  let last = null; const s = newGame();
  while (s.time < 20) {
    if (s.lems[0] && s.lems[0].alive && s.lems[0].state !== 'dead') {
      const c = clone(s); let dead = false; c.emit = (t, d) => { if (t === 'lost' && !dead) dead = c.lems[0].state === 'dead'; };
      if (R.give(c, c.lems[0], 'glide')) { for (let k = 0; k < 400 && c.lems[0].alive; k++) R.step(c, FT); if (!dead && c.lems[0].y > T + 100) last = {t: +s.time.toFixed(2), state: s.lems[0].state, x: Math.round(s.lems[0].x), y: Math.round(s.lems[0].y)}; }
    }
    R.step(s, FT);
  }
  console.log('latest Glide that saves the first one:', JSON.stringify(last), '=', +(last.t - level.spawn.first).toFixed(2), 's after it came out');
}

if (on('c1')) {
  console.log('--- c1. right guard to the k-th behind the first scout, at x (going right); rest as demo');
  for (const k of [1, 2, 3]) {
    const list = [];
    for (let x = 244; x <= 421; x = x === 420 ? 421 : Math.min(420, x + 4)) {
      const acts = [...DEMO]; acts[1] = {job: 'guard', when: (b) => b.id === k && at(b, T) && b.dir > 0 && b.x >= x};
      const r = play(acts); const a = r.acts[1];
      list.push([x, !a ? 'never there' : res(r)]);
      if (x === 421) break;
    }
    console.log('to #' + k + ':', bands(list));
  }
}

if (on('c2')) {
  console.log('--- c2. left side, for a right guard (to #1) at xg');
  for (const xg of [262, 300, 340, 380, 400, 412]) {
    const gd = {job: 'guard', when: (b) => b.id === 1 && at(b, T) && b.dir > 0 && b.x >= xg};
    // the order they come back in
    const s = newGame(), done = [], order = [], turned = {};
    while (s.time < 45 && order.length < 5) {
      frame(s, [G1, gd], done);
      for (const b of s.lems) if (b.id > 1 && walks(b) && b.dir < 0 && b.y === T && !(b.id in turned)) { turned[b.id] = s.time; order.push(b.id); }
    }
    console.log('xg', xg, 'come back in order #' + order.join(' #'), 'first turn at', turned[order[0]].toFixed(1), 's, 157 reached', ((xg - 8 - 157) / 24).toFixed(1), 's later');
    for (const k of [1, 2, 3]) {
      const gid = order[k - 1];
      // (1) the second Glide to it at every 4 units of its way back; the left guard on the next one, early (x<=214, else as it turns)
      const gl = [];
      for (let x = Math.floor((xg - 8) / 4) * 4; x >= 158; x = x === 160 ? 158 : x - 4) {
        const acts = [G1, gd,
          {job: 'glide', when: (b) => b.id === gid && walks(b) && b.dir < 0 && b.y === T && b.x <= x},
          {job: 'guard', after: [2], when: (b) => b.id === order[k] && walks(b) && b.dir < 0 && b.y === T && b.x <= 214},
          Tn, Bd, {release: true, when: (b, s, d) => b.id === d[3]?.id && stands(s)}, {release: true, when: (b, s, d) => b.id === 1 && Rel2.when(b, s)}];
        const r = play(acts); gl.push([x, res(r)]); if (x === 158) break;
      }
      console.log('  glide to the ' + k + '. back (#' + gid + '), x from high to low:', bands(gl));
      // (2) left guard to the next and the one after, at every 4 units of its way back
      for (const m of [1, 2]) {
        const lid = order[k - 1 + m]; if (lid === undefined) continue;
        const list = [];
        for (let y = 158; y <= xg - 8; y += 4) {
          const acts = [G1, gd,
            {job: 'glide', when: (b) => b.id === gid && walks(b) && b.dir < 0 && b.y === T},
            {job: 'guard', after: [2], when: (b) => b.id === lid && walks(b) && b.dir < 0 && b.y === T && b.x <= y},
            Tn, Bd, {release: true, when: (b, s, d) => b.id === d[3]?.id && stands(s)}, {release: true, when: (b, s, d) => b.id === 1 && Rel2.when(b, s)}];
          const r = play(acts); list.push([y, r.acts[3] ? res(r) : 'never there']);
        }
        const safe = list.filter((e) => e[1].startsWith('10 home')).length;
        console.log('    left guard on the ' + (m === 1 ? 'next' : 'one after') + ' (#' + lid + '), x:', bands(list), '  [10 home over ' + safe * 4 + ' units = ' + (safe * 4 / 24).toFixed(1) + ' s]');
      }
    }
  }
}

if (on('d')) {
  console.log('--- d. wrong order (a Guard first: see first.mjs)');
  // the demo up to the left guard, then the release at every moment
  const pre = (acts, upto) => { const s = newGame(), done = []; while (!upto(done)) frame(s, acts, done); return {s, done}; };
  const {s: s0, done: d0} = pre(DEMO, (d) => d[3]);
  const t0 = s0.time;
  let standT = null;
  { const c = clone(s0), d = [...d0]; while (!stands(c) && c.time < 100) frame(c, DEMO.slice(0, 6), d); standT = c.time; }
  console.log('left guard set at', t0.toFixed(1), '; stair done at', standT.toFixed(1), '(demo releases then)');
  // d3
  {
    const list = [], info = [];
    for (let dt = 0.2; t0 + dt <= standT + 3; dt += 0.25) {
      const acts = [...DEMO]; acts[6] = {release: true, when: (b, s, d) => b.id === d[3]?.id && s.time >= t0 + dt};
      const c = clone(s0); const r = run(c, acts, [...d0]);
      list.push([+(t0 + dt).toFixed(1), res(r)]);
    }
    console.log('d3. left guard released at time t:', bands(list));
  }
  // d4
  for (const [label, withRel1] of [['before the left guard is released', false], ['after it (demo)', true]]) {
    const list = [];
    for (let t = 5; t <= 55; t += 0.25) {
      const acts = [...DEMO]; acts[6] = withRel1 ? Rel1 : {release: true, when: () => false};
      acts[7] = {release: true, when: (b, s, d) => b.id === d[1]?.id && s.time >= t};
      const r = play(acts); const a = r.acts[7]; list.push([t, a ? res(r) : 'not released']);
    }
    console.log('d4. right guard released at time t, ' + label + ':', bands(list));
  }
  // d2: both guards standing and no second glider over the edge
  console.log('d2. both guards up, no second Glide:');
  {
    const acts = [G1, Gd1, {job: 'guard', when: (b) => at(b, T) && b.dir < 0 && !b.glide && b.x < 215}, Tn];
    const {s, done} = pre(acts, (d) => d[2]);
    const c = clone(s); const r = run(c, acts, [...done], {end: 120}); console.log('  nothing else done:', res(r), 'by', r.time);
    // give the left guard itself the Glide and send it walking at time t
    const list = [];
    for (let t = s.time + 0.1; t < s.time + 25; t += 0.25) {
      const a2 = [...acts, {job: 'glide', after: [2], when: (b, s, d) => b.id === d[2].id}, {release: true, after: [4], when: (b, s, d) => b.id === d[2].id && s.time >= t}, Bd, {release: true, after: [5], when: (b, s, d) => b.id === d[1].id && stands(s) && s.lems.every((l) => l === b || !l.alive || l.y > T + 8)}];
      const r = play(a2); list.push([+t.toFixed(1), res(r)]);
    }
    console.log('  Glide to the left guard itself, sent walking at t:', bands(list));
  }
}
if (on('e')) {
  console.log('--- e. one moved Build, Tunnel or Glide on every walker, every 3rd frame of the demo; rest of the demo carried on');
  const s = newGame(), done = []; let n = 0, k = 0; const faults = [], tally = {}, origins = {};
  const test = (c, d, job, b, held) => {
    const acts = [...DEMO]; if (held !== undefined) acts[held] = {job: 'none', when: () => false};
    const bb = c.lems[b.id]; if (!R.give(c, bb, job)) return false;
    const deaths = []; c.emit = (type, e) => { if (type === 'lost') deaths.push({t: +c.time.toFixed(2), how: e.how, x: Math.round(e.x), y: Math.round(e.y)}); };
    const dd = [...d], from = {}, fell = {};
    while (!c.over && c.time < 240 && !c.stuck) {
      frame(c, acts, dd);
      for (const l of c.lems) {
        if (l.state === 'fall' && !l.glide && !from[l.id]) from[l.id] = {x: Math.round(l.x), y: Math.round(l.y)};
        else if (l.state === 'walk') delete from[l.id];
        if (l.state === 'dead' && l.how && from[l.id] && !fell[l.id]) { const o = from[l.id]; fell[l.id] = o.y < T - 2 ? 'off a stair above the shelf' : Math.abs(o.y - T - 2) <= 6 && ((o.x >= 150 && o.x <= 158) || (o.x >= 421 && o.x <= 428)) ? 'over the bare lip' : 'elsewhere from y' + Math.round(o.y / 10) * 10 + ' x' + Math.round(o.x / 10) * 10; }
      }
    }
    const r = {home: c.home, lost: c.lost, stuck: c.stuck}; n++;
    for (const w of new Set(Object.values(fell))) { const key2 = job + ' given on y' + Math.round(b.y) + ' -> ' + w; const e2 = (origins[key2] ||= {games: 0, maxLost: 0, ex: null}); e2.games++; if (r.lost > e2.maxLost) { e2.maxLost = r.lost; e2.ex = {held: held === undefined ? '' : DEMO[held].key, t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), dir: b.dir, home: r.home, lost: r.lost}; } }
    const key = job + ' ' + res(r); tally[key] = (tally[key] || 0) + 1;
    if (r.lost) faults.push({job, held: held === undefined ? '' : DEMO[held].key, give: {t: +s.time.toFixed(2), id: b.id, x: +b.x.toFixed(1), y: Math.round(b.y), dir: b.dir}, home: r.home, lost: r.lost, deaths});
    return true;
  };
  while (!s.over && s.time < 90) {
    if (k++ % 3 === 0) for (const b of s.lems) {
      if (!walks(b)) continue;
      for (const job of ['build', 'tunnel', 'glide']) {
        if (s.counts[job] > 0 && !(job === 'glide' && b.glide)) test(clone(s), done, job, b);
        // in place of one of the demo's own taps not yet made
        if (job === 'glide') for (const h of [0, 2]) if (!done[h] && !(b.glide) && s.counts.glide > 0) test(clone(s), done, job, b, h);
      }
    }
    frame(s, DEMO, done);
  }
  console.log(n, 'games. taken gives and how they ended:'); for (const key of Object.keys(tally).sort()) console.log('  ', key, tally[key]);
  console.log(faults.length, 'games with a loss. Where the lost ones left the ground (games, most lost in one, that game):');
  for (const [kk, v] of Object.entries(origins).sort((x, y) => y[1].games - x[1].games)) console.log('  ', v.games, kk, '| most lost', v.maxLost, JSON.stringify(v.ex));
}
