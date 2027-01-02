# Step H: stuck card tells the truth

## How it is decided today / what rules offer (step 1, done)
1. Card: view.js cardKind() = modal ?? over ?? auto ?? G.hopeless ?? (G.stuck ? 'stuck'); words in cardWords(); G4 line in ON.guardsOnly + lineNow().
2. Marks: drawMark(): bright = chosen || guardsOnly || stuck || hopeless || new(3s); G4 rings in drawLemming.
3. G.stuck set by rules.checkStuck (20 s no progress); jobs in tray do not matter to it.
4. No copy/ask function in rules, but none needed: state is plain data; give() changes nothing when refused, so ask on a copy (solid/wood/stair/dug, lems, counts, seen).
5. release() + step() on a copy answer the what-if; state.random unused by rules; level not mutated. NO change to rules.js needed.

## Done / in hand / next
- [x] read, originals copied to before/ (engine/, TAPS.md, index.html, tests/)
- [x] engine/whatif.js + tests/whatif.mjs (node tests/whatif.mjs: 18/18; quick answer = 120 s answer, 270 asked; Level 10 safe case 3.2 ms warm, 5-9 ms cold; copy 0.3 ms)
- [x] view.js (askTray: 5 s of "nothing to give"; safeGuard cache 1 s)
- [x] TAPS.md (S1, G4, G5, Changes)
- [x] scenarios written: new S1h S1i S1j (a,c) S1s (b) S1k G4b; old S1 S3b P1b G5 G5b REPLAY-b A7a A7m SN2h changed; messy_taps oracle; messy_play emptyTray/stuckUp; retest.sh has whatif step
- [ ] retest.sh running (see below)

LEAD AMENDMENT (done in view.js, TAPS S1/S3, scenario S3c, messy_taps): 1c passed+stuck card always comes; "No way on from here." if nothing givable else "Nobody is getting anywhere."
Report which wording each existing scenario now sees.
Amendment note: stand-guard stuckPassed (old S3) has a givable Tunnel -> "Nobody is getting anywhere."; {held:true} -> "No way on".
Targeted run done: 181/182, then S1s fixed, S1s+S3c 9/9.
RUNNING (started): setsid nohup sh critter/tests/retest.sh out/stuck28/pack out/stuck28/retest  (from /home/claude/work; log out/stuck28/retest/retest.log ends DONE; ~2 h; rerun same cmd after a restart)
Test (a) set-up: two guards (water + drop) is the case where both walks lose lemmings; after build+1 guard the walk is safe ~12 s later.
16:18 resumed after restart: retest.sh still alive (pid 29408), sc390_home 996 PASS 0 FAIL. Just wait for DONE.
- [x] 18:02 retest DONE: 11 passed, 0 failed. Only the report to the lead remains.
