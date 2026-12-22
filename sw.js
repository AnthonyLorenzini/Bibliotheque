/* Bibliothèque hors connexion : la page et ses outils restent sur l'iPad.
   La page est cherchée d'abord sur le réseau (pour recevoir les mises à jour), sinon dans le cache. */
const V='biblio-v6';
const CORE=['./','./index.html','./jszip.min.js','./manifest.json','./apple-touch-icon.png','./icon-512.png','./oak-plank.jpg','./oak-board.jpg','./oak-top.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
/* la photo personnelle du marque-page n'est plus sur le site : on la met de côté avant de vider l'ancien cache, la page la reprend ensuite */
const PERSO='biblio-perso',PH=new URL('marque-page-photo.jpg',self.location).href;
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  try{const m=await caches.match(PH);if(m&&m.ok)await (await caches.open(PERSO)).put(PH,m)}catch(err){}
  for(const k of await caches.keys())if(k!==V&&k!==PERSO)await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const keep=res=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();caches.open(V).then(k=>k.put(r,c))}return res};
  if(r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith(fetch(r,{cache:'no-store'}).then(keep).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));return}
  if(u.origin===location.origin||/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(keep)))}
});
