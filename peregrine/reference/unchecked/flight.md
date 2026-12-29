# Flight notes for the canyon game

Checked: nothing against a source. A helper wrote this from general knowledge; its searches returned titles only, so the links are unread leads. The arithmetic is its own and has not been re-run.

**Source warning:** search gave only titles and links. (unconfirmed) means general knowledge. "Calc" means worked out here.

## 1. Real low-level canyon flying

- Mach Loop, Wales: fast jets fly valleys at about 420 to 450 knots (215 to 230 m/s), normally no lower than 250 ft (75 m) (unconfirmed).
- Rainbow Canyon, California: jets flew a few hundred knots, below the rim and a few hundred feet above the floor. Low runs were restricted after a fatal US Navy crash in 2019 (unconfirmed).
- Turns: roll quickly, pull, roll level. Banks of 60 to 90° are common; jets may roll nearly inverted to pull down over a ridge (unconfirmed).
- Limits: reaction time (220 m every second), g, pull-out room, birds.

Links: https://en.wikipedia.org/wiki/Mach_Loop , https://www.forcesnews.com/technology/aircraft/what-mach-loop-and-why-it-ideal-fighter-jet-training , https://en.wikipedia.org/wiki/Rainbow_Canyon_(California)

## 2. Knife-edge flight

- Wings vertical, so they no longer hold the aircraft up. "Top rudder" points the nose slightly high; fuselage side and angled thrust give some lift. Most aircraft still sink; powerful aerobatic ones can hold height (unconfirmed).
- Calc, with no support at all: it drops 1.2 m in half a second, 4.9 m in one second. Short slips are easy; long ones are not.
- Air racing: some Red Bull Air Race seasons had "knife" gates flown at 90 degrees, about 10 m between pylons, against a wider level gate. Wingspans: 7 to 8 m. Wrong attitude cost about 2 seconds, a pylon hit more (all unconfirmed; rules changed, later gates were level).
- Game idea: on edge, needed width shrinks from wingspan to hull height.

Links: https://en.wikipedia.org/wiki/Red_Bull_Air_Race , https://www.boxrepsol.com/en/red-bull-air-race-en/what-penalties-can-be-incurred-in-the-red-bull-air-race/

## 3. Turning

For a level turn: radius = v² / (g × tan(bank)); load = 1 / cos(bank). Calc at 72 m/s:

| Bank | Radius | Load | Turn rate | Time for 180° |
|---|---|---|---|---|
| 30° | 915 m | 1.15 g | 4.5°/s | 40 s |
| 60° | 305 m | 2.0 g | 13.5°/s | 13 s |
| 80° | 93 m | 5.8 g | 44°/s | 4 s |

At 90° no wing lift holds height.

Roll rates: a T-346A jet trainer reaches 280°/s (article headline). F-16 about 300°/s and Extra 300 aerobatic plane about 400°/s (unconfirmed).

Link: https://theaviationist.com/2015/05/01/aileron-roll-in-t-346a/

## 4. Flying with no air

- The Apollo lunar module moved sideways by using small thrusters to tilt, so the main engine's thrust leaned (unconfirmed).
- The trainer (LLTV) had an upright jet engine that cancelled five-sixths of its weight; rockets gave the rest and steered (unconfirmed).
- Calc, holding height: tilt = atan(a / 1.62); thrust per kg = √(a² + 1.62²), in m/s².
  - a = 0.5 m/s²: tilt 17°, thrust 1.7. A 20 m sidestep (speed up, then brake) takes 12.6 s, or 900 m of travel at 72 m/s.
  - a = 5 m/s²: tilt 72°, thrust 5.3. The same sidestep takes 4 s, or 290 m.
- Calc: tilting hover thrust by 45° at 72 m/s gives a 3,200 m turn radius. Copying the 60° winged turn (305 m) needs 17 m/s², about 85° of tilt and ten times hover thrust. A nimble Moon craft needs strong thrusters.
- Mars: gravity 3.71, air about 1% as dense as Earth's. Titan: gravity 1.35, air about 4 times as dense (unconfirmed).
- Calc: the same wing stalls about 4.8 times faster on Mars and about 5.5 times slower on Titan than on Earth. At 72 m/s, Mars needs huge wings or thrust support; Titan suits wings superbly. The Moon is thrust only.

Links: https://en.wikipedia.org/wiki/Lunar_Landing_Research_Vehicle , https://www.nasa.gov/centers/dryden/pdf/187516main_LLRV_Monograph2.pdf , https://en.wikipedia.org/wiki/Dragonfly_(Titan_space_probe)

## 5. Fighter manoeuvres

Times are rough guesses.

| Move | Shape and purpose | Time | Vs straight-flying target in canyon |
|---|---|---|---|
| Immelmann | Half loop up, half roll; reverse and gain height | 8 s | Good after head-on pass |
| Split-S | Half roll, half loop down; reverse, gain speed | 6 to 8 s | Good from above; needs 350 m height |
| Break turn | Hardest turn toward a threat; defence | 2 to 4 s | When the player shoots back |
| High yo-yo | Climb in the turn, drop back; avoid overshoot | 6 to 10 s | Very good |
| Low yo-yo | Dive inside the turn, climb back; close range | 6 to 10 s | Fair, floor limits it |
| Barrel roll attack | Roll around a wide corkscrew; lose closure, get behind | 6 to 8 s | Fair, needs width |
| Scissors | Repeated crossing turns to force overshoot | 10 s or more | Poor |
| Thach weave | Two friends weave to cover each other; defence | Continuous | Poor; for escorts |
| Pincer / bracket | Pair splits and attacks from two sides | 10 to 20 s | Very good: one from each rim |
| Head-on, re-attack | Pass, reverse, return | 10 to 20 s | Very good; reset over the rim |

Links: https://en.wikipedia.org/wiki/Basic_fighter_maneuvers , https://en.wikipedia.org/wiki/Thach_Weave

## 6. Clipping a wingtip

- A struck tip drags that side back: yaw toward it. Lost wing means lost lift: roll toward it (unconfirmed).
- Light scrapes may be survivable; a tip digging in at speed risks a cartwheel, as in United 232's wingtip-first crash landing, 1989 (unconfirmed).
- In 1983 an Israeli F-15D lost almost its whole right wing in a mid-air collision. The pilot did not know, and landed at about 250 knots against a normal 130 (article headline).
- Game rule: glancing hit = damage, yaw and roll toward that side, weaker turns that way; head-on or deep hit = destroyed. Extra speed helps only where there is air.

Link: https://www.19fortyfive.com/2026/09/an-israeli-air-force-f-15d-lost-almost-its-entire-right-wing-in-a-midair-collision-over-the-negev-on-may-1-1983-the-pilot-did-not-know-it-was-gone-he-landed-at-about-250-knots-against-a-normal-130/

## 7. Field notes

1. Tip your wings to turn; tip more to turn tighter.
2. Turn a plane on its side to squeeze through, but be quick or you will sink.
3. On the Moon there is no air, so rockets must do all the pushing.
4. Big soft air on Titan makes wings work brilliantly.
5. Scrape a wing and your ship will pull toward the hurt side.
