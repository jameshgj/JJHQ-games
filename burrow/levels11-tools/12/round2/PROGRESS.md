# Level 12 round 2 (decoys) - progress
- Read brief, round 1 note, check. Round-1 ground untouched in ../round1_level/.
- gen.py here (params burrow A Bw C door); build.sh; V=name makes trial ground in v_name; D=<dir> picks ground for lib.mjs; tap.mjs = know-nothing player.
- Plan: burrow 84 -> 24 (backLimit = burrow-2, else the band never goes left), decoy A room x 10-92 under top ice, decoy B wall x 78-110 in the 2L floor, blind room x 12-78.
- A+B alone: tapper 17% (1 s), 15.7% (4 s) -> C needed. C = gap in the middle floor (lid x126) into a sealed room x108-200 in the bottom row; door 104 -> 244. Trial: 2.8% / 6.0%, sim 77.0 s.
- BUILT into levels/blue-ice (gen.py defaults). Next: look at images, then proofs one at a time.
- Final ground: BW=76 C=116 (moved C left: margin from gap2's fall; stack.mjs 0 lost, longest 130). sim 77.2 s. tap.txt 1.3/2.8/5.6/5.6% (0.5/1/2/4 s). topo.txt OK.
- queue.sh running detached (queue.log ends ALL): sweep, clumsy, one, loss, solve, fuzz x4.
- DONE on final ground: sweep (rc 0), clumsy (sd8 p.3 99.6%), one.mjs (0 cannot-finish outside decoy A/C), loss rows 1-2 (0 lost, 130). Waiting: loss row 3, solve, fuzz; then node rows.mjs (stuck rows), NOTE2.md.
- ALL proofs done, NOTE2.md written, reported to lead.
