import fs from 'node:fs';const o=JSON.parse(fs.readFileSync('e2_3_1.json'));
const p=(t,f,n)=>{const a=o.filter(f);console.log('--',t,a.length);const st=Math.max(1,Math.floor(a.length/n));a.filter((_,i)=>i%st==0).slice(0,n).forEach(r=>console.log(r.j,'id',r.id,'x',r.x,'y',r.y,'d',r.d,'t',r.t,'home',r.home,'lost',r.lost,r.over?'':'STUCK',JSON.stringify(r.deaths.slice(0,3).map(d=>[d.t,d.x,d.y,d.how])),'cnt',r.cnt.dig,r.cnt.tunnel,r.cnt.build));};
p('build far',r=>r.j==='build'&&r.y<330&&r.x>250&&r.lost,14);
p('far builds not lost',r=>r.j==='build'&&r.y<330&&r.x>250&&!r.lost,4);
p('dig 300 stuck',r=>r.j==='dig'&&r.y<330&&!r.over,6);
p('dig 440 stuck',r=>r.j==='dig'&&r.y>430&&!r.over,8);p('tunnel stuck',r=>r.j==='tunnel'&&!r.over,2);
p('build right, near',r=>r.j==='build'&&r.y<330&&r.x<250&&r.d>0&&r.lost,6);
const t={};for(const r of o)if(r.j!=='build'&&r.lost)t[r.j]=1;console.log('dig/tunnel losing any:',Object.keys(t).length);
console.log('digs taken on the stair x230-300',o.filter(r=>r.j==='dig'&&r.y<330&&r.x>225&&r.x<300).length,'all digs/tunnels floor300 x<300',o.filter(r=>r.j!=='build'&&r.y<330&&r.x<300).length);
