cd /home/claude/work/critter
O=/home/claude/work/out/levels4
for l in ${LV:-soft-landing dig-down stand-guard turn-back}; do
  s=$(date +%s)
  python3 tools/render_level.py $l --width 1075 --tiles --out $O/$l.png > $O/$l.log 2>&1
  rc=$?
  if [ $rc = 0 ]; then python3 -c "from PIL import Image; Image.open('$O/$l.png').convert('RGB').save('levels/$l/start.jpg', quality=92)"; fi
  echo "$l exit $rc $(( $(date +%s) - s )) s"
done
echo ALLDONE
