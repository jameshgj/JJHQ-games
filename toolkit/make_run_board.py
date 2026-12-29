# Writes the second game's screen: the chase-view still with its menus.  Usage: make_run_board.py marks.json /_blob/<id> out.dc.html [preview.html local-image]
import sys, json
marks = json.load(open(sys.argv[1])); blob = sys.argv[2]; out = sys.argv[3]; W, H = 390.0, 845.0
mx, my, dist = marks["lem1"]; lw = 14.0 / (0.593 * dist) * W; rw, rh = lw * 1.5, lw * 0.62
ring = "left: %.1fpx; top: %.1fpx; width: %.1fpx; height: %.1fpx" % (mx * W - rw / 2, my * H - rh * 0.20, rw, rh)
ALT = "Idea for a second game, at phone size. Lifelike four-legged lemmings, seen from behind and above, run in a line along a trodden trail across sunlit spring snow. The trail leads to snow-capped stepping stones across a dark meltwater stream, with boulders and a snowy forest ridge beyond"
JOBS = [["Lead", 3, "M6 21V4M6 5h11l-3 4 3 4H6"], ["Guard", 2, "M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M8 12h8"], ["Hide", 2, "M3 19c3-8 15-8 18 0M12 4v8M9 9l3 3 3-3"],
        ["Tunnel", 1, "M3 12h13M12 7l5 5-5 5M20 4v16"], ["Bridge", 1, "M3 16h18M5 16c2-7 12-7 14 0M8 16v3M16 16v3"], ["Swim", 4, "M3 9c3-3 6 3 9 0s6-3 9 0M3 15c3-3 6 3 9 0s6-3 9 0"]]
def page(accent, tray, img):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Second game idea, the run</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&display=swap" rel="stylesheet">
<style>
body{{margin:0;font-family:Inter,system-ui,sans-serif}}
button{{font:inherit;color:#fff;border:0;cursor:pointer}}
</style>
</helmet>
<div style="position: relative; width: 390px; height: 845px; overflow: hidden; background: #0c1622; color: #fff">
<img src="{img}" alt="{ALT}" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover">
<div style="position: absolute; {ring}; border-radius: 50%; border: 2px solid {accent}; box-shadow: 0 0 0 3px rgba(244,193,82,.25), 0 0 14px rgba(244,193,82,.55)"></div>

<div style="position: absolute; left: 10px; right: 10px; top: 12px; display: flex; align-items: center; gap: 8px">
<button aria-label="Pause" style="width: 44px; height: 44px; border-radius: 22px; background: rgba(20,16,12,.74); border: 1px solid rgba(255,255,255,.22); display: grid; place-items: center">
<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M9 6v12M15 6v12"/></svg>
</button>
<div style="flex-grow: 1; height: 44px; border-radius: 22px; background: rgba(20,16,12,.74); border: 1px solid rgba(255,255,255,.22); display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 1px">
<div style="font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: {accent}">Day 3</div>
<div style="font-size: 15px; font-weight: 700; line-height: 18px">Over the fell</div>
</div>
<button aria-label="Look around" style="width: 44px; height: 44px; border-radius: 22px; background: rgba(20,16,12,.74); border: 1px solid rgba(255,255,255,.22); display: grid; place-items: center">
<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c3-6 17-6 20 0c-3 6-17 6-20 0M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6"/></svg>
</button>
</div>

<div style="position: absolute; left: 10px; right: 10px; top: 64px; display: flex; justify-content: center; gap: 6px">
<div style="height: 28px; padding: 0 11px; border-radius: 14px; background: rgba(20,16,12,.74); display: flex; align-items: center; font-size: 13px; font-weight: 600">Band 10</div>
<div style="height: 28px; padding: 0 11px; border-radius: 14px; background: rgba(20,16,12,.74); display: flex; align-items: center; font-size: 13px; font-weight: 600">Forest 400 m</div>
<div style="height: 28px; padding: 0 11px; border-radius: 14px; background: rgba(20,16,12,.74); display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600">
<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9c4 0 6 2 10 6c4-4 6-6 10-6M12 15v4"/></svg>
Owl far off
</div>
</div>

<div style="position: absolute; left: 0; right: 0; bottom: 100px; display: flex; justify-content: center">
<div style="height: 28px; padding: 0 12px; border-radius: 14px; background: rgba(20,16,12,.80); display: flex; align-items: center; font-size: 12px; font-weight: 600">Stream ahead. Pick a leader for the stones</div>
</div>

<div style="position: absolute; left: 0; right: 0; bottom: 0; box-sizing: border-box; height: 92px; padding: 8px 8px 16px; background: rgba(16,13,10,.86); border-top: 1px solid rgba(255,255,255,.16); display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px">
{tray}
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"accent":{{"editor":"color","default":"#F4C152"}},"$preview":{{"width":390,"height":845}}}}'>
class Component extends DCLogic {{
renderVals() {{
const accent = this.props.accent ?? '#F4C152';
const list = {json.dumps(JOBS)};
const roles = list.map(([name, count, icon]) => {{
const sel = name === 'Lead';
return {{
name, count, icon,
aria: name + ', ' + count + ' left',
bg: sel ? 'rgba(244,193,82,.20)' : 'rgba(255,255,255,.08)',
border: sel ? accent : 'rgba(255,255,255,.16)',
ink: sel ? accent : '#ffffff',
badge: sel ? accent : '#f3ede4'
}};
}});
return {{ accent, roles }};
}}
}}
</script>
</body>
</html>
'''
BTN = '''<button aria-label="{aria}" style="position: relative; height: 68px; border-radius: 12px; background: {bg}; border: 1.5px solid {border}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 0">
<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="{ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="{icon}"/></svg>
<span style="font-size: 10px; font-weight: 600; line-height: 12px; color: #fff">{name}</span>
<span style="position: absolute; top: -5px; right: -3px; min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 4px; border-radius: 9px; background: {badge}; color: #17120c; font-size: 11px; font-weight: 700; line-height: 18px; text-align: center">{count}</span>
</button>'''
dc_tray = '<sc-for list="{{roles}}" as="role" hint-placeholder-count="6">\n' + BTN.format(aria="{{role.aria}}", bg="{{role.bg}}", border="{{role.border}}", ink="{{role.ink}}", icon="{{role.icon}}", name="{{role.name}}", badge="{{role.badge}}", count="{{role.count}}") + '\n</sc-for>'
open(out, "w").write(page("{{accent}}", dc_tray, blob)); print("wrote", out)
if len(sys.argv) > 5:                                                      # a static copy for a local look
    A = "#F4C152"; st = "\n".join(BTN.format(aria=n, bg="rgba(244,193,82,.20)" if n == "Lead" else "rgba(255,255,255,.08)", border=A if n == "Lead" else "rgba(255,255,255,.16)", ink=A if n == "Lead" else "#ffffff", icon=i, name=n, badge=A if n == "Lead" else "#f3ede4", count=c) for n, c, i in JOBS)
    open(sys.argv[4], "w").write(page(A, st, sys.argv[5]).replace('<script src="./support.js"></script>', "").replace("<x-dc>", "").replace("</x-dc>", "").replace("<helmet>", "").replace("</helmet>", "")); print("wrote", sys.argv[4])
