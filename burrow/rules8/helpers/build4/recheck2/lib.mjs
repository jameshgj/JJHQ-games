import fs from 'node:fs';
const B='/home/claude/work/out/rules8/';
export const NEW=await import(B+'snap4/critter/engine/rules.js'), S2=await import(B+'snap2/critter/engine/rules.js'), OLD=await import(B+'pristine/critter/engine/rules.js'), FORCE=await import(B+'build4/recheck2/brk/getsin_yes/engine/rules.js');
export const ALL=[['old',OLD],['snap2',S2],['snap3',NEW]];
export const DT=1/30;
export function load(n){const d=B+'snap4/critter/levels/'+n+'/';return {level:JSON.parse(fs.readFileSync(d+'level.json')),cells:new Uint8Array(fs.readFileSync(d+'mask.bin'))};}
export function clone(s){const g={};for(const k in s.grid)g[k]=s.grid[k].slice();
 const lems=s.lems.map(l=>({...l,aim:l.aim?{...l.aim}:null,held:l.held?new Set(l.held):null}));
 return {...s,grid:g,lems,seen:new Set(s.seen),counts:{...s.counts},emit:()=>{}};}
export const W=s=>s.level.size.w,H=s=>s.level.size.h;
export const sol=(s,i,j)=>i<0||i>=W(s)||j>=H(s)?1:j<0?0:s.grid.solid[j*W(s)+i];
export const st=(s,i,j)=>i<0||i>=W(s)||j<0||j>=H(s)?0:s.grid.stair[j*W(s)+i];
export const gr=(s,i,j)=>sol(s,i,j)&&!st(s,i,j)?1:0;
export const hd=(s,i,j)=>i<0||i>=W(s)||j<0||j>=H(s)?0:(s.grid.hard[j*W(s)+i]&&s.grid.solid[j*W(s)+i]&&!s.grid.wood[j*W(s)+i]);
// MY OWN TEST. Let the lemming walk on alone (others: guards and builders stay as blockers), with no job, in a copy; stop at its first
// turn, fall, door, death. Then look at the cells there.
// want: 'take' (tall diggable face there, <=10 clear columns beyond the stair), 'hard', 'none', 'messy' (something else)
export function oracle(R,s0,id){
 const s=clone(s0),b=s.lems.find(l=>l.id===id);
 s.lems=s.lems.filter(l=>l===b||(l.alive&&(l.state==='guard'||l.state==='build')));for(const l of s.lems)if(l!==b){l.state='guard';}
 const d0=b.dir;let p={x:b.x,y:b.y},why='time',steps=0;s.spawned=s.level.total;
 while(steps++<3000){R.step(s,1/60);if(!b.alive||b.state==='dead'){why='dead';break;}if(b.state==='exit'){why='door';break;}if(b.state==='fall'){why='fall';break;}if(b.dir!==d0){why='turn';break;}p={x:b.x,y:b.y};}
 const r={why,x:p.x,y:p.y,dir:d0,want:'none',gap:null,stair:false,T:0};
 if(why!=='fall'&&why!=='turn')return r;
 const y=Math.floor(p.y),dir=d0;let i=Math.floor(p.x);
 if(why==='turn'&&s.lems.some(g=>g!==b&&Math.abs(g.y-p.y)<16&&(g.x-p.x)*dir>-1&&Math.abs(g.x-p.x)<10)){r.why='blocked';return r;}
 r.stair=!!(st(s0,i,y)||st(s0,i-dir,y));
 let end=i;if(!st(s0,end,y)&&st(s0,end-dir,y))end-=dir;
 if(r.stair){while(st(s0,end+dir,y))end+=dir;}
 else if(why==='fall')return r;
 // columns ahead of the lemming's own
 const tall=c=>{for(let k=1;k<=10;k++)if(!gr(s0,c,y-k))return false;return true;};
 const any=(c,a,z)=>{for(let j=a;j<=z;j++)if(sol(s0,c,j))return true;return false;};
 let c=i+dir,messy=false,run=null,foot=null;const lim=end+dir*11;
 for(;(lim-c)*dir>=0;c+=dir){
  if(tall(c))break;
  let low=false;for(let j=y-17;j<=y-1;j++)if(gr(s0,c,j))low=true;
  if(low)run??=c;else if(run!==null){messy=true;run=null;}
  if((c-end)*dir>0){if(any(c,y,y+9)){foot??=c;}else if(foot!==null){messy=true;foot=null;}if([...Array(17).keys()].some(k=>st(s0,c,y-1-k)))messy=true;}
 }
 if((lim-c)*dir<0){r.want=messy||run!==null||foot!==null?'messy':'none';return r;}
 if(c<9||c>W(s0)-9){r.face=c;r.want='none';r.edge=true;return r;}
 r.face=c;r.gap=Math.max(0,(c-end)*dir-1);
 for(let k=0;k<7;k++)for(let j=y-21;j<y;j++)if(hd(s0,c+dir*k,j)){r.want='hard';}
 let T=0;while(T<60&&gr(s0,c+dir*T,y-10))T++;r.T=T;
 if(r.want==='hard'){if(messy)r.want='messy';return r;}
 r.want=messy?'messy':'take';return r;}
// give the Tunnel in a copy and follow it to its end
export function tryIt(R,s0,id,o,dt=DT){
 const s=clone(s0),b=s.lems.find(l=>l.id===id),n=s.counts.tunnel;const says=[];let sill=null,stop=null;
 const base=s.grid.solid.slice(),bst=s.grid.stair.slice();
 const who={t:null};for(const l of s.lems){let t=l.t;Object.defineProperty(l,'t',{enumerable:true,configurable:true,get:()=>t,set:v=>{t=v;who.t=l;}});}
 const sh=base.map((v,c)=>v&&!bst[c]?1:0);let mine=0;s.emit=(t,d)=>{if(t==='dug'){let n=0;for(let j=Math.max(0,d.j0);j<=Math.min(H(s)-1,d.j1);j++)for(let i=Math.max(0,d.i0);i<=Math.min(W(s)-1,d.i1);i++){const c=j*W(s)+i;if(sh[c]&&!s.grid.solid[c]){sh[c]=0;n++;}}if(who.t===b)mine+=n;}if(t==='step'&&who.t===b)sill={w:d.i1-d.i0+1,new:0,i0:d.i0,i1:d.i1,j0:d.j0,at:b.x};if(t==='say')says.push(s.say);if(t==='digStopped'&&d.lem===b)stop=d.why;};
 const other=s.lems.filter(l=>l!==b&&['dig','tunnel','slant','build'].includes(l.state)||l.aim).length;
 const ok=R.give(s,b,'tunnel');
 const r={ok,code:ok?null:s.refusal.code,s,b,sill:null,ground:0,stairgone:0,stop:null,busy:other};
 if(!ok)return r;
 let k=0;while(k++<60/dt&&b.alive&&(b.aim||b.state==='tunnel'))R.step(s,dt);
 r.k=k;r.sill=sill;r.stop=stop;r.back=says.some(t=>/tunnel is given back/.test(t));
 r.hardback=!r.back&&s.counts.tunnel===n;r.returned=s.counts.tunnel===n;
 for(let c=0;c<base.length;c++)if(base[c]&&!s.grid.solid[c]){if(bst[c])r.stairgone++;else r.all=(r.all||0)+1;}r.ground=mine;
 if(sill){for(let j=sill.j0;j<sill.j0+5;j++)for(let i=sill.i0;i<=sill.i1;i++)if(!base[j*W(s)+i]&&sol(s,i,j))sill.new++;sill.cols=sill.new/5;}
 const y=Math.floor(b.y),i=Math.floor(b.x);r.x=b.x;r.y=b.y;r.end=b.state;
 // is there still a tall diggable face within 9 columns of where it stopped, at the height it worked?
 r.left=false;for(let c=1;c<=9;c++){const q=i+b.dir*c;let t=true;for(let m=1;m<=10;m++)if(!gr(s,q,y-m)||hd(s,q,y-m))t=false;if(t&&q>8&&q<W(s)-8){r.left=true;break;}}
 // ground columns bored at chest height
 r.bored=0;for(let q=0;q<W(s);q++){let g=0;for(let j=y-12;j<y-8;j++)if(j>=0&&base[j*W(s)+q]&&!bst[j*W(s)+q]&&!sol(s,q,j))g++;if(g>=2)r.bored++;}
 return r;}
export function classify(o,r){
 if(!r.ok){
  if(o.want==='take')return 'REFUSED though a wall is in reach';
  if(o.want==='hard')return r.code==='hard'?'right: refused, ice/stone':'refused at ice/stone, other words';
  if(o.want==='messy')return 'refused, unclear place';
  return 'right: refused, no wall';}
 if(r.returned)return 'given back'+(r.ground?' AFTER TAKING GROUND':'');
 if(!r.ground)return 'SPENT, NO GROUND';
 if(r.left&&!r.stop)return r.ground<21*8?'SLIVER':'PARTIAL';
 if(o.want==='none')return 'taken, bored, but my test saw no wall';
 if(o.want==='hard')return 'taken though ice/stone';
 if(o.want==='messy')return 'bored, unclear place';
 return 'right: bored through';}

// ---- mine
export function draw(s,x0,x1,y0,y1,marks=[],base=null){x0=Math.max(0,x0);x1=Math.min(W(s),x1);y0=Math.max(0,y0);y1=Math.min(H(s),y1);const out=[];
 for(let j=y0;j<y1;j++){let r=String(j).padStart(4)+' ';for(let i=x0;i<x1;i++){const m=marks.find(b=>Math.floor(b.x)===i&&Math.floor(b.y)-1===j);
  r+=m?'@':st(s,i,j)?'=':hd(s,i,j)?'#':sol(s,i,j)?'x':base&&base[j*W(s)+i]?'o':'.';}out.push(r);}return out.join('\n');}
// brute truth: put the lemming at the place the walk ends (o), lay a floor of stair cells to the wall by hand if there is a gap, and start
// the tunnel there by force. {g, comes: went on or came out}
export function brute(s0,id,o,R=NEW,dt=DT){
 if(o.face===undefined)return null;const s=clone(s0),b=s.lems.find(l=>l.id===id),y=Math.floor(o.y),w=W(s);
 s.lems=[b];s.spawned=s.level.total;
 const from=Math.floor(o.x);for(let c=from;(o.face-c)*o.dir>0;c+=o.dir){let f=false;for(let k=0;k<=0;k++)if(sol(s,c,y+k))f=true;if(!f&&c>=0&&c<w)for(let j=y;j<y+5;j++)if(!s.grid.solid[j*w+c]){s.grid.solid[j*w+c]=1;s.grid.stair[j*w+c]=1;s.grid.wood[j*w+c]=1;}}
 const x=o.dir>0?Math.max(o.x,o.face-0.5):Math.min(o.x,o.face+1.5);
 Object.assign(b,{x,y:o.y,dir:o.dir,state:'tunnel',t:0,bit:false,held:null,baked:false,aim:null,turn:0,land:0});
 const base=s.grid.solid.slice(),bst=s.grid.stair.slice();let stop=null;s.emit=(t,d)=>{if(t==='digStopped')stop=d.why;};let k=0;
 while(k++<40/dt&&b.alive&&b.state==='tunnel')R.step(s,dt);
 let g=0;for(let c=0;c<base.length;c++)if(base[c]&&!s.grid.solid[c]&&!bst[c])g++;
 return {g,stop,end:b.state,x:+b.x.toFixed(1),left:ahead(s,b.x,b.y,b.dir)};}
// is there still a face ahead that turns a walker (any ground 10..11 above the feet, or a column 9 high) within 9 columns
export function ahead(s,x,y,dir){const i=Math.floor(x),j=Math.floor(y);for(let c=1;c<=9;c++){const q=i+dir*c;if(q<0||q>=W(s))break;if(gr(s,q,j-10)||gr(s,q,j-11))return true;}return false;}
