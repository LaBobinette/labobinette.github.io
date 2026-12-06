/* Service worker de la Bobine (généré par outils-github.js) : appli installable et lecture hors ligne. */
const VERSION="bobine-b7d43c9636";
const SHELL=["./","index.html","manifest.webmanifest","img/icon-192.png","blobs.js","backend.js","core.js","lots.js","histoires.js","voix.js","jeux.js","jeux2.js","jeux4.js","aventure.js","aventure-epoques.js","studio.js","studio-eres.js","explorer.js","cineastes2.js","moncine.js","collection2.js","social.js","cinema.js","seances2.js","seances3.js","lbxpub.js","legal.js","film.js","catalogue.js","biblio.js","bo.js","docs.js","affiches.js","messages.js","amis.js","invite.js","journal2.js","classement.js","classement2.js","partage.js","critique.js","critique2.js","accueil.js","parcours.js","cineclub2.js","nav.js","projo.js","relais.js","affperso.js","compte.js","connexion.js","aventure-pays.js","aventure2.js","v105.js","fonts/eb-garamond-latin-ext-wght-normal.woff2","fonts/eb-garamond-latin-wght-italic.woff2","fonts/eb-garamond-latin-wght-normal.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(n=>Promise.all(n.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const garde=(req,rep)=>{if(rep&&rep.ok&&rep.type==="basic"){const c=rep.clone();caches.open(VERSION).then(x=>x.put(req,c));}return rep;};
self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const u=new URL(req.url);if(u.origin!==location.origin)return; // YouTube, cdnjs… : pas touchés
  // pages, scripts et données : réseau d'abord (toujours la dernière version), copie gardée pour le hors-ligne
  if(req.mode==="navigate"||/\.(html|js|json|css|webmanifest)$/.test(u.pathname)||u.pathname.endsWith("/")){
    e.respondWith(fetch(req).then(r=>garde(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));return;}
  // images, polices, sons : cache d'abord
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>garde(req,x))));
});
