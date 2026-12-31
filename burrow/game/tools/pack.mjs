// Packs the game into a folder that needs no modules and no fetch, so that it runs from any plain file host, or straight from disk.
//   node tools/pack.mjs <out folder> [level names]
//   node tools/pack.mjs /home/claude/work/out/preview            (all ten, in the page's order)
// The folder gets one index.html (the code, and each level's level.json, collision map and solution, as one classic script) with the
// picture files beside it, which the page fetches as each level is opened: no level picture is inside index.html. It needs esbuild, found in a node_modules above this folder: npm install --no-save esbuild
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// A6: the order the levels come in on the page, whatever order they are named here; with none named, all of these. Others follow, as named.
const ORDER = ['dig-down', 'stand-guard', 'soft-landing', 'turn-back', 'level1',
  'up-and-over', 'hold-the-line', 'two-ways-down', 'long-way-round', 'home-before-dark'];
const [outArg, ...asked] = process.argv.slice(2);
const place = (n) => (ORDER.includes(n) ? ORDER.indexOf(n) : ORDER.length);
const names = (asked.length ? asked : [...ORDER]).sort((a, b) => place(a) - place(b));
const stop = (why) => { console.error(why); process.exit(1); };
if (!outArg) stop('usage: node tools/pack.mjs <out folder> [level names]');
const out = path.resolve(outArg);
if (out === root || root.startsWith(out + path.sep) || out.startsWith(root + path.sep)) stop('the out folder must be outside the game folder');
for (const n of names) if (!/^[\w-]+$/.test(n) || !fs.existsSync(path.join(root, 'levels', n, 'level.json'))) stop('no such level: ' + n);

const read = (...p) => fs.readFileSync(path.join(root, ...p));
const has = (n, f) => fs.existsSync(path.join(root, 'levels', n, f));
// Each level's pictures, as [file in the level's folder, name in the pack]. The level picture is start.jpg; until a level has its
// rendered one, its flat start_flat.jpg stands in. built.jpg only where the page reveals a shaft or a stair from it, and the door tiles
// only where level.json names them. Anything the page would ask for and not find stops the pack here.
const pictures = Object.fromEntries(names.map((n) => {
  const level = JSON.parse(read('levels', n, 'level.json'));
  const need = (f, as = f) => (has(n, f) ? [f, as] : stop('level ' + n + ' has no ' + f));
  const list = [need(has(n, 'start.jpg') || !has(n, 'start_flat.jpg') ? 'start.jpg' : 'start_flat.jpg', 'start.jpg')];
  if (level.shaft || level.stair?.picture) list.push(need('built.jpg'));
  if (level.doorPicture?.src) list.push(need(level.doorPicture.src));
  return [n, list];
}));
// the collision map is long runs of one byte: pairs of (byte, run length as a base-128 number), then base64
function squeeze(bytes) {
  const o = [];
  for (let i = 0, j = 0; i < bytes.length; i = j) {
    while (j < bytes.length && bytes[j] === bytes[i]) j++;
    let n = j - i;
    o.push(bytes[i]);
    for (; n > 127; n >>>= 7) o.push((n & 127) | 128);
    o.push(n);
  }
  return Buffer.from(o).toString('base64');
}

const burrow = fs.existsSync(path.join(root, 'assets', 'burrow.json')) && fs.existsSync(path.join(root, 'assets', 'burrow.webp')) ? JSON.stringify(JSON.parse(read('assets', 'burrow.json'))) : 'null';
// pictures to lay over assets/ in this pack only (stand-ins): CRITTER_ASSETS=<folder>; its lem_*, hero_* and jobs.webp are taken
const overlay = process.env.CRITTER_ASSETS ? fs.readdirSync(process.env.CRITTER_ASSETS).filter((f) => /^(lem(_\d)?|hero_\d|jobs)\.webp$/.test(f)) : [];
// Z2: which coats have a close-up sheet, so that the page asks for no file that is not there
const heroes = [...new Set([...fs.readdirSync(path.join(root, 'assets')), ...overlay].map((f) => /^hero_(\d)\.webp$/.exec(f)?.[1]).filter(Boolean).map(Number))].sort();
const entry = [
  "import {startGame} from './engine/view.js';",
  ...names.map((n, k) => `import s${k} from './levels/${n}/demo.js';`),
  `function cells(text) {
  const b = atob(text), runs = [];
  let total = 0;
  for (let i = 0; i < b.length;) {
    const v = b.charCodeAt(i++);
    let n = 0, shift = 0, c;
    do { c = b.charCodeAt(i++); n |= (c & 127) << shift; shift += 7; } while (c & 128);
    runs.push(v, n); total += n;
  }
  const a = new Uint8Array(total);
  for (let k = 0, at = 0; k < runs.length; at += runs[k + 1], k += 2) a.fill(runs[k], at, at + runs[k + 1]);
  return a;
}`,
  'const names = ' + JSON.stringify(names) + ';',
  'const data = {',
  ...names.map((n, k) => `${JSON.stringify(n)}: {level: ${JSON.stringify(JSON.parse(read('levels', n, 'level.json')))}, cells: cells("${squeeze(read('levels', n, 'mask.bin'))}"), script: s${k}},`),
  '};',
  // which level: level=name anywhere in the address, as on the served page; else the first
  'const asked = /[?&#]level=([\\w-]+)(?=$|[?&#])/.exec(location.href);',
  // B1: the burrow picture's measures, inlined (the picture itself is copied with the other assets)
  'startGame(asked && names.includes(asked[1]) ? asked[1] : names[0], {levels: names, data, burrow: ' + burrow + ', heroes: ' + JSON.stringify(heroes) + '});'
].join('\n');

const bundle = await build({stdin: {contents: entry, resolveDir: root, sourcefile: 'entry.js'}, bundle: true, format: 'iife', charset: 'utf8', write: false, logLevel: 'warning'});
const code = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const page = read('index.html').toString();
const tag = /<script type="module">[\s\S]*?<\/script>/;
if (!tag.test(page)) stop('index.html has no module script to replace');

fs.mkdirSync(out, {recursive: true});
for (const d of ['assets', 'levels']) fs.rmSync(path.join(out, d), {recursive: true, force: true});      // nothing left over from the last pack
fs.writeFileSync(path.join(out, 'index.html'), page.replace(tag, () => '<script>\n' + code + '</script>'));
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), {recursive: true});
for (const f of overlay) fs.copyFileSync(path.join(process.env.CRITTER_ASSETS, f), path.join(out, 'assets', f));
// C2: coat 1's new sheet arrives as lem_1.webp; the page knows coat 1 as lem.webp
if (fs.existsSync(path.join(out, 'assets', 'lem_1.webp'))) fs.renameSync(path.join(out, 'assets', 'lem_1.webp'), path.join(out, 'assets', 'lem.webp'));
for (const n of names) {
  fs.mkdirSync(path.join(out, 'levels', n), {recursive: true});
  for (const [f, as] of pictures[n]) fs.copyFileSync(path.join(root, 'levels', n, f), path.join(out, 'levels', n, as));
}
console.log('packed ' + names.join(', ') + ' into ' + out + ' (index.html ' + fs.statSync(path.join(out, 'index.html')).size + ' bytes)');
