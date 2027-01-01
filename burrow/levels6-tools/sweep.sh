for H in 14 18 22; do for face in 195 230 270; do
  python3 gen.py up $H 70 $face; bash mk.sh up-and-over >/dev/null
  echo "H=$H face=$face"; nice -n 15 node probe.mjs up-and-over --budget 60 --bin 8 2>&1 | grep -v '^PROBE'
done; done
