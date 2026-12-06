"use strict";
/* ===================== v115 : affiche personnalisée (comme sur Letterboxd) =====================
   Sur la fiche d'un film : « Changer l'affiche » / « Ajouter une affiche » ouvre une feuille avec
   - les affiches TMDB du film (relais : /tmdb/affiches/<tm>) ; le choix = un simple chemin, stocké dans S.prefs.aff = {clé:"/xxx.jpg"} puis save()
     (il suit donc le compte sur tous les appareils) ;
   - « Importer une image » : photo de l'utilisateur recadrée en 2:3, réduite (~500 px, JPEG), gardée UNIQUEMENT dans le localStorage
     de cet appareil (clé « bobine-affloc-v1 »), jamais envoyée au serveur ;
   - « Revenir à l'affiche d'origine ».
   Clé = id du film du site, slug du journal (film hors fiche) ou « tm<id> » (fiche catalogue).
   Priorité d'affichage : photo locale > affiche choisie > affiche d'origine.
   À charger APRÈS film.js, catalogue.js, affiches.js, journal2.js et relais.js : le fichier enveloppe posterImg, affP, affB et tmPoster. */

const APX_LS="bobine-affloc-v1";
let APX_LOC=null,APX_BOX=null,APX_CTX=null,APX_PREV=null;
const APX_GAL={};

/* ---------- photos locales (cet appareil seulement) ---------- */
function apxLoc(){
  if(APX_LOC)return APX_LOC;
  try{const o=JSON.parse(localStorage.getItem(APX_LS)||"{}");APX_LOC=o&&typeof o==="object"&&!Array.isArray(o)?o:{};}catch(e){APX_LOC={};}
  return APX_LOC;
}
function apxLocWrite(){try{localStorage.setItem(APX_LS,JSON.stringify(APX_LOC||{}));return true;}catch(e){return false;}}
function apxKeyOk(k){return typeof k==="string"&&k.length>0&&k.length<=200&&k!=="__proto__"&&k!=="constructor"&&k!=="prototype";}
function apxPathOk(p){return typeof p==="string"&&/^\/[\w\-]{5,60}\.(jpg|jpeg|png|webp)$/.test(p);}
const apxHas=(o,k)=>!!o&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,k);

/* ---------- lecture : photo locale > affiche choisie ---------- */
function apxLocal(key){
  if(!apxKeyOk(key))return null;
  const L=apxLoc(),d=apxHas(L,key)?L[key]:null;
  return typeof d==="string"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d)?d:null;
}
function apxChosen(key,size){
  if(!apxKeyOk(key))return null;
  const a=typeof S!=="undefined"&&S&&S.prefs?S.prefs.aff:null,p=apxHas(a,key)?a[key]:null;
  return apxPathOk(p)?"https://image.tmdb.org/t/p/w"+(size||342)+p:null;
}
function apxImg(key,size){return apxLocal(key)||apxChosen(key,size);}
function apxOver(ctx){return !!(ctx&&[ctx.key,ctx.alt].filter(Boolean).some(k=>apxLocal(k)||apxChosen(k)));}

/* ---------- enveloppes des fonctions existantes (aucune autre modification nécessaire : nav, classement, journal, accueil… suivent) ---------- */
(function(){
  if(typeof posterImg==="function"){const o=posterImg;posterImg=function(fid){return apxImg(fid,342)||o(fid);};}
  if(typeof affP==="function"){const o=affP;affP=function(slug){return apxImg(slug,185)||o(slug);};}
  if(typeof affB==="function"){const o=affB;affB=function(slug){return apxImg(slug,500)||o(slug);};}
  if(typeof tmPoster==="function"){const o=tmPoster;tmPoster=function(tm,t){return apxImg("tm"+(+tm),t||342)||o(tm,t);};}
})();

/* ---------- bouton discret sur les fiches ---------- */
function apxBtn(key,o){
  o=o||{};
  const lab=o.has?"Changer l’affiche":"Ajouter une affiche";
  return '<button type="button" class="mini light apx-btn" data-act="apx-open" data-k="'+esc(key)+'" data-tm="'+(+o.tm||0)+'" data-t="'+esc(o.t||"")+'" data-a="'+(o.a||"")+'" data-alt="'+esc(o.alt||"")+'" aria-label="'+esc(lab+(o.t?" : "+o.t:""))+'">'+lab+'</button>';
}

/* ---------- galerie TMDB par le relais ---------- */
function apxGal(tm,cb){
  if(typeof RELAIS_URL==="undefined"||!RELAIS_URL){cb(null);return;}
  if(typeof bibGal==="function"){bibGal(tm,g=>cb(g&&Array.isArray(g.p)?g.p.filter(apxPathOk).slice(0,60):null));return;}
  if(tm in APX_GAL){cb(APX_GAL[tm]);return;}
  fetch(RELAIS_URL+"/tmdb/affiches/"+tm).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{
    APX_GAL[tm]=j&&j.ok&&Array.isArray(j.p)?j.p.filter(apxPathOk).slice(0,60):null;cb(APX_GAL[tm]);
  });
}

/* ---------- feuille ---------- */
function apxSay(t){const m=document.getElementById("apx-msg");if(m)m.textContent=t;}
function apxOpen(ctx){
  if(!ctx||!apxKeyOk(ctx.key))return;
  apxClose(true);
  APX_CTX=ctx;APX_PREV=document.activeElement;
  const w=document.createElement("div");
  w.className="apx-wrap";w.setAttribute("role","dialog");w.setAttribute("aria-modal","true");w.setAttribute("aria-label","Changer l’affiche"+(ctx.t?" de "+ctx.t:""));
  w.innerHTML='<div class="apx-box"><div class="apx-head"><p class="eyebrow">Affiche'+(ctx.t?' · '+esc(ctx.t):'')+'</p><button type="button" class="mini" data-act="apx-close" aria-label="Fermer la feuille">Fermer</button></div>'+
    '<div class="apx-actions"><button type="button" class="btn" data-act="apx-import">Importer une image</button>'+
    (apxOver(ctx)?'<button type="button" class="btn ghost" data-act="apx-reset">Revenir à l’affiche d’origine</button>':'')+'</div>'+
    '<input id="apx-file" type="file" accept="image/jpeg,image/png,image/webp" class="sr" tabindex="-1" aria-label="Choisir une image sur cet appareil">'+
    '<p class="note">Ton image reste uniquement sur cet appareil. Une affiche choisie ci-dessous suit ton compte.</p>'+
    '<p class="note" id="apx-msg" role="status" aria-live="polite">Chargement des affiches…</p>'+
    '<div class="apx-grid" id="apx-grid"></div></div>';
  w.addEventListener("click",e=>{if(e.target===w)apxClose();});
  document.body.appendChild(w);APX_BOX=w;
  const cl=w.querySelector('[data-act="apx-close"]');if(cl)cl.focus({preventScroll:true});
  apxFill();
}
function apxFill(){
  const ctx=APX_CTX;if(!ctx)return;
  let tm=+ctx.tm||0;
  if(!tm&&typeof catByTitle==="function"&&typeof catLoad==="function"){
    if(typeof CAT!=="undefined"&&CAT&&CAT.l){const c=catByTitle(ctx.t||"",ctx.a);if(c)tm=+c.tm||0;}
    else{catLoad(()=>{if(APX_CTX===ctx&&APX_BOX)apxFill();});return;}
  }
  ctx.tm=tm;
  if(!tm){apxSay("Pas d’affiches en ligne pour ce film. Tu peux importer ta propre image.");return;}
  apxGal(tm,list=>{
    if(APX_CTX!==ctx||!APX_BOX)return;
    const g=document.getElementById("apx-grid");if(!g)return;
    if(!list){apxSay("Les affiches en ligne ne répondent pas pour l’instant. Réessaie plus tard, ou importe une image.");return;}
    if(!list.length){apxSay("Aucune affiche trouvée pour ce film. Tu peux importer ta propre image.");return;}
    const cur=apxHas(S.prefs.aff,ctx.key)?S.prefs.aff[ctx.key]:"";
    apxSay(list.length+" affiche"+(list.length>1?"s":"")+" : choisis-en une.");
    g.innerHTML=list.map((p,i)=>'<button type="button" class="apx-it" data-act="apx-pick" data-p="'+esc(p)+'" aria-pressed="'+(p===cur)+'" aria-label="Affiche '+(i+1)+(p===cur?" (actuelle)":"")+'"><img loading="lazy" decoding="async" src="https://image.tmdb.org/t/p/w185'+p+'" alt=""></button>').join("");
  });
}
function apxClose(quiet){
  if(APX_BOX){APX_BOX.remove();APX_BOX=null;}
  APX_CTX=null;
  const p=APX_PREV;APX_PREV=null;
  if(!quiet&&p&&p.focus&&document.contains(p))p.focus({preventScroll:true});
}
function apxKeys(ctx){return [ctx.key,ctx.alt].filter(k=>k&&apxKeyOk(k));}
function apxRefresh(){if(typeof softRoute==="function")softRoute();else if(typeof route==="function")route();}
function apxPick(p){
  const ctx=APX_CTX;if(!ctx||!apxPathOk(p))return;
  if(!S.prefs.aff||typeof S.prefs.aff!=="object"||Array.isArray(S.prefs.aff))S.prefs.aff={};
  apxKeys(ctx).forEach(k=>{S.prefs.aff[k]=p;});
  /* un choix explicite remplace une éventuelle photo locale du même film */
  const L=apxLoc();let ch=false;apxKeys(ctx).forEach(k=>{if(apxHas(L,k)){delete L[k];ch=true;}});if(ch)apxLocWrite();
  save();apxClose();toast("Affiche changée");apxRefresh();
}
function apxReset(){
  const ctx=APX_CTX;if(!ctx)return;
  const L=apxLoc();let ch=false;
  apxKeys(ctx).forEach(k=>{if(apxHas(L,k)){delete L[k];ch=true;}if(apxHas(S.prefs.aff,k))delete S.prefs.aff[k];});
  if(ch)apxLocWrite();
  save();apxClose();toast("Affiche d’origine rétablie");apxRefresh();
}

/* ---------- import d'une photo (locale uniquement) ---------- */
function apxEncode(blob){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(blob),im=new Image();
    im.onload=()=>{
      URL.revokeObjectURL(url);
      const enc=(max,q)=>{const sc=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(im.width*sc));cv.height=Math.max(1,Math.round(im.height*sc));
        const c=cv.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,cv.width,cv.height);c.drawImage(im,0,0,cv.width,cv.height);return cv.toDataURL("image/jpeg",q);};
      let d=enc(500,.82);if(d.length>150000)d=enc(450,.7);if(d.length>150000)d=enc(380,.6);
      res(d);
    };
    im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("lecture"));};
    im.src=url;
  });
}
async function apxImport(file){
  const ctx=APX_CTX;if(!ctx)return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){apxSay("Choisis une image JPEG, PNG ou WebP.");return;}
  if(typeof cropImage!=="function"){apxSay("Le recadrage n’est pas disponible.");return;}
  let sm=null;
  try{sm=await cropImage(file,{title:"Recadrer l’affiche",ratios:[{l:"Affiche 2:3",r:2/3}],max:500});}
  catch(e){apxSay("Impossible de lire cette image.");return;}
  if(!sm){apxSay("Import annulé.");return;}
  if(APX_CTX!==ctx)return;
  let d=null;
  try{d=await apxEncode(sm.blob);}catch(e){apxSay("Impossible de préparer cette image.");return;}
  const L=apxLoc(),old={};
  apxKeys(ctx).forEach(k=>{old[k]=apxHas(L,k)?L[k]:undefined;L[k]=d;});
  if(!apxLocWrite()){
    apxKeys(ctx).forEach(k=>{if(old[k]===undefined)delete L[k];else L[k]=old[k];});
    apxSay("L’espace de cet appareil est plein : l’image n’a pas pu être gardée.");return;
  }
  apxClose();toast("Affiche ajoutée sur cet appareil");apxRefresh();
}

/* ---------- actions ---------- */
ACTS["apx-open"]=el=>apxOpen({key:el.dataset.k,tm:+el.dataset.tm||0,t:el.dataset.t||"",a:+el.dataset.a||null,alt:el.dataset.alt||""});
ACTS["apx-close"]=()=>apxClose();
ACTS["apx-pick"]=el=>apxPick(el.dataset.p);
ACTS["apx-reset"]=()=>apxReset();
ACTS["apx-import"]=()=>{const i=document.getElementById("apx-file");if(i){i.value="";i.click();}};
CHANGES.push(e=>{const i=e.target&&e.target.closest?e.target.closest("#apx-file"):null;if(i&&i.files&&i.files[0]){const f=i.files[0];i.value="";apxImport(f);}});

/* Échap ferme la feuille (sauf si le recadrage est ouvert : il gère lui-même Échap) ; Tab reste dans la feuille */
document.addEventListener("keydown",e=>{
  if(!APX_BOX||document.querySelector(".crop-wrap"))return;
  if(e.key==="Escape"){e.preventDefault();apxClose();return;}
  if(e.key==="Tab"){
    const f=Array.from(APX_BOX.querySelectorAll("button:not([disabled])")).filter(b=>b.offsetParent!==null);
    if(!f.length)return;
    const a=document.activeElement,i=f.indexOf(a);
    if(e.shiftKey&&(i<=0)){e.preventDefault();f[f.length-1].focus();}
    else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus();}
  }
});
