/* mikrofon ke PCM 16 kHz 16-bit, dikirim tiap 50 ms */
class NgMic extends AudioWorkletProcessor{
constructor(){super();this.r=sampleRate/16000;this.p=0;this.s=0;this.n=0;this.b=new Int16Array(800);this.i=0}
process(inp){const x=inp[0]&&inp[0][0];if(x)for(let k=0;k<x.length;k++){this.s+=x[k];this.n++;if(++this.p>=this.r-1e-6){this.p-=this.r;const v=Math.max(-1,Math.min(1,this.s/this.n));this.s=0;this.n=0;this.b[this.i++]=v*32767;if(this.i===800){this.port.postMessage(this.b.buffer,[this.b.buffer]);this.b=new Int16Array(800);this.i=0}}}return true}}
registerProcessor("ng-mic",NgMic);
