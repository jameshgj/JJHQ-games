import fs from 'node:fs';const [,,f,pat,n=6,step=2]=process.argv;const a=JSON.parse(fs.readFileSync('out/P_'+f+'.json')).filter(b=>b.why.includes(pat));console.log(a.length);
for(const b of a.slice(0,+n)){console.log('##',b.n,b.note,'dt',b.dt,'at',b.x.toFixed(2),b.y,b.dir,b.on?'ON STAIR':'','| now',b.k,b.g??'','| morning',b.old,b.oldg,'| forced',JSON.stringify(b.f));
 const cx=Math.floor((b.f?.x)??b.px??b.x)-Math.max(0,Math.floor(Math.min(b.x,(b.f?.x)??b.px??b.x))-20);b.pic.split('\n').forEach((q,i)=>{if(i%step===0)console.log(q.slice(0,5)+q.slice(5).slice(Math.max(0,cx-30),cx+30));});}
