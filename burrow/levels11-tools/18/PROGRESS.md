# Level 18, "Both Sides" (`both-sides`): progress

## The design (worker chat, 1 Jan)
A shelf with a drop at each end. LEFT: a wide crevasse, 177 deep (just deadly), so that ANY stair under the lip breaks the
fall. RIGHT: a narrow shaft, about 205 deep, too narrow for a stair. Under the shelf, from left to right: the crevasse's
floor, a pit with ice sides (one way: nobody climbs back out), an ice wall with a plug of snow at its foot, the door hall,
a ledge under the shaft with the door tucked beneath it. The pit's floor lies 8 lower than the hall's: from the pit a Tunnel
meets the 8-high ice kerb under the plug (refused, kept); from the hall it runs over the kerb, and the band steps up 8.
So: the stair can only be built by whoever went down on the left, the plug only opened by whoever went down on the right.

## Done
- L18 taken (11:49 Pacific), machine set up (READY), brief and standards read.
- Measuring helper: sweep (sweep.txt, replays rp.txt), points a to e (ae18_*.txt, misc.txt, shelfb.txt, first_w.txt),
  solver (solve.txt), own search (skip_*.txt: 60,000 a tray, no win with a job less, no win round the idea), fuzz 4 x 1000,
  0 failed. NOT FAIR found: a Build given on the shelf loses lemmings (shelfb.txt; a roof 20 above the shelf cures it).
## In hand
- The shape: gen18.py, blueprint, mask, sketch; a first demo.
## Next
- Sweep and reshape; points a to e; solver; fuzz; the independent Opus check.
