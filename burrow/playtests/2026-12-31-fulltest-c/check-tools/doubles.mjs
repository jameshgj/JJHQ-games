// double taps on a lemming with a job in hand: how often did the second tap give the job again, to a neighbour?
import fs from 'node:fs'; let n = 0, first = 0, both = []; 
for (const f of process.argv.slice(2)) { const L = fs.readFileSync(f, 'utf8').split('\n'); let want = null, a = null, lab = '';
  for (const l of L) { const m = /^\s*(\d+) (.*)$/.exec(l); if (m && !/->/.test(l.slice(0, 12))) lab = m[1] + ' ' + m[2]; const r = /^\s+-> on (\S+): (\S+) (\S*) \| chosen (\S+), job (\S+),/.exec(l); if (!r) continue;
    if (/double tap 1\/2 on lemming/.test(lab)) { n++; a = r[2] === 'give' ? r[3] : null; if (a !== null) first++; } else if (/double tap 2\/2/.test(lab) && a !== null) { if (r[2] === 'give') both.push(f.replace(/.*_/, '').replace('.txt', '') + ' step ' + lab.split(' ')[0] + ' (' + a + ', then ' + r[3] + ')'); a = null; } } }
console.log(n + ' double taps on a lemming; the first tap gave a job in ' + first + ', and the second gave it again in ' + both.length + ': ' + both.join('; '));
