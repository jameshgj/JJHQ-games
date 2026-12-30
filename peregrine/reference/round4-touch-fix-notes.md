# r4b notes: checks disputed, with evidence (logs in /home/claude/work/out/r4b/)
- F5 "never jumps" (-3.9 m) and F2 "second finger held": dbg2.log, three fingers held, none lifted or moved: at t 1.4 s the ship on its side has sunk, "dug into the ground", right wing hit, and the ground contact shoves tx by -3.8 m, then again. The jump is the ground, not a finger.  The staging needs more height.
- P2 "within a frame": dbg.log, game time at the click = game time while paused (4.467 both). The 0.25-0.3 s is the finger's own press (down 4.217, lift 4.467); the check counts from finger down.
- P4 (failed once, passed later): dbg.log, L.rock is set (a rock in the way) from 2.0 s, shots start with it; before that 0 shots. After 4.5 s a scout is locked.
- V1 sound: dbg2.log, both contexts "suspended" while hidden; the analyser keeps its last buffer, so its rms stands still at one value (0.06409 four times and after coming back).
- V2 finger down: dbg.log, __go(30,true) leaves the autopilot on: 6.7 m with it, 0 with G.auto=false.
- E1/E3: dbg3.log, the beat lasts 1.8 s, the loop of touches goes on after the card is up, and its tap at (195,500) starts and ends on OLD VIEW: SKULL, which starts that flight. Everything after follows from it.
- A4: dbg.log, +1 Buffer/Texture/Framebuffer/Renderbuffer once (rear-view mirror's target, made when first shown); the same counts at 10, 20, 30, 40 restarts.
- P6 breaking up: the pause button is now hidden in that beat (manager's order), so START AGAIN cannot be reached there except after the page was hidden. TOUCH.md P6 says "also while the ship is breaking up": the two disagree.
- C (edge.mjs): before, still fingers from cruise dug a wing in at 0.6-1.2 s in every one of 15 low cases, shoved up to 9 m. After: no contact with the ground; what is still hit are blocks and walls that a level flight on the same line (edge_level.log) hits at the same place.
