import shutil,os
src='/home/claude/work/out/rules8/snap2/critter/';b='/home/claude/work/out/rules8/check/brk/'
B={
'giveback_never':("function jobOver(state, b, job) {\n","function jobOver(state, b, job) {\n  return;\n"),
'hold_never':("if (found === 'stair' && !keep) {","if (false) {"),
'endsatstair_nothing':("  if (inBox(state, x0, y0, x1, y1) !== 'stair') return false;","  return false;"),
'giveback_always':("  if (b.bit) return;\n  b.bit = true;  ","  b.bit = true;  "),
'giveback_twice':("  b.bit = true;                                   // once\n",""),
'floored_old':("|| isStair(state, x, y + 0.5);","|| false;"),
'no_sill_laid':("        laySill(state, b.x, b.y, dir, far);\n",""),
'bit_too_early':("if (!why && found === 'ground') b.bit = true;","if (!why && found) b.bit = true;"),
'sill_cells_unmarked':("else if (bare) return;",""),
}
t=open(src+'engine/rules.js').read()
for k,(a,c) in B.items():
  assert t.count(a)==1,(k,t.count(a))
  d=b+k; shutil.rmtree(d,ignore_errors=True); shutil.copytree(src,d); open(d+'/engine/rules.js','w').write(t.replace(a,c))
print(*B)
