# Rewrites the two game-screen boards for new art: picture address, description, selection ring and job badges.
# Usage: make_boards.py Game.dc.html marks.json /_blob/<id> "alt text"      (also works on a static preview page, with a local picture in place of the address)
import sys, json, re
path, marks, blob, alt = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4]
W, Hh = 390.0, 845.0; s = open(path).read()
s = re.sub(r'<img src="[^"]+" alt="[^"]*"', lambda m_: '<img src="%s" alt="%s"' % (blob, alt), s, count=1)      # a canvas address, or a local file for a preview page
def ring(m):
    sx, sy, L = m[0] * W, m[1] * Hh, m[2] * W; w, h = 1.32 * L, 0.66 * L
    return "left: %.1fpx; top: %.1fpx; width: %.1fpx; height: %.1fpx; border-radius: 50%%; border: 2px solid " % (sx - w / 2, sy - 0.19 * L - h / 2, w, h)
def badge(m):
    sx, sy, L = m[0] * W, m[1] * Hh, m[2] * W; d = max(16.0, 0.52 * L); up = m[3] if len(m) > 3 else 0.80          # an optional fourth number: how far above the feet the badge sits, in ring lengths
    return "left: %.1fpx; top: %.1fpx; width: %.1fpx; height: %.1fpx; border-radius: 50%%; background: rgba(20,16,12,.82)" % (sx - d / 2, sy - up * L - d / 2, d, d), d
s, n = re.subn(r'left: [\d.]+px; top: [\d.]+px; width: [\d.]+px; height: [\d.]+px; border-radius: 50%; border: 2px solid (\{\{accent\}\}|#[0-9A-Fa-f]{6})', lambda m_: ring(marks["selected"]) + m_.group(1), s, count=1); assert n == 1
for key, label in (("guard", "Guard job"), ("builder", "Build job")):
    if not marks.get(key): continue
    st, d = badge(marks[key])
    pat = r'(aria-label="%s" style="position: absolute; )left: [\d.]+px; top: [\d.]+px; width: [\d.]+px; height: [\d.]+px; border-radius: 50%%; background: rgba\(20,16,12,\.82\)(.*?<svg aria-hidden="true" width=")[\d.]+(" height=")[\d.]+(")' % label
    s, n = re.subn(pat, lambda m_: m_.group(1) + st + m_.group(2) + "%.1f" % (d * 0.65) + m_.group(3) + "%.1f" % (d * 0.65) + m_.group(4), s, count=1); assert n == 1, key
open(path, "w").write(s); print("updated", path)
