p='/home/claude/work/critter/tests/rules_fair.mjs'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
rep("finish, carve, isSolid, isStair, isGround, REFUSAL}", "finish, carve, isSolid, isStair, isGround, createRandom, REFUSAL}")
i=s.index("// ------------------------------------------------------------------ rules 8, H:")
j=s.index("// ------------------------------------------------------------------ rules 8, I:")
s=s[:i]+"""// ------------------------------------------------------------------ rules 8, H: thin plain ground is no floor to a tunnel
// A tunnel is taken only where it gets going. On plain ground up to 10 thick over open space it would take its first
// bite and stop, so it is refused and kept. (Until then it was taken and spent: on 147 ground cells heading right, 168
// heading left, given 60 before the wall, and on 105 given 3 before it.) Such ground is still not a floor to a tunnel.
for (const dir of [1, -1]) for (const thick of [1, 5, 9, 10]) for (const back of [60, 3]) {
  const s = empty(), face = dir > 0 ? 200 : 120, what = 'R8 a floor ' + thick + ' thick, heading ' + dir + ', given ' + back + ' before the wall';
  box(s, 4, 100 + thick, 316, 220, 0);
  box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
  keeps8({s}, put(s, face - dir * back, dir), 'noWall', what);
}
// one row more under it and it has always been floor enough
for (const dir of [1, -1]) {
  const s = empty(), face = dir > 0 ? 200 : 120;
  box(s, 4, 111, 316, 220, 0);
  box(s, dir > 0 ? face : face - 40, 40, dir > 0 ? face + 40 : face, 100, 1);
  bores({s, dir, face, top: 100}, put(s, face - dir * 60, dir), 'R8 a floor 11 thick, heading ' + dir);
}
// a thin floor, a wall only 4 thick and open air behind it: nothing more stands ahead when the floor fails, so it is taken
for (const dir of [1, -1]) for (const back of [60, 3]) {
  const s = empty(), face = dir > 0 ? 200 : 120, what = 'R8 a floor 5 thick and a wall 4 thick, heading ' + dir + ', given ' + back + ' before it';
  box(s, 4, 105, 316, 220, 0);
  box(s, dir > 0 ? face : face - 4, 40, dir > 0 ? face + 4 : face, 100, 1);
  const b = put(s, face - dir * back, dir), n = s.counts.tunnel, was = groundAt(s);
  const ok = give(s, b, 'tunnel');
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  const g = gone(s, was);
  check(ok && s.counts.tunnel === n - 1 && g.n >= 4 * 21 && !isSolid(s, face + dir * 0.5, 90) && !isSolid(s, face + dir * 3.5, 90),
    what + ': taken, spent, and the wall is bored away (' + g.n + ' ground cells, ' + s.say + ')');
}

"""+s[j:]

rep("""console.log(passed + ' checks passed, ' + failed + ' failed');""", """// ------------------------------------------------------------------ rules 8, O: walls that lean out over open space
// A wall is set `gap` columns beyond a stair's high end and then cut back under. The floor a tunnel needs in the wall is
// the row ten below its feet (floored), so with 1, 5 or 10 rows of face left under the feet it would lose its floor at
// the wall's first column, whatever the depth of the cut (3 columns or more): refused and kept. With 11 rows left that
// row is whole: bored through. `cut` changes the wall (its columns: face on, heading dir).
function leaning(dir, gap, cut) {
  const t = toWall(dir, gap);
  cut(t, (n0, n1, y0, y1) => box(t.s, dir > 0 ? t.face + n0 : t.face - n1, y0, dir > 0 ? t.face + n1 : t.face - n0, y1, 0));
  return t;
}
const places8 = [['on the top piece', (t) => onStair(t, 5)], ['at the very end', (t) => onStair(t, 0.4)], ['before the stair', (t) => beforeStair(t)]];
for (const dir of [1, -1]) for (const gap of [0, 3, 8]) for (const [place, make] of places8) {
  const where = ', gap ' + gap + ', heading ' + dir + ', given ' + place;
  for (const n of [3, 6, 12]) {
    for (const rows of [1, 5, 10]) {
      const t = leaning(dir, gap, (u, clear) => clear(0, n, u.top + rows, 100));
      keeps8(t, make(t), 'noWall', 'R8 a wall cut back ' + n + ', ' + rows + ' rows below the feet' + where);
    }
    const t = leaning(dir, gap, (u, clear) => clear(0, n, u.top + 11, 100)), what = 'R8 a wall cut back ' + n + ', 11 rows below the feet' + where;
    bores(t, make(t), what);
    followers(t, what);
  }
  // a face that leans out by so many columns in 12 rows, from the feet down. 1 in 12 leaves the tenth row whole
  for (const lean of [1, 3, 6, 12]) {
    const t = leaning(dir, gap, (u, clear) => {
      for (let j = u.top; j < 100; j++) { const n = Math.min(30, Math.floor((j - u.top + 1) * lean / 12)); if (n) clear(0, n, j, j + 1); }
    });
    const what = 'R8 a face leaning out ' + lean + ' in 12' + where;
    if (lean === 1) bores(t, make(t), what);
    else keeps8(t, make(t), 'noWall', what);
  }
  // a block hanging over open space, its underside so many rows above the feet (less than 0: below them). It has nothing
  // under it anywhere. At 8 above, the row the tunnel looks along for open air is already clear, but the block stands.
  for (const up of [0, 3, 8, -2]) {
    const probe = toWall(dir, gap), t = toWall(dir, gap, 1, probe.top - up);
    keeps8(t, make(t), 'noWall', 'R8 a block hanging with its underside ' + up + ' above the feet' + where);
  }
}
// stairs a builder really built, up to a wall that leans out over them
for (const dir of [1, -1]) for (const lean of [0, 2, 3, 5]) for (const from of [60, 63, 66]) {
  const s = empty(), what = 'R8 a real stair from ' + from + ' to a wall leaning out ' + lean + ' in 12, heading ' + dir;
  for (let j = 0; j < 100; j++) both(box, s, 190 - Math.floor((100 - j) * lean / 12), j, 260, j + 1, dir, 1);
  const b = put(s, mirrored(from, dir), dir);
  give(s, b, 'build');
  until(s, () => b.state !== 'build', 30);
  if (lean) { keeps8({s}, b, 'noWall', what); continue; }
  const was = groundSum(s), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  check(ok && s.counts.tunnel === n - 1 && was - groundSum(s) >= 840, what + ': bored (' + (was - groundSum(s)) + ' cells)');
}

// ------------------------------------------------------------------ rules 8, P: stopped on its way to lay the last piece
// a guard, or a builder standing there, so far short of the stair's end: it gives the tunnel back, it does not begin there
for (const dir of [1, -1]) for (const who of ['guard', 'builder']) for (const short of [0.5, 2, 5, 10, 40]) {
  const t = toWall(dir, 6), {s} = t, b = beforeStair(t), n = s.counts.tunnel, was = stairCells(s), g = groundSum(s);
  const what = 'R8 a ' + who + ' ' + short + ' short of the stair end, heading ' + dir;
  const ok = give(s, b, 'tunnel'), taken = ok && b.aim?.sill === true;
  const other = onStair(t, short);
  if (who === 'guard') give(s, other, 'guard');
  else { other.state = 'build'; other.t = -1e9; other.q = 0; }       // a builder between two pieces, for as long as need be
  let events = 0;
  s.emit = (type) => { if (type === 'step' || type === 'dug' || type === 'tunnelling') events++; };
  until(s, () => !b.aim, 20);
  check(taken && !b.aim && b.state === 'walk' && s.counts.tunnel === n && s.say === GIVEN('tunnel'),
    what + ': given back (' + b.state + ', ' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
  run(s, 2);
  check(!events && stairCells(s) === was && groundSum(s) === g, what + ': no piece laid, nothing cut (' + events + ' events, ' + (g - groundSum(s)) + ' ground)');
}

// ------------------------------------------------------------------ rules 8, Q: the stair is lengthened while it is on its way
// by so many columns, level with the top piece: flush with the wall, or short of it by less
for (const dir of [1, -1]) for (const [gap, add] of [[6, 6], [6, 3], [9, 5]]) {
  const t = toWall(dir, gap), {s, end, top, face} = t, b = beforeStair(t), what = 'R8 gap ' + gap + ' and the stair lengthened by ' + add + ', heading ' + dir;
  const n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  run(s, 0.3);
  twigs(s, dir > 0 ? end + 1 : end - add, top, dir > 0 ? end + add + 1 : end, top + 5);
  const was = stairCells(s), g = groundAt(s);
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  const cut = gone(s, g);
  check(ok && s.counts.tunnel === n - 1 && cut.n >= 840 && cut.j0 === top - 21 && cut.j1 === top - 1 && (b.x - face) * dir > 0,
    what + ': walks on and tunnels there, spent once (' + cut.n + ' cells, ' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
  check(stairCells(s) - was === (gap - add) * 5, what + ': lays only what is still missing (' + (stairCells(s) - was) + ' cells)');
}
// and by a second builder, whose piece climbs: flush (gap 9), or one column short at the new height (gap 10)
for (const dir of [1, -1]) for (const gap of [9, 10]) {
  const t = toWall(dir, gap), {s, top, face} = t, b = beforeStair(t), what = 'R8 gap ' + gap + ' and a builder adds to the stair, heading ' + dir;
  const n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  const w = onStair(t, 8);
  give(s, w, 'build');
  until(s, () => w.state !== 'build', 20);
  const q = w.q, height = w.y;
  w.alive = false;
  const g = groundAt(s);
  until(s, () => !b.aim && b.state !== 'tunnel', 30);
  const cut = gone(s, g);
  check(q === 1 && height < top, what + ': the builder lays one piece (' + q + ', feet at ' + height + ')');
  check(ok && s.counts.tunnel === n - 1 && cut.n >= 840 && cut.j1 === height - 1 && (b.x - face) * dir > 0,
    what + ': walks on up it and tunnels there, spent once (' + cut.n + ' cells, rows to ' + cut.j1 + ', ' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
}

// ------------------------------------------------------------------ rules 8, R: stair pieces are not ground taken
// the wall goes, and the tunnel ends in the open beside stair pieces: only they lie in what it tidies away
for (const dir of [1, -1]) for (const ahead of [16, 18, 20]) {
  const s = empty(), what = 'R8 nothing but pieces ' + ahead + ' ahead when the wall goes, heading ' + dir;
  both(box, s, 170, 20, 200, 100, dir, 1);
  const b = put(s, mirrored(150, dir), dir), n = s.counts.tunnel, ok = give(s, b, 'tunnel');
  run(s, 0.2);
  both(box, s, 170, 20, 200, 100, dir, 0);
  const at = Math.floor(b.x) + dir * ahead;
  twigs(s, Math.min(at, at + dir * 15), 85, Math.max(at, at + dir * 15), 89);
  run(s, 5);
  check(ok && b.state === 'walk' && s.counts.tunnel === n && s.say === GIVEN('tunnel'), what + ': given back (' + s.counts.tunnel + '/' + n + ', ' + s.say + ')');
}

// ------------------------------------------------------------------ rules 8, S: no sliver in random rooms
// A stair, a wall of some odd shape 0 to 12 beyond its end, and one walker given the tunnel, followed to the end.
{
  const random = createRandom(8), int = (a, z) => a + Math.floor(random() * (z - a + 1));
  const N = 400, sum = {taken: 0, bored: 0, given: 0, pieces: 0}, refused = {}, slivers = [], wasted = [], over = [];
  for (let k = 0; k < N; k++) {
    const dir = int(0, 1) ? 1 : -1, foot = int(20, 130), gap = int(0, 12), thick = int(0, 3) ? 40 : int(3, 8);
    const s = empty();
    // the stair first, for its end and height
    stamp(s, mirrored(foot, dir), dir);
    let end = 0, top = 1e9;                                          // as if heading right
    s.grid.stair.forEach((v, c) => { if (v) { const i = c % R8_W; end = Math.max(end, dir > 0 ? i : R8_W - 1 - i); top = Math.min(top, (c - i) / R8_W); } });
    const near = end + gap + 1, far = Math.min(316, near + thick);
    const wall = (x0, y0, x1, y1, v) => { if (x1 > x0 && y1 > y0) both(box, s, x0, y0, x1, y1, dir, v); };
    const shape = ['upright', 'leaning', 'hanging', 'foot'][int(0, 3)];
    let bottom = 100, a = 0, z = 0;
    if (shape === 'hanging') { a = int(-10, 6); bottom = top - a; }
    wall(near, 20, far, bottom, 1);
    if (shape === 'leaning') { a = int(1, 12); z = int(1, 12); wall(near, top + a, near + z, 100, 0); }
    if (shape === 'foot') { a = int(1, 12); z = int(1, Math.max(1, gap)); if (gap) wall(near - z, top + a, near, 100, 1); }
    const ice = int(0, 3) === 0 ? int(top - 26, top + 6) : null;
    if (ice !== null) wall(near, Math.max(20, ice), far, Math.min(bottom, ice + 3), 3);
    // open space under everything beyond the stair's foot, from some depth; the stair stays
    const open = int(0, 1) ? int(1, 30) : null;
    if (open !== null) for (let j = top + open; j < 220; j++) for (let i = foot; i < 316; i++) {
      const c = j * R8_W + (dir > 0 ? i : R8_W - 1 - i);
      if (!s.grid.stair[c]) s.grid.solid[c] = s.grid.hard[c] = 0;
    }
    // the walker: on the stair, or up to 30 before it on the floor
    let back = int(0, end - foot + 30), b;
    const t = {s, dir, end: dir > 0 ? end : R8_W - 1 - end, foot: mirrored(foot, dir)};
    if (back < end - foot) b = onStair(t, back + 0.4);
    else b = beforeStair(t, Math.max(1, back - (end - foot)));
    const n = s.counts.tunnel, g = groundSum(s), lines = [];
    let pieces = 0, stops = 0, at = null;
    s.emit = (type, data) => {
      if (type === 'step') pieces++;
      if (type === 'digStopped') stops++;
      if (type === 'say') lines.push(s.say);
      if (type === 'tunnelling') at = {x: data.lem.x, y: data.lem.y};
      if (s.counts.tunnel > n) over.push(k);
    };
    const ok = give(s, b, 'tunnel');
    if (!ok) { refused[s.refusal.code] = (refused[s.refusal.code] ?? 0) + 1; if (s.counts.tunnel !== n || pieces || groundSum(s) !== g) wasted.push(k); continue; }
    sum.taken++;
    until(s, () => !b.aim && b.state !== 'tunnel', 40);
    const spent = s.counts.tunnel === n - 1, cells = g - groundSum(s);
    const ahead = !!at && [1, 2, 3, 4, 5, 6, 7, 8, 9].some((d) => isGround(s, at.x + dir * d, at.y - 8) || isGround(s, at.x + dir * d, at.y - 11));
    const bored = spent && (cells >= 189 || (cells > 0 && !ahead));
    const room = k + ' (' + shape + ' ' + a + ',' + z + ', gap ' + gap + ', ' + cells + ' cells)';
    if (s.counts.tunnel > n || s.counts.tunnel < n - 1) over.push(k);
    if (bored) sum.bored++;
    if (!spent) sum.given++;
    if (spent && ahead && cells < 189 && !stops) slivers.push(room);
    if (pieces) sum.pieces++;
    if (pieces && !bored) wasted.push(room);
  }
  const told = sum.taken + ' of ' + N + ' taken (' + sum.bored + ' bored through, ' + sum.given + ' given back, a piece laid in ' + sum.pieces + '), refused ' +
    Object.entries(refused).map(([c, n]) => c + ' ' + n).join(', ');
  console.log('random rooms: ' + told);
  check(sum.bored >= 80 && sum.pieces >= 15, 'R8 random rooms reach both boring and piece laying: ' + told);
  check(!slivers.length, 'R8 random rooms: no tunnel spent on a sliver, ' + slivers.length + ' were: ' + slivers.slice(0, 4).join('; ') + '; ' + told);
  check(!wasted.length, 'R8 random rooms: no piece laid without boring, nothing changed by a refusal, ' + wasted.length + ' wrong: ' + wasted.slice(0, 4).join('; '));
  check(!over.length, 'R8 random rooms: the count never above what the level gives (' + over.length + ')');
}

console.log(passed + ' checks passed, ' + failed + ' failed');""")
open(p,'w').write(s)
