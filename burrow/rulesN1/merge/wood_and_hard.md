# Every use of `wood` and every test of `hard` in the joined `engine/rules.js`, held against B's sentence
Read by the Sonnet helper that made the merge. B: ice or stone under a stair stays ice or stone; no cut removes it.

- `wood`: the grid's start; `carve()` (says 'hard' before it removes anything); `addStep()`; `giveBuild()` (asks only whether the pictured stair
  stands). All agree. The comment in `boreFrom()` was no longer true and was put right (`5401e7a`).
- `hard`: `isHard`, `carve`, `digClips`, `clearSpot` (the bare flag), `bite`, `atHand`. All agree.
- Through those: `whyNoBite`, `tunnelBite`, `giveTunnel`, `begin`, `cut`, `untaken`, `endsAtStair`, `stopDigging`, `breakCrust`, the tidying of a dig and of a
  tunnel. All agree.
- Users of `isGround` and `isStair` (ice under wood is not `stair`, so it is ground): `underfoot`, `crackAhead`, `wallAtStair`, `wallAhead`, `boreFrom`,
  `wallClose`, `underStair`, `stride`, `reachBack`, `nextPiece`. All agree.
