// entrega o filme pedaço por pedaço, decifrado no próprio aparelho
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const ks={};
const chave=k=>ks[k]||(ks[k]=crypto.subtle.importKey('raw',Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']));
let ult={};
async function peca(k,i,v){
  if(ult.i===i&&ult.v===v&&ult.k===k)return ult.p;
  const p=(async()=>{const n='f/'+String(i).padStart(3,'0')+'.bin';let r;for(let t=0;;t++){try{r=await fetch('d/'+n+'?v='+v);if(r.ok)break}catch(e){}if(t>3)throw Error('rede');await new Promise(z=>setTimeout(z,500*(t+1)))}
    const b=new Uint8Array(await r.arrayBuffer());return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:new TextEncoder().encode(n)},await chave(k),b.subarray(12)))})();
  ult={i,v,k,p};p.catch(()=>{ult={}});return p}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(!u.pathname.endsWith('/filme.mp4'))return;
  const k=u.searchParams.get('k'),S=+u.searchParams.get('s'),C=+u.searchParams.get('c'),v=u.searchParams.get('v');
  const m=/bytes=(\d*)-(\d*)/.exec(e.request.headers.get('range')||'');let a=0,b=S-1;
  if(m){if(m[1]===''){a=Math.max(0,S-+m[2])}else{a=+m[1];if(m[2])b=Math.min(S-1,+m[2])}}
  if(a>b||a>=S){e.respondWith(new Response(null,{status:416,headers:{'Content-Range':'bytes */'+S}}));return}
  let p=a;const st=new ReadableStream({async pull(c){try{const i=Math.floor(p/C),d=await peca(k,i,v),o=p-i*C,f=d.subarray(o,Math.min(d.length,b+1-i*C));c.enqueue(f.slice());p+=f.length;if(p>b)c.close()}catch(x){c.error(x)}}},{highWaterMark:0});
  const h={'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(b-a+1),'Cache-Control':'no-store'};if(m)h['Content-Range']=`bytes ${a}-${b}/${S}`;
  e.respondWith(new Response(st,{status:m?206:200,headers:h}))});
