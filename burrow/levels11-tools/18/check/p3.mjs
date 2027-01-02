import {play, count, where} from './lib.mjs';
const top = (b) => b.y === 330 && b.state === 'walk', W = (b) => b.state === 'walk';
const show = (name, r, n = 40) => { console.log('\n## ' + name); let prev = ''; for (const l of r.log.filter((l) => !/says "(Guard|Glide|Tunnel|Build):|says "Poof/.test(l)).slice(0, n)) if (l !== prev) { console.log('  ' + l); prev = l; } console.log('  => ' + count(r.s)); console.log('     ' + where(r.s)); };
const B1 = [{job: 'guard', when: (b) => b.id === 0 && top(b) && b.x > 400}, {job: 'glide', when: (b) => b.id === 1 && top(b) && b.dir < 0 && b.x < 230},
  {job: 'guard', when: (b) => b.id !== 1 && top(b) && b.dir < 0 && b.x < 185}, {job: 'build', when: (b) => b.glide && W(b) && b.y > 440 && b.y < 507 && b.dir > 0 && b.x > 80}];
show('B. one scout does it all, down the LEFT: tunnel from the pit', play([...B1,
  {job: 'tunnel', when: (b) => b.id === 1 && W(b) && b.y > 612 && b.dir > 0}], {until: 90}));
show('B3. ... the tunnel tried on the slope/stair and on the step', play([...B1,
  {job: 'tunnel', when: (b) => b.id === 1 && W(b) && b.y < 445 && b.y > 400 && b.dir > 0 && b.x > 140}, {job: 'tunnel', when: (b) => b.id === 1 && W(b) && b.y === 553 && b.dir > 0}], {until: 60}));
show('B4. ... builds in the PIT instead (bare pit, to reach the plug), then tunnels', play([...B1.slice(0, 3),
  {job: 'build', when: (b) => b.id === 1 && W(b) && b.y > 612 && b.dir > 0 && b.x < 184}, {job: 'tunnel', when: (b) => b.id === 1 && W(b) && b.y > 605 && b.y < 615 && b.dir > 0}], {until: 70}));
show('C. both Guards before the second scout (right scout gone down first, tunnel open): then Glide on one held, left Guard sent', play([
  {job: 'glide', when: (b) => b.id === 0 && top(b) && b.x > 390}, {job: 'guard', when: (b) => b.id === 1 && top(b) && b.x > 400},
  {job: 'guard', when: (b) => top(b) && b.dir < 0 && b.x < 185}, {job: 'tunnel', when: (b) => b.id === 0 && W(b) && b.y > 600 && b.dir < 0},
  {job: 'glide', at: 45, when: (b) => top(b) && b.dir < 0 && b.x < 230}, {release: true, at: 46, when: (b) => b.x < 200},
  {job: 'build', when: (b) => b.id !== 0 && b.glide && W(b) && b.y > 440 && b.y < 507 && b.dir > 0 && b.x > 120}], {until: 200}));
show('D. everybody down the left at once (Guard #0 at the right edge, nothing else)', play([{job: 'guard', when: (b) => b.id === 0 && top(b) && b.x > 400}], {until: 60}));
show('D2. everybody down the left at once after the stair stands, tunnel never opened; then the right Guard, with a Glide, goes...', play([...B1,
  {release: true, at: 40, when: (b) => b.x < 200}], {until: 130}));
