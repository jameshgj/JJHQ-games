p='/home/claude/work/critter/tests/rules_fair.mjs'
s=open(p).read()
mark='// ------------------------------------------------------------------ the starting state\n'
assert s.count(mark)==1
new="""// ------------------------------------------------------------------ R1, R3: a job that took no ground, because another had it first, comes back
for (const dir of [1, -1]) {
  const way = ' heading ' + dir;
  const at = (x) => (dir > 0 ? x : 320 - x);                                    // x along the room, mirrored for the other way
  const span = (s, x0, x1, y0, y1, v) => box(s, Math.min(at(x0), at(x1)), y0, Math.max(at(x0), at(x1)), y1, v);
  const BACK = (job) => 'It never reached the ' + (job === 'tunnel' ? 'wall' : 'spot') + ', so the ' + job + ' is given back.';
  const done = (s, b, job) => until(s, () => b.state !== job, 20);
  const free = (b) => b.alive && (b.state === 'walk' || b.state === 'fall');
  // the second a few units behind in the first one's fresh bore
  for (const behind of [4, 10]) {
    const s = empty();
    span(s, 140, 200, 40, 100, 1);
    const a = put(s, at(134), dir);
    give(s, a, 'tunnel');
    run(s, 1.5);
    const b = put(s, a.x - dir * behind, dir), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
    done(s, b, 'tunnel');
    const said = s.say;
    run(s, 4);
    check(ok && s.counts.tunnel === n && said === BACK('tunnel') && free(b) && a.state !== 'tunnel',
      'R3' + way + ': a tunneller ' + behind + ' behind in a fresh bore takes nothing and gets the tunnel back (' + s.counts.tunnel + '/' + n + ', ' + said + ')');
  }
  // two dug or slanted from the one spot: the first has all of it
  for (const job of ['dig', 'slant']) {
    const s = empty(), a = put(s, at(100), dir), b = put(s, at(100), dir), n = s.counts[job];
    const ok = give(s, a, job) && give(s, b, job);
    done(s, b, job);
    const said = s.say;
    run(s, 2);
    check(ok && s.counts[job] === n - 1 && said === BACK(job) && free(b),
      'R1' + way + ': of two on one ' + job + ' only the first spends it (' + s.counts[job] + '/' + n + ', ' + said + ')');
  }
  {   // the wall opened before a tunneller who set out within reach gets there (fuzz game 4100817)
    const s = empty();
    span(s, 170, 230, 40, 100, 1);
    const a = put(s, at(148), dir), n = s.counts.tunnel, ok = give(s, a, 'tunnel');
    const c = put(s, at(165), dir);
    give(s, c, 'tunnel');
    done(s, a, 'tunnel');
    check(ok && a.state !== 'tunnel' && s.counts.tunnel === n - 1 && s.say === BACK('tunnel'),
      'R3' + way + ': the wall opened by another before this one got there: given back (' + s.counts.tunnel + '/' + (n - 1) + ', ' + s.say + ')');
  }
  // stopped by ice, stone or the level's edge after a neighbour took the snow before it: back, and the line keeps the reason
  for (const [what, job, why] of [['ice', 'tunnel', 'hard'], ['ice', 'dig', 'hard'], ['ice', 'slant', 'hard'], ['the edge', 'tunnel', 'edge']]) {
    const s = empty();
    if (why === 'edge') span(s, 300, 320, 40, 100, 1);
    else if (job === 'tunnel') { span(s, 140, 146, 40, 100, 1); span(s, 146, 200, 40, 100, 3); }
    else box(s, 4, 106, 316, 180, 3);
    const x = why === 'edge' ? 295 : job === 'tunnel' ? 135 : 100;
    const a = put(s, at(x), dir), b = put(s, at(job === 'tunnel' ? x - 4 : x), dir), n = s.counts[job], got = listen(s);
    const ok = give(s, a, job) && give(s, b, job);
    done(s, b, job);
    const said = s.say, mine = got.some(([type, d]) => type === 'digStopped' && d.lem === b && d.why === why);
    check(ok && s.counts[job] === n - 1 && said === REFUSAL[why] && mine && free(b),
      'R1' + way + ': ' + job + ' stopped by ' + what + ' with nothing taken: back, and the reason stays (' + s.counts[job] + '/' + n + ', ' + said + ')');
  }
  {   // one cell is enough: behind in the bore, one lump of snow is left that only the second reaches
    const s = empty();
    span(s, 140, 200, 40, 100, 1);
    const a = put(s, at(134), dir);
    give(s, a, 'tunnel');
    run(s, 1.5);
    const b = put(s, a.x - dir * 10, dir), n = s.counts.tunnel;
    give(s, b, 'tunnel');
    const i = Math.floor(b.x + dir * 5);
    box(s, i, 90, i + 1, 91, 1);
    done(s, b, 'tunnel');
    check(!isSolid(s, i, 90) && s.counts.tunnel === n - 1 && free(b) && !/given back/.test(s.say),
      'R3' + way + ': a tunneller that took one cell has spent its tunnel (' + s.counts.tunnel + '/' + (n - 1) + ')');
  }
  for (const job of ['dig', 'slant']) {   // a column to the side is ground the first one never has
    const s = empty(), a = put(s, at(100), dir), b = put(s, at(100) + dir * 0.6, dir), n = s.counts[job];
    give(s, a, job); give(s, b, job);
    done(s, b, job);
    run(s, 2);
    check(s.counts[job] === n - 2 && free(b) && !/given back/.test(s.say),
      'R1' + way + ': a ' + job + ' that took one column the other left stays spent (' + s.counts[job] + '/' + (n - 2) + ')');
  }
  // the wall gone before the first step: with nothing to take it comes back; a lump that only the last clearing reaches spends it
  for (const lump of [false, true]) {
    const s = empty();
    span(s, 140, 146, 40, 100, 1);
    const b = put(s, at(134), dir), n = s.counts.tunnel;
    give(s, b, 'tunnel');
    span(s, 140, 146, 40, 100, 0);
    until(s, () => b.t > 0.9, 5);
    const i = Math.floor(b.x + dir * 14);
    if (lump) box(s, i, 96, i + 1, 97, 1);
    done(s, b, 'tunnel');
    check(s.counts.tunnel === (lump ? n - 1 : n) && (!lump || !isSolid(s, i, 96)) && free(b),
      'R3' + way + ', ' + (lump ? 'a lump cleared as it breaks out: spent' : 'nothing at all to take: given back') + ' (' + s.counts.tunnel + '/' + n + ')');
  }
}

"""
s=s.replace(mark,new+mark)
open(p,'w').write(s)
