/* ===== v112 : Bandes originales (vinyles) =====
   Données : bo.json (outils-bo.js, API publique Deezer) chargé à la demande.
   Écoute : extraits de 30 s via le relais Cloudflare (GET /bo/{idAlbum}) ; repli = lecteur Deezer en iframe chargé au clic.
   v113 : salle d’écoute (étagère de tranches, carrousel, platine), tourne-disque du bas (S35), classeurs par compositeur (S36).
   Le dos de pochette réutilise les classes .bib-bk de biblio : charger bo.js APRÈS biblio.js. Routes : #bo, #bo-<clé> (clé = id du film ou « tm123 »).
   API pour les autres écrans : boCardHTML(cle) (fiche film), boSearch(n) (loupe). */
const BOS={d:null,l:null,m:null,p:null,err:false,f:{q:"",dec:"",reg:"",ar:"",pv:false},sort:"titre",sel:null,tmi:null,tmn:0};
const BVP={au:null,k:null,i:-1,hash:"",prev:{},tok:0,retry:0};
const BV_VIEW_KEY="bobine-bo-view";
/* v115 : filtres mémorisés pour la session (sessionStorage), boutons de lecture dessinés en SVG (plus d'emoji ni de logos) */
const BV_FKEY="bobine-bo-filtres";
const BV_SVG={
  play:'<svg class="bv-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  pause:'<svg class="bv-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
  prev:'<svg class="bv-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 5h2.5v14H6zM19 5v14L9.5 12z" fill="currentColor"/></svg>',
  next:'<svg class="bv-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15.5 5H18v14h-2.5zM5 5l9.5 7L5 19z" fill="currentColor"/></svg>'
};
function bvSget(k){try{return sessionStorage.getItem(k);}catch(e){return null;}}
function bvSset(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}
function bvFltSave(){bvSset(BV_FKEY,JSON.stringify({q:BOS.f.q,dec:BOS.f.dec,reg:BOS.f.reg,ar:BOS.f.ar,pv:!!BOS.f.pv,sort:BOS.sort}));}
function bvFltLoad(){
  try{
    const o=JSON.parse(bvSget(BV_FKEY)||"null");if(!o||typeof o!=="object")return;
    BOS.f.q=typeof o.q==="string"?o.q.slice(0,80):"";BOS.f.dec=/^\d{4}$/.test(o.dec||"")?o.dec:"";BOS.f.reg=bvRegValid(o.reg)?o.reg:"";BOS.f.ar=typeof o.ar==="string"?o.ar.slice(0,80):"";BOS.f.pv=!!o.pv;
    if(["titre","annee","compo"].includes(o.sort))BOS.sort=o.sort;
  }catch(e){}
}
/* v117 : filtre « Région » — pays du film (codes PAYS de core.js), regroupés en grandes régions */
const BV_REG=[["fr","France et Belgique",["francais","belge"]],["uk","Royaume-Uni et Irlande",["britannique"]],["eus","Europe du Sud",["italien","espagnol"]],["eun","Europe du Nord et centrale",["allemand","scandinave"]],["est","Russie et Europe de l’Est",["russe","esteurope"]],["ase","Asie de l’Est",["japonais","coreen","chinois"]],["asd","Inde et Asie du Sud-Est",["indien","asiese"]],["mo","Moyen-Orient et Iran",["iranien","moyenorient"]],["af","Afrique",["africain"]],["amn","Amérique du Nord",["hollywood","canadien"]],["aml","Amérique latine",["mexicain","argentin","bresilien","chilien","amlatine"]],["oc","Océanie",["oceanie"]]];
function bvRegValid(v){return typeof v==="string"&&(v==="hors"||BV_REG.some(r=>r[0]===v)||(/^p:[a-z]+$/.test(v)&&BV_REG.some(r=>r[2].includes(v.slice(2)))));}
function bvCatOk(){return typeof CAT!=="undefined"&&!!CAT.m;}
function bvPays(x){
  if(x._p!==undefined)return x._p;
  let p="";
  if(/^tm\d+$/.test(x.k)){
    const r=bvPlusRow(x.k.slice(2));p=r&&r[6]||"";
    if(!p&&typeof catFilm==="function"){const o=catFilm(x.k.slice(2));p=o&&o.p||"";}
    if(!p&&!bvCatOk())return ""; /* catalogue pas encore là : on redemandera */
  }else{const f=typeof filmById==="function"?filmById(x.k):null;p=f&&f.p||"";}
  x._p=p;return p;
}
function bvRegOk(x,v){
  const p=bvPays(x);if(!p)return false;
  if(v==="hors")return p!=="hollywood";
  if(v.slice(0,2)==="p:")return p===v.slice(2);
  const g=BV_REG.find(r=>r[0]===v);return !!g&&g[2].includes(p);
}
function bvRegOpts(){
  const v=BOS.f.reg,n={};let hors=0;
  (BOS.l||[]).forEach(x=>{const p=bvPays(x);if(!p)return;n[p]=(n[p]||0)+1;if(p!=="hollywood")hors++;});
  const o=(val,l,c)=>'<option value="'+val+'"'+(v===val?" selected":"")+'>'+esc(l)+(c?" ("+c+")":"")+'</option>';
  let h=o("","Toutes")+(hors?o("hors","Hors États-Unis",hors):"");
  BV_REG.forEach(g=>{
    const ps=g[2].filter(p=>n[p]),tot=ps.reduce((a,p)=>a+n[p],0);if(!tot)return;
    if(ps.length<2){h+=o(g[0],g[1],tot);return;}
    h+='<optgroup label="'+esc(g[1])+'">'+o(g[0],"Toute la région",tot)+ps.map(p=>o("p:"+p,paysNom(p),n[p])).join("")+'</optgroup>';
  });
  return h;
}
/* le catalogue arrive après coup : on recompte les régions sans redessiner la barre */
bvFltLoad(); /* après BV_REG (const) */
function bvRegSync(){const s=document.getElementById("bv-r");if(s&&document.activeElement!==s)s.innerHTML=bvRegOpts();}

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
function bvView(){return bvLS(BV_VIEW_KEY)==="compo"?"compo":"etagere";}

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
    const o=!r&&typeof catFilm==="function"?catFilm(x.k.slice(2)):null; /* v113 : ou le catalogue, s'il est déjà là */
    if(r)i={t:r[1]||r[2]||r[3]||"",a:r[4]||0,r:r[5]||"",tm:+r[0]};
    else if(o)i={t:o.t||"",a:o.a||0,r:o.r||"",tm:+o.tm};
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
  if(!bvNeedsPlus()||bvCatOk())return;
  /* v113 : on passe par le catalogue (un seul téléchargement de films-plus.json, partagé avec la loupe) */
  if(typeof catLoad==="function"){catLoad(()=>{bvFill();if(bvHere()&&document.getElementById("bv-res")){bvRegSync();bvDrawRes();}});return;}
  if(typeof PLUS!=="undefined"&&PLUS&&PLUS.f)return;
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
    if(!u&&i.tm&&typeof tmPoster==="function")u=tmPoster(i.tm,185);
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
  const ld=o.eager?'':' loading="lazy"';
  const img=u?'<img'+ld+' decoding="async" src="'+esc(u)+'"'+(p?' data-fb="'+esc(p)+'"':'')+' alt="" draggable="false" onerror="bvImgErr(this)">':(p?'<img'+ld+' decoding="async" src="'+esc(p)+'" alt="" draggable="false" onerror="bvImgErr(this)">':'');
  return '<span class="bv-cov'+(o.cls?' '+o.cls:'')+'" style="'+bvGrad(x)+'"><span class="bv-cov-ph"><b>'+esc(bvName(x))+'</b><i>'+esc(x.ar||"")+'</i></span>'+img+'<span class="bv-cov-gloss"></span></span>';
}
function bvBars(h){
  let s=h||1,x=4,r="";
  for(let i=0;i<34&&x<88;i++){s=(Math.imul(s,1103515245)+12345)>>>0;const w=1+((s>>>16)%3);if(i%2===0)r+='<rect x="'+x+'" y="2" width="'+w+'" height="30"/>';x+=w+1;}
  return '<svg class="bib-bars" viewBox="0 0 96 36" aria-hidden="true" focusable="false"><rect width="96" height="36" fill="#fff"/><g fill="#111">'+r+'</g></svg>';
}

/* ---------- v113 : salle d'écoute (comme la vidéo des vinyles) ----------
   Mur : carrousel de pochettes, ou le vinyle sorti (pochette, disque, bras, grand titre, petit lecteur).
   Étagère : tranches fines et colorées, affichées par paquets de 80 (IntersectionObserver), platine décorative à droite. */
const BV_PAL=["#E8B53A","#2F8F83","#E3684E","#F2A3B3","#27406B","#F08A3C","#5E9F5A","#B9A3D9","#C4473F","#3E7CB1","#F3D9A4","#26262B","#8CC7C2","#D96C9A","#7A5A3E","#A9C25D","#F1EDE2","#5B5F97"];
const BV_LOT=140;
function bvInk(h){const n=parseInt(h.slice(1),16);return (0.299*(n>>16)+0.587*((n>>8)&255)+0.114*(n&255))>150?"#15161a":"#fbfaf6";}
function bvSpine(x,i){
  const hs=bvHash(x.k+"|"+x.t),c=BV_PAL[hs%BV_PAL.length],w=7+((hs>>5)%5),h=(0.9+((hs>>9)%11)/100).toFixed(2),nm=bvName(x),y=bvYear(x);
  return '<button type="button" class="bv-sp" data-act="bv-open" data-k="'+esc(x.k)+'" data-dec="'+bvDec(x)+'" data-tip="'+esc(nm+(y?" · "+y:""))+'" data-tip2="'+esc(x.ar||"")+'" aria-label="'+esc("Bande originale : "+nm+(y?", "+y:"")+(x.ar?", "+x.ar:""))+'" aria-expanded="false" tabindex="'+(i===0?0:-1)+'" style="--w:'+w+'px;--h:'+h+';--c:'+c+';--i:'+bvInk(c)+'">'+
    '<span class="bv-sp-o" aria-hidden="true"></span><span class="bv-sp-t" aria-hidden="true">'+esc(nm)+'</span><span class="bv-sp-y" aria-hidden="true">'+(y?String(y).slice(-2):"")+'</span></button>';
}
function bvFlowItem(x){
  return '<button type="button" class="bv-fl-i" data-act="bv-open" data-k="'+esc(x.k)+'" tabindex="-1" aria-label="'+esc("Pochette : "+bvName(x)+(x.ar?", "+x.ar:""))+'">'+bvCover(x,250,{})+'</button>';
}
function bvRoomHTML(l){
  const n=Math.min(l.length,BV_LOT);BOS.lot=n;
  const decs=BOS.sort==="annee"?Array.from(new Set(l.map(bvDec).filter(Boolean))).sort((a,b)=>a-b):[];
  const arr=(cls,act,d,lab)=>'<button type="button" class="bv-arr '+cls+'" data-act="'+act+'" data-d="'+d+'" aria-label="'+lab+'">'+(d<0?"‹":"›")+'</button>';
  return '<section class="bv-room" id="bv-room" aria-label="Salle d’écoute">'+
    '<div class="bv-wall"><section class="bv-scene" id="bv-scene" aria-label="Vinyle sorti" hidden></section>'+
    '<div class="bv-flow" id="bv-flow">'+arr("l","bv-fl",-1,"Pochettes précédentes")+
    '<div class="bv-fl-sc"><div class="bv-fl-row">'+l.slice(0,n).map(bvFlowItem).join("")+'<span class="bv-end" aria-hidden="true"></span></div></div>'+
    arr("r","bv-fl",1,"Pochettes suivantes")+'<p class="bv-fl-cap" aria-live="polite"></p></div>'+
    '<p class="bv-hint" aria-hidden="true">Tire un vinyle de l’étagère</p></div>'+
    '<div class="bv-floor"><div class="bv-rackw">'+arr("l","bv-sh",-1,"Défiler l’étagère vers la gauche")+
    '<div class="bv-rack" role="group" aria-label="Étagère de '+l.length+' vinyles : flèches gauche et droite pour parcourir"><div class="bv-row">'+l.slice(0,n).map(bvSpine).join("")+'<span class="bv-end" aria-hidden="true"></span></div></div>'+
    arr("r","bv-sh",1,"Défiler l’étagère vers la droite")+'</div><div class="bv-plank" aria-hidden="true"></div>'+
    '<button type="button" class="bv-deck" data-act="bv-deck" aria-label="Platine : lecture ou pause du disque en cours"><span class="bv-deck-pl" aria-hidden="true"><i></i></span><span class="bv-deck-arm" aria-hidden="true"></span></button>'+
    '<span class="bv-tip" aria-hidden="true" hidden></span></div>'+
    (decs.length>1?'<div class="bv-decs" role="group" aria-label="Aller à une décennie">'+decs.map(d=>'<button type="button" data-act="bv-dec" data-d="'+d+'">'+d+'</button>').join("")+'</div>':'')+
    '</section><div id="bv-detail"></div>';
}
/* affiche la suite (étagère et carrousel ensemble) */
function bvMore(upto){
  const l=BOS.fi;if(!l)return false;
  const from=BOS.lot||0,to=Math.min(l.length,Math.max(upto||0,from+BV_LOT));if(to<=from)return false;
  const add=l.slice(from,to);BOS.lot=to;
  const r=document.querySelector("#bv-room .bv-row>.bv-end"),f=document.querySelector("#bv-room .bv-fl-row>.bv-end");
  if(r)r.insertAdjacentHTML("beforebegin",add.map((x,j)=>bvSpine(x,from+j)).join(""));
  if(f)f.insertAdjacentHTML("beforebegin",add.map(bvFlowItem).join(""));
  if(BOS.sel){const sp=document.querySelector('.bv-sp[data-k="'+BOS.sel+'"]');if(sp){sp.classList.add("sel");sp.setAttribute("aria-expanded","true");}}
  bvSync();return true;
}
function bvObserve(){
  bvUnobserve();
  const room=document.getElementById("bv-room");if(!room)return;
  if(!("IntersectionObserver" in window)){bvMore(BOS.fi.length);return;}
  BOS.io=[];
  room.querySelectorAll(".bv-rack,.bv-fl-sc").forEach(sc=>{
    const end=sc.querySelector(".bv-end");if(!end)return;
    const io=new IntersectionObserver(es=>{
      if(!es.some(e=>e.isIntersecting))return;
      if(bvMore()){io.unobserve(end);io.observe(end);} /* ré-observer relance le test si la fin est encore visible */
    },{root:sc,rootMargin:"0px 900px 0px 900px"});
    io.observe(end);BOS.io.push(io);
  });
}
function bvUnobserve(){if(BOS.io){BOS.io.forEach(o=>o.disconnect());BOS.io=null;}}
/* carrousel : la pochette du milieu grandit, sa légende s'affiche */
function bvFlowMid(){
  const sc=document.querySelector("#bv-flow .bv-fl-sc");if(!sc)return;
  const its=sc.querySelectorAll(".bv-fl-i");if(!its.length)return;
  const a=its[0],step=its.length>1?its[1].offsetLeft-a.offsetLeft:a.offsetWidth;
  const i=Math.max(0,Math.min(its.length-1,Math.round((sc.scrollLeft+sc.clientWidth/2-a.offsetLeft-a.offsetWidth/2)/(step||1))));
  const it=its[i];if(sc._mid===it)return;
  if(sc._mid)sc._mid.classList.remove("mid");it.classList.add("mid");sc._mid=it;
  const x=bvItem(it.dataset.k),cap=document.querySelector("#bv-flow .bv-fl-cap");
  if(x&&cap){const y=bvYear(x);cap.innerHTML='<b>'+esc(bvName(x))+'</b><span>'+esc((x.ar||"")+(y?" · "+y:""))+'</span>';}
}
function bvFlowInit(){
  const sc=document.querySelector("#bv-flow .bv-fl-sc");if(!sc)return;
  const its=sc.querySelectorAll(".bv-fl-i"),st=its[Math.min(6,its.length-1)];if(st&&!sc._init){sc._init=1;sc.scrollLeft=Math.max(0,st.offsetLeft+st.offsetWidth/2-sc.clientWidth/2);}
  let raf=0;sc.addEventListener("scroll",()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;bvFlowMid();});},{passive:true});
  bvFlowMid();
}
/* infobulle des tranches (une seule, posée au-dessus de la tranche survolée) */
function bvTip(sp){
  const fl=sp&&sp.closest(".bv-floor"),tip=fl&&fl.querySelector(".bv-tip");if(!tip)return;
  const a=sp.getBoundingClientRect(),b=fl.getBoundingClientRect();
  tip.innerHTML=esc(sp.dataset.tip||"")+(sp.dataset.tip2?'<small>'+esc(sp.dataset.tip2)+'</small>':'');
  tip.style.left=Math.max(60,Math.min(b.width-60,a.left-b.left+a.width/2))+"px";tip.style.top=(a.top-b.top)+"px";tip.hidden=false;
}
function bvTipOff(){document.querySelectorAll(".bv-tip").forEach(t=>t.hidden=true);}
document.addEventListener("pointerover",e=>{const sp=e.target.closest&&e.target.closest(".bv-sp");if(sp)bvTip(sp);else if(e.target.closest&&!e.target.closest(".bv-tip"))bvTipOff();},{passive:true});
document.addEventListener("focusin",e=>{const sp=e.target.closest&&e.target.closest(".bv-sp");if(sp)bvTip(sp);else bvTipOff();});
/* amène une tranche à l'écran (en affichant la suite si besoin) */
function bvReveal(k,focus){
  const l=BOS.fi;if(!l)return null;
  const i=l.findIndex(x=>x.k===k);if(i<0)return null;
  if(i>=BOS.lot)bvMore(i+1);
  const sp=document.querySelector('.bv-sp[data-k="'+k+'"]'),sc=sp&&sp.closest(".bv-rack");
  if(sc){const left=sp.offsetLeft-sc.clientWidth/2+sp.offsetWidth/2;sc.scrollTo({left:Math.max(0,left),behavior:bvReduced()||Math.abs(left-sc.scrollLeft)>sc.clientWidth*2?"auto":"smooth"});}
  if(sp&&focus){document.querySelectorAll(".bv-sp[tabindex='0']").forEach(b=>b.tabIndex=-1);sp.tabIndex=0;sp.focus({preventScroll:true});}
  return sp;
}

/* ---------- vinyle sorti : pochette, disque, bras, titre, petit lecteur ---------- */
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
  return '<span class="bv-disc" aria-hidden="true"><span class="bv-disc-in"><span class="bv-grv"></span><span class="bv-lab" style="'+bvGrad(x)+'">'+(p?'<img loading="lazy" decoding="async" src="'+esc(p)+'" alt="" draggable="false" onerror="bvImgErr(this)">':'')+'</span><span class="bv-hole"></span></span></span>';
}
function bvSearchLinks(x){
  const q=encodeURIComponent((x.t||"")+" "+(x.ar||""));
  /* v115 : liens texte simples, sans flèche ni logo */
  return '<a class="bv-ext" href="https://www.deezer.com/album/'+(+x.dz)+'" target="_blank" rel="noopener">Deezer</a><a class="bv-ext" href="https://open.spotify.com/search/'+q+'" target="_blank" rel="noopener">Spotify</a><a class="bv-ext" href="https://www.youtube.com/results?search_query='+q+'" target="_blank" rel="noopener">YouTube</a>';
}
/* petit lecteur (mur et tourne-disque du bas) : bvSync / bvTick le tiennent à jour par .bv-np[data-bk] */
function bvNpHTML(x,cls){
  const k=esc(x.k);
  return '<div class="bv-np '+cls+'" data-bk="'+k+'"><span class="bv-np-th" aria-hidden="true">'+bvCover(x,56,{})+'</span>'+
    '<span class="bv-np-m"><span class="bv-np-t" aria-live="polite">Choisis une piste</span><input type="range" class="bv-seek" min="0" max="30" step="0.1" value="0" disabled aria-label="Position dans l’extrait"><span class="bv-np-time">0:00</span></span>'+
    '<span class="bv-np-c"><button type="button" class="bv-ctl" data-act="bv-prev" data-k="'+k+'" aria-label="Piste précédente">'+BV_SVG.prev+'</button>'+
    '<button type="button" class="bv-ctl main bv-npmain" data-act="bv-toggle" data-k="'+k+'" aria-label="Lecture ou pause">'+BV_SVG.play+'</button>'+
    '<button type="button" class="bv-ctl" data-act="bv-next" data-k="'+k+'" aria-label="Piste suivante">'+BV_SVG.next+'</button></span></div>';
}
function bvSceneHTML(x){
  const i=bvInfo(x),nm=bvName(x),lk=bvLink(x);
  return '<div class="bv-sc" data-bk="'+esc(x.k)+'">'+
    '<div class="bv-ttl"><p class="bv-ttl-a">'+esc(x.ar||"Bande originale")+'</p><h2 class="bv-ttl-h">'+esc(nm)+'</h2>'+
    '<p class="bv-ttl-m">'+esc((i.a?i.a+" · ":"")+x.tr.length+" pistes · "+Math.round(bvDur(x)/60)+" min")+'</p>'+
    '<div class="bv-ttl-b"><button type="button" class="btn primary bv-big" data-act="bv-toggle" data-k="'+esc(x.k)+'" aria-label="Écouter la bande originale"><span class="bv-big-i" aria-hidden="true">'+BV_SVG.play+'</span> <span class="bv-big-l">Écouter</span></button>'+
    '<button type="button" class="btn ghost" data-act="bv-flip" aria-pressed="false">Dos</button>'+
    (lk&&lk.charAt(0)==="#"?'<a class="btn ghost" href="'+esc(lk)+'">Fiche du film</a>':'')+'</div></div>'+
    '<div class="bv-stage">'+bvDiscHTML(x)+'<div class="bv-flip"><div class="bib-face bv-face front">'+bvCover(x,500,{eager:true})+'</div><div class="bib-face bv-face back">'+bvBackHTML(x)+'</div></div>'+
    '<span class="bv-arm" aria-hidden="true"><i></i></span></div>'+
    bvNpHTML(x,"bv-mini")+
    '<button type="button" class="bv-x" data-act="bv-close" aria-label="Ranger le vinyle">✕</button></div>';
}
/* sous la salle : fiche, pistes, liens */
function bvDetailHTML(x){
  const i=bvInfo(x),nm=bvName(x),rel=!!bvRelais();
  const dl=[],row=(k,v)=>{if(v)dl.push('<div><dt>'+k+'</dt><dd>'+v+'</dd></div>');};
  row("Compositeur",esc(x.ar));row("Film",esc(i.t||nm)+(i.a?" ("+i.a+")":"")+(i.r?" · "+esc(i.r):""));row("Album",esc(x.t));row("Sortie",x.y?String(x.y):"");row("Label",esc(x.lb));
  row("Pistes",x.tr.length+" · "+Math.round(bvDur(x)/60)+" min");
  const trs=x.tr.map((t,n)=>'<li><button type="button" class="bv-trk" data-act="bv-play" data-k="'+esc(x.k)+'" data-i="'+n+'" aria-pressed="false" aria-label="Lire : '+esc(t[1])+'"><span class="bv-pi" aria-hidden="true">'+BV_SVG.play+'</span><span class="bv-tn" aria-hidden="true">'+(n+1)+'</span><span class="bv-tt">'+esc(t[1])+'</span><span class="bv-td">'+bvTime(t[2])+'</span></button><a class="bv-yt" href="https://www.youtube.com/results?search_query='+encodeURIComponent(t[1]+" "+(x.ar||""))+'" target="_blank" rel="noopener" title="Chercher le titre en entier sur YouTube" aria-label="Chercher en entier sur YouTube : '+esc(t[1])+'">YouTube</a></li>').join("");
  return '<section class="bv-det" data-bk="'+esc(x.k)+'" aria-label="Pistes et fiche de l’album"><div class="bv-det-g"><div><p class="eyebrow">Pistes</p>'+
    (rel?'':'<p class="note bv-fbnote">Ici l’écoute passe par le lecteur Deezer : appuie sur Lecture pour le charger.</p>')+
    '<ol class="bv-tl">'+trs+'</ol></div><div><p class="eyebrow">L’album</p><dl class="bib-dl">'+dl.join("")+'</dl>'+
    '<div class="row bv-links"><button type="button" class="mini" data-act="bv-widget" data-k="'+esc(x.k)+'">Lecteur Deezer (album entier)</button></div><p class="note">'+bvSearchLinks(x)+'</p>'+
    '<p class="note bv-credit">Extraits de 30 s et pochettes fournis par Deezer.</p></div></div>'+
    '<div class="bv-wid" data-wk="'+esc(x.k)+'" hidden></div></section>';
}
function bvOpen(k,opener,quiet){
  const x=bvItem(k),sc=document.getElementById("bv-scene"),room=document.getElementById("bv-room");if(!x||!sc||!room)return;
  clearTimeout(sc._t);bvTipOff();
  document.querySelectorAll(".bv-sp.sel").forEach(b=>{b.classList.remove("sel");b.setAttribute("aria-expanded","false");});
  const sp=bvReveal(k,false);
  if(sp){sp.classList.add("sel");sp.setAttribute("aria-expanded","true");}
  BOS.sel=k;sc._op=opener||sp||null;
  sc.innerHTML=bvSceneHTML(x);sc.hidden=false;room.classList.add("has-sel");
  const det=document.getElementById("bv-detail");if(det)det.innerHTML=bvDetailHTML(x);
  sc.classList.remove("in","out","flip","play","load");
  const red=bvReduced()||quiet;
  if(red)sc.classList.add("in","out");
  else{void sc.offsetWidth;sc.classList.add("in");sc._t=setTimeout(()=>{if(sc.isConnected)sc.classList.add("out");},600);}
  if(!quiet){try{room.scrollIntoView({block:"nearest",behavior:bvReduced()?"auto":"smooth"});}catch(e){}}
  bvSync();
}
function bvClose(focus){
  const sc=document.getElementById("bv-scene");if(!sc)return;
  clearTimeout(sc._t);sc.hidden=true;sc.classList.remove("in","out","flip","play","load");sc.innerHTML="";
  const room=document.getElementById("bv-room");if(room)room.classList.remove("has-sel");
  const det=document.getElementById("bv-detail");if(det)det.innerHTML="";
  document.querySelectorAll(".bv-sp.sel").forEach(b=>{b.classList.remove("sel");b.setAttribute("aria-expanded","false");});
  const op=sc._op;BOS.sel=null;
  const fl=document.querySelector("#bv-flow .bv-fl-sc");if(fl)fl._mid=null;bvFlowMid();
  if(focus&&op&&op.isConnected)op.focus({preventScroll:true});
  bvSync();
}
ACTS["bv-open"]=el=>{if(BOS.sel===el.dataset.k){bvClose(true);return;}bvOpen(el.dataset.k,el);};
ACTS["bv-close"]=()=>bvClose(true);
ACTS["bv-flip"]=el=>{const sc=document.getElementById("bv-scene");if(!sc)return;const on=sc.classList.toggle("flip");el.setAttribute("aria-pressed",String(on));};
ACTS["bv-retry"]=()=>{BOS.err=false;BOS.p=null;viewBO(null);};
ACTS["bv-v"]=el=>{bvLSset(BV_VIEW_KEY,el.dataset.v);bvViewToggleSync();bvDrawRes();bvFltSync();};
ACTS["bv-sh"]=el=>{const sc=document.querySelector("#bv-room .bv-rack");if(sc)sc.scrollBy({left:(+el.dataset.d)*sc.clientWidth*.8,behavior:bvReduced()?"auto":"smooth"});};
ACTS["bv-fl"]=el=>{const sc=document.querySelector("#bv-flow .bv-fl-sc"),it=sc&&sc.querySelector(".bv-fl-i");if(sc&&it)sc.scrollBy({left:(+el.dataset.d)*3*(it.offsetWidth+22),behavior:bvReduced()?"auto":"smooth"});};
ACTS["bv-dec"]=el=>{const l=BOS.fi;if(!l)return;const x=l.find(o=>String(bvDec(o))===el.dataset.d);if(x)bvReveal(x.k,true);};
ACTS["bv-deck"]=()=>{
  if(BVP.k&&BVP.au&&BVP.au.src){if(BVP.au.paused)BVP.au.play().catch(()=>{});else BVP.au.pause();return;}
  if(BOS.sel){bvPlay(BOS.sel,0);return;}
  toast("Tire d’abord un vinyle de l’étagère");
};
ACTS["bv-compo"]=el=>{BOS.f.ar=el.dataset.ar;bvFltSave();bvLSset(BV_VIEW_KEY,"etagere");BOS.sel=null;viewBO(null);};
ACTS["bv-noar"]=()=>{BOS.f.ar="";bvFltSave();bvDrawRes();bvFltSync();const s=document.getElementById("bv-a");if(s)s.value="";};
/* v115 : « avec extraits », réinitialisation, état des filtres */
ACTS["bv-pv"]=()=>{BOS.f.pv=!BOS.f.pv;bvFltSave();bvDrawRes();bvFltSync();};
ACTS["bv-reset"]=()=>{BOS.f.q="";BOS.f.dec="";BOS.f.reg="";BOS.f.ar="";BOS.f.pv=false;BOS.sort="titre";bvFltSave();BOS.sel=null;viewBO(null);};
function bvFltSync(){
  const compo=bvView()==="compo",F=BOS.f;
  document.querySelectorAll(".bv-fb-etagere").forEach(e=>{e.hidden=compo;});
  const pv=document.getElementById("bv-pv");if(pv)pv.setAttribute("aria-pressed",String(!!F.pv));
  const rz=document.getElementById("bv-rz");if(rz)rz.hidden=!(F.q||F.dec||F.reg||F.ar||F.pv||BOS.sort!=="titre");
  const q=document.getElementById("bv-q");if(q&&q.value!==F.q&&document.activeElement!==q)q.value=F.q;
}
/* flèches dans l'étagère (focus itinérant), avec la suite affichée au besoin */
KEYS.push(e=>{
  const t=e.target,sp=t&&t.closest&&t.closest(".bv-sp");if(!sp)return false;
  if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"&&e.key!=="Home"&&e.key!=="End")return false;
  if(e.key==="End")bvMore(BOS.fi?BOS.fi.length:0);
  else if(e.key==="ArrowRight"&&!(sp.nextElementSibling&&sp.nextElementSibling.classList.contains("bv-sp")))bvMore();
  const row=sp.parentNode,k=e.key==="ArrowLeft"?sp.previousElementSibling:e.key==="ArrowRight"?sp.nextElementSibling:e.key==="Home"?row.firstElementChild:row.querySelector(".bv-end").previousElementSibling;
  if(k&&k.classList.contains("bv-sp")){sp.tabIndex=-1;k.tabIndex=0;k.focus({preventScroll:true});const sc=k.closest(".bv-rack");if(sc){const r=k.getBoundingClientRect(),q=sc.getBoundingClientRect();if(r.left<q.left+40||r.right>q.right-40)sc.scrollBy({left:r.left-q.left-q.width/2,behavior:"auto"});}}
  e.preventDefault();return true;
});

/* ---------- S35 : tourne-disque du bas (seulement quand un disque est lancé ; ✕ l'arrête et le retire) ---------- */
function bvDockWanted(){
  if(!BVP.k||!bvItem(BVP.k))return false;
  const sc=document.getElementById("bv-scene");
  return !(bvHere()&&BOS.sel===BVP.k&&sc&&!sc.hidden);
}
function bvDock(){
  let d=document.getElementById("bv-dock");
  if(!bvDockWanted()){if(d)d.hidden=true;document.body.classList.remove("bv-docked");return;}
  const x=bvItem(BVP.k);
  if(!d){d=document.createElement("div");d.id="bv-dock";d.className="bv-dock";d.setAttribute("role","region");d.setAttribute("aria-label","Tourne-disque");document.body.appendChild(d);}
  if(d.dataset.bk!==x.k){
    d.dataset.bk=x.k;
    d.innerHTML='<span class="bv-dk-disc" aria-hidden="true"><span class="bv-dk-lab">'+bvCover(x,56,{})+'</span></span>'+
      '<a class="bv-dk-n" href="#bo-'+esc(x.k)+'" title="Ouvrir le vinyle">'+esc(bvName(x))+'</a>'+bvNpHTML(x,"bv-dk")+
      '<button type="button" class="bv-dk-x" data-act="bv-dock-x" aria-label="Arrêter la musique et retirer le tourne-disque">✕</button>';
  }
  d.hidden=false;document.body.classList.add("bv-docked");
  d.classList.toggle("play",bvPlaying());
}
ACTS["bv-dock-x"]=()=>{bvStop();const d=document.getElementById("bv-dock");if(d){d.hidden=true;d.dataset.bk="";}document.body.classList.remove("bv-docked");};
window.addEventListener("hashchange",()=>setTimeout(bvSync,0));

/* ---------- S36 : classeurs par compositeur ---------- */
const BV_NOCOMPO=/various|divers|artistes|soundtrack|motion picture|original score|all stars|orchestra$/i; /* pas de vrais compositeurs */
function bvCompoHTML(l){
  const g=new Map();
  l.forEach(x=>{if(!x.ar||BV_NOCOMPO.test(x.ar))return;if(!g.has(x.ar))g.set(x.ar,[]);g.get(x.ar).push(x);});
  const arr=Array.from(g.entries()).filter(e=>e[1].length>=2).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],"fr"));
  BOS.cp=arr;
  if(!arr.length)return '<div class="card"><p>Aucun compositeur n’a encore deux bandes originales avec ces filtres.</p></div>';
  return '<p class="mono muted bib-count" aria-live="polite">'+arr.length+' compositeurs (au moins deux bandes originales)</p><div class="bv-compos">'+arr.slice(0,48).map(bvCompoCard).join("")+'<span class="bv-end" aria-hidden="true"></span></div>';
}
function bvCompoCard(e){
  const ar=e[0],xs=e[1],c=BV_PAL[bvHash(ar)%BV_PAL.length];
  return '<button type="button" class="bv-cp" data-act="bv-compo" data-ar="'+esc(ar)+'" style="--c:'+c+'" aria-label="'+esc("Classeur de "+ar+" : "+xs.length+" bandes originales")+'">'+
    '<span class="bv-cp-m" aria-hidden="true">'+xs.slice(0,4).map(x=>bvCover(x,250,{})).join("")+'</span><span class="bv-cp-n">'+esc(ar)+'</span><span class="bv-cp-c">'+xs.length+' bandes originales</span></button>';
}
function bvCompoObserve(){
  const box=document.querySelector(".bv-compos"),end=box&&box.querySelector(".bv-end");if(!end||!BOS.cp)return;
  const more=()=>{const n=box.querySelectorAll(".bv-cp").length;if(n>=BOS.cp.length)return false;end.insertAdjacentHTML("beforebegin",BOS.cp.slice(n,n+48).map(bvCompoCard).join(""));return true;};
  if(!("IntersectionObserver" in window)){while(more());return;}
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&more()){io.unobserve(end);io.observe(end);}else if(box.querySelectorAll(".bv-cp").length>=BOS.cp.length)io.disconnect();},{rootMargin:"600px 0px"});
  io.observe(end);BOS.io=[io];
}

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
/* v113 (S35) : la lecture n'est plus coupée au changement de page : le tourne-disque du bas (bvDock) la garde */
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
  BVP.k=k;BVP.i=i;BVP.hash=location.hash;bvSync();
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
    if(e&&e.name==="NotAllowedError"){toast("Touche Lecture pour lancer la lecture");bvSync();}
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
  else if(t.id==="bv-q"){BOS.f.q=t.value;bvFltSave();clearTimeout(BOS.qT);BOS.qT=setTimeout(()=>{bvDrawRes();bvFltSync();},200);}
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
  bvDock();
  const room=document.getElementById("bv-room");if(room)room.classList.toggle("play",play);
  document.querySelectorAll(".bv-sp.bv-live").forEach(b=>b.classList.remove("bv-live"));
  if(k){const sp=document.querySelector('.bv-sp[data-k="'+k+'"]');if(sp)sp.classList.add("bv-live");}
  const sc=document.getElementById("bv-scene");
  if(sc){const mine=!!k&&sc.firstElementChild&&sc.firstElementChild.dataset.bk===k;sc.classList.toggle("play",mine&&play);sc.classList.toggle("load",mine&&!play&&!(BVP.au&&BVP.au.src&&BVP.au.paused));}
  document.querySelectorAll(".bv-trk").forEach(b=>{
    const cur=b.dataset.k===k&&+b.dataset.i===BVP.i,on=cur&&play;
    b.classList.toggle("cur",cur);b.setAttribute("aria-pressed",String(on));
    const pi=b.querySelector(".bv-pi");if(pi&&pi.dataset.on!==String(on)){pi.dataset.on=String(on);pi.innerHTML=on?BV_SVG.pause:BV_SVG.play;}
  });
  document.querySelectorAll(".bv-np").forEach(np=>{
    const mine=np.dataset.bk===k,m=np.querySelector(".bv-npmain"),t=np.querySelector(".bv-np-t"),s=np.querySelector(".bv-seek");
    if(m){const on=mine&&play;if(m.dataset.on!==String(on)){m.dataset.on=String(on);m.innerHTML=on?BV_SVG.pause:BV_SVG.play;}m.setAttribute("aria-label",mine&&play?"Pause":"Lecture");}
    if(t){const it=mine&&x&&x.tr[BVP.i];t.textContent=it?(BVP.i+1)+". "+it[1]:"Choisis une piste";}
    if(s){s.disabled=!mine;if(!mine){s.value=0;s.style.setProperty("--p","0%");const tm=np.querySelector(".bv-np-time");if(tm)tm.textContent="0:00";}}
  });
  document.querySelectorAll(".bv-big,.bv-cardplay").forEach(b=>{
    const mine=b.dataset.k===k,i=b.querySelector(".bv-big-i"),l=b.querySelector(".bv-big-l");
    if(i){const on=mine&&play;if(i.dataset.on!==String(on)){i.dataset.on=String(on);i.innerHTML=on?BV_SVG.pause:BV_SVG.play;}}
    if(l)l.textContent=mine&&play?"Pause":(mine&&BVP.i>=0?"Reprendre":"Écouter");
    b.setAttribute("aria-label",(mine&&play?"Mettre en pause":"Écouter")+" la bande originale");
  });
  bvTick();
}

/* ---------- fiche film : carte « Bande originale » ---------- */
function bvCardInner(x){
  const nm=bvName(x),k=esc(x.k);
  return '<section class="card bv-cf" data-bk="'+k+'"><span class="bv-cf-cov">'+bvCover(x,250,{lazy:true})+'</span><div class="bv-cf-t"><p class="eyebrow">Bande originale</p><p class="bv-cf-n">'+esc(bvClean(x.t))+'</p><p class="muted bv-cf-m">'+esc(x.ar||"")+(x.y?" · "+x.y:"")+" · "+x.tr.length+' pistes</p>'+
    '<div class="row"><button type="button" class="btn primary bv-cardplay" data-act="bv-cardplay" data-k="'+k+'" aria-label="Écouter la bande originale"><span class="bv-big-i" aria-hidden="true">'+BV_SVG.play+'</span> <span class="bv-big-l">Écouter</span></button>'+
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
  const out=[];
  for(const x of BOS.l){
    if(out.length>=6)break;
    if(!x._n){const i=bvInfo(x),n0=norm([i.t,i.vo||"",x.t,x.ar||""].join(" "));if(i.t)x._n=n0;else{if(!n0.includes(n.split(" ")[0].slice(0,3)))continue;if(fuzzy(n0,n))out.push({t:bvName(x)+" · bande originale",ar:x.ar||"",h:"#bo-"+x.k,img:bvCv(x.cv,250)});continue;}} /* v112 : texte normalisé gardé (v113 : seulement quand le titre du film est connu) */
    if(!x._n.includes(n.split(" ")[0].slice(0,3)))continue;
    if(fuzzy(x._n,n))out.push({t:bvName(x)+" · bande originale",ar:x.ar||"",h:"#bo-"+x.k,img:bvCv(x.cv,250)});
  }
  return out;
}

/* ---------- page « Bandes originales » ---------- */
function bvFiltered(sansAr){
  const F=BOS.f,q=norm(F.q);
  const l=BOS.l.filter(x=>{
    if(q&&!fuzzy(bvName(x)+" "+x.t+" "+(x.ar||"")+" "+(bvInfo(x).r||""),q))return false;
    if(F.dec&&String(bvDec(x))!==F.dec)return false;
    if(F.reg&&!bvRegOk(x,F.reg))return false;
    if(!sansAr&&F.ar&&x.ar!==F.ar)return false;
    if(F.pv&&x.pv!==1)return false; /* v115 : « avec extraits » (pv=1 dans bo.json : au moins un extrait de 30 s chez Deezer) */
    return true;
  });
  const T=(a,b)=>norm(bvName(a)).localeCompare(norm(bvName(b)),"fr");
  const by={titre:T,annee:(a,b)=>(bvYear(a)||9999)-(bvYear(b)||9999)||T(a,b),compo:(a,b)=>norm(a.ar||"~").localeCompare(norm(b.ar||"~"),"fr")||T(a,b)};
  return l.sort(by[BOS.sort]||T);
}
function bvDrawRes(){
  const box=document.getElementById("bv-res");if(!box||!BOS.l)return;
  bvUnobserve();
  if(bvView()==="compo"){BOS.fi=null;BOS.sel=null;box.innerHTML=bvCompoHTML(bvFiltered(true));bvCompoObserve();bvSync();return;}
  const l=bvFiltered();BOS.fi=l;
  const chip=BOS.f.ar?'<p class="bv-chip">Classeur : <b>'+esc(BOS.f.ar)+'</b><button type="button" data-act="bv-noar" aria-label="Retirer le filtre compositeur">✕</button></p>':'';
  box.innerHTML=chip+'<p class="mono muted bib-count" aria-live="polite">'+l.length+' vinyle'+(l.length>1?'s':'')+'</p>'+
    (l.length?bvRoomHTML(l):'<div class="card"><p>Aucune bande originale ne correspond à ces filtres.</p><div class="row"><button type="button" class="mini" data-act="bv-reset">Réinitialiser les filtres</button></div></div>');
  if(l.length){bvObserve();bvFlowInit();if(BOS.sel&&bvItem(BOS.sel))bvOpen(BOS.sel,null,true);}
  bvSync();
}
function bvViewToggleSync(){document.querySelectorAll(".bv-toggle button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===bvView())));}
function viewBO(key){
  setTab("journal");
  const head=pageHead("Collection","Bandes originales","Les musiques de films, rangées comme des vinyles : tire un disque de l’étagère, pose-le sur la platine, écoute des extraits de 30 secondes.");
  if(!BOS.l){
    if(BOS.err){app().innerHTML=head+'<div class="card"><p>Les bandes originales ne se chargent pas pour l’instant.</p><div class="row"><button type="button" class="btn primary" data-act="bv-retry">Réessayer</button></div></div>';return;}
    app().innerHTML=head+'<div class="card" aria-live="polite"><p>Chargement des vinyles…</p></div>';
    bvLoad().then(()=>{if(bvHere())viewBO(key);});
    return;
  }
  if(!BOS.l.length){app().innerHTML=head+'<div class="card"><p class="lede">Aucune bande originale n’est encore rangée sur l’étagère.</p></div>';return;}
  if(key&&bvLS(BV_VIEW_KEY)==="compo")bvLSset(BV_VIEW_KEY,"etagere");
  const F=BOS.f,opt=(v,l,c)=>'<option value="'+esc(String(v))+'"'+(String(c)===String(v)?" selected":"")+'>'+esc(l)+'</option>';
  const decs=Array.from(new Set(BOS.l.map(bvDec).filter(Boolean))).sort((a,b)=>a-b);
  const cnt={};BOS.l.forEach(x=>{if(x.ar&&!/^various/i.test(x.ar))cnt[x.ar]=(cnt[x.ar]||0)+1;});
  const ars=Object.keys(cnt).sort((a,b)=>a.localeCompare(b,"fr"));
  const view=bvView();BOS.hasPv=BOS.l.some(x=>x.pv===1);
  if(!BOS.hasPv)BOS.f.pv=false;
  /* un vinyle demandé par son adresse reste visible : on lève les filtres s'ils le cachent */
  if(key&&bvItem(key)&&!bvFiltered().includes(bvItem(key))){BOS.f.q="";BOS.f.dec="";BOS.f.reg="";BOS.f.ar="";BOS.f.pv=false;bvFltSave();}
  app().innerHTML=head+
    '<div class="bib-bar"><label class="sr" for="bv-q">Chercher une bande originale</label><input id="bv-q" class="bib-q bv-q" type="search" value="'+esc(F.q)+'" placeholder="Chercher un film, un album, un compositeur…" autocomplete="off">'+
    '<div class="filters jview bib-toggle bv-toggle" role="group" aria-label="Affichage des vinyles">'+[["etagere","Étagère"],["compo","Compositeurs"]].map(o=>'<button type="button" data-act="bv-v" data-v="'+o[0]+'" aria-pressed="'+(view===o[0])+'">'+o[1]+'</button>').join("")+'</div></div>'+
    /* v115 : filtres en haut (recherche, v117 région, décennie, compositeur, avec extraits, tri), mémorisés en sessionStorage */
    '<div class="bv-fb" role="group" aria-label="Filtres des bandes originales">'+
    '<div class="bv-fb-f"><label for="bv-r">Région du film</label><select id="bv-r" data-bvsel="reg">'+bvRegOpts()+'</select></div>'+
    '<div class="bv-fb-f"><label for="bv-d">Décennie du film</label><select id="bv-d" data-bvsel="dec">'+opt("","Toutes",F.dec)+decs.map(d=>opt(d,"Années "+d,F.dec)).join("")+'</select></div>'+
    '<div class="bv-fb-f bv-fb-etagere"><label for="bv-a">Compositeur</label><select id="bv-a" data-bvsel="ar">'+opt("","Tous",F.ar)+ars.map(a=>opt(a,a+(cnt[a]>1?" ("+cnt[a]+")":""),F.ar)).join("")+'</select></div>'+
    '<div class="bv-fb-f bv-fb-etagere"><label for="bv-s">Trier</label><select id="bv-s" data-bvsel="sort">'+opt("titre","Titre du film",BOS.sort)+opt("annee","Année du film",BOS.sort)+opt("compo","Compositeur",BOS.sort)+'</select></div>'+
    '<div class="bv-fb-b">'+(BOS.hasPv?'<button type="button" class="bv-tg" id="bv-pv" data-act="bv-pv" aria-pressed="'+!!F.pv+'">Avec extraits</button>':'')+
    '<button type="button" class="bv-tg bv-fb-rz" id="bv-rz" data-act="bv-reset" hidden>Réinitialiser</button></div></div>'+
    '<div id="bv-res"></div>'+
    '<p class="note bv-credit">Extraits et pochettes fournis par Deezer. '+(BOS.maj?"Données du "+esc(BOS.maj)+".":"")+'</p>';
  /* le disque ne s'ouvre pas tout seul ailleurs que par #bo-<clé> */
  BOS.sel=null;
  bvDrawRes();bvFltSync();
  bvEnsurePlus();
  STOPPERS.push(()=>{clearTimeout(BV_PT);bvUnobserve();});
  if(key){
    if(bvItem(key)){bvOpen(key,null);}
    else toast("Cette bande originale n’est pas dans la collection");
  }
}
CHANGES.push(e=>{
  const s=e.target.closest&&e.target.closest("[data-bvsel]");if(!s)return;
  if(s.dataset.bvsel==="sort")BOS.sort=s.value;else BOS.f[s.dataset.bvsel]=s.value;
  bvFltSave();bvDrawRes();bvFltSync();
});
KEYS.push(e=>{
  if(e.key!=="Escape")return false;
  const sc=document.getElementById("bv-scene");
  if(sc&&!sc.hidden&&!(e.target&&e.target.closest&&e.target.closest("input,textarea,select"))){bvClose(true);return true;}
  return false;
});

ROUTES.bo=()=>viewBO(null);
PATTERNS.push({re:/^bo-([\w-]+)$/,fn:m=>viewBO(m[1])});
