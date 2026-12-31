// The slant cases of rules_fair section K, run against one rules.js. Usage: node slant_compare.mjs <rules_fair.mjs> <rules.js>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [fair, rules] = process.argv.slice(2);
const src = fs.readFileSync(fair, 'utf8').replace(/from '\.\.\/engine\/rules\.js'/, "from '" + path.resolve(rules) + "'")
  .replace(/SLANT_WAS;/, '{};').replace(/check\(JSON\.stringify\(got\) === JSON\.stringify\(was\[name\]\),[^\n]*\n/, "console.log('SLANT', JSON.stringify(name) + ': ' + JSON.stringify(got));\n")
  .replace(/new URL\('\.\.\/levels\/' \+ name \+ '\/', import\.meta\.url\)/, "new URL('file://" + path.resolve(path.dirname(fair), '..') + "/levels/' + name + '/')");
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'slant-')), 'f.mjs');
fs.writeFileSync(tmp, src);
const log = console.log;
console.log = (...a) => { if (a[0] === 'SLANT') log(a[1]); };
process.exit = () => {};
await import(tmp);
