import {R,level,make,clone,DT,until,run,end,kind,give,onFloor} from './l.mjs';
const bx=+process.argv[2],k=+process.argv[3],gx=+process.argv[4];const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=bx);give(s,0,'build');
until(s,s=>s.lems[k]&&s.lems[k].dir<0&&onFloor(s.lems[k])&&s.lems[k].x<=gx);console.log(give(s,k,'guard'),s.lems.map(l=>l.id+':'+l.x.toFixed(0)+(l.dir>0?'R':'L')).join(' '));
end(s);console.log('home',s.home,JSON.stringify(s.deaths),s.time.toFixed(1));
