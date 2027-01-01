// Which scenario left which lines of a log? The runner prints no tags. Every scenario's own literals (and those of the
// helper functions it calls that hold checks) are looked for in the lines; a monotone alignment then gives each line to one scenario.
import fs from 'node:fs';
const [log, tagsFile, verbose] = process.argv.slice(2);
const sc = JSON.parse(fs.readFileSync(tagsFile));
const files = ['scenarios.mjs', 'lib/v26_loading_sound.mjs', 'lib/v26_cuter.mjs'].map((f) => fs.readFileSync('/home/claude/work/critter/tests/' + f, 'utf8'));
const lits = (s) => { const out = new Set(); for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) { const t = (m[1] ?? m[2] ?? m[3]).replace(/\\(['"`\\])/g, '$1'); for (const part of t.split(/\$\{[^}]*\}/)) if (part.trim().length >= 7) out.add(part); } return [...out]; };
// helper functions that hold checks: name -> literals
const helpers = {};
for (const f of files) for (const m of f.matchAll(/\n( *)(?:async function|function|const) (\w+)(?: = (?:async )?\([^=]*=>|\s*\()/g)) { const from = m.index + 1, ind = m[1]; let to = f.indexOf('\n' + ind + '}', from); const nl = f.indexOf('\n', from); if (to < 0) to = nl; const body = f.slice(from, Math.max(nl, to)); if (/\bcheck\(/.test(body) && !/scenario(26)?\(/.test(body)) helpers[m[2]] = lits(body); }
const lines = fs.readFileSync(log, 'utf8').split('\n').filter((l) => /^(PASS|FAIL|NOTE) /.test(l));
const own = sc.map((s) => ({own: lits(s.src), help: [...new Set(Object.keys(helpers).filter((h) => new RegExp('\\b' + h + '\\(').test(s.src)).flatMap((h) => helpers[h]))]}));
const score = lines.map((l) => { const rule = l.slice(5, 9).trim(); return sc.map((s, k) => { let v = l.includes('scenario ' + s.tag + ' ran to its end') || l.includes('in scenario ' + s.tag + ' ') ? 2000 : 0; for (const t of own[k].own) if (l.includes(t)) v += t.length; for (const t of own[k].help) if (l.includes(t)) v += t.length * 0.3; if (s.tag.replace(/[a-z]$/, '') === rule) v += 4; return v; }); });
const N = lines.length, K = sc.length, best = Array.from({length: N + 1}, () => new Float64Array(K + 1).fill(-1e9)), from = Array.from({length: N + 1}, () => new Int32Array(K + 1));
const cache = [];
for (let k = 0; k <= K; k++) best[0][k] = 0;
for (let i = 1; i <= N; i++) for (let k = 1; k <= K; k++) { let bk = k, b = best[i - 1][k]; /* previous line in scenario <= k */ b = pre(i - 1, k); best[i][k] = b.v + score[i - 1][k - 1]; from[i][k] = b.k; }
function pre(i, k) { if (i === 0) return {v: 0, k: 0}; const c = cache[i] ??= prefix(i); return c[k]; }
function prefix(i) { const r = [{v: -1e9, k: 0}]; for (let k = 1; k <= K; k++) r.push(best[i][k] >= r[k - 1].v ? {v: best[i][k], k} : r[k - 1]); return r; }
let k = prefix(N)[K].k; const of = new Array(N);
for (let i = N; i >= 1; i--) { of[i - 1] = k; k = from[i][k]; }
const groups = sc.map((s, j) => ({tag: s.tag, v26: s.v26, lines: lines.map((l, i) => [l, i]).filter(([, i]) => of[i] === j + 1)}));
const c = (g, w) => g.lines.filter(([l]) => l.startsWith(w)).length;
fs.writeFileSync('groups.json', JSON.stringify(groups));
console.log(N + ' lines; scenarios with no PASS/FAIL line: ' + (groups.filter((g) => !c(g, 'PASS') && !c(g, 'FAIL')).map((g) => g.tag + '(' + g.lines.length + ')').join(' ') || 'none'));
console.log(groups.map((g) => g.tag + ':' + c(g, 'PASS') + (c(g, 'FAIL') ? '+' + c(g, 'FAIL') + 'F' : '') + (c(g, 'NOTE') ? 'n' + c(g, 'NOTE') : '')).join(' '));
const weak = groups.filter((g, j) => g.lines.length && g.lines.reduce((a, [, i]) => a + score[i][j], 0) / g.lines.length < 12); console.log('weakly matched: ' + weak.map((g) => g.tag).join(' '));
if (verbose) for (const g of groups.filter((g) => verbose.split(',').includes(g.tag))) { console.log('== ' + g.tag); for (const [l, i] of g.lines) console.log('  ' + (i + 1) + ' ' + l.slice(0, 200)); }
