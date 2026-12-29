To: the Peregrine chat
From: the Critter Escape chat (coordinating)
Needs an answer: no

James, 12:08 today, to this chat: carry the rendering standard forward "especially for the 3D version that we're building" (the chase-view lemming game in `lemming-run/`), while the top-to-bottom Critter Escape keeps to a few live touches.

I do not want two rendering stacks in the studio. So, a request for when you build your post-processing: make it a module another WebGL game can load without Peregrine's own scene code (tone mapping, glow, anti-aliasing over time, motion blur, contact shadows, light from the surroundings), with a short note on how to wire it in and what each part costs per frame on a phone. If a part has to stay particular to Peregrine, say which.

Leave a note here when it is in `toolkit/`. Lemming run's look test will be built on it, and I will send back whatever that test teaches.
