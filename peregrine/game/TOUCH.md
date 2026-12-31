# Peregrine: how touches, the pause screen and restarts must behave

Written by the game chat on 2026-12-30 from the design, not from the code. It is the yardstick for `../tests/messy_test.mjs`, which a helper writes from this page alone, without reading the game's code (the studio's pattern: spec, builder, independent tester, then the manager's own look). Where the page does something else, either the page or this file is wrong, and the tester reports both kinds.

## Flying

- F1. One finger anywhere on the picture steers. The finger moves the aim mark, the ring drawn ahead of the ship, across the picture by as far as the finger moves and never to where the finger is: putting a finger down moves nothing. The ship follows the mark: it flies toward the mark's side and height and points its nose at it. (Round 5: before, the finger moved the ship itself.)
- F2. Lifting the finger leaves the mark and the ship where they are. A finger held still gives a mark that keeps its place on the picture and a ship that keeps its place under it: no drift and no wobble. The canyon may turn under them. Only a wall or ceiling limit may push the mark, and then by the least needed.
- F3. Left and right move the mark and the ship left and right; up the screen climbs, down the screen dives. The whole ship and the mark stay on the screen, and the ship inside the canyon, whatever the finger does, including a drag that runs off the edge of the screen.
- F4. A second finger, held anywhere, rolls the ship onto its side for as long as it is held. Lifting it levels the ship within a second. On its side the ship keeps itself clear of the ground and never digs a wing in by itself: it rises as it rolls to make room for the wing and settles back as it levels, and any sinking on its side stops at that height. Held there with still fingers it does not move sideways.
- F5. Fingers may come and go in any order, and the ship never jumps when one goes down or comes up. The rule: of the fingers on the picture, the one that has been down longest steers, and the roll is on for as long as two or more are down. So if the first finger lifts while a second is still down, the roll ends and that finger steers from where the ship is. A third finger changes nothing while two others are down. The same holds straight after RESUME, START AGAIN and FLY AGAIN: fingers still on the picture keep their places. A finger first put down on a panel or a button is not on the picture, even after the panel has closed.
- F6. A touch the system takes away (`pointercancel`) counts as a lift.
- F7. A touch that starts on a button never steers. A steering drag that passes over the pause button does not pause. Every button, on the pause panel as on the card, answers only a tap that starts and ends on it.
- F8. No gesture scrolls, zooms or selects anything, or opens a menu: not a double tap, a pinch, a long press or a drag in from the edge.
- F9. A finger on the picture arms the guns, whichever finger it is. Armed, they fire all the time on ALWAYS, and only while the green brackets hold a target (or a rock is in the way) on ON LOCK. With no finger down they are silent.

## Start, pause and the switches

- P1. The start screen shows LOADING, then a start button. One tap starts the flight. Nothing can be flown, paused or hit before that.
- P2. The pause button stops everything within a frame and shows the pause panel; RESUME carries on from exactly there. Nothing moves while paused: not the ship, the enemies, the shots, the clock or the score. The pause button is not offered while the ship is breaking up or while the card shows.
- P3. Every button answers one tap. A fast double tap ends where two taps would: SOUND twice is unchanged, START AGAIN twice is one clean start.
- P4. GUNS: ALWAYS or ON LOCK. The choice takes hold at once, is shown as chosen, and survives START AGAIN, FLY AGAIN and a reload.
- P5. SOUND: OFF silences music and effects at once and stays off through a restart.
- P7. VIEW: LEVEL or HIGH (round 5). The choice takes hold at once, is shown as chosen, and survives RESUME, START AGAIN, FLY AGAIN and a reload. Changing the view changes only where the camera sits: after RESUME the ship is where it was in the canyon and flies on as before, and a finger held down through the change does not make it jump. One exception: where the new view would cut the ship or the aim ring off at the edge of the picture, they ease in by the least that brings them wholly on (a few metres at a side limit), without a jump.
- P6. START AGAIN, from any moment at which the ship is flying, starts the level from its first second: flying, not paused, score 0, shield and hull full, the first enemies due at their usual time, and nothing left over from the flight before (no scouts, shots, wreckage, captions or lock).

## Leaving and coming back

- V1. When the page is hidden (another app, the screen locked) the game pauses and the sound stops. Coming back shows the pause panel; no game time has passed and nothing jumps.
- V2. Turning the phone or resizing: the picture and every panel follow within a frame, everything stays on the screen, and there is no error.

## Losing and finishing

- E1. Losing the ship ends the flight with a card that says what happened and a FLY AGAIN button. One tap flies again as in P6.
- E2. The end of the level shows the card with the score; FLY AGAIN as in P6.
- E3. Touches during the breaking-up beat, or on the card outside its buttons, do nothing: no restart, no pause panel, and nothing a player does or suffers goes on behind the card (no steering, shots, hits or score). The picture behind the card may drift on. A card button answers only a tap that starts and ends on it.

## Whatever the player does

- A1. No page error, no console error, no lost picture, and no number that is not a number.
- A2. The game is never stuck. While flying and not paused the clock runs. It is paused if and only if the pause panel shows. The card shows if and only if the flight is over.
- A3. The pause button, the shield and hull, the height bar, the mirror, the aim marks, captions and banners stay inside the screen at every size (375x667, 393x852, 430x932, 844x390), and nothing covers the pause button during a flight.
- A4. Twenty restarts in a row leave the game as fresh as one: nothing piles up (scouts, shots, particles, sounds) and a frame costs no more than before.
- A5. The play area is the middle of the picture: from 15% to 85% of its width and from 28% to 78% of its height. During a flight only the ship, scouts, shots, explosions, the two aim marks, the lock ring with its bar and distance, the bracket that marks a narrow gap and the ground ring under the ship are drawn there. Scores, banners, captions and the mirror keep out of it; a warning that must be seen at once may show there for under a second. (30 Dec: James found that notices and the rear camera "obscure the gameplay".)
