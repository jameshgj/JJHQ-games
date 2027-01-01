# Step 2e (levels6/C): four cures on Levels 8 and 9
- before/ holds copies of both level folders as found (do not overwrite).
- try/ = scratch builds. Live levels not yet changed.
- done: read brief, report, scripts.
- next: work out blueprint edits in try/, compare with out/check4/cured (diffmask.py A/mask.bin B/mask.bin), install, proofs 1-6.
- (11:45) exact masks reached in try/final/ (finish.py + pin.py/fix*.py): 0 cells differ from check4/cured on both. Live levels NOT yet changed.
- trying smoother version (trace4.py: crisp pieces traced at quarter-unit precision) so the pictures do not get stair-stepped edges; if it fails, install try/final/.
- (install) smooth version (smooth.py, bp8s.json, bp9s.json -> try/final) INSTALLED into critter/levels; copies of installed files in installed/. 0 cells differ from check4/cured.
- next: proofs 1-6 (sim, checker scripts, sweeps before/after, ae.mjs, fuzz 4 seeds x 2, masks png).
- (11:52) proof 1 done: sim two-ways-down 10 home 83.909; long-way-round 10 home 79.829.
- running detached: q1.sh (sweeps after, second8, line8b, line8c), q2.sh (sweeps before via before_root/, fine, wall9b, door9, door9b, ae). Logs in logs/ (q1.log, q2.log say when each ends; Q1DONE/Q2DONE).
- after: fuzz (q3), compare sweeps, masks png, report.
- (12:10) proofs 2, 3, 4, 6 done and as expected (logs/: fine 0 bad of 760; wall9b all taken; door9/door9b 0; second8 0 spent; line8b/8c 0; ae before=after;
  sweeps: no new lost/stuck row; L9 has 28 "spare 0" guard rows both before and after, all answerable by releasing the guard: spare0.mjs, spare0b.mjs; masks pngs made).
- running: q3.sh, q4.sh = fuzz (logs/fuzz_*.txt; Q3DONE/Q4DONE in logs/q3.log, q4.log). Then report and DONE.
- (12:24) proof 5 done: fuzz 1000 x seeds 13,59,17,71 both levels: 0 failed, except the known L9 seed 17 game 1700358. All steps complete; report sent.
