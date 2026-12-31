// Renders every effect of game/sfx.js with an OfflineAudioContext at 48 kHz in headless Chrome and measures it.
//   node peregrine/tests/sfx_measure.mjs      writes the table into reference/sfx-notes.md and the picture sheet.jpg (OUT=<folder>)
// sfx_test.mjs imports the same renders, so the table and the test cannot disagree.
import {createRequire} from 'module';import {fileURLToPath} from 'url';import {spawnSync} from 'child_process';import path from 'path';import fs from 'fs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..'),puppeteer=createRequire(ROOT+'/toolkit/')('puppeteer-core');
export const SR=48000;
// the lengths asked for, in seconds; those marked * had none given and are this file's own design lengths
export const WANT={gun:.05,hit:.06,kill_small:.35,kill_big:.7,chain:.36,enemy_warn:.28,enemy_bolt:.2,bolt_pass:.3,shield_hit:.3,hull_hit:.4,lock:.08,
  missile_mark:.05,missile_launch:.5,pickup:.4,warn_ground:.36,gap_warn:.36,flyby:.4,ship_lost:1.2,ui_tap:.03};
export const OWN=['chain','enemy_warn','warn_ground','gap_warn'];

export async function open(){
  const b=await puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',protocolTimeout:600000,args:process.env.NOSANDBOX!=='0'?['--no-sandbox']:[]});
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('about:blank');await page.addScriptTag({content:fs.readFileSync(path.join(HERE,'../game/sfx.js'),'utf8')});
  return {page,errors,close:()=>b.close()};
}

// calls: [[name, opts], ...]; noiseDb adds pink noise at that RMS into the master chain.  Returns the left channel.
export async function render(page,calls,seconds,noiseDb){
  const b64=await page.evaluate(async(calls,seconds,noiseDb,SR)=>{
    const ac=new OfflineAudioContext(2,Math.ceil(seconds*SR),SR);if(!Sfx.init(ac,ac.destination))throw new Error('init failed');
    if(noiseDb!=null){const n=ac.createBuffer(1,ac.length,SR),d=n.getChannelData(0);let b0=0,b1=0,b2=0,s=12345,sum=0;
      for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;const w=s/1073741823.5-1;b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;d[i]=b0+b1+b2+w*.1848;sum+=d[i]*d[i];}
      const g=Math.pow(10,noiseDb/20)/Math.sqrt(sum/d.length);for(let i=0;i<d.length;i++)d[i]*=g;const src=ac.createBufferSource();src.buffer=n;src.connect(Sfx.input);src.start();}
    for(const [name,o] of calls)if(!Sfx.play(name,o))throw new Error('play failed: '+name);
    const u=new Uint8Array((await ac.startRendering()).getChannelData(0).slice().buffer);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(t);
  },calls,seconds,noiseDb===undefined?null:noiseDb,SR);
  const buf=Buffer.from(b64,'base64');return new Float32Array(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length));
}

function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
  for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,h=len>>1;for(let k=0;k<h;k++){const c=Math.cos(a*k),s=Math.sin(a*k);for(let i=k;i<n;i+=len){const vr=re[i+h]*c-im[i+h]*s,vi=re[i+h]*s+im[i+h]*c;re[i+h]=re[i]-vr;im[i+h]=im[i]-vi;re[i]+=vr;im[i]+=vi;}}}}

const db=v=>20*Math.log10(Math.max(v,1e-9));
export function measure(x){
  const w=96;let top=0,peaks=[],peak=0;                       // 2 ms windows
  for(let i=0;i<x.length;i+=w){let m=0;for(let j=i;j<i+w&&j<x.length;j++)m=Math.max(m,Math.abs(x[j]));peaks.push(m);top=Math.max(top,m);}
  peak=top;let k=peaks.length-1;while(k>0&&peaks[k]<top*.01)k--;const n=Math.min(x.length,(k+1)*w);
  let s=0;for(let i=0;i<n;i++)s+=x[i]*x[i];
  let N=1;while(N<x.length)N<<=1;const re=new Float64Array(N),im=new Float64Array(N);re.set(x);fft(re,im);
  let all=0,cen=0,lo=0,mid=0,hi=0,top4=0,warn=0;
  for(let i=1;i<N/2;i++){const f=i*SR/N,e=re[i]*re[i]+im[i]*im[i];all+=e;cen+=f*e;if(f<150)lo+=e;else if(f<1000)mid+=e;else if(f<4000)hi+=e;else top4+=e;if(f>=500&&f<=3000)warn+=e;}
  return {len:n/SR,peak:db(peak),rms:db(Math.sqrt(s/n)),lo:lo/all,mid:mid/all,hi:hi/all,top:top4/all,centroid:cen/all,warn:warn/all,full:x.reduce((c,v)=>c+(Math.abs(v)>=.999?1:0),0)};
}

export async function renderAll(page){
  const out={},names=await page.evaluate(()=>Sfx.names);
  for(const name of names){const x=await render(page,[[name,{gain:1,jitter:false,n:name==='chain'?2:undefined}]],Math.max(.2,WANT[name]*1.8+.05));out[name]={x,m:measure(x)};}
  return out;
}

export function table(all){
  const pc=v=>Math.round(v*100)+'%';
  const rows=Object.entries(all).map(([n,{m}])=>`| ${n} | ${m.len.toFixed(3)} (${WANT[n].toFixed(2)}${OWN.includes(n)?'*':''}) | ${m.peak.toFixed(1)} | ${m.rms.toFixed(1)} | ${pc(m.lo)} | ${pc(m.mid)} | ${pc(m.hi)} | ${pc(m.top)} | ${Math.round(m.centroid)} |`);
  return ['| effect | length s (asked) | peak dBFS | RMS dBFS | under 150 Hz | 150 Hz to 1 kHz | 1 to 4 kHz | over 4 kHz | centroid Hz |','|---|---|---|---|---|---|---|---|---|',...rows].join('\n');
}

const PY=`
import sys,json,numpy as np
from PIL import Image,ImageDraw
d=sys.argv[1];names=json.load(open(d+'/names.json'));SR=48000
W,RH=1200,120;img=Image.new('RGB',(W,RH*len(names)+24),(16,18,24));g=ImageDraw.Draw(img)
g.text((8,6),'effect',fill=(255,255,255));g.text((170,6),'waveform (full height = full scale; lines at -3 dBFS; own time axis)',fill=(255,255,255));g.text((690,6),'spectrogram 0 to 8 kHz (line: 150 Hz); same time axis',fill=(255,255,255))
for r,(n,label,dur) in enumerate(names):
    x=np.fromfile(d+'/'+n+'.f32',dtype=np.float32);x=x[:max(1,int(min(len(x)/SR,dur*1.15)*SR))];y=24+r*RH
    g.line([(0,y),(W,y)],fill=(60,64,76));g.text((8,y+40),n,fill=(120,220,255));g.text((8,y+58),label,fill=(190,190,190))
    x0,w,mid,hh=170,500,y+RH//2,RH//2-4
    for v in (.708,-.708): g.line([(x0,mid-v*hh),(x0+w,mid-v*hh)],fill=(90,60,60))
    edges=np.linspace(0,len(x),w+1).astype(int)
    for i in range(w):
        s=x[edges[i]:max(edges[i]+1,edges[i+1])]
        if len(s): g.line([(x0+i,mid-s.max()*hh),(x0+i,mid-s.min()*hh)],fill=(150,230,140))
    N=1024;cols=500;pad=np.concatenate([np.zeros(N//2),x,np.zeros(N)])
    S=np.array([np.abs(np.fft.rfft(pad[int(i*len(x)/cols):][:N]*np.hanning(N))) for i in range(cols)]).T
    S=20*np.log10(S[:int(8000*N/SR)+1]+1e-9);S=np.clip((S-(S.max()-60))/60,0,1)[::-1]
    rgb=np.stack([np.clip(S*2,0,1),np.clip(S*2-.7,0,1),np.clip(.35*np.sin(S*np.pi)+S*3-2.2,0,1)],-1)
    img.paste(Image.fromarray((rgb*255).astype(np.uint8)).resize((500,RH-6),Image.BILINEAR),(690,y+3))
    ly=y+3+(RH-6)*(1-150/8000);g.line([(690,ly),(1190,ly)],fill=(80,140,255))
img.save(sys.argv[2],quality=88)
`;
export function sheet(all,dir){
  const raw=path.join(dir,'raw');fs.mkdirSync(raw,{recursive:true});
  for(const [n,{x}] of Object.entries(all))fs.writeFileSync(path.join(raw,n+'.f32'),Buffer.from(x.buffer));
  fs.writeFileSync(path.join(raw,'names.json'),JSON.stringify(Object.entries(all).map(([n,{m}])=>[n,`${(m.len*1000).toFixed(0)} ms, ${m.rms.toFixed(1)} dB`,m.len])));
  const r=spawnSync('python3',['-I','-c',PY,raw,path.join(dir,'sheet.jpg')],{encoding:'utf8'});if(r.status!==0)throw new Error('picture: '+r.stderr);
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=process.env.OUT||'/home/claude/work/out/sfx';fs.mkdirSync(dir,{recursive:true});
  const s=await open();const all=await renderAll(s.page);await s.close();if(s.errors.length){console.error(s.errors);process.exit(1);}
  console.log(table(all));sheet(all,dir);
  const notes=path.join(HERE,'../reference/sfx-notes.md'),A='<!-- measures -->',B='<!-- /measures -->';
  if(fs.existsSync(notes)){const t=fs.readFileSync(notes,'utf8');fs.writeFileSync(notes,t.slice(0,t.indexOf(A)+A.length)+'\n'+table(all)+'\n'+t.slice(t.indexOf(B)));}
  console.log('picture: '+path.join(dir,'sheet.jpg'));
}
