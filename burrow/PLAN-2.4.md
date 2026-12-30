# Critter Escape: plan for the 2.4 fix build (James's sheet, "AT THE START")

Written by the top model in the coordinating chat on 30 Dec 2026 at 15:45 (Pacific), from James's play of the 2.2 build
(`BRIEF.md`, paragraph `0-feedback2`; the spec is `game/TAPS.md` 2.4). Waiting for his yes before anything new starts.
One helper at a time, in this order. Effort is the helper's effort setting.

| # | Step | Builds | Checks | What the checker looks at | Rough tokens |
|---|------|--------|--------|---------------------------|--------------|
| 1 | Rules R2 to R6 (already running; code in, proofs left) | Sonnet, high | Opus, medium | the change to `engine/rules.js` against TAPS R2 to R6; runs `tests/rules_fair.mjs` and the ten sims itself; James's Turn Back slant from every start; every fuzz check that was changed | 150k + 80k |
| 2 | Sweep tool and Turn Back reshaped (begun: `tests/sweep.mjs`, `out/levels4/sweep_turnback_before.txt`) | Sonnet, high | Opus, medium | runs the sweep itself on Turn Back, Guard and Slant, every place and direction; goals (a) to (e) of the brief; the flat picture | 200k + 80k |
| 3 | Turn Back's picture, and the burrow hole (begun: `out/burrow/`) | Sonnet, medium | the top model, by a short brief with the pictures | at phone size: does the hole read as where the band comes out, same light and snow; are Turn Back's ice, water and cave plain to see | 200k + 40k |
| 4 | Page, part 1: endings, words, names (begun: `out/p24/`, work in progress saved as `index.wip.html`, `view.wip.js`) | Sonnet, medium | Opus, medium | the change against S1 to S5, A1, A6, J1, W1, W2; wins each level by taps; loses on purpose to see the hopeless card | 200k + 80k |
| 5 | Page, part 2: guard tap and mark, climbing out, chips | Sonnet, high | Opus, medium; then the top model for the look of the mark | G1 with a walker on the guard; marks faint and bright; the T7 hooks; then one contact sheet at phone size | 200k + 80k + 30k |
| 6 | Tests brought to 2.4; full run at two phone sizes with random-tap games | Sonnet, medium | Opus, medium | every flagged game from its own trace; that no check was weakened; the sweep tables of all five levels | 300k + 80k |
| 7 | Go or no-go for his page and for the live site | (none) | the top model, by a short brief | the evidence table, the contact sheets, the sweep tables | 40k |
| 8 | Notes and memory lines after each step | Haiku | (none) | (none) | about 15k each |

Rough total: Sonnet 1.25 million, Opus 0.4 million, top model 0.1 million, Haiku 0.1 million: about 1.9 million tokens,
plus the main chat's own turns. No single job is planned above 300,000; step 6 is the one to watch and is split in two
(checks written, then the run) if it nears that.

Stepping up, from his sheet: first miss, the same helper retries once with notes; second miss, one notch more effort, or
Opus takes the build over if the effort is already high; third miss, stop and ask James one plain question. After a pass,
back to the cheaper setting.

State at 15:45: step 1 running (R2 to R6 are in `engine/rules.js`, 300 checks pass, solver and fuzz runs left). Steps 2,
3 and 4 were started at 15:36 before his sheet arrived and stopped at 15:44 to wait for his yes; each can be resumed by a
message to the same helper, or picked up from its folder. The tester is finishing one scenario pass on the 2.3 build.
