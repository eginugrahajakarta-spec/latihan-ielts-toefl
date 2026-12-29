"use strict";
/* ---- suara kata, kalimat, dan bunyi permainan (WebAudio) ---- */
let SU=null,ACX=null,SRC=null;const BUF=new Map();
const ISP='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a7.500 7.500 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>';
async function suLoad(){if(!SU){try{SU=await getJ("d/suara.json")}catch(e){SU=null}}return SU}
const acx=()=>{if(!ACX)ACX=new (window.AudioContext||window.webkitAudioContext)();if(ACX.state==="suspended")ACX.resume();return ACX};
const sufile=f=>{let p=BUF.get(f);if(!p){p=fetch("suara/"+f).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>acx().decodeAudioData(b));p.catch(()=>BUF.delete(f));BUF.set(f,p);if(BUF.size>10)BUF.delete(BUF.keys().next().value)}else{BUF.delete(f);BUF.set(f,p)}return p};
const hush=()=>{if(SLOW)SLOW.halt();if(SRC){try{SRC.onended=null;SRC.stop()}catch(e){}SRC=null}};
/* putar potongan; janji selesai ketika suaranya habis */
let PN=0;async function playCut(f,s,d,rate){const c=acx(),n=++PN;hush();const b=await sufile(f);if(n!==PN)return false;return new Promise(ok=>{const x=c.createBufferSource();x.buffer=b;if(rate&&rate!==1)x.playbackRate.value=rate;x.connect(c.destination);SRC=x;x.onended=()=>{if(SRC===x)SRC=null;ok(true)};x.start(0,Math.max(0,s-.03),d+.12)})}
/* pelan tanpa mengubah tinggi suara: lewat <audio> */
let SLOW=null;async function playSlow(f,s,d){hush();PN++;const r=await fetch("suara/"+f);if(!r.ok)throw Error(r.status);const u=URL.createObjectURL(await r.blob()),a=new Audio(u);SLOW=a;a.preload="auto";a.playbackRate=.72;a.preservesPitch=true;return new Promise((ok,no)=>{const end=()=>{a.pause();URL.revokeObjectURL(u);if(SLOW===a)SLOW=null;ok(true)};a.onloadedmetadata=()=>{a.currentTime=Math.max(0,s-.03);a.playbackRate=.72;a.play().catch(no)};a.ontimeupdate=()=>{if(a.currentTime>=s+d+.08)end()};a.onended=end;a.onerror=no;a.halt=end})}
function robot(t,a){if(!("speechSynthesis" in window)){toast("Suaranya belum tersimpan. Sambungkan internet dulu.");return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=a==="gb"?"en-GB":"en-US";speechSynthesis.speak(u)}
async function sayV(k,i,a){a=a||S.aks||"us";const has=z=>SU&&SU[k]&&SU[k][z]&&SU[k][z].c[i]?SU[k][z]:null,D=has(a)||has("us");try{if(!D)throw 0;const [s,d]=D.c[i];await playCut(D.f[Math.floor(i/D.n)],s,d)}catch(e){const x=VOC&&VOC[i];if(x)robot(k==="w"?x.w:x.e.replace(/\*/g,""),a)}}
/* ---- bunyi permainan: dibuat langsung, tanpa berkas ---- */
const sfxOn=()=>S.bunyi!==0;
function tone(f,t,d,{v=.16,type="sine",to,at=.006}={}){const c=acx(),o=c.createOscillator(),g=c.createGain(),n=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+at);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(c.destination);o.start(n);o.stop(n+d+.02)}
const bell=(f,t,d=.5,v=.15)=>{tone(f,t,d,{v});tone(f*2,t,d*.6,{v:v*.35});tone(f*3.01,t,d*.3,{v:v*.14})};
function noise(t,d,v,fq){const c=acx(),b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*(1-i/x.length)**2;const s=c.createBufferSource(),g=c.createGain(),h=c.createBiquadFilter();h.type="bandpass";h.frequency.value=fq;h.Q.value=.8;s.buffer=b;g.gain.value=v;s.connect(h).connect(g).connect(c.destination);s.start(c.currentTime+t)}
const SFX={tap:()=>tone(520,0,.06,{v:.07,type:"triangle",to:700}),drop:()=>tone(420,0,.07,{v:.07,type:"triangle",to:300}),
benar:n=>{const k=2**(Math.min(n||0,7)/12);bell(659.3*k,0,.35);bell(987.8*k,.09,.55)},salah:()=>{tone(233,0,.18,{v:.15,type:"triangle",to:196});tone(185,.15,.3,{v:.15,type:"triangle",to:147})},
combo:()=>{[784,988,1175,1568].forEach((f,i)=>bell(f,i*.065,.35,.12));noise(.02,.35,.05,5200)},jodoh:()=>bell(1046.5,0,.28,.12),detik:()=>tone(1200,0,.035,{v:.05,type:"square"}),
bintang:i=>bell([784,988,1318.5][i]||1318.5,0,.7,.17),selesai:()=>{[523.3,659.3,784].forEach((f,i)=>bell(f,i*.12,.5));[1046.5,1318.5,1568].forEach(f=>bell(f,.38,1.1,.1));noise(.38,.6,.05,6000)},
bos:()=>{tone(98,0,.5,{v:.24,type:"sawtooth",to:73});tone(147,.28,.6,{v:.17,type:"sawtooth",to:98});noise(0,.5,.12,180)},pukul:()=>{noise(0,.18,.28,700);tone(160,0,.16,{v:.22,type:"triangle",to:70})},
menang:()=>{[[523.3,0],[523.3,.14],[523.3,.28],[784,.42],[698.5,.7],[784,.84],[1046.5,1]].forEach(([f,t])=>bell(f,t,t===1?1.4:.32,.16));[659.3,784].forEach(f=>bell(f,1,1.4,.1));noise(1,.9,.06,6500)},gagal:()=>[392,349.2,311.1,261.6].forEach((f,i)=>tone(f,i*.17,.32,{v:.13,type:"triangle"}))};
const sfx1=(k,x)=>{if(!sfxOn())return;try{SFX[k](x)}catch(e){}};
