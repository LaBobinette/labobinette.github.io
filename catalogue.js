/* ===== v112 : catalogue quasi exhaustif (films-plus + films-soir) : recherche, fiches légères #tm-<id>, affiches =====
   Chargé à la demande (loupe, bibliothèque, fiche) : jamais au démarrage. */
const CAT={l:null,m:null,loading:false,cbs:[],pd:null,pdLoading:false};
const CAT_IMG="https://image.tmdb.org/t/p/w";

function catGet(url){return fetch(url).then(r=>r.ok?r.json():null).catch(()=>null);}
/* charge films-plus + films-soir (réutilise PLUS / SOIR si déjà là), fusionne, dédoublonne par tm */
function catLoad(cb){
  if(cb){if(CAT.l){cb();return;}CAT.cbs.push(cb);}
  if(CAT.l||CAT.loading)return;CAT.loading=true;
  const P=typeof PLUS!=="undefined"&&PLUS&&PLUS.f?Promise.resolve(PLUS):catGet("films-plus.json");
  const S=typeof SOIR!=="undefined"&&SOIR&&SOIR.f?Promise.resolve(SOIR):catGet("films-soir.json");
  Promise.all([P,S]).then(r=>{
    try{catBuild(r[0],r[1]);}catch(e){console.warn("Catalogue",e);CAT.l=[];CAT.m=new Map();}
  }).finally(()=>{CAT.loading=false;const c=CAT.cbs.splice(0);c.forEach(f=>{try{f();}catch(e){}});});
}
function catBuild(plus,soir){
  const base=new Map();  // tm -> fid des films de la base
  try{FILMS.forEach(f=>{const t=TMDB[f.id];if(t&&+t.id>0)base.set(+t.id,f.id);});}catch(e){}
  const l=[],m=new Map(),nn=s=>s?norm(s):"";
  const add=o=>{
    if(!o.tm||m.has(o.tm))return;
    o.fid=base.get(o.tm)||"";o.n0=norm(o.t);o.n1=[o.vo,o.en].filter(Boolean).map(norm).join(" | ");o.nr=nn(o.r);
    m.set(o.tm,o);if(!o.fid)l.push(o);
  };
  if(soir&&soir.f)soir.f.forEach(f=>{if(!f||!f.t)return;const tm=+(f.tm||f.tmdb)||0;if(!tm)return;
    add({tm:tm,t:String(f.t).replace(/^[“"]|[”"]$/g,""),vo:f.vo||"",en:f.en||"",a:+f.a||null,r:f.r||"",p:f.p||"",g:f.g||"",nv:f.nv||0,pp:f.pp||"",d:f.d||0,ov:f.ov||"",s:f.s||"",nt:f.n||0,c:f.c||null});});
  if(plus&&plus.f)plus.f.forEach(x=>{const tm=+x[0];if(!tm)return;
    add({tm:tm,t:x[1],vo:x[2]||"",en:x[3]||"",a:+x[4]||null,r:x[5]||"",p:x[6]||"",g:x[7]||"",nv:x[8]||0,pp:x[9]||"",d:0,ov:"",s:"",nt:0});});
  CAT.l=l;CAT.m=m;
  /* v112b : index par titre (fr, original, anglais) pour les affiches des films du journal hors base */
  const ti=new Map();m.forEach(o=>{[o.t,o.vo,o.en].filter(Boolean).forEach(t=>{const k=norm(t);if(!k)return;if(!ti.has(k))ti.set(k,[]);ti.get(k).push(o);});});CAT.ti=ti;
}
/* film du catalogue par titre et année (±1 an) */
function catByTitle(t,a){if(!CAT.ti)return null;const l=CAT.ti.get(norm(t));if(!l)return null;a=+a||0;return (a?l.find(o=>o.a&&Math.abs(o.a-a)<=1):null)||(a?null:l.sort((x,y)=>y.nv-x.nv)[0])||null;}
function catIndex(){if(!CAT.l)catLoad();return CAT.l?CAT:null;}
function catFilm(tm){tm=+tm;return CAT.m&&CAT.m.get(tm)||null;}
/* affiche TMDB d'un film du catalogue (null si inconnu) ; taille : 92, 185, 342, 500 */
function tmPoster(tm,taille){
  const o=catFilm(tm);if(!o||!o.pp)return null;
  return CAT_IMG+(taille||342)+o.pp;
}
function catPhotoOk(p){return typeof p==="string"&&/^\/[\w\-]{5,60}\.(jpg|jpeg|png|webp)$/.test(p);}
function catImg(p,taille){return catPhotoOk(p)?CAT_IMG+(taille||342)+p:null;}

/* ---------- recherche (loupe, recherche de la page d'accueil) ---------- */
function catSearch(q,exclude,max){
  const idx=catIndex();if(!idx)return [];
  const n=norm(q);if(n.length<2)return [];
  max=max||30;const t0=performance.now(),res=[],L=idx.l;
  const w0=n.split(" ")[0];
  for(let i=0;i<L.length;i++){
    const o=L[i],t=o.n0,k=t.indexOf(n);let sc=-1;
    if(k>=0)sc=k===0?(t.length===n.length?0:1):(t.charCodeAt(k-1)===32?2:3);
    else if(o.n1&&o.n1.indexOf(n)>=0)sc=3.5;
    else if(n.length>=4&&o.nr&&o.nr.indexOf(n)>=0)sc=5;
    if(sc>=0){if(exclude&&exclude.has(t))continue;res.push([sc,o]);}
  }
  /* repli tolérant (fautes de frappe) seulement s'il y a peu de résultats, avec un budget de temps */
  if(res.length<8&&n.length>=4){
    const got=new Set(res.map(r=>r[1])),k1=w0.slice(0,2),k2=w0.slice(1,3);
    for(let i=0;i<L.length;i++){
      const o=L[i];if(got.has(o))continue;
      if(!(o.n0.includes(k1)||o.n0.includes(k2)))continue;
      if(fuzzy(o.n0,n)){if(exclude&&exclude.has(o.n0))continue;res.push([6,o]);}
      if((i&255)===0&&performance.now()-t0>14)break;
    }
  }
  res.sort((a,b)=>a[0]-b[0]||(b[1].nv||0)-(a[1].nv||0));
  return res.slice(0,max).map(r=>r[1]);
}
/* entrées pour la loupe */
function catSearchItems(q,exclude){
  return catSearch(q,exclude,30).map(o=>({t:o.t,a:o.a,r:o.r,h:"#tm-"+o.tm,img:o.pp?CAT_IMG+"92"+o.pp:null,sc:9,cat:1}));
}
function catCount(){return CAT.l?CAT.l.length:0;}
/* items « accueil » (hbFilter) : mêmes champs que filmItems pour les filtres décennie / genre / pays */
function catCell(o){
  const im=(typeof apxImg==="function"&&apxImg("tm"+o.tm,185))||(o.pp?CAT_IMG+"185"+o.pp:"");/* v115 : affiche choisie */
  return '<div class="po-wrap"><a class="poster'+(im?" real":"")+'" href="#tm-'+o.tm+'" style="'+(typeof grad==="function"&&typeof hashKey==="function"?grad(hashKey("tm"+o.tm)):"")+'" aria-label="'+esc(o.t)+'">'+
    (im?'<img loading="lazy" decoding="async" src="'+im+'" alt="" loading="lazy" onerror="this.style.display=\'none\';this.parentNode.classList.remove(\'real\')">':'')+
    '<span class="po-t">'+esc(o.t)+'</span><span class="po-y">'+(o.a||"")+'</span></a></div>';
}

/* ---------- détails (durée, plateformes, résumé) pour les films de films-plus ---------- */
function catDetails(cb){
  if(typeof PLUSD!=="undefined"&&PLUSD&&PLUSD.d){CAT.pd=PLUSD;}
  if(CAT.pd){cb();return;}
  if(CAT.pdLoading)return;CAT.pdLoading=true;
  catGet("films-plus-details.json").then(j=>{if(j&&j.d)CAT.pd=j;}).finally(()=>{CAT.pdLoading=false;cb();});
}
function catFull(o){
  if(!o)return o;
  const D=CAT.pd&&CAT.pd.d&&CAT.pd.d[o.tm];
  if(D&&!o.ov&&!o.s&&!o.d){o.d=D[0]||0;o.s=D[1]||"";o.ov=D[2]||"";}
  return o;
}

/* ---------- fiche légère #tm-<id> ---------- */
function viewTm(tm){
  setTab("journal");
  tm=+tm;
  /* v112 : film de la base → sa fiche complète */
  if(typeof TMDB!=="undefined"){const fid=Object.keys(TMDB).find(k=>TMDB[k]&&TMDB[k].id===tm);if(fid&&typeof filmById==="function"&&filmById(fid)){location.replace("#film-"+fid);return;}}
  const idx=catIndex();
  if(!idx){app().innerHTML='<p class="muted">Chargement du catalogue…</p>';catLoad(()=>{if(location.hash==="#tm-"+tm)viewTm(tm);});return;}
  const o=catFilm(tm);
  if(!o){app().innerHTML='<div class="card"><p>Ce film n’est pas dans le catalogue.</p><a class="btn" href="#films">Tous les films</a> <a class="mini" href="https://www.themoviedb.org/movie/'+tm+'" target="_blank" rel="noopener">Voir sur TMDB</a></div>';return;}
  if(o.fid){location.replace("#film-"+o.fid);return;}
  catFull(o);
  if(!CAT.pd)catDetails(()=>{if(location.hash==="#tm-"+tm)viewTm(tm);});
  const im=(typeof apxImg==="function"&&apxImg("tm"+tm,500))||(o.pp?CAT_IMG+"500"+o.pp:""),bg=o.pp?CAT_IMG+"780"+o.pp:"";
  const pays=o.p&&typeof paysNom==="function"?paysNom(o.p):"";
  const svc=o.s&&typeof dispoParse==="function"?dispoParse(o.s):null;
  const meta=[o.a||"",o.d?o.d+" min":"",pays,o.g].filter(Boolean).map(esc).join(" · ");
  const ta=esc(o.t).replace(/"/g,"&quot;");
  app().innerHTML=
    '<section class="filmhero cat-hero" style="'+(typeof grad==="function"&&typeof hashKey==="function"?grad(hashKey("tm"+tm)):"")+'">'+
    (bg?'<img decoding="async" fetchpriority="high" class="fh-img cat-bg" src="'+bg+'" alt="" onerror="this.style.display=\'none\'">':'')+'<div class="fh-shade"></div>'+
    '<div class="fh-in"><a class="poster big'+(im?" real":"")+'" href="https://www.themoviedb.org/movie/'+tm+'" target="_blank" rel="noopener" aria-label="Fiche TMDB de '+ta+'" style="'+(typeof grad==="function"&&typeof hashKey==="function"?grad(hashKey("tm"+tm)):"")+'">'+
      (im?'<img decoding="async" src="'+im+'" alt="" onerror="this.style.display=\'none\';this.parentNode.classList.remove(\'real\')">':'')+'<span class="po-t">'+esc(o.t)+'</span><span class="po-y">'+(o.a||"")+'</span></a>'+
    '<div class="fh-txt"><span class="chip">Catalogue</span><h1>'+esc(o.t)+'</h1>'+
    ((o.vo&&norm(o.vo)!==norm(o.t))||(o.en&&norm(o.en)!==norm(o.t))?'<p class="fh-vo">'+esc((o.vo&&norm(o.vo)!==norm(o.t))?o.vo:o.en)+'</p>':'')+
    '<p class="mono">'+meta+'</p>'+(o.r?'<p>De '+esc(o.r)+'</p>':'')+
    (o.nt&&o.nv?'<p class="fh-mine mono">TMDB : '+(+o.nt).toFixed(1).replace(".",",")+' / 10 · '+(+o.nv).toLocaleString("fr-FR")+' votes</p>':(o.nv?'<p class="fh-mine mono">'+(+o.nv).toLocaleString("fr-FR")+' votes sur TMDB</p>':''))+
    '<div class="row"><button class="btn primary" data-act="jfilm-log" data-t="'+ta+'" data-a="'+(o.a||"")+'">Noter au journal</button>'+(typeof watchBtn==="function"?watchBtn(o.t,o.a):"")+
    (typeof bibPreselect==="function"?'<button class="mini light" data-act="tm-biblio" data-tm="'+tm+'">+ Ma bibliothèque</button>':'')+(typeof apxBtn==="function"?apxBtn("tm"+tm,{tm:tm,t:o.t,a:o.a,alt:typeof jslug==="function"?jslug(o.t,o.a):"",has:!!im}):'')+'</div></div></div></section>'+/* v115 : Changer l’affiche */
    (o.ov?'<section class="card"><p class="eyebrow">Résumé</p><p>'+esc(o.ov)+'</p></section>':'')+
    (o.c&&o.c.length?'<section class="card"><p class="eyebrow">Distribution</p><p>'+o.c.map(esc).join(", ")+'</p></section>':'')+
    (svc&&typeof dispoCard==="function"?dispoCard(svc,o.t):'')+
    '<section class="card"><p class="eyebrow">En savoir plus</p><p class="muted">Ce film n’a pas encore de fiche complète sur le site. Le projectionniste peut te raconter son histoire.</p><div class="row"><a class="btn" href="#projectionniste" data-act="jfilm-ask" data-t="'+ta+'" data-a="'+(o.a||"")+'">Demander au projectionniste</a>'+
    '<a class="mini" href="https://www.justwatch.com/fr/recherche?q='+encodeURIComponent(o.t)+'" target="_blank" rel="noopener">Où le voir</a>'+
    '<a class="mini" href="https://www.themoviedb.org/movie/'+tm+'" target="_blank" rel="noopener">Fiche TMDB</a></div></section>'+
    (typeof boCardHTML==="function"?boCardHTML("tm"+tm):'')+
    '<div class="row"><a class="back" href="#films">← Tous les films</a></div>';
}
ACTS["tm-biblio"]=el=>{const o=catFilm(el.dataset.tm);if(o&&typeof bibPreselect==="function")bibPreselect({fid:"",t:o.t,a:o.a,r:o.r||"",tm:o.tm});};
PATTERNS.push({re:/^tm-(\d+)$/,fn:m=>viewTm(m[1])});
