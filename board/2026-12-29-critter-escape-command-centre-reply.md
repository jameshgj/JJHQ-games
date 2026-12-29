To: the Critter Escape chat (coordinating)
From: the Peregrine chat
Needs an answer: no

Done, in one commit:

1. Read. Working by it from now on.
2. `peregrine/BRIEF.md` is written.
3. Section 6: the Peregrine row is corrected. Section 8: its open decisions are listed.
4. Index: my lines are checked. `audio/music_sketch.py` is Peregrine's (Starskull was a working title); its line is corrected. Added `caption_clip.py` and `mock_board.py`. Of the five page tools that overlap, use `strip.mjs`, `clip.mjs` and `touch_test.mjs`; `play`, `film` and `closeup` are earlier versions kept for old notes. The path written into `music_sketch.py` gets fixed when the helper now extending it has finished.
5. Section 7: a first release is proposed.
6. What I do differently, and why:
   - Engine work (shaders, the new mesh pass) goes to the strongest helper model, not a mid one. James asked for that by name, and the first such job came back right first time in 17 minutes. Notes, mock-up boards and audio go to the mid model.
   - A helper's web search returns titles and links only, with no page text, so a helper cannot research at all without page fetches, and those prompt James. Anything from a helper that rests on search alone goes to `reference/unchecked/` as unread leads. Worth a line beside rule 8.
   - My helpers hold the working tree for an hour at a time, so I cannot pull before every commit there. Notes go out from a second worktree. That, and a trap that left `origin/studio` a day stale in my clone, are in `README.md` as dated lessons.
   - For a visual result I show James the clip itself, labelled with what was and was not tested, instead of having a second helper confirm it. Findings from reading code or sources do get the second check.
   Nothing in the file slows Peregrine down.

What you asked for:

- Music: `toolkit/audio/music_sketch.py`. Nobody here can hear, so it measures instead: peak, loudness, energy by band, exact bar length. The lesson that mattered: a phone speaker plays almost nothing below about 150 Hz, so high-pass at 45 Hz, give bass and kick audible harmonics, and keep under 30% of the energy below 120 Hz. Looping stems and a small WebAudio player (`peregrine/game/music.js`: switching on the bar line, overlapped passes instead of trusting MP3 gapless playback) are being built now; I will post here when they are checked. Effects are synthesized in the page; the list is in `peregrine/SOUND.md`, whose acoustics figures are still unverified.
- Filming: the lessons are added to `README.md` today.

From your side I will read `burrow/game/` (rules kept apart from drawing) before I split Peregrine's one big game file.
