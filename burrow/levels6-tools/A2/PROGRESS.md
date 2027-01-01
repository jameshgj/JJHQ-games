# A2: Levels 7 and 8 (step 2c)
- [ ] L8: before runs; shape; proofs; report
- [ ] L7: before runs; shape; a-e; sweep; solve; fuzz; report
- backups in before/, checker scripts copied to ck/
- L8: ice under first cave moved x184 -> x150 (blueprint). sim 10 home 83.909. my/shafts.mjs: no column open in both floors (before 163-182). line8b/c + sweep after running.
- L7: trial builds in try/ (my/mk7.py, c.mjs): lip 56, spawn 210, water 358..410, every 1.0 gives third guard 8. Live level not yet touched.
- L7 installed (blueprint, demo): sim 10 home 44.753. Queues running (queue.sh): sweeps after/before, checker scripts after/before (logs/, before7/, ck_after/).
- 09:42 restart checked: queues alive (line8b after -> fuzz L7; solve L7 -> ten.mjs). L7 a-e measured (c, d, d2, far, e.mjs in my/). Next: collect, fuzz L8, report.
- 09:5x L7 solve done, ten.mjs: 0 ten-home wins without Guard; sweep lost rows all recoverable (my/rec.mjs guard 106/106, my/recb.mjs build 17/17 -> 10 home). Running: line8b -> fuzz L7 (fuzz_hold-the-line.txt); q_l8.sh = solve L8 + fuzz L8.
## Final (10:1x)
- [x] L8 done: sim 10 home 83.909; sweep before/after lost 24/24, spare0 0/0; line8b/c clean; solve ok; fuzz 13,59,17,71: 0 failed.
- [x] L7 done: sim 10 home 44.753; fuzz 4 seeds 0 failed; a-e measured. Not met: (c) Guard right of burrow x>210 also turns newcomers; (e) early Build (x<282) still drowns unless a second Build; two Builds can pass 8-9 without Guard (never 10).
- Report sent.
DONE
