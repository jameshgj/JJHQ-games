const fs=require("fs");const d=process.argv[2];const all={};
for(const f of fs.readdirSync(d).filter(f=>/^cls.*txt$/.test(f)).sort()){const rows=fs.readFileSync(d+'/'+f,"utf8").split("\n").filter(Boolean).map(l=>JSON.parse(l.slice(2)));
 const c={};for(const j of rows){const k=j.job+" | "+(j.worker?"worker ahead":"no worker at give")+" | "+(j.shared?"shares cut":"no shared cut")+(j.kinds.join()!=="a spent Dig, Tunnel or Slant removed no ground"?" | kinds: "+j.kinds.join(' + '):"");(c[k]??=[]).push(j.seed)}
 console.log(f,rows.length);for(const k in c)console.log('   ',c[k].length,k,'e.g.',c[k].slice(0,8).join(' '));}
