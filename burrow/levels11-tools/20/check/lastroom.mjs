// The scout let go (it floats down the deep shaft): which jobs does it take in the last room, and are they spent?
import * as L from './lib.mjs';
const s = L.carry(L.createGame(L.level, L.cells), L.solution({guard1: null, tunnel2: null}), {stopWhen: (st) => st.lems[0]?.y > 781}).state; const out = {};
console.log('scout down at', s.time.toFixed(1), 's, x', s.lems[0].x.toFixed(1), 'tray', JSON.stringify(s.counts));
for (let k = 0; s.lems[0].alive && k < 900; k++) { const b = s.lems[0]; if (L.walking(b)) for (const j of ['tunnel', 'slant', 'guard']) { const c = L.clone(s), had = c.counts[j]; const ok = L.give(c, c.lems[0], j); let res = 'refused ' + c.refusal?.code;
    if (ok && j !== 'guard') { let far = 0; for (let i = 0; i < 900 && c.lems[0].alive; i++) { L.step(c, 1 / 30); far = Math.max(far, c.lems[0].x); } res = (c.counts[j] === had ? 'taken, given back' : 'TAKEN AND SPENT, gets to x ' + far.toFixed(0)) + ', scout ' + (c.lems[0].alive ? 'still out' : 'home'); } else if (ok) res = 'taken';
    const key = j + (b.dir > 0 ? ' walking right: ' : ' walking left: ') + res; (out[key] ||= []).push(b.x); } L.step(s, 1 / 30); }
for (const [k, v] of Object.entries(out)) console.log(k, v.length, 'moments, x', Math.min(...v).toFixed(0), 'to', Math.max(...v).toFixed(0));
