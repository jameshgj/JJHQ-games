# Starskull sound plan

## The four music sketches
Files: `/home/claude/work/audio/Starskull-music-*.mp3`. Made by `toolkit/audio/music_sketch.py`; all original. Loop WAV or OGG in game (MP3 adds a gap).

| Sketch | Key, tempo | Chords | For |
|---|---|---|---|
| A Neon run | A minor, 126 BPM | Am F C G, one bar each | fast canyon flying |
| B Canyon tension | D Dorian, 96 BPM | Dm(add9), G/D, C(add9)/D, G/D, two bars each | approach, big scenery |
| C Vacuum | E minor, 75 BPM | Em9, Cmaj7, Am9, Em9, Cmaj7, Bm7, two bars each | Europa, deep space |
| D Skull | C with flat 2 and flat 5, 70 BPM half-time | low fifths C, Gb over C, C, Db, then Eb, Gb, Ab, Db (8 bars) | boss sting |

## Sound effects (WebAudio)
Times: attack/decay, seconds. LP/HP/BP: low/high/band-pass.

| Event | Sounds like | How to make it |
|---|---|---|
| Player shot | short bright "tsew" | square 900 to 300 Hz; .002/.09; LP 5000 |
| Enemy shot | lower, rougher | saw 420 to 160 Hz; .005/.14; LP 2000 |
| Bolt hits rock | dry tick, grit | noise; .001/.08; BP 1800, Q 1; sine 140 Hz .001/.05 |
| Enemy explodes | crack, then boom | noise .002/.6, LP sweeps 6000 to 200; sine 110 to 40 Hz .002/.4 |
| Block loses a slab | stony crunch | noise .005/.25, BP 700; three random clicks over .15 s |
| Block collapses | long rumble | noise .03/1.2, LP 900 to 120; sine 55 Hz .02/.8 |
| Shield hit | glassy zap | sines 880 and 1320 Hz; .002/.3; 30 Hz tremolo |
| Hull hit | metal thud | sine 90 Hz .001/.2; squares 217 and 341 Hz .001/.12; LP 1500 |
| Wing clips wall | scrape while touching | noise, BP 2500 Q 4, pitch jittered; .01 in, .15 release; saw 70 Hz |
| Pick-up | rising two notes | triangle 660 then 990 Hz; .005/.1 each |
| Power-up banner | short fanfare | triangles A4 C#5 E5 A5, .07 s apart; .01/.25; delay .12 |
| Lock-on warning | urgent beeps | square 1200 Hz, .06 on/.06 off, speeding up; BP 1200 |
| Boss roar | huge growl | saws 55, 58, 82 Hz; .15/1.4; LP 200 to 1400 to 200; waveshaper; noise layer |
| Eye-bar beam | searing hum | saws 110 and 111.5 Hz, square 880; .08 in, hold; HP 80, LP 3500; 40 Hz tremolo |
| Mouth charge and shot | rising whine, blast | sine plus saw 100 to 1600 Hz over 1.2 s; then noise .002/.5 and sine 70 to 30 Hz |
| Boss phase change | crash and drop | noise .002/1.5 HP 3000; saws C2 and Gb2 falling an octave over 1 s |
| Level clear | warm resolve | triangles C4 E4 G4 C5, .12 s apart; .02/1.0; reverb |
| Ship lost | dying fall | saw 500 to 40 Hz over 1 s; noise .002/.8, LP 3000 to 150 |

## Sound on each world
Sound needs a material to travel through. On near-airless worlds the pilot hears only what comes through the hull, plus cockpit warning tones. Europa has only a [very thin atmosphere](https://www.jpl.nasa.gov/news/galileo-spacecraft-finds-europa-has-atmosphere/), too thin to carry a blast (unconfirmed).

Caveat: my searches returned page titles and links, not page text. The figures below come from general knowledge. Filter values are game design choices.

| World | Same explosion: low-pass, volume |
|---|---|
| Moon | silent unless debris hits the hull: 250 Hz, 30% (unconfirmed) |
| Europa | as Moon: 250 Hz, 30% (unconfirmed) |
| Io | as Moon, plus faint grit on the hull: 350 Hz, 30% (unconfirmed) |
| Saturn's rings | as Moon, plus small ice ticks on the hull: 300 Hz, 30% (unconfirmed) |
| Deep space | 200 Hz, 25% (unconfirmed) |
| Mars | thin CO2 air, about 240 m/s, high notes fade fast: 1200 Hz, 45%, more with distance (unconfirmed) |
| Titan | dense cold air carries sound well, about 195 m/s: 3500 Hz, 110%, long tail (unconfirmed) |
| Earth | 8000 Hz at close range, 100%, about 340 m/s (unconfirmed) |

Reading: [NASA JPL on Mars sounds](https://www.jpl.nasa.gov/news/what-sounds-captured-by-nasas-perseverance-rover-reveal-about-mars/), [Titan acoustics paper summary](https://acoustics.org/pressroom/httpdocs/153rd/hanford.html), [planetary acoustics guide](https://acousticstoday.org/wp-content/uploads/2017/07/Article_2of4_from_ATCODK_3_1.pdf).

With air, delay distant blasts by distance/speed (cap 0.5 s).

## Music that reacts (suggestions)
- Export layers: pad, bass, drums, arpeggio, lead.
- Calm: pad and bass. Enemies near: add drums. Heavy attack: add arpeggio and lead.
- Low hull: muffle the music with a low-pass and add a heartbeat.
- Boss: sting on arrival; phase 1 drums and low saws, phase 2 adds the horn motif, phase 3 adds 16th hats and raises tempo about 8%.
- Switch on bar lines; duck under warnings.
