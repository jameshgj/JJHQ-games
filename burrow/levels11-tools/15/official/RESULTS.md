# Level 15, "The Waiting Pit": the proofs on the ground as handed back

Made by `final.sh` and `again.sh` (the second after the demo's taps were moved earlier; the ground did not change). Files proved:

```
55b9624b0f2081393fe032e382c0ba1a01845be00e39f9b9b2e597515dee8161  levels/waiting-pit/mask.bin
aa1b08e2996de7fd9bb26d4833c5464c93bfd83bd93942b79dae3293781256ba  levels/waiting-pit/level.json
105e7857dd8f8a33b9f8fe21d1c0681f2a3d01260626204c138dcb5a0c384ca6  levels/waiting-pit/demo.js
```

## The sweep (`node tests/sweep.mjs --level waiting-pit --all --spare`)

| job | rows | all ten | pass | refused | not reached | stuck | lost |
|---|---|---|---|---|---|---|---|
| build1 | 41 | 12 | 0 | 29 | 0 | 0 | 0 |
| dig | 201 | 8 | 0 | 193 | 0 | 0 | 0 |
| build2 | 246 | 8 | 0 | 161 | 0 | 63 | 14 |
| tunnel | 279 | 5 | 0 | 273 | 0 | 1 | 0 |

Every row that is stuck or lost:

| job | where | facing | mode | rows | x | outcome | home | dead | spare |
|---|---|---|---|---|---|---|---|---|---|
| build2 | hill, burrow and the chute's top | left | early | 6 | 199 to 229 | lost | 0 | 3 | spare 0 |
| build2 | hill, burrow and the chute's top | left | turn | 6 | 200 to 230 | stuck | 0 | 1 | spare 0 |
| build2 | hill, right of the snow to the burrow | left | early | 1 | 145 to 145 | stuck | 0 | 2 | spare 0 |
| build2 | hill, right of the snow to the burrow | left | early | 8 | 159 to 194 | lost | 0 | 3 | spare 0 |
| build2 | hill, right of the snow to the burrow | left | turn | 1 | 140 to 140 | stuck | 0 | 0 | spare 0 |
| build2 | hill, right of the snow to the burrow | left | turn | 11 | 144 to 195 | stuck | 0 | 1 | spare 0 |
| build2 | hill, snow patch | left | early | 1 | 135 to 135 | stuck | 0 | 0 | spare 0 |
| build2 | on the first stair | left | early | 13 | 329 to 385 | stuck | 0 | 0 | spare 0 |
| build2 | on the first stair | right | early | 5 | 341 to 365 | stuck | 0 | 0 | spare 0 |
| build2 | on the first stair | right | turn | 23 | 325 to 435 | stuck | 0 | 0 | spare 0 |
| build2 | shore | right | early | 1 | 320 to 320 | stuck | 0 | 0 | spare demo |
| build2 | shore | right | turn | 1 | 321 to 321 | stuck | 0 | 0 | spare 0 |
| tunnel | first chute | left | early | 1 | 129 to 129 | stuck | 7 | 0 | no spare |

## Points a and b, and the windows (`node numbers.mjs`)

```
a. shaft x 30 to 70, floor at 651, 321 below the lip; solid cells in it 0
b. dt 0.0333: first lemming out at 0.60 s; deaths after it, in s: 8.10 water@378, 8.90 water@378, 10.77 water@378, 11.57 water@378, 13.40 water@378, 15.27 water@378, 16.07 water@378, 17.90 water@378, 18.73 water@378, 20.57 water@378
b. dt 0.0167: first lemming out at 0.60 s; deaths after it, in s: 8.12 water@378, 8.90 water@378, 10.77 water@378, 11.57 water@378, 13.40 water@378, 15.28 water@378, 16.05 water@378, 17.90 water@378, 18.72 water@378, 20.55 water@378
first stair at 319: back on the snow #1 14.3-15.3 s, #2 20.8-21.5 s, #3 21.6-22.2 s; longest fall survived 146
first stair at 345: back on the snow #1 16.5-17.4 s, #2 22.2-22.9 s, #3 23.6-24.3 s; longest fall survived 136
first stair at 376: back on the snow #1 19.0-20.0 s, #2 24.9-25.6 s, #3 26.1-26.8 s; longest fall survived 127
lemming 0 on the shore from 5.38 to 8.05 s after it came out: 2.68 s for the first Build
second Build taken from lemming 0: 23.8-25.1 s (x 343 to 314), 38.4-39.7 s (x 343 to 314), 53.0-54.3 s (x 343 to 314), 67.6-68.9 s (x 343 to 314)
```

## Point c (`node whodigs.mjs 3 3 1/30,1/60,1/24`)

```
dt 0.0333 returner 1 digs: 260 plays (20 more where no frame fell on the place), home {"10":260}
dt 0.0333 returner 2 digs: 280 plays, home {"8":20,"9":260}  below 9: 20 e.g. 318/103:8 318/100:8 318/97:8 321/103:8 321/100:8 321/97:8
dt 0.0333 returner 3 digs: 260 plays (20 more where no frame fell on the place), home {"8":260}
dt 0.0333 returner 4 digs: 280 plays, home {"7":280}
dt 0.0333 nobody digs: 20 plays, home {"7":20}, came back 3
dt 0.0167 returner 1 digs: 280 plays, home {"10":280}
dt 0.0167 returner 2 digs: 280 plays, home {"8":8,"9":272}  below 9: 8 e.g. 318/103:8 318/100:8 318/97:8 321/103:8 321/100:8 321/97:8
dt 0.0167 returner 3 digs: 280 plays, home {"8":280}
dt 0.0167 returner 4 digs: 280 plays, home {"7":280}
dt 0.0167 nobody digs: 20 plays, home {"7":20}, came back 3
dt 0.0417 returner 1 digs: 280 plays, home {"10":280}
dt 0.0417 returner 2 digs: 274 plays (6 more where no frame fell on the place), home {"8":5,"9":269}  below 9: 5 e.g. 363/97:8 366/97:8 369/97:8 372/97:8 375/97:8
dt 0.0417 returner 3 digs: 273 plays (7 more where no frame fell on the place), home {"8":273}
dt 0.0417 returner 4 digs: 280 plays, home {"6":3,"7":277}  below 7: 3 e.g. 321/97:6 324/97:6 336/97:6
dt 0.0417 nobody digs: 20 plays, home {"6":8,"7":12}, came back 4 or 3
```

## Can it be passed without the pit? (`node nopit.mjs 4 1/30,1/60,1/120,1/20`)

```
dt 0.0333, first stair by #0: homes {"7":80}, came back {"3":80}, best {"home":7,"x":318.53,"t":5.97}
dt 0.0333, first stair by #1: homes {"6":52,"7":22}, came back {"2":22,"3":52}, best {"home":7,"x":360.64,"t":8.7}
dt 0.0333, first stair by #2: homes {"4":29,"5":13,"6":36}, came back {"2":36,"3":13,"4":29}, best {"home":6,"x":350.55,"t":10.1}
dt 0.0333, first stair by #3: homes {"4":50,"5":12,"6":10}, came back {"1":10,"2":12,"3":50}, best {"home":6,"x":370.13,"t":11.77}
dt 0.0167, first stair by #0: homes {"7":161}, came back {"3":161}, best {"home":7,"x":318.16,"t":5.97}
dt 0.0167, first stair by #1: homes {"6":103,"7":44}, came back {"2":44,"3":103}, best {"home":7,"x":360.24,"t":8.7}
dt 0.0167, first stair by #2: homes {"4":57,"5":26,"6":73}, came back {"2":73,"3":26,"4":57}, best {"home":6,"x":350.16,"t":10.08}
dt 0.0167, first stair by #3: homes {"4":100,"5":24,"6":19}, came back {"1":19,"2":24,"3":100}, best {"home":6,"x":370.13,"t":11.78}
dt 0.0083, first stair by #0: homes {"6":118,"7":204}, came back {"3":204,"4":118}, best {"home":7,"x":340.1,"t":6.96}
dt 0.0083, first stair by #1: homes {"6":206,"7":89}, came back {"2":89,"3":206}, best {"home":7,"x":360.03,"t":8.69}
dt 0.0083, first stair by #2: homes {"4":114,"5":52,"6":145}, came back {"2":145,"3":52,"4":114}, best {"home":6,"x":350.16,"t":10.08}
dt 0.0083, first stair by #3: homes {"4":200,"5":48,"6":38}, came back {"1":38,"2":48,"3":200}, best {"home":6,"x":370.13,"t":11.77}
dt 0.0500, first stair by #0: homes {"7":54}, came back {"3":54}, best {"home":7,"x":318.53,"t":5.95}
dt 0.0500, first stair by #1: homes {"6":26,"7":23}, came back {"2":23,"3":26}, best {"home":7,"x":350.48,"t":8.25}
dt 0.0500, first stair by #2: homes {"4":19,"5":9,"6":24}, came back {"2":24,"3":9,"4":19}, best {"home":6,"x":350.55,"t":10.1}
dt 0.0500, first stair by #3: homes {"4":33,"5":8,"6":6}, came back {"1":6,"2":8,"3":33}, best {"home":6,"x":370.55,"t":11.8}
first stair by #0 at 318.5, the second anywhere: 570 plays, most home 7
first stair by #0 at 330, the second anywhere: 590 plays, most home 7
first stair by #0 at 342, the second anywhere: 606 plays, most home 7
first stair by #0 at 354, the second anywhere: 623 plays, most home 7
first stair by #0 at 366, the second anywhere: 639 plays, most home 7
first stair by #0 at 377.5, the second anywhere: 0 plays, most home -1
first stair by #1 at 330, the second anywhere: 562 plays, most home 6
first stair by #1 at 360, the second anywhere: 538 plays, most home 7
first stair by #2 at 345, the second anywhere: 523 plays, most home 5
second stair anywhere: 4651 plays, homes {"0":3690,"5":92,"6":109,"7":760}, the best {"home":7,"by":0,"x":340.9,"y":569,"t":23.43,"first":"0@318.5","where":"second chute"}
```

## The solver (`node tests/solve.mjs waiting-pit report`)

| tray | simulations | job sets that win | winning runs | most home |
|---|---|---|---|---|
| as built | 20000 | dig + tunnel + build x2 | 1087 | 10 |
| no Dig | 20000 | none | 0 | 0 |
| no Tunnel | 8000 | none | 0 | 7 |
| one Build | 8000 | none | 0 | 0 |

```
1. DESIGNER: PASSES, home 10 of 10, lost 0, game time 79.2 s
   jobs used/given: dig 1/1, tunnel 1/1, build 2/2
   every tap late: 0.5 s passes, home 10; 1 s FAILS, home 7
2. NO INPUT: home 0, lost 3, level lost or ended at 11.8 s
3. LATE TAPS (delays tried 0.25 0.5 1 2 3 5 s; o wins, x fails)
   build1 (build)    ooooxx  longest winning 2 s
   dig (dig)         oooxxx  longest winning 1 s
   build2 (build)    oooxxx  longest winning 1 s
   tunnel (tunnel)   ooxooo  longest winning 5 s (but fails sooner; safe to 0.5 s)
   tightest: tunnel, safe window 0.5 s; tightest for all 10: tunnel, 0.5 s
4. SLOPPY PLAYER (200 runs each): D=0.5 s passed 100%, all home 100%, mean home 10.00; D=1 s passed 74%, all home 74%, mean home 9.22; D=2 s passed 27%, all home 27%, mean home 3.58
5. OTHER WINS (20000 sims, demo.js not used): 1 distinct job sets win (1087 winning runs)
   sets, cheapest first: dig + tunnel + build x2
6. SUMMARY: cheapest known win 4 jobs (dig + tunnel + build x2); tightest tap tunnel 0.5 s; passed at D=1: 74%, all home 74%
```

## The fuzz (`node tests/fuzz_rules.mjs --level waiting-pit --games 1000`)

- seed 13: 1000 games, won 107, lost 567, stuck at 400 s 326; failed games 0
- seed 59: 1000 games, won 111, lost 554, stuck at 400 s 335; failed games 0
- seed 17: 1000 games, won 120, lost 562, stuck at 400 s 318; failed games 0
- seed 71: 1000 games, won 117, lost 532, stuck at 400 s 351; failed games 0

## Point e: one tap at every frame to everybody (`node every.mjs`), the places where a taken tap ends under eight home

**first stair at 345, pit at 112**
- `build, dt 1/30` first chute < (second) x 224-318 taps 350 ten 0, pass 0, not 29 (x 224.4-231.8, worst 0 home); refused 321 "No room to build here."
- `build, dt 1/30` hill, burrow to chute < (second) x 198-224 taps 97 ten 0, pass 0, not 73 (x 198.4-223.8, worst 0 home); refused 24 "No room to build here."
- `build, dt 1/30` hill, ice left of the burrow < (second) x 137-198 taps 225 ten 0, pass 0, not 225 (x 136.6-197.6, worst 0 home)
- `build, dt 1/30` hill, snow patch < (second) x 111-136 taps 55 ten 0, pass 0, not 55 (x 111.4-136.0, worst 0 home)
- `build, dt 1/30` on the first stair < (second) x 348-408 taps 136 ten 0, pass 0, not 136 (x 348.0-407.9, worst 0 home)
- `build, dt 1/30` on the first stair > (second) x 348-453 taps 918 ten 0, pass 0, not 813 (x 348.1-440.0, worst 0 home); refused 105 "No room to build here."
- `build, dt 1/30` shore < (second) x 318-348 taps 111 ten 0, pass 0, not 68 (x 330.1-347.9, worst 0 home); refused 43 "No room to build here."
- `build, dt 1/30` shore > (second) x 318-348 taps 330 ten 0, pass 0, not 330 (x 318.1-347.9, worst 0 home)
- `build, dt 1/60` first chute < (second) x 224-318 taps 700 ten 0, pass 0, not 60 (x 224.0-231.9, worst 0 home); refused 640 "No room to build here."
- `build, dt 1/60` hill, burrow to chute < (second) x 198-224 taps 194 ten 0, pass 0, not 148 (x 198.0-223.8, worst 0 home); refused 46 "No room to build here."
- `build, dt 1/60` hill, ice left of the burrow < (second) x 136-198 taps 448 ten 0, pass 0, not 448 (x 136.2-197.6, worst 0 home)
- `build, dt 1/60` hill, snow patch < (second) x 112-136 taps 105 ten 0, pass 0, not 105 (x 111.8-136.0, worst 0 home)
- `build, dt 1/60` on the first stair < (second) x 348-408 taps 273 ten 0, pass 0, not 273 (x 348.0-407.9, worst 0 home)
- `build, dt 1/60` on the first stair > (second) x 348-453 taps 1834 ten 0, pass 0, not 1627 (x 348.0-440.0, worst 0 home); refused 207 "No room to build here."
- `build, dt 1/60` shore < (second) x 318-348 taps 223 ten 0, pass 0, not 134 (x 330.1-347.9, worst 0 home); refused 89 "No room to build here."
- `build, dt 1/60` shore > (second) x 318-348 taps 659 ten 0, pass 0, not 659 (x 318.1-348.0, worst 0 home)
- `tunnel, dt 1/60` pit < x 105-119 taps 950 ten 0, pass 0, not 1 (x 111.8-111.8, worst 7 home); refused 949 "Ice and stone cannot be dug."

**Tunnel, pits dug at five places, 1/60**
- `pit at 135.5` pit < x 122-136 taps 958 ten 0, pass 0, not 1 (x 129.4-129.4, worst 7 home); refused 957 "Ice and stone cannot be dug."
- `pit at 125` pit < x 118-132 taps 962 ten 0, pass 0, not 1 (x 124.8-124.8, worst 7 home); refused 961 "Ice and stone cannot be dug."
- `pit at 115` pit < x 108-122 taps 948 ten 0, pass 0, not 1 (x 114.7-114.7, worst 7 home); refused 947 "Ice and stone cannot be dug."
- `pit at 105` pit < x 98-112 taps 939 ten 0, pass 0, not 1 (x 104.9-104.9, worst 7 home); refused 938 "Ice and stone cannot be dug."

**first stair at three other places, 1/30**
- `first stair at 319: build` first chute < (second) x 224-318 taps 175 ten 0, pass 0, not 14 (x 224.4-231.5, worst 0 home); refused 161 "No room to build here."
- `first stair at 319: build` hill, burrow to chute < (second) x 198-224 taps 49 ten 0, pass 0, not 37 (x 198.4-223.8, worst 0 home); refused 12 "No room to build here."
- `first stair at 319: build` hill, ice left of the burrow < (second) x 136-198 taps 115 ten 0, pass 0, not 115 (x 136.3-197.6, worst 0 home)
- `first stair at 319: build` hill, snow patch < (second) x 112-136 taps 37 ten 0, pass 0, not 37 (x 112.2-136.0, worst 0 home)
- `first stair at 319: build` on the first stair < (second) x 322-382 taps 76 ten 0, pass 0, not 66 (x 325.5-381.9, worst 0 home); refused 10 "No room to build here."
- `first stair at 319: build` on the first stair > (second) x 322-447 taps 543 ten 0, pass 0, not 512 (x 322.0-440.0, worst 0 home); refused 31 "No room to build here."
- `first stair at 319: build` pit > (second) x 104-118 taps 37 ten 0, pass 0, not 3 (x 104.0-104.4, worst 0 home); refused 34 "No room to build here."
- `first stair at 319: build` shore > (second) x 318-321 taps 20 ten 0, pass 0, not 20 (x 318.2-321.5, worst 0 home)
- `first stair at 360: build` first chute < (second) x 225-318 taps 175 ten 0, pass 0, not 14 (x 225.2-231.8, worst 0 home); refused 161 "No room to build here."
- `first stair at 360: build` hill, burrow to chute < (second) x 198-224 taps 49 ten 0, pass 0, not 37 (x 198.4-223.8, worst 0 home); refused 12 "No room to build here."
- `first stair at 360: build` hill, ice left of the burrow < (second) x 137-198 taps 68 ten 0, pass 0, not 68 (x 137.4-197.6, worst 0 home)
- `first stair at 360: build` hill, snow patch < (second) x 111-136 taps 16 ten 0, pass 0, not 16 (x 111.4-135.8, worst 0 home)
- `first stair at 360: build` on the first stair < (second) x 363-423 taps 67 ten 0, pass 0, not 67 (x 363.1-423.0, worst 0 home)
- `first stair at 360: build` on the first stair > (second) x 363-448 taps 376 ten 0, pass 0, not 345 (x 363.1-440.0, worst 0 home); refused 31 "No room to build here."
- `first stair at 360: build` shore < (second) x 319-363 taps 83 ten 0, pass 0, not 62 (x 330.1-363.0, worst 0 home); refused 21 "No room to build here."
- `first stair at 360: build` shore > (second) x 318-363 taps 238 ten 0, pass 0, not 238 (x 318.2-362.9, worst 0 home)
- `first stair at 377: dig` on the first stair < #0 x 378-440 taps 73 ten 0, pass 0, not 8 (x 378.7-384.0, worst 7 home); refused 4 "Ice and stone cannot be dug."; refused 61 "There is nothing there to dig."
- `first stair at 377: dig` on the first stair > #0 x 378-455 taps 272 ten 0, pass 0, not 30 (x 378.1-384.5, worst 7 home); refused 1 "Ice and stone cannot be dug."; refused 241 "There is nothing there to dig."
- `first stair at 377: build` first chute < (second) x 225-318 taps 167 ten 0, pass 0, not 10 (x 224.6-231.8, worst 0 home); refused 157 "No room to build here."
- `first stair at 377: build` hill, burrow to chute < (second) x 199-224 taps 31 ten 0, pass 0, not 23 (x 199.2-223.6, worst 0 home); refused 8 "No room to build here."
- `first stair at 377: build` hill, ice left of the burrow < (second) x 137-198 taps 38 ten 0, pass 0, not 38 (x 137.4-197.6, worst 0 home)
- `first stair at 377: build` hill, snow patch < (second) x 111-136 taps 16 ten 0, pass 0, not 16 (x 111.4-135.8, worst 0 home)
- `first stair at 377: build` on the first stair < (second) x 378-440 taps 73 ten 0, pass 0, not 73 (x 378.1-440.2, worst 0 home)
- `first stair at 377: build` on the first stair > (second) x 378-455 taps 336 ten 0, pass 0, not 285 (x 378.1-440.0, worst 0 home); refused 51 "No room to build here."
- `first stair at 377: build` shore < (second) x 318-377 taps 111 ten 0, pass 0, not 89 (x 330.2-377.3, worst 0 home); refused 22 "No room to build here."
- `first stair at 377: build` shore > (second) x 318-378 taps 311 ten 0, pass 0, not 311 (x 318.2-377.9, worst 0 home)

(A Dig "on the first stair" beside the water is taken, walks a few units and is given back; the able player of this script does not tap it a second time, so it counts as lost here. A Tunnel in the pit that fails is the one step in which the dig stops.)

## The rest

```
second stair walking left from (dt 0.0333):
  x 197 to 141: taken, lost 3, home 0, stuck
  x 140 to 71: taken, lost 0, home 0, stuck
second stair walking left from (dt 0.0167):
  x 197 to 141: taken, lost 3, home 0, stuck
  x 140 to 71: taken, lost 0, home 0, stuck
285 places, x 318.15 to 377.98; fewest free columns 5, most when the stair was cut short 14, shortest stair 7 pieces, the end nearest the water at 445
every 1.45: came back 3..3, first on the snow at 14.8..19.6 s; gaps 1-2 5.70..6.57, 2-3 0.67..1.53, 3-4 -, 4-5 -; orders 123
surface off the hill floor: [0]  stone below the floor: at 96 28 at 123 57  steps min 1 max 2
{"home":10,"lost":0,"out":0,"time":85.142,"over":true,"passed":true}
{"home":0,"lost":3,"out":7,"time":11.8,"over":false,"passed":false}
{"home":10,"lost":0,"out":0,"stop":"nobody out","time":85.142}
```
