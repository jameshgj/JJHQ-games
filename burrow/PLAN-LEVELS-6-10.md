# Plan: the small rules pass, then levels 6 to 10 (written by the coordinator, 31 Dec 2026, 01:30 Pacific)

James said yes to these five levels from their mock-ups on 30 Dec ("Looks awesome, yes") and, at 19:36, "Yes stop asking
for build cost". The five-level preview went live at 01:10 on 31 Dec. This job makes the game ten levels. It goes to his
private page first; the live site gets it only on his word.

Spec: `burrow/game/TAPS.md` 2.5. Briefs, one per step: `burrow/PLAN-LEVELS-6-10-briefs.md` (machine:
`/home/claude/work/out/plan610/BRIEFS.md`). Work folder on the machine: `/home/claude/work/critter/`.

| Step | What | Builds it | Checks it | The check looks at | Token guess |
|---|---|---|---|---|---|
| 0 | Nine coats: finish the bake (100 of 248 frames done) | a script, in the background at low priority | coordinator | the sheets, when it ends | 0 |
| 1 | Rules pass 2.5: R1 for Build, R3 a stair across a pending job, R5 the end reason | Sonnet, high | coordinator with scripts, then Opus at step 6 | new rule checks fail before and pass after; ten sims; fuzz on fresh seeds; sweeps of the live levels unchanged | 250k |
| 2 | Levels 6 to 10 made fair by the every-start sweep (two helpers side by side: 6 to 8, 9 and 10) | Sonnet, high | Opus at step 6 | sweep tables: no silent dead end the picture does not warn of; the solution still gives ten home; the shape James approved is kept | 2 x 300k |
| 3 | Pictures: the five levels rendered, doors, burrow holes | Sonnet, medium | coordinator (taste) | each picture at phone size; ground and picture line up within 3 units | 250k |
| 4 | Page: ten levels in the list, the 2.5 page lines (S1 with G4, the badge sized to its text) | Sonnet, medium | Opus at step 6 | the diff against TAPS 2.5; real taps | 200k |
| 5 | Tests brought to 2.5 and ten levels (while step 3 runs) | Sonnet, medium | coordinator | no check weakened without a spec reason | 250k |
| 6 | Opus check of rules, levels and page together | Opus, medium | coordinator | its own scripts; tries to break each level from every start | 270k |
| 7 | Full test alone on the machine (bake paused): scenarios at 390x844 and 360x640, random taps on ten levels, clips | Sonnet, medium | coordinator | every flag from its trace; the clips | 300k |
| 8 | His private page; one question to James: put the ten levels on the live site? | coordinator | | | |

Rules of the job (his sheet): a miss is retried once at the same level with notes, then goes up a notch or a model, then
stops with one question to him; a job that passes about 300,000 tokens is re-planned; helpers side by side only when
their files do not overlap; final tests alone; nothing is said to him until the tested build is on his page.

Kept out of this job (noted for him, not built): the page's web font from Google; landscape; page weight; Turn Back's thin
ice; the thump job and Climb; levels 11 to 20.

## Log
- 01:30, step 0 resumed (`out/coats/bake.py`, nice 19). TAPS 2.5 written. Step 1 started.
