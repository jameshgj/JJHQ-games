const G=__game,e=G.fo[0],T=__terrain,C=__scene.cam,D=Math.PI/180,[r,p,y]=[[0,0,0],[-45,0,0],[45,0,0],[90,0,0],[180,0,0],[0,40,0],[0,-40,0],[0,0,50]][window.__k++%8].map(a=>a*D);
const f=[Math.sin(y)*Math.cos(p),Math.cos(y)*Math.cos(p),Math.sin(p)],q=[Math.cos(y),-Math.sin(y),0],u=[q[1]*f[2]-q[2]*f[1],q[2]*f[0]-q[0]*f[2],q[0]*f[1]-q[1]*f[0]];
G.spd=0;e.v=f.map(a=>a*100);e.u=u.map((a,i)=>a*Math.cos(r)+q[i]*Math.sin(r));e.rr=0;e.x=C.x-f[0]*1.7;e.s=T.TS()+C.y+19-f[1]*1.7;e.z=C.h-3.4-f[2]*1.7;return [r,p,y].map(a=>Math.round(a/D));
