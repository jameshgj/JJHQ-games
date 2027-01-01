PROGRESS (builder, rules 8)
- done: rules.js, fuzz check, 384 checks, all measurements, diffs, report
- in hand: nothing
- next: nothing

REPORT (builder, rules 8). Built as designed, with one mend where the design was wrong (1). All final numbers are from the final rules.

WHERE THE DESIGN WAS WRONG OR SILENT
1. sillTo as written ("every column between clear from head to a step below the feet") refused up-and-over's own left wall, which is not upright: under some stair tops it stands 1 column out below the feet, and above head height too (that overhang is why the builder stops). With your code, X = 180, 184, 188, 192, 196 (gaps 2,6,10,3,7) were still refused at every place (285 of 970). Mend: ground (never a stair) below the feet, or above the chest (rows y-17..y-10), is allowed if it runs unbroken into the wall. Rows y-9..y-1 that are not a wall, and any free-standing ledge or lump, still refuse. Checks cover both.
2. "laySill never touches ground": over such a foot, plain addStep would flag ground cells as wood (ice would become diggable, and the dug picture would not be marked). addStep got an 8th argument `bare` (laySill passes true): solid ground under the piece is left alone. view.js draws from the same 'step' event; I did not look at it on a page.
3. "Tunnel ... at the height of the top piece" is not true when the walker is on a lower piece within 24 of the wall: `atHand` starts at once, at its own height (kept as you said). Seen 3 below the top at 14 units before an overhang. At 20 before, bite says 'stair' (pieces more than a second before ground), so it walks to the top. My check F expects that.
4. Two tunnels, one 5 behind: both cut ground (777 + 63 cells), both spent. Same spot: the second cuts 0 and is given back. So "the second is given back" holds only when side by side.

WHAT CHANGED (engine/rules.js)
- Change 1: floored() used for job 'tunnel' only, in bite() and the end test of tunnel(). Narrow variant is the one-line body: return isSolid(state, x, y + STEP + 1) || isStair(state, x, y + 0.5);
- Change 2: SILL; walled(), sillTo(), laySill(); wallAhead(), giveTunnel(), begin() as designed (plus 1 and 2 above).
- Change 3: cut() (used by both carves in dig(), all three in tunnel(), and breakCrust(), which now takes the lemming); jobOver().
- Ways out of dig/tunnel/slant, each calling jobOver: stopDigging() (ice/stone/edge, from dig, tunnel or endsAtStair); breakThrough() (dig, from dig or endsAtStair); the end of tunnel() (tunnel, slant); endsAtStair()'s end (after either of the first two it is a no-op, b.bit). die() is only called from walk, fall and footing, so no cut ends by death. A level ending mid-cut gives nothing back.

FUZZ CHECK: copied helper A's mend; 'given back' is now charged to cutting.get(turn); two new kinds ('a job count above what the level gives', 'a job that removed ground was given back'). No new random calls, existing kinds not renamed.

CHECKS (tests/rules_fair.mjs): 480 -> 864, all pass. 384 added; on the old rules 287 of them fail and 97 pass on both; none of the old 480 fails there. No existing check changed or removed. The 97 (list: build/pass_on_both.txt):
- refused before and after, rightly: gap 11, gap 20, open-ended stair, ice at the top, free-standing ledge/lump.
- same behaviour before and after: the 5 Slant cases (numbers taken from the old rules), a Dig/Tunnel/Slant that takes ground is not given back, two tunnels 5 behind, parts of the two-digs case, "a walker left alone drops through there".
- preconditions or half-checks whose partner fails on old: "taken and spent" (old takes it and spends it on a sliver), "no piece laid", "begun at once".
- old rules succeed by the luck of the step phase (wall reaches the ground, so the old one-cell floor test finds it): a few flush-stair and thin-floor "full tunnel / ends beyond the face" lines, and 2 of the 5900532 cases.

MEASURE (files in /home/claude/work/out/rules8/build/)
1. rules_fair: 864 passed, 0 failed (rules_fair_new.txt). Old rules: 577 passed, 287 failed (rules_fair_old.txt).
2. Sims: all ten home 10, times identical to before (78.809, 70.366, 50.292, 58.182, 87.947, 34.609, 44.753, 83.909, 79.829, 97.552). Wide and narrow: no difference (sims_wide.txt, sims_narrow.txt). Narrow: rules_fair 855 passed, 9 failed, all "a floor N thick"; stair table same totals as wide.
3. Stair table, 24 stairs, 970 places. Before: full tunnel 119, refused 'nothing' 526, refused 'noWall' 319, sliver 6; followers 15 of 120. After: full tunnel 970; followers 120 of 120 (stair_before.txt, stair_after.txt, stair_narrow.txt).
4. Fuzz, seed 5, 200 games x 10 levels: failed games 0 on every level, stair-piece kinds included, so nothing to replay (fuzz/*.log).
5. long-way-round 1700358: no failure (lost). 5900532 on the earlier level 9 shape: no failure (won). Lemmings 6 and 3 are both given a tunnel at 92.394 s and walk to 355.86 / 355.74, 345. Lemming 3 starts 93.37 s, lemming 6 94.14 s; 3 removes 759 ground cells, 6 removes 42; both finish walking at 96.63 s (x 385.0 and 378.6), both tunnels spent, none given back (trace_5900532.txt).
6. rules.diff, rules_fair.diff, fuzz_rules.diff (the last is against before/, so it includes helper A's mend).

NOT RUN: tests/sweep.mjs, long fuzz batches, scenarios.mjs and the other test files, anything in a browser. index.html, view.js, levels/, tools/, TAPS.md untouched; TAPS.md does not yet have the new paragraph.

Scripts: /home/claude/studio/burrow/rules8/ (stairtable.mjs, slant_compare.mjs, checks.js, apply_*.py).

DONE
