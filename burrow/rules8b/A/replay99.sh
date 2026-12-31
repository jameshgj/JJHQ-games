#!/bin/bash
# Every game that failed in cls2, replayed under the candidate cure
A=/home/claude/work/out/rules8/A; cd $A/proposal; rm -f $A/replay99.txt $A/replay99.done
node -e 'const fs=require("fs");for(const f of fs.readdirSync(process.argv[1]).filter(f=>f.startsWith("cls_")))for(const l of fs.readFileSync(process.argv[1]+"/"+f,"utf8").split("\n").filter(Boolean)){const j=JSON.parse(l.slice(2));console.log(j.level,j.seed)}' $A/cls2 | while read l s; do node tests/fuzz_rules.mjs --level $l --replay $s | grep -v '^actions' | tr '\n' ' ' >> $A/replay99.txt; echo >> $A/replay99.txt; done
echo done > $A/replay99.done
