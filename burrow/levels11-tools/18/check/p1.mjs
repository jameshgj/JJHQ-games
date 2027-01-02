import {play, count, where, R} from './lib.mjs';
const top = (b) => b.y === 330 && b.state === 'walk';
const show = (name, r, n = 60) => { console.log('\n## ' + name); let prev = ''; for (const l of r.log.slice(0, n)) if (l !== prev) { console.log('  ' + l); prev = l; } console.log('  => ' + count(r.s)); console.log('     ' + where(r.s)); };
show('0. no taps at all', play([], {}), 14);
show('1. Guard first: #0 near the right edge, then first one back guards near the left edge', play([
  {job: 'guard', when: (b) => top(b) && b.dir > 0 && b.x > 405}, {job: 'guard', when: (b) => top(b) && b.dir < 0 && b.x < 175}], {until: 75}));
show('1b. ... then, held: Glide on two of them and send the left Guard walking', play([
  {job: 'guard', when: (b) => top(b) && b.dir > 0 && b.x > 405}, {job: 'guard', when: (b) => top(b) && b.dir < 0 && b.x < 175},
  {job: 'glide', at: 30, when: (b) => top(b)}, {job: 'glide', at: 30.1, when: (b) => top(b) && !b.glide},
  {release: true, at: 31, when: (b) => b.x < 200}], {until: 120}));
show('2. Build a bridge from the right edge, and from the left', play([
  {job: 'build', when: (b) => top(b) && b.dir > 0 && b.x > 415}, {job: 'build', when: (b) => top(b) && b.id === 1 && b.x > 300},
  {job: 'tunnel', when: (b) => top(b) && b.id === 2 && b.x > 300}], {until: 20}), 12);
