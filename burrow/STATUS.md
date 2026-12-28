# Burrow: status

Last updated: 2026-12-28

## What it is

A phone-first puzzle game for the family site. A crowd of lifelike lemmings walks blindly through a snow-burrow world shown as a cutaway, and the player hands out jobs so that enough of them reach the exit. It is an original game. "Burrow" is the working title and James has not confirmed it yet.

## Decisions so far

- Look: the cutaway burrow (look A of the first three mock-ups), now in a snow and tundra setting.
- Cast: the Norway lemming, the real animal, rendered photoreal. Rabbit variants are parked.
- Jobs, with our own names: Guard, Dig, Tunnel, Slant, Climb, Glide, Build. A timed-blast eighth job is proposed and not decided.
- V1: one playable level first, solver-checked levels with three medals, rewind, slow-time touch controls, a field-guide card per animal, original sound, offline play.
- V2: two-player co-op and the level editor. Daily level and replay races probably V2 as well.
- Nothing has been committed to `main`. James reviews mock-ups first.

## Where the work stands

- Level renderer: working test harness with three worlds and several casts (`toolkit/photoreal`).
- Lemming: rebuilt on a skeleton (`toolkit/blend/rig.py`, `lemming2.py`). It has real legs and feet, a trot gait with planted feet, a coat matched to photos, and snow that carries its footprints. The first version (`lemming.py`) had no real legs and a coat pattern built from memory.
- Walk sprites are baked: twelve side-view frames with fur that holds still (`sprites/lemming-walk-sheet-12x384.png`, six columns by two rows, 384 by 246 each, feet on row 172). Mock-ups 10 and 11 show them composited into the snow level.
- Game-screen visual (mock-ups 12 and 13, also on the design canvas "Burrow — look and feel mockups"): whole level at phone size and a zoomed-in view, with the top bar, counters, hint line and seven-job tray. Walking is the only real pose; the faller, glider and stair-climbers are the walk sprite reused. Waiting on James's feedback before engine work.
- The rump was too long (hind legs too far forward, rear fur combed straight back). Fixed 2026-12-28: shorter rump, hips and hind feet further back, rear fur combed down. Mock-ups 05 to 11 predate the fix.
- Still to do on the lemming: the other job poses (dig, climb, build, glide, guard, fall), a mirrored-light set for walking left, and a check of the gait against slow-motion footage.
- Still to do on the game: the real-time engine for one playable level (sprites as textured quads, terrain that can be dug and built, touch controls), then the solver bot.
- Reference notes: `reference/norway-lemming.md`.
- Mock-ups shown so far: `mocks/`.

## Difficulty notes

Difficulty is James's main concern. From research on how the classic crowd-puzzle games build it:

- Difficulty comes from five dials: the obstacles, which jobs are available, the time limit, the release rate, and the share that must be saved.
- Early levels hand out plenty of every job. Later ones remove the slack until each job is needed exactly once.
- A strong trick is to reuse an earlier map with tighter limits, so the player has to find a second, harder solution.
- The best hard levels offer several plausible plans and one scarce builder. The hardest classic levels lean on pixel-exact placement, which is a poor fit for touch screens, so we avoid it.
- Target 3 to 6 minutes for a solved level. Every level is proven solvable by the solver bot before it ships.

## Open items (James's call)

- Is "Burrow" the name?
- Add the timed-blast job?
- Go-ahead to build the playable level and push it to a `burrow/` folder on `main`.
