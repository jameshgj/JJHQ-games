// Parts a and b by search. node ab-search.mjs <kind> <games> <seed>
// kinds: wild (any job on anybody at any moment), child (a tap every 1 to 4 s, on somebody moving, until the tray is empty, sends the guard on again sometimes),
//        aimed (jobs at the sensible places in any order, sloppy), stairs (Builds and Guards only, then Tunnels anywhere: tries to get out some other way)
import {newGame, act, tick, place, band, R} from './lib.mjs'; import {writeFileSync} from 'fs';
const kind = process.argv[2], N = +process.argv[3], seed = +(process.argv[4] ?? 1), rnd = R.createRandom(seed * 7919 + kind.length);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const out = {kind, games: 0, wins: 0, tens: 0, deaths: 0, drop: 0, dropBy: null, escapes: [], tunnelY: {}, ends: {}, leftPlaces: {}, winReplays: [], odd: []}; const t0 = Date.now();
for (let g = 0; g < N; g++) {
  const s = newGame(); let next = rnd() * 8, tunnels = new Set(), gotOut = false, opened = null; const pace = kind === 'wild' ? 0.3 + rnd() * 6 : kind === 'child' ? 1 + rnd() * 3 : 1 + rnd() * 6, was = {};
  while (!s.over && s.time < 300) {
    if (s.time >= next && s.lems.length) {
      next = s.time + pace * (0.3 + rnd() * 1.4);
      const live = s.lems.filter((b) => b.alive), jobs = ['guard', 'tunnel', 'build'].filter((j) => s.counts[j] > 0), gs = live.filter((b) => b.state === 'guard');
      if (gs.length && rnd() < (kind === 'child' ? 0.15 : 0.2)) act(s, gs[0].id, 'release');
      else if (jobs.length && live.length) {
        if (kind === 'wild' || kind === 'child') { const j = pick(jobs); act(s, pick(live).id, j); }
        else if (kind === 'aimed') { const j = pick(jobs); const c = live.filter((b) => b.state === 'walk' && (j === 'build' ? (b.y > 395 && b.y < 402 && b.x > 218) || b.x < 60 : j === 'tunnel' ? (b.y < 392 && b.x > 218) || (b.x < 66 && b.y < 466) : b.y > 389 && b.y < 409 && b.x < 157)); if (c.length) act(s, pick(c).id, j); }
        else { const c = live.filter((b) => b.state === 'walk'); const j = s.counts.build && rnd() < 0.7 ? 'build' : pick(jobs); if (c.length) { c.sort((a, b) => a.y - b.y); act(s, (rnd() < 0.5 ? c[0] : pick(c)).id, j); } }
      }
    }
    tick(s);
    for (const b of s.lems) { if (!b.alive) continue;
      if (b.state === 'tunnel' && was[b.id] !== 'tunnel') { const room = b.x > 217 && b.x < 357 && b.y < 403; if (room) { opened = Math.min(opened ?? 999, b.y); const key = `y${Math.round(b.y)}${b.dir > 0 ? '>' : '<'}`; out.tunnelY[key] = (out.tunnelY[key] ?? 0) + 1; } }
      was[b.id] = b.state;
      if (!gotOut && (b.x < 217 || b.x > 357 || b.y > 405)) { gotOut = true; if (!(opened !== null && opened <= 377)) out.escapes.push({g, t: s.time, at: [b.x, b.y], opened, replay: s.replay.slice()}); } }
    if (s.stuck && !s.counts.build && !s.counts.tunnel && !s.counts.guard && !s.lems.some((b) => b.alive && b.state === 'guard')) break;
  }
  out.games++; if (s.home >= 8) { out.wins++; if (out.winReplays.length < 400) out.winReplays.push(s.replay); } if (s.home === 10) out.tens++;
  out.deaths += s.info.deaths; if (s.info.maxDrop > out.drop) { out.drop = s.info.maxDrop; out.dropBy = s.replay.slice(); }
  out.ends[s.home] = (out.ends[s.home] ?? 0) + 1;
  for (const b of s.lems) if (b.alive) { const p = place(b); out.leftPlaces[p] = (out.leftPlaces[p] ?? 0) + 1; if (!/room|pit|ridge|through|shelf/.test(p) && out.odd.length < 60) out.odd.push({g, id: b.id, x: +b.x.toFixed(0), y: b.y, st: b.state, t: +s.time.toFixed(0), replay: s.replay.slice()}); }
}
writeFileSync(`out-ab-${kind}-${seed}.json`, JSON.stringify(out));
console.log(`${kind} seed ${seed}: ${out.games} games, wins(8+) ${out.wins} = ${(100 * out.wins / out.games).toFixed(1)}%, all ten ${out.tens}, deaths ${out.deaths}, longest drop ${out.drop.toFixed(0)}, left the room without a tunnel begun at y<=377: ${out.escapes.length}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log('  room tunnels begun at', JSON.stringify(out.tunnelY)); console.log('  homes', JSON.stringify(out.ends), '| still out at the end', JSON.stringify(out.leftPlaces), '| odd places', out.odd.length);
