import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
// exact x of a spare Build in the door room, facing left; share that strands; optional roof
const L=load('long-way-round');const roof=+(process.argv[2]||0);if(roof)for(let j=510;j<roof;j++)for(let i=96;i<+process.argv[3];i++)L.cells[j*480+i]|=1;
const s=make(L);let g=0,t=0,b=0,sl=0;
while(!s.lems.some(q=>q.state==='walk'&&q.y>=600&&q.y<620&&q.x<300)){R.step(s,DT);const l0=s.lems[0];if(!l0)continue;if(!b&&l0.x>=196)b=R.give(s,l0,'build');if(!g){const q=s.lems.find(b=>b.dir<0&&b.x<140);if(q)g=R.give(s,q,'guard');}
 if(!t){const q=s.lems.find(q=>q.state==='walk'&&q.dir>0&&q.x>=333&&q.y===360);if(q)t=R.give(s,q,'tunnel');}
 if(!sl&&t){const q=s.lems.find(q=>q.state==='walk'&&q.dir<0&&Math.abs(q.y-470)<8&&q.x<420);if(q)sl=R.give(s,q,'slant');}}
const id=s.lems.findIndex(q=>q.state==='walk'&&q.y>=600&&q.x<300);console.log('lem',id,'y',s.lems[id].y,'clean',rest(clone(s),L).home);
for(const dir of [-1,1]){let prev=null,n=0,bad=0;for(let X=300;X>=146;X-=0.5){const c=clone(s),q=c.lems[id];q.x=X;q.dir=dir;let y=610;while(!R.isSolid(c,X,y+0.5))y++;while(R.isSolid(c,X,y-0.5))y--;q.y=y;let k;if(!R.give(c,q,'build'))k=c.refusal.text;else{const e=rest(c,L);k=e.home>=8?'ok':e.home+' home'+(e.stuck?' stuck':'');n++;if(e.home<8)bad++;}if(k!==prev){console.log('dir',dir,'x',X,k);prev=k;}}console.log('dir',dir,'bad',bad,'of',n);}
