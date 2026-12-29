# Live game audit: `silpheed/index.html` ("Starskull")

Checked so far: the damage ladder in section 3, by the game chat reading `hurtShip` (line 955 of the live file): barrier, six shield steps, left wing, right wing, engines, death. Everything else is one helper's reading of the code.

v459 (`e6393e3`, 2026-12-28). Code read only.

## 1. View and controls
- Flat top-down, fixed camera, full screen; only `G.shake` moves it.
- Touch is relative drag: the ship moves 1:1 with the thumb's delta and never jumps to it. Gain 1.18 with Speed Up, 0.8 with engine damage. No touch speed limit. Bank `tilt` is clamped to ±0.34 rad.
- Keys: arrows/WASD 338 px/s (440 fast, 195 damaged).
- Play area: x 26 to W−26, y 46 to H−112.
- Fire modes: auto while the finger is down (default), hold FIRE, tap. Lifting pauses after 0.4 s.

## 2. Ship
- Photo sprite, 81 px wide (104 px at W≥700).
- Hit shape `SHIP_HIT_POLY`: 19-point silhouette at 0.94 scale, rotates with tilt, swept against bullets (`shipHitSegment`).
- Parts: left wing, right wing, engines. One life. Shield 6.

## 3. Damage (`hurtShip`)
- Sources: enemy bullets, ramming enemies or rocks, boss body, boss beams, fortress gates. No terrain: fortress walls are scenery.
- Every hit costs one step, wherever it lands: 6 shield levels, then LEFT wing, RIGHT wing, engines, then death. Ten hits.
- 1.15 s invulnerability after a hit. A barrier absorbs one hit.
- Wing lost: that wing's gun stops (both lost: one centre forward gun) and Rapid Fire is lost. Engines: slower, Speed Up lost.
- On the ship: `paintShipDamage` turns the blue sprite red piece by piece, one piece per step (`SHIP_PIECES`: wingtips, wings, hull, fuselage, spine). The order is fixed, so the red does NOT show which wing is broken or where the hit landed. Engine damage turns exhaust red. Also red solid flash for 0.35 s, green glow fading with shield (flickers at ≤25%).
- HUD: same red painting on a small ship icon.
- Messages (centre banner): "SHIELD n", "LEFT WING DAMAGED!", "RIGHT WING DAMAGED!", "ENGINES DAMAGED!", "BARRIER DOWN", "GATE CRUSH!". Only the gate message names the cause.
- Repair: capsule H fixes one thing (left wing, right wing, engine, else +1 shield). R fixes all. Tender Wolf: +3 shield and all parts. Vince: everything.

## 4. HUD (`drawHUD`)
- Bottom band (86 px, 96 wide screens), two red-bordered boxes:
  - Left: SCORE, AREA, shield icon filling to level with "SHIELD FULL" or "n / 6" (green, amber, red), violet barrier hex.
  - Right: ship damage icon, left and right weapon icons, active pick-up icons with counts, five build-stage pips.
- Boss: vertical "HULL" rail on the far left with name, percentage, dots at 66% and 33% (`drawBossHealth`).
- Top: gear (left), home (right), pick-up label below them (`#pickup`, 2.2 s, icon, name, effect, no box).
- Centre (53% height): `#banner` messages. Blinking "WARNING" at boss arrival.
- Health rings on hangars, gate cores, boss parts.

## 5. Weapons and upgrades
- `WEAPONS`, per wing. Base damage 1, cooldown 0.24 s.

- Forward: one bolt. Phalanx: five forward, one sideways, 0.4 each, cooldown 0.36 s. V-Beam: two, 0.7 each. Laser: piercing, 1.6, short, one boss hit per bolt. Auto-Aim: homes on its side.
- One unlock step per 50,000 points, max 8. Both wings share the steps; chosen only at the tender.
- Weapon Power: +25% each, max 3. Rapid Fire: cooldown ×0.75.
- Build stage 0–4 (`earnedStage`): Basic, Charged, Wing Refit, Twin Epic, Final Form. Mostly visual; stage 4 bolts pierce up to 3.

## 6. Pick-ups (`applyCapsule`)
Icons in glowing pods, 114 px/s. Dropped only by red "Golan" crystal rocks; never on planet areas. Each gives 112 points plus: W power; S speed; F rapid fire; H repair; R full repair; B barrier; A three orbiting guard rocks, 30 s; I invincible 8 s; D destroy everything small and 12 boss damage; N 2,250 bonus. An area's special (W, A or B) comes from its first Golan.

## 7. Enemies (`mkE`, `update`)
d = 1.15 + 0.13 × (area − 1). HP scales by √d (not darts). Score shown before the ×0.45 `SCORE_SCALE`. Shot interval rnd(1.9–3.0)/√d. All bank.

| Kind | HP / score | Movement | Fire |
|---|---|---|---|
| dart | 1 / 500 | down 140+32d, weaves sin(2.4t)·64 | none (rams) |
| sine | 2 / 750 | from a side, 112+22d, bobbing | aimed, 162+14d |
| diver | 2 / 1000 | down 90; below 30% height homes at 118 and accelerates | aimed |
| orbiter | 4 / 2500 | down 54, sways sin(1.6t)·104; 3 orbiting rocks | 6-way spinning ring, 124 |
| tetra | 2 / 1500 | down 122, fast weave sin(4t)·70 | aimed |
| carrier | 7 / 5000 | down 42; hangar (9 HP, +3500) launches darts 0.85/s | none |
| tank | 6 / 3500 | down 82 | aimed plus straight, 245 |
| turret | 6 / 3000 | down 34 | aimed, 255, every 1.5–2.2/√d |
| missile | 1 / 1250 | from BELOW, up 305, homes 96 | none |

Lasers do ×1.8 to tanks and turrets. Likely bug: turrets are removed at y>H−96, so the low one lives about 1.8 s.

Hazards: rocks (3 HP; big ones 9, split into three, 55% hide a Golan). Gates fall at 58 px/s, gap 150 closing to 74; shoot the core or thread it. Warps: 0.85 s ring telegraph below you, then enemies appear.

## 8. Bosses (`updateBoss`)
- Phases at 66% and 33%: faster, wider sway, satellites restored.
- Off-core-lane hull hits do 0.55×. Parts and satellites absorb shots; a broken part does 85% of its HP to the boss.
- **Olleyus:** dives lower periodically; three reflecting satellites (laser ×0.25) fire downward; aimed fan from phase 2; crossfire.
- **Robayon:** fan of 1+variant+phase shots; phase 2+ 18-shot ring with a gap. Two ring parts.
- **Gerdi:** by variant, flame spread, divers or darts; sweeping exhaust beam; two hangar parts.
- **Gleynius:** two satellites firing fast lasers; phase 2+ swept beam; variant 2 mines; two mine pods.
- **Gloire:** 1050 HP. Core takes 18% until four turrets (95 HP) die; two hangars. Crossing turret beams, then twin eye beams or ring with rotating gap, then exposed core. 4.5 s breakup, tap to skip.
- Beams warn with a dashed line for about 0.6 s. Half-bosses (~112 HP) arrive at 48% of an area.

## 9. Levels
- 21 `AREAS`: space, planet, fortress, asteroid; area 10 has three bosses, 20 has five, 21 Gloire.
- Waves last 44 s (planet 36, asteroid 40), one every about 2.55−0.16d s (min 1.55), random; then boss. A tender docks between areas.
- Death: "SA-08 DOWN"; retry the furthest area with score, one stage lower, Weapon Power reduced, Speed/Rapid cleared. Area is the only checkpoint. Win: Gloire.

## 10. Scoring
No combos, no extra lives. Area clear 2500×area (scaled). Boss kills add 10,200+1350×area, half 4,500, Gloire 45,000. Best score, furthest area and loadout saved in `localStorage`.

## 11. Sound
WebAudio synthesis, no files. Original FM-rock themes (`THEMES`: title, space, planet, fortress, asteroid, boss, gloire) with bass, arpeggio, pads, drums, delay, reverb; boss music intensifies by phase and strips to drums and choir in Gloire's last 10%. Effects (`sfx`): shoot, stageUp, part, charge, eshoot, boom, hit, power, alarm, beam, dock, ui, taunt, reflect, tick.

## 12. Feel
Screen shake (hit 9, boss 16, Gloire 18), white flash, particles, hit flashes and ticks, engine glow, telegraphs, thumb tether, villain taunt. No slow motion or haptics.

## 13. Latest changes (2026-12-28)
v459 build stages, Gloire finale, area set pieces, boss parts, new music. v458 silhouette hitbox. v457 hull rail, boss rebalance. v453 shield icon and glow. v451 unboxed pick-up text. Earlier: blue-to-red damage, auto-fire.

## 14. Keep
1. Lost wing loses its gun; broken engine slows you.
2. Damage shown on craft and HUD (make it positional).
3. Silhouette hitbox.
4. One-thumb relative drag, auto-fire, lift to pause.
5. Shield icon, number and ship glow.
6. Telegraphed attacks with gaps.
7. Breakable boss parts, phases, hull rail.
8. Pick-ups announced at top.
9. Visible cannon build carried forward.
10. Music following place and boss phase.

## 15. Questions for the owner
1. Should damage land on the part actually hit?
2. Keep a shield buffer before parts break?
3. Barrier text says "not crashes" but blocks them. Which?
4. Walls are scenery here. Should a canyon wing clip break that wing?
5. Should some stages still offer no repairs?
6. Is the bottom two-box HUD the one you want back?
7. Keep tender docking and per-wing weapons?
8. Keep the 1986 names and bosses, or only mechanics?
