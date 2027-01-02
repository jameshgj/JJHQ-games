// Claim 4: taps of my own a little off the sensible ones (T), and odd plays (P). Each at 1/60, 1/30 and 1/20 s a step.  node odd.mjs [name]
import {fresh, clone, drop, run, tap, walks, R, sum, where, place, P} from './lib.mjs';
import {lead, inPit} from './grid_c.mjs';
import {player} from './onewrong.mjs';
const shore = (s, id, x) => { const b = s.lems[id]; return b && walks(b, 400, 4) && b.dir > 0 && b.x >= x; };
// the first one facing left where a Build is taken (round 2: x 315 to 330)
const free = (s) => s.lems.filter((b) => b.state === 'walk' && b.y > 560 && b.dir < 0 && b.x > 315 && b.x <= 330).sort((a, b) => a.x - b.x)[0];
const backs = (s) => s.lems.filter((b) => walks(b, 330, 3) && b.dir < 0).sort((a, b) => a.x - b.x);
// a play: a list of [when(s), do(s)] run in order of their coming true, each once; the sensible player does the rest (m says what is already done)
const plays = {
  'T1 first stair on the first unit of the shore (318)': {X1: 318}, 'T2 first stair at the last unit before the water (377.3)': {X1: 377.25}, 'T3 first stair at 376': {X1: 376},
  'T4 Build half a second early, on the chute (refused), then again at 322': {X1: 322, steps: [[(s) => s.lems[0]?.x > 306, (s) => tap(s, 0, 'build')]]},
  'T5 Dig a second early at 140 (ice, refused), then at 134': {X2: 134, steps: [[(s) => backs(s)[0]?.x <= 140, (s) => tap(s, backs(s)[0].id, 'dig')]]},
  'T6 Dig at the last unit of the patch (96 to 97)': {X2: 97, lo: 96}, 'T7 Dig at 99': {X2: 99},
  'T8 Dig too late at 94 (bare stone, refused), then the second back at 116': {off: ['d'], steps: [[(s) => backs(s)[0]?.x <= 94, (s) => tap(s, backs(s)[0].id, 'dig')], [(s) => s.lost > 0 && backs(s)[0]?.x <= 116, (s) => tap(s, backs(s)[0].id, 'dig')]]},
  'T9 second stair on the chute at 352 (refused), then at 341': {xb: 341, steps: [[(s) => s.lems.find((b) => b.state === 'walk' && b.y > 540 && b.x < 352 && b.dir < 0), (s) => tap(s, s.lems.find((b) => b.state === 'walk' && b.y > 540 && b.x < 352 && b.dir < 0).id, 'build')]]},
  'T10 second stair in the last units in which it is taken (314 to 315.5)': {xb: 315.5},
  'T11 second stair given to the one just behind the leader': {off: ['b2'], steps: [[(s) => lead(s, 318), (s) => { const a = lead(s, 318), b = s.lems.filter((b) => b.id !== a.id && b.state === 'walk' && b.y > 555 && b.dir < 0 && b.x > P.cx).sort((a, b) => a.x - b.x)[0]; tap(s, b.id, 'build'); }]]},
  'T12 second stair late: the leader has turned at the wall already; the next one gets it': {off: ['b2'], steps: [[(s) => s.lems.some((b) => b.y > 560 && b.x > P.cx - 1 && b.x < 312 && b.dir > 0), (s) => s.wait = s.time], [(s) => s.time > s.wait + 0.3 && lead(s, 330), (s) => tap(s, lead(s, 330).id, 'build')]]},
  'T13 Tunnel to one in mid-turn in the pit': {off: ['tu'], steps: [[(s) => s.home > 0 && s.lems.some((b) => inPit(b) && b.turn > 0.03 && b.dir > 0), (s) => tap(s, s.lems.find((b) => inPit(b) && b.turn > 0.03 && b.dir > 0).id, 'tunnel')]]},
  'T14 Tunnel to one that has just landed in the pit, facing the shaft (refused), then again': {off: ['tu'], steps: [[(s) => s.lems.some((b) => inPit(b) && b.land > 0), (s) => tap(s, s.lems.find((b) => inPit(b) && b.land > 0).id, 'tunnel')], [(s) => s.home > 0 && s.lems.some((b) => inPit(b) && b.dir > 0), (s) => tap(s, s.lems.find((b) => inPit(b) && b.dir > 0).id, 'tunnel')]]},
  'P1 both stairs in one place: lemming 1 begins a second where the first began': {off: ['b2'], steps: [[(s) => s.counts.build === 1 && shore(s, 1, 343), (s) => tap(s, 1, 'build')]]},
  'P2 the second stair begun at the top of the first by the builder': {off: ['b2'], steps: [[(s) => s.lems[0]?.state === 'walk' && s.lems[0].x > 430 && s.lems[0].y < 399, (s) => tap(s, 0, 'build')]]},
  'P3 pit dug by the third back': {off: ['d'], steps: [[(s) => s.lems[3] && walks(s.lems[3], 330, 3) && s.lems[3].dir < 0 && s.lems[3].x <= 116, (s) => tap(s, 3, 'dig')]]},
  'P4 pit dug by the second back, Tunnel to the third while it digs': {off: ['d', 'tu'], steps: [[(s) => s.lost >= 1 && backs(s)[0]?.x <= 116, (s) => tap(s, backs(s)[0].id, 'dig')], [(s) => s.lems.some((b) => b.state === 'dig') && s.lems.some((b) => b.state === 'walk' && b.y > 345 && b.y < 392 && b.x < 140 && b.dir > 0), (s) => tap(s, s.lems.find((b) => b.state === 'walk' && b.y > 345 && b.y < 392 && b.x < 140 && b.dir > 0).id, 'tunnel')]]},
  'P5 Tunnel to the digger in the very step its dig stops': {off: ['tu'], steps: [[(s) => s.log.some((l) => l.type === 'digStopped'), (s) => tap(s, 1, 'tunnel')]]},
  'P6 Tunnel to the digger one step later, then tapped again when it faces right': {off: ['tu'], steps: [[(s) => s.log.some((l) => l.type === 'digStopped' && s.time - l.t > 0.06), (s) => tap(s, 1, 'tunnel')], [(s) => inPit(s.lems[1]) && s.lems[1].dir > 0, (s) => tap(s, 1, 'tunnel')]]},
  'P7 Tunnel and second Build in one frame': {off: ['tu', 'b2'], steps: [[(s) => free(s) && s.lems.some((b) => inPit(b) && b.dir > 0), (s) => { tap(s, free(s).id, 'build'); tap(s, s.lems.find((b) => inPit(b) && b.dir > 0).id, 'tunnel'); }]]},
  'P8 lemming 0 drowns, lemming 1 begins the first stair': {who: 1}, 'P9 two drown, lemming 2 begins the first stair': {who: 2},
  'P10 no second stair for a minute after the whole band is out of the pit (it paces below)': {off: ['b2', 'tu'], steps: [[(s) => s.lems.some((b) => inPit(b) && b.dir > 0), (s) => tap(s, s.lems.find((b) => inPit(b) && b.dir > 0).id, 'tunnel')], [(s) => s.time > 100 && free(s), (s) => tap(s, free(s).id, 'build')]]},
  'P11 second stair over the shaft from 95, then Dig and Tunnel': {off: ['b2', 'd', 'tu'], steps: [[(s) => backs(s)[0]?.x <= 95, (s) => tap(s, backs(s)[0].id, 'build')], [(s) => s.time > 30 && backs(s)[0]?.x <= 120, (s) => tap(s, backs(s)[0].id, 'dig')], [(s) => s.time > 40 && s.lems.some((b) => inPit(b) && b.dir > 0), (s) => tap(s, s.lems.find((b) => inPit(b) && b.dir > 0).id, 'tunnel')]]},
  'P12 a Build to one right at the wall, both ways (refused), then to the next': {off: ['b2'], steps: [[(s) => s.lems.some((b) => b.state === 'walk' && b.y > 580 && b.dir < 0 && b.x < 306), (s) => tap(s, s.lems.find((b) => b.y > 580 && b.dir < 0 && b.x < 306).id, 'build')], [(s) => s.lems.some((b) => b.state === 'walk' && b.y > 580 && b.dir > 0 && b.x < 306), (s) => tap(s, s.lems.find((b) => b.y > 580 && b.dir > 0 && b.x < 306).id, 'build')], [(s) => free(s), (s) => tap(s, free(s).id, 'build')]]},
  'P13 the one turned back first gets a Build on the shore, facing the chute': {off: ['b2'], steps: [[(s) => s.lems[1] && walks(s.lems[1], 400, 4) && s.lems[1].dir < 0 && s.lems[1].x < 343, (s) => tap(s, 1, 'build')]]},
  'P14 first stair and, half a second later, the next one builds on it (stairs overlap)': {off: ['b2'], steps: [[(s) => s.lems[1]?.state === 'walk' && R.isStair(s, s.lems[1].x, s.lems[1].y + 0.5), (s) => tap(s, 1, 'build')]]},
  'P15 everything as late as it will go: stair 377, Dig 97, second stair 315, Tunnel last': {X1: 377.25, X2: 97.2, lo: 96, xb: 315.5}
};
const only = process.argv[2];
for (const [name, p] of Object.entries(plays)) {
  if (only && !name.startsWith(only + ' ')) continue; const out = [];
  for (const fps of [60, 30, 20]) {
    const s = fresh(), m = {}; for (const k of p.off ?? []) m[k] = true; let i = 0; const X1 = p.X1 ?? 345, X2 = p.X2 ?? 116, xb = p.xb ?? 325;
    while (!s.over && s.time < 190) {
      R.step(s, 1 / fps);
      if (p.steps && i < p.steps.length && p.steps[i][0](s)) { p.steps[i][1](s); i++; }
      if (!m.b1) { const b = s.lems[p.who ?? 0]; if (b && shore(s, b.id, X1)) m.b1 = tap(s, b.id, 'build'); }
      if (!m.d && s.counts.dig > 0) { const b = backs(s)[0]; if (b && b.x <= X2 && b.x > (p.lo ?? 97)) m.d = tap(s, b.id, 'dig'); }
      if (!m.b2 && m.b1 && s.counts.build > 0) { const g = lead(s, xb); if (g) m.b2 = tap(s, g.id, 'build'); }
      if (!m.tu && s.counts.tunnel > 0 && s.home > 0) { const b = s.lems.find((b) => inPit(b) && b.dir > 0 && b.turn <= 0 && b.land <= 0); if (b) m.tu = tap(s, b.id, 'tunnel'); }
      if (s.stuck && s.time > 130) break;
    }
    out.push({fps, home: s.home, lost: s.lost, taps: (s.taps ?? []).map((t) => `${t.t} ${t.job}>${t.id} ${t.x}${t.dir > 0 ? '>' : '<'}${t.ok ? '' : ' NO:' + t.why}`).join(' | '), at: where(s)});
  }
  console.log(`${name}: home ${out.map((o) => o.home).join('/')}, dead ${out.map((o) => o.lost).join('/')}\n      ${out[0].taps}${out[0].home < 10 ? '\n      end: ' + out[0].at : ''}`);
}
