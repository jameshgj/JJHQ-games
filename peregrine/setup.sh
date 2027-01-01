#!/bin/bash
# Peregrine: make a new machine ready to build and test the game, in one step.
# Run from anywhere: bash peregrine/setup.sh
# Ends with one line: READY ... or NOT READY: <why>. The list of tools is in peregrine/TOOLS.md.
cd "$(dirname "$0")/.." || { echo "NOT READY: cannot find the repository"; exit 1; }

command -v node >/dev/null 2>&1 || { echo "NOT READY: node is missing (want version 22)"; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "NOT READY: python3 is missing"; exit 1; }

# puppeteer-core 26.3.0, as toolkit/setup.sh installs it (the lock file is not in git, so npm ci cannot be used: found by the skull job on a new machine, 31 Dec)
if ! (cd toolkit && node -e "require('puppeteer-core')" >/dev/null 2>&1); then
  (cd toolkit && npm install --no-audit --no-fund --no-save --no-package-lock puppeteer-core@26.3.0 >/dev/null 2>&1) || { echo "NOT READY: npm install of puppeteer-core failed in toolkit/"; exit 1; }
fi
(cd toolkit && node -e "require('puppeteer-core')" >/dev/null 2>&1) || { echo "NOT READY: puppeteer-core does not load"; exit 1; }

# Chrome: the machine's own, or one named in CHROME
CH="${CHROME:-/usr/bin/google-chrome}"
if [ ! -x "$CH" ]; then CH="$(ls /opt/pw-browsers/chromium-*/chrome-linux*/chrome 2>/dev/null | head -n 1)"; fi
[ -n "$CH" ] && [ -x "$CH" ] || { echo "NOT READY: no Chrome found (set CHROME=/path/to/chrome, or: npx @puppeteer/browsers install chrome@stable)"; exit 1; }

# Pillow and numpy for boards and measurements
python3 -c "import PIL, numpy" >/dev/null 2>&1 || pip install --break-system-packages -q pillow numpy >/dev/null 2>&1
python3 -c "import PIL, numpy" >/dev/null 2>&1 || { echo "NOT READY: Pillow or numpy does not load"; exit 1; }

command -v ffmpeg >/dev/null 2>&1 || NOTE=" (ffmpeg is missing: clips cannot be joined, everything else works)"

# the game's files are there and parse
node --check peregrine/game/game.js >/dev/null 2>&1 || { echo "NOT READY: peregrine/game/game.js does not parse"; exit 1; }

echo "READY: node $(node -v), $("$CH" --version 2>/dev/null | head -n 1), puppeteer-core $(cd toolkit && node -p "require('puppeteer-core/package.json').version")${NOTE:-}"
