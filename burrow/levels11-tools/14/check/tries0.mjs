import {fresh, give, free, play, verdict} from './mine.mjs';
const run = (b) => b && b.alive && b.state === 'walk' && b.y < 420 && b.x < 286;
const low = (b) => b && b.alive && b.state === 'walk' && b.y > 480;
const show = (name, s) => { console.log('== ' + name + ': ' + verdict(s)); console.log('   ' + s.log.join('\n   ')); };
const at = (s, k) => s.lems[k];
const G = (k, x) => (s) => run(at(s, k)) && at(s, k).x >= x && (give(s, at(s, k), 'guard'), true);
const gl = (k, x) => (s) => run(at(s, k)) && at(s, k).x >= x && (give(s, at(s, k), 'glide'), true);
const B = (x) => (s) => { const b = s.lems.find((b) => low(b) && b.dir < 0 && b.x <= x); return b && give(s, b, 'build'); };
const T = (x) => (s) => { const b = s.lems.find((b) => low(b) && b.dir < 0 && b.x <= x); return b && give(s, b, 'tunnel'); };
// 1: glide first; after the first splat, one second later, guard on the foremost still on the run
{ let t = null, g = null, home = null;
  show('try 1', play(fresh(), [gl(0, 240), (s) => { if (s.lost && t === null) t = s.time + 1; if (t === null || s.time < t) return false;
      const b = s.lems.filter((b) => run(b) && b.dir > 0).sort((a, b) => b.x - a.x)[0]; if (b) { give(s, b, 'guard'); g = b; return true; } return false; },
    B(297), T(154), (s) => g && s.home > 0 && free(s, g)])); }
{ let t = null; show('try 2', play(fresh(), [G(0, 270), (s) => at(s, 1) && at(s, 1).x >= 240 && (give(s, at(s, 1), 'glide'), t = s.time + 5, true), (s) => t && s.time >= t && free(s, at(s, 0))])); }
{ let t = null, g2 = null; show('try 2b', play(fresh(), [G(0, 270), (s) => at(s, 0)?.state === 'guard' && (t ??= s.time + 1.5) && s.time >= t && give(s, at(s, 0), 'glide'),
    (s) => { if (!t || s.time < t + 1) return false; const b = s.lems.filter((b) => run(b) && b.x < at(s, 0).x).sort((a, b) => b.x - a.x)[0]; if (b) { give(s, b, 'guard'); g2 = b; return true; } return false; },
    (s) => g2 && s.time > t + 1.8 && free(s, at(s, 0)), B(297), T(154), (s) => g2 && s.home > 0 && free(s, g2)])); }
show('try 3', play(fresh(), [gl(0, 240), G(1, 265), B(297), T(154), (s) => s.home > 0 && free(s, at(s, 1))]));
show('try 4', play(fresh(), [(s) => run(at(s, 0)) && at(s, 0).x >= 283 && give(s, at(s, 0), 'build')]));
show('no taps', play(fresh(), []));
