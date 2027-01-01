import {NEW,S2,OLD,ALL,DT,load,clone,oracle,tryIt,classify,st,sol} from './lib.mjs';
const L=load('up-and-over');L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};
const T={};const bad=[];const gaps={};
const add=(tag,way,k)=>{(T[way]??={});(T[way][k]??={old:0,snap2:0,snap3:0})[tag]++;};
const fol={snap2:{n:0,ok:0,h:{}},snap3:{n:0,ok:0,h:{}},old:{n:0,ok:0,h:{}},new:{n:0,ok:0,h:{}}};
function followers(R,r,foot,tag,face,note){const s=clone(r.s);s.lems=s.lems.filter(l=>l.id===r.b.id);s.lems[0].alive=false;const q=[];s.over=false;s.spawned=10;s.home=0;
 for(let k=0;k<5;k++){const b={...r.b,id:100+k,x:Math.min(foot+8+k*7,204-k),y:560,dir:-1,state:'walk',t:0,turn:0,land:0,aim:null,alive:true,fall:0,glide:false,gliding:false,through:false,held:null,v:22.5+k*0.7};s.lems.push(b);q.push(b);}
 const thru=new Set();for(let i=0;i<1200;i++){R.step(s,DT);for(const b of q)if(b.alive&&b.x<face-25&&b.y<r.y+10)thru.add(b.id);}
 fol[tag].n++;fol[tag].ok+=thru.size;fol[tag].h[thru.size]=(fol[tag].h[thru.size]||0)+1;if(tag==='snap3'&&thru.size<5)bad.push('followers '+thru.size+' '+note);}
function one(s,id,way,note,foot){const o=oracle(OLD,s,id);for(const [tag,R] of ALL){const r=tryIt(R,s,id,o);const c=classify(o,r);add(tag,way,c);
  if(tag==='snap3'&&!c.startsWith('right'))bad.push(way+' | '+c+' | '+note+' | '+JSON.stringify({o,code:r.code,g:r.ground,bored:r.bored,x:r.x,y:r.y,sill:r.sill,stop:r.stop}));
  if(tag==='snap3'&&r.sill){const k='gap '+o.gap+' laid '+r.sill.cols;gaps[k]=(gaps[k]||0)+1;}
  if(r.ok&&r.ground>100&&o.want==='take'&&(o.stair)&&way.includes('fac')===true&&note.endsWith('0')||(way==='builder'&&note.endsWith('n3')&&r.ok&&r.ground))followers(R,r,foot,tag,o.face??75,note+' gap '+o.gap+' '+c);
 }return o;}
const g0={};
for(let X=84;X<=216;X+=1.5){const s=NEW.createGame(L.level,L.cells,()=>{});while(!s.lems[0])NEW.step(s,DT);const b=s.lems[0];s.spawned=10;b.dir=-1;b.x=X;b.y=560;b.ph=0;
 if(!NEW.give(s,b,'build')){g0['no build']=(g0['no build']||0)+1;continue;}let k=0;while(b.state==='build'&&k++<2000)NEW.step(s,DT);
 const S=clone(s);
 for(let n=0;n<14;n++){if(b.state==='walk'&&b.dir<0){const o=one(s,b.id,b.y<560-9?'builder':'builder, low','X'+X+' n'+n,X);if(n===0)g0['gap '+o.gap+' '+o.want]=(g0['gap '+o.gap+' '+o.want]||0)+1;}NEW.step(s,DT);}
 if(Math.round((X-84)/1.5)%3)continue;
 // walkers along the stair and before it
 if(!S.lems[0].x||S.grid.stair.every(v=>!v))continue;
 let endx=0;for(let i=0;i<480&&!endx;i++)for(let j=500;j<556;j++)if(st(S,i,j)){endx=i;break;} if(!endx)continue;
 for(let x=endx+0.4,n=0;x<X+30;x+=6.3,n++)for(const dir of [-1,1]){const t=clone(S),w=t.lems[0];let y=490;while(!sol(t,Math.floor(x),y))y++;Object.assign(w,{x,y,dir,state:'walk',t:0,turn:0,land:0});one(t,w.id,(y===560?'walker before, ':'walker on stair, ')+(dir<0?'facing':'away'),'X'+X+' x'+x.toFixed(1)+' '+(dir<0&&n%4===0?'0':'-'),X);}
}
console.log('stairs by gap',JSON.stringify(g0));for(const w in T){console.log('\n== '+w);console.table(T[w]);}
console.log('sill pieces',JSON.stringify(gaps));console.log('followers',JSON.stringify(fol));
const by={};for(const b of bad){const k=b.split(' | ').slice(0,2).join(' | ');(by[k]??=[]).push(b);}for(const k in by)console.log(k,by[k].length,'\n   ',by[k].slice(0,4).join('\n    '));
