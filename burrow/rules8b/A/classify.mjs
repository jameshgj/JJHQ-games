// Every failing game of a fuzz run, and why the job that removed nothing had nothing to remove.
// Usage: node classify.mjs <critter folder> <level> <games> <seed> ; prints one JSON line per failing job.
import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const [root,level,games,seed]=process.argv.slice(2);
let s=fs.readFileSync(root+'/tests/fuzz_rules.mjs','utf8');
const rep=(a,b)=>{if(!s.includes(a))throw new Error('hook missing: '+a);s=s.replace(a,b);};
// every job cut as it was named (also the ones that removed nothing: no 'dug' then), and each spent job
rep("if (main) charge(named, main);","if (main) charge(named, main);\n      { const b = data.lem; ALL.push({id: b.id, t: state.time, x: b.x, y: b.y, dir: b.dir, state: b.state, got: main ? main.ground : 0, fx: data.fx}); }");
rep("const cutting = new Map();","const cutting = new Map(); const ALL = []; const GIVEN = [];");
rep("const ok = give(state, b, job);","const ok = give(state, b, job); if (ok && CUTS.includes(job)) GIVEN.push({id: b.id, job, t: state.time, x: b.x, y: b.y, dir: b.dir, aim: !!b.aim, st: b.state, others: state.lems.filter((o) => o !== b && o.alive && CUTS.includes(o.state)).map((o) => ({id: o.id, st: o.state, x: o.x, y: o.y, dir: o.dir}))});");
rep("if (c.began && !c.took && !c.back) fail(","if (c.began && !c.took && !c.back) WHY(state, b, c, ALL, GIVEN);\n      if (c.began && !c.took && !c.back) fail(");
rep("async function load(name) {",`function WHY(state, b, c, ALL, GIVEN) {
  const g = GIVEN.findLast((q) => q.id === b.id && q.job === c.job);
  const mine = ALL.filter((q) => q.id === b.id && q.t >= g.t);
  // another worker's cut boxes over the same ground as this one's, from 3 s before it was given to its last step
  const span = (q) => q.state === 'dig' ? [q.x - 8, q.x + 8, q.y - 3, q.y + 2] : [Math.min(q.x, q.fx) - 1, Math.max(q.x, q.fx) + 1, q.y - 21, q.y];
  const end = mine.length ? mine.at(-1).t : state.time;
  const theirs = ALL.filter((q) => q.id !== b.id && q.got > 0 && q.t > g.t - 8 && q.t <= end + 0.02);
  let shared = null;
  for (const m of mine) { const a = span(m); const o = theirs.find((q) => { const d = span(q); return a[0] <= d[1] && d[0] <= a[1] && a[2] <= d[3] && d[2] <= a[3]; }); if (o) { shared = o; break; } }
  const ahead = g.others.find((o) => o.dir === g.dir && (o.x - g.x) * g.dir > -4 && (o.x - g.x) * g.dir < 40 && Math.abs(o.y - g.y) < 25);
  globalThis.FOUND = {job: c.job, lem: b.id, at: +state.time.toFixed(2), x: +g.x.toFixed(2), y: g.y, dir: g.dir, walkedFirst: g.aim, state: g.st,
    worker: ahead ? ahead.st + ' ' + ahead.id + ' ' + ((ahead.x - g.x) * g.dir).toFixed(1) + ' ahead' : null,
    shared: shared ? 'lem ' + shared.id + ' ' + shared.state : null, steps: mine.length, stepped: mine.length ? +(Math.abs(mine.at(-1).x - mine[0].x)).toFixed(2) : 0};
}

async function load(name) {`);
rep("if (r.fails.length) failedGames++;","if (r.fails.length) { failedGames++; console.log('J ' + JSON.stringify({level: name, seed, kinds: r.fails.map((f) => f.kind), ...(globalThis.FOUND ?? {})})); }\n    globalThis.FOUND = undefined;");
const tmp=root+'/tests/_classify_'+level+'_'+seed+'.mjs';fs.writeFileSync(tmp,s);
try{console.log(execFileSync('node',[tmp,'--level',level,'--games',games,'--seed',seed],{encoding:'utf8',maxBuffer:1e8}));}catch(e){console.log(e.stdout||String(e));}
fs.unlinkSync(tmp);
