# Starskull music

Four tracks, each split into **base** (drums, bass, pads) and **top** (tune, arpeggios, effects). "Intensity" adds the top and opens up the sound. Track changes crossfade from a bar line.

## (a) Moon level

| Moment | Track | Intensity |
|---|---|---|
| Open ground | C Vacuum | 0.35: mostly heartbeat and pads |
| Canyon | B Canyon tension | 0.6 |
| Heavy fight (wave 6) | A Neon run, from its full section | 1.0 |
| Boss, phase 1 / 2 / 3 | D Skull | 0.5 / 0.75 / 1.0 |
| Low hull | same track | muffled until repaired |
| Level clear | fades out over 2.5 s | the level-clear jingle plays alone |
| Ship lost | fades out in 0.4 s | the dying-fall effect plays alone |

Big explosions dip the music briefly.

## (b) Later worlds (proposals to react to; all original music)

| World | Key, scale | BPM | Lead sounds | Signature sound | Fight / boss |
|---|---|---|---|---|---|
| Mars, Valles Marineris | E Phrygian | 100 | low reed synth, distant horn | dusty wind, very long wall echo | hand drums / horns in low fifths |
| Saturn, Keeler Gap | F sharp Lydian | 118 | glass mallets, arpeggio | ice grains ticking side to side | arpeggio doubles / bells turn sour |
| Titan, Vid Flumina | B flat Dorian | 84 | warm, slow brass pad | thick liquid drips and slow surf | deep toms / sub drone and groaning brass |
| Europa, Conamara Chaos | C sharp minor | 75 | bowed glass, soft sine | ice creaking and cracking below | brittle percussion / huge cracks on the downbeat |
| Io, Loki Patera | G Phrygian dominant | 132 | distorted saw, metal hits | lava bubbling, eruption swell | double-time drums / choir-like stabs |
| Earth, 66,000,000 BC | D minor pentatonic | 110 | wooden flute, log drums | invented creature calls overhead | layered drums / bone rattles, giant low horn |
| Earth today, Ha Long Bay | A major pentatonic | 104 | plucked strings, soft marimba | water lapping, echo off rock towers | faster plucks, kit / minor key, big drum |
| Earth 3000, neon city | F minor | 128 | bright square lead, synth bass | passing-traffic whoosh in time | breakbeat / half-time, detuned siren |
| Earth After, drowned ruins | G Mixolydian, turning minor | 80 | worn, wobbly piano-like keys, strings | dripping water, rusted metal groan | sparse heavy drums / the piano tune reversed |
| Graveyard Orbit | C minor with raised 7th | 96 | cold bell, filtered choir | dead radio beeps, hull knocks | industrial clanks / broken rhythm |
| Sagittarius A* | whole tone | 60, felt as 120 | very long sine and saw swells | pitch sliding ever downward | pulse speeds up / everything bends and stretches |

## (c) Hooking it in (builder)

`index.html`, before `game.js`:

    <script src="music.js"></script>

`game.js`:

    // top level
    Music.load('assets/music/'); let musicCue = '';
    // start(): runs inside the tap, so this unlocks iPhone audio
    Music.unlock(); Music.pause(false); Music.muffle(false); Music.stop(0.1); musicCue = '';
    // update(dt), after G.t and G.scroll advance
    if (h.alive && !G.endT) {
      const cue = G.t >= 57 ? 'boss' : G.t >= 43.4 ? 'fight' : canyonAt(TS()).D > 0.5 ? 'canyon' : 'open';
      if (cue !== musicCue) { musicCue = cue; Music.section(cue); }
    }
    // bossAct(), where e.ph=ph is set
    Music.bossPhase(ph);
    // hurt() after G.hull--, and applyCap() after a hull repair
    Music.muffle(G.hull <= 1);
    // boss killed (the if(e.heavy) block)
    Music.stop(2.5);
    // ship lost, in hurt() and crash()
    Music.stop(0.4);
    // finish()
    Music.stop(2.5);
    // pause(on)
    Music.pause(on);
    // sound button, after Snd.mute(...)
    Music.mute(Snd.muted);
    // inside Snd.boom(big)
    if (big) Music.duck(0.8);

Remove every `Snd.music(...)` call, or the old loop plays on top.

## Not yet checked

No one has heard the layers, and nothing has run in a real browser or iPhone (timing was checked with stand-in audio). The silent switch may mute it.
