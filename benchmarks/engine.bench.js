import { performance } from 'node:perf_hooks';
import { translate, resetStats, stats } from '../core/engine.js';
const sample=('Arma 3, Battlefield 3, 192.168.3.3, three, trzy. 🙂\n').repeat(10000);
resetStats(); const start=performance.now();let out='';let bytes=0;for(let i=0;i<100;i++){const input=sample+i;bytes+=Buffer.byteLength(input);out=translate(input,{mode:'extended'});}const elapsed=performance.now()-start;
console.log(JSON.stringify({name:'unique-translation-54MB',iterations:100,inputBytes:Buffer.byteLength(sample),totalInputMB:+(bytes/1e6).toFixed(2),elapsedMs:+elapsed.toFixed(2),throughputMBps:+((bytes/1e6)/(elapsed/1000)).toFixed(2),outputBytes:Buffer.byteLength(out),memory:process.memoryUsage(),engineStats:stats()},null,2));
