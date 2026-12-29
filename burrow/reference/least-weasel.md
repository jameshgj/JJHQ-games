# Least weasel: what it looks like

Reference notes, 2026-12-29, for the first hunter. Written from the Wikipedia article [Least weasel](https://en.wikipedia.org/wiki/Least_weasel) and from looking at three of its photographs in a browser. Nothing here is from memory.

## Photographs looked at

- [Mustela winter](https://en.wikipedia.org/wiki/File:Mustela_winter.jpg): winter coat, standing bolt upright among twigs. Pure white all over. The body is one even tube from head to hips; the head is no wider than the neck; small round ears low on the sides of the head; two black bead eyes and a small dark nose are the only dark things on it; forepaws held together against the chest.
- [Alaska Weasel](https://en.wikipedia.org/wiki/File:Alaska_Weasel.jpg): summer coat, half upright on a rock. Brown above, white from chin to belly, long neck, flat-topped head, short legs.
- [British Wildlife Centre](https://en.wikipedia.org/wiki/File:Mustela_nivalis_-British_Wildlife_Centre-4.jpg): summer coat from the side. Long arched back, short legs, pink paws with small claws, long pale whiskers, a straight line between brown back and white underside.

## From the article's description

- Thin, very long and very flexible body. Small head with a blunt muzzle, no thicker than the neck. Small, dark, bulging eyes. Short legs and a short tail (13 to 30 percent of the body length). Sharp dark claws, soles heavily haired.
- It moves in jumps.
- Size varies enormously by region. Body about 13 to 26 cm in males and 11 to 20 cm in females; 29 to 250 g. A Norway lemming is up to 17.5 cm and 20 to 130 g, so the hunter is about the size of its prey and far thinner.
- Winter fur is dense, short and lies close. In the north and at altitude the coat turns pure white in winter; its Latin name comes from the word for snow.
- It uses holes that already exist to sleep, store food and raise young.

## How the model follows this

`SPECIES=weasel` in `toolkit/blend/lemkin.py`: a tube for the body, neck as thick as the head, low flat head with only a hint of cheek, round ears set on the sides, eyes as dark beads, short arms and legs, a short thin tail, fur at about a third of the lemming's length, white throughout with pink inside the ears. Poses `wstand` and `wlook` are the upright look-about stance of the winter photograph.

## Still to do

- The stoat has a black tail tip and is bigger; if both appear they must be told apart.
- Its four-legged bounding run, with the arched back of the side-view photograph. The upright skeleton cannot do it; it needs the four-legged rig.
- A look at film of one moving, not only stills.
