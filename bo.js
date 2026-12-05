/* ===== v112 : Bandes originales (vinyles) =====
   Données : bo.json (outils-bo.js, API publique Deezer) chargé à la demande.
   Écoute : extraits de 30 s via le relais Cloudflare (GET /bo/{idAlbum}) ; repli = lecteur Deezer en iframe chargé au clic.
   Réutilise des classes de biblio.js / biblio.css (tranches .bib-sp, défilement .bib-scroll, flèches, frise des décennies) :
   charger bo.js APRÈS biblio.js. Routes : #bo, #bo-<clé> (clé = id du film ou « tm123 »).
   API pour les autres écrans : boCardHTML(cle) (fiche film), boSearch(n) (loupe). */
const BOS={d:null,l:null,m:null,p:null,err:false,f:{q:"",dec:"",ar:""},sort:"titre",sel:null,tmi:null,tmn:0};
const BVP={au:null,k:null,i:-1,hash:"",prev:{},tok:0,retry:0};
const BV_VIEW_KEY="bobine-bo-view";

/* ---------- outils ---------- */
function bvHash(s){let h=5381;s=String(s||"");for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h;}
function bvLS(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function bvLSset(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function bvReduced(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function bvRelais(){return (typeof window.BO_RELAIS_URL==="string"&&window.BO_RELAIS_URL)||(typeof RELAIS_URL!=="undefined"&&RELAIS_URL)||null;}
function bvHere(){return /^#bo(-|$)/.test(location.hash);}
function bvTime(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
function bvUrlOk(u){return typeof u==="string"&&!!u&&!/["'()\s\\<>]/.test(u)&&(u.charAt(0)==="/"||/^https?:/.test(u));}
/* tailles Deezer : 56, 250, 500, 1000 */
function bvCv(u,n){return bvUrlOk(u)?String(u).replace(/\/\d+x\d+-/,"/"+n+"x"+n+"-"):"";}
function bvView(){return bvLS(BV_VIEW_KEY)==="grille"?"grille":"etagere";}

/* ---------- données ---------- */
function bvLoad(){
  if(BOS.p)return BOS.p;
  BOS.p=fetch("bo.json").then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{
    if(!j||!j.a||typeof j.a!=="object"){BOS.err=true;BOS.p=null;return null;}
    BOS.err=false;BOS.d=j.a;BOS.maj=j.maj||"";
    BOS.l=Object.keys(j.a).map(k=>Object.assign({k:k},j.a[k])).filter(x=>x.dz&&Array.isArray(x.tr)&&x.tr.length);
    BOS.m={};BOS.l.forEach(x=>{BOS.m[x.k]=x;});
    bvFill();
    return BOS.l;
  });
  return BOS.p;
}
function bvItem(k){return BOS.m&&BOS.m[k]||null;}
/* films du lot « plus » (clé tm123) : titres et affiches via PLUS (classement.js), chargé à la demande */
function bvPlusRow(tm){
  if(typeof PLUS==="undefined"||!PLUS||!PLUS.f)return null;
  if(!BOS.tmi||BOS.tmn!==PLUS.f.length){BOS.tmi=new Map();PLUS.f.forEach(r=>BOS.tmi.set(+r[0],r));BOS.tmn=PLUS.f.length;}
  return BOS.tmi.get(+tm)||null;
}
function bvInfo(x){
  if(x._i)return x._i;
  let i=null;
  if(/^tm\d+$/.test(x.k)){
    const r=bvPlusRow(x.k.slice(2));
    if(r)i={t:r[1]||r[2]||r[3]||"",a:r[4]||0,r:r[5]||"",tm:+r[0]};
    else return {t:"",a:0,r:"",tm:+x.k.slice(2)};
  }else{
    const f=typeof filmById==="function"?filmById(x.k):null;
    i=f?{t:f.t,a:f.a,r:f.r||"",fid:f.id,vo:f.vo||""}:{t:"",a:0,r:""};
  }
  x._i=i;return i;
}
function bvNeedsPlus(){return !!(BOS.l&&BOS.l.some(x=>/^tm\d+$/.test(x.k)));}
let BV_PT=0;
function bvEnsurePlus(){
  if(!bvNeedsPlus()||(typeof PLUS!=="undefined"&&PLUS&&PLUS.f))return;
  if(typeof rkLoadPlus==="function"){try{rkLoadPlus();}catch(e){}}
  clearTimeout(BV_PT);let n=0;
  const tick=()=>{
    if(typeof PLUS!=="undefined"&&PLUS&&PLUS.f){bvFill();if(bvHere()&&document.getElementById("bv-res"))bvDrawRes();return;}
    if(++n<25)BV_PT=setTimeout(tick,500);
  };
  BV_PT=setTimeout(tick,500);
}
function bvClean(t){return String(t||"").replace(/\s*[\(\[][^\)\]]*[\)\]]\s*/g," ").replace(/\s+/g," ").trim()||String(t||"");}
function bvName(x){const i=bvInfo(x);return i.t||bvClean(x.t);}
function bvYear(x){const i=bvInfo(x);return i.a||x.y||0;}
function bvDec(x){const y=bvYear(x);return y?Math.floor(y/10)*10:"";}
function bvPoster(x){
  const i=bvInfo(x);let u=null;
  try{
    if(i.fid&&typeof posterImg==="function")u=posterImg(i.fid);
    if(!u&&i.tm&&typeof rkImg==="function")u=rkImg({t:i.t,a:i.a,tm:i.tm});
  }catch(e){}
  return bvUrlOk(u)?u:"";
}
function bvLink(x){const i=bvInfo(x);return i.fid?"#film-"+i.fid:i.tm?"#tm-"+i.tm:"";}
function bvDur(x){return x.tr.reduce((s,t)=>s+(+t[2]||0),0);}
function bvGrad(x){return (typeof hashKey==="function"&&typeof grad==="function")?grad(hashKey(norm(bvName(x))||"bo")):"";}
function bvImgErr(im){
  if(!im.dataset.fb||im.dataset.fbd){im.remove();return;}
  im.dataset.fbd="1";im.src=im.dataset.fb;
}
window.bvImgErr=bvImgErr;
/* pochette carrée : image Deezer, repli = affiche du film, puis dégradé avec le titre */
function bvCover(x,size,o){
  o=o||{};
  const u=bvCv(x.cv,size),p=bvPoster(x);
  const img=u?'<img src="'+esc(u)+'"'+(p?' data-fb="'+esc(p)+'"':'')+' alt="" draggable="false"'+(o.lazy?' loading="lazy"':'')+' onerror="bvImgErr(this)">':(p?'<img src="'+esc(p)+'" alt="" draggable="false"'+(o.lazy?' loading="lazy"':'')+' onerror="bvImgErr(this)">':'');
  return '<span class="bv-cov'+(o.cls?' '+o.cls:'')+'" style="'+bvGrad(x)+'"><span class="bv-cov-ph"><b>'+esc(bvName(x))+'</b><i>'+esc(x.ar||"")+'</i></span>'+img+'<span class="bv-cov-gloss"></span></span>';
}
function bvBars(h){
  let s=h||1,x=4,r="";
  for(let i=0;i<34&&x<88;i++){s=(Math.imul(s,1103515245)+12345)>>>0;const w=1+((s>>>16)%3);if(i%2===0)r+='<rect x="'+x+'" y="2" width="'+w+'" height="30"/>';x+=w+1;}
  return '<svg class="bib-bars" viewBox="0 0 96 36" aria-hidden="true" focusable="false"><rect width="96" height="36" fill="#fff"/><g fill="#111">'+r+'</g></svg>';
}

/* ---------- étagère / grille ---------- */
function bvSpine(x,i){
  const hs=bvHash(x.k+"|"+x.t),w=26+(hs%9),hh=(1-((hs>>5)%6)*0.02).toFixed(2);
  const hue=hs%360,sat=38+(hs>>9)%22,lum=22+(hs>>13)%10,nm=bvName(x),y=bvYear(x);
  return '<button type="button" class="bib-sp bv-sp f-affiche" data-act="bv-open" data-k="'+esc(x.k)+'" data-dec="'+bvDec(x)+'" aria-label="'+esc("Bande originale : "+nm+(y?", "+y:"")+(x.ar?", "+x.ar:""))+'" aria-expanded="false" tabindex="'+(i===0?0:-1)+'" style="--w:'+w+'px;--hh:'+hh+';--c:hsl('+hue+','+sat+'%,'+lum+'%)">'+
    '<span class="bib-sp-logo" aria-hidden="true">♪</span><span class="bib-sp-t" aria-hidden="true">'+esc(nm)+'</span><span class="bib-sp-y" aria-hidden="true">'+(y?String(y).slice(-2):"")+'</span>'+
    '<span class="bib-sp-tip" aria-hidden="true">'+esc(nm)+(y?" · "+y:"")+(x.ar?" · "+esc(x.ar):"")+'</span></button>';
}
function bvShelfHTML(items,view){
  if(view==="grille"){
    return '<div class="bib-shelf bv-shelf bib-gridv"><div class="bib-grid bv-grid">'+items.map(x=>'<button type="button" class="bv-card" data-act="bv-open" data-k="'+esc(x.k)+'" aria-label="'+esc("Bande originale : "+bvName(x)+(bvYear(x)?", "+bvYear(x):""))+'"><span class="bv-cell">'+bvCover(x,250,{lazy:true})+'</span><span class="bv-card-t">'+esc(bvName(x))+'</span><span class="bv-card-m">'+esc(x.ar||"")+(bvYear(x)?" · "+bvYear(x):"")+'</span></button>').join("")+'</div></div>';
  }
  let h='<div class="bib-shelf bv-shelf"><div class="bib-shelfwrap"><button type="button" class="bib-arr l" data-act="bib-scroll" data-d="-1" aria-label="Défiler vers la gauche">‹</button>'+
    '<div class="bib-scroll" role="group" aria-label="Étagère de '+items.length+' vinyles : flèches gauche et droite pour parcourir"><div class="bib-row">'+items.map((x,i)=>bvSpine(x,i)).join("")+'</div></div>'+
    '<button type="button" class="bib-arr r" data-act="bib-scroll" data-d="1" aria-label="Défiler vers la droite">›</button></div><div class="bib-board" aria-hidden="true"></div>';
  if(BOS.sort==="annee"){
    const decs=Array.from(new Set(items.map(bvDec).filter(Boolean))).sort((a,b)=>a-b);
    if(decs.length>1)h+='<div class="bib-dec" role="group" aria-label="Aller à une décennie">'+decs.map((d,i)=>'<button type="button" data-act="bib-dec" data-d="'+d+'" aria-pressed="'+(i===0)+'">'+d+'</button>').join("")+'</div>';
  }
  return h+'</div>';
}

/* ---------- scène : pochette, vinyle, platine, pistes ---------- */
function bvBackHTML(x){
  const i=bvInfo(x),f=i.fid&&typeof filmById==="function"?filmById(i.fid):null,sum=f&&f.i&&f.i[0]&&typeof plain==="function"?plain(f.i[0]):"";
  const code=String(bvHash(x.k)).padStart(10,"0").slice(0,10)+String(bvHash(x.t)).slice(0,3);
  const row=(k,v)=>v?'<span class="bib-bk-r"><b>'+k+'</b> '+esc(v)+'</span>':'';
  return '<span class="bib-bk bv-bk"><span class="bib-bk-shade"></span><span class="bib-bk-in"><span class="bib-bk-t">'+esc(x.t)+'</span><span class="bib-bk-s">'+esc(x.ar||"")+(x.y?" · "+x.y:"")+'</span>'+
    (sum?'<span class="bib-bk-sum">'+esc(sum)+'</span>':'')+row("Film",i.t+(i.a?" ("+i.a+")":""))+row("Label",x.lb)+row("Pistes",x.tr.length+" · "+Math.round(bvDur(x)/60)+" min")+
    '<span class="bib-bk-code">'+bvBars(bvHash(x.k))+'<span class="bib-bk-n">'+code+'</span></span></span></span>';
}
function bvDiscHTML(x){
  const p=bvPoster(x);
  return '<span class="bv-disc" aria-hidden="true"><span class="bv-disc-in"><span class="bv-grv"></span><span class="bv-lab" style="'+bvGrad(x)+'">'+(p?'<img src="'+esc(p)+'" alt="" draggable="false" onerror="bvImgErr(this)">':'')+'</span><span class="bv-hole"></span></span></span>';
}
function bvSearchLinks(x){
  const q=encodeURIComponent((x.t||"")+" "+(x.ar||""));
  return '<a href="https://www.deezer.com/album/'+(+x.dz)+'" target="_blank" rel="noopener">Écouter sur Deezer ↗</a> · <a href="https://open.spotify.com/search/'+q+'" target="_blank" rel="noopener">Spotify ↗</a> · <a href="https://www.youtube.com/results?search_query='+q+'" target="_blank" rel="noopener">YouTube ↗</a>';
}
function bvSceneHTML(x){
  const i=bvInfo(x),nm=bvName(x),lk=bvLink(x),rel=!!bvRelais();
  const dl=[],row=(k,v)=>{if(v)dl.push('<div><dt>'+k+'</dt><dd>'+v+'</dd></div>');};
  row("Compositeur",esc(x.ar));row("Film",esc(i.t||nm)+(i.a?" ("+i.a+")":"")+(i.r?" · "+esc(i.r):""));row("Album",esc(x.t));row("Sortie",x.y?String(x.y):"");row("Label",esc(x.lb));
  row("Pistes",x.tr.length+" · "+Math.round(bvDur(x)/60)+" min");
  const trs=x.tr.map((t,n)=>'<li><button type="button" class="bv-trk" data-act="bv-play" data-k="'+esc(x.k)+'" data-i="'+n+'" aria-pressed="false" aria-label="Lire : '+esc(t[1])+'"><span class="bv-pi" aria-hidden="true">▶</span><span class="bv-tn" aria-hidden="true">'+(n+1)+'</span><span class="bv-tt">'+esc(t[1])+'</span><span class="bv-td">'+bvTime(t[2])+'</span></button></li>').join("");
  return '<div class="bv-sc" data-bk="'+esc(x.k)+'"><div class="bv-sc-in"><div class="bv-info"><button type="button" class="bib-x" data-act="bv-close" aria-label="Fermer le vinyle">✕</button>'+
    '<p class="eyebrow">Bande originale</p><h2 class="bib-h">'+esc(nm)+'</h2><p class="bib-sub">'+esc(x.t)+'</p>'+
    '<dl class="bib-dl">'+dl.join("")+'</dl>'+
    '<div class="bib-acts"><button type="button" class="btn primary bv-big" data-act="bv-toggle" data-k="'+esc(x.k)+'" aria-label="Écouter la bande originale"><span class="bv-big-i" aria-hidden="true">▶</span> <span class="bv-big-l">Écouter</span></button>'+
    '<button type="button" class="btn ghost" data-act="bv-flip" aria-pressed="false">Retourner</button>'+
    (lk?(lk.charAt(0)==="#"?'<a class="btn ghost" href="'+esc(lk)+'">Fiche du film</a>':''):'')+'</div></div>'+
    '<div class="bv-stage"><span class="bv-plat" aria-hidden="true"></span>'+bvDiscHTML(x)+'<div class="bv-flip"><div class="bib-face bv-face front">'+bvCover(x,500,{})+'</div><div class="bib-face bv-face back">'+bvBackHTML(x)+'</div></div>'+
    '<span class="bv-arm" aria-hidden="true"><i></i></span></div></div>'+
    '<div class="bv-np" data-bk="'+esc(x.k)+'"><button type="button" class="bv-ctl" data-act="bv-prev" data-k="'+esc(x.k)+'" aria-label="Piste précédente">⏮</button>'+
    '<button type="button" class="bv-ctl main bv-npmain" data-act="bv-toggle" data-k="'+esc(x.k)+'" aria-label="Lecture ou pause">▶</button>'+
    '<button type="button" class="bv-ctl" data-act="bv-next" data-k="'+esc(x.k)+'" aria-label="Piste suivante">⏭</button>'+
    '<span class="bv-np-m"><span class="bv-np-t" aria-live="polite">Choisis une piste</span><input type="range" class="bv-seek" min="0" max="30" step="0.1" value="0" disabled aria-label="Position dans l’extrait"><span class="bv-np-time">0:00</span></span></div>'+
    (rel?'':'<p class="note bv-fbnote">Ici l’écoute passe par le lecteur Deezer : appuie sur ▶ pour le charger.</p>')+
    '<ol class="bv-tl">'+trs+'</ol><p class="note bv-credit">Extraits de 30 s et pochettes fournis par Deezer.</p>'+
    '<div class="row bv-links"><button type="button" class="mini" data-act="bv-widget" data-k="'+esc(x.k)+'">Lecteur Deezer (album entier)</button><span class="note">'+bvSearchLinks(x)+'</span></div>'+
    '<div class="bv-wid" data-wk="'+esc(x.k)+'" hidden></div></div>';
}
function bvOpen(k,opener){
  const x=bvItem(k),sc=document.getElementById("bv-scene");if(!x||!sc)return;
  clearTimeout(sc._t);
  document.querySelectorAll(".bv-sp.sel").forEach(b=>{b.classList.remove("sel");b.setAttribute("aria-expanded","false");});
  const sp=opener&&opener.classList.contains("bv-sp")?opener:document.querySelector('.bv-sp[data-k="'+k+'"]');
  if(sp){sp.classList.add("sel");sp.setAttribute("aria-expanded","true");}
  BOS.sel=k;sc._op=opener||sp||null;
  sc.innerHTML=bvSceneHTML(x);sc.hidden=false;sc.classList.remove("in","out","flip","play","load");
  void sc.offsetWidth;
  const red=bvReduced();
  sc.classList.add("in");
  sc._t=setTimeout(()=>{if(sc.isConnected)sc.classList.add("out");},red?0:650);
  try{sc.scrollIntoView({block:"nearest",behavior:red?"auto":"smooth"});}catch(e){}
  bvSync();
}
function bvClose(focus){
  const sc=document.getElementById("bv-scene");if(!sc)return;
  clearTimeout(sc._t);sc.hidden=true;sc.classList.remove("in","out","flip","play","load");sc.innerHTML="";
  document.querySelectorAll(".bv-sp.sel").forEach(b=>{b.classList.remove("sel");b.setAttribute("aria-expanded","false");});
  const op=sc._op;BOS.sel=null;
  if(focus&&op&&op.isConnected)op.focus({preventScroll:true});
}
ACTS["bv-open"]=el=>{if(BOS.sel===el.dataset.k){bvClose(true);return;}bvOpen(el.dataset.k,el);};
ACTS["bv-close"]=()=>bvClose(true);
ACTS["bv-flip"]=el=>{const sc=document.getElementById("bv-scene");if(!sc)return;const on=sc.classList.toggle("flip");el.setAttribute("aria-pressed",String(on));};
ACTS["bv-retry"]=()=>{BOS.err=false;BOS.p=null;viewBO(null);};
ACTS["bv-v"]=el=>{bvLSset(BV_VIEW_KEY,el.dataset.v);bvViewToggleSync();bvDrawRes();};

/* ---------- écoute ---------- */
function bvAudio(){
  if(BVP.au)return BVP.au;
  const a=new Audio();a.preload="none";
  a.addEventListener("ended",()=>bvNext(true));
  a.addEventListener("timeupdate",bvTick);a.addEventListener("loadedmetadata",bvTick);
  a.addEventListener("play",()=>bvSync());a.addEventListener("pause",()=>bvSync());a.addEventListener("playing",()=>bvSync());a.addEventListener("waiting",()=>bvSync());
  a.addEventListener("error",()=>{
    if(!BVP.k||!a.src)return;
    /* adresse périmée ? on redemande une fois */
    if(BVP.retry<1){BVP.retry++;const k=BVP.k,i=BVP.i;const x=bvItem(k);if(x)delete BVP.prev[x.dz];BVP.i=-1;bvPlay(k,i,false,true);}
    else{toast("Cet extrait ne se lit pas : essaie le lecteur Deezer");bvFallback(BVP.k,false);}
  });
  BVP.au=a;return a;
}
async function bvPrevs(dz,force){
  const c=BVP.prev[dz];
  if(!force&&c&&Date.now()-c.t<8*60*1000)return c.m;
  const r=await fetch(bvRelais()+"/bo/"+(+dz),{cache:"no-store"});
  if(!r.ok)throw new Error("HTTP "+r.status);
  const j=await r.json();
  if(!j||!j.ok||!Array.isArray(j.tracks))throw new Error("réponse");
  const m={};j.tracks.forEach(t=>{if(t&&t.id&&bvUrlOk(t.prev))m[t.id]=t.prev;});
  BVP.prev[dz]={t:Date.now(),m:m};return m;
}
/* la lecture survit à un rafraîchissement en arrière-plan de la même page ; elle s'arrête quand on change de page */
function bvGuard(){
  const g=()=>{if(BVP.k&&location.hash!==BVP.hash)bvStop();else if(BVP.k)STOPPERS.push(g);};
  STOPPERS.push(g);
}
function bvStop(){
  BVP.tok++;BVP.k=null;BVP.i=-1;BVP.retry=0;
  if(BVP.au){try{BVP.au.pause();BVP.au.removeAttribute("src");BVP.au.load();}catch(e){}}
  bvSync();
}
function bvRemoveWid(){document.querySelectorAll(".bv-wid").forEach(w=>{if(w.innerHTML){w.innerHTML="";w.hidden=true;}});}
function bvFallback(k,err){
  const x=bvItem(k),box=document.querySelector('.bv-wid[data-wk="'+k+'"]');
  if(!x)return;
  bvStop();
  if(!box){location.hash="#bo-"+k;return;}
  box.hidden=false;
  box.innerHTML='<iframe title="Lecteur Deezer" src="https://widget.deezer.com/widget/dark/album/'+(+x.dz)+'" width="100%" height="352" frameborder="0" allow="encrypted-media; clipboard-write" loading="lazy"></iframe>';
  if(err)toast("Extraits indisponibles pour l’instant : lecteur Deezer ouvert");
  try{box.scrollIntoView({block:"nearest",behavior:bvReduced()?"auto":"smooth"});}catch(e){}
}
async function bvPlay(k,i,auto,retry){
  const x=bvItem(k);if(!x)return;
  const t=x.tr[i];if(!t){if(auto)bvStop();return;}
  const au=bvAudio();
  if(!retry&&BVP.k===k&&BVP.i===i&&au.src){if(au.paused)au.play().catch(()=>{});else au.pause();return;}
  if(!retry)BVP.retry=0;
  const tok=++BVP.tok;
  BVP.k=k;BVP.i=i;BVP.hash=location.hash;bvGuard();bvSync();
  if(!bvRelais()){bvFallback(k,false);return;}
  let m;
  try{m=await bvPrevs(x.dz,!!retry);}catch(e){if(tok===BVP.tok)bvFallback(k,true);return;}
  if(tok!==BVP.tok)return;
  const url=m[t[0]];
  if(!url){
    /* pas d'extrait pour cette piste : suivante en lecture automatique, sinon message */
    if(auto&&i+1<x.tr.length){bvPlay(k,i+1,true);return;}
    if(!auto)toast("Pas d’extrait pour cette piste");
    bvStop();return;
  }
  bvRemoveWid();
  au.src=url;
  au.play().catch(e=>{
    if(tok!==BVP.tok)return;
    if(e&&e.name==="NotAllowedError"){toast("Touche ▶ pour lancer la lecture");bvSync();}
  });
}
function bvNext(auto){
  const x=bvItem(BVP.k);if(!x)return;
  if(BVP.i+1<x.tr.length)bvPlay(BVP.k,BVP.i+1,!!auto);else bvStop();
}
function bvPrevTrack(){
  const x=bvItem(BVP.k);if(!x)return;
  const au=BVP.au;
  if(au&&au.currentTime>3){au.currentTime=0;return;}
  if(BVP.i>0)bvPlay(BVP.k,BVP.i-1,false);
}
ACTS["bv-play"]=el=>bvPlay(el.dataset.k,+el.dataset.i);
ACTS["bv-toggle"]=el=>{
  const k=el.dataset.k;
  if(BVP.k===k&&BVP.au&&BVP.au.src){if(BVP.au.paused)BVP.au.play().catch(()=>{});else BVP.au.pause();return;}
  bvPlay(k,BVP.k===k&&BVP.i>=0?BVP.i:0);
};
ACTS["bv-cardplay"]=ACTS["bv-toggle"];
ACTS["bv-next"]=el=>{if(BVP.k===el.dataset.k)bvNext(false);else bvPlay(el.dataset.k,0);};
ACTS["bv-prev"]=el=>{if(BVP.k===el.dataset.k)bvPrevTrack();else bvPlay(el.dataset.k,0);};
ACTS["bv-widget"]=el=>bvFallback(el.dataset.k,false);
document.addEventListener("input",e=>{
  const t=e.target;if(!t||!t.classList)return;
  if(t.classList.contains("bv-seek")){if(BVP.au&&BVP.k&&isFinite(BVP.au.duration))BVP.au.currentTime=Math.min(+t.value,BVP.au.duration);}
  else if(t.id==="bv-q"){BOS.f.q=t.value;clearTimeout(BOS.qT);BOS.qT=setTimeout(bvDrawRes,200);}
});
function bvPlaying(){return !!(BVP.k&&BVP.au&&BVP.au.src&&!BVP.au.paused&&!BVP.au.ended);}
function bvTick(){
  const au=BVP.au;if(!au||!BVP.k)return;
  const d=isFinite(au.duration)&&au.duration>0?au.duration:30;
  document.querySelectorAll('.bv-np[data-bk="'+BVP.k+'"]').forEach(np=>{
    const s=np.querySelector(".bv-seek"),tm=np.querySelector(".bv-np-time");
    if(s){s.max=d.toFixed(1);if(!s.matches(":active"))s.value=au.currentTime;s.style.setProperty("--p",(100*au.currentTime/d).toFixed(1)+"%");}
    if(tm)tm.textContent=bvTime(au.currentTime)+" / "+bvTime(d);
  });
}
/* met l'écran en accord avec l'état de lecture (disque qui tourne, bras posé, boutons, piste en cours) */
function bvSync(){
  const k=BVP.k,play=bvPlaying();
  const x=k&&bvItem(k);
  document.querySelectorAll(".bv-sp.bv-live").forEach(b=>b.classList.remove("bv-live"));
  if(k){const sp=document.querySelector('.bv-sp[data-k="'+k+'"]');if(sp)sp.classList.add("bv-live");}
  const sc=document.getElementById("bv-scene");
  if(sc){const mine=!!k&&sc.firstElementChild&&sc.firstElementChild.dataset.bk===k;sc.classList.toggle("play",mine&&play);sc.classList.toggle("load",mine&&!play&&!(BVP.au&&BVP.au.src&&BVP.au.paused));}
  document.querySelectorAll(".bv-trk").forEach(b=>{
    const cur=b.dataset.k===k&&+b.dataset.i===BVP.i,on=cur&&play;
    b.classList.toggle("cur",cur);b.setAttribute("aria-pressed",String(on));
    const pi=b.querySelector(".bv-pi");if(pi)pi.textContent=on?"❚❚":"▶";
  });
  document.querySelectorAll(".bv-np").forEach(np=>{
    const mine=np.dataset.bk===k,m=np.querySelector(".bv-npmain"),t=np.querySelector(".bv-np-t"),s=np.querySelector(".bv-seek");
    if(m){m.textContent=mine&&play?"❚❚":"▶";m.setAttribute("aria-label",mine&&play?"Pause":"Lecture");}
    if(t){const it=mine&&x&&x.tr[BVP.i];t.textContent=it?(BVP.i+1)+". "+it[1]:"Choisis une piste";}
    if(s){s.disabled=!mine;if(!mine){s.value=0;s.style.setProperty("--p","0%");const tm=np.querySelector(".bv-np-time");if(tm)tm.textContent="0:00";}}
  });
  document.querySelectorAll(".bv-big,.bv-cardplay").forEach(b=>{
    const mine=b.dataset.k===k,i=b.querySelector(".bv-big-i"),l=b.querySelector(".bv-big-l");
    if(i)i.textContent=mine&&play?"❚❚":"▶";
    if(l)l.textContent=mine&&play?"Pause":(mine&&BVP.i>=0?"Reprendre":"Écouter");
    b.setAttribute("aria-label",(mine&&play?"Mettre en pause":"Écouter")+" la bande originale");
  });
  bvTick();
}

/* ---------- fiche film : carte « Bande originale » ---------- */
function bvCardInner(x){
  const nm=bvName(x),k=esc(x.k);
  return '<section class="card bv-cf" data-bk="'+k+'"><span class="bv-cf-cov">'+bvCover(x,250,{lazy:true})+'</span><div class="bv-cf-t"><p class="eyebrow">Bande originale</p><p class="bv-cf-n">'+esc(bvClean(x.t))+'</p><p class="muted bv-cf-m">'+esc(x.ar||"")+(x.y?" · "+x.y:"")+" · "+x.tr.length+' pistes</p>'+
    '<div class="row"><button type="button" class="btn primary bv-cardplay" data-act="bv-cardplay" data-k="'+k+'" aria-label="Écouter la bande originale"><span class="bv-big-i" aria-hidden="true">▶</span> <span class="bv-big-l">Écouter</span></button>'+
    '<a class="btn ghost" href="#bo-'+k+'">Ouvrir le vinyle</a></div>'+
    '<div class="bv-wid" data-wk="'+k+'" hidden></div><p class="note bv-credit">Extraits et pochettes fournis par Deezer.</p></div></section>';
}
/* emplacement : se remplit tout de suite si bo.json est là, sinon dès qu'il est chargé ; reste vide si le film n'a pas de BO */
function boCardHTML(cle){
  cle=String(cle||"");
  let inner="";
  if(BOS.l){const x=bvItem(cle);if(x)inner=bvCardInner(x);}
  else{bvLoad();}
  return '<div class="bv-slot" data-bvk="'+esc(cle)+'">'+inner+'</div>';
}
function bvFill(){
  document.querySelectorAll(".bv-slot").forEach(s=>{
    if(s.firstChild)return;
    const x=bvItem(s.dataset.bvk);if(!x)return;
    s.innerHTML=bvCardInner(x);
  });
  bvSync();
}

/* ---------- recherche (loupe) ---------- */
function boSearch(n){
  n=norm(String(n||""));
  if(n.length<2)return [];
  if(!BOS.l){bvLoad();return [];}
  bvEnsurePlus();
  const out=[];
  for(const x of BOS.l){
    if(out.length>=6)break;
    if(!x._n){const i=bvInfo(x);x._n=norm([i.t,i.vo||"",x.t,x.ar||""].join(" "));} /* v112 : texte normalisé gardé */
    if(!x._n.includes(n.split(" ")[0].slice(0,3)))continue;
    if(fuzzy(x._n,n))out.push({t:bvName(x)+" · bande originale",ar:x.ar||"",h:"#bo-"+x.k,img:bvCv(x.cv,250)});
  }
  return out;
}

/* ---------- page « Bandes originales » ---------- */
function bvFiltered(){
  const F=BOS.f,q=norm(F.q);
  const l=BOS.l.filter(x=>{
    if(q&&!fuzzy(bvName(x)+" "+x.t+" "+(x.ar||"")+" "+(bvInfo(x).r||""),q))return false;
    if(F.dec&&String(bvDec(x))!==F.dec)return false;
    if(F.ar&&x.ar!==F.ar)return false;
    return true;
  });
  const T=(a,b)=>norm(bvName(a)).localeCompare(norm(bvName(b)),"fr");
  const by={titre:T,annee:(a,b)=>(bvYear(a)||9999)-(bvYear(b)||9999)||T(a,b),compo:(a,b)=>norm(a.ar||"~").localeCompare(norm(b.ar||"~"),"fr")||T(a,b)};
  return l.sort(by[BOS.sort]||T);
}
function bvDrawRes(){
  const box=document.getElementById("bv-res");if(!box||!BOS.l)return;
  const l=bvFiltered();
  box.innerHTML='<p class="mono muted bib-count" aria-live="polite">'+l.length+' vinyle'+(l.length>1?'s':'')+'</p>'+
    (l.length?bvShelfHTML(l,bvView()):'<div class="card"><p>Aucune bande originale ne correspond à ces filtres.</p></div>');
  if(BOS.sel){document.querySelectorAll(".bv-sp").forEach(b=>{if(b.dataset.k===BOS.sel){b.classList.add("sel");b.setAttribute("aria-expanded","true");}});}
  box.querySelectorAll(".bib-scroll").forEach(sc=>{if(typeof bibDecSync==="function")bibDecSync(sc);});
  bvSync();
}
function bvViewToggleSync(){document.querySelectorAll(".bv-toggle button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===bvView())));}
function viewBO(key){
  setTab("journal");
  const head=pageHead("Collection","Bandes originales","Les musiques de films, rangées en vinyles : ouvre une pochette, pose le disque, écoute des extraits de 30 secondes.");
  if(!BOS.l){
    if(BOS.err){app().innerHTML=head+'<div class="card"><p>Les bandes originales ne se chargent pas pour l’instant.</p><div class="row"><button type="button" class="btn primary" data-act="bv-retry">Réessayer</button></div></div>';return;}
    app().innerHTML=head+'<div class="card" aria-live="polite"><p>Chargement des vinyles…</p></div>';
    bvLoad().then(()=>{if(bvHere())viewBO(key);});
    return;
  }
  if(!BOS.l.length){app().innerHTML=head+'<div class="card"><p class="lede">Aucune bande originale n’est encore rangée sur l’étagère.</p></div>';return;}
  const F=BOS.f,opt=(v,l,c)=>'<option value="'+esc(String(v))+'"'+(String(c)===String(v)?" selected":"")+'>'+esc(l)+'</option>';
  const decs=Array.from(new Set(BOS.l.map(bvDec).filter(Boolean))).sort((a,b)=>a-b);
  const cnt={};BOS.l.forEach(x=>{if(x.ar&&!/^various/i.test(x.ar))cnt[x.ar]=(cnt[x.ar]||0)+1;});
  const ars=Object.keys(cnt).sort((a,b)=>a.localeCompare(b,"fr"));
  const view=bvView();
  app().innerHTML=head+
    '<div class="bib-bar"><label class="sr" for="bv-q">Chercher une bande originale</label><input id="bv-q" class="bib-q bv-q" type="search" value="'+esc(F.q)+'" placeholder="Chercher un film, un album, un compositeur…" autocomplete="off">'+
    '<div class="filters jview bib-toggle bv-toggle" role="group" aria-label="Affichage des vinyles">'+[["etagere","Étagère"],["grille","Grille"]].map(o=>'<button type="button" data-act="bv-v" data-v="'+o[0]+'" aria-pressed="'+(view===o[0])+'">'+o[1]+'</button>').join("")+'</div></div>'+
    '<section class="bv-scene" id="bv-scene" aria-label="Vinyle ouvert" hidden></section>'+
    '<div id="bv-res"></div>'+
    '<details class="bib-tiroir bv-tiroir"'+(sessionStorage.getItem("bobine-bo-tiroir")==="1"||F.dec||F.ar||BOS.sort!=="titre"?" open":"")+'><summary>Filtrer et trier</summary>'+
    '<div class="formgrid bib-f">'+
    '<div class="formrow"><label for="bv-d">Décennie du film</label><select id="bv-d" data-bvsel="dec">'+opt("","Toutes",F.dec)+decs.map(d=>opt(d,"Années "+d,F.dec)).join("")+'</select></div>'+
    '<div class="formrow"><label for="bv-a">Compositeur</label><select id="bv-a" data-bvsel="ar">'+opt("","Tous",F.ar)+ars.map(a=>opt(a,a+(cnt[a]>1?" ("+cnt[a]+")":""),F.ar)).join("")+'</select></div>'+
    '<div class="formrow"><label for="bv-s">Trier</label><select id="bv-s" data-bvsel="sort">'+opt("titre","Titre du film",BOS.sort)+opt("annee","Année du film",BOS.sort)+opt("compo","Compositeur",BOS.sort)+'</select></div></div></details>'+
    '<p class="note bv-credit">Extraits et pochettes fournis par Deezer. '+(BOS.maj?"Données du "+esc(BOS.maj)+".":"")+'</p>';
  /* le disque ne s'ouvre pas tout seul ailleurs que par #bo-<clé> */
  BOS.sel=null;
  bvDrawRes();
  bvEnsurePlus();
  STOPPERS.push(()=>clearTimeout(BV_PT));
  if(key){
    if(bvItem(key)){bvOpen(key,null);}
    else toast("Cette bande originale n’est pas dans la collection");
  }
}
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.classList&&d.classList.contains("bv-tiroir"))sessionStorage.setItem("bobine-bo-tiroir",d.open?"1":"0");},true);
CHANGES.push(e=>{
  const s=e.target.closest&&e.target.closest("[data-bvsel]");if(!s)return;
  if(s.dataset.bvsel==="sort")BOS.sort=s.value;else BOS.f[s.dataset.bvsel]=s.value;
  bvDrawRes();
});
KEYS.push(e=>{
  if(e.key!=="Escape")return false;
  const sc=document.getElementById("bv-scene");
  if(sc&&!sc.hidden&&!(e.target&&e.target.closest&&e.target.closest("input,textarea,select"))){bvClose(true);return true;}
  return false;
});

ROUTES.bo=()=>viewBO(null);
PATTERNS.push({re:/^bo-([\w-]+)$/,fn:m=>viewBO(m[1])});
