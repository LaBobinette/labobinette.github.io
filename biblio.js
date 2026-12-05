/* ===== v111 : Bibliothèque (collection de DVD / Blu-ray) + étagère réutilisable (coups de cœur) =====
   Données : S.biblio={v:1,d:{id:{...}}} (fusion par id, la plus récente gagne, del:true = suppression).
   Photos de pochette perso : localStorage "bobine-biblio-photos" (cet appareil seulement). */
const BIBST={f:{q:"",fmt:"",sp:"",real:"",dec:""},sort:"titre",form:null,ph:null,noClick:0};
const BIB_FMT={dvd:"DVD",bd:"Blu-ray","4k":"4K UHD","4k+bd":"4K UHD + Blu-ray",vhs:"VHS",affiche:"Affiche"};
const BIB_FMT_SHORT={dvd:"DVD",bd:"Blu-ray","4k":"4K UHD","4k+bd":"4K+BD",vhs:"VHS",affiche:""};
/* support : définition du format (valable pour le support, pas pour une édition précise) */
const BIB_SUP={dvd:"DVD-Video · définition standard",bd:"Blu-ray · haute définition 1080p","4k":"Ultra HD · 2160p, HDR","4k+bd":"Ultra HD 2160p + Blu-ray 1080p",vhs:"Cassette VHS · analogique"};
const BIB_BAND={dvd:"DVD",bd:"Blu-ray","4k":"4K ULTRA HD","4k+bd":"4K ULTRA HD + Blu-ray",vhs:"VHS"};
const BIB_ED={standard:"Standard",collector:"Collector",steelbook:"Steelbook",coffret:"Coffret",limitee:"Édition limitée",criterion:"Criterion",autre:"Autre"};
/* proportions réelles des boîtiers : DVD 135 x 190 mm, Blu-ray / 4K 135 x 171 mm, VHS 105 x 188 mm */
const BIB_AR={dvd:0.71,bd:0.79,"4k":0.79,"4k+bd":0.79,vhs:0.56,affiche:0.667};
const BIB_GAL={};  /* galeries d'images TMDB par tm, via le relais : {p:[],b:[]} ou false */
const BIB_EDS=[["Standard DVD","dvd","standard"],["Blu-ray","bd","standard"],["4K UHD","4k","standard"],["Steelbook","bd","steelbook"],["Collector","bd","collector"],["Coffret","dvd","coffret"],["VHS","vhs","standard"],["Autre","dvd","autre"]];
const BIB_PH_KEY="bobine-biblio-photos",BIB_VIEW_KEY="bobine-bib-view",BIB_CVIEW_KEY="bobine-coeurs-view";
const BIB_REG={};let BIB_N=0;

/* ---------- outils ---------- */
function bibHash(s){let h=5381;s=String(s||"");for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h;}
function bibLS(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function bibLSset(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
function bibReduced(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function bibEnsure(){if(!S.biblio||typeof S.biblio!=="object"||!S.biblio.d||typeof S.biblio.d!=="object")S.biblio={v:1,d:{}};return S.biblio;}
function bibAll(){const d=(S.biblio&&S.biblio.d)||{};return Object.keys(d).map(k=>d[k]).filter(x=>x&&!x.del&&x.t);}
function bibCount(){return bibAll().length;}
function bibPhotos(){if(BIBST.ph)return BIBST.ph;let o={};try{o=JSON.parse(bibLS(BIB_PH_KEY)||"{}")||{};}catch(e){}if(typeof o!=="object"||Array.isArray(o))o={};BIBST.ph=o;return o;}
function bibPhotoOk(d){return typeof d==="string"&&d.length<130000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d);}
function bibPhotoSave(id,d){const o=bibPhotos();if(d)o[id]=d;else delete o[id];return bibLSset(BIB_PH_KEY,JSON.stringify(o));}
function bibUrlOk(u){return typeof u==="string"&&!!u&&!/["'()\s\\<>]/.test(u)&&(u.charAt(0)==="/"||/^https?:/.test(u)||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u));}
/* id TMDB du disque : celui enregistré, sinon celui de la fiche du site */
function bibTm(x){
  let tm=+x.tm||0;
  try{if(!tm&&x.fid&&typeof TMDB!=="undefined"&&TMDB[x.fid])tm=+TMDB[x.fid].id||0;}catch(e){}
  return tm;
}
/* affiche : fiche du site, sinon affiche TMDB du catalogue (par tm), sinon image du classement / du journal */
function bibPoster(x,taille){
  let u=null;
  try{
    if(x.fid&&typeof posterImg==="function")u=posterImg(x.fid);
    if(!u&&typeof tmPoster==="function"){const tm=bibTm(x);if(tm)u=tmPoster(tm,taille||342);}
    if(!u&&typeof rkImg==="function")u=rkImg(x);
  }catch(e){}
  return bibUrlOk(u)?u:null;
}
function bibWide(x){
  let u=null;
  try{
    if(x.fid&&typeof TMDB!=="undefined"&&TMDB[x.fid]&&TMDB[x.fid].b)u=TMDB[x.fid].b;
    if(!u){const g=BIB_GAL[bibTm(x)];if(g&&g.b&&g.b[0])u="https://image.tmdb.org/t/p/w780"+g.b[0];}
    if(!u&&typeof rkBack==="function")u=rkBack(x);
  }catch(e){}
  return bibUrlOk(u)?u:null;
}
/* v113 : t = largeur TMDB demandée (185 pour les vignettes des grilles et étagères, 342 par défaut pour la pochette ouverte) */
function bibFront(x,t){
  const k=x.cv&&x.cv.k;
  if(k==="photo"){const d=x.pend||(x.id&&bibPhotos()[x.id]);if(bibPhotoOk(d))return d;}
  if(k==="tm"&&typeof catImg==="function"){const u=catImg(x.cv.p,t||342);if(bibUrlOk(u))return u;}
  if(k==="b")return bibWide(x)||bibPoster(x,t);
  return bibPoster(x,t)||bibWide(x);
}
/* galerie des affiches et fonds TMDB d'un film, par le relais (absent sur claude.ai : renvoie false) */
function bibGal(tm,cb){
  tm=+tm;if(!tm||typeof RELAIS_URL==="undefined"||!RELAIS_URL){cb(false);return;}
  if(tm in BIB_GAL){if(BIB_GAL[tm]===null)BIB_GAL["w"+tm]=(BIB_GAL["w"+tm]||[]).concat(cb);else cb(BIB_GAL[tm]);return;}
  BIB_GAL[tm]=null;BIB_GAL["w"+tm]=[cb];
  fetch(RELAIS_URL+"/tmdb/affiches/"+tm).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{
    const ok=j&&j.ok&&Array.isArray(j.p);
    BIB_GAL[tm]=ok?{p:j.p.filter(p=>typeof catPhotoOk==="function"?catPhotoOk(p):true).slice(0,60),b:(Array.isArray(j.b)?j.b:[]).filter(p=>typeof catPhotoOk==="function"?catPhotoOk(p):true).slice(0,12)}:false;
    const w=BIB_GAL["w"+tm]||[];delete BIB_GAL["w"+tm];w.forEach(f=>{try{f(BIB_GAL[tm]);}catch(e){}});
  });
}
function bibAr(fmt,ed){return ed==="coffret"?0.70:(BIB_AR[fmt]||0.72);}
function bibDec(x){return x.a?Math.floor(x.a/10)*10:"";}

/* ---------- gabarits CSS : pochette, tranche, disque ---------- */
function bibCover(x,o){
  const fmt=x.fmt||"dvd",ed=x.ed||"standard",im=bibFront(x,o&&(o.small||o.cls==="in-grid")?185:0),aff=fmt==="affiche";
  const band=(ed==="steelbook"||aff)?"":(BIB_BAND[fmt]||"");
  const tag=({collector:"Collector",limitee:"Édition limitée",criterion:"Criterion",coffret:"Coffret"})[ed]||"";
  const k=(typeof hashKey==="function"&&typeof grad==="function")?grad(hashKey(norm(x.t)||"film")):"";
  return '<span class="bib-cov f-'+fmt.replace("+","p")+' e-'+ed+(aff?' aff':'')+(o&&o.cls?' '+o.cls:'')+'" style="--ar:'+bibAr(fmt,ed)+';'+k+'">'+
    (band?'<span class="bib-cov-band">'+(fmt==="4k+bd"?'<b>4K ULTRA HD</b><i>+ Blu-ray</i>':'<b>'+esc(band)+'</b>')+'</span>':'')+
    '<span class="bib-cov-art"><span class="bib-cov-ph"><b>'+esc(x.t)+'</b><i>'+(x.a||"")+'</i></span>'+(im?'<img loading="lazy" decoding="async" src="'+esc(im)+'" alt="" draggable="false"'+(o&&o.lazy?' loading="lazy"':'')+' onerror="this.remove()">':'')+'</span>'+
    (tag&&!(o&&o.small)?'<span class="bib-cov-tag">'+esc(tag)+'</span>':'')+'<span class="bib-cov-gloss"></span></span>';
}
function bibSpine(x,sid,i,sel){
  const hs=bibHash((x.fid||"")+"|"+x.t),fmt=x.fmt||"affiche",ed=x.ed||"standard";
  const base={dvd:30,bd:25,"4k":25,"4k+bd":30,vhs:46,affiche:30}[fmt]||30,w=base+(ed==="coffret"?16:0)+(hs%5)-2;
  const hh=({dvd:1,bd:0.9,"4k":0.9,"4k+bd":0.92,vhs:0.99,affiche:1})[fmt]-((hs>>5)%3)*0.005;
  const hue=hs%360,sat=fmt==="affiche"?34:36+(hs>>9)%18,lum=24+(hs>>13)%8;
  const lab=x.t+(BIB_FMT[fmt]&&fmt!=="affiche"?", "+BIB_FMT[fmt]:"")+(x.a?", "+x.a:"");
  return '<button type="button" class="bib-sp f-'+fmt.replace("+","p")+' e-'+ed+(sel?' sel':'')+'" data-act="bib-open" data-sid="'+sid+'" data-id="'+esc(x.id)+'" data-dec="'+bibDec(x)+'" aria-label="'+esc(lab)+'" aria-expanded="false" tabindex="'+(i===0?0:-1)+'" style="--w:'+w+'px;--hh:'+hh.toFixed(2)+';--c:hsl('+hue+','+sat+'%,'+lum+'%)">'+
    (BIB_FMT_SHORT[fmt]?'<span class="bib-sp-logo" aria-hidden="true">'+(fmt==="bd"?'<span class="v">Blu-ray</span>':fmt==="4k"?'4K<small>UHD</small>':fmt==="4k+bd"?'4K<small>+BD</small>':esc(BIB_FMT_SHORT[fmt]))+'</span>':'<span class="bib-sp-logo" aria-hidden="true">♥</span>')+
    '<span class="bib-sp-t" aria-hidden="true">'+esc(x.t)+'</span><span class="bib-sp-y" aria-hidden="true">'+(x.a?String(x.a).slice(-2):"")+'</span>'+
    '<span class="bib-sp-tip" aria-hidden="true">'+esc(x.t)+(x.a?" · "+x.a:"")+'</span></button>';
}
function bibDiscHTML(x,second){
  const fmt=second?"bd":(x.fmt==="4k+bd"?"4k":x.fmt),im=bibPoster(x,185);
  return '<span class="bib-disc d-'+fmt.replace("+","p")+(second?' second':'')+'" aria-hidden="true"><span class="bib-disc-lab">'+(im?'<img loading="lazy" decoding="async" src="'+esc(im)+'" alt="" draggable="false" onerror="this.remove()">':'')+'</span><span class="bib-disc-hub"></span><span class="bib-disc-hole"></span></span>';
}
function bibBars(h){
  let s=h||1,x=4,r="";
  for(let i=0;i<34&&x<88;i++){s=(Math.imul(s,1103515245)+12345)>>>0;const w=1+((s>>>16)%3);if(i%2===0)r+='<rect x="'+x+'" y="2" width="'+w+'" height="30"/>';x+=w+1;}
  return '<svg class="bib-bars" viewBox="0 0 96 36" aria-hidden="true" focusable="false"><rect width="96" height="36" fill="#fff"/><g fill="#111">'+r+'</g></svg>';
}
function bibBackHTML(x,coeur){
  const f=x.fid&&typeof filmById==="function"?filmById(x.fid):null,wide=bibWide(x);
  let sum=f&&f.i&&f.i[0]?plain(f.i[0]):"";
  if(!sum&&typeof catFilm==="function"){const c=catFilm(bibTm(x));if(c){if(typeof catFull==="function")catFull(c);sum=c.ov||"";}}
  const h=bibHash((x.fid||"")+x.t),code=String(h).padStart(10,"0").slice(0,10)+String(bibHash(x.t+"b")).slice(0,3);
  const fmt=x.fmt||"dvd",ed=x.ed||"standard",band=(coeur||ed==="steelbook")?"":(BIB_BAND[fmt]||"");
  const row=(k,v)=>v?'<span class="bib-bk-r"><b>'+k+'</b><span>'+esc(v)+'</span></span>':'';
  const stills=wide?'<img loading="lazy" decoding="async" src="'+esc(wide)+'" alt="" draggable="false" onerror="this.remove()">':'';
  return '<span class="bib-bk'+(coeur?' aff':' f-'+fmt.replace("+","p")+' e-'+ed)+'">'+(wide?'<img loading="lazy" decoding="async" class="bib-bk-bg" src="'+esc(wide)+'" alt="" draggable="false" onerror="this.remove()">':'')+'<span class="bib-bk-shade"></span>'+
    (band?'<span class="bib-bk-band">'+(fmt==="4k+bd"?'<b>4K ULTRA HD</b><i>+ Blu-ray</i>':'<b>'+esc(band)+'</b>')+'</span>':'')+'<span class="bib-bk-in">'+
    '<span class="bib-bk-t">'+esc(x.t)+'</span><span class="bib-bk-s">'+(x.a||"")+(x.r?' · '+esc(x.r):'')+'</span>'+
    (sum?'<span class="bib-bk-sum">'+esc(sum)+'</span>':'')+
    '<span class="bib-bk-stills" data-tm="'+bibTm(x)+'">'+stills+'</span>'+
    (coeur?'':'<span class="bib-bk-tech">'+row("Support",BIB_SUP[fmt]||"")+row("Langues",x.lang)+row("Zone",x.reg)+row("Bonus",x.bonus)+'</span>')+
    '<span class="bib-bk-foot"><span class="bib-bk-mt">Boîtier recréé · affiche TMDB<br>Visuel non officiel</span><span class="bib-bk-code">'+bibBars(h)+'<span class="bib-bk-n">'+code+'</span></span></span></span></span>';
}
/* trois images du film (fonds TMDB via le relais), remplies après l'ouverture de la pochette */
function bibStillsFill(root){
  const el=root.querySelector(".bib-bk-stills"),tm=el&&+el.dataset.tm;if(!tm)return;
  bibGal(tm,g=>{
    if(!g||!g.b||!g.b.length||!root.isConnected)return;
    const e2=root.querySelector(".bib-bk-stills");if(!e2||+e2.dataset.tm!==tm)return;
    e2.innerHTML=g.b.slice(0,3).map(p=>'<img loading="lazy" decoding="async" src="https://image.tmdb.org/t/p/w300'+p+'" alt="" draggable="false" loading="lazy" onerror="this.remove()">').join("");
  });
}

/* ---------- état dans le journal ---------- */
function bibJState(x){
  try{
    if(typeof JOURNAL==="undefined"||!JOURNAL||!JOURNAL.entries)return {known:false};
    const n=norm(x.t);
    return {known:true,
      seen:JOURNAL.entries.some(e=>(x.fid&&e.fid===x.fid)||(norm(e.t)===n&&(!e.a||!x.a||e.a===x.a))),
      watch:(JOURNAL.watch||[]).some(w=>norm(w.t)===n&&(!w.a||!x.a||+w.a===+x.a))};
  }catch(e){return {known:false};}
}

/* ---------- composant étagère / grille réutilisable ---------- */
function bibGridCard(x,sid){
  return '<button type="button" class="bib-card" data-act="bib-open" data-sid="'+sid+'" data-id="'+esc(x.id)+'" aria-label="'+esc(x.t+(BIB_FMT[x.fmt]&&x.fmt!=="affiche"?", "+BIB_FMT[x.fmt]:"")+(x.a?", "+x.a:""))+'"><span class="bib-cell">'+bibCover(x,{lazy:true,cls:"in-grid"})+'</span><span class="bib-card-t">'+esc(x.t)+'</span><span class="bib-card-m">'+esc((x.fmt!=="affiche"?(BIB_FMT[x.fmt]||"")+(x.ed&&x.ed!=="standard"?" · "+(BIB_ED[x.ed]||""):""):"")+(x.a?(x.fmt!=="affiche"?" · ":"")+x.a:""))+'</span></button>';
}
function bibGridCards(l,sid){return l.map(x=>bibGridCard(x,sid)).join("");}
/* branche le chargement progressif (lots.js) sur les étagères / grilles d'un conteneur déjà inséré dans la page */
function bibLotsInit(box){
  if(typeof lotsAttach!=="function"||!box)return;
  box.querySelectorAll(".bib-shelf[data-sid]").forEach(root=>{
    const reg=BIB_REG[root.dataset.sid];if(!reg||!reg.chunk)return;
    const sid=root.dataset.sid;
    if(reg.grid){const g=root.querySelector(".bib-grid");if(g)lotsAttach(g,reg.items,x=>bibGridCard(x,sid),{done:LOTS_N});}
    else{const sc=root.querySelector(".bib-scroll"),r=root.querySelector(".bib-row");if(sc&&r)lotsAttach(r,reg.items,(x,i)=>bibSpine(x,sid,i,false),{done:LOTS_N,root:sc,horizontal:true,margin:"900px"});}
  });
}
function bibShelfHTML(items,o){
  o=o||{};
  const sid=o.id||("s"+(++BIB_N)),mode=o.mode||"bib",grid=o.view==="grille";
  /* v113 : par paquets de 60 (lots.js) ; bibLotsInit(root) branche le chargement une fois le HTML inséré. o.chunk===false : tout d'un coup */
  const chunk=o.chunk!==false&&typeof lotsAttach==="function"&&items.length>LOTS_N,first=chunk?LOTS_N:items.length;
  const m={};items.forEach(x=>{m[x.id]=x;});BIB_REG[sid]={items:items,m:m,mode:mode,grid:grid,chunk:chunk};
  let h='<div class="bib-shelf'+(grid?' bib-gridv':'')+'" data-sid="'+sid+'" data-mode="'+mode+'">'+
    '<section class="bib-scene" hidden aria-label="Pochette ouverte"></section>';
  if(grid){
    h+='<div class="bib-grid">'+bibGridCards(items.slice(0,first),sid)+(chunk?lotsSentinel(false):"")+'</div></div>';
    return h;
  }
  h+='<div class="bib-shelfwrap"><button type="button" class="bib-arr l" data-act="bib-scroll" data-d="-1" aria-label="Défiler vers la gauche">‹</button>'+
    '<div class="bib-scroll" role="group" aria-label="Étagère de '+items.length+' '+(mode==="coeur"?"films":"disques")+' : flèches gauche et droite pour parcourir"><div class="bib-row">'+
    items.slice(0,first).map((x,i)=>bibSpine(x,sid,i,false)).join("")+(chunk?lotsSentinel(true):"")+'</div></div>'+
    '<button type="button" class="bib-arr r" data-act="bib-scroll" data-d="1" aria-label="Défiler vers la droite">›</button></div><div class="bib-board" aria-hidden="true"></div>';
  if(o.decades!==false){
    const decs=Array.from(new Set(items.map(bibDec).filter(Boolean))).sort((a,b)=>a-b);
    if(decs.length>1)h+='<div class="bib-dec" role="group" aria-label="Aller à une décennie">'+decs.map((d,i)=>'<button type="button" data-act="bib-dec" data-sid="'+sid+'" data-d="'+d+'" aria-pressed="'+(i===0)+'">'+d+'</button>').join("")+'</div>';
  }
  return h+'</div>';
}
/* résumé lisible dans le panneau d'infos (le verso du boîtier est en petit) */
function bibSynHTML(x){
  let s="";
  try{const f=x.fid&&filmById(x.fid);s=f&&f.i&&f.i[0]?plain(f.i[0]):"";
    if(!s&&typeof catFilm==="function"){const c=catFilm(bibTm(x));if(c){if(typeof catFull==="function")catFull(c);s=c.ov||"";}}}catch(e){}
  if(!s&&!x.fid&&typeof catDetails==="function"&&!CAT.pd&&bibTm(x))catDetails(()=>{
    const p=document.querySelector(".bib-info .bib-sub");
    if(p&&!document.querySelector(".bib-syn")){const h=bibSynHTML(x);if(h)p.insertAdjacentHTML("afterend",h);}
    const sc=document.querySelector(".bib-scene .bib-bk-sum");
    if(!sc){const t=document.querySelector(".bib-bk-s");const c=catFilm(bibTm(x));if(t&&c&&c.ov)t.insertAdjacentHTML("afterend",'<span class="bib-bk-sum">'+esc(c.ov)+'</span>');}
  });
  return s?'<p class="bib-syn">'+esc(s)+'</p>':'';
}
function bibSceneHTML(x,mode){
  const coeur=mode==="coeur",fmt=x.fmt||"dvd",js=bibJState(x);
  const dl=[],row=(k,v)=>{if(v)dl.push('<div><dt>'+k+'</dt><dd>'+v+'</dd></div>');};
  if(coeur){row("Ma note",typeof stars==="function"&&x.note?stars(Math.round(x.note*2)/2):"");}
  else{row("Édition",esc(BIB_ED[x.ed]||""));row("Format",esc(BIB_FMT[fmt]||""));row("Région",esc(x.reg));row("Langues",esc(x.lang));row("Bonus",esc(x.bonus));row("Code-barres",esc(x.ean||""));row("Acheté le",x.achat?esc(frDate(x.achat)):"");row("Note perso",esc(x.note));}
  let link="";
  if(x.fid)link='<a class="btn ghost" href="#film-'+esc(x.fid)+'">Fiche du film</a>';
  else if(coeur&&typeof jslug==="function")link='<a class="btn ghost" href="#jfilm-'+esc(jslug(x.t,x.a))+'">Fiche du film</a>';
  else if(x.tm&&typeof viewTm==="function")link='<a class="btn ghost" href="#tm-'+(+x.tm)+'">Fiche du film</a>';
  else if(x.tm)link='<a class="btn ghost" href="https://www.themoviedb.org/movie/'+(+x.tm)+'" target="_blank" rel="noopener">Fiche TMDB ↗</a>';
  const state=coeur?'<p class="bib-state">Vu · coup de cœur ♥</p>':(js.known?'<p class="bib-state">'+(js.seen?'Vu ✓':js.watch?'Pas encore vu · dans ta liste À voir':'Pas encore vu')+'</p>':'');
  const watchBtn=(!coeur&&js.known&&!js.seen&&!js.watch)?'<button type="button" class="btn ghost" data-act="bib-watch" data-t="'+esc(x.t)+'" data-a="'+(x.a||"")+'">À voir</button>':'';
  const disc=coeur?'':(fmt==="vhs"?'<span class="bib-tape" aria-hidden="true"><i></i><i></i></span>':bibDiscHTML(x,false)+(fmt==="4k+bd"?bibDiscHTML(x,true):''));
  return '<div class="bib-sc-in"><div class="bib-info"><button type="button" class="bib-x" data-act="bib-close" aria-label="Fermer la pochette">✕</button>'+
    '<h2 class="bib-h">'+esc(x.t)+'</h2><p class="bib-sub">'+(x.a||"")+(x.r?(x.a?' · ':'')+esc(x.r):'')+'</p>'+bibSynHTML(x)+
    (dl.length?'<dl class="bib-dl">'+dl.join("")+'</dl>':'')+state+
    (x.cv&&x.cv.k==="photo"?'<p class="note">La photo reste sur cet appareil.</p>':'')+
    '<div class="bib-acts"><button type="button" class="btn primary" data-act="bib-flip" aria-pressed="false">Retourner</button>'+link+watchBtn+
    (coeur?'':'<button type="button" class="btn ghost" data-act="bib-edit" data-id="'+esc(x.id)+'">Modifier</button>')+'</div></div>'+
    '<div class="bib-stage" style="--ar:'+bibAr(fmt,x.ed)+'">'+disc+'<div class="bib-flip"><div class="bib-face front">'+bibCover(x,{})+'</div><div class="bib-face back">'+bibBackHTML(x,coeur)+'</div></div></div></div>';
}
function bibSceneOpen(root,id,opener){
  const reg=BIB_REG[root.dataset.sid],x=reg&&reg.m[id],sc=root.querySelector(".bib-scene");if(!x||!sc)return;
  clearTimeout(root._t);
  root.querySelectorAll(".bib-sp.sel").forEach(b=>{b.classList.remove("sel");b.setAttribute("aria-expanded","false");});
  if(opener&&opener.classList.contains("bib-sp")){opener.classList.add("sel");opener.setAttribute("aria-expanded","true");}
  root.dataset.sel=id;root._op=opener||null;
  sc.innerHTML=bibSceneHTML(x,reg.mode);sc.hidden=false;sc.classList.remove("in","out","flip");
  bibStillsFill(sc);
  void sc.offsetWidth;
  const red=bibReduced();
  requestAnimationFrame(()=>{sc.classList.add("in");});
  root._t=setTimeout(()=>{if(root.isConnected)sc.classList.add("out");},red?0:650);
  try{sc.scrollIntoView({block:"nearest",behavior:red?"auto":"smooth"});}catch(e){}
}
function bibClose(root,focus){
  if(!root)return;clearTimeout(root._t);
  const sc=root.querySelector(".bib-scene");if(sc){sc.hidden=true;sc.classList.remove("in","out","flip");sc.innerHTML="";}
  root.querySelectorAll(".bib-sp.sel").forEach(b=>{b.classList.remove("sel");b.setAttribute("aria-expanded","false");});
  root.removeAttribute("data-sel");
  if(focus&&root._op&&root._op.isConnected)root._op.focus({preventScroll:true});
}
ACTS["bib-open"]=el=>{const root=el.closest(".bib-shelf");if(!root)return;if(root.dataset.sel===el.dataset.id){bibClose(root,true);return;}bibSceneOpen(root,el.dataset.id,el);};
ACTS["bib-close"]=el=>bibClose(el.closest(".bib-shelf"),true);
ACTS["bib-flip"]=el=>{const sc=el.closest(".bib-scene");if(!sc)return;const on=sc.classList.toggle("flip");el.setAttribute("aria-pressed",String(on));};
ACTS["bib-watch"]=el=>{
  if(typeof addWatch!=="function")return;
  addWatch(el.dataset.t,el.dataset.a);
  const info=el.closest(".bib-info"),st=info&&info.querySelector(".bib-state");
  if(st)st.textContent="Pas encore vu · dans ta liste À voir";el.remove();
};
ACTS["bib-scroll"]=el=>{const sc=el.parentNode.querySelector(".bib-scroll");if(sc)sc.scrollBy({left:(+el.dataset.d)*Math.max(240,sc.clientWidth*0.7),behavior:bibReduced()?"auto":"smooth"});};
ACTS["bib-dec"]=el=>{
  const root=el.closest(".bib-shelf"),sc=root&&root.querySelector(".bib-scroll");if(!sc)return;
  let sp=sc.querySelector('.bib-sp[data-dec="'+el.dataset.d+'"]');
  /* v113 : la décennie n'est peut-être pas encore affichée (étagère par paquets) : on affiche jusqu'à elle */
  if(!sp){
    const row=sc.querySelector(".bib-row"),reg=BIB_REG[root.dataset.sid];
    if(row&&row._lots&&reg){const k=reg.items.findIndex(x=>String(bibDec(x))===String(el.dataset.d));if(k>=0){row._lots.upTo(k);sp=sc.querySelector('.bib-sp[data-dec="'+el.dataset.d+'"]');}}
  }
  if(!sp)return;
  sc.scrollTo({left:Math.max(0,sp.offsetLeft-24),behavior:bibReduced()?"auto":"smooth"});
};
function bibDecSync(sc){
  const root=sc.closest(".bib-shelf");if(!root)return;
  const l=sc.scrollLeft+8,sps=sc.querySelectorAll(".bib-sp");let dec="";
  for(let i=0;i<sps.length;i++){if(sps[i].offsetLeft+sps[i].offsetWidth>l){dec=sps[i].dataset.dec;break;}}
  root.querySelectorAll(".bib-dec button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.d===dec)));
}
/* défilement : molette verticale -> horizontale, glisser à la souris, clavier */
document.addEventListener("wheel",e=>{
  const sc=e.target.closest&&e.target.closest(".bib-scroll");if(!sc||e.ctrlKey)return;
  if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
  const max=sc.scrollWidth-sc.clientWidth;if(max<=0)return;
  const d=e.deltaMode===1?e.deltaY*32:e.deltaY;
  if((d<0&&sc.scrollLeft<=0)||(d>0&&sc.scrollLeft>=max-1))return;
  e.preventDefault();sc.scrollLeft+=d;
},{passive:false});
let BIB_DRAG=null;
document.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0)return;const sc=e.target.closest&&e.target.closest(".bib-scroll");if(sc)BIB_DRAG={sc:sc,x:e.clientX,l:sc.scrollLeft,m:false};});
document.addEventListener("pointermove",e=>{
  if(!BIB_DRAG)return;const dx=e.clientX-BIB_DRAG.x;
  if(!BIB_DRAG.m&&Math.abs(dx)>6){BIB_DRAG.m=true;BIB_DRAG.sc.classList.add("drag");}
  if(BIB_DRAG.m)BIB_DRAG.sc.scrollLeft=BIB_DRAG.l-dx;
});
document.addEventListener("pointerup",()=>{if(BIB_DRAG&&BIB_DRAG.m){BIBST.noClick=Date.now();BIB_DRAG.sc.classList.remove("drag");}BIB_DRAG=null;});
document.addEventListener("click",e=>{if(BIBST.noClick&&Date.now()-BIBST.noClick<250){e.stopPropagation();e.preventDefault();BIBST.noClick=0;}},true);
document.addEventListener("scroll",e=>{const sc=e.target;if(!sc||!sc.classList||!sc.classList.contains("bib-scroll"))return;cancelAnimationFrame(sc._r);sc._r=requestAnimationFrame(()=>bibDecSync(sc));},true);
KEYS.push(e=>{
  const t=e.target;
  if(t&&t.closest&&t.closest("input,textarea,select"))return false;
  if(e.key==="Escape"){const r=document.querySelector(".bib-shelf[data-sel]");if(r){bibClose(r,true);return true;}return false;}
  if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"&&e.key!=="Home"&&e.key!=="End")return false;
  const sp=t&&t.closest&&t.closest(".bib-sp");
  if(sp){
    /* v113 : étagère par paquets : à la fin du paquet (ou touche Fin) on affiche la suite avant de déplacer le focus */
    const lt=sp.parentNode._lots;
    if(lt&&!lt.done()){const nx=sp.nextElementSibling;if(e.key==="End")lt.all();else if(e.key==="ArrowRight"&&nx&&!nx.classList.contains("bib-sp"))lt.more();}
    const k=e.key==="ArrowLeft"?sp.previousElementSibling:e.key==="ArrowRight"?sp.nextElementSibling:e.key==="Home"?sp.parentNode.firstElementChild:sp.parentNode.lastElementChild;
    if(k&&k.classList&&k.classList.contains("bib-sp")){sp.tabIndex=-1;k.tabIndex=0;k.focus();}
    e.preventDefault();return true;
  }
  if(t===document.body){const sc=document.querySelector(".bib-scroll");if(sc&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){sc.scrollBy({left:e.key==="ArrowLeft"?-320:320,behavior:bibReduced()?"auto":"smooth"});e.preventDefault();return true;}}
  return false;
});

/* ---------- coups de cœur en étagère (appelé par film.js) ---------- */
function bibCoeursView(){return bibLS(BIB_CVIEW_KEY)==="etagere"?"etagere":"liste";}
function bibToggleHTML(cur,act,opts,label){
  return '<div class="filters jview bib-toggle" role="group" aria-label="'+label+'">'+opts.map(o=>'<button type="button" data-act="'+act+'" data-v="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>').join("")+'</div>';
}
function bibCoeursToggle(){return bibToggleHTML(bibCoeursView(),"bib-cv",[["liste","Liste"],["etagere","Étagère"]],"Affichage des coups de cœur");}
ACTS["bib-cv"]=el=>{bibLSset(BIB_CVIEW_KEY,el.dataset.v);if(typeof viewFilms==="function")viewFilms();};
function bibCoeursHTML(list){
  const items=list.map((i,k)=>({id:"c"+k,fid:i.fid||"",t:i.t,a:i.a||null,r:i.real||"",fmt:"affiche",ed:"standard",note:i.r||0,cv:{k:"p"}}));
  return bibShelfHTML(items,{id:"coeurs",mode:"coeur",chunk:false});
}

/* ---------- page Bibliothèque ---------- */
function bibView(){return bibLS(BIB_VIEW_KEY)==="grille"?"grille":"etagere";}
ACTS["bib-v"]=el=>{bibLSset(BIB_VIEW_KEY,el.dataset.v);viewBiblio();};
ACTS["bib-new"]=()=>{BIBST.form=null;location.hash="bibliotheque-ajout";};
ACTS["bib-edit"]=el=>{BIBST.form=null;location.hash="bibliotheque-modif-"+el.dataset.id;};
function bibEmptyHTML(){
  return '<section class="card bib-empty"><svg class="bib-empty-svg" viewBox="0 0 320 120" role="img" aria-label="Une étagère vide"><g fill="none" stroke="currentColor" stroke-width="2" opacity=".55"><rect x="14" y="94" width="292" height="10" rx="2"/><path d="M40 94V40h22v54M70 94V52h18v54M96 94V30h24v64" stroke-dasharray="5 4"/><path d="M230 94l30-52 16 6-26 46" stroke-dasharray="5 4"/></g></svg>'+
    '<p class="lede">Ta collection de DVD et de Blu-ray vivra ici, rangée sur une étagère. Ajoute le premier disque : choisis le film, son édition, et il prend sa place.</p>'+
    '<div class="row"><button type="button" class="btn primary" data-act="bib-new">Ajouter mon premier disque</button></div></section>';
}
function bibFiltered(all){
  const F=BIBST.f,q=norm(F.q);
  const l=all.filter(x=>{
    if(q&&!fuzzy((x.t||"")+" "+(x.r||""),q)&&!(x.ean&&/^\d{4,}$/.test(q)&&x.ean.includes(q)))return false;
    if(F.fmt&&!(x.fmt===F.fmt||(x.fmt==="4k+bd"&&(F.fmt==="4k"||F.fmt==="bd"))))return false;
    if(F.sp==="limitee"&&!(x.ed==="limitee"||x.ed==="collector"))return false;
    if(F.sp==="steelbook"&&x.ed!=="steelbook")return false;
    if(F.sp==="coffret"&&x.ed!=="coffret")return false;
    if(F.real&&x.r!==F.real)return false;
    if(F.dec&&String(bibDec(x))!==F.dec)return false;
    return true;
  });
  const T=(a,b)=>norm(a.t).localeCompare(norm(b.t),"fr");
  const by={titre:T,ajout:(a,b)=>(b.add||0)-(a.add||0)||T(a,b),real:(a,b)=>(a.r||"￿").localeCompare(b.r||"￿","fr")||T(a,b),annee:(a,b)=>(a.a||9999)-(b.a||9999)||T(a,b)};
  return l.sort(by[BIBST.sort]||T);
}
function bibDrawRes(){
  const box=document.getElementById("bib-res");if(!box)return;
  const all=bibAll(),l=bibFiltered(all);
  box.innerHTML='<p class="mono muted bib-count" aria-live="polite">'+l.length+' disque'+(l.length>1?'s':'')+'</p>'+
    (l.length?bibShelfHTML(l,{id:"main",mode:"bib",view:bibView()}):'<div class="card"><p>Aucun disque ne correspond à ces filtres.</p></div>');
  bibLotsInit(box);
  box.querySelectorAll(".bib-scroll").forEach(bibDecSync);
}
function viewBiblio(){
  setTab("journal");
  const all=bibAll(),n=all.length;
  /* affiches des films hors base : le catalogue se charge, puis on redessine si aucune pochette n'est ouverte */
  if(typeof catLoad==="function"&&!CAT.l&&all.some(x=>!x.fid&&x.tm))catLoad(()=>{if(/^#bibliotheque$/.test(location.hash)&&!document.querySelector(".bib-shelf[data-sel]"))viewBiblio();});
  const head=pageHead("Collection","Ma bibliothèque",n?n+" disque"+(n>1?"s":"")+" rangé"+(n>1?"s":"")+" sur l’étagère.":"DVD, Blu-ray, 4K et VHS.");
  if(!n){app().innerHTML=head+bibEmptyHTML();return;}
  const F=BIBST.f,opt=(v,l,c)=>'<option value="'+esc(String(v))+'"'+(String(c)===String(v)?" selected":"")+'>'+esc(l)+'</option>';
  const reals=Array.from(new Set(all.map(x=>x.r).filter(Boolean))).sort((a,b)=>a.localeCompare(b,"fr"));
  const decs=Array.from(new Set(all.map(bibDec).filter(Boolean))).sort((a,b)=>a-b);
  const chip=(k,v,l)=>'<button type="button" data-act="bib-chip" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+(F[k]===v)+'">'+l+'</button>';
  app().innerHTML=head+
    '<div class="bib-bar"><button type="button" class="btn primary" data-act="bib-new">Ajouter un disque</button><label class="sr" for="bib-q">Chercher</label><input id="bib-q" class="bib-q" type="search" value="'+esc(F.q)+'" placeholder="Chercher un titre, un réalisateur…" autocomplete="off">'+bibToggleHTML(bibView(),"bib-v",[["etagere","Étagère"],["grille","Grille"]],"Affichage de la bibliothèque")+'</div>'+
    '<div id="bib-res"></div>'+
    '<details class="bib-tiroir"'+(sessionStorage.getItem("bobine-bib-tiroir")==="1"||F.fmt||F.sp||F.real||F.dec?" open":"")+'><summary>Filtrer et trier</summary>'+
    '<div class="filters bib-chips" role="group" aria-label="Filtrer">'+chip("fmt","dvd","DVD")+chip("fmt","bd","Blu-ray")+chip("fmt","4k","4K")+chip("fmt","vhs","VHS")+chip("sp","limitee","Édition limitée")+chip("sp","steelbook","Steelbook")+chip("sp","coffret","Coffret")+'</div>'+
    '<div class="formgrid bib-f">'+
    '<div class="formrow"><label for="bib-r">Réalisateur</label><select id="bib-r" data-bibsel="real">'+opt("","Tous",F.real)+reals.map(r=>opt(r,r,F.real)).join("")+'</select></div>'+
    '<div class="formrow"><label for="bib-d">Décennie</label><select id="bib-d" data-bibsel="dec">'+opt("","Toutes",F.dec)+decs.map(d=>opt(d,"Années "+d,F.dec)).join("")+'</select></div>'+
    '<div class="formrow"><label for="bib-s">Trier</label><select id="bib-s" data-bibsel="sort">'+opt("titre","Titre",BIBST.sort)+opt("ajout","Date d’ajout",BIBST.sort)+opt("real","Réalisateur",BIBST.sort)+opt("annee","Année",BIBST.sort)+'</select></div></div>'+
    '</details>'+bibStatsHTML(all);
  bibDrawRes();
}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.classList&&d.classList.contains("bib-tiroir"))sessionStorage.setItem("bobine-bib-tiroir",d.open?"1":"0");},true);
ACTS["bib-chip"]=el=>{const F=BIBST.f,k=el.dataset.k;F[k]=F[k]===el.dataset.v?"":el.dataset.v;viewBiblio();};
CHANGES.push(e=>{
  const s=e.target.closest&&e.target.closest("[data-bibsel]");if(!s)return;
  if(s.dataset.bibsel==="sort")BIBST.sort=s.value;else BIBST.f[s.dataset.bibsel]=s.value;
  bibDrawRes();
});
document.addEventListener("input",e=>{
  const t=e.target;if(!t||!t.id)return;
  if(t.id==="bib-q"){BIBST.f.q=t.value;clearTimeout(BIBST.qT);BIBST.qT=setTimeout(bibDrawRes,200);}
  else if(t.id==="bibf-q"){const f=BIBST.form;if(!f)return;f.q=t.value;clearTimeout(BIBST.sT);BIBST.sT=setTimeout(()=>{f.res=bibSearch(f.q);bibDrawSearch();},220);}
  else if(t.dataset&&t.dataset.bibf&&BIBST.form)BIBST.form[t.dataset.bibf]=t.value;
});

/* ---------- formulaire : ajouter / modifier ---------- */
function bibSearch(q){
  q=String(q||"").trim();if(norm(q).length<2)return [];
  const out=[],seen=new Set();
  const add=o=>{const k=(o.fid||"")+"|"+norm(o.t)+"|"+(o.a||"");if(seen.has(k))return;seen.add(k);out.push(o);};
  const ym=q.match(/(?:^|\s)\(?((?:18|19|20)\d\d)\)?$/),qn=norm(ym?q.slice(0,ym.index):q);
  const site=FILMS.filter(f=>fuzzy(f.t+" "+(f.vo||"")+" "+((f.al||[]).join(" ")),qn)&&(!ym||Math.abs(f.a-ym[1])<=1));
  site.sort((a,b)=>(norm(b.t).startsWith(qn)?1:0)-(norm(a.t).startsWith(qn)?1:0));
  site.slice(0,8).forEach(f=>add({fid:f.id,t:f.t,a:f.a,r:f.r||"",tm:(TMDB[f.id]&&TMDB[f.id].id)||0}));
  if(typeof rkSearch==="function"){try{rkSearch(q).forEach(o=>add({fid:o.fid||"",t:o.t,a:o.a||null,r:o.r||"",tm:o.tm||0}));}catch(e){}}
  return out.slice(0,14);
}
function bibMini(o){const im=bibPoster(o,185);return '<span class="bib-mini">'+(im?'<img loading="lazy" decoding="async" src="'+esc(im)+'" alt="" loading="lazy" draggable="false">':'<span>'+esc(o.t)+'</span>')+'</span>';}
function bibDrawSearch(){
  const box=document.getElementById("bibf-res"),f=BIBST.form;if(!box||!f)return;
  const q=String(f.q||"").trim();
  if(norm(q).length<2){box.innerHTML='';return;}
  box.innerHTML=(f.res&&f.res.length?'<div class="bib-res-g">'+f.res.map((o,i)=>'<button type="button" class="bib-res" data-act="bib-pick" data-i="'+i+'">'+bibMini(o)+'<span class="bib-res-t">'+esc(o.t)+'</span><span class="bib-res-y">'+(o.a||"")+(o.r?" · "+esc(o.r):"")+'</span></button>').join("")+'</div>':'<p class="note">Aucun film trouvé dans le catalogue.</p>')+
    '<p class="row"><button type="button" class="mini" data-act="bib-pick-manual">Ajouter « '+esc(q.slice(0,60))+' » sans fiche</button></p>';
}
ACTS["bib-pick"]=el=>{const f=BIBST.form;if(!f||!f.res)return;const o=f.res[+el.dataset.i];if(!o)return;f.pick={fid:o.fid||"",t:o.t,a:o.a||null,r:o.r||"",tm:o.tm||0};bibFormRefresh();};
ACTS["bib-pick-manual"]=()=>{
  const f=BIBST.form;if(!f)return;let q=String(f.q||"").trim(),a=null;
  const ym=q.match(/(?:^|\s)\(?((?:18|19|20)\d\d)\)?$/);if(ym){a=+ym[1];q=q.slice(0,ym.index).trim();}
  if(!q)return;f.pick={fid:"",t:q.slice(0,120),a:a,r:"",tm:0};bibFormRefresh();
};
ACTS["bib-unpick"]=()=>{const f=BIBST.form;if(!f)return;f.pick=null;f.res=null;bibFormRefresh();};
ACTS["bib-ed"]=el=>{const f=BIBST.form;if(!f)return;f.fmt=el.dataset.fmt;f.ed=el.dataset.ed;bibFormRefresh();};
ACTS["bib-cv-set"]=el=>{
  const f=BIBST.form;if(!f)return;const k=el.dataset.k;
  if(k==="tm")return;
  if(k==="photo"&&!f.pend&&!(f.id&&bibPhotoOk(bibPhotos()[f.id]))){const i=document.getElementById("bibf-file");if(i)i.click();return;}
  f.cv={k:k};bibFormRefresh();
};
ACTS["bib-photo"]=()=>{const i=document.getElementById("bibf-file");if(i)i.click();};
CHANGES.push(e=>{
  const inp=e.target.closest&&e.target.closest("#bibf-file");if(inp&&inp.files&&inp.files[0]){const fl=inp.files[0];inp.value="";bibPickPhoto(fl);return;}
  const s=e.target.closest&&e.target.closest("[data-bibfr]");if(s&&BIBST.form){BIBST.form[s.dataset.bibfr]=s.value;bibFormRefresh();}
});
function bibLoadImg(blob){return new Promise((ok,ko)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im);};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error("lecture"));};im.src=u;});}
async function bibCompress(blob,crop){
  const im=await bibLoadImg(blob);
  let sx=0,sy=0,sw=im.naturalWidth,sh=im.naturalHeight;
  if(crop){const r=2/3;if(sw/sh>r){const w=sh*r;sx=(sw-w)/2;sw=w;}else{const h=sw/r;sy=(sh-h)/2;sh=h;}}
  for(const s of [1,0.85,0.7,0.55,0.4]){
    const oh=Math.max(1,Math.round(Math.min(600,sh)*s)),ow=Math.max(1,Math.round(sw*oh/sh));
    const cv=document.createElement("canvas");cv.width=ow;cv.height=oh;
    const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,ow,oh);ctx.drawImage(im,sx,sy,sw,sh,0,0,ow,oh);
    for(let q=0.85;q>=0.4;q-=0.1){
      const out=await new Promise(ok=>cv.toBlob(ok,"image/jpeg",q));
      if(!out)throw new Error("encodage");
      if(out.size<60000){
        const d=typeof BACKEND!=="undefined"&&BACKEND.blobToDataUrl?await BACKEND.blobToDataUrl(out):await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(new Error("lecture"));r.readAsDataURL(out);});
        if(bibPhotoOk(d))return d;
      }
    }
  }
  throw new Error("trop lourd");
}
async function bibPickPhoto(file){
  const f=BIBST.form;if(!f)return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){f.msg="Choisis une image JPEG, PNG ou WebP.";bibFormRefresh();return;}
  try{
    let blob=file,crop=true;
    if(typeof cropImage==="function"){const r=await cropImage(file,{title:"Recadrer la pochette",ratios:[{l:"2:3",r:2/3}],max:600});if(!r)return;blob=r.blob;crop=false;}
    f.pend=await bibCompress(blob,crop);f.cv={k:"photo"};f.msg="";
  }catch(e){console.warn(e);f.msg="Impossible de lire ou d’enregistrer cette image. Essaie une autre photo.";}
  bibFormRefresh();
}
function bibFx(f){return {id:f.id||"",fid:f.pick.fid,t:f.pick.t,a:f.pick.a,r:f.pick.r,tm:f.pick.tm,fmt:f.fmt,ed:f.ed,cv:f.cv,pend:f.pend};}
function bibFormInit(id){
  const key=location.hash;
  if(BIBST.form&&BIBST.form.key===key)return BIBST.form;
  const f={key:key,id:id||null,pick:null,q:"",res:null,fmt:"bd",ed:"standard",reg:"",ean:"",lang:"",bonus:"",achat:"",note:"",cv:{k:"p"},pend:null,confirm:false,msg:""};
  if(id){
    const x=bibEnsure().d[id];
    if(!x||x.del){location.hash="bibliotheque";return null;}
    f.pick={fid:x.fid||"",t:x.t,a:x.a||null,r:x.r||"",tm:x.tm||0};
    ["fmt","ed","reg","ean","lang","bonus","achat","note"].forEach(k=>{f[k]=x[k]||f[k];});f.cv=x.cv&&x.cv.k?{k:x.cv.k,p:x.cv.p}:{k:"p"};f.q=x.t;
  }
  BIBST.form=f;return f;
}
function bibFormRefresh(){const y=window.scrollY,a=document.activeElement,k=a&&a.dataset&&(a.dataset.bibf||a.dataset.bibfr);viewBibForm(BIBST.form&&BIBST.form.id);window.scrollTo(0,y);if(k){const n=document.querySelector('[data-bibf="'+k+'"],[data-bibfr="'+k+'"]');if(n)n.focus({preventScroll:true});}}
function viewBibForm(id){
  setTab("journal");
  const f=bibFormInit(id);if(!f)return;
  if(typeof rkLoadPlus==="function"){try{rkLoadPlus();}catch(e){}}
  const edit=!!f.id,opt=(v,l,c)=>'<option value="'+esc(v)+'"'+(c===v?" selected":"")+'>'+esc(l)+'</option>';
  let h=pageHead("Collection",edit?"Modifier le disque":"Ajouter un disque","Choisis le film, son édition, puis complète la fiche.")+'<div class="bib-form">';
  h+='<section class="card"><p class="eyebrow">1 · Le film</p>';
  if(f.pick){
    h+='<div class="bib-picked">'+bibMini(f.pick)+'<span><b>'+esc(f.pick.t)+'</b><br><span class="muted">'+(f.pick.a||"")+(f.pick.r?" · "+esc(f.pick.r):"")+'</span></span><button type="button" class="mini" data-act="bib-unpick">Changer</button></div>';
  }else{
    h+='<div class="formrow"><label for="bibf-q">Chercher un film</label><input id="bibf-q" type="search" value="'+esc(f.q)+'" placeholder="Titre, titre original ou année…" autocomplete="off"></div><div id="bibf-res" aria-live="polite"></div>';
  }
  h+='</section>';
  if(f.pick){
    h+='<section class="card"><p class="eyebrow">2 · L’édition</p><div class="bib-eds" role="group" aria-label="Éditions connues">'+
      BIB_EDS.map(c=>'<button type="button" class="bib-ed" data-act="bib-ed" data-fmt="'+c[1]+'" data-ed="'+c[2]+'" aria-pressed="'+(f.fmt===c[1]&&f.ed===c[2])+'"><span class="bib-cell">'+bibCover(Object.assign(bibFx(f),{fmt:c[1],ed:c[2],cv:{k:"p"},pend:null}),{small:true})+'</span><span class="bib-ed-l">'+esc(c[0])+'</span></button>').join("")+'</div>'+
      '<div class="formgrid"><div class="formrow"><label for="bibf-fmt">Format</label><select id="bibf-fmt" data-bibfr="fmt">'+["dvd","bd","4k","4k+bd","vhs"].map(k=>opt(k,BIB_FMT[k],f.fmt)).join("")+'</select></div>'+
      '<div class="formrow"><label for="bibf-ed">Édition</label><select id="bibf-ed" data-bibfr="ed">'+Object.keys(BIB_ED).map(k=>opt(k,BIB_ED[k],f.ed)).join("")+'</select></div></div>'+
      '<p class="note">Visuels recréés à partir de l’affiche (TMDB) : les jaquettes réelles ne sont pas diffusables. Tu peux photographier la tienne.</p></section>';
    const hasPh=!!f.pend||(edit&&bibPhotoOk(bibPhotos()[f.id]));
    const cvs=[["p","Affiche"],["b","Image large"],["photo",hasPh?"Ma photo":"Ma photo (à ajouter)"]];
    const tmId=bibTm(f.pick);
    h+='<section class="card"><p class="eyebrow">3 · La pochette</p><div class="bib-eds" role="group" aria-label="Choix de la pochette">'+
      (f.cv.k==="tm"?'<button type="button" class="bib-ed" data-act="bib-cv-set" data-k="tm" aria-pressed="true"><span class="bib-cell">'+bibCover(Object.assign(bibFx(f),{cv:f.cv}),{small:true})+'</span><span class="bib-ed-l">Affiche choisie</span></button>':'')+
      cvs.map(c=>{const ph=c[0]==="photo"&&!hasPh;return '<button type="button" class="bib-ed" data-act="bib-cv-set" data-k="'+c[0]+'" aria-pressed="'+(f.cv.k===c[0])+'"><span class="bib-cell">'+(ph?'<span class="bib-ph-add">＋<br>Photo</span>':bibCover(Object.assign(bibFx(f),{cv:{k:c[0]}}),{small:true}))+'</span><span class="bib-ed-l">'+esc(c[1])+'</span></button>';}).join("")+'</div>'+
      '<div class="row"><button type="button" class="mini" data-act="bib-photo">'+(hasPh?"Changer la photo":"Photographier ou importer ma jaquette")+'</button>'+
      '<a class="mini" href="https://www.blu-ray.com/search/?quicksearch=1&quicksearch_country=FR&quicksearch_keyword='+encodeURIComponent(f.pick.t)+'&section=bluraymovies" target="_blank" rel="noopener">Voir les éditions sur Blu-ray.com ↗</a></div>'+
      '<div id="bibf-gal" class="bib-gal" data-tm="'+tmId+'" hidden></div>'+
      '<input type="file" id="bibf-file" accept="image/*" hidden><p class="note">La photo reste sur cet appareil.</p>'+(f.msg?'<p class="note" role="alert">'+esc(f.msg)+'</p>':'')+'</section>';
    h+='<section class="card"><p class="eyebrow">4 · La fiche</p><div class="formgrid bib-fiche">'+
      '<div class="formrow"><label for="bibf-reg">Région</label><input id="bibf-reg" data-bibf="reg" maxlength="40" value="'+esc(f.reg)+'" placeholder="B, 2, zone libre…"></div>'+
      '<div class="formrow"><label for="bibf-ean">Code-barres</label><div class="bib-ean"><input id="bibf-ean" data-bibf="ean" inputmode="numeric" maxlength="14" value="'+esc(f.ean||"")+'" placeholder="EAN, 13 chiffres">'+("BarcodeDetector" in window&&navigator.mediaDevices?'<button type="button" class="btn ghost" data-act="bib-scan">Scanner</button>':'')+'</div></div>'+
      '<div class="formrow wide"><label for="bibf-lang">Langues et sous-titres</label><input id="bibf-lang" data-bibf="lang" maxlength="200" value="'+esc(f.lang)+'" placeholder="VF, VO, sous-titres français…"></div>'+
      '<div class="formrow wide"><label for="bibf-bonus">Bonus</label><input id="bibf-bonus" data-bibf="bonus" maxlength="600" value="'+esc(f.bonus)+'" placeholder="Commentaire audio, making of…"></div>'+
      '<div class="formrow"><label for="bibf-achat">Date d’achat</label><input id="bibf-achat" type="date" data-bibf="achat" value="'+esc(f.achat)+'"></div>'+
      '<div class="formrow wide"><label for="bibf-note">Note perso</label><input id="bibf-note" data-bibf="note" maxlength="300" value="'+esc(f.note)+'" placeholder="Une phrase pour toi"></div></div></section>';
    h+='<div class="row bib-save"><button type="button" class="btn primary" data-act="bib-save">Enregistrer</button><button type="button" class="btn ghost" data-act="bib-cancel">Annuler</button>'+
      (edit?(f.confirm?'<span class="confirm"><span>Supprimer ce disque ? C’est définitif.</span> <button type="button" class="btn danger" data-act="bib-del-yes">Oui, supprimer</button> <button type="button" class="btn ghost" data-act="bib-del-no">Non</button></span>':'<button type="button" class="btn danger" data-act="bib-del-ask">Supprimer</button>'):'')+'</div>';
  }
  app().innerHTML=h+'</div>';
  if(!f.pick)bibDrawSearch();
  else{
    bibGalDraw(f);
    if(typeof catLoad==="function"&&!CAT.l&&!f.pick.fid&&f.pick.tm)catLoad(()=>{const a=document.activeElement;if(/^#bibliotheque-(ajout|modif)/.test(location.hash)&&BIBST.form===f&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))bibFormRefresh();});
  }
}
/* galerie des affiches TMDB du film (relais) : françaises d'abord, puis internationales ; cachée si le relais ne répond pas */
function bibGalDraw(f){
  const box=document.getElementById("bibf-gal"),tm=box&&+box.dataset.tm;if(!tm)return;
  bibGal(tm,g=>{
    const b=document.getElementById("bibf-gal");if(!b||+b.dataset.tm!==tm||!g||!g.p.length)return;
    b.hidden=false;
    b.innerHTML='<p class="note">'+g.p.length+' affiche'+(g.p.length>1?'s':'')+' TMDB pour ce film (françaises d’abord) :</p><div class="bib-gal-g" role="group" aria-label="Toutes les affiches du film">'+
      g.p.map((p,i)=>'<button type="button" class="bib-gal-i" data-act="bib-cv-tm" data-p="'+esc(p)+'" aria-pressed="'+(f.cv.k==="tm"&&f.cv.p===p)+'" aria-label="Affiche '+(i+1)+'"><img loading="lazy" decoding="async" src="https://image.tmdb.org/t/p/w185'+esc(p)+'" alt="" loading="lazy" onerror="this.parentNode.remove()"></button>').join("")+'</div>';
  });
}
ACTS["bib-cv-tm"]=el=>{const f=BIBST.form;if(!f)return;const p=el.dataset.p;if(typeof catPhotoOk!=="function"||!catPhotoOk(p))return;f.cv={k:"tm",p:p};bibFormRefresh();};
/* depuis une fiche #tm-<id> : ouvre l'ajout avec le film présélectionné */
function bibPreselect(o){
  BIBST.form=null;
  const key="#bibliotheque-ajout";
  BIBST.form={key:key,id:null,pick:{fid:o.fid||"",t:o.t,a:o.a||null,r:o.r||"",tm:o.tm||0},q:o.t,res:null,fmt:"bd",ed:"standard",reg:"",ean:"",lang:"",bonus:"",achat:"",note:"",cv:{k:"p"},pend:null,confirm:false,msg:""};
  if(location.hash===key)viewBibForm(null);else location.hash="bibliotheque-ajout";
}
ACTS["bib-cancel"]=()=>{BIBST.form=null;location.hash="bibliotheque";};
ACTS["bib-del-ask"]=()=>{if(BIBST.form){BIBST.form.confirm=true;bibFormRefresh();}};
ACTS["bib-del-no"]=()=>{if(BIBST.form){BIBST.form.confirm=false;bibFormRefresh();}};
ACTS["bib-del-yes"]=()=>{
  const f=BIBST.form;if(!f||!f.id)return;const b=bibEnsure(),old=b.d[f.id]||{};
  b.d[f.id]={id:f.id,del:true,add:old.add||0,u:Date.now()};bibPhotoSave(f.id,null);save();toast("Disque supprimé");BIBST.form=null;location.hash="bibliotheque";
};
ACTS["bib-save"]=()=>{
  const f=BIBST.form;if(!f||!f.pick)return;
  const b=bibEnsure(),now=Date.now(),old=f.id&&b.d[f.id],id=f.id||("b"+now.toString(36)+Math.random().toString(36).slice(2,6));
  let cv={k:f.cv.k==="b"?"b":f.cv.k==="photo"?"photo":"p"};
  if(f.cv.k==="tm"&&typeof catPhotoOk==="function"&&catPhotoOk(f.cv.p))cv={k:"tm",p:f.cv.p};
  if(cv.k==="photo"){
    if(f.pend){if(!bibPhotoSave(id,f.pend)){toast("Photo non enregistrée : espace de stockage plein");cv={k:"p"};}}
    else if(!bibPhotoOk(bibPhotos()[id]))cv={k:"p"};
  }
  const e={id:id,t:String(f.pick.t).slice(0,120),a:f.pick.a||null,r:String(f.pick.r||"").slice(0,120),fmt:BIB_FMT[f.fmt]&&f.fmt!=="affiche"?f.fmt:"dvd",ed:BIB_ED[f.ed]?f.ed:"standard",
    reg:String(f.reg||"").slice(0,40),lang:String(f.lang||"").slice(0,200),bonus:String(f.bonus||"").slice(0,600),achat:/^\d{4}-\d{2}-\d{2}$/.test(f.achat||"")?f.achat:"",note:String(f.note||"").slice(0,300),cv:cv,add:(old&&old.add)||now,u:now};
  if(f.pick.fid)e.fid=f.pick.fid;if(f.pick.tm)e.tm=+f.pick.tm;{const ean=String(f.ean||"").replace(/\D/g,"");if(/^\d{8,14}$/.test(ean))e.ean=ean;}
  b.d[id]=e;save();toast(f.id?"Disque modifié":"Disque ajouté");BIBST.form=null;location.hash="bibliotheque";
};

ROUTES.bibliotheque=viewBiblio;
ROUTES["bibliotheque-ajout"]=()=>viewBibForm(null);
PATTERNS.push({re:/^bibliotheque-modif-([\w-]+)$/,fn:m=>viewBibForm(m[1])});

/* ---------- v112 (S32) : statistiques de la bibliothèque ---------- */
function bibStatsHTML(all){
  if(all.length<2)return "";
  const cnt=(arr)=>{const m={};arr.forEach(k=>{if(k)m[k]=(m[k]||0)+1;});return Object.entries(m).sort((a,b)=>b[1]-a[1]);};
  const bars=(rows,lab)=>{const mx=rows.length?rows[0][1]:1;return '<ul class="bib-st-l">'+rows.map(([k,n])=>'<li><span>'+esc(lab(k))+'</span><i style="--p:'+Math.round(n/mx*100)+'%"></i><b>'+n+'</b></li>').join("")+'</ul>';};
  const fmts=cnt(all.map(x=>x.fmt)),decs=cnt(all.map(bibDec)).sort((a,b)=>a[0]-b[0]),reals=cnt(all.map(x=>x.r)).slice(0,5),eds=cnt(all.map(x=>x.ed).filter(e=>e&&e!=="standard"));
  const vus=all.filter(x=>x.fid&&typeof S!=="undefined"&&S.seen&&S.seen[x.fid]).length;
  const open=sessionStorage.getItem("bobine-bib-stats")==="1";
  return '<details class="bib-stats"'+(open?" open":"")+'><summary>Statistiques</summary><div class="bib-st">'+
    '<div><p class="eyebrow">Formats</p>'+bars(fmts,k=>BIB_FMT[k]||k)+'</div>'+
    '<div><p class="eyebrow">Décennies</p>'+bars(decs,k=>"Années "+k)+'</div>'+
    (reals.length?'<div><p class="eyebrow">Réalisateurs les plus présents</p>'+bars(reals,k=>k)+'</div>':'')+
    '<div><p class="eyebrow">En bref</p><ul class="clean"><li>'+all.length+' disques</li>'+(eds.length?'<li>'+eds.reduce((s,e)=>s+e[1],0)+' éditions spéciales ('+eds.map(([k,n])=>esc(BIB_ED[k]||k)+" "+n).join(", ")+')</li>':'')+(vus?'<li>'+vus+' déjà vus dans le programme</li>':'')+'</ul></div>'+
    '</div></details>';
}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.classList&&d.classList.contains("bib-stats"))sessionStorage.setItem("bobine-bib-stats",d.open?"1":"0");},true);

/* ---------- v112 (S31) : scanner le code-barres avec la caméra (navigateurs qui ont BarcodeDetector) ---------- */
let BIB_SCAN=null;
function bibScanStop(){if(!BIB_SCAN)return;try{BIB_SCAN.s.getTracks().forEach(k=>k.stop());}catch(e){}clearInterval(BIB_SCAN.i);if(BIB_SCAN.box)BIB_SCAN.box.remove();BIB_SCAN=null;}
ACTS["bib-scan"]=async()=>{
  if(!("BarcodeDetector" in window)||!navigator.mediaDevices){toast("Ce navigateur ne sait pas lire les codes-barres : tape les chiffres.");return;}
  bibScanStop();STOPPERS.push(bibScanStop);
  let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});}catch(e){toast("Caméra refusée ou absente : tape les chiffres.");return;}
  const box=document.createElement("div");box.className="crop-box bib-scan-box";box.setAttribute("role","dialog");box.setAttribute("aria-label","Scanner un code-barres");
  box.innerHTML='<p class="eyebrow">Code-barres</p><video class="bib-scan-v" playsinline muted></video><p class="note">Vise le code-barres au dos du boîtier. L’image reste sur ton appareil.</p><div class="row"><button type="button" class="btn ghost" data-act="bib-scan-x">Annuler</button></div>';
  document.body.appendChild(box);const v=box.querySelector("video");v.srcObject=s;try{await v.play();}catch(e){}
  const det=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]});
  BIB_SCAN={s,box,i:setInterval(async()=>{try{const r=await det.detect(v);const c=r&&r[0]&&String(r[0].rawValue||"").replace(/\D/g,"");
    if(c&&c.length>=8){bibScanStop();if(BIBST.form){BIBST.form.ean=c;bibFormRefresh();}toast("Code-barres lu : "+c);}}catch(e){}},350)};
};
ACTS["bib-scan-x"]=()=>bibScanStop();
