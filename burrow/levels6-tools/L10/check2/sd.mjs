import fs from 'node:fs';const a=JSON.parse(fs.readFileSync('stairdig_160.json'));const g={};
for(const r of a){const k=r.BX+(r.d>0?' right':' left');const q=(g[k]??={n:0,lost8:0,x:[999,0],y:[999,0],t:[99,0],how:{}});q.n++;if(r.home<8)q.lost8++;for(const [v,w] of [[q.x,r.x],[q.y,r.y],[q.t,r.t]]){v[0]=Math.min(v[0],w);v[1]=Math.max(v[1],w);}for(const d of r.deaths.slice(0,1)){const h=d.how+Math.round(d.x/5)*5;q.how[h]=(q.how[h]||0)+1;}}
for(const k in g)console.log(k,JSON.stringify(g[k]));
console.log(JSON.stringify(a.filter(r=>r.BX===208).slice(0,2)),JSON.stringify(a.filter(r=>r.BX===231).slice(0,3)));
