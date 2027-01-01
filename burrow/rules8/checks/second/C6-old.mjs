// a tunnel that finds its wall gone and ends in the open beside stair pieces (tidying boxes hold pieces only): given back? new rules vs the break 'bit_too_early'
import {OLD,NEW} from './lib.mjs';import {room,box,tw,put,run,S} from './Clib.mjs';
const BRK=await import('./brk/bit_too_early/engine/rules.js');
for(const [t,R] of [['new',NEW],['break',BRK]])for(const ahead of [16,18,20]){const s=room(R);box(s,0,100,320,180,1);box(s,170,20,200,100,1);const b=put(s,150,1,100);const ok=R.give(s,b,'tunnel');run(R,s,.2);box(s,170,20,200,100,0);tw(s,b.x+ahead|0,85,(b.x+ahead|0)+15,89);run(R,s,5);console.log(t,ahead,ok,'tunnels',s.counts.tunnel,b.state,s.say,'stair',S(s));}
