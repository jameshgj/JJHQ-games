import {play, count, where} from './lib.mjs';
const top = (b) => b.y === 330 && b.state === 'walk', W = (b) => b.state === 'walk';
const show = (name, r, n = 40) => { console.log('\n## ' + name); let prev = ''; for (const l of r.log.filter((l) => !/says "(Guard|Glide|Tunnel|Build):/.test(l)).slice(0, n)) if (l !== prev) { console.log('  ' + l); prev = l; } console.log('  => ' + count(r.s)); console.log('     ' + where(r.s)); };
const gR = {job: 'guard', when: (b) => b.id === 1 && top(b) && b.dir > 0 && b.x > 400};
const glR = {job: 'glide', when: (b) => b.id === 0 && top(b) && b.x > 390};
show('A. one scout does it all, down the RIGHT: glide #0, guard #1; tunnel the plug; build in the pit facing right', play([glR, gR,
  {job: 'tunnel', when: (b) => b.glide && W(b) && b.y > 600 && b.dir < 0 && b.x < 300},
  {job: 'build', when: (b) => b.glide && W(b) && b.y > 612 && b.dir < 0 && b.x < 200}], {until: 90}), 16);
show('A2. same, build in the pit facing right from its left wall', play([glR, gR,
  {job: 'tunnel', when: (b) => b.glide && W(b) && b.y > 600 && b.dir < 0 && b.x < 300},
  {job: 'build', when: (b) => b.glide && W(b) && b.y > 612 && b.dir > 0}], {until: 60}), 12);
show('A3. same, he builds in the hall / on the ledge instead', play([glR, gR,
  {job: 'build', when: (b) => b.glide && W(b) && b.y === 535 && b.dir < 0 && b.x < 450}], {until: 60}), 12);
const B1 = [{job: 'guard', when: (b) => b.id === 0 && top(b) && b.x > 400}, {job: 'glide', when: (b) => top(b) && b.dir < 0 && b.x < 180},
  {job: 'guard', when: (b) => top(b) && !b.glide && b.dir < 0 && b.x < 185}, {job: 'build', when: (b) => b.glide && W(b) && b.y > 440 && b.y < 507 && b.dir > 0 && b.x > 80}];
show('B. one scout does it all, down the LEFT: guard #0 right, glide the first back, guard the next, build on the slope, tunnel from the pit', play([...B1,
  {job: 'tunnel', when: (b) => b.glide && W(b) && b.y > 612 && b.dir > 0}], {until: 120}));
show('B2. same, then the left Guard is sent walking: everybody into the pit', play([...B1,
  {job: 'tunnel', when: (b) => b.glide && W(b) && b.y > 612 && b.dir > 0}, {release: true, at: 75, when: (b) => b.x < 200}, {release: true, at: 110}], {until: 190}));
show('B3. same, the tunnel tried on the step above the pit and on the stair', play([...B1,
  {job: 'tunnel', when: (b) => b.glide && W(b) && b.y < 500 && b.y > 400 && b.dir > 0 && b.x > 150}, {job: 'tunnel', when: (b) => b.glide && W(b) && b.y === 553 && b.dir > 0}], {until: 60}));
