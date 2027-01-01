// Made levels: a floor, a pool or pit, a rough wall at the end of it, a roof. All from a seed.
import {rng} from './h.mjs';
export function makeLevel(seed,jobs={}){
  const r=rng(seed*2654435+17),W=480,HH=420,cells=new Uint8Array(W*HH);
  const S=1,HA=2,WA=4;const set=(i,j,v)=>{if(i>=0&&i<W&&j>=0&&j<HH)cells[j*W+i]=v;};
  const FY=300;                       // the floor
  const noise=(amp,len)=>{const a=[];let v=0,t=0;for(let k=0;k<700;k++){if(k%len===0)t=(r()-0.5)*2*amp;v+=(t-v)/(len*0.5);a.push(Math.round(v));}return a;};
  const fl=noise([0,1,2,4][Math.floor(r()*4)],12+Math.floor(r()*20));
  const X=170+Math.floor(r()*190);    // the wall's foot, facing left
  const face=noise([0,2,5,9,14][Math.floor(r()*5)],6+Math.floor(r()*22));const lean=(r()-0.5)*[0,0.3,0.9,1.6][Math.floor(r()*4)];
  const thick=r()<0.35?6+Math.floor(r()*50):400;  // a thin wall opens into the air behind
  const mat=r();                       // soft, hard, or a mix
  const roof=r()<0.5?FY-60-Math.floor(r()*80):0;const rn=noise(8,15);
  const floorHard=r()<0.35;
  for(let i=0;i<W;i++){for(let j=FY+fl[i];j<HH;j++)set(i,j,S|(floorHard&&j<FY+fl[i]+14?HA:0));if(roof)for(let j=0;j<roof+rn[i];j++)set(i,j,S);}
  // the wall
  const colAt=(j)=>X+face[j]+Math.round((FY-j)*lean);
  for(let j=0;j<FY+40;j++){const c=colAt(j);for(let i=Math.max(0,c);i<Math.min(W,c+thick);i++){if(j>=FY+fl[i]&&j>FY)continue;let h=0;if(mat<0.5)h=0;else if(mat<0.62)h=HA;else if(mat<0.8)h=(Math.sin(i*0.13+seed)+Math.sin(j*0.17+seed*3)>0.9)?HA:0;else if(mat<0.9)h=(j<FY-30)?HA:0;else h=(i-c<3)?0:HA;set(i,j,S|h);}}
  // what is under the stair's end: a pool or a pit before the wall (sometimes reaching right up to it), or plain floor
  const kind=r();let px0=X-20-Math.floor(r()*100),px1=X+(r()<0.5?0:-Math.floor(r()*18));
  if(kind<0.65){for(let i=px0;i<px1;i++){for(let j=FY-12;j<HH-8;j++)if(j>=FY+fl[i]-1||j>FY-12)if(j>=FY+fl[i])set(i,j,kind<0.35?(j>FY+5?WA:0):0);if(kind>=0.35)for(let j=FY+60+Math.floor(fl[i]);j<HH;j++)set(i,j,S);}
    // cut the wall's foot away over the pit, sometimes
    if(r()<0.4)for(let j=FY-Math.floor(r()*30);j<HH-8;j++)for(let i=px0;i<X+40;i++)if(i<X+Math.floor(r()*3)+Math.floor(20*((FY+20-j)/50)))if(j<FY+5)set(i,j,0);}
  // lumps in the air: a hanging lump, a spike from the roof, snow bits
  if(r()<0.3){const lx=X-10-Math.floor(r()*50),ly=FY-25-Math.floor(r()*50),lr=2+Math.floor(r()*7),lh=r()<0.4?HA:0;for(let j=-lr;j<=lr;j++)for(let i=-lr;i<=lr;i++)if(i*i+j*j<=lr*lr)set(lx+i,ly+j,S|lh);}
  const level={size:{w:W,h:HH},total:10,need:8,jobs:{guard:9,dig:9,tunnel:20,slant:9,climb:0,glide:9,build:20,...jobs},spawn:{first:0.6,every:1,x:30,y:FY+fl[30],dir:1},door:{x:-400,y:50},backLimit:-1000,seed:1,text:{start:'',allHome:''}};
  return {name:'made'+seed,level,cells,X,px0,px1};
}
