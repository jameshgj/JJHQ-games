# Nerf (Projector Nerf Targets): brief

2026-12-30. Stage: feasibility. A prototype is on `main` in `nerf/`, tile marked "coming soon". No game code changed yet.

## Decided by James
- Feasibility first, before any building (29 Dec).
- Targets: "bottles on a wall" at least, with ideally instant feedback on a hit (30 Dec).
- Agreed test: about 20 real shots filmed at 60 fps in a dim room, HY300-class projector running Whale OS.
- About half a second of lag "doesn't look too bad" (30 Dec, from the mock-up). He wants targets whose reaction suits the lag; his own idea: a critter that wobbles, then falls.
- Focus on foam darts for now (30 Dec). Interested in a real app for kids later; it would need its own name.

## Parked for a later version (30 Dec)
Wii remote as the gun: James has a Wii he could fetch. A Mayflash DolphinBar turns the remote into a USB mouse, and the trigger is a left click, so the mock-up should work with it as it is. Try the bar in the projector's own USB port with its browser first (untested); otherwise a laptop by HDMI. Laser options looked at: most toy "laser" guns are infrared with no visible dot; the visible ones found are pistol trainers for adults.

## Found
- The live detector marks the biggest change, not the impact, and rejects many falling darts as shadows. Simulated Elite darts at 60 fps: 66% registered, 26% within 21 cm.
- Proposed: impact = the frame where the changed area is most compact, within 150 ms of first sight. Same simulation: 100% and 100% (80 shots), 30 fps 99% and 96%. Tuned on that simulation, so a best case. A second reviewer expects about 85% registered and 55% within 20 cm in a real room.
- Not tested: camera staying live while AirPlay mirrors, auto exposure, projector flicker, player shadows.
- Lag: an HY300 was measured by a reviewer at almost 200 ms (thesmarthomehookup.com, sub-$100 projectors, 2024). Mirroring adds more. Idea, untried: play the smash from the phone on the sound of the dart landing, picture following.
- Keep the backdrop pale and still between shots: the camera relies on it.

## Ideas offered 30 Dec
In `mocks/02-delayed-reactions.html` at James's request, for him to choose from: critters and bottles, grumpy monster, cracking egg.

Delayed-reaction targets: wobbling critter, leaning bottle or stack, fuse, creature that gets cross, cracking ice or egg, sleeper that wakes. Rule for all: a sound at once if possible, a slow build, a big finish, then a still wall before the next shot.

## Queue
1. Real clip from James (needs James). Run both methods on it. Go if the new method places 8 in 10 shots.
2. James's pick from `mocks/02-delayed-reactions.html` (needs James).
3. If go: replace the detector, measure real lag, then the bottle level.

`sim/sim.js` is the simulation.
