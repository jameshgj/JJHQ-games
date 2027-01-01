// Broken copies of the packed page (hard links, only the changed file is new). Each change must match exactly once.
import fs from 'node:fs'; import path from 'node:path'; import {execFileSync} from 'node:child_process';
const here = '/home/claude/work/out/messy/full26/A/check/', src = here + 'pack';
const B = {
  b1_finish: ['S3', 'UI.finish.hidden = !finish2;', 'UI.finish.hidden = true;'],
  b2_guard: ['G1', 'if (c && c.state === "guard" && near.some(([d, b]) => b === c && d <= d0 + GUARD_PX * unit)) {', 'if (c && c.state === "guard" && near.some(([d, b]) => b === c && d < d0 - 1)) {'],
  b3_loading: ['LD3a', 'a: failed ? "Try again" : coming ? "Loading…" : "Play",\n          off: coming', 'a: failed ? "Try again" : "Play",\n          off: false'],
  b4_close: ['Z2', 'var CLOSE_CSS = 360;', 'var CLOSE_CSS = 250;'],
  b5_sound: ['SN2a', 'soundHome(b, ++ear.home);', '++ear.home;'],
  b6_cardblocks: ['S1,S5', '#card[data-kind=stuck],#card[data-kind=hopeless]{pointer-events:none}', '#card[data-kind=stuck],#card[data-kind=hopeless]{pointer-events:auto}'],
};
for (const [n, [tag, a, b]] of Object.entries(B)) {
  const to = here + 'broken/' + n; fs.rmSync(to, {recursive: true, force: true}); fs.mkdirSync(here + 'broken', {recursive: true});
  execFileSync('cp', ['-al', src, to]);
  const f = to + '/index.html', s = fs.readFileSync(f, 'utf8'); if (s.split(a).length !== 2) throw new Error(n + ': found ' + (s.split(a).length - 1) + ' times');
  fs.rmSync(f); fs.writeFileSync(f, s.replace(a, () => b)); console.log(n + ' -> ' + tag);
}
// b7: the picture of Level 1 is a flat one (the level's own flat drawing, as it was before the path tracer)
const to = here + 'broken/b7_flat'; fs.rmSync(to, {recursive: true, force: true}); execFileSync('cp', ['-al', src, to]);
const flat = '/home/claude/work/critter/levels/dig-down/start_flat.jpg'; fs.rmSync(to + '/levels/dig-down/start.jpg'); fs.copyFileSync(flat, to + '/levels/dig-down/start.jpg'); console.log('b7_flat -> LD3a (and every other check)');
