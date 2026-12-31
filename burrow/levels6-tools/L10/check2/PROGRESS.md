# Check 2 progress (Claude Opus 5.6)
- Setup: scripts copied from check/. Note: a left-over `node d.mjs 3 0` of the first checker (pid 21324) is still running on this machine (endless loop, its `break` never comes); not mine, left alone.
- 1 done: no pass without a Guard found. One Build alone: at most 4 (p1a). WITH Digs on the stair: up to 6 home (p1d/p1e, six.mjs), so "at most 4" is wrong, but 6 also is the ceiling when Dig is mashed every frame with endless Digs (mash.mjs). Random whole-level plays p1c: to be finished.
- 2a done: no tap for 200 s, Build at 160..238: nobody lost, all off the block (far0.mjs, 30/60/20 fps). 239, 240: Build loses 8-9.
- 2b in hand: extra Guard/Dig (g.mjs).
- 2b: extra Guard near the pool, Build 160/196/238 every 3rd frame: 0 drowned, 10 home in r2/r10/stand/hold (g_*_near.log). Sending the shaft's own guard first while the extra one stands loses up to 10 to the shaft.
- 1 random p1c_101: 15000 plays, 0 passes.
