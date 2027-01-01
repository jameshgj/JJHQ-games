import {newGame, band, rerun} from './lib.mjs';
import {carryOn} from './player.mjs';
for (const [name, opt] of [['plain', {}], ['no guard at all', {guard: false}]]) {
  const s = newGame(), t0 = Date.now(); carryOn(s, opt);
  console.log(name, '| home', s.home, 'lost', s.lost, 'time', s.time.toFixed(0), 'over', s.over, 'drop', s.info.maxDrop.toFixed(0), '| ms', Date.now() - t0, '|', s.info.given.map((g) => `${g.t}s ${g.what}#${g.id}@${g.x},${g.y}`).join(' '), '| refused', s.info.refused.length, s.over ? '' : band(s));
  const r = rerun(s.replay); console.log('   replayed: home', r.home, 'time', r.time.toFixed(0));
}
