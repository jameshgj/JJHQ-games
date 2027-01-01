# Before a full render: would the page cut a critter badly as it goes in at the door? A crop render of the door (80 s) is enough.
#   python3 tools/render_level.py <level> --view 0,370,130,190 --width 291 --no-check --out crop.png <options>     writes crop_door.json
#   python3 door_before_render.py <level.json> crop_door.json [another_door.json ...]
# It fills in `wayIn` and `doorway` as the tool's --tiles would, and runs Level 11's door_measure.py on them, with Levels 7 and 9 beside them.
# Good: the cut begins at 75 to 78 % of the critter's size and takes 11 to 19 % of it (Levels 7, 9, 13). Bad: it begins at 100 % and takes 40 %.
import json, os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); LEVELS = '/home/claude/work/critter/levels/'
level, doors = json.load(open(sys.argv[1])), sys.argv[2:]
args = []
with tempfile.TemporaryDirectory() as tmp:
    for f in doors:
        D = json.load(open(f)); cx, sill, r = D['cx'], D['sill'], D['r']; name = os.path.basename(f).replace('_door.json', '')
        lv = dict(level, wayIn={'x': round(cx + 0.3 * r, 1), 'y': round(sill - 0.8, 1), 's': 0.62},
                  doorway={'x0': round(cx - 0.33 * r, 1), 'x1': round(cx + r, 1), 'sill': round(sill, 1), 'arch': round(D['spring'], 1), 'cx': round(cx, 1), 'r': round(r, 1)})
        json.dump(lv, open(os.path.join(tmp, name + '.json'), 'w')); args.append(name + '=' + os.path.join(tmp, name + '.json'))
    args += ['Level7=' + LEVELS + 'hold-the-line/level.json', 'Level9=' + LEVELS + 'long-way-round/level.json']
    tool = next(p for p in (os.path.join(HERE, 'door_measure.py'), os.path.join(HERE, '..', 'critter-escape-picture-11-kit', 'door_measure.py')) if os.path.exists(p))
    subprocess.run([sys.executable, tool] + args)
