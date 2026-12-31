# Critter Escape: rules 8b (four small things in one pass)
NOT READY
Work in hand (31 Dec, started 13:02 Pacific by the hourly queue chat, queue row R8b). This chat is alive. Three of the four changes are built,
looked at by the lead of the job and committed one by one; the fourth (the Tunnel at the wall a stair leads to) and a small one that the
mended fuzz check asked for are being built now. While helpers work, their files as they stand go into `burrow/rules8b/wip/` every 25 minutes.

## Done
- Queue row R8b marked `taken` on `studio` (that one line; nothing else pushed there). Setup READY in 43 s.
- `work/critter-escape-rules-8` read: it holds only a handoff note, so there was nothing to build on.
- "Before" numbers on an untouched copy (`burrow/rules8b/run_before/`): rules_fair 480; ten sims, ten home each; the stair cells of every
  demo hashed; the five sweeps.
- 1 of 4, the fuzz check's bookkeeping (thing 3 of Step 1b): commit "Rules 8b, 1 of 4".
- 2 of 4, a stair or a thin floor is a floor to a tunneller (thing 2 of Step 1b, and the 14 slivers of thing 1): "2 of 4". 26 checks, 13 fail before.
- 3 of 4, a stair begun at the brink joins the ground its builder stands on (Step 1c): "3 of 4". 48 checks, 32 fail before.

## Not done
- 4 of 4, the Tunnel at the wall a stair leads to (the rest of thing 1): being built (`burrow/rules8b/BRIEF-C-stair.md`).
- A job that ends having taken nothing, because another lemming had the ground first, is given back: being built (`BRIEF-A2-giveback.md`). The
  mended fuzz check found it (about 1.5 games in 100; the old check hid it); it gets a commit of its own.
- The one set of proofs on the rules with everything in, and the Opus check.

## Checked (what, how, by whom, the numbers)
Each change by its builder (Sonnet) and its diff read by the lead of this job; 554 checks pass with the three joined. Not yet by an Opus helper.

## Not checked
The sweeps after; the fuzz on the seeds of the brief; the browser.

## For the lead (what to merge: the files; anything to look at by eye, with paths)
Not yet: wait for READY.

## For James (only what truly needs his decision; the lead asks him once)
Nothing.

## Tools added
None.
