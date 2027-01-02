# check of Level 12: progress
- sim re-run: 10 home 85.6 s. Scripts: lib.mjs (own engine probes), topo.py, windows.mjs, one.mjs (single strays), two.mjs, sloppy.mjs, taps.mjs
- one.mjs done: 5206 wasted singles, 0 unfinishable (one.log). topo/windows done. running two.mjs, sloppy.mjs
- 14:22 resumed after server restart. wrote loss.mjs (random loss/skip), taps.mjs (own taps); two.mjs to be rerun smaller if timeout killed it
- runs.sh detached: two.mjs 300 -> two300.log, loss.log, fuzz101/2027.log, runs.done at the end. taps.txt done
- runs2.sh detached after runs.sh: two400.log, trays.log, runs2.done. KEY: know-nothing random tapper (1 tap/s, 300 s) wins 92% (sloppy.log). Table-tray judged in trays.log. Then write CHECK.md
- fuzz 101, 2027: 0 failed; loss.log done
- BUG in my clumsy player (gave up while the last worker was still working): fixed, rerun in clumsy.log; the 'knows the idea' rows in sloppy.log and trays.log are VOID
- CHECK.md written; all done
