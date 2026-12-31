// How many of the tunnels cut short on purpose does a check see, tunnel by tunnel and game by game?
// Usage: node sabotage.mjs <broken copy> <fuzz_old|fuzz_rules> <level> <games> <seed>
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [root,test,level,games,seed]=process.argv.slice(2);
let s=fs.readFileSync(root+'/tests/'+test+'.mjs','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('hook missing: '+a);s=s.replace(a,b);};
rep("function play({level, cells, script}, seed) {","function play({level, cells, script}, seed) {\n  globalThis.CUT_SHORT = []; globalThis.SEEN = new Set();");
rep("if (c.began && !c.took && !c.back) fail(","if (c.began && !c.took && !c.back) SEEN.add(b.id);\n      if (c.began && !c.took && !c.back) fail(");
rep("if (r.fails.length) failedGames++;","if (r.fails.length) failedGames++;\n    if (CUT_SHORT.length) { const T = (globalThis.TOTAL ??= {games: 0, tunnels: 0, gamesSeen: 0, tunnelsSeen: 0}); const n = CUT_SHORT.filter((id) => SEEN.has(id)).length; T.games++; T.tunnels += CUT_SHORT.length; T.tunnelsSeen += n; T.gamesSeen += n > 0; }");
rep("process.exit(bad ? 1 : 0);","console.log('CUT SHORT ' + JSON.stringify(globalThis.TOTAL));\nprocess.exit(bad ? 1 : 0);");
const tmp=root+'/tests/_sab_'+test+'_'+level+'.mjs';fs.writeFileSync(tmp,s);
try{console.log(execFileSync('node',[tmp,'--level',level,'--games',games,'--seed',seed],{encoding:'utf8',maxBuffer:1e8}));}catch(e){console.log(e.stdout||String(e));}
