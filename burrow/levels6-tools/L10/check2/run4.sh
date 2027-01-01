node sd2.mjs 196,198,200,202,204,206,208,210,212,214,216,218,220,222,224,225,227,228,230 3 dig near > sd_dig.log 2>&1
NOKERB=1 node sd2.mjs 226,232,234,235,236,237 3 dig nokerb > sd_nokerb.log 2>&1
node sd2.mjs 160,172,184,196,208,214,220,226,229,232,235,238 3 tunnel tun > sd_tun.log 2>&1
touch run4.done
