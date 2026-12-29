const G=window.__game,k=window.__k,h=G.hero;G.firing=true;
if(k[5]&&!window.__done){window.__done=1;}
return [+(k[0]-window.__terrain.TS()-h.y).toFixed(0),k[4],k[6]||0,k[5]?1:0,G.ch.length,G.ch.filter(c=>!c.rest&&c.size>2.5).length,G.shield,h.alive?1:0];
