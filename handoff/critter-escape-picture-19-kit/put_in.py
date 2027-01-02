"""Puts this chat's three small options into tools/render_level.py, and Level 10's --pit first if the tool has none yet. All are off by default: without them the
tool draws as before. Works on studio's tool as it is, and on one that has the patch of Level 14's or of Level 20's picture chat (both bring a --pit) or Level 12's.
usage: python3 put_in.py <render_level.py> [<out>]      (without <out> it changes the file itself; it stops, changing nothing, if a place is not found exactly once)
--cleft W      with --deep: a drop that somebody also comes down alive (one depth for all of it, a slow fade into the cave that opens off it, its floor stays lit)
--lined-snow   with --lining: behind a hollow cut in ice lies snow above the soil's own top, and not whatever is nearest
--no-sun BOX   with --shade: no sun through this box of the cut (a stray square of light that reads as a stone)"""
import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
def put(old, new):
    global s
    assert s.count(old) == 1, (s.count(old), old[:90])
    s = s.replace(old, new)
PIT = r'''
# 1 the usage line and the option
put('[--murk M] [--fine] [--door-wall Z]\n', '[--murk M] [--fine] [--door-wall Z] [--pit]\n')
opt = 'ap.add_argument("--murk", type=float, default=0.0,'
put(opt, 'ap.add_argument("--pit", action="store_true", help="with --shade: a pit open to the sky gets the same rule for the sun that comes in over its edge, above the snow\'s surface, which otherwise lights the top of its back wall so that it reads as a bank of snow hanging in the pit; its back wall is not darkened as a big cavern\'s is, and no dry stalks stand in the air over it")\n' + opt)
# 2 no cavern gloom
hol = 'HOLLOW = (smooth(3.0, 48.0, S2) * smooth(36.0, 54.0, gaussian_filter(maximum_filter(S2, size=201), 10.0))).astype(np.float32)\n'
put(hol, hol + """if A.pit:                                                                            # --pit: a pit open to the sky is no cavern, so its back wall is not darkened like one
    _cave = air2 & ~water & ~sky; _open = np.zeros((GH, GW), np.float32)
    for i in np.where(open_top)[0]:                                                  # from the snow's surface down to the first floor under the open sky
        j0 = int(np.argmax(_cave[:, i])); _open[j0:j0 + int(np.argmin(np.append(_cave[j0:, i], False))), i] = 1.0
    HOLLOW = (HOLLOW * (1 - gaussian_filter(_open, 8.0))).astype(np.float32)
""")
# 3 no stalks in the air over the pit
put("""    gp.append(strand((x, y0_ + 1.0, z), (math.cos(az) * lean + 0.15, -1.0, math.sin(az) * lean), rng.uniform(8, 30), (0.05, 0.07, 0))); gr.append(taper_r(rng.uniform(0.3, 0.55), 0.25))
""", """    st_ = strand((x, y0_ + 1.0, z), (math.cos(az) * lean + 0.15, -1.0, math.sin(az) * lean), rng.uniform(8, 30), (0.05, 0.07, 0)); rt_ = taper_r(rng.uniform(0.3, 0.55), 0.25)
    if A.pit and z < 46.0 and 0 <= x < LW and air2[int((y0_ + 6.0) * 2), int(x * 2)]: continue                # --pit: in front of a pit's back wall there is no snow for it to stand in
    gp.append(st_); gr.append(rt_)
""")
# 4 the sheet of --shade goes on up over the pit
fl = '    flying = cave.copy(); landed = np.zeros_like(cave); gj = gi = None               # for the light through each point of the mouth: still in the open; come down on a floor\n'
put(fl, '    on_top_ = np.zeros_like(cave)                                                    # with --pit: light that comes down on the snow\'s own surface, at a pit\'s corner\n' + fl)
ld = '      # open air within 3 units above where it struck: a floor or a bump on one, not a wall\n        flying &= ~hit\n'
put(ld, '      # open air within 3 units above where it struck: a floor or a bump on one, not a wall\n        if A.pit: on_top_ |= hit & (gj * 0.5 < SY[gi] + 4.0)\n        flying &= ~hit\n')
co = '    core = binary_closing(cave & ~landed, structure=np.ones((3, 3), bool), iterations=2) & cave      # no pinholes\n'
put(co, '    landed |= on_top_\n' + co)
sh = '    shade_ = binary_dilation(core, iterations=6) & ~(cave & ~core) & ~sky & ~earth_            # 3 units into the ground all round, so that no sun slips past its edge\n'
put(sh, sh + """    left_ = 0                                                                        # how many cells the sheet reaches out to the left of the level
    if A.pit:
        # --pit: above the snow's surface there is no sheet, so the sun comes in over the edge of a pit open to the sky and lights the top
        # of its back wall (57 units of it). Here the light through each point above the surface is followed back as above, as far as the
        # furthest back wall (45 units): if it gets into a pit (4 units below the surface) and does not come down on its floor within D
        # units, the sheet stops it too. Light that stays above the snow, or comes down on it, passes, so the snowfield keeps its sun.
        left_ = 64                                                                   # on its way to the back wall the light goes up to 29 units to the right
        sky_, cave_ = [np.pad(m_, ((0, 0), (left_, 0)), mode='edge') for m_ in (sky, cave)]
        rj, ri = np.mgrid[0:GH, 0:GW + left_]
        pit_ = cave_ & (np.arange(GH, dtype=np.float32)[:, None] * 0.5 + 0.25 > np.pad(SY, (left_, 0), mode='edge')[None, :] + 4.0)
        flying = sky_.copy(); inside_ = np.zeros_like(sky_); down_ = np.zeros_like(sky_)
        for back_ in np.arange(0.5, 45.0 - SHADE_Z + 0.01, 0.5):
            gj = np.clip(np.rint(rj + 2 * sun_y * back_).astype(np.int64), 0, GH - 1); gi = np.clip(np.rint(ri + 2 * sun_x * back_).astype(np.int64), 0, GW + left_ - 1)
            inside_ |= flying & pit_[gj, gi]
            hit = flying & ~cave_[gj, gi] & ~sky_[gj, gi]
            if back_ <= A.shade - SHADE_Z: down_ |= hit & inside_ & (cave_[np.maximum(gj - 2, 0), gi] | cave_[np.maximum(gj - 4, 0), gi] | cave_[np.maximum(gj - 6, 0), gi])
            flying &= ~hit
        del rj, ri, gj, gi
        down_ = binary_opening(down_, structure=np.ones((1, 18), bool))                # a run under 9 units is a bump in a wall, as above
        over_ = binary_dilation(binary_closing(inside_ & ~down_, structure=np.ones((3, 3), bool), iterations=2), iterations=2) & sky_
        shade_ = np.pad(shade_, ((0, 0), (left_, 0))) | over_
        print("sun shade: %.0f square units more above the surface, over pits open to the sky" % (over_.sum() * 0.25))
""")
put('            k0 = len(Vp); Vp += [(i0 * 0.5, row_ * 0.5, SHADE_Z)', '            k0 = len(Vp); i0 -= left_; i1 -= left_; Vp += [(i0 * 0.5, row_ * 0.5, SHADE_Z)')
'''
exec(PIT) if '"--pit"' not in s else None
NO_SUN = '"--no-sun"' not in s                                                         # Level 18's chat made the same option, with the same four numbers: then that one stays
m = re.search(r'\n( +\[--deep\] \[--water [^\n]*)\n', s); assert m, 'the usage line'
put(m.group(1) + '\n', m.group(1) + ' [--cleft W] [--lined-snow]' + (' [--no-sun X0,Y0,X1,Y1]' if NO_SUN else '') + '\n')
opt = 'ap.add_argument("--deep", action="store_true",'
put(opt, 'ap.add_argument("--cleft", type=float, default=0.0, help="with --deep, for a drop that a ledge and a cave open into and that somebody also comes down alive, with a glider, to work at its foot: it is as dark as it is deep below its own top, also under a roof that juts out over the lip; into a cave that opens off it the dark fades out over this many level units (120) instead of ending within 14 in an upright edge like the corner of a wall; and a floor at its foot keeps its snow and its sun, while a steep side stays dark; 0 leaves it")\n' + opt)
opt = 'ap.add_argument("--water", help='
put(opt, 'ap.add_argument("--lined-snow", action="store_true", help="with --lining: what stands behind a hollow cut in ice is snow above the soil\'s own top and soil below it; without it, it is whichever of the two lies nearest, and a hollow in ice just above the soil gets patches of earth, with dead grass before them, on its back wall")\n'
    + ('ap.add_argument("--no-sun", help="X0,Y0,X1,Y1[;...] with --shade: no sun comes in through this box of the cut, in level units: for light that falls through a hole into a low passage and lies on its floor as a lone bright square, which reads as a stone")\n' if NO_SUN else '') + opt)
# what lies behind a hollow cut in ice
gr = 'ground = nearest_fill(back, known)\n'
put(gr, gr + '''if A.lined_snow and A.lining > 0 and (back == BP.SOIL).any():                         # --lined-snow: by the height of the soil's own top, not by what is nearest
    _s = back == BP.SOIL; _c = np.where(_s.any(0))[0]; _line = np.interp(np.arange(GW), _c, np.argmax(_s, axis=0)[_c])
    _in = (back == BP.ICE) & (mat == BP.AIR); ground = np.where(_in, np.where(np.arange(GH)[:, None] >= _line[None, :], BP.SOIL, BP.SNOW), ground).astype(ground.dtype); del _s, _in
''')
# the dark of a cleft
END = '_end[k_]' if '_end[_shaft[j0, i]]' in s else 'A.deep_by or _whole[k_] - 41.0'          # the depth at which a drop is as dark as it gets: Level 20's words, or studio's
m = re.search(r'\n(    for i, j0, j1 in _runs: DEEP\[j0:j1, i\] = smooth\([^\n]*\n)', s); assert m, 'the line that darkens the columns'
ru = m.group(1)
put(ru, ru + '''    if A.cleft > 0:                                     # --cleft: one depth for the whole drop, a long and even way out of it, and its floor left as it is
        from skimage.graph import MCP_Geometric
        _room, _ = label(_cave); _joined = np.zeros_like(_q); _out = np.zeros((GH, GW), np.float32)
        for k_ in range(1, _n + 1):
            _mine = _shaft == k_; _top = float(np.median(np.argmax(_mine[:, _mine.any(0)], axis=0)))      # the row of its top: the median of its columns
            _here = _room == _room[_mine][0]; _edge = _mine & binary_dilation(_here & ~_mine, iterations=1)
            _way = MCP_Geometric(np.where(_here, 1.0, -1.0)).find_costs(np.argwhere(_edge))[0] * 0.5 if _edge.any() else np.full(_q.shape, np.inf)      # level units to the drop, through the open only
            _way = smooth(0.0, A.cleft, np.where(_mine, 0.0, np.where(_here, _way, np.inf)))
            _lit = 1.0 - 0.94 * smooth(30.0, @END@, (np.arange(GH)[:, None] - _top) * 0.5)      # how much light comes back at each depth of the drop; going out, it grows as the eye sees it, not as the colour is mixed
            _out = np.where(_here, np.maximum(_out, (1.0 - (_lit ** (1 / 2.4) * (1 - _way) + _way) ** 2.4) / 0.94), _out).astype(np.float32); _joined |= _here
            print("deep: a cleft; out into the caves beside it over %.0f units, its top at y %.1f" % (A.cleft, _top * 0.5))
        _high = np.zeros((GH + 1, GW), np.float32); _flat = np.zeros((GH + 1, GW), np.float32)
        for j in range(GH - 1, -1, -1): _high[j] = np.where(_cave[j], _high[j + 1] + 0.5, 0.0); _flat[j] = np.where(_cave[j], _flat[j + 1], FLR2[j])      # how high above the ground under it a point is, and whether one can stand there
        _out *= 1 - _flat[:GH] * (1 - smooth(4.0, 7.0, _high[:GH])); del _high, _flat
'''.replace('@END@', END))
bl = "        DEEP = np.clip(gaussian_filter(DEEP, 6.0), 0, 1).astype(np.float32)        # 3 units, so that no column streaks show\n"
put(bl, bl + '''    DEEP_SUN = DEEP                                     # where the sun is kept off the floor: in the drop itself
    if A.cleft > 0 and _q.any():
        _far = distance_transform_edt(~_joined) * 0.5
        DEEP = np.clip(gaussian_filter((nearest_fill(_out, _joined) * (1 - smooth(8.0, 14.0, _far))).astype(np.float32), 6.0), 0, 1).astype(np.float32)
''')
# the sun on the cleft's floor, and none through the boxes of --no-sun
fl = '    flying = cave.copy(); landed = np.zeros_like(cave); gj = gi = None               # for the light through each point of the mouth: still in the open; come down on a floor\n'
put(fl, '    stand_ = np.zeros_like(cave)                                                     # with --cleft: light that comes down where one can stand, not on a steep side\n' + fl)
ld = '        if A.pit: on_top_ |= hit & (gj * 0.5 < SY[gi] + 4.0)\n'
put(ld, '        if A.cleft > 0: stand_ |= hit & (FLR2[gj, gi] > 0.5)\n' + ld)
put('landed &= DEEP <= 0.15 ', 'landed &= (DEEP_SUN <= 0.15) | stand_ ')
if NO_SUN:
    co = '    landed |= on_top_\n'
    put(co, co + '''    for b_ in (A.no_sun or "").split(";"):
        if b_: x0_, y0_, x1_, y1_ = [int(round(float(v) * 2)) for v in b_.split(",")]; landed[y0_:y1_, x0_:x1_] = False
''')
out = sys.argv[2] if len(sys.argv) > 2 else sys.argv[1]
compile(s, out, 'exec')
open(out, 'w', encoding='utf-8').write(s); print('written', out)
