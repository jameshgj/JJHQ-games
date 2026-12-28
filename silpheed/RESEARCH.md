# Starskull research — Silpheed (1986) sources & fidelity decisions

Researched 27 Dec 2026 for the coming-soon rebuild. Nothing below is guessed:
every mechanic in the game traces to a source here, or is listed under
"Adaptations" as a deliberate JJHQ change. The Sega CD remake (1993) is a
different game (SA-77, 11 stages, optional weapons) — its features were
checked and deliberately NOT used, except where noted.

## Sources

1. Sierra On-Line manual (1989 DOS/IIGS, translated from the Japanese manual;
   Game Arts ©1989) — primary source for story, areas, items, weapons,
   tenders, key commands, ship/enemy roster:
   https://archive.org/download/Silpheed_-_Manual/Silpheed_-_Manual.pdf
   (mirror: https://mocagh.org/sierra/silpheed-manual.pdf)
2. PixelatedArcade overview (20 levels, weapons, power-ups, four area types,
   music/sound hardware, credits):
   https://www.pixelatedarcade.com/games/silpheed
3. "Silpheed: Superdogfighter" walkthrough/FAQ (Billy Lee, 2000) — per-area
   boss/half-boss/tender/special table, boss attack descriptions, controls:
   https://coregamers.com/walkthrough/silpheed-superdogfighter
4. Wikipedia — release dates (PC-8801, 5 Dec 1986), designers/composers,
   SA-08 vs Sega CD SA-77 distinction, reception:
   https://en.wikipedia.org/wiki/Silpheed
5. MobyGames — PC-88 credits: music #1–#4 Mecano Associates (Fumihito
   Kasatani, Nobuyuki Aoshima), #5–#12 Game Arts staff (Hiromi Ohba, Hibiki
   Godai); Roland MT-32 / Game Blaster support; SFX via internal speaker:
   https://www.mobygames.com/game/167/silpheed/
6. SierraVault — Xacalite opening taunt wording, voice cast, 20 areas +
   Gloire, sectional damage:
   https://mirror.sierravault.net/1988-silpheed
7. Nintendo EGGCONSOLE listing — 20 areas, score-based weapon additions,
   large end-of-area enemies (ring lasers, laser reflection):
   https://www.nintendo.com/en-gb/Games/Nintendo-Switch-download-software/EGGCONSOLE-SILPHEED-PC-8801mkIISR-2502979.html
8. Sega CD manual via ManualsLib — checked only to exclude: Normal/Hard,
   Music/Sound Test, ship-control remapping and optional weapons
   (Graviton/EM/Photon/Anti-Matter) are 1993 remake features, not 1986:
   https://www.manualslib.com/manual/4343253/Sega-Silpheed.html?page=7

## What the sources establish (and the game implements)

- **Premise**: year 3032, alien craft found beyond Pluto; Xacalite seized
  the battleship GLOIRE; supercomputer YGGDRASSIL sends the SA-08 Silpheed
  prototype alone (manual §story; PixelatedArcade). Opening taunt quoted in
  the briefing (SierraVault).
- **Structure**: Introduction graphics → demonstration → gameplay (manual).
  Starskull: animated entry (skull/ship demo art) → briefing → play.
- **Levels**: 20 battle areas in sequence + final battle with GLOIRE
  (manual "Battle Areas Defined"). Exact type sequence implemented:
  1 Space, 2 Space, 3 Above Planet, 4 Fortress, 5 Space, 6 Asteroids
  (Double Star cartoon), 7 Fortress, 8 Above Planet, 9 Space, 10 Space,
  11 Asteroids (Landing Base cartoon), 12 Above Planet, 13 Fortress,
  14 Space, 15 Space, 16 Above Planet (Jupiter cartoon), 17 Asteroids,
  18 Fortress, 19 Space, 20 Battle with 5 big enemies, then Gloire.
  (Fix vs previous build: Area 14 is Space, not Asteroid.)
- **Four area types**: Space (mid-sized battleships, items), Above Planet
  (no power-up items), Fortress (Robayan destroyers stored inside, walls
  fatal), Asteroid Belt (fast asteroids + guided satellite armour) (manual).
- **Bosses per area** (walkthrough table, implemented incl. half-bosses and
  the Area 10 triple / Area 20 five-boss sequence):
  1 Olleyus · 2 half Robayon 1, Robayon 2 · 3 Olleyus · 4 half Robayon 1,
  Robayon 3 · 5 Robayon 4 · 6 Robayon 5 · 7 half Robayon 1, Gerdi 1 ·
  8 Gerdi 2 · 9 Robayon 3 · 10 half Olleyus, Robayon 2 → 3 → Gleynius 1 ·
  11 Gerdi 1 · 12 Gerdi 2 · 13 half Robayon 1, Gleynius 1 · 14 Robayon 5 ·
  15 Robayon 4 · 16 Gleynius 2 · 17 Gerdi 3 · 18 half Robayon 1,
  Gleynius 1 · 19 Gerdi 1 · 20 Olleyus, Gleynius 2, Robayon 5, Gleynius 1,
  Gerdi 1 · 21 Gloire.
- **Boss attacks** (walkthrough): Olleyus orbiting satellites reflect the
  Laser Cannon and it launches small satellites; Robayon types fire
  parallel spikes (2, then 3), destructible rings (type 3), combined
  patterns (type 5); Gerdi 1 exhaust blast, Gerdi 2 homing missiles,
  Gerdi 3 launches ships; Gleynius 1 two rotating laser satellites,
  Gleynius 2 homing mines; Gloire lasers + dense dots, aim for the middle.
  All implemented in kind (Gloire's eye-bar beam is the JJHQ skull reading
  of its laser attack, telegraphed before firing).
- **Tenders**: after each area, automatic landing; small WOLF = body
  servicing + 3 shield levels, large VINCE = body servicing + items
  (Automatic Fire, Speed Up) + all shield levels (manual). Tender per area
  from the walkthrough table (Vince after 2, 7, 11, 15, 19; none after 20).
  Weapon Select Mode on the tender: left and right weapons chosen
  separately (manual).
- **Weapons** (manual): Forward Beam (always available), Phalanx Beam
  (5 forward + 2 side), V-Beam (2 per side in a V), Laser Cannon (forward,
  less accurate, much more destructive, reflected by some enemies),
  Auto-Aiming (finds targets; weak in asteroid belts; walkthrough adds:
  only locks targets on its own side). Start: Forward Beam on BOTH wings
  (PixelatedArcade: "Initially, only the forward beam weapon is available"
  and two weapons are selected, one per side — the twin/double barrel is
  the original starting armament, not an unlock). A new weapon every
  50,000 points (manual: "an additional weapon will be added to the left
  or right side") — i.e. each 50,000 adds the next weapon to ONE wing;
  100,000 before both wings can carry it (contemporary review confirms).
  Implemented as 8 unlock steps shared across both wings, allocated at
  the tender; JJHQ score values scaled so unlocks land at a family pace.
  Crossing a 50,000 threshold announces the earned weapon at the top of
  the screen; capsule pickups likewise flash name + effect at the top
  (the centre banner sat under the flying thumb — James, 28 Dec).
- **Items from Golans** (manual): W Weapon Power Up, S Speed Up,
  F Automatic Fire, B Set Barrier (projectiles only, not collisions),
  A Asteroid Belt (3 orbiting asteroids), D Destroy (all on screen),
  H Shield Advance, I Invincible (message when it ends), N Bonus Score,
  R All Repair (except S/F/B). Red Golans shot open; asteroids resemble
  Golans (manual warning). Special-item areas per walkthrough (W in
  1/11/14/15/17/19, A in 2/5, B in 9/17).
- **Damage model**: shields deplete per hit; then sectional body damage
  (weapon/engine), three body hits = explosion (manual; PixelatedArcade).
  Implemented: shield 6 → left wing → right wing → engines → down.
- **Menus/settings/controls** (manual key commands): F1 mute song,
  F2 mute weapon-firing sound (separate toggles — implemented as separate
  Music / Sound-effects settings and live F1/F2 keys), Esc pause,
  F9 last level, F10 highest level (implemented as Continue last /
  furthest), arrows/keypad move, space fire, Shift+X exit, Enter skips
  intro/demo and restarts at Area 1 from Game Over. Progress auto-saved;
  continue from last or highest level (PixelatedArcade).
- **Music/sound**: 12 music tracks credited (MobyGames PC-88 credits);
  music was a selling point, hardware-dependent (MT-32, Game Blaster,
  FM), SFX comparatively simple via internal speaker (PixelatedArcade,
  MobyGames, Compute! review via Wikipedia). Starskull: original FM-style
  synth themes per area type + boss + final (not the copyrighted score),
  separate music/SFX switches, measured levels.
- **Enemy roster names** (manual): Robayon destroyer, Olleyus light
  cruiser, Gloire battleship; Kaile, Gilan, Nazalys, Gonolsu, Dagar,
  Vennon, Pluoa, Atolatal, Angus, Boardean, Buluouwa, Talles, Feizel —
  used for the small-enemy designs (dart=Kaile, scout=Gilan,
  satellite=Gonolsu, missile=Nazalys, heavy=Boardean, fighter=Angus).

## Adaptations (deliberate, not claimed as original)

- Touch drag movement + on-screen FIRE button. Fire is MANUAL per tap,
  as the original (space / joystick button per shot; manual §key commands,
  PixelatedArcade: "(F) Automatic Fire: allows weapons to be fired at a
  rapid rate by holding down the fire button"; walkthrough: F "makes it so
  you don't have to keep pressing the fire button repeatedly"). Only with
  the F item (or Vince tender) does holding FIRE repeat. Forward Beam is
  one shot per wing; Phalanx rate slower than other weapons
  (PixelatedArcade). Rechecked 27 Dec 2026 after James flagged auto-fire
  and excess firepower: volley rate, bolt speed, enemy speed/density and
  area duration pulled back; then 28 Dec James found the opening slow/
  boring, so early pace was raised again toward the original's described
  character (PixelatedArcade: enemies "attack constantly"; contemporary
  review: "fast and furious", enemies "number in the thousands"): first
  wave 0.35s, wave interval ~2.4s in Area 1 (was ~3.4s), wave phases
  36–44s (was 46–56s), enemy/bolt/scroll speeds +15–25%, volley cooldown
  0.24s (Phalanx 0.36s, still slower per PixelatedArcade). Exact original
  rates are not in the sources, so values are in-kind, not transcribed.
  Phone default is now auto-fire while the flying finger is down
  (hold-FIRE and original tap-per-shot remain in Settings) — a JJHQ
  touch adaptation, not claimed as original.
- No optional-weapon/bomb button: that system is Sega CD (1993), removed
  from the previous build for 1986 fidelity.
- Enemy/boss HP softened for family play; score values scaled up.
- Gloire drawn as the triangulated skull with red eye-bar per James's
  approved mock direction; the original Gloire is a battleship. Art is
  original procedural mesh — the mock image is not embedded or traced.
- HUD right rail, segmented boss bar and grid floor follow the mock.
- Name/profile from the JJHQ homepage; local best only while coming soon
  (no shared leaderboard until release, per collection rules).

## Unverified / not claimed

- Exact PC-88 (1986) on-screen menu layout: sources describe the DOS/IIGS
  manual flow; no PC-88 menu screenshots were verified, so menus follow
  the documented functions, not a claimed pixel replica.
- Original track-by-track music assignment to areas is not documented in
  the sources above; themes are original compositions in period style.
- Boss HP/score values of the original are not in the sources; ours are
  tuned, not transcribed.
