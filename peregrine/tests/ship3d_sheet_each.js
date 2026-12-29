// one attitude a frame: roll, pitch, yaw
const G=window.__game,h=G.hero,P=[[0,0,0],[-30,0,0],[60,0,0],[90,0,0],[180,0,0],[0,20,0],[0,-20,0],[0,0,20]][window.__k++%8];
G.inv=0;G.shake=0;h.pose=true;h.roll=P[0];h.pitch=P[1];h.yaw=P[2];h.bank=0;h.vx=0;h.vy=0;h.tx=h.x;h.ty=h.y;return P;
