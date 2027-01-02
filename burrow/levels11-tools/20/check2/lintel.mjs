// A cure for it, on a copy of the map: ice over the scout's tunnel, x 133..158 (321..347 from the burrow's side), rows 462..469: in gen20.py rect("ice", X2, yb - 29, B0 - 4, yb - 21) after the ledge's snow wall.
// usage: node lintel.mjs <file to write>; then CHECK_MASK=<file> node mouthslant.mjs | slantmouth.mjs | windows.mjs | unexpected.mjs
import fs from 'node:fs'; import * as L from './lib2.mjs';
const c = L.cells.slice(); let n = 0; for (let y = 462; y < 470; y++) for (let x = 133; x < 159; x++) if (c[y * 480 + x] & 1 && c[y * 480 + x] !== 3) { c[y * 480 + x] = 3; n++; } fs.writeFileSync(process.argv[2], c); console.log('cells turned to ice', n);
