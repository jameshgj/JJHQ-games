#!/bin/bash
# Every game that failed in cls1 and cls2 (and lwr17), and B's two, replayed on a fresh copy of the live game
A=/home/claude/work/out/rules8/A; rm -rf $A/a3copy/tests $A/a3copy/engine; mkdir -p $A/a3copy; cp -r /home/claude/work/critter/{engine,tests,levels,package.json} $A/a3copy/; cd $A/a3copy; rm -f $A/replay178.done
node -e 'const fs=require("fs"),A=process.argv[1],seen=new Set();for(const f of [...fs.readdirSync(A+"/cls1").map(f=>"cls1/"+f),...fs.readdirSync(A+"/cls2").map(f=>"cls2/"+f),"cls_lwr17.txt"].filter(f=>/cls_.*txt$/.test(f)))for(const l of fs.readFileSync(A+"/"+f,"utf8").split("\n").filter(Boolean)){const j=JSON.parse(l.slice(2));seen.add(j.level+" "+j.seed)}seen.add("home-before-dark 6100381");seen.add("level1 5300836");console.log([...seen].join("\n"))' $A > $A/replay178.list
: > $A/replay178.txt; while read l s; do node tests/fuzz_rules.mjs --level $l --replay $s | grep -v '^actions' | tr '\n' ' ' >> $A/replay178.txt; echo >> $A/replay178.txt; done < $A/replay178.list
echo done > $A/replay178.done
