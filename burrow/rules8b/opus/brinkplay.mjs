// The level played by its own solution, but the Build tapped late: at every quarter unit of the last 6 before the brink, on the first, second or third to come by. Home counts, old and new.
import {N,O,load,make,DT} from './h.mjs';import {pathToFileURL} from 'node:url';
const P=[['hold-the-line',358,1,441],['long-way-round',241,1,362],['home-before-dark',241,1,302],['up-and-over',235,1,560],['level1',196,1,855]];
for(const [name,brink,dir,y0] of P){const L=load(name);const script=(await import(pathToFileURL('/home/claude/work/out/rules8/game_after/levels/'+name+'/demo.js').href)).default;const T={new:{},old:{}};let worse=[],better=0,n=0;
  for(let X=brink-6;X<brink;X+=0.25)for(const who of [0,1,2]){const h={};for(const [tag,R] of [['new',N],['old',O]]){const s=make(R,L);const used=new Set();let given=false;
      while(!s.over&&s.time<260){for(const [i,a] of script.entries()){if(used.has(i)||a.job==='build')continue;const b=s.lems.find(q=>q.alive&&(!a.release||q.state==='guard')&&a.when(q,s));if(b){used.add(i);a.release?R.release(s,b):R.give(s,b,a.job);}}
        if(!given){const b=s.lems.find(q=>q.id===who&&q.alive&&q.state==='walk'&&q.dir===dir&&Math.abs(q.y-y0)<10&&q.x>=X&&q.x<brink);if(b){const d=b.x-X;if(d<1)b.x=X;given=true;if(!R.give(s,b,'build'))s.no=s.refusal.code;}}
        R.step(s,DT);if(s.stuck){const g=s.lems.filter(b=>b.alive&&b.state==='guard');if(!g.length)break;for(const q of g)R.release(s,q);}}
      h[tag]=s.home;const k=s.no?'refused '+s.no:given?(s.home===10?'10':s.home>=8?'8-9':s.home>=4?'4-7':'0-3'):'never came by';T[tag][k]=(T[tag][k]||0)+1;}
    n++;if(h.new<h.old)worse.push(X+'/'+who+': '+h.old+'->'+h.new);if(h.new>h.old)better++;}
  console.log(name,'games',n,'new',JSON.stringify(T.new),'old',JSON.stringify(T.old),'better',better,'worse',worse.length,worse.slice(0,8).join(' '));}
