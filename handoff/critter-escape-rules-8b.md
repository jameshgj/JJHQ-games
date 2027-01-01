# Critter Escape: rules 8b (four small things in one pass)
NOT READY
Everything is built, joined and pushed, each change its own commit; the long proofs are running (started 17:25 Pacific, 31 Dec) and the check by an
Opus helper that built none of it is under way. This chat is alive.

## Done (commits on `work/critter-escape-rules-8b`; your join of the first three, 9650f4d, and today's Level 10 are merged in)
1. `467e5fa`, 1 of 4: the fuzz check charges a cut to the lemming whose cut it was (Step 1b, thing 3).
2. `b1f69a1`, 2 of 4: a stair, or a thin floor, is a floor to a tunneller (Step 1b, thing 2, and the 14 slivers of thing 1).
3. `8fba87d`, 3 of 4: a stair begun at the brink joins the ground its builder stands on (Step 1c).
   You have these three on `studio` already, unchanged.
4. `f17f8c4`, found by the mended fuzz check: a job that took nothing, because another lemming had the ground first, is given back.
5. `6a4e0e4`, 4 of 4: on a stair a Tunnel is for the wall the stair leads to (the rest of Step 1b, thing 1).

## Not done
- The numbers of the long proofs and the Opus check: to come in this note.

## Checked so far
- `rules_fair`: 733 pass (your 480 unchanged, 253 new; of the new ones 13, 32, 24 and 122 fail on the rules just before their change).
- The ten sims and the stair cells of every demo, on today's levels: the same homes, times and cells as with the old rules.
- The checker's stair table (`my/diag1.mjs`, `tunstair2.mjs`): 26 right, 161 refused, 14 slivers before; 201 full tunnels now.

## For the lead
Not yet: wait for READY.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
