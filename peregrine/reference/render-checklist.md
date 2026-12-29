# Rendering checklist for Peregrine

Source: a 38-second video James sent on 2026-12-29 (https://www.youtube.com/shorts/CGIvSJBDAuU) with the words "observe this and address my game accordingly and update command". It offers one prompt that asks an AI to raise a game's whole rendering pipeline to the standard of big-budget games while leaving the gameplay alone. The video's description lists what the prompt asks for; the table below is that list in our words, set against our own engine. Read by the game chat in the browser; nothing here is a measurement yet.

Two things the list does not say, and we add: every item must be true for the place (a rule of this game), and every item is judged in a clip beside a real photo, on a phone.

| What the list asks for | What the engine does today | What we will do | True on the Moon? |
|---|---|---|---|
| Light from the surroundings (image-based lighting) | Sun plus a fixed fill | A small environment map per world (bright ground below, sky above, the Sun, Earth) that lights every model, for both soft light and shine | Yes. The ground throws a lot of light back up; the sky gives none |
| Physically based materials, with surface-detail and roughness maps | Craft are painted pictures; ground is shaded from its slopes | One metal-and-roughness material model for ship, enemies, skull and boulders; fine surface detail on ground and rock from the height data | Yes |
| Contact shadows | Sun shadows baked on a 2 m grid, plus the ship's own shadow | Creases and wall feet darkened by how much sky they see (baked); a soft shadow where craft, boulders and flying rock come near a surface | Yes, and stronger than on Earth: with no air, shadow is lit only by bounce |
| Atmospheric depth | None | A setting per world. Mars: thin tan haze. Titan: thick orange haze. Earth: blue with distance | **No. The Moon has no air, so far hills are as sharp as near ones.** Astronauts found distance hard to judge for this reason. Depth there comes from scale, shadow and thrown dust, which falls in arcs |
| Reflections | None | The surroundings reflected in the craft; the glass skull reflecting and bending the scene behind it; liquid surfaces on later worlds | Yes |
| Film-style tone mapping | Have it: HDR, a filmic curve, grade, vignette, grain | A grade per world | n/a |
| Soft glow (bloom) | Have it | Tune it so neon lines glow without washing out the rock | n/a |
| Anti-aliasing over time | None: edges shimmer (James noticed on 28 Dec) | Smoothing that reuses the last frame, with a cheaper edge filter for slow phones | n/a |
| Motion blur from speed | None | Blur from the camera's speed and each point's distance: near ground streaks, far ground stays sharp. The main cue for speed in the chase view | A camera effect, used lightly |
| The same treatment on everything | Ground, pictures and effects are lit three different ways | One lighting model for ground, models and the few pictures that remain | n/a |
| Keep the gameplay; run in real time | Not measured on a phone | Quality levels picked from the measured frame time; aim for 60 frames a second on a recent phone and never under 30; measured on James's phone through the preview page | n/a |

Order of work: (1) the mesh pass now being built for the ship gets the material model and light from the surroundings; (2) anti-aliasing and motion blur, because the chase view needs them most; (3) contact shadows and sky-occlusion on the canyon; (4) the skull in glass with reflections; (5) the per-world atmosphere setting, first used on Mars.
