while pgrep -f 'g.mjs [0-9]' >/dev/null; do sleep 3; done
node e4.mjs 196 3 > e4_196.log 2>&1
node dbl.mjs 196 6 30 > dbl_196_30.log 2>&1
node g.mjs 196 3 all r2,r10,stand > g_196_all.log 2>&1
node stairdig.mjs 160,166,172,178,184,190,202,208,214,226,229,231,232,233,234,235,236,237,238 3 > stairdig.log 2>&1
node e4.mjs 238 6 > e4_238.log 2>&1
node e4.mjs 160 6 > e4_160.log 2>&1
node dbl.mjs 238 9 60 > dbl_238_60.log 2>&1
node p1c.mjs 202 15000 >p1c_202.log 2>&1
touch run2.done
