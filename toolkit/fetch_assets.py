# Fetches the free (CC0) Poly Haven textures and sky the renders use. Nothing here is committed to the repo; run this once.
#   python3 fetch_assets.py [dir]
import json, os, sys, urllib.request
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
UA = {"User-Agent": "burrow-game-render/1.0"}
TEX = ["snow_01", "snow_02", "farm_soil", "mud_forest", "brown_mud_dry", "brown_mud_rocks_01", "rocks_ground_02", "rock_face_04", "rock_face_03",
       "rock_boulder_dry", "withered_grass", "forrest_ground_01", "bark_willow"]
MAPS = {"Diffuse": "diff", "nor_gl": "nor", "Displacement": "disp", "arm": "arm"}
HDRI = [("horn-koppe_snow", "8k")]
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
os.makedirs(OUT, exist_ok=True); total = 0
for t in TEX:
    files = None
    for key, short in MAPS.items():
        dst = os.path.join(OUT, f"{t}_{short}.jpg")
        if not os.path.exists(dst):
            files = files or json.loads(get(f"https://api.polyhaven.com/files/{t}"))
            if key not in files: print("no", key, "for", t); continue
            open(dst, "wb").write(get(files[key]["2k"]["jpg"]["url"]))
        total += os.path.getsize(dst)
for h, res in HDRI:
    dst = os.path.join(OUT, f"{h}_{res}.hdr")
    if not os.path.exists(dst):
        files = json.loads(get(f"https://api.polyhaven.com/files/{h}")); open(dst, "wb").write(get(files["hdri"][res]["hdr"]["url"]))
    total += os.path.getsize(dst)
print("assets in", OUT, round(total / 1e6, 1), "MB")
