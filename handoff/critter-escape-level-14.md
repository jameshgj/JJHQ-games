# Critter Escape: Level 14, "The Scout" (`the-scout`), queue job L14
NOT READY (in hand since 1 Jan 11:45 Pacific: the shape stands and the Build is fair everywhere; the sweep, the points a to e, the solver, the fuzz and the independent check are still to come)

## For Levels 18, 19 and 20, which reuse this idea (numbers proven so far, all in `burrow/levels11-tools/14/gen14.py`)
- The fall at the lip is about 196 units (deadly over 175). A stair laid under it catches the band after 95 to 170.
- What makes the Build fair from everywhere: the scout lands at the foot of a slope of STONE that climbs away from the lip (0.62 up per unit along, 95 wide, steep for its first 12 units). Going up it, every Build is refused ("No room to build here.") because the slope is in the way; coming back down, every Build crosses. At the foot, within 12 units of the cave's edge, it is refused again.
- The cave's edge stands 42 above the foot and is ice: nobody gets in without the stair, and a Tunnel given too early is refused and kept.
- Up on the run the roof is 20 above the floor (a lemming needs 17, the first twig 21): every Build there is refused and kept.

## Done
- The shape (`blueprint.json`, built by `gen14.py`).
## Not done
- Everything else of "Step L".
(1 Jan, 12:45: the shape is final unless a check breaks it; a Sonnet helper is measuring, brief `burrow/levels11-tools/14/BRIEF-measure.md`.)
