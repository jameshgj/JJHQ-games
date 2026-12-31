# Critter Escape: rules 8b (four small things in one pass)
NOT READY
Work in hand (15:35 Pacific, 31 Dec): this chat is alive; it was silent for two hours only because it waited for its two helpers. Three
of the four changes are built (the fuzz check's bookkeeping; the tunnel's floor on a stair; the stair begun at the brink) and lie as they
came from the helpers in `burrow/rules8b/wip/`, not yet reviewed or committed one by one. Being built next: the Tunnel at the wall a stair leads to.

## Done
- Queue row R8b marked `taken` on `studio` (that one line; nothing else pushed there).
- Setup `bash toolkit/setup.sh --no-blender --no-assets`: READY in 43 s (rules_fair 480 passed, 0 failed; check_packed
  62 checks, 0 failed).
- `work/critter-escape-rules-8` read: it holds only a handoff note, so there is nothing to build on.
- "Before" numbers on an untouched copy (`burrow/rules8b/run_before/`): rules_fair 480; ten sims, ten home each; the stair cells of
  every demo hashed; the five sweeps are running.
- The causes:
  1. The Tunnel on a stair (table: 26 right, 161 refused, 14 slivers of 201, as the checker had it). The builder stops when its next
     piece has no room, so a stair that ends against a wall nearly always stops short of it by a crack of 1 to 10 units. The
     rules see a drop there and say "No wall ahead to tunnel."
  2. Fuzz game 5900532 is real and is the same root as the 14 slivers: `tunnel()` looks for a floor in one place, ten units under
     the feet. Under a stair (5 thick) that is air, so a tunnel begun on a stair ends after one step; the next lemming's at the
     same place removes nothing at all.
  3. The fuzz check (game 1700358, still failing on today's level) charges a cut to every digger near by.
  4. The stair begun at the brink: Level 7 from x 356.0, Level 9 from x 239.0 (1 home), one or two empty columns at its foot.

## Not done
- The four changes themselves, each its own commit with its checks, and the one set of proofs after them; the Opus check.

## Checked (what, how, by whom, the numbers)
Nothing of the changes yet.

## Not checked
Everything.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Nothing yet.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.

## What I decided, and why
- The repository was attached to this run already (the add_repo tool is not offered here); clone and push work, so I went on.
- My commits carry the co-author line but no link to this chat: the repository is public and the task says no private link
  ever goes into it.
- Note for whoever uses `check4/fine.mjs`: it never ends if its last x is past the place where the walker drowns (357.9 on Level 7,
  240.9 on Level 9).
