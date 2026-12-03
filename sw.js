/* Guarda o site no aparelho: abre da cópia local e atualiza em segundo plano. */
const CACHE='central-v1';
const ARQUIVOS=['./','https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQUIVOS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  const meu=u.origin===location.origin||u.href===ARQUIVOS[1];
  if(e.request.method!=='GET'||!meu)return; /* Google Drive, Gemini etc. vão direto à internet */
  const chave=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const salvo=await c.match(chave);
    const novo=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(chave,r.clone());return r});
    if(salvo){e.waitUntil(novo.catch(()=>{}));return salvo}
    return novo;
  }));
});
