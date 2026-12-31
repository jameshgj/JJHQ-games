# Top-down shooters: what the traditional approach asks for

Read on the web by the main chat on 30 Dec 2026, before the top-down build (command centre rule 2). Everything here is in our own words. These games are studied for how they play; nothing of theirs is copied.

How each source was read: "full" means the page itself was read; "excerpt" means only the search engine's excerpt of it was read, so treat those lines as leads.

## The 1986 game and its view

- The field is seen at a slant: things shrink toward the top of the picture and close in on a point at the horizon, and every craft is made of flat-shaded polygons, so it reads as 3D. (HG101, full)
- The ship moves about the lower part of the field while the level flies on; one description gives it the bottom two thirds. (Pixelated Arcade, excerpt)
- Where it was hard: a reviewer found that staying low works best, that moving up the field makes the ship's movement erratic and aiming hard, and that the slanted view makes depth and aim hard to judge. (HG101, full)
- Enemies come in formations and fly manoeuvres (HG101, full; Codex Gamicus, excerpt). A later game in the series pays a combo for wiping out a tight cluster, and has bosses half way and at the end. (GameSpot, excerpt)
- Damage: a shield drains first. Then hits break parts off: one wing's weapon, then the other's, then the thrusters, then the ship. Weapons are fitted to each wing separately. The reviewer calls the damage model one of its best ideas. (HG101, full)
- Weak points the reviewer names: very few enemy kinds, bosses that are bigger copies of ordinary enemies, and stage types that repeat. (HG101, full)

## Touch on a phone

- Touch anywhere and drag; the ship goes the way the finger goes. One developer chose this over a ship that sits under the finger because the finger would hide the ship, and turned the guns on for good. (Sleigh's Invaders devlog, excerpt)
- A developer who had played more than twenty phone shooters found relative control the best of what exists. (shmups forum, excerpt)
- Praise for one phone shooter's control: the ship travels the same distance the finger travels. (libretro forum, excerpt)
- A designer's rule: do not ask a thumb for several things at once. If dodging is the point, fire for the player and let the play be the balance between attacking and avoiding. (Mobile Free to Play, excerpt)

## How waves are built

- An enemy's time on screen has three parts: arriving, acting, leaving. Movement kinds: straight, sine, zigzag, dash, straight at the player. Shot kinds: straight, aimed at the player, sprayed. (Nexus Rex, excerpt)
- One focus for a level. Open with a wave that is easy but interesting. Build by adding numbers and variations, not new ideas. A mid-boss about half way, once the player has the idea. After it, combine. A calmer stretch before the boss. The boss sums the level up, in phases that get harder. (Game Developer, full)
- Alternate pressure (many fast enemies) with calm (fewer, bigger ones). Each wave is a small puzzle with a clean answer and follows from the one before. Keep the player busy with weak enemies in the gaps. Never fill the picture so that no way through is left. Shots are bright and stand out. Scenery must not look like an enemy or an obstacle. Show what cannot be destroyed. (Game Developer, full)
- Unread lead (the document would not open; search excerpt only): enemy shots are drawn over everything, the player's shots included, smaller over bigger; waves overlap, so a player who clears the picture fast is rewarded; enemies stay and fire for a while before leaving, so the player has to act; enemies get time to arrive before they can be shot down. (Game Developers Guide to Shoot 'em ups)

## What follows for our build (decided by the game chat; James judges it in play)

1. The thumb drags the ship from anywhere on the glass, the same distance as the finger, and the guns fire by themselves.
2. The slanted view is the known weak spot of this kind of game, so aim gets help: a line on the ground that shows where the shots go, generous hit shapes on enemies, and enemies that come to the part of the field where they can be hit.
3. The ship's box is the lower part of the picture, but deep enough to fly forward into the fight, which James asked for on the 28 Dec build.
4. A level has one idea. Level one: break a formation before it fires, and the whole flight downed pays (a chain, and a capsule from the leader).
5. The level is paced like the plan above: an easy opener, a build, a heavier enemy half way, combinations, a breather with repair, then the skull in three phases.
6. Enemies arrive, hold and fire, then leave. Their shots are slow, bright and drawn on top, and every volley leaves a lane two ships wide.
7. The damage model the reviewer liked is already ours: shield, then parts.
8. The named weak point, few enemy kinds, is ours too for now: one scout model in several roles. More kinds need new models (mock-up 16 is parked with the chase game). Noted for James.

## Sources

- HG101, "Silpheed": https://www.hardcoregaming101.net/silpheed/ (full)
- Game Developer, "Designing smart, meaningful SHMUPs": https://gamedeveloper.com/design/designing-smart-meaningful-shmups (full)
- Pixelated Arcade, "Silpheed": https://www.pixelatedarcade.com/games/silpheed (excerpt)
- Codex Gamicus, "Silpheed": https://gamicus.fandom.com/wiki/Silpheed (excerpt)
- GameSpot, review of Silpheed: The Lost Planet: https://www.gamespot.com/reviews/silpheed-the-lost-planet-import-review/1900-2638293/ (excerpt)
- Sleigh's Invaders devlog, "Mobile Controls & Auto-Fire": https://loubagel.itch.io/sleigh-invaders/devlog/853500/mobile-controls-auto-fire (excerpt)
- shmups forum, "Best shmup control for iOS / Touch Screens?": https://shmups.system11.org/viewtopic.php?p=964261 (excerpt)
- libretro forum, on one phone shooter's touch control: https://forums.libretro.com/t/is-it-possile-for-true-touch-controls-to-be-implemented/12011 (excerpt)
- Mobile Free to Play, "Touch Control Design: Less (Control) is More": https://mobilefreetoplay.com/?p=125 (excerpt)
- Nexus Rex, "Enemy Design in Shmups": https://nexusrexdev.github.io/gamedevcorner/analysis/2023/07/19/enemy-design-shmups.html (excerpt)
- "The Game Developers Guide to Shoot 'em ups" (community document; unread lead): https://docs.google.com/document/d/1TZ7UIZTUeQjVwcPiGYbotG4FOLZQbC-ykNf23zEeKWM
