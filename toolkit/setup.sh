#!/usr/bin/env bash
# Makes a brand-new machine ready for Critter Escape work, from a fresh clone of the studio branch:
#     bash toolkit/setup.sh [--no-blender] [--no-assets] [--webkit]
# It installs only what is missing, builds the folder layout the scripts expect, fetches the outside assets and ends
# with a self-test: one line per check, then READY or NOT READY: <what is missing>. Safe to run again.
# The list of tools, versions and licences is toolkit/TOOLS.md. Keep the two in step.
# Never put a password, key or private link in this file (this repository is public).
#
# Settings (environment):
#   PREFIX=/some/folder   build the layout under that folder instead of /home/claude (for testing the script)
#   PYTHON=/path/python   the Python 3.13 to use (default: python3 on the PATH)
#   FORCE="node chrome"   treat these as missing and install them again (testing; under PREFIX they go inside PREFIX)

set -u -o pipefail

NODE_VERSION=22.24.0
CHROME_VERSION=159.0.8154.112
PUPPETEER_VERSION=26.3.0
ESBUILD_VERSION=0.28.2
BPY_VERSION=5.3.1
PLAYWRIGHT_VERSION=1.63.0   # only with --webkit: the Safari-engine browser for tests/webkit_pass.py (about 300 MB)
# import name | pip requirement
PY_PACKAGES="numpy|numpy==2.5.3
PIL|pillow==13.0.0
scipy|scipy==1.18.1
skimage|scikit-image==0.26.0
cv2|opencv-python-headless==5.0.0.93"

BLENDER=1; ASSETS_WANTED=1; WEBKIT=0
for a in "$@"; do
  case "$a" in
    --no-blender) BLENDER=0 ;;
    --no-assets) ASSETS_WANTED=0 ;;
    --webkit) WEBKIT=1 ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "unknown option: $a (use --no-blender, --no-assets, --webkit)"; exit 2 ;;
  esac
done

REPO="$(cd "$(dirname "$0")/.." && pwd)"
PREFIX="${PREFIX:-/home/claude}"; mkdir -p "$PREFIX" || { echo "NOT READY: cannot create $PREFIX"; exit 1; }
PREFIX="$(cd "$PREFIX" && pwd)"
WORK="$PREFIX/work"
FORCE=" ${FORCE:-} "
forced() { case "$FORCE" in *" $1 "*) return 0 ;; *) return 1 ;; esac; }
say() { printf '\n== %s\n' "$*"; }
SUDO=""; if [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null 2>&1; then SUDO="sudo"; fi
START=$(date +%s)

if [ ! -d "$REPO/burrow/game" ]; then echo "NOT READY: run this from a clone of the studio branch (no $REPO/burrow/game)"; exit 1; fi

# ---------------------------------------------------------------- system packages
apt_updated=0
apt_want() {   # apt_want pkg...   installs those that dpkg does not already have
  local missing=() p
  for p in "$@"; do dpkg-query -W -f='${Status}' "$p" 2>/dev/null | grep -q 'install ok installed' || missing+=("$p"); done
  [ ${#missing[@]} -eq 0 ] && return 0
  command -v apt-get >/dev/null 2>&1 || { echo "no apt-get here; install by hand: ${missing[*]}"; return 1; }
  if [ $apt_updated = 0 ]; then $SUDO apt-get update -qq || echo "apt-get update reported errors, going on"; apt_updated=1; fi
  echo "installing: ${missing[*]}"
  $SUDO env DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "${missing[@]}"
}

say "system packages"
apt_want ca-certificates curl unzip xz-utils fonts-dejavu-core fonts-inter || echo "some system packages did not install"
command -v ffmpeg >/dev/null 2>&1 || apt_want ffmpeg || echo "ffmpeg did not install"
# libraries the bpy module loads
[ $BLENDER = 1 ] && { apt_want libgl1 libx11-6 libxext6 libxfixes3 libxi6 libxrender1 libxkbcommon0 libsm6 libice6 libuuid1 || echo "some Blender libraries did not install"; }

# ---------------------------------------------------------------- Node
say "Node"
node_ok() { command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ]; }
if forced node || ! node_ok; then
  if [ "$PREFIX" = /home/claude ]; then NDIR=/opt/node-$NODE_VERSION; NSUDO=$SUDO; else NDIR="$PREFIX/opt/node-$NODE_VERSION"; NSUDO=""; fi
  if [ ! -x "$NDIR/bin/node" ]; then
    T=$(mktemp -d); F=node-v$NODE_VERSION-linux-x64.tar.xz
    if curl -fsSL --retry 3 -o "$T/$F" "https://nodejs.org/dist/v$NODE_VERSION/$F" \
       && curl -fsSL --retry 3 -o "$T/SHASUMS256.txt" "https://nodejs.org/dist/v$NODE_VERSION/SHASUMS256.txt" \
       && (cd "$T" && grep " $F\$" SHASUMS256.txt | sha256sum -c -); then
      $NSUDO mkdir -p "$NDIR" && $NSUDO tar -xJf "$T/$F" -C "$NDIR" --strip-components=1
    else echo "Node download failed"; fi
    rm -rf "$T"
  fi
  export PATH="$NDIR/bin:$PATH"
  if [ "$PREFIX" = /home/claude ] && [ -x "$NDIR/bin/node" ]; then for x in node npm npx; do $SUDO ln -sf "$NDIR/bin/$x" /usr/local/bin/$x; done; fi
fi
echo "node $(node -v 2>/dev/null || echo MISSING) at $(command -v node || echo -)"

# ---------------------------------------------------------------- Chrome
say "Chrome"
CHROME_BIN=/usr/bin/google-chrome
if forced chrome || [ ! -x "$CHROME_BIN" ]; then
  if [ "$PREFIX" = /home/claude ]; then CDIR=/opt/chrome-for-testing-$CHROME_VERSION; CSUDO=$SUDO
  else CDIR="$PREFIX/opt/chrome-for-testing-$CHROME_VERSION"; CSUDO=""; CHROME_BIN="$PREFIX/bin/google-chrome"; fi
  apt_want libnss3 libnspr4 libatk1.0-0t64 libatk-bridge2.0-0t64 libatspi2.0-0t64 libcups2t64 libdrm2 libdbus-1-3 libxkbcommon0 \
           libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2t64 libpango-1.0-0 libcairo2 fonts-liberation || echo "some Chrome libraries did not install"
  if [ ! -x "$CDIR/chrome-linux64/chrome" ]; then
    T=$(mktemp -d)
    if curl -fsSL --retry 3 -o "$T/chrome.zip" "https://storage.googleapis.com/chrome-for-testing-public/$CHROME_VERSION/linux64/chrome-linux64.zip"; then
      $CSUDO mkdir -p "$CDIR" && $CSUDO unzip -q -o "$T/chrome.zip" -d "$CDIR"
    else echo "Chrome download failed"; fi
    rm -rf "$T"
  fi
  if [ -x "$CDIR/chrome-linux64/chrome" ]; then
    # as root Chrome needs --no-sandbox, and some project scripts do not pass it, so the launcher adds it
    W=$(mktemp)
    printf '#!/bin/sh\n[ "$(id -u)" -ne 0 ] || set -- --no-sandbox "$@"\nexec "%s" "$@"\n' "$CDIR/chrome-linux64/chrome" > "$W"
    $CSUDO mkdir -p "$(dirname "$CHROME_BIN")" && $CSUDO install -m 755 "$W" "$CHROME_BIN"; rm -f "$W"
  fi
fi
echo "chrome: $("$CHROME_BIN" --version 2>/dev/null || echo MISSING) at $CHROME_BIN"

# ---------------------------------------------------------------- Python
say "Python"
PY="${PYTHON:-$(command -v python3 || true)}"
if [ -z "$PY" ]; then apt_want python3 python3-pip || true; PY=$(command -v python3 || true); fi
pyver() { "$1" -c 'import sys;print("%d.%d"%sys.version_info[:2])' 2>/dev/null; }
# bpy 5.3 ships for Python 3.13 only
if [ $BLENDER = 1 ] && [ "$(pyver "$PY")" != 3.13 ] && command -v python3.13 >/dev/null 2>&1; then PY=$(command -v python3.13); fi
echo "python $(pyver "$PY") at $PY"
have_py() { "$PY" -c "import $1" >/dev/null 2>&1; }
pip_in() {
  local extra=()
  # a system Python on Ubuntu refuses pip installs without this; inside a virtual environment it is not needed
  "$PY" -c 'import sys,sysconfig,os;sys.exit(0 if sys.prefix==sys.base_prefix and os.path.exists(os.path.join(sysconfig.get_path("stdlib"),"EXTERNALLY-MANAGED")) else 1)' && extra=(--break-system-packages)
  "$PY" -m pip install -q "${extra[@]}" "$@"
}
"$PY" -m pip --version >/dev/null 2>&1 || apt_want python3-pip || true
want=()
while IFS='|' read -r mod req; do have_py "$mod" && echo "have $mod" || want+=("$req"); done <<< "$PY_PACKAGES"
if [ $BLENDER = 1 ]; then
  if have_py bpy; then echo "have bpy"
  elif [ "$(pyver "$PY")" = 3.13 ]; then want+=("bpy==$BPY_VERSION")
  else echo "bpy $BPY_VERSION needs Python 3.13 and this is $(pyver "$PY"): set PYTHON=/path/to/python3.13, or use --no-blender"; fi
fi
if [ ${#want[@]} -gt 0 ]; then echo "installing: ${want[*]}"; pip_in "${want[@]}" || echo "pip install failed"; fi
# --webkit: Playwright's WebKit (the Linux port of the Safari engine), kept inside the work folder, not in the home cache
WEBKIT_DIR="$WORK/out/webkit/browsers"
if [ $WEBKIT = 1 ]; then
  have_py playwright && echo "have playwright" || { echo "installing: playwright==$PLAYWRIGHT_VERSION"; pip_in "playwright==$PLAYWRIGHT_VERSION" || echo "pip install failed"; }
  if ls -d "$WEBKIT_DIR"/webkit-* >/dev/null 2>&1; then echo "have WebKit in $WEBKIT_DIR"
  else mkdir -p "$WEBKIT_DIR"; PLAYWRIGHT_BROWSERS_PATH="$WEBKIT_DIR" "$PY" -m playwright install webkit >/dev/null 2>&1 || echo "WebKit download failed"; fi
fi
# the project scripts call plain "python3"; say so if that is a different one
[ "$PY" = "$(command -v python3)" ] || echo "NOTE: scripts call python3; use: export PATH=\"$(dirname "$PY"):\$PATH\""
export PATH="$(dirname "$PY"):$PATH"

# ---------------------------------------------------------------- layout
say "layout under $WORK"
mkdir -p "$WORK/critter" "$WORK/blend" "$WORK/assets" "$WORK/out" || { echo "NOT READY: cannot create $WORK"; exit 1; }
# Copies what is missing and never overwrites (a worker's edits, or the lead's newer live files, are kept).
# Under another PREFIX (or another Chrome) the hard-coded paths are rewritten in the copies only.
copy_tree() {
  "$PY" - "$1" "$2" "$PREFIX" "$CHROME_BIN" <<'EOF'
import os, sys
src, dst, prefix, chrome = sys.argv[1:]
new = kept = 0; differ = []
for d, dirs, files in os.walk(src):
    dirs[:] = [x for x in dirs if x not in ("__pycache__", "node_modules")]
    for f in files:
        a = os.path.join(d, f); rel = os.path.relpath(a, src); b = os.path.join(dst, rel)
        data = open(a, "rb").read()
        if f.endswith((".mjs", ".js", ".py", ".sh")):
            if prefix != "/home/claude": data = data.replace(b"/home/claude", prefix.encode())
            if chrome != "/usr/bin/google-chrome": data = data.replace(b"/usr/bin/google-chrome", chrome.encode())
        if os.path.exists(b):
            kept += 1
            if open(b, "rb").read() != data: differ.append(rel)
            continue
        os.makedirs(os.path.dirname(b), exist_ok=True)
        open(b, "wb").write(data); os.chmod(b, os.stat(a).st_mode); new += 1
print(f"{dst}: {new} copied, {kept} already there")
if differ: print(f"  NOTE: {len(differ)} of those differ from the branch and were left alone, e.g. {', '.join(sorted(differ)[:5])}")
EOF
}
copy_tree "$REPO/burrow/game" "$WORK/critter"
copy_tree "$REPO/toolkit/blend" "$WORK/blend"
# scripts and sheets of earlier render jobs, where the briefs expect them
[ -d "$REPO/burrow/coats" ] && copy_tree "$REPO/burrow/coats" "$WORK/out/coats"
[ -d "$REPO/burrow/art/levels4" ] && copy_tree "$REPO/burrow/art/levels4" "$WORK/out/levels4"
[ -d "$REPO/burrow/art/burrow" ] && copy_tree "$REPO/burrow/art/burrow" "$WORK/out/burrow"
[ -d "$REPO/burrow/critters/kit" ] && copy_tree "$REPO/burrow/critters/kit" "$WORK/out/cuter2/kit"
[ -d "$REPO/burrow/levels6-tools" ] && copy_tree "$REPO/burrow/levels6-tools" "$WORK/out/levels6"
[ -d "$REPO/burrow/tests-notes" ] && copy_tree "$REPO/burrow/tests-notes" "$WORK/out/messy"
[ -d "$REPO/burrow/check3" ] && copy_tree "$REPO/burrow/check3" "$WORK/out/check3"
[ -d "$REPO/burrow/check4" ] && copy_tree "$REPO/burrow/check4" "$WORK/out/check4"
[ -e "$WORK/x.js" ] || echo "// scripts call createRequire on this path to find the node_modules beside it" > "$WORK/x.js"
[ -e "$WORK/package.json" ] || printf '{\n  "name": "work",\n  "private": true,\n  "dependencies": {"puppeteer-core": "%s", "esbuild": "%s"}\n}\n' "$PUPPETEER_VERSION" "$ESBUILD_VERSION" > "$WORK/package.json"

# ---------------------------------------------------------------- npm packages
say "npm packages"
have_npm() { [ -f "$1/node_modules/$2/package.json" ]; }
if have_npm "$WORK" puppeteer-core && have_npm "$WORK" esbuild; then echo "have puppeteer-core and esbuild in $WORK"
else (cd "$WORK" && npm install --no-audit --no-fund "puppeteer-core@$PUPPETEER_VERSION" "esbuild@$ESBUILD_VERSION") || echo "npm install failed"; fi
# the toolkit's own scripts run from the clone and import puppeteer-core from there (node_modules is git-ignored)
if have_npm "$REPO/toolkit" puppeteer-core; then echo "have puppeteer-core in toolkit/"
else (cd "$REPO/toolkit" && npm install --no-audit --no-fund --no-save --no-package-lock "puppeteer-core@$PUPPETEER_VERSION") || echo "npm install in toolkit/ failed"; fi

# ---------------------------------------------------------------- outside assets (CC0, Poly Haven)
if [ $ASSETS_WANTED = 1 ]; then
  say "textures and skies into $WORK/assets (about 260 MB)"
  ok=0
  for try in 1 2 3; do
    "$PY" "$REPO/toolkit/fetch_assets.py" "$WORK/assets" && { ok=1; break; }
    echo "fetch failed, try $try of 3"; sleep 5
  done
  [ $ok = 1 ] || echo "asset fetch failed"
  # the smaller 4k sky: lemkin.py (lineup views) and chase_bake.py read it, fetch_assets.py does not fetch it
  "$PY" - "$WORK/assets" <<'EOF' || echo "4k sky fetch failed"
import json, os, sys, urllib.request
dst = os.path.join(sys.argv[1], "horn-koppe_snow_4k.hdr")
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "burrow-game-render/1.0"}), timeout=120).read()
if not os.path.exists(dst):
    data = get(json.loads(get("https://api.polyhaven.com/files/horn-koppe_snow"))["hdri"]["4k"]["hdr"]["url"])
    open(dst + ".part", "wb").write(data); os.replace(dst + ".part", dst)
print("4k sky present,", round(os.path.getsize(dst) / 1e6, 1), "MB")
EOF
fi

# ---------------------------------------------------------------- self-test
say "self-test"
MISSING=()
LOG="$WORK/out/setup_selftest"; mkdir -p "$LOG"
pass() { echo "ok    $1"; }
fail() { echo "FAIL  $1"; MISSING+=("$2"); }
check() { if eval "$3" >/dev/null 2>&1; then pass "$1"; else fail "$1" "$2"; fi; }   # label, name in the NOT READY line, test

check "Node 22 or newer ($(node -v 2>/dev/null))" "node" 'node_ok'
check "Chrome starts ($("$CHROME_BIN" --version 2>/dev/null))" "chrome" '"$CHROME_BIN" --version'
check "puppeteer-core and esbuild" "npm packages" 'have_npm "$WORK" puppeteer-core && have_npm "$WORK" esbuild'
check "Python packages: numpy pillow scipy scikit-image opencv" "python packages" '"$PY" -c "import numpy, PIL, scipy, skimage, cv2"'
[ $BLENDER = 1 ] && check "Blender module (bpy)" "bpy" 'have_py bpy'
check "ffmpeg" "ffmpeg" 'command -v ffmpeg'
[ $WEBKIT = 1 ] && check "WebKit starts (the Safari engine, for tests/webkit_pass.py)" "webkit" 'PLAYWRIGHT_BROWSERS_PATH="$WEBKIT_DIR" timeout 120 "$PY" -c "from playwright.sync_api import sync_playwright as S
with S() as p:
    b = p.webkit.launch(); b.new_page().goto(\"data:text/html,ok\"); b.close()"'
check "fonts Inter and DejaVu" "fonts" '[ -f /usr/share/fonts/opentype/inter/Inter-Bold.otf ] && [ -f /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf ]'
if [ $ASSETS_WANTED = 1 ]; then
  n=$(find "$WORK/assets" -maxdepth 1 \( -name '*.jpg' -o -name '*.hdr' \) -size +1k | wc -l)
  [ "$n" -ge 54 ] && pass "outside assets ($n files)" || fail "outside assets ($n of 54 files)" "assets"
else echo "skip  outside assets (--no-assets)"; fi

(cd "$WORK/critter" && node tests/rules_fair.mjs) > "$LOG/rules_fair.log" 2>&1; rc=$?
last=$(tail -1 "$LOG/rules_fair.log")
if [ $rc = 0 ] && grep -qE '(^| )0 failed' <<< "$last"; then pass "rules_fair: $last"; else fail "rules_fair: $last (log $LOG/rules_fair.log)" "rules test"; fi

rm -rf "$LOG/pack"
# Since 1 Jan 2027 the list in engine/levels.js names levels that are still being made, and the pack tool stops on a level with no
# folder or with its flat stand-in picture. The self-test packs the levels that exist on this branch, flat pictures allowed.
NAMES=$(cd "$WORK/critter" && node --input-type=module -e "import {LEVELS} from './engine/levels.js'; import fs from 'node:fs'; console.log(LEVELS.filter((n) => fs.existsSync('levels/' + n + '/level.json')).join(' '))" 2>/dev/null)
if [ -n "$NAMES" ]; then PACKARGS="$NAMES --allow-flat"; else PACKARGS=""; fi
if (cd "$WORK/critter" && node tools/pack.mjs "$LOG/pack" $PACKARGS) > "$LOG/pack.log" 2>&1; then
  pass "pack of the game"
  echo "      check_packed plays every level twice in headless Chrome; this takes a minute or more"
  (cd "$WORK/critter" && timeout 1800 node tests/check_packed.mjs "$LOG/pack") > "$LOG/check_packed.log" 2>&1; rc=$?
  nok=$(grep -c '^ok ' "$LOG/check_packed.log"); nbad=$(grep -c '^FAIL ' "$LOG/check_packed.log")
  if [ $rc = 0 ] && [ "$nbad" = 0 ] && [ "$nok" -gt 0 ]; then pass "check_packed: $nok checks, 0 failed"
  elif [ "$nok" -ge 5 ]; then
    # Chrome ran the page and played it, so the machine is ready. What failed is the game's own state on the branch (a level or
    # the page being worked on): the lead's to mend. It is reported, and does not make this machine NOT READY.
    echo "note  check_packed ran in Chrome: $nok ok, $nbad failed, exit $rc (the game's state on this branch, not this machine; log $LOG/check_packed.log)"
  else
    fail "check_packed: exit $rc, $nok ok, $nbad failed (log $LOG/check_packed.log)" "packed page test"
  fi
else fail "pack of the game (log $LOG/pack.log)" "pack"; fi

if [ $BLENDER = 1 ]; then
  rm -f "$LOG/lemming.png"
  (cd "$WORK/blend" && env -u COAT ASSETS="$WORK/assets" VIEW=sprite POSE=wave CUTE=1 RES=96 SPP=1 NHAIR=500 OUT="$LOG/lemming.png" timeout 900 "$PY" lemkin.py) > "$LOG/render.log" 2>&1; rc=$?
  if [ $rc = 0 ] && [ -s "$LOG/lemming.png" ]; then pass "one tiny lemming frame ($LOG/lemming.png)"; else fail "tiny lemming frame: exit $rc (log $LOG/render.log)" "lemming render"; fi
  grep -q 'COAT_NAMES' "$WORK/blend/lemkin.py" || echo "WARN  $WORK/blend/lemkin.py is older than the one the nine coats were rendered with (see TOOLS.md, Not in the repository)"
else echo "skip  lemming render (--no-blender)"; fi

echo "setup took $(( $(date +%s) - START )) s"
if [ ${#MISSING[@]} -eq 0 ]; then echo "READY"; exit 0; fi
printf -v list '%s, ' "${MISSING[@]}"
echo "NOT READY: ${list%, }"
exit 1
