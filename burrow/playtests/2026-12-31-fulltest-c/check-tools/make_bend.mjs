// node make_bend.mjs NAME : copies the clean game to C/NAME/critter, makes the one change, packs it to C/NAME/pack, and prints what differs
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
import {BENDS} from './bends.mjs';
const K = '/home/claude/work/out/messy/full26/C/check', [name, file, rule, what, a, b] = BENDS.find((z) => z[0] === process.argv[2]) ?? (() => { throw new Error('no such bend'); })();
const dir = path.join(K, 'C', name); fs.rmSync(dir, {recursive: true, force: true}); fs.mkdirSync(dir, {recursive: true});
fs.cpSync(path.join(K, 'clean/burrow/game'), path.join(dir, 'critter'), {recursive: true});
const f = path.join(dir, 'critter', file), s = fs.readFileSync(f, 'utf8'), n = s.split(a).length - 1;
if (n !== 1) throw new Error(name + ': the text to change is there ' + n + ' times');
fs.writeFileSync(f, s.replace(a, () => b));
console.log(name + ' | ' + rule + ' | ' + what + ' | ' + file + ':' + s.slice(0, s.indexOf(a)).split('\n').length);
execFileSync('node', ['critter/tools/pack.mjs', path.join(dir, 'pack')], {cwd: dir});
let d = ''; try { execFileSync('diff', ['-r', '/home/claude/work/out/messy/full26/pack', path.join(dir, 'pack')]); } catch (e) { d = e.stdout.toString(); }
console.log(d.split('\n').map((l) => l.slice(0, 260)).join('\n'));
fs.rmSync(path.join(dir, 'critter'), {recursive: true, force: true});        // only the pack is needed
