// Transkripsi di perangkat (Moonshine tiny, lisensi MIT) dengan onnxruntime-web. Pesan masuk: {id, chunks:[Float32Array 16 kHz]}
importScripts("ort.wasm.min.js");
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL("./",self.location.href).href;
let ready=null;
const load=async()=>{
  const get=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+" "+r.status);return new Uint8Array(await r.arrayBuffer())};
  const [e,d,t]=await Promise.all([get("enc.ort"),get("dec.ort"),get("tokens.txt")]);
  const o={executionProviders:["wasm"]},tok=[];
  for(const l of new TextDecoder().decode(t).split("\n")){const i=l.lastIndexOf(" ");if(i>0)tok[+l.slice(i+1)]=Uint8Array.from(atob(l.slice(0,i)),c=>c.charCodeAt(0))}
  return {enc:await ort.InferenceSession.create(e,o),dec:await ort.InferenceSession.create(d,o),tok};
};
const i64=(a,d)=>new ort.Tensor("int64",BigInt64Array.from(a,BigInt),d);
async function hear(m,x){
  if(x.length<1600)return "";
  const n=x.length,h=(await m.enc.run({input_values:new ort.Tensor("float32",x,[1,n]),attention_mask:i64(new Array(n).fill(1),[1,n])})).last_hidden_state,L=h.dims[1];
  const mask=i64(new Array(n).fill(1),[1,n]),past=m.dec.inputNames.filter(k=>k.startsWith("past_"));
  let kv={},ids=[1],out=[];for(const k of past)kv[k]=new ort.Tensor("float32",new Float32Array(0),[1,8,0,36]);
  const max=Math.ceil(n/16000*6.5)+8;
  for(let s=0;s<max;s++){
    const r=await m.dec.run({encoder_attention_mask:mask,input_ids:i64(ids,[1,1]),encoder_hidden_states:h,use_cache_branch:new ort.Tensor("bool",[s>0],[1]),...kv});
    const g=r.logits.data,V=r.logits.dims[2],o=g.length-V;let b=0;for(let i=1;i<V;i++)if(g[o+i]>g[o+b])b=i;
    if(b===2)break;out.push(b);ids=[b];
    for(const k of past){const p=r[k.replace("past_key_values","present")];if(s===0||k.includes("decoder"))kv[k]=p}
  }
  const b=[];for(const t of out)for(const c of m.tok[t]||[])b.push(c);
  return new TextDecoder().decode(Uint8Array.from(b)).replace(/<[^>]*>/g,"").replace(/\u2581/g," ").trim();
}
onmessage=async e=>{const {id,chunks}=e.data;try{ready=ready||load();const m=await ready,T=[];for(let i=0;i<chunks.length;i++){T.push(await hear(m,chunks[i]));postMessage({id,p:(i+1)/chunks.length})}postMessage({id,text:T.join(" ")})}catch(er){ready=null;postMessage({id,error:String(er&&er.message||er)})}};
