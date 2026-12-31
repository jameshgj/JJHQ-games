import fs from 'node:fs';
const R=await import('./harness/engine/rules.js');const d='./harness/levels/long-way-round/';
const s=R.createGame(JSON.parse(fs.readFileSync(d+'level.json')),new Uint8Array(fs.readFileSync(d+'mask.bin')));
for(const y of [339,344,348,349.5,351.5,352,356,359]){let x=330;while(x<420&&!R.isGround(s,x,y))x++;console.log('row',y,'first ground col from 330:',x);}
