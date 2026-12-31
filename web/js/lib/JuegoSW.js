/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
const L=self.LS,B=new URL('./',location).href,N='juego-'+(new URL(B).pathname.split('/').at(-2)||'x'),C='juego-comun',P2=new URL('../P2P/1/p2p.js',B).href,CH='https://cheagana.github.io/MyNiEcomerce/';
const HA=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b),0,8)].map(x=>x.toString(16).padStart(2,'0')).join('');
const LI=async c=>(await(await c.match(B+'lista'))?.json())||{},BA=async(c,p)=>{const r=await fetch(B+p,{cache:'no-cache'}),k=r.clone();if(r.status!==200||await HA(await r.arrayBuffer())!==L[p])throw new Error('Error Archivo '+p);await c.put(B+p,k);};
const VA=async(l,f)=>{await Promise.all(Array.from({length:4},async()=>{while(l.length)await f(l.pop());}));};
const T=N+'-nueva',TI=async c=>new Set((await c.keys()).map(q=>q.url.slice(B.length))),ES=/\.(html|js|css|json|txt)$/;
addEventListener('install',e=>e.waitUntil((async()=>{
  await caches.delete(T);const t=await caches.open(T),c=await caches.open(N),a=await LI(c),q=await TI(c);
  await VA(Object.keys(L).filter(p=>q.has(p)?a[p]!==L[p]:ES.test(p)),p=>BA(t,p));
})()));
addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(N),t=await caches.open(T),a=await LI(c);
  for(const p of await TI(c))if(p!=='lista'&&a[p]!==L[p])await c.delete(B+p);
  for(const q of await t.keys())await c.put(q,await t.match(q));
  await c.put(B+'lista',new Response(JSON.stringify(L)));await caches.delete(T);await clients.claim();
})()));
addEventListener('message',e=>{if(e.data==='ya')skipWaiting();});
const MI=async(e,p)=>{
  const c=await caches.open(N);let r=await c.match(B+p);if(r)return r;
  r=await fetch(B+p,{cache:'no-cache'});if(r.status!==200)return r;
  const k=r.clone(),b=await r.arrayBuffer();if(await HA(b)===L[p])e.waitUntil(c.put(B+p,k).catch(()=>{}));return new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||''}});
};
const RE=async(e,u,c)=>{const r=await fetch(u,{cache:'no-cache',signal:AbortSignal.timeout(6000)});if(r.ok)e.waitUntil(c.put(u,r.clone()).catch(()=>{}));return r;};
addEventListener('fetch',e=>{
  const q=e.request,u=q.url.split(/[?#]/)[0],p=u===B?'index.html':u.slice(B.length);if(q.method!=='GET'||q.headers.has('range'))return;
  if(u===P2)return e.respondWith(caches.open(C).then(c=>RE(e,u,c).catch(async()=>await c.match(u)||Response.error())));
  if(u.startsWith(CH))return e.respondWith(caches.open(C).then(async c=>{const r=await c.match(u),f=RE(e,u,c);if(r){e.waitUntil(f.catch(()=>{}));return r;}return f;}));
  if(!u.startsWith(B)||!L[p])return;
  e.respondWith((async()=>{
    if(q.mode==='navigate'&&registration.waiting&&(await clients.matchAll({type:'window'})).length<2){registration.waiting.postMessage('ya');return new Response('',{headers:{Refresh:'0'}});}
    return MI(e,p);
  })().catch(()=>fetch(q)));
});
