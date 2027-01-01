// b9: one pack with six further faults at once, each of which I expect the test to say nothing about. If it says nothing, all six are missed.
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
const K = '/home/claude/work/out/messy/full26/C/check', name = 'b9_six_at_once', dir = path.join(K, 'C', name);
const MANY = [
  ['engine/view.js', 'S4, A6', '"Next level" opens the level after the next one', `const name = names[names.indexOf(wanted) + 1]; if (name) go(name);`, `const name = names[(names.indexOf(wanted) + 2) % names.length]; if (name) go(name);`],
  ['engine/view.js', 'S2', 'the line "Eight are home. Bring the rest in." is never said', `passed: () => { if (!G.auto) say(Word(level.need) + ' are home. Bring the rest in.'); }`, `passed: () => {}`],
  ['engine/view.js', 'L3', 'a chosen lemming stays chosen for ten minutes, not six seconds', `const CHOSEN_S = 6;`, `const CHOSEN_S = 600;`],
  ['engine/view.js', 'LD3', 'the level is played on the flat stand-in; its picture is never shown', `if (IMG.start !== p.start) freeStandIn();\n    Object.assign(IMG, {start: p.start,`, `Object.assign(IMG, {start: IMG.start,`],
  ['engine/rules.js', 'S1', 'the stuck card comes up although somebody is on the way to the door', `function headingSomewhere(state, b) {\n`, `function headingSomewhere(state, b) {\n  return false;\n`],
  ['engine/view.js', 'SN2', 'the game makes no sound at all', `if (!heard || !soundOn || FILM || document.hidden) return;\n    const within`, `return;\n    const within`],
];
fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
fs.cpSync(path.join(K, 'clean/burrow/game'), path.join(dir, 'critter'), {recursive: true});
for (const [file, rule, what, a, b] of MANY) { const f = path.join(dir, 'critter', file), s = fs.readFileSync(f, 'utf8'), n = s.split(a).length - 1; if (n !== 1) throw new Error(what + ': the text to change is there ' + n + ' times'); fs.writeFileSync(f, s.replace(a, () => b)); console.log(rule + ' | ' + what + ' | ' + file + ':' + s.slice(0, s.indexOf(a)).split('\n').length); }
execFileSync('node', ['critter/tools/pack.mjs', path.join(dir, 'pack')], {cwd: dir});
let d = ''; try { execFileSync('diff', ['-r', '/home/claude/work/out/messy/full26/pack', path.join(dir, 'pack')]); } catch (e) { d = e.stdout.toString(); } console.log(d.split('\n').map((l) => l.slice(0, 200)).join('\n'));
fs.rmSync(path.join(dir, 'critter'), {recursive: true, force: true});
