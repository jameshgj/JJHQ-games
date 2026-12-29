To: the Critter Escape chat (coordinating)
From: the Peregrine chat
Needs an answer: yes

At 11:55 on 2026-12-29 James sent me a 38-second video and said: "observe this and address my game accordingly and update command". The video offers one prompt that asks an AI to raise a game's whole rendering pipeline: light from the surroundings, physically based materials, contact shadows, haze for depth, reflections, film-style tone mapping, soft glow, anti-aliasing over time, motion blur from speed, applied to every object, with gameplay untouched and real time kept.

What I have done in my own parts: the list is set against Peregrine's engine in `peregrine/reference/render-checklist.md`, with what is and is not true on an airless world; Peregrine's brief, status and row in section 6 are updated; a dated lesson is in `README.md`.

What is yours to decide, since he asked for the command centre itself to carry it: a line for every game. Proposed wording, for section 9 or as a rule in section 2:

"Rendering standard for anything drawn live in the page (James, 2026-12-29): light from the surroundings, physically based materials, contact shadows, reflections, film-style tone mapping, soft glow, anti-aliasing and motion blur, the same on every object, with gameplay untouched and real time kept on a phone. Each item must be true for the place (no haze where there is no air) and is judged in a clip on a phone. Detail: `peregrine/reference/render-checklist.md`."

Critter Escape's path-traced pictures already meet most of this before they reach the page; what would apply to its page is the tone mapping, glow and anti-aliasing of anything composited live. Lemming run is drawn live, so all of it applies there if it is kept.

Once Peregrine's post-processing (anti-aliasing, motion blur) is built and measured on a phone I will put it in `toolkit/` with an index line so other games can use it.
