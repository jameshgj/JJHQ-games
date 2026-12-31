# pack.py [coat numbers]: packs frames into sheets/lem_<n>_<name>.webp exactly as pack_burrow.py does.  Coat 1 is a copy of the game's file.
import sys, os, shutil
from PIL import Image
from frames import FRAMES, NAMES
D = os.path.dirname(os.path.abspath(__file__)); FW, FH, COLS = 256, 320, 8
def sheet(files):
    s = Image.new("RGBA", (FW * COLS, FH * ((len(files) + COLS - 1) // COLS)), (0, 0, 0, 0))
    for i, n in enumerate(files): s.paste(Image.open(n).convert("RGBA").resize((FW, FH), Image.LANCZOS), ((i % COLS) * FW, (i // COLS) * FH))
    return s
if __name__ == "__main__":
    for c in [int(v) for v in sys.argv[1:]] or range(1, 10):
        out = "%s/sheets/lem_%d_%s.webp" % (D, c, NAMES[c - 1])
        if c == 1: shutil.copyfile("/home/claude/work/critter/assets/lem.webp", out)
        else: sheet(["%s/%d_%s/%s.png" % (D, c, NAMES[c - 1], f[0]) for f in FRAMES]).save(out, "WEBP", quality=88, method=6)
        print(out, os.path.getsize(out))
