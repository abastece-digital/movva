/* guarda os arquivos pesados no aparelho; código e páginas vêm sempre da rede quando há conexão */
const N='movva-1',PESADO=/\/(pose|avatar|img|icones|nuvem)\//;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const poe=r=>{if(r.ok){const c=r.clone();caches.open(N).then(x=>x.put(u.pathname,c))}return r};
  e.respondWith(PESADO.test(u.pathname)?caches.match(u.pathname).then(r=>r||fetch(e.request).then(poe)):fetch(e.request).then(poe).catch(()=>caches.match(u.pathname).then(r=>r||caches.match('/'))))});
