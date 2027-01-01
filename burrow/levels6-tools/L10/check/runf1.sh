(node f1.mjs 0 2 0; node f1.mjs 1 2 0; node f1.mjs 2 2 0) > f1a.log 2>&1 & 
(node f1.mjs 0 2 1; node f1.mjs 1 2 1; node f1.mjs 2 2 1) > f1b.log 2>&1 &
wait; touch f1.done
