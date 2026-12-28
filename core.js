"use strict";
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY="ielts-itp-v1";let S={ses:{},hist:[],rate:{},bk:{}};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
let toldFull=false;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!toldFull){toldFull=true;toast("Penyimpanan browser penuh, jawaban mungkin tidak tersimpan.")}}};
const toast=(t,ms=3500)=>{$("toast").textContent=t;clearTimeout(toast.h);toast.h=setTimeout(()=>$("toast").textContent="",ms)};
const mmss=s=>{s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
const J={};async function getJ(p){if(!J[p]){const r=await fetch(p);if(!r.ok)throw Error(p+" "+r.status);J[p]=await r.json()}return J[p]}
/* ---- penilaian ---- */
const NUMW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
function norm(s){return String(s??"").toLowerCase().replace(/[’`]/g,"'").replace(/[£$€%]/g,"").replace(/(\d)[,\s](?=\d{3}\b)/g,"$1").replace(/[-–]/g," ").replace(/[.,;:!?]+(?=\s|$)/g,"").replace(/\s+/g," ").trim().replace(/^(the|a|an) /,"")}
function okAns(x,keys){x=norm(x);if(!x)return false;return keys.some(k=>{const m=k.match(/\(([^)]+)\)/);const v=m?[k.replace(/\([^)]+\)/,""),k.replace(/[()]/g,"")]:[k];return v.some(y=>{y=norm(y);return y===x||y.replace(/ /g,"")===x.replace(/ /g,"")||(NUMW[y]&&String(NUMW[y])===x)})})}
const BL=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1],[0,0]],BR=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1],[0,0]];
const band=(sec,n)=>(sec==="L"?BL:BR).find(x=>n>=x[0])[1];
const half=x=>Math.floor(x*2+.5)/2, fb=x=>x==null?"–":x.toFixed(1);
const CV={L:[31,32,32,33,34,35,36,37,38,39,39,40,41,41,42,42,43,43,44,44,45,45,46,46,46,47,47,48,48,48,49,49,50,51,51,52,53,54,55,55,56,57,58,59,60,61,61,63,64,66,68],
S:[31,31,31,31,31,31,32,33,34,35,36,37,38,39,40,40,41,42,43,44,45,46,47,48,49,49,50,51,52,53,54,55,56,58,59,60,62,64,66,67,68],
R:[31,31,31,31,31,31,31,31,31,32,32,33,34,35,36,37,38,39,40,40,41,42,43,43,44,45,45,46,46,47,48,48,49,50,51,52,52,53,54,54,55,56,57,58,59,60,61,63,65,66,67]};
/* ---- render blok IELTS ---- */
const qn=q=>q.a===q.b?`Question ${q.a}`:`Questions ${q.a}–${q.b}`;
const TFT={tf:["TRUE","FALSE","NOT GIVEN"],yn:["YES","NO","NOT GIVEN"]};
function exHtml(q,n,A,ok){return `<div class="ex"><b class="${ok?"ok":"no"}">${n}. ${ok?"Benar":(A[n]==null||A[n]===""?"Kosong":"Salah")}</b> · Kunci: <b>${esc(q.ans[n].join(" / "))}</b><br>${esc(q.ex[n])}</div>`}
function sel(n,ops,A,D,q){const c=D?(okAns(A[n],q.ans[n])?"ok":"no"):"";return `<select data-n="${n}" class="${c}" ${D?"disabled":""} aria-label="Jawaban ${n}"><option value="">–</option>${ops.map(o=>`<option ${A[n]===o?"selected":""}>${o}</option>`).join("")}</select>`}
function gapT(t,q,A,D){return esc(t).replace(/\{(\d+)\}/g,(m,n)=>`<span class="gap" id="q${n}"><b>${n}</b>${q.opts?sel(n,q.opts.map(o=>o[0]),A,D,q):`<input data-n="${n}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Jawaban ${n}" value="${esc(A[n]||"")}" ${D?`disabled class="${okAns(A[n],q.ans[n])?"ok":"no"}"`:""}>`}</span>`)}
function mapSvg(d){const c="#171a2b";let s="";for(const [k,...v] of d){const t=x=>esc((x||"").replace(/_/g," "));if(k==="lake")s+=`<ellipse cx="${v[0]}" cy="${v[1]}" rx="${v[2]}" ry="${v[3]}" fill="#cfe4f7" stroke="#5a8fc0"/><text x="${v[0]}" y="${+v[1]+5}" text-anchor="middle">${t(v[4])}</text>`;
if(k==="ring")s+=`<ellipse cx="${v[0]}" cy="${v[1]}" rx="${v[2]}" ry="${v[3]}" fill="none" stroke="#b99b6b" stroke-width="7" stroke-dasharray="10 5"/>`;
if(k==="path"||k==="river"){const p=[];let i=0;while(i<v.length&&!isNaN(v[i])&&v[i]!=="")p.push(+v[i++]);const rv=k==="river",pt=[];for(let j=0;j<p.length;j+=2)pt.push(p[j]+","+p[j+1]);s+=`<polyline points="${pt.join(" ")}" fill="none" stroke="${rv?"#a9cdec":"#c9b48f"}" stroke-width="${rv?22:12}" stroke-linejoin="round"/>`;const l=v[i]||(rv?"River":"");if(l)s+=`<text x="${(p[0]+p[2])/2}" y="${(p[1]+p[3])/2+(rv?5:-10)}" text-anchor="middle" font-size="13">${t(l)}</text>`}
if(k==="box")s+=`<rect x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}" fill="#eceef5" stroke="${c}"/><text x="${+v[0]+v[2]/2}" y="${+v[1]+v[3]/2+5}" text-anchor="middle" font-size="13">${t(v[4])}</text>`;
if(k==="label")s+=`<text x="${v[0]}" y="${v[1]}" text-anchor="middle" font-size="14" font-style="italic">${t(v[2])}</text>`;
if(k==="pt")s+=`<rect x="${v[0]-14}" y="${v[1]-14}" width="28" height="28" rx="4" fill="#fff" stroke="${c}" stroke-width="2"/><text x="${v[0]}" y="${+v[1]+6}" text-anchor="middle" font-weight="700">${v[2]}</text>`}
return `<div class="map"><svg viewBox="0 0 660 440" font-family="Inter,sans-serif" font-size="16" fill="${c}"><text x="636" y="24" text-anchor="middle" font-weight="700">N ↑</text>${s}</svg></div>`}
function blk(q,A,D){let h=`<section class="qb"><h3>${qn(q)}</h3>${q.ins?`<div class="ins">${esc(q.ins)}</div>`:""}`;const X=n=>D?exHtml(q,n,A,q.k==="two"?twoOk(q,A,n):okAns(A[n],q.ans[n])):"";
if(q.title)h+=`<h4>${esc(q.title)}</h4>`;if(q.svg)h+=mapSvg(q.svg);
if(q.k==="gap"){let tb=[],o="";const flush=()=>{if(tb.length){o+=`<div class="scroll"><table>${tb.map((r,i)=>`<tr>${r.map(c=>i?`<td>${gapT(c,q,A,D)}</td>`:`<th>${gapT(c,q,A,D)}</th>`).join("")}</tr>`).join("")}</table></div>`;tb=[]}};
for(const l of q.lines){if(l[0]==="|"){tb.push(l.slice(1).split("|").map(x=>x.trim()));continue}flush();if(l.startsWith("# "))o+=`<h5>${esc(l.slice(2))}</h5>`;else if(l.startsWith("- "))o+=`<ul><li>${gapT(l.slice(2),q,A,D)}</li></ul>`;else o+=`<p>${gapT(l,q,A,D)}</p>`}flush();
h+=(q.opts?`<div class="obox">${q.opts.map(o=>`<div><b>${o[0]}</b>${esc(o[1])}</div>`).join("")}</div>`:"")+`<div class="notes">${o}</div>`;if(D)for(let n=q.a;n<=q.b;n++)h+=X(n)}
else if(q.k==="match"||q.k==="map"){const ops=(q.opts||(q.svg||[]).filter(x=>x[0]==="pt").map(x=>[x[3]]).sort()).map(o=>o[0]);if(q.opts)h+=`<div class="obox">${q.opts.map(o=>`<div><b>${o[0]}</b>${esc(o[1])}</div>`).join("")}</div>`;
for(const [n,t] of q.items)h+=`<div class="it" id="q${n}"><span><span class="n">${n}</span>${esc(t)}</span>${sel(n,ops,A,D,q)}</div>${X(n)}`}
else if(TFT[q.k]){for(const [n,t] of q.items)h+=`<div class="it" id="q${n}"><span><span class="n">${n}</span>${esc(t)}</span>${sel(n,TFT[q.k],A,D,q)}</div>${X(n)}`}
else if(q.k==="mc"){for(const [n,t,o] of q.items)h+=`<div class="q" id="q${n}"><p class="stem"><span class="n">${n}</span>${esc(t)}</p>${opt(n,o,A[n],D,q.ans[n][0])}${X(n)}</div>`}
else if(q.k==="two"){const v=A[q.a]||[];h+=`<div class="q" id="q${q.a}">${q.o.map((o,i)=>{const L="ABCDEFG"[i],s=v.includes(L),k=q.ans[q.a].includes(L);return `<button class="op ${D?(k?"ok":s?"no":""):s?"sel":""}" ${D?"disabled":""} data-two="${q.a}" data-v="${L}" data-max="${q.b-q.a+1}"><i>${L}</i><span>${esc(o)}</span></button>`}).join("")}${D?`<div class="ex">Kunci: <b>${q.ans[q.a].join(", ")}</b> (${twoCnt(q,A)} benar)<br>${esc(q.ex[q.a])}</div>`:""}</div>`}
return h+"</section>"}
const twoCnt=(q,A)=>(A[q.a]||[]).filter(x=>q.ans[q.a].includes(x)).length, twoOk=(q,A,n)=>n-q.a<twoCnt(q,A);
function opt(n,o,v,D,key){return o.map((t,i)=>{const L="ABCD"[i],s=v===L,k=key===L;return `<button class="op ${D?(k?"ok":s?"no":""):s?"sel":""}" data-pick="${n}" data-v="${L}" ${D?"disabled":""}><i>${L}</i><span>${esc(t)}</span>${D&&k?`<em>Kunci</em>`:D&&s?`<em>Jawabanmu</em>`:""}</button>`}).join("")}
/* ---- grafik Writing Task 1 ---- */
const COL=["#b3202c","#1d4fae","#0f8a66","#c77a00","#6a3fa0","#555b73"];
function chart(d){const H=360,W=680,f='font-family="Inter,sans-serif" font-size="13" fill="#171a2b"';let s="";
if(d.type==="multi")return d.charts.map(chart).join("");
const leg=(k,y)=>{let x=50,o="";k.forEach((n,i)=>{const w=n.length*7.4+36;if(x+w>W-10){x=50;y+=20}o+=`<rect x="${x}" y="${y-10}" width="14" height="12" fill="${COL[i]}"/><text x="${x+20}" y="${y}">${esc(n)}</text>`;x+=w});return [o,y]};
if(d.type==="line"||d.type==="bar"){const K=Object.keys(d.series),mx0=Math.max(...K.flatMap(k=>d.series[k])),st=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000,10000,20000,50000].find(z=>mx0/z<=6)||1e5,mx=Math.ceil(mx0/st)*st,X0=56,X1=W-16,Y0=300,Y1=30,yy=v=>Y0-(Y0-Y1)*v/mx,n=d.x.length;
for(let v=0;v<=mx+1e-9;v+=st)s+=`<line x1="${X0}" x2="${X1}" y1="${yy(v)}" y2="${yy(v)}" stroke="#d9dce7"/><text x="${X0-8}" y="${yy(v)+4}" text-anchor="end">${+v.toFixed(2)}</text>`;
s+=`<text x="${X0-44}" y="18">${esc(d.y||"")}</text>`;const cw=(X1-X0)/n;
d.x.forEach((x,i)=>{s+=`<text x="${d.type==="bar"||n<2?X0+cw*(i+.5):X0+20+(X1-X0-40)*i/(n-1)}" y="${Y0+20}" text-anchor="middle" font-size="${n>7?11:13}">${esc(x)}</text>`});
K.forEach((k,j)=>{if(d.type==="line"){const p=d.series[k].map((v,i)=>[X0+20+(X1-X0-40)*i/(n-1),yy(v)]);s+=`<polyline points="${p.map(a=>a.join(",")).join(" ")}" fill="none" stroke="${COL[j]}" stroke-width="3" ${j%2?'stroke-dasharray="8 4"':""}/>`+p.map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="${COL[j]}"/>`).join("")}
else{const bw=cw*.76/K.length;d.series[k].forEach((v,i)=>{const x=X0+cw*i+cw*.12+bw*j;s+=`<rect x="${x}" y="${yy(v)}" width="${bw-2}" height="${Y0-yy(v)}" fill="${COL[j]}"/><text x="${x+bw/2-1}" y="${yy(v)-4}" text-anchor="middle" font-size="11">${v}</text>`})}});
const [l,ly]=K.length>1||d.type==="line"?leg(K,344):["",330];return wrapC(d,s+l,W,ly+14,f)}
if(d.type==="pie"){const n=d.pies.length,cw=W/n,R=Math.min(95,cw/2-24);d.pies.forEach((p,i)=>{let a=-Math.PI/2;const cx=cw*(i+.5),cy=140,T=p.v.reduce((x,y)=>x+y,0);p.v.forEach((v,j)=>{const b=a+2*Math.PI*v/T,m=(a+b)/2,pt=z=>`${cx+R*Math.cos(z)},${cy+R*Math.sin(z)}`;s+=`<path d="M${cx},${cy} L${pt(a)} A${R},${R} 0 ${b-a>Math.PI?1:0} 1 ${pt(b)}Z" fill="${COL[j]}" stroke="#fff" stroke-width="2"/><text x="${cx+R*(v/T<.06?1.14:.66)*Math.cos(m)}" y="${cy+R*(v/T<.06?1.14:.66)*Math.sin(m)+4}" text-anchor="middle" fill="${v/T<.06?"#171a2b":"#fff"}" font-weight="600">${v}%</text>`;a=b});s+=`<text x="${cx}" y="26" text-anchor="middle" font-weight="700" font-size="15">${esc(p.t)}</text>`});const [l,ly]=leg(d.k,268);return wrapC(d,s+l,W,ly+14,f)}
if(d.type==="table")return `<div class="chart"><b>${esc(d.title)}</b><div class="scroll"><table>${d.rows.map((r,i)=>`<tr>${r.map(c=>i?`<td>${esc(c)}</td>`:`<th style="background:#eceef5">${esc(c)}</th>`).join("")}</tr>`).join("")}</table></div></div>`;
if(d.type==="process"){const cols=3,bw=196,bh=92,gx=32,gy=40;d.steps.forEach((t,i)=>{const r=Math.floor(i/cols),c=r%2?cols-1-i%cols:i%cols,x=14+c*(bw+gx),y=14+r*(bh+gy);const wd=t.split(" ");let L=[""];wd.forEach(w=>{if((L[L.length-1]+" "+w).length>25)L.push(w);else L[L.length-1]=(L[L.length-1]+" "+w).trim()});s+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="#f3f4f8" stroke="#171a2b"/><text x="${x+10}" y="${y+20}" font-weight="700" fill="#b3202c">${i+1}</text>${L.map((z,k)=>`<text x="${x+bw/2}" y="${y+bh/2+6+(k-(L.length-1)/2)*17}" text-anchor="middle">${esc(z)}</text>`).join("")}`;
if(i<d.steps.length-1){const down=i%cols===cols-1;const p=down?[x+bw/2,y+bh+3,x+bw/2,y+bh+gy-8]:r%2?[x-3,y+bh/2,x-gx+8,y+bh/2]:[x+bw+3,y+bh/2,x+bw+gx-8,y+bh/2];s+=`<line x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}" stroke="#171a2b" stroke-width="2.5" marker-end="url(#ar)"/>`}});const R=Math.ceil(d.steps.length/cols);return wrapC(d,`<defs><marker id="ar" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0L8,4L0,8Z"/></marker></defs>`+s,W,R*(bh+gy)-gy+28,f)}
if(d.type==="maps")return `<div class="chart"><b>${esc(d.title)}</b>${d.maps.map(m=>`<p style="margin:10px 0 0;font-weight:700">${esc(m.t)}</p>`+mapSvg(m.d.map(x=>x.split(" "))).replace('class="map"','')).join("")}</div>`;return ""}
const wrapC=(d,s,W,H,f)=>`<div class="chart"><b>${esc(d.title||"")}</b><svg viewBox="0 0 ${W} ${H}" ${f} role="img" aria-label="${esc(d.title||"Grafik")}">${s}</svg></div>`;
