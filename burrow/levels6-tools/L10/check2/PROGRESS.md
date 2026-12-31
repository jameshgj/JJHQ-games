# Check 2 progress (Claude Opus 5.6)
- Setup: scripts copied from check/. Note: a left-over `node d.mjs 3 0` of the first checker (pid 21324) is still running on this machine (endless loop, its `break` never comes); not mine, left alone.
- 1 done: no pass without a Guard found. One Build alone: at most 4 (p1a). WITH Digs on the stair: up to 6 home (p1d/p1e, six.mjs), so "at most 4" is wrong, but 6 also is the ceiling when Dig is mashed every frame with endless Digs (mash.mjs). Random whole-level plays p1c: to be finished.
- 2a done: no tap for 200 s, Build at 160..238: nobody lost, all off the block (far0.mjs, 30/60/20 fps). 239, 240: Build loses 8-9.
- 2b in hand: extra Guard/Dig (g.mjs).
