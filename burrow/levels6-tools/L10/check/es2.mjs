import fs from 'node:fs';const o=JSON.parse(fs.readFileSync('e2_3_1.json'));
const fl=y=>y<330?300:y<=446?440:y<=580?574:720;const g={};
for(const r of o){const k=[r.j.padEnd(6),'floor',fl(r.y),'dir',String(r.d).padStart(2),'x',String(Math.floor(r.x/20)*20).padStart(3)].join(' ');const e=g[k]??={n:0,lost:0,stuck:0,below8:0,min:10,wl:0};e.n++;if(r.lost)e.lost++;if(!r.over)e.stuck++;if(r.over&&r.home<8)e.below8++;e.min=Math.min(e.min,r.home);e.wl=Math.max(e.wl,r.lost);}
for(const k of Object.keys(g).sort())if(g[k].lost||g[k].stuck)console.log(k,'n',g[k].n,'lose any',g[k].lost,'worst lost',g[k].wl,'lost level',g[k].below8,'stuck',g[k].stuck);
