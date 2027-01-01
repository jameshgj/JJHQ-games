# Brief: the independent check of the joined rules (step 7 of N1). One Opus helper that wrote none of it
Aim under 120,000 tokens. Read-only on `burrow/game/`; write your scripts and `REPORT.md` under `burrow/rulesN1/opus/`. Your task is to
break the merge, not to confirm it. State only what you ran, with the command that shows it.

What was joined: line (a) = `studio` at `6cbad3d` (changes A and B on top of `8fba87d`); line (b) = `f17f8c4`, `6a4e0e4`, `df124ac`,
`fc99fb9` of `work/critter-escape-rules-8b`, here `23e7994`, `1872a0a`, `49011fe`, `2d0bb6d`; then a comment (`5401e7a`) and one line of the
fuzz check (`066c9ec`). The rules' sentences: `burrow/game/TAPS.md`, "Rules that changed on 31 Dec (2.7)", and
`handoff/critter-escape-rules-next-taps.md`.

1. Each conflict's resolution, line by line: `git diff 6cbad3d HEAD -- burrow/game/engine/rules.js` and the same against
   `origin/work/critter-escape-rules-8b`. Git saw two conflicts (the head of `bite()`, the end of `rules_fair.mjs`). Look for what git could
   not see: every test on `hard`, `wood` and `stair` in code that line (b) wrote before ice under a stair stayed ice.
2. A and B still hold: take each out of the joined rules in a scratch copy and name the checks of `rules_fair.mjs` that go red (the three E1
   checks; the 22 of B), then the same for each of line (b)'s four changes. A change that can be taken out with nothing going red is a finding.
3. Each of line (b)'s four changes still does what `handoff/critter-escape-rules-8b.md` says, on real levels with cases of your own.
4. At least twenty probes of your own around stairs near ice and water on Levels 7 (`hold-the-line`), 9 (`long-way-round`) and 10
   (`home-before-dark`), at 1/30, 1/60 and .05 s a step. Ideas, where the two lines meet: a Tunnel from a stair whose foot, middle or end lies
   on ice; the last twig laid beside or over ice, and over water; a stair that ends at ice, or at snow with ice close behind; a Build begun at
   a brink of ice, or with its first piece reaching back over ice; a Dig or Slant on that twig or that first piece; a job given back where the
   ground another lemming took had ice under it; two stairs that cross over ice; a stair built over a stair.
   For each: the sentence it tests, what you expected, what the joined rules did, what line (a) and line (b) alone do.
5. The fuzz check's `cuttableIn()`: is `!hard[c]` right for every caller?

Ready to use: `burrow/rulesN1/proofs/` (README there: every stair proof of both lines on any version of the rules; paths are of a machine set
up as `toolkit/setup.sh` does, with frozen game trees in `/home/claude/work/out/rulesN1/`) and `burrow/rulesN1/own/follow.mjs`.
Report: PASS, FAIL or ADVICE for each item, at most 100 lines.
