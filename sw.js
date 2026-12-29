const V="itp-app-0288f5225b",AV="itp-audio",SV="eg-suara",F=["./", "app.js", "book.js", "core.js", "d/catalog.json", "d/cues.json", "d/i1.json", "d/i10.json", "d/i2.json", "d/i3.json", "d/i4.json", "d/i5.json", "d/i6.json", "d/i7.json", "d/i8.json", "d/i9.json", "d/jalur.json", "d/materi.json", "d/musik.json", "d/suara.json", "d/t1.json", "d/t10.json", "d/t2.json", "d/t3.json", "d/t4.json", "d/t5.json", "d/t6.json", "d/t7.json", "d/t8.json", "d/t9.json", "d/voc.json", "fonts/fonts.css", "fonts/inter-latin-1.woff2", "fonts/inter-latin-ext-0.woff2", "fonts/outfit-latin-3.woff2", "fonts/outfit-latin-ext-2.woff2", "icons.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-48.png", "icons/icon-512.png", "icons/mask-192.png", "icons/mask-512.png", "jalur.js", "lib/lame.js", "lib/pdf.min.mjs", "lib/pdf.worker.min.mjs", "manifest.json", "musik.js", "rapi.js", "speak.js", "style.css", "suara.js", "trans.js", "vid.js", "voc.js"];

const inst=async()=>{const c=await caches.open(V);await Promise.all(F.map(async f=>{const r=await fetch(f,{cache:"reload"});if(!r.ok)throw Error(f);await c.put(f,r)}));await self.skipWaiting()};
/* drop old app versions and recordings that have been replaced */
const act=async()=>{for(const k of await caches.keys())if(k.startsWith("itp-")&&k!==V&&k!==AV)await caches.delete(k);
try{const cue=await (await (await caches.open(V)).match("d/cues.json")).json(),c=await caches.open(AV);for(const q of await c.keys()){const u=new URL(q.url),f=u.pathname.split("/").pop().replace(".mp3","");if(!cue[f]||cue[f].h!==u.searchParams.get("v"))await c.delete(q)}}catch(e){}
try{const m=await caches.open(V),use=new Set();for(const j of ["d/suara.json","d/jalur.json","d/musik.json"]){const r=await m.match(j);if(r)for(const x of (await r.text()).match(/[\w-]+\.mp3/g)||[])use.add(x)}const c=await caches.open(SV);for(const q of await c.keys())if(!use.has(q.url.split("/").pop()))await c.delete(q)}catch(e){}
await self.clients.claim()};
const audio=async(q,range)=>{const c=await caches.open(AV);let r=await c.match(q.url);if(!r){if(range)return fetch(q);r=await fetch(q);if(r.status===200)await c.put(q.url,r.clone());return r}
if(!range)return r;const b=await r.blob(),m=/bytes=(\d*)-(\d*)/.exec(range)||[],n=b.size,s=m[1]?+m[1]:m[2]?n-m[2]:0,z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
return new Response(b.slice(s,z+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Range":`bytes ${s}-${z}/${n}`,"Content-Length":z-s+1,"Accept-Ranges":"bytes"}})};
self.addEventListener("install",e=>e.waitUntil(inst()));self.addEventListener("activate",e=>e.waitUntil(act()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
if(u.pathname.includes("/offline/")){e.respondWith(caches.open("off-itp-1").then(c=>c.match(e.request.url)).then(r=>r||fetch(e.request)));return}
if(u.pathname.includes("/suara/")){e.respondWith(caches.open(SV).then(async c=>{let r=await c.match(e.request.url);if(!r){r=await fetch(e.request);if(r.status===200)await c.put(e.request.url,r.clone())}return r}));return}
if(u.pathname.includes("/audio/")){e.respondWith(audio(e.request,e.request.headers.get("range")));return}
e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==="navigate"?c.match("./"):null)||fetch(e.request))))});
