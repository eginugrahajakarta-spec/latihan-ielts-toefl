"use strict";
/* ---- musik latar dan bunyi permainan: berkas buatan sendiri dari tools/musik.py ---- */
let MJ=null,MX=null,MOUT=null,MDUK=null,MDIM=null,MNOW=null,MSEQ=0;
const musOn=()=>S.musik!==0,MVOL={peta:.65,main:.62,bos:.68,cepat:.65};
const mget=f=>fetch("suara/"+f).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>acx().decodeAudioData(b));
async function musLoad(){if(!MJ)MJ=await getJ("d/musik.json");if(!MX)MX=mget(MJ.s).then(b=>MX=b).catch(()=>{MX=null});return MJ}
const ramp=(p,v,s)=>{const t=acx().currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(v,t,s/3)};
function musOut(){const c=acx();if(!MOUT){MOUT=c.createGain();MDUK=c.createGain();MDIM=c.createGain();MOUT.connect(MDUK).connect(MDIM).connect(c.destination)}return MOUT}
/* musik("peta" | "main" | "bos" | "cepat" | ""): ganti lagu dengan peralihan halus */
async function musik(n){if(!musOn())n="";if(MNOW&&MNOW.n===n)return;const q=++MSEQ,old=MNOW;MNOW=null;if(old){ramp(old.g.gain,0,.5);old.s.forEach(x=>x.stop(acx().currentTime+.7))}if(!n)return;MNOW={n,s:[],g:{gain:{cancelScheduledValues(){},setTargetAtTime(){}}},l:0};const me=MNOW;
try{const j=await musLoad(),[f,a,d]=j.l[n],B=await Promise.all(f.map(mget));if(q!==MSEQ||MNOW!==me)return;const c=acx(),o=musOut(),t=c.currentTime+.06;me.g=c.createGain();me.g.gain.value=0;me.g.connect(o);me.lg=null;me.s=B.map((b,i)=>{const x=c.createBufferSource();x.buffer=b;x.loop=true;x.loopStart=a;x.loopEnd=a+d;if(i){me.lg=c.createGain();me.lg.gain.value=me.l;x.connect(me.lg).connect(me.g)}else x.connect(me.g);x.start(t,a);return x});ramp(me.g.gain,MVOL[n],.9)}catch(e){if(MNOW===me)MNOW=null}}
/* lapisan kedua masuk saat combo panjang atau bos hampir kalah */
const lapis=v=>{const m=MNOW;if(!m||m.l===v)return;m.l=v;if(m.lg)ramp(m.lg.gain,v,.8)};
/* redup: 0 saat soal mendengar dan bicara, setengah saat membaca */
const redup=v=>{if(MDIM)ramp(MDIM.gain,v,.35)};
/* musik mengecil selama s detik ketika ada suara orang */
const duck=s=>{if(!MDUK)return;const t=acx().currentTime,p=MDUK.gain;p.cancelScheduledValues(t);if(s){p.setTargetAtTime(.1,t,.05);p.setTargetAtTime(1,t+s+.15,.22)}else p.setTargetAtTime(1,t+.1,.15)};
document.addEventListener("visibilitychange",()=>{if(!ACX||!MNOW)return;if(document.hidden)ACX.suspend();else ACX.resume()});
document.addEventListener("pointerdown",()=>{if(ACX&&ACX.state==="suspended")ACX.resume()},true);
/* bunyi: potongan dari satu berkas; kalau belum termuat, pakai nada sederhana di suara.js */
const PENTA=[0,2,4,7,9,12,14,16];
function sfx1(k,x){if(!sfxOn())return;try{const s=MJ&&MJ.x[k];if(s&&MX&&MX.duration){const c=acx(),b=c.createBufferSource(),g=c.createGain();b.buffer=MX;b.playbackRate.value=k==="benar"?2**(PENTA[Math.min(x||0,7)]/12):k==="bintang"?2**([0,4,7][x||0]/12):1;g.gain.value=.85;b.connect(g).connect(c.destination);b.start(0,s[0],s[1]);return}if(SFX[k])SFX[k](x)}catch(e){}}
const musBtn=()=>`<button class="ib mus" data-mus="1" aria-pressed="${musOn()}" aria-label="Musik">${musOn()?MI:MI0}</button>`;
const MI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5.500l11-2V16"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="17.500" cy="16" r="2.500" fill="currentColor"/></svg>',MI0=MI.replace("</svg>",'<path d="M3 3l18 18"/></svg>');
