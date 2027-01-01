cd /home/claude/work/critter
O=/home/claude/work/out/levels4
for l in ${LV:-stand-guard dig-down soft-landing turn-back}; do
  python3 tools/render_level.py $l --width 1075 --tiles-only --no-check --out $O/$l.png > $O/tiles_$l.log 2>&1
  echo "$l exit $?"
done
echo ALLDONE
