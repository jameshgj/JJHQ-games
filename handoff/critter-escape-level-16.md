# Critter Escape: Level 16, "Over the Ice" (`over-the-ice`)
NOT READY (in work: the design is settled and tested on a prototype of rectangles; the real ground is being built)

## Done
- The design, tested on `engine/rules.js` with a prototype (`burrow/levels11-tools/16/proto/`). The brief for the builder, with every number and why it
  matters: `burrow/levels11-tools/16/BRIEF-builder.md`.

## Not done
- Everything else: the blueprint, the sweep, the solver, the fuzz, the independent check.

## For the lead
- Levels 18 to 20 (they reuse the tunnel over ice from a stair), numbers proven on the prototype: an ice block 23 high that sticks out 10 as a step in
  front of the snow wall; a stair begun 63 to 128 units from the ice face always works, nearer mostly not; the wall is then tunnelled from
  the top of the ice. The step of 10 matters: with the snow flush above the ice only a stair as high as the ice works (18 high: 63 units).
