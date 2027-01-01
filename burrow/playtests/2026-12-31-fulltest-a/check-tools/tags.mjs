// Lists the scenarios that the runner would run with these switches, without a browser: a copy of scenarios.mjs in memory,
// its launch taken out and its run loop replaced by a listing. Writes tags.json: [{tag, level, v26, src}] in running order.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const dir = '/home/claude/work/critter/tests/';
let src = fs.readFileSync(dir + 'scenarios.mjs', 'utf8');
const need = (a, b) => { if (!src.includes(a)) throw new Error('not found: ' + a); src = src.replace(a, () => b); };
need("const env = await C.launch(opt.build, {home: opt.home});", 'const env = {};');
src = src.replace(/from '\.\/lib\//g, "from '" + dir + 'lib/');
const cut = src.indexOf('const started = Date.now();\nconst first = ');
if (cut < 0) throw new Error('run loop not found');
src = src.slice(0, cut) + `
const first = (sc) => (opt.home && sc.tag.startsWith('A7') ? 2 : 0) + (sc.level === 'level1' ? 1 : 0);
const out = [];
for (const sc of [...SCENARIOS].sort((a, b) => first(b) - first(a))) {
  if (sc.v26 && !W26) continue;
  if (only && !only.some((o) => (o === 'v26' && sc.v26) || sc.tag === o || sc.tag.startsWith(o + '-') || sc.tag.replace(/[a-z]$/, '') === o)) continue;
  if (opt.level && sc.level !== opt.level && !['A1', 'D1'].includes(sc.tag)) continue;
  if (sc.tag.startsWith('A7') && !opt.home && !only) continue;
  out.push({tag: sc.tag, level: sc.level, v26: !!sc.v26, src: sc.fn.toString()});
}
fs.writeFileSync(process.env.TAGS_OUT, JSON.stringify(out));
console.log(out.length + ' scenarios of ' + SCENARIOS.length + ' registered; v26: ' + out.filter((x) => x.v26).length);
console.log(out.map((x) => x.tag).join(' '));
const dup = out.map((x) => x.tag).filter((t, i, a) => a.indexOf(t) !== i); console.log('tags used more than once: ' + (dup.join(' ') || 'none'));
`;
const tmp = process.cwd() + '/_tags_run.mjs';
fs.writeFileSync(tmp, src);
await import(pathToFileURL(tmp).href);
