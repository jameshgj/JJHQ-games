// Makes a copy of a version of the rules that also keeps a ledger: which lemming removed how many cells of ground, ice and stair in
// carve() (counted from the grids, not from the rules' own b.bit), which lemming laid pieces, and to whom a job was given back.
import fs from 'node:fs'; import {V} from './lib.mjs';
for (const v of process.argv.slice(2)) {
  let s = fs.readFileSync(V + v + '/engine/rules.js', 'utf8'); const sub = (a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw new Error(v + ': ' + a + ' x' + k); s = s.split(a).join(b); };
  sub('function stepLem(state, b, dt) {\n', 'function stepLem(state, b, dt) {\n  state.cur = b.id;\n');
  sub('      solid[c] = 0;\n', "      { const L = state.ledger; if (L) { const q = (L[state.cur] ??= {snow: 0, ice: 0, stair: 0, laid: 0}); if (state.grid.stair[c]) q.stair++; else if (hard[c]) q.ice++; else q.snow++; } }\n      solid[c] = 0;\n");
  sub("  state.emit('step', {x0, top, len, th, baked, q, i0, i1, j0});", "  if (state.ledger) (state.ledger[state.cur] ??= {snow: 0, ice: 0, stair: 0, laid: 0}).laid++;\n  state.emit('step', {x0, top, len, th, baked, q, i0, i1, j0});");
  let n = 0; s = s.replace(/state\.counts(\.(\w+)|\[job\])\+\+/g, (m, a, w) => { n++; return `(${m}, state.backs?.push([state.cur, ${w ? `'${w}'` : 'job'}]))`; });
  fs.mkdirSync(V + v + '_led/engine', {recursive: true}); fs.writeFileSync(V + v + '_led/package.json', '{"type":"module"}'); fs.writeFileSync(V + v + '_led/engine/rules.js', s); console.log(v, 'give-back places', n);
}
