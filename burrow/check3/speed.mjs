import {R,load,make,finishRun,out,clone} from './lib.mjs';
for(const n of ['up-and-over','hold-the-line','two-ways-down']){const L=load(n);let t=Date.now();const s=make(L);finishRun(s);console.log(n,Date.now()-t,'ms',JSON.stringify(out(s)));t=Date.now();for(let i=0;i<50;i++)clone(s);console.log('clone',(Date.now()-t)/50);}
