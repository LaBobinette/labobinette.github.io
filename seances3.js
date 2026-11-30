"use strict";
/* ===================== Séances v107 : mes cinémas, programmes publics, alertes =====================
   À charger APRÈS cinema.js et seances2.js.
   - Plusieurs cinémas : S.prefs.cines = {l:[ids], t} (l'ancien favori S.prefs.cineMoi en fait partie). Zone « Mes cinémas ».
   - Copie publique (GitHub) : les programmes viennent de /seances/semaine.json, publié chaque jour par le relevé
     GitHub Actions (dépôt privé bobine-releve → dépôt public seances, voir github-actions/LISEZMOI.md).
     Tous les cinémas de la liste sont relevés : un cinéma ajouté montre tout de suite le programme de la semaine.
   - Alertes : S.prefs.alertes = {l:[{t,n,at}], vu:{"n|cinéma|maj":date}, t} ; vérifiées à l'ouverture du site
     (et à chaque arrivée de programmes). Une vraie notification sur le téléphone demanderait un serveur (à prévoir). */
const SEANCES_URL=typeof PUBLIC_COPY!=="undefined"&&PUBLIC_COPY?"/seances/semaine.json":null;
function cineMine(){
  const v=S.prefs&&S.prefs.cines,l=v&&Array.isArray(v.l)?v.l.filter(x=>typeof x==="string"):[];
  const m=S.prefs&&S.prefs.cineMoi&&S.prefs.cineMoi.id;if(m&&!l.includes(m))l.unshift(m);
  return l.filter(id=>CINEMAS.some(c=>c.id===id));
}
function cineToggle(id){
  const c=CINEMAS.find(x=>x.id===id);if(!c)return;
  let l=cineMine();const on=l.includes(id);l=on?l.filter(x=>x!==id):l.concat(id);
  if(on&&S.prefs.cineMoi&&S.prefs.cineMoi.id===id)delete S.prefs.cineMoi;
  S.prefs.cines={l,t:Date.now()};
  if(!on){cineZone="mes";S.prefs.cineZone="mes";}else if(!l.length&&S.prefs.cineZone==="mes"){cineZone=c.zone;S.prefs.cineZone=c.zone;}
  save();
  const d=CINE.docs[id];
  toast(on?"« "+c.nom+" » retiré de tes cinémas":"« "+c.nom+" » ajouté à tes cinémas"+(d&&(d.films||[]).length?" : voici son programme de la semaine":""));
  cineAlertCheck();viewCinemas();
}
/* ---------- programmes publics (copie GitHub) ---------- */
async function cineLoadPublic(){
  try{
    const r=await fetch(SEANCES_URL,{cache:"no-cache"});if(!r.ok)throw new Error("HTTP "+r.status);
    const j=await r.json(),z=j&&j.zones||{};
    if(Object.keys(z).length){const autre=ZONES.autre;delete ZONES.autre;Object.keys(z).forEach(k=>{if(!ZONES[k]&&/^[a-z0-9-]{2,20}$/.test(k))ZONES[k]=String(z[k]).slice(0,60);});ZONES.autre=autre;}
    (j.cinemas||[]).forEach(c=>{
      if(!c||!/^[a-z0-9-]{3,40}$/.test(c.id||""))return;
      if(!CINEMAS.some(y=>y.id===c.id))CINEMAS.push({id:c.id,nom:String(c.nom||c.id).slice(0,80),ville:String(c.ville||"").slice(0,60),type:String(c.type||"").slice(0,40),zone:ZONES[c.zone]&&c.zone!=="mes"?c.zone:"autre"});
      if(Array.isArray(c.gps)&&window.SX&&SX.gps&&!SX.gps[c.id])SX.gps[c.id]=[+c.gps[0],+c.gps[1]];
    });
    Object.keys(j.docs||{}).forEach(id=>{const d=j.docs[id];if(d&&typeof d==="object"&&Array.isArray(d.films||[]))CINE.docs[id]=d;});
  }catch(e){console.warn("Programmes publics",e);}
  CINE.loaded=true;cineAlertCheck();
  if(/^#(cinemas|sorties|bandes-annonces)/.test(location.hash)&&!(document.activeElement&&document.activeElement.closest("input")))softRoute();
}
if(SEANCES_URL)setTimeout(cineLoadPublic,0);
/* ---------- alertes ---------- */
function alList(){const v=S.prefs&&S.prefs.alertes;return v&&Array.isArray(v.l)?v.l.filter(a=>a&&typeof a.t==="string"&&typeof a.n==="string"&&a.n):[];}
function alStore(l){const v=S.prefs.alertes||{};S.prefs.alertes={l:l.slice(0,30),vu:v.vu||{},t:Date.now()};save();}
const alMatch=(t,n)=>{const x=norm(t||"");return x===n||(n.length>=5&&x.includes(n));};
function alHits(a){
  const mine=cineMine(),ids=mine.length?mine:CINEMAS.map(c=>c.id),out=[];
  ids.forEach(id=>{const d=CINE.docs[id];if(!d)return;(d.films||[]).forEach(f=>{if(alMatch(f.t,a.n))out.push({id,f,maj:d.maj||""});});});
  return out;
}
function cineAlertCheck(){
  if(!CINE.loaded)return;const L=alList();if(!L.length)return;
  const v=S.prefs.alertes||{},vu=Object.assign({},v.vu||{}),news=[];
  L.forEach(a=>alHits(a).forEach(h=>{const k=a.n+"|"+h.id+"|"+h.maj;if(!vu[k]){vu[k]=Date.now();news.push(h);}}));
  if(!news.length)return;
  const vu2={};Object.keys(vu).sort((x,y)=>vu[y]-vu[x]).slice(0,200).forEach(k=>{vu2[k]=vu[k];});
  S.prefs.alertes={l:L,vu:vu2,t:Date.now()};save();
  const c=CINEMAS.find(x=>x.id===news[0].id);
  setTimeout(()=>toast("Alerte séance : « "+news[0].f.t+" » est à l’affiche"+(c?" · "+c.nom:"")+(news.length>1?" (et "+(news.length-1)+" autre"+(news.length>2?"s":"")+")":"")+". À voir dans Séances."),1200);
}
function alertesHTML(list){
  const L=alList(),q=String(typeof cineQ==="string"?cineQ:"").trim();
  const qHit=q.length>=2&&(list||[]).some(c=>((CINE.docs[c.id]||{}).films||[]).some(f=>alMatch(f.t,norm(q))));
  const nm=id=>(CINEMAS.find(c=>c.id===id)||{}).nom;
  let ph=false;try{ph=matchMedia("(max-width:640px)").matches;}catch(e){}
  return (ph?'<details class="cine-aldet" data-ck="al"'+(typeof cineOp==="function"?cineOp("al",false):"")+'><summary>Mes alertes ('+L.length+')</summary>':'')+'<section class="card cine-al"><p class="eyebrow">Mes alertes</p><p class="note">Je te préviens à l’ouverture du site dès qu’un film passe dans '+(cineMine().length?"tes cinémas":"les cinémas suivis")+'.</p>'+
    (q.length>=2&&!qHit&&!L.some(a=>a.n===norm(q))?'<p><button class="btn primary" data-act="al-add" data-t="'+esc(q)+'">M’alerter quand « '+esc(q)+' » passe</button></p>':'')+
    (L.length?'<ul class="al-l">'+L.map((a,i)=>{const names=[...new Set(alHits(a).map(x=>nm(x.id)).filter(Boolean))];
      return '<li><span><b><em>'+esc(a.t)+'</em></b><br><small class="'+(names.length?"al-on":"muted")+'">'+(names.length?"À l’affiche : "+esc(names.join(", ")):"Pas encore programmé")+'</small></span><button class="mini" data-act="al-rm" data-i="'+i+'" aria-label="Supprimer l’alerte : '+esc(a.t)+'">Retirer</button></li>';}).join("")+'</ul>':'')+
    '<div class="row al-add"><label for="al-q" class="sr">Titre du film à surveiller</label><input id="al-q" placeholder="Titre du film à surveiller" maxlength="120" enterkeyhint="done"><button class="btn" data-act="al-add">Créer l’alerte</button></div></section>'+(ph?'</details>':'');
}
ACTS["al-add"]=el=>{
  const i=document.getElementById("al-q"),t=String((el&&el.dataset&&el.dataset.t)||(i&&i.value)||"").trim().slice(0,120);
  if(t.length<2){toast("Écris le titre du film à surveiller.");return;}
  const n=norm(t),L=alList();if(L.some(a=>a.n===n)){toast("Cette alerte existe déjà.");return;}
  L.unshift({t,n,at:Date.now()});alStore(L);toast("Alerte créée pour « "+t+" »");cineAlertCheck();viewCinemas();
};
ACTS["al-rm"]=el=>{const L=alList();L.splice(+el.dataset.i,1);alStore(L);viewCinemas();};
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="al-q"){e.preventDefault();ACTS["al-add"](null);}});
