"""Build the job files for the Peregrine level-one mock-ups (rendered by toolkit/flight).
usage: python3 scene.py <assets_dir> <out_dir> [variant ...]
The frozen moment: the Peregrine banking left over Mare Smythii, guns firing,
a wave of Tinker drones coming in from the horizon, one just hit.
"""
import sys, json, math, os, random

assets = os.path.abspath(sys.argv[1]); outdir = os.path.abspath(sys.argv[2])
variants = sys.argv[3:] or ['A']
here = os.path.dirname(os.path.abspath(__file__))
meta = [json.load(open(f'{assets}/tileA_meta.json')), json.load(open(f'{assets}/tileB_meta.json'))]
CAM = dict(h=53.0, y=-57.0, pitch=-19.2, fov=55.0)
FAR = [float(v) for v in os.environ.get('FAR', '0.80,0.33').split(',')]


def drone_frame(y, x=0.0, bank=None, alt=12.0):
    """Pick the baked approach angle closest to how the camera sees a drone at (x, y)."""
    elev = math.degrees(math.atan2(CAM['h'] - alt, y - CAM['y']))
    if bank == 'L' and elev < 19:
        return 'drone_e14_r-22.png'
    if bank == 'R' and elev >= 19:
        return 'drone_e24_r20.png'
    best = min((6, 14, 24, 34), key=lambda e: abs(e - elev))
    return f'drone_e{best}.png'


def burst(pos, size=1.0, seed=1):
    """A hit in vacuum: no fireball, no smoke. A flash, a thin fast gas shell, and
    fragments leaving in straight lines."""
    r = random.Random(seed)
    glows = [dict(pos=pos, size=4.6 * size, col=[1.0, 0.80, 0.50], gain=3.0, kind=2, bias=2),
             dict(pos=pos, size=13 * size, col=[1.0, 0.45, 0.16], gain=0.22, kind=1, bias=1),
             dict(pos=pos, size=13 * size, col=[0.9, 0.75, 0.6], gain=0.28, kind=3)]
    ribbons = []
    for i in range(70):
        th, ph = r.random() * 2 * math.pi, math.acos(r.uniform(-1, 1))
        d = [math.sin(ph) * math.cos(th), math.cos(ph) * 0.6, math.sin(ph) * math.sin(th)]
        v0, v1 = r.uniform(1.0, 5.5) * size, 0
        v1 = v0 + r.uniform(1.0, 3.6) * size
        a = [pos[k] + d[k] * v0 for k in range(3)]; b = [pos[k] + d[k] * v1 for k in range(3)]
        hot = r.random()
        ribbons.append(dict(a=a, b=b, w=0.07 * size * r.uniform(0.6, 1.5), col=[1.0, 0.55 + 0.35 * hot, 0.2 + 0.5 * hot], gain=r.uniform(1.0, 3.2), kind=0))
    for i in range(22):                                    # tumbling foil scraps catching the sun
        th, ph = r.random() * 2 * math.pi, math.acos(r.uniform(-1, 1))
        d = [math.sin(ph) * math.cos(th), math.cos(ph) * 0.6, math.sin(ph) * math.sin(th)]
        k_ = r.uniform(2.0, 7.5) * size
        glows.append(dict(pos=[pos[j] + d[j] * k_ for j in range(3)], size=r.uniform(0.25, 0.6) * size, col=[1.0, 0.72, 0.30], gain=r.uniform(1.2, 3.5), kind=1))
    return glows, ribbons


def build(variant):
    A = 12.0
    hero = [-5.0, 3.0, A]
    job = dict(w=780, h=1688, ss=2, exposure=2.45, grade=[1.0, 0, 0], seed=7, jpeg=0.93,
               assets='file://' + assets + '/', tiles=['tileA', 'tileB'], meta=meta,
               cam=dict(CAM), sun=dict(az=-145, el=30), scroll=[40, 1234],
               earth=dict(az=3.2, el=4.0, r=1.25, gain=1.0),
               ground=dict(farOff=FAR),
               shadowTex='hero_shadow.png', sprites=[], glows=[], ribbons=[], shadows=[], scars=[])
    job['sprites'].append(dict(img='hero_r-12.png', pos=hero, size=15.38, hdr=3))
    job['shadows'].append(dict(pos=hero[:2], alt=A, half=8, hero=True))
    # engine exhaust: nearly invisible in vacuum, a faint blue plume from each bell
    for ex in (-0.6, 0.6):
        job['ribbons'].append(dict(a=[hero[0] + ex * 0.98, hero[1] - 7.6, A + 0.05], b=[hero[0] + ex * 0.98 - 0.1, hero[1] - 13.5, A - 0.6], w=0.62, col=[0.45, 0.62, 1.0], gain=0.20, kind=1))
    # tracer rounds from both wrist guns
    for i, yy in enumerate((9, 27, 49, 78, 112, 150)):
        for gx in (-3.25, 3.25):
            x0 = hero[0] + gx * (1 - 0.006 * yy) + 0.02 * yy
            z0 = A + 0.2 + 0.004 * yy
            job['ribbons'].append(dict(a=[x0, hero[1] + yy, z0], b=[x0 + 0.02, hero[1] + yy + 7.5, z0 + 0.02], w=0.12, col=[1.0, 0.80, 0.52], gain=4.2, kind=0))
    # muzzle flash: brief, so only one gun is caught mid-flash in a still
    job['glows'].append(dict(pos=[hero[0] + 3.25, hero[1] + 4.9, A + 0.15], size=0.9, col=[1.0, 0.82, 0.55], gain=1.6, kind=2, bias=6))
    # the wave: (x, y, altitude, bank)
    wave = [(10.0, 50, 12.5, 'R'), (-13.0, 118, 13.0, None), (4.0, 150, 12.0, 'L'), (19.0, 196, 13.5, None), (-22.0, 250, 12.5, None),
            (6.0, 330, 13.0, None), (-9.0, 430, 12.0, None), (15.0, 560, 13.0, None), (-3.0, 760, 12.5, None)]
    for (x, y, z, bank) in wave:
        job['sprites'].append(dict(img=drone_frame(y, x, bank, z), pos=[x, y, z], size=9.0, hdr=3))
        job['shadows'].append(dict(pos=[x, y], alt=z - 1.6, half=2.7, aspect=1.0))
        # the red ranging ring reads as a point of light long before the drone does
        job['glows'].append(dict(pos=[x, y - 1.6, z + 0.1], size=0.8 + y * 0.003, col=[1.0, 0.10, 0.05], gain=1.4, kind=1, bias=3))
    # drone fire: green tracer (barium salts burn green; real tracer colour)
    for (x, y) in ((8.6, 24), (9.4, 37), (-10.5, 84), (2.0, 101)):
        job['ribbons'].append(dict(a=[x, y + 5.5, A + 0.4], b=[x - 0.05, y, A + 0.3], w=0.13, col=[0.35, 1.0, 0.45], gain=4.0, kind=0))
    # one drone just hit
    hit = [-15.5, 92.0, 13.0]
    g, r = burst(hit, 1.0, 4)
    job['glows'] += g; job['ribbons'] += r
    # wreckage reaching the ground: a dust fan (no air, so it flies in arcs and falls straight back) and a fresh scar
    job['scars'] += [dict(pos=[-9.0, 104.0], r=2.2, k=1.0), dict(pos=[13.0, 70.0], r=1.3, k=0.9), dict(pos=[-2.0, 141.0], r=1.8, k=0.8)]
    job['glows'].append(dict(pos=[-9.0, 104.0, 2.6], size=9.0, aspect=0.7, col=[0.30, 0.28, 0.25], gain=0.75, kind=4))
    job['hud'] = dict(font='Inter', score=12400, place='Mare Smythii', sub='The Moon  ·  lunar morning', progress=0.38, hull=5, hullMax=6,
                      data=[['ALT', '12 m'], ['SPD', '310 m/s']],
                      notes=[dict(dir=[3.2, 4.0], r=23, dx=-30, dy=-9, title='Earth', text='384,400 km away')])
    job['hudScript'] = 'file://' + here + '/hud.js'
    if variant == 'B':                                      # lower chase camera: more horizon, more speed
        job['cam'] = dict(h=A + 25.2, y=-56.6, pitch=-12.5, fov=50.0)
        job['sprites'][0]['img'] = 'heroB_r-12.png'
        for s in job['sprites'][1:]:
            elev = math.degrees(math.atan2(job['cam']['h'] - s['pos'][2], s['pos'][1] - job['cam']['y']))
            s['img'] = 'drone_e14.png' if elev > 10 else 'drone_e6.png'
        job['hud']['notes'][0].update(dx=-30, dy=2)
    if variant == 'clean':
        job.pop('hud'); job.pop('hudScript')
    job['out'] = f'{outdir}/mock_{variant}.jpg'
    return job


json.dump([build(v) for v in variants], open(f'{outdir}/mock_jobs.json', 'w'))
print('jobs', variants)
