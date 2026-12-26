/* Bibliothèque hors connexion : la page et ses outils restent sur l'iPad.
   La page est cherchée d'abord sur le réseau (pour recevoir les mises à jour) ; s'il tarde plus d'une seconde, celle du cache
   s'affiche tout de suite et la nouvelle, reçue en arrière-plan, servira à l'ouverture suivante. */
const V='biblio-v19',DECOR='biblio-decor-16',FONTS='biblio-polices',WAIT=1000;
const CORE=['./','./index.html','./jszip.min.js','./manifest.json','./apple-touch-icon.png','./icon-512.png','./oak-plank.jpg','./oak-board.jpg','./oak-top.jpg','./grain.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting()))});
/* la photo personnelle du marque-page n'est plus sur le site : on la met de côté avant de vider l'ancien cache, la page la reprend ensuite */
const PERSO='biblio-perso',PH=new URL('marque-page-photo.jpg',self.location).href;
const isFont=u=>/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  try{const m=await caches.match(PH);if(m&&m.ok)await (await caches.open(PERSO)).put(PH,m)}catch(err){}
  /* les polices déjà téléchargées sont gardées d'une version à l'autre */
  try{const f=await caches.open(FONTS);for(const k of await caches.keys())if(k!==FONTS&&k!==DECOR){const c=await caches.open(k);for(const q of await c.keys())if(isFont(new URL(q.url))&&!await f.match(q)){const m=await c.match(q);if(m)await f.put(q,m)}}}catch(err){}
  for(const k of await caches.keys())if(k!==V&&k!==PERSO&&k!==FONTS&&k!==DECOR)await caches.delete(k);
  await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),font=isFont(u);
  const keep=res=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();e.waitUntil(caches.open(font?FONTS:V).then(k=>k.put(r,c)).catch(()=>{}))}return res};
  if(r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    const net=fetch(r,{cache:'no-store'}).then(keep);e.waitUntil(net.catch(()=>{}));
    e.respondWith((async()=>{const old=await caches.match(r)||await caches.match('./index.html');if(!old)return net;
      return Promise.race([net.then(n=>n.ok?n:old).catch(()=>old),new Promise(k=>setTimeout(()=>k(old),WAIT))])})());return}
  if(u.origin===location.origin||font)
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(keep)));
});
