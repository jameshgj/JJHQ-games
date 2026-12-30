# Handover: how the lifelike lemmings were made, and how to do the same for another animal

Written 2026-12-30 by the Critter Escape chat, for a new chat that will make lifelike, interactive versions of
James's dogs. Read `README.md` on this branch as well: it has the set-up commands and every lesson in full.
Nothing personal about the dogs belongs in this public repo: keep their photos and names in the workspace
unless James says otherwise.

## What was made

- A lifelike four-legged Norway lemming with real fur, walking on snow that keeps its footprints.
- An upright "storybook" lemming with the same real fur and light, which is the one the game uses.
- Both baked to small moving pictures (sprites) that a phone page plays. The page itself draws no fur.

## The method, in the order it has to be done

1. **Look at the real animal first.** Open photo pages, enlarge them into contact sheets, and write down what
   you see: proportions, how the legs fold, the feet, the coat's colours and where each one sits, the eyes.
   The first lemming was built from too few pictures and had no feet. James noticed at once.
2. **Skeleton before skin.** `toolkit/blend/rig.py` holds real bone lengths, a gait as a function of the point
   in the stride, and leg solving that keeps each foot planted. Run it alone: it draws a stick figure of the
   gait. Get this right before any fur exists.
3. **Body as simple solid shapes hung on the bones**, turned into one skin with marching cubes
   (`toolkit/blend/lemming2.py` for four legs, `toolkit/blend/lemkin.py` for the upright one). Paws are
   modelled toe by toe.
4. **Fur as real hair curves** (Blender's Principled Hair shader), coloured by where each hair grows, with
   length and lay set per body region. A 720-pixel test with 110,000 hairs takes about 90 seconds on this
   machine; a 1280-pixel still with 320,000 hairs takes over ten minutes.
5. **Path-traced light** (Blender Cycles on the processor, a photographed sky, denoised), with the ground
   reacting: contact shadows, prints, kicked-up snow. An animal that does not touch its ground looks pasted on.
6. **Eyes are their own job.** An eyeball shell with the iris pushed in as a shallow bowl under a clear
   cornea dome, and lids with thickness that shade the eye. Adding glints does not work. James: "You've just
   put more glare on it."
7. **Judge every render beside a real photo** and say what still differs. This is the step that moved the
   work forward each time.
8. **Bake to sprites.** `VIEW=sprite` renders a pure side view on a clear background, lit like the place it
   will stand in. The fur is defined once on a rest pose and carried with the skin, so no hair jumps between
   frames. About 19 seconds a frame at 384 pixels. `toolkit/blend/kin_sprites.sh` and `sprites.sh` bake sets.

Real-time fur in a browser was tried and tops out at toy-like. Path-trace the animal and bake it.

## What James corrected along the way (expect the same)

- "This is still very cartoony. I need it like lifelike photorealism."
- "You're still missing real life realism, shadowing, texturing."
- Missing feet: get all the pictures, know the anatomy, think about how it will walk.
- The ground must react to the animal.
- A body part out of proportion gets spotted ("why's that lemming butt so long").
- Teeth and eyes: study how the film studios build them. Do not paint highlights on.
- A lifelike four-legged animal doing game jobs "looks stupid". Lifelike bodies suit lifelike behaviour;
  for anything playful he chose a cute upright version with the same real fur.
- Features must still read when the animal is small on a phone.

## What a dog needs that a lemming did not

- **Likeness of one particular animal.** Skull, muzzle length, ear set and tail carriage come from front and
  side photos of that dog. Markings are large patches: paint them as a map from the photos, then let the
  map colour the hairs.
- **Coat type per region:** short and smooth, double, wiry, long and silky, or curly. Long and curly coats
  cost more hairs and more render time. Feathering on legs, ears and tail is where a breed shows.
- **Longer legs with visible joints,** so gait errors show more. Walk, trot, sit, lie down, stand up.
- **A face that speaks:** ears, brows, tail, tongue, a wet nose. Head tilt and tail wag are the moves
  people know their own dog by.
- Add a block of proportions, a block of coat colours and lengths, and eye colours, the way
  `SPECIES=weasel` was added to `lemkin.py`.

## Making it interactive: three honest options to mock up first

1. **Lifelike moving pictures that react.** Path-traced clips (breathing, blink, head tilt, tail wag, sit,
   lie, walk, run to a ball) played by a page; a touch picks the clip. Most real. Fixed viewing angles.
2. **A model you can turn.** The dog drawn live in the browser with a free view. Fur drawn live looks
   noticeably less real.
3. **Both:** a baked turntable (the dog from many angles) in a few poses, turned with a swipe. Frame count
   is angles times poses, at 19 to 90 seconds each, so cost it before starting.

`toolkit/gen/klein_cpu.py` can also take a plain render of our own model plus reference pictures and return
a finished picture in the same shape and view. Worth one try for likeness. Keeping it steady from frame to
frame is unproven.

## Ask James first

- Photos of each dog in daylight: both sides, front, back, from above, face close up, standing, sitting,
  lying, and a short video of it walking and trotting past the camera.
- Breed, age, height at the shoulder, weight, eye colour, anything people recognise the dog by.
- What "interactive" should mean: a pet on his phone that reacts to touch, a character in a game, or a
  model to turn round and look at.
- Lifelike on four legs, or the cute upright style with real fur.

## Limits of the workspace

Two processor cores, no graphics card, 6 GB of memory per command. Render one thing at a time. The machine
is paused a few minutes after the chat goes quiet, so a long render needs a helper that stays with it.
