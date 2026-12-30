# Audit of burrow/BRIEF.md and COMMAND-CENTRE.md sections 6-8 (2026-12-29)

Short names: BRIEF = burrow/BRIEF.md, STATUS = burrow/STATUS.md, CC = COMMAND-CENTRE.md, LR = lemming-run/STATUS.md, PB = peregrine/BRIEF.md, PS = peregrine/STATUS.md. Numbers are line numbers. Read in full: CC, BRIEF, STATUS, LR, PB. PS was read only at lines 1-80.

## (a) Contradicted or out of date in the brief (worst first)

1. New chats.
   - BRIEF 20: "Suggest a new chat only if there is no other way."
   - CC 22: "Never ask him to start a new chat or to carry things between chats."
2. What comes before preview 1.
   - BRIEF 50: "Next: James tries the preview; preview 1 on the live site with his go-ahead"
   - STATUS 65: "then built into `engine/view.js` and checked on the five-level preview before preview 1 goes to the live site."
   - CC 64: "the rendering pass on what the page draws live (rule 10), as a clip for his yes; then preview 1"
3. Where it stands still leads with the one-level demo.
   - BRIEF 39: "Level 1, \"First Snow\", is a playable demo in `demo/`"
   - STATUS 64: "the five-level preview replaced the level-one demo on James's private page"
   - BRIEF 40 itself: "`demo/` is the older single-file page."
   - CC 64: "Five levels playable with final art"
4. Every job.
   - BRIEF 39: "Every job has been played by rule with test scripts"
   - BRIEF 40 and STATUS 60: "the Climb job has no rule"; STATUS 61: "Climb is always refused."
5. Hunters described as if in the game.
   - BRIEF 11: "The wildlife is true: real hunters with their real tactics"
   - BRIEF 41: the weasel "has no behaviour and no four-legged run yet"; STATUS 20: "Nothing of this is designed yet". This is the aim, not the present state.
6. Which live game the question is about.
   - BRIEF 58: "The live games on `main` have confirmed faults ... Fix them there, yes or no?"
   - CC 67 and 82, STATUS 62: the question put to James is the Critter Rescue faults. The check confirms faults in Lemmingfall too (site-gameplay-check.md 6-66), so the brief is not false, only different from what he was asked.
7. No-mock-up exception.
   - BRIEF 15: "Nothing is built until he has seen a mock-up and said yes."
   - CC 16: "Fixing what he asked to be fixed needs no mock-up." STATUS 74 relies on it.
8. Build timing, minor.
   - BRIEF 47: "Its tightest tap is the build at the pool, under a second"
   - STATUS 63: the build can be late by 0.5 s; by 0.95 s it fails.

Status is behind the brief (fix STATUS, not BRIEF):
- BRIEF 35 records James saying the top-to-bottom game cannot be hyper-real. STATUS 64-65 does not; LR 35 does.
- BRIEF 49 lists three helper jobs, including four more level sketches. STATUS has no entry for them.
- STATUS 89 still says the chase-view question is about dropping it, "Not answered"; LR 35 (James, 12:08) says it is kept. STATUS 73 says a helper "was still waiting" to read web pages; check whether that is still so.
- LR 25 "James has not yet reacted to the demo" and LR 31 "a second mode of Burrow" are older than LR 35.

## (b) Missing from the brief

- Difficulty is James's main concern (STATUS 79). Nothing in the brief says so.
- What preview 1 holds: First Snow plus the four teaching levels (CC 75).
- What must be true before asking for a release (CC 72). A pointer is enough.
- "No fact is invented" (CC 17). The brief has only "research first, with sources".
- V1 scope: solver-checked levels with three medals, rewind, slow-time touch controls, field-guide card per animal, original sound, offline play (STATUS 16).
- Other casts follow the same rule: real fur and light, upright and cute (STATUS 14).
- Open: the shape of a world (three teach, three mix, two hunters, two no spare jobs) is a proposal he has not answered (STATUS 19).
- Open: levels a season (CC 81) is not in the brief's "Waiting on James" list, only in "Decided" (BRIEF 31).
- Command centre rules not repeated (token cost CC 21, keep work moving CC 24): no need, BRIEF 3 sends the reader there first.

## (c) No longer needed

- BRIEF 17-22 and much of 15-16: repeats of CC section 2 and 3, and one of them has drifted (finding a1). Keep only what is particular to this game.
- BRIEF 26 "The folder stays `burrow`" (the title and CC 64 cover it).
- BRIEF 39-40: demo and packing detail overtaken by the five-level preview.
- BRIEF 42: how site-gameplay.md was double-checked.
- BRIEF 47-48: build history and measurements (tools, render times, misalignment). They are under "In hand" but are finished. STATUS 61-69 has them.
- Length: the brief is about two printed pages of text, not one.

## (d) Command centre sections 6, 7 and 8

### Contradicted or out of date

- CC 66 Peregrine "Next": "First playable in the chase view: flying with height and roll, collisions by the ship's true shape, wing damage and a damage picture; the engine raised to James's rendering checklist". The same row and PB 41-44 say these are built (round 1). The real next steps are PB 52 (his look and verdict) and PB 56-60 (rear view, enemies from the start, rock polish, other enemies and skull in 3D).
- CC 75 (section 7) defines preview 1 without the live-drawing pass that CC 64 and STATUS 65 place before it.
- CC 64 "(First Snow and four teaching levels, all approved)": the recorded approval is of the four teaching levels, from sketches (STATUS 62, 67). I found no record of James approving First Snow as such or any final art; STATUS 29 is "lots of room to improve".

### Missing

From section 8 (CC 81-83):
- Peregrine: his verdict on round 1 and the speed line from his phone (PB 64).
- Peregrine: should wings level into a gate lose the ship, or only wreck both wings (PB 65).
- Peregrine: a yes on what preview 1 holds (PB 69; proposed in CC 75 as "waiting on James").
- Critter Escape: should the teaching levels be called lessons (BRIEF 54, STATUS 67).
- Critter Escape: the unanswered shape-of-a-world proposal (STATUS 19).
- Go-ahead to put anything on `main` (BRIEF 59). Arguably covered by section 7; not yet asked (STATUS 94).
- Lemming run: season and place, spring snow or summer tundra (LR 30), if still wanted.

From sections 6 and 7: nothing else found.

### No longer needed

- CC 66: the long history of round 1 (the black square, `pow`, NaN, times) belongs in PB, which already has it (PB 40).
- CC 75: "(James said yes on 2026-12-29)" and the list of approved level names could be one short line; minor.

### Checked and consistent
CC 65 matches LR 35; CC 82 matches STATUS 62; CC 83 name, worlds and live-shooter questions match PB 66-68.
