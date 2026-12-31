# Builder A progress

- [x] change 1: done, saved in after_change1/. Broken copies (broke/*.txt) give the right words.
- [x] change 2: done, saved in after_change2/. rules_fair 506/0 (13 new fail before); run/A2 equals run/before;
      diag1 T40 R161 S0; 5900532 passes (shape/); fuzz2 (seeds 43 47): 99 of 6000 games fail, none "short of its work".
- Open for the lead: every fuzz failure = two workers on the same ground (cls1/, cls2/, who_*.txt).
      Candidate cure NOT applied: proposal.diff (proposal/), 99 failing games -> 7 (replay99.txt).
- [x] reported after change 2; waiting for change 3.
