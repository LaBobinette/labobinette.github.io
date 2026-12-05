"use strict";
/* ===================== Mon classement (v65, « Ai-je vu ce film ? » en v68) =====================
   Classement précis des films préférés : note sur 5 à trois décimales (4,889). L'ordre du tableau RK.items est le classement,
   et les notes y sont toujours décroissantes (un film déplacé reçoit la note du milieu entre ses voisins).
   Catalogue de recherche : FILMS (240) + films-soir.json (~6 600) + films-plus.json (outils-catalogue.js : films célèbres du monde,
   titres français, originaux et anglais) + affiches/<slug> (films des journaux de tous) + journal ; sinon recherche étendue par Claude (sample).
   Ajout : note directe ou placement par duels (insertion dichotomique) ; face-à-face pour affiner ; glisser-déposer (poignée ⋮⋮).
   Import : journal (films notés) ou CSV Letterboxd (liste avec Position, ou ratings.csv). Export CSV, copie texte, envoi à un ami.
   Stockage : data/users/<uid>/rank-meta {chunks,size,title,pub,maj,snapD} + rank-<i> {items} (300 par paquet), localStorage bobine-classement-v1.
   item = {k slug, t, a, n, vo, en, r, p, tm, fid, c commentaire, ia trouvé par Claude, d date d'ajout, pr rang à la dernière photo}.
   Profil public : profils.rk = 10 premiers [titre, année, note]. Affiches manquantes : demandées par affSync (affiches.js) avec l'id TMDB. */
const RK={items:[],size:100,title:"",pub:true,maj:"",snapD:"",bg:""};
const RKKEY="bobine-classement-v1",RKCH=300;
let RKREF=null,RKTIMER=0,rkChain=Promise.resolve(),PLUS=null,plusLoading=false,RKCAT=null,RKTM=null;
const RKG={view:"grid",q:"",dec:"",nt:"",reserve:false,res:[],aq:"",ext:null,ed:null,ins:null,duel:null,del:null,flash:null,modal:null};

/* ---------- outils ---------- */
const r3=n=>Math.round(Math.max(0,Math.min(5,+n||0))*1000)/1000;
const rkFmt=n=>r3(n).toFixed(3).replace(".",",");
function rkStars(n,cls){const p=r3(n)/5*100;return '<span class="rk-stars'+(cls?" "+cls:"")+'" role="img" aria-label="'+rkFmt(n)+' sur 5"><span class="rk-s0">★★★★★</span><span class="rk-s1" style="width:'+p.toFixed(2)+'%">★★★★★</span></span>';}
function rkKey(t,a){return jslug(t,a);}
function rkClean(x){
  if(!x||typeof x.t!=="string"||!x.t.trim())return null;
  const o={k:String(x.k||rkKey(x.t,x.a)).slice(0,200),t:String(x.t).slice(0,150),a:+x.a||null,n:r3(x.n)};
  ["vo","en","r","p","d"].forEach(f=>{if(x[f])o[f]=String(x[f]).slice(0,150);});
  if(+x.tm>0)o.tm=+x.tm;if(typeof x.fid==="string"&&x.fid)o.fid=x.fid.slice(0,60);if(x.c)o.c=String(x.c).slice(0,300);if(x.ia)o.ia=1;if(x.au)o.au=1;if(+x.pr>0)o.pr=+x.pr;
  return o;
}
function rkSort(){RK.items.sort((a,b)=>b.n-a.n);}
function rkIdx(k){return RK.items.findIndex(x=>x.k===k);}
function rkHas(o){const k=o.k||rkKey(o.t,o.a);return RK.items.findIndex(x=>x.k===k||(o.tm&&x.tm===o.tm)||(o.fid&&x.fid===o.fid));}
/* note entre deux voisins (a au-dessus, b en dessous) */
function rkBetween(a,b){
  if(a&&b)return r3((a.n+b.n)/2);
  if(b)return r3(b.n>=5?5:Math.max(b.n+0.001,b.n+Math.min(0.1,(5-b.n)/2)));
  if(a)return r3(a.n<=0?0:Math.min(a.n-0.001,a.n-Math.min(0.1,a.n/2)));
  return 4;
}
function rkJournal(x){
  const k=norm(x.t),vo=x.vo?norm(x.vo):null,en=x.en?norm(x.en):null;
  return JOURNAL.entries.filter(e=>(x.fid&&e.fid===x.fid)||((norm(e.t)===k||(vo&&norm(e.t)===vo)||(en&&norm(e.t)===en))&&(!x.a||!e.a||Math.abs(e.a-x.a)<=1)));
}
function rkJAvg(x){const r=rkJournal(x).filter(e=>e.r);return r.length?r.reduce((s,e)=>s+(+e.r),0)/r.length:0;}

/* ---------- stockage ---------- */
function rkLocal(){try{localStorage.setItem(RKKEY,JSON.stringify(RK));}catch(e){}}
(function(){try{const j=JSON.parse(localStorage.getItem(RKKEY)||"null");if(j&&Array.isArray(j.items)){Object.assign(RK,j);RK.items=RK.items.map(rkClean).filter(Boolean);}}catch(e){}})();
DBREADY.push(async(db,uid)=>{
  try{
    const m=await db.doc("data/users/"+uid+"/rank-meta").get();
    let remote=null;
    if(m.exists){
      const d=m.data()||{};remote={size:+d.size||0,title:String(d.title||""),pub:d.pub!==false,maj:String(d.maj||""),snapD:String(d.snapD||""),bg:typeof d.bg==="string"?d.bg.slice(0,200):"",rv:+d.rv||0,items:[]};
      for(let i=0;i<(+d.chunks||0);i++){const c=await db.doc("data/users/"+uid+"/rank-"+i).get();if(c.exists&&Array.isArray(c.data().items))remote.items=remote.items.concat(c.data().items);}
    }
    RKREF={db:db,uid:uid,last:{}};
    try{const sv=await db.doc("data/users/"+uid+"/rank-seen").get();if(sv.exists)rkSvMerge(sv.data()||{});}catch(e){}
    if(remote&&remote.maj>String(RK.maj||"")){Object.assign(RK,remote);RK.items=RK.items.map(rkClean).filter(Boolean);rkSort();rkLocal();if(location.hash.startsWith("#mon-classement"))softRoute();}
    else if(RK.items.length&&(!remote||String(RK.maj)>remote.maj))rkWrite();
    /* v91 : une seule fois, les films importés jamais placés par duels retournent dans la pile */
    if((RK.rv||0)<91){RK.rv=91;const n=rkUnimport();if(n){rkSave();toast(n+" film"+(n>1?"s importés":" importé")+" remis dans ta pile à placer par duels");}else rkLocal();if(location.hash.startsWith("#mon-classement"))softRoute();}
  }catch(e){console.warn("Classement",e);}
});
function rkSave(){
  RK.maj=new Date().toISOString();rkLocal();
  clearTimeout(RKTIMER);RKTIMER=setTimeout(rkWrite,900);
  if(typeof affSyncSoon==="function")affSyncSoon();
  if(typeof syncProfile==="function")syncProfile();
}
function rkWrite(){
  const r=RKREF;if(!r)return;
  const ch=[];for(let i=0;i<RK.items.length;i+=RKCH)ch.push(RK.items.slice(i,i+RKCH));
  const jobs=[];
  ch.forEach((c,i)=>{const b=JSON.stringify(c);if(r.last[i]!==b){r.last[i]=b;jobs.push(()=>r.db.doc("data/users/"+r.uid+"/rank-"+i).set({items:JSON.parse(b)}));}});
  const mb=JSON.stringify({chunks:ch.length,size:RK.size,title:RK.title||"",pub:!!RK.pub,maj:RK.maj,snapD:RK.snapD||"",bg:RK.bg||"",rv:RK.rv||0});
  if(r.last.meta!==mb){r.last.meta=mb;jobs.push(()=>r.db.doc("data/users/"+r.uid+"/rank-meta").set(JSON.parse(mb)));}
  const sb=JSON.stringify(RK.sv||{});
  if(r.last.sv!==sb){r.last.sv=sb;jobs.push(()=>r.db.doc("data/users/"+r.uid+"/rank-seen").set(JSON.parse(sb)));}
  jobs.forEach(j=>{rkChain=rkChain.then(j).catch(e=>{console.warn("Classement non enregistré",e);r.last={};});});
}
/* photo du classement une fois par semaine : sert aux flèches ▲ ▼ (évolution depuis la dernière photo) */
function rkSnap(){
  const t=todayStr();
  if(RK.snapD&&(new Date(t)-new Date(RK.snapD))/864e5<7)return;
  RK.items.forEach((x,i)=>{x.pr=i+1;});RK.snapD=t;rkLocal();clearTimeout(RKTIMER);RKTIMER=setTimeout(rkWrite,900);
}
/* pour le profil public et les demandes d'affiches */
function rkPublic(){return RK.pub?RK.items.slice(0,10).map(x=>[String(x.t).slice(0,120),+x.a||0,x.n]):[];}
function rkAffWanted(){return RK.items.filter(x=>!x.fid&&!rkImg(x)).map(x=>[x.k,x.t,x.a,x.tm||0]);}

/* ---------- catalogue ---------- */
function rkLoadPlus(){
  if(PLUS||plusLoading)return;plusLoading=true;
  fetch("films-plus.json").then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.f)){PLUS=j;RKCAT=null;if(RKG.aq)rkResDraw();rkCatCount();if(location.hash==="#filmdusoir"&&typeof viewFilmDuSoir==="function")viewFilmDuSoir();if(RKG.modal==="seen"&&RKG.sv&&RKG.sv.deck.length<10){rkSvFill();rkSvDraw();}}}).catch(()=>{}).finally(()=>{plusLoading=false;});
}
function rkCatalog(){
  const na=Object.keys(AFF).length;
  if(RKCAT&&RKCAT.soir===!!SOIR&&RKCAT.plus===!!PLUS&&RKCAT.aff===na&&RKCAT.j===JOURNAL.entries.length)return RKCAT.l;
  const l=[],tms=new Set(),ks=new Set(),m=new Map();
  const push=o=>{
    if(!o.t)return;o.a=+o.a||null;
    if(o.tm&&tms.has(+o.tm))return;const k=norm(o.t)+"|"+(o.a||"");if(ks.has(k))return;
    if(o.tm)tms.add(+o.tm);ks.add(k);[o.vo,o.en].forEach(x=>{if(x)ks.add(norm(x)+"|"+(o.a||""));});
    o.s=[o.t,o.vo,o.en].filter(Boolean).map(norm);o.rn=o.r?norm(o.r):"";l.push(o);o.s.forEach(s=>{if(!m.has(s+"|"+(o.a||"")))m.set(s+"|"+(o.a||""),o);if(!m.has(s))m.set(s,o);});
  };
  FILMS.forEach(f=>push({t:f.t,vo:f.vo,en:(f.al||[])[0],a:f.a,r:f.r,p:f.p,fid:f.id,tm:TMDB[f.id]&&TMDB[f.id].id,nv:f.nv||30000,src:"site"}));
  if(SOIR)SOIR.f.forEach(f=>push({t:f.t,vo:f.vo,en:f.en,a:f.a,r:f.r,p:f.p,tm:f.tm,nv:f.nv||200,g:f.g,ov:f.ov,c:f.c,src:"soir"}));
  if(PLUS)PLUS.f.forEach(x=>push({tm:x[0],t:x[1],vo:x[2]||"",en:x[3]||"",a:x[4],r:x[5]||"",p:x[6]||"",g:x[7]||"",nv:x[8]||0,src:"plus"}));
  Object.keys(AFF).forEach(sl=>{const x=AFF[sl],m=sl.match(/-(\d{4})$/);if(x&&x.t)push({k:sl,t:x.t,a:m?+m[1]:null,tm:x.tm,nv:40,src:"aff"});});
  JOURNAL.entries.forEach(e=>push({t:e.t,a:e.a,nv:20,src:"journal"}));
  RKCAT={l:l,m:m,soir:!!SOIR,plus:!!PLUS,aff:na,j:JOURNAL.entries.length};RKTM=null;
  return l;
}
function rkFind(t,a){rkCatalog();const m=RKCAT.m,n=norm(t);a=+a||0;return (a&&(m.get(n+"|"+a)||m.get(n+"|"+(a-1))||m.get(n+"|"+(a+1))))||(!a?m.get(n):null)||null;}
function rkCatCount(){const e=document.getElementById("rk-catn");if(e)e.textContent=rkCatalog().length.toLocaleString("fr-FR");}
function rkSearch(q){
  q=String(q||"").trim();
  let y=null;const ym=q.match(/(?:^|\s)\(?(18[89]\d|19\d\d|20\d\d)\)?$/);if(ym){y=+ym[1];q=q.slice(0,ym.index).trim();}
  const n=norm(q);if(n.length<2)return [];
  const L=rkCatalog(),hit=[];
  for(const o of L){
    let sc=0;
    for(const s of o.s){if(s===n){sc=100;break;}if(s.startsWith(n))sc=Math.max(sc,70);else if(n.length>=3&&s.includes(n))sc=Math.max(sc,45);}
    if(!sc&&n.length>=4&&o.rn&&o.rn.includes(n))sc=35;
    if(!sc)continue;
    if(y){if(!o.a||Math.abs(o.a-y)>1)continue;sc+=o.a===y?25:10;}
    hit.push([sc+Math.log10(1+(o.nv||0))*5,o]);
  }
  if(hit.length<6&&n.length>=4){
    const got=new Set(hit.map(h=>h[1]));
    for(const o of L){if(got.has(o))continue;if(y&&(!o.a||Math.abs(o.a-y)>1))continue;if(o.s.some(s=>fuzzy(s,n)))hit.push([20+Math.log10(1+(o.nv||0))*5,o]);if(hit.length>40)break;}
  }
  return hit.sort((a,b)=>b[0]-a[0]).slice(0,10).map(h=>h[1]);
}
/* image : celle de l'utilisateur, la fiche du site, ou l'affiche TMDB demandée pour les journaux (affiches/<slug>) */
function rkAffTm(tm){
  if(!tm)return null;
  if(!RKTM){RKTM={};Object.keys(AFF).forEach(sl=>{const x=AFF[sl];if(x&&x.tm)RKTM[x.tm]=sl;});}
  const sl=RKTM[tm];return sl?affP(sl):null;
}
function rkFilm(x){if(x.fid){const f=filmById(x.fid);if(f)return f;}return findFilmByTitle(x.t,x.a)||(x.vo?findFilmByTitle(x.vo,x.a):null);}
function rkImg(x){const f=rkFilm(x);if(f){const u=posterImg(f.id);if(u)return u;}const k=x.k||rkKey(x.t,x.a);return userImg("j-"+k)||(typeof affP==="function"?affP(k):null)||rkAffTm(x.tm);}
function rkBack(x){const f=rkFilm(x);if(f){const t=TMDB[f.id];if(t&&t.b)return t.b;}const k=x.k||rkKey(x.t,x.a);return (typeof affB==="function"?affB(k):null)||rkImg(x);}
function rkPo(x,cls){
  const im=rkImg(x),k=x.k||rkKey(x.t,x.a);
  return '<span class="rk-po'+(im?' real':'')+(cls?' '+cls:'')+'" style="'+grad(x.p&&CATS[x.p]?x.p:hashKey(k))+'">'+(im?'<img loading="lazy" decoding="async" src="'+esc(im)+'" alt="" loading="lazy" draggable="false">':'<span class="rk-po-t">'+esc(x.t)+'</span><span class="rk-po-y">'+(x.a||"")+'</span>')+'</span>';
}
function rkHref(x){const f=rkFilm(x);if(f)return "#film-"+f.id;if(rkJournal(x).length)return "#jfilm-"+rkKey(rkJournal(x)[0].t,rkJournal(x)[0].a);return x.tm?"https://www.themoviedb.org/movie/"+x.tm:"";}
function rkSub(x){return [x.vo&&norm(x.vo)!==norm(x.t)?'<em>'+esc(x.vo)+'</em>':'',x.en&&norm(x.en)!==norm(x.t)&&(!x.vo||norm(x.en)!==norm(x.vo))?esc(x.en):'',x.a||'',x.r?esc(x.r):''].filter(Boolean).join(' · ');}

/* ---------- page ---------- */
const RK_TIERS=[[1,10,"Le top 10"],[11,25,"De 11 à 25"],[26,50,"De 26 à 50"],[51,100,"De 51 à 100"],[101,250,"De 101 à 250"],[251,500,"De 251 à 500"],[501,1e9,"Au-delà de 500"]];
const RK_SIZES=[[100,"Top 100"],[250,"Top 250"],[500,"Top 500"],[0,"Tous"]];
function rkDelta(x,i){
  if(!x.pr)return RK.snapD&&x.d&&x.d>=RK.snapD?'<span class="rk-dl nw" title="Nouveau depuis la dernière photo du classement">nouveau</span>':'';
  const d=x.pr-(i+1);return d?'<span class="rk-dl '+(d>0?'up':'dn')+'" title="'+(d>0?"Gagne ":"Perd ")+Math.abs(d)+' place'+(Math.abs(d)>1?"s":"")+' depuis le '+frDate(RK.snapD)+'">'+(d>0?'▲':'▼')+Math.abs(d)+'</span>':'';
}
function rkTile(x,i,drag){
  return '<li class="rk-it'+(RKG.flash===x.k?' flash':'')+'" data-i="'+i+'" data-k="'+esc(x.k)+'">'+
    '<button class="rk-card" data-act="rk-open" data-i="'+i+'" aria-label="'+esc((i+1)+". "+x.t)+'">'+rkPo(x)+(x.ia&&!rkImg(x)?'<span class="rk-ia" title="Trouvé par la recherche étendue : affiche demandée">◌</span>':'')+'</button>'+
    '<div class="rk-cap"><span class="rk-rank">'+(i+1)+'</span>'+rkDelta(x,i)+'<button class="rk-n" data-act="rk-ed" data-i="'+i+'" title="Modifier la note">'+rkFmt(x.n)+'</button></div>'+rkStars(x.n)+
    (drag?'<span class="rk-drag" data-i="'+i+'" title="Glisser pour déplacer" aria-hidden="true"><svg viewBox="0 0 10 16"><circle cx="3" cy="3" r="1.4"/><circle cx="7" cy="3" r="1.4"/><circle cx="3" cy="8" r="1.4"/><circle cx="7" cy="8" r="1.4"/><circle cx="3" cy="13" r="1.4"/><circle cx="7" cy="13" r="1.4"/></svg></span>':'')+'</li>';
}
function rkRow(x,i,drag){
  return '<li class="rk-it rk-row'+(RKG.flash===x.k?' flash':'')+'" data-i="'+i+'" data-k="'+esc(x.k)+'">'+
    (drag?'<span class="rk-drag" data-i="'+i+'" title="Glisser pour déplacer" aria-hidden="true"><svg viewBox="0 0 10 16"><circle cx="3" cy="3" r="1.4"/><circle cx="7" cy="3" r="1.4"/><circle cx="3" cy="8" r="1.4"/><circle cx="7" cy="8" r="1.4"/><circle cx="3" cy="13" r="1.4"/><circle cx="7" cy="13" r="1.4"/></svg></span>':'<span></span>')+
    '<span class="rk-rank">'+(i+1)+'</span>'+
    '<button class="rk-card" data-act="rk-open" data-i="'+i+'" aria-label="'+esc(x.t)+'">'+rkPo(x,"sm")+'</button>'+
    '<div class="rk-rt"><button class="rk-tl" data-act="rk-open" data-i="'+i+'">'+esc(x.t)+'</button><small>'+rkSub(x)+'</small>'+(x.c?'<small class="rk-cm">« '+esc(x.c)+' »</small>':'')+'</div>'+
    '<div class="rk-rs">'+rkDelta(x,i)+rkStars(x.n)+'<button class="rk-n" data-act="rk-ed" data-i="'+i+'" title="Modifier la note">'+rkFmt(x.n)+'</button></div>'+
    '<div class="rk-mv">'+(drag?'<button class="mini" data-act="rk-mv" data-i="'+i+'" data-d="-1" aria-label="Monter"'+(i?'':' disabled')+'>↑</button><button class="mini" data-act="rk-mv" data-i="'+i+'" data-d="1" aria-label="Descendre"'+(i<RK.items.length-1?'':' disabled')+'>↓</button>':'')+'</div></li>';
}
function rkVisible(){
  const q=norm(RKG.q),dec=RKG.dec,nt=RKG.nt?RKG.nt.split("-").map(Number):null;
  return RK.items.map((x,i)=>[x,i]).filter(([x])=>(!q||[x.t,x.vo,x.en,x.r].some(s=>s&&norm(s).includes(q)))&&(!dec||(x.a&&String(Math.floor(x.a/10)*10)===dec))&&(!nt||(x.n>=nt[0]&&x.n<nt[1])));
}
function rkListHTML(){
  const all=rkVisible(),size=RK.size||0,filt=!!(RKG.q||RKG.dec||RKG.nt),drag=!filt;
  const inTop=size?all.filter(([,i])=>i<size):all,res=size?all.filter(([,i])=>i>=size):[];
  const one=([x,i])=>RKG.view==="list"?rkRow(x,i,drag):rkTile(x,i,drag);
  const cls='rk-'+(RKG.view==="list"?"rows":"grid");
  let h="";
  if(filt)h+='<ol class="'+cls+'">'+inTop.map(one).join("")+'</ol>'+(inTop.length?'':'<p class="muted">Aucun film ne correspond.</p>');
  else RK_TIERS.forEach(([a,b,l])=>{const part=inTop.filter(([,i])=>i+1>=a&&i+1<=b);if(part.length)h+='<h3 class="rk-tier"><span>'+l+'</span><small>'+part.length+' film'+(part.length>1?"s":"")+'</small></h3><ol class="'+cls+'" start="'+a+'">'+part.map(one).join("")+'</ol>';});
  if(res.length)h+='<section class="rk-res"><button class="rk-res-h" data-act="rk-reserve" aria-expanded="'+RKG.reserve+'"><b>Hors classement</b><small>'+res.length+' film'+(res.length>1?"s":"")+' au-delà du '+(RK_SIZES.find(s=>s[0]===size)||[0,"top"])[1].toLowerCase()+'</small><span>'+(RKG.reserve?"Masquer":"Afficher")+'</span></button>'+(RKG.reserve?'<ol class="'+cls+'">'+res.map(one).join("")+'</ol>':'')+'</section>';
  return h;
}
function rkStatsHTML(){
  const I=RK.items;if(I.length<3)return '<p class="muted">Les statistiques apparaissent à partir de 3 films.</p>';
  const ns=I.map(x=>x.n),avg=ns.reduce((a,b)=>a+b,0)/ns.length,med=ns.slice().sort((a,b)=>a-b)[Math.floor(ns.length/2)];
  const bins=[0,0,0,0,0,0,0,0,0,0];ns.forEach(n=>{bins[Math.min(9,Math.floor(n*2))]++;});const bm=Math.max(...bins,1);
  const dec={};I.forEach(x=>{if(x.a){const d=Math.floor(x.a/10)*10;dec[d]=(dec[d]||0)+1;}});const dk=Object.keys(dec).sort(),dm=Math.max(...Object.values(dec),1);
  const rs={};I.forEach((x,i)=>{if(!x.r)return;x.r.split(" et ").forEach(r=>{(rs[r]=rs[r]||{n:0,s:0,b:i+1}).n++;rs[r].s+=x.n;});});
  const tr=Object.keys(rs).filter(r=>rs[r].n>1).sort((a,b)=>rs[b].n-rs[a].n||rs[b].s-rs[a].s).slice(0,5);
  return '<div class="rk-kpis"><div><b>'+rkFmt(avg)+'</b><small>moyenne</small></div><div><b>'+rkFmt(med)+'</b><small>médiane</small></div><div><b>'+rkFmt(I[0].n)+'</b><small>la plus haute</small></div></div>'+
    '<p class="rk-sh">Répartition des notes</p><div class="rk-hist">'+bins.map((b,k)=>'<span title="'+(k/2).toString().replace(".",",")+' à '+((k+1)/2).toString().replace(".",",")+' : '+b+' film'+(b>1?"s":"")+'"><i style="height:'+Math.round(b/bm*100)+'%"></i></span>').join("")+'</div><div class="rk-hx"><small>0</small><small>2,5</small><small>5</small></div>'+
    (dk.length?'<p class="rk-sh">Par décennie</p><div class="rk-bars">'+dk.map(d=>'<button data-act="rk-dec" data-v="'+d+'"><span>'+String(d).slice(2)+'s</span><i style="width:'+Math.round(dec[d]/dm*100)+'%"></i><b>'+dec[d]+'</b></button>').join("")+'</div>':'')+
    (tr.length?'<p class="rk-sh">Cinéastes les plus présents</p><ul class="rk-rl">'+tr.map(r=>'<li><span>'+esc(r)+'</span><small>'+rs[r].n+' films · '+rkFmt(rs[r].s/rs[r].n)+' de moyenne · meilleur : n° '+rs[r].b+'</small></li>').join("")+'</ul>':'');
}
function viewRank(){
  setTab("journal");if(!SOIR){loadSoir();let n=0;const iv=setInterval(()=>{if(SOIR||++n>40){clearInterval(iv);rkCatCount();if(RKG.aq)rkResDraw();}},300);}rkLoadPlus();if(RK.items.length)rkSnap();
  const I=RK.items,N=I.length,size=RK.size||0,top=I[0];
  const bg=rkBgUrl(),jn=rkJImportList("all").length;
  const goal=size?'<div class="rk-goal"><div><b>'+Math.min(N,size)+' / '+size+'</b><small>films dans ton '+(RK_SIZES.find(s=>s[0]===size)||[0,"top"])[1].toLowerCase()+'</small></div><span class="rk-gbar"><i style="width:'+Math.min(100,N/size*100)+'%"></i></span></div>':'<div class="rk-goal"><div><b>'+N+'</b><small>films classés</small></div></div>';
  app().innerHTML=jTabs("cl")+
    '<section class="rk-hero'+(bg?'':' none')+'"'+(bg?' style="background-image:url('+esc(bg)+')"':'')+'><div class="rk-hero-in"><p class="eyebrow">Mon classement'+(top?' · n° 1 : '+esc(top.t):'')+'</p>'+
      '<h1><button class="rk-title" data-act="rk-title" title="Renommer">'+esc(RK.title||"Mes films préférés")+'</button></h1>'+
      '<p class="rk-lede">Note chaque film sur 5 avec trois décimales, place-le par duels, affine par face-à-face. Tu obtiens un classement précis, film par film.</p>'+goal+'</div></section>'+
    '<div class="rk-layout"><div class="rk-main">'+
      '<div class="rk-add"><label for="rk-q" class="sr">Ajouter un film</label><span class="rk-add-ic" aria-hidden="true">+</span><input id="rk-q" type="search" autocomplete="off" placeholder="Ajouter un film : titre français, anglais ou original, cinéaste, année…" value="'+esc(RKG.aq)+'"><div id="rk-res" class="rk-drop"></div></div>'+
      '<p class="rk-cat">Recherche parmi <b id="rk-catn">'+rkCatalog().length.toLocaleString("fr-FR")+'</b> films (fiches du site, base du Film du soir, grands films du monde, journaux des membres). Pas trouvé ? Claude peut chercher pour toi.</p>'+
      (N?'<div class="rk-tools"><div class="rk-seg" role="group" aria-label="Affichage"><button data-act="rk-view" data-v="grid" aria-pressed="'+(RKG.view!=="list")+'">Affiches</button><button data-act="rk-view" data-v="list" aria-pressed="'+(RKG.view==="list")+'">Liste</button></div>'+
        '<button class="btn primary" data-act="rk-duel"'+(N<2?' disabled':'')+'>Face à face</button>'+(I.some(x=>x.au)?'<button class="btn" data-act="rk-fine">Affiner les notes ('+I.filter(x=>x.au).length+')</button>':'')+'<button class="btn" data-act="rk-imp">Importer</button><button class="btn" data-act="rk-sv">Ai-je vu ce film ?</button>'+
        '<input id="rk-f" type="search" placeholder="Chercher dans mon classement" value="'+esc(RKG.q)+'" aria-label="Chercher dans mon classement">'+
        '<select id="rk-dec" aria-label="Décennie"><option value="">Toutes les décennies</option>'+Array.from(new Set(I.filter(x=>x.a).map(x=>Math.floor(x.a/10)*10))).sort().map(d=>'<option value="'+d+'"'+(RKG.dec===String(d)?' selected':'')+'>Années '+d+'</option>').join("")+'</select><select id="rk-nt" aria-label="Note"><option value="">Toutes les notes</option>'+[["4.5-5.01","4,5 et plus"],["4-4.5","4 à 4,5"],["3-4","3 à 4"],["0-3","Moins de 3"]].map(o=>'<option value="'+o[0]+'"'+(RKG.nt===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select></div>'+
        '<div id="rk-list">'+rkListHTML()+'</div>'
      :'<section class="rk-start"><h2>Construis ton classement</h2><p>Trois façons de commencer. Tu pourras toujours ajouter, déplacer et affiner ensuite.</p><div class="rk-starts">'+
        '<button class="rk-st" data-act="rk-imp-j"'+(jn?'':' disabled')+'><b>Reprendre mon journal</b><small>'+(jn?jn+' film'+(jn>1?"s":"")+' noté'+(jn>1?"s":"")+' : ta note devient le point de départ, à affiner ensuite.':'Ton journal n’a pas encore de film noté.')+'</small></button>'+
        '<button class="rk-st" data-act="rk-imp"><b>Importer de Letterboxd</b><small>Une liste exportée (par exemple « Favourite Movies ») ou ton fichier de notes ratings.csv.</small></button>'+
        '<button class="rk-st" data-act="rk-focus"><b>Partir de zéro</b><small>Cherche ton film préféré et ajoute-le. Les suivants se placent par duels, en quelques questions.</small></button>'+
        '<button class="rk-st" data-act="rk-sv"><b>Ai-je vu ce film ?</b><small>Des films célèbres défilent : vu, pas vu ou à voir. Pour retrouver ceux que tu avais oubliés.</small></button></div></section>')+
    '</div><aside class="rk-side">'+
      '<section class="rk-box"><p class="eyebrow">Taille du classement</p><div class="rk-seg wide" role="group" aria-label="Taille">'+RK_SIZES.map(([v,l])=>'<button data-act="rk-size" data-v="'+v+'" aria-pressed="'+(size===v)+'">'+l+'</button>').join("")+'</div><p class="note">Les films au-delà restent gardés « hors classement ».</p></section>'+
      (N?'<section class="rk-box"><p class="eyebrow">Partager</p><div class="rk-share"><button class="btn" data-act="rk-copy" data-n="10">Copier le top 10</button><button class="btn" data-act="rk-copy" data-n="0">Copier tout</button><button class="btn" data-act="pt-rk">Partager par lien (top 50)</button><button class="btn" data-act="rk-csv">Télécharger (CSV)</button>'+(DB&&UID&&typeof shareOpen==="function"?'<button class="btn" data-act="rk-send">Envoyer à un ami</button>':'')+'</div>'+
        '<label class="seen"><input type="checkbox" id="rk-pub"'+(RK.pub?' checked':'')+'> Montrer mon top 10 sur mon profil</label></section>'+
        '<section class="rk-box"><p class="eyebrow">Notes</p><button class="btn" data-act="rk-mark">Marquer les notes approximatives</button><p class="note">Ex æquo, ou note venue de ton journal et jamais retouchée : ils rejoignent « Affiner les notes ».</p>'+(rkImportedList().length?'<button class="btn '+(RKG.unc?'danger':'')+'" data-act="rk-unimp">'+(RKG.unc?'Confirmer : '+rkImportedList().length+' films vers la pile':'Remettre mes imports dans la pile ('+rkImportedList().length+')')+'</button><p class="note">Films importés jamais placés par duels : ils quittent le classement et attendent dans ta pile.</p>':'')+'</section><section class="rk-box"><p class="eyebrow">En chiffres</p>'+rkStatsHTML()+'</section>':'')+
      rkSvBox()+rkBgBox()+'<section class="rk-box rk-help"><p class="eyebrow">Astuces</p><ul class="clean"><li><b>Face à face</b> : deux films proches, tu choisis ; le perdant redescend.</li><li><b>Glisser</b> la poignée ⋮⋮ pour déplacer : la note se recalcule entre ses voisins.</li><li>Les flèches ▲ ▼ montrent l’évolution depuis la photo de la semaine.</li><li>Les affiches manquantes sont demandées chaque jour à TMDB.</li></ul></section>'+
    '</aside></div><div id="rk-modal"></div>';
  rkBind();
  if(RKG.modal)rkModalDraw();
  if(RKG.flash){const k=RKG.flash;RKG.flash=null;const el=document.querySelector('.rk-it[data-k="'+CSS.escape(k)+'"]');if(el)el.scrollIntoView({block:"center",behavior:"smooth"});}
  if(RKG.aq)rkResDraw();
}
ROUTES["mon-classement"]=()=>{RKG.bgi=RKG.bgi==null?Math.floor(Math.random()*60):RKG.bgi+1;viewRank();};
/* fond de la page : une image d'un des 3 premiers films (affiche ou image de scène), différente à chaque visite, ou fixée par l'utilisateur */
function rkBgList(){
  const out=[],seen=new Set();
  RK.items.slice(0,3).forEach((x,i)=>{const pp=typeof affPP==="function"?affPP(x.k):[],bb=typeof affBB==="function"?affBB(x.k):[];[[rkImg(x),"affiche"]].concat(pp.map(u=>[u,"affiche"]),[[rkBack(x),"image du film"]],bb.map(u=>[u,"image du film"])).forEach(([u,k])=>{if(u&&!seen.has(u)){seen.add(u);out.push({u:u,t:x.t,k:k,i:i+1});}});});
  return out;
}
function rkBgUrl(){const L=rkBgList();if(!L.length)return null;if(RK.bg&&L.some(o=>o.u===RK.bg))return RK.bg;return L[(RKG.bgi||0)%L.length].u;}
function rkBgBox(){
  const L=rkBgList();if(!L.length)return "";
  const fixed=RK.bg&&L.some(o=>o.u===RK.bg);
  return '<section class="rk-box"><p class="eyebrow">Image de fond</p><div class="rk-bgs">'+L.map(o=>'<button class="rk-bgt'+(fixed&&RK.bg===o.u?' on':'')+'" data-act="rk-bg" data-u="'+esc(o.u)+'" title="N° '+o.i+' : '+esc(o.t)+' ('+o.k+')" style="background-image:url('+esc(o.u)+')"><span>'+o.i+'</span></button>').join("")+'</div>'+
    '<button class="mini'+(fixed?'':' on')+'" data-act="rk-bg" data-u="" aria-pressed="'+!fixed+'">Changer à chaque visite</button><p class="note">Tirée de ton top 3 : plusieurs affiches par film arrivent chaque matin. Clique une image pour la garder.</p></section>';
}
ACTS["rk-bg"]=el=>{RK.bg=el.dataset.u||"";rkSave();viewRank();if(typeof bgFilm==="function")bgFilm("mon-classement");toast(RK.bg?"Image de fond fixée":"L’image de fond changera à chaque visite");};
function rkRefresh(){if(location.hash==="#mon-classement")viewRank();}
function rkBind(){
  const q=document.getElementById("rk-q");
  if(q){
    q.addEventListener("input",()=>{RKG.aq=q.value;RKG.ext=null;clearTimeout(G.rkT);G.rkT=setTimeout(rkResDraw,160);});
    q.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(RKG.res[0])rkPick(RKG.res[0]);}else if(e.key==="Escape"){q.value="";RKG.aq="";rkResDraw();}});
  }
  const f=document.getElementById("rk-f");
  if(f)f.addEventListener("input",()=>{RKG.q=f.value;clearTimeout(G.rkF);G.rkF=setTimeout(()=>{const l=document.getElementById("rk-list");if(l)l.innerHTML=rkListHTML();},150);});
  const d=document.getElementById("rk-dec");if(d)d.addEventListener("change",()=>{RKG.dec=d.value;const l=document.getElementById("rk-list");if(l)l.innerHTML=rkListHTML();});
  const nt=document.getElementById("rk-nt");if(nt)nt.addEventListener("change",()=>{RKG.nt=nt.value;const l=document.getElementById("rk-list");if(l)l.innerHTML=rkListHTML();});
  const p=document.getElementById("rk-pub");if(p)p.addEventListener("change",()=>{RK.pub=p.checked;rkSave();toast(p.checked?"Ton top 10 est visible sur ton profil":"Top 10 masqué sur ton profil");});
}

/* ---------- recherche et ajout ---------- */
function rkResDraw(){
  const box=document.getElementById("rk-res");if(!box)return;
  const q=RKG.aq.trim();
  if(q.length<2){box.innerHTML="";box.classList.remove("on");RKG.res=[];return;}
  RKG.res=rkSearch(q);
  const row=(o,j,ext)=>{const i=rkHas(o);return '<li><button class="rk-ri" data-act="rk-pick" data-j="'+j+'"'+(ext?' data-ext="1"':'')+'>'+rkPo(o,"xs")+'<span class="rk-rt"><b>'+esc(o.t)+'</b><small>'+rkSub(o)+'</small></span>'+(i>=0?'<span class="rk-in">n° '+(i+1)+'</span>':'<span class="rk-plus">Ajouter</span>')+'</button></li>';};
  const E=RKG.ext;
  box.innerHTML='<ul>'+RKG.res.map((o,j)=>row(o,j)).join("")+'</ul>'+
    (!RKG.res.length?'<p class="rk-none">Aucun film trouvé dans le catalogue pour « '+esc(q)+' ».</p>':'')+
    (E&&E.q===q?(E.busy?'<p class="rk-none">Claude cherche « '+esc(q)+' »…</p>':E.err?'<p class="rk-none">'+esc(E.err)+'</p>':E.res.length?'<p class="rk-exh">Trouvé par Claude (à vérifier : l’affiche sera cherchée sur TMDB)</p><ul>'+E.res.map((o,j)=>row(o,j,1)).join("")+'</ul>':'<p class="rk-none">Claude ne connaît pas de film qui corresponde.</p>'):
      '<div class="rk-ext"><button class="mini" data-act="rk-ext">Pas dans la liste ? Recherche étendue avec Claude</button><button class="mini" data-act="rk-manual">Ajouter « '+esc(q)+' » tel quel</button></div>');
  box.classList.add("on");
}
ACTS["rk-pick"]=el=>{const o=(el.dataset.ext?(RKG.ext&&RKG.ext.res):RKG.res)[+el.dataset.j];if(o)rkPick(o);};
function rkPick(o){
  const i=rkHas(o);if(i>=0){toast("Déjà dans ton classement, n° "+(i+1));RKG.flash=RK.items[i].k;RKG.aq="";RKG.ext=null;viewRank();return;}
  const f=o.fid?filmById(o.fid):findFilmByTitle(o.t,o.a);
  const x=rkClean({k:o.k||rkKey(o.t,o.a),t:o.t,a:o.a,vo:o.vo,en:o.en,r:o.r||(f&&f.r),p:o.p||(f&&f.p),tm:o.tm||(f&&TMDB[f.id]&&TMDB[f.id].id),fid:f?f.id:o.fid,ia:o.ia,d:todayStr(),n:0});
  const ja=rkJAvg(x);
  x.n=ja?r3(ja):RK.items.length?RK.items[Math.floor(RK.items.length/2)].n:4;
  RKG.aq="";RKG.ext=null;const q=document.getElementById("rk-q");if(q)q.value="";rkResDraw();
  RKG.ed={x:x,i:-1,v:x.n,ja:ja};RKG.modal="ed";rkModalDraw();
}
ACTS["rk-manual"]=()=>{
  const q=RKG.aq.trim();if(!q)return;const ym=q.match(/^(.*?)\s*\(?(18[89]\d|19\d\d|20\d\d)\)?$/);
  rkPick({t:(ym?ym[1]:q).trim().slice(0,150),a:ym?+ym[2]:null});
};
ACTS["rk-focus"]=()=>{const q=document.getElementById("rk-q");if(q){q.focus();q.scrollIntoView({block:"center"});}};
ACTS["rk-ext"]=async()=>{
  const q=RKG.aq.trim();if(!q)return;
  if(typeof SAMPLE==="undefined"||!SAMPLE){RKG.ext={q:q,res:[],err:"La recherche étendue utilise Claude : elle marche sur claude.ai, après ton accord. Tu peux aussi ajouter le film tel quel."};rkResDraw();return;}
  RKG.ext={q:q,busy:1,res:[]};rkResDraw();
  const prompt="Tu aides à retrouver un film pour un classement personnel. Recherche de l’utilisateur : « "+q+" ».\n"+
    "Réponds UNIQUEMENT par un tableau JSON (6 éléments au plus) des films réels qui correspondent, du plus probable au moins probable :\n"+
    "[{\"t\":\"titre français usuel (sinon le titre original)\",\"vo\":\"titre original\",\"en\":\"titre anglais\",\"a\":1999,\"r\":\"réalisateur\"}]\n"+
    "N’invente aucun film. Si tu n’es pas certain qu’un film existe, ne le mets pas. Si rien ne correspond, réponds [].";
  try{
    const r=await SAMPLE([{role:"user",content:prompt}],{cache:false});
    const m=String(r&&r.text||"").match(/\[[\s\S]*\]/);let arr=[];try{arr=m?JSON.parse(m[0]):[];}catch(e){arr=[];}
    RKG.ext.res=(Array.isArray(arr)?arr:[]).filter(o=>o&&typeof o.t==="string"&&+o.a>1880&&+o.a<2100).slice(0,6).map(o=>({t:String(o.t).slice(0,150),vo:typeof o.vo==="string"&&o.vo!==o.t?o.vo.slice(0,150):"",en:typeof o.en==="string"&&o.en!==o.t?o.en.slice(0,150):"",a:+o.a,r:typeof o.r==="string"?o.r.slice(0,120):"",ia:1}));
  }catch(e){const c=e&&e.code;RKG.ext.err=c==="not_granted"?"Tu n’as pas autorisé le site à utiliser Claude.":c==="rate_limited"?"Trop de recherches d’un coup : réessaie dans un moment.":"La recherche n’a pas abouti. Réessaie, ou ajoute le film tel quel.";}
  RKG.ext.busy=0;if(RKG.aq.trim()===q)rkResDraw();
};
document.addEventListener("click",e=>{const b=document.getElementById("rk-res");if(b&&b.classList.contains("on")&&!e.target.closest(".rk-add"))b.classList.remove("on");});
document.addEventListener("focusin",e=>{if(e.target.id==="rk-q"&&RKG.aq.trim().length>=2){const b=document.getElementById("rk-res");if(b)b.classList.add("on");}});

/* ---------- fenêtres : note, duels d'insertion, face-à-face, fiche, import ---------- */
function rkModalDraw(){
  const box=document.getElementById("rk-modal");if(!box)return;
  const m=RKG.modal;if(!m){box.innerHTML="";document.body.classList.remove("rk-lock");return;}
  const body=m==="ed"?rkEdHTML():m==="ins"?rkInsHTML():m==="duel"?rkDuelHTML():m==="open"?rkOpenHTML():m==="imp"?rkImpHTML():m==="title"?rkTitleHTML():m==="seen"?rkSvHTML():"";
  if(!body){rkClose();return;}
  box.innerHTML='<div class="rk-ov"><section class="rk-mod'+(m==="seen"?' sv-mod':'')+'" role="dialog" aria-modal="true"'+(m==="seen"?' aria-label="Ai-je vu ce film ?"':'')+'>'+body+'</section></div>';
  document.body.classList.add("rk-lock");
  if(m==="ed")rkEdBind();
  if(m==="imp")rkImpBind();
  if(m==="seen")rkSvBindAll();
  if(m==="title"){const t=document.getElementById("rk-tt");if(t){t.focus();t.select();}}
}
function rkClose(){
  const s=RKG.ins,back=RKG.svBack;
  if(s&&s.was)RK.items.splice(Math.min(s.from,RK.items.length),0,s.x);
  /* placement venu du défilement abandonné : le film attend dans la pile, rien n'est perdu */
  if(s&&s.sv&&!s.was){if(!RK.sv.pile.some(p=>p.k===s.x.k))RK.sv.pile.unshift(s.x);rkSvSave();toast("« "+s.x.t+" » attend dans ta pile à placer");}
  if(RKG.modal==="seen"&&RKG.sv)RKG.sv.open=false;
  RKG.modal=null;RKG.ed=null;RKG.ins=null;RKG.duel=null;RKG.del=null;RKG.svBack=null;
  if(back){
    if(back==="pile"&&!s){const x=rkSvNextPile();if(x){rkSvSave();rkSvStartIns(x,"pile");return;}}
    if(RKG.sv&&RKG.sv.open){RKG.modal="seen";RKG.sv.ask=false;}
  }
  rkModalDraw();
}
ACTS["rk-close"]=()=>rkClose();
document.addEventListener("click",e=>{if(e.target.classList&&e.target.classList.contains("rk-ov"))rkClose();});
KEYS.push(e=>{if(e.key==="Escape"&&RKG.modal&&document.getElementById("rk-modal")){rkClose();return true;}return false;});

/* note : grand nombre, curseur, boutons fins, place en direct */
function rkPlace(v,self){
  const I=RK.items.filter(o=>o!==self),above=I.filter(o=>o.n>v),eq=I.filter(o=>o.n===v);
  return {pos:above.length+1,up:above[above.length-1]||null,down:I.filter(o=>o.n<=v)[0]||null,eq:eq.length};
}
function rkEdHTML(){
  const E=RKG.ed;if(!E)return "";const x=E.x,neu=E.i<0;
  return '<div class="rk-ed-h">'+rkPo(x,"md")+'<div><p class="eyebrow">'+(E.fine===1?"Affiner la note · "+RK.items.filter(o=>o.au).length+" à faire":E.fine?"Affiner la note":neu?"Nouveau film":"Modifier la note")+'</p><h2>'+esc(x.t)+'</h2><p class="muted">'+rkSub(x)+'</p>'+(E.ja?'<p class="note">Dans ton journal : '+stars(Math.round(E.ja*2)/2)+' ('+String(Math.round(E.ja*100)/100).replace(".",",")+')</p>':'')+'</div></div>'+
    '<div class="rk-big"><input id="rk-nv" inputmode="decimal" autocomplete="off" value="'+rkFmt(E.v)+'" aria-label="Note sur 5"><span>/ 5</span></div>'+
    '<div id="rk-ed-st">'+rkStars(E.v,"xl")+'</div>'+
    '<input id="rk-sl" type="range" min="0" max="5" step="0.001" value="'+E.v+'" aria-label="Note">'+
    '<div class="rk-fine">'+[-0.1,-0.01,-0.001,0.001,0.01,0.1].map(d=>'<button class="mini" data-act="rk-nudge" data-d="'+d+'">'+(d>0?"+":"−")+String(Math.abs(d)).replace(".",",")+'</button>').join("")+'</div>'+
    '<p class="rk-pos" id="rk-pos">'+rkPosTxt(E.v,neu?null:x)+'</p>'+
    '<div class="row rk-ed-b"><button class="btn primary" data-act="rk-ed-ok">'+(neu?"Ajouter à cette place":"Enregistrer")+'</button>'+(RK.items.length>(neu?0:1)?'<button class="btn" data-act="rk-ins-go">'+(neu?"Le placer par duels":"Le replacer par duels")+'</button>':'')+''+(E.fine===1?'<button class="btn" data-act="rk-fine-skip">Passer</button>':'')+'<button class="btn ghost" data-act="rk-close">'+(E.fine===1?"Arrêter":"Annuler")+'</button></div>'+
    (neu&&RK.items.length>1?'<p class="note">Par duels : tu choisis entre ce film et un film de ton classement, environ '+Math.ceil(Math.log2(RK.items.length+1))+' fois, et il trouve sa place exacte.</p>':'');
}
function rkPosTxt(v,self){
  if(!RK.items.length||(RK.items.length===1&&self))return "Ce sera ton n° 1.";
  const p=rkPlace(v,self),cur=self?rkIdx(self.k)+1:0;
  const warn=RKG.ed&&RKG.ed.fine&&cur&&p.pos!==cur?' <b class="rk-warn">⚠ Avec cette note il passerait du n° '+cur+' au n° '+p.pos+' : il dépasse « '+esc((p.pos<cur?p.down:p.up).t)+' », censé être '+(p.pos<cur?"au-dessus de lui":"en dessous de lui")+'.</b>':"";
  return 'Il serait <b>n° '+p.pos+'</b>'+(p.up?', après « '+esc(p.up.t)+' » ('+rkFmt(p.up.n)+')':'')+(p.down?(p.up?' et':',')+' avant « '+esc(p.down.t)+' » ('+rkFmt(p.down.n)+')':'')+(p.eq?' · ex æquo avec '+p.eq+' film'+(p.eq>1?"s":""):'')+'.'+warn;
}
function rkEdSet(v,from){
  const E=RKG.ed;if(!E)return;E.v=r3(v);
  const n=document.getElementById("rk-nv"),s=document.getElementById("rk-sl");
  if(n&&from!=="n")n.value=rkFmt(E.v);if(s&&from!=="s")s.value=E.v;
  const st=document.getElementById("rk-ed-st");if(st)st.innerHTML=rkStars(E.v,"xl");
  const p=document.getElementById("rk-pos");if(p)p.innerHTML=rkPosTxt(E.v,E.i<0?null:E.x);
}
function rkEdBind(){
  const n=document.getElementById("rk-nv"),s=document.getElementById("rk-sl");
  if(s)s.addEventListener("input",()=>rkEdSet(+s.value,"s"));
  if(n){
    n.addEventListener("input",()=>{const v=parseFloat(n.value.replace(",","."));if(!isNaN(v))rkEdSet(v,"n");});
    n.addEventListener("blur",()=>{n.value=rkFmt(RKG.ed?RKG.ed.v:0);});
    n.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();ACTS["rk-ed-ok"]();}else if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();rkEdSet(RKG.ed.v+(e.key==="ArrowUp"?1:-1)*(e.shiftKey?0.1:e.altKey?0.001:0.01));}});
    setTimeout(()=>{n.focus();n.select();},30);
  }
}
ACTS["rk-nudge"]=el=>{if(RKG.ed)rkEdSet(RKG.ed.v+(+el.dataset.d));};
ACTS["rk-ed"]=el=>{const x=RK.items[+el.dataset.i];if(!x)return;RKG.ed={x:x,i:+el.dataset.i,v:x.n,ja:rkJAvg(x)};RKG.modal="ed";rkModalDraw();};
ACTS["rk-ed-ok"]=()=>{
  const E=RKG.ed;if(!E)return;const x=E.x;x.n=r3(E.v);delete x.au;
  if(E.i<0){RK.items.push(x);rkSort();toast("« "+x.t+" » entre à la place n° "+(rkIdx(x.k)+1));}
  else{rkSort();toast("« "+x.t+" » : "+rkFmt(x.n)+" · n° "+(rkIdx(x.k)+1));}
  RKG.flash=x.k;rkSave();rkClose();viewRank();if(E.fine===1)rkFineNext();
};
/* Affiner les notes : les films placés par duels ont une note « du milieu » (au) ; on les passe un par un pour leur donner une vraie note */
function rkFineNext(){
  const x=RK.items.find(o=>o.au&&!RKG.fs.has(o.k));
  if(!x){RKG.fs=null;rkClose();toast("Toutes les notes sont affinées");return;}
  RKG.ed={x:x,i:rkIdx(x.k),v:x.n,ja:rkJAvg(x),fine:1};RKG.modal="ed";rkModalDraw();
}
ACTS["rk-fine"]=()=>{RKG.fs=new Set();rkFineNext();};
ACTS["rk-fine-one"]=el=>{const x=RK.items[+el.dataset.i];if(!x)return;RKG.ed={x:x,i:+el.dataset.i,v:x.n,ja:rkJAvg(x),fine:2};RKG.modal="ed";rkModalDraw();};
/* marque à affiner : ex æquo avec un voisin, ou note encore proche de celle du journal (±0,25 : importée, jamais retouchée) */
ACTS["rk-mark"]=()=>{
  const I=RK.items;let n=0;
  I.forEach((x,i)=>{
    if(x.au)return;
    const tie=(I[i-1]&&I[i-1].n===x.n)||(I[i+1]&&I[i+1].n===x.n),ja=rkJAvg(x),jr=ja&&Math.abs(x.n-Math.round(ja*2)/2)<=0.25&&x.n!==Math.round(ja*2)/2;
    if(tie||jr){x.au=1;n++;}
  });
  if(n)rkSave();viewRank();toast(n?n+" film"+(n>1?"s":"")+" à affiner":"Rien à marquer : aucune note à égalité ni importée du journal");
};
ACTS["rk-fine-skip"]=()=>{if(RKG.ed&&RKG.fs)RKG.fs.add(RKG.ed.x.k);rkFineNext();};
/* placement par duels : recherche dichotomique dans le classement */
ACTS["rk-ins-go"]=()=>{
  const E=RKG.ed;if(!E)return;const x=E.x;
  if(E.i>=0){const i=rkIdx(x.k);if(i>=0)RK.items.splice(i,1);}
  RKG.ins={x:x,lo:0,hi:RK.items.length,q:0,tot:Math.ceil(Math.log2(RK.items.length+1)),was:E.i>=0,from:E.i};RKG.ed=null;RKG.modal="ins";
  if(!RK.items.length){rkInsDone(0);return;}
  rkModalDraw();
};
/* v92 : placement rapide. Tant qu'il reste 3 films ou plus à départager, on montre jusqu'à 5 films repères et on touche l'endroit où se place le nouveau (6 zones d'un coup au lieu de 2) ; en dessous de 3, duel classique. */
function rkRefs(s){const n=s.hi-s.lo;if(n<3)return null;const K=Math.min(5,n-1),r=[];for(let j=0;j<K;j++)r.push(s.lo+Math.floor((j+1)*n/(K+1)));return r;}
function rkInsSlots(s,r){
  const n=s.hi-s.lo,K=r.length,left=Math.max(1,Math.ceil(Math.log(n)/Math.log(K+1)));
  let row='<button class="rk-slot" data-act="rk-ins-slot" data-j="0" title="Avant tous ces films"><i>▼</i><span>ici</span></button>';
  r.forEach((i,j)=>{const o=RK.items[i];row+='<button class="rk-ref" data-act="rk-ins-same" data-j="'+j+'" title="Autant que « '+esc(o.t)+' »">'+rkPo(o,"md")+'<small>n° '+(i+1)+'</small></button><button class="rk-slot" data-act="rk-ins-slot" data-j="'+(j+1)+'" title="Après « '+esc(o.t)+' »"><i>▼</i><span>ici</span></button>';});
  return '<p class="eyebrow">Placer « '+esc(s.x.t)+' » · encore '+left+' question'+(left>1?'s':'')+(s.sv==="pile"?' · '+RK.sv.pile.length+' encore dans la pile':'')+'</p>'+
    '<div class="rk-newf">'+rkPo(s.x,"lg")+'<div><h2 class="rk-q">Où le mets-tu ?</h2><p class="note">Touche l’endroit (▼) où ce film se place parmi ces repères, du meilleur à gauche au moins bon à droite. Touche une affiche si c’est autant que ce film.</p></div></div>'+
    '<div class="rk-strip">'+row+'</div>'+
    '<div class="rk-insbar"><span style="left:'+(s.lo/RK.items.length*100)+'%;right:'+(100-s.hi/RK.items.length*100)+'%"></span></div><p class="note" style="text-align:center">Il sera entre la place n° '+(s.lo+1)+' et la place n° '+(s.hi+1)+'.</p>'+
    '<div class="row" style="justify-content:center"><button class="btn ghost" data-act="rk-ins-stop">Arrêter ici</button>'+(s.lo>0||s.hi<RK.items.length?'<button class="btn ghost" data-act="rk-ins-wide">Tout le classement</button>':'')+'</div>';
}
ACTS["rk-ins-slot"]=el=>{
  const s=RKG.ins;if(!s)return;const r=rkRefs(s);if(!r)return;const j=+el.dataset.j,K=r.length;
  const lo=j===0?s.lo:r[j-1]+1,hi=j===K?s.hi:r[j];s.lo=lo;s.hi=hi;s.q++;
  if(s.lo>=s.hi)rkInsDone(s.lo);else rkModalDraw();
};
ACTS["rk-ins-same"]=el=>{const s=RKG.ins;if(!s)return;const r=rkRefs(s);if(!r)return;const i=r[+el.dataset.j];rkInsDone(i+1,RK.items[i].n);};
function rkInsHTML(){
  const s=RKG.ins;if(!s)return "";const rr=rkRefs(s);if(rr)return rkInsSlots(s,rr);const mid=Math.floor((s.lo+s.hi)/2),o=RK.items[mid];
  return '<p class="eyebrow">Placer « '+esc(s.x.t)+' » · question '+(s.q+1)+' sur '+s.tot+' environ'+(s.sv==="pile"?' · '+RK.sv.pile.length+' encore dans la pile':'')+'</p><h2 class="rk-q">Lequel préfères-tu ?</h2>'+
    '<div class="rk-vs"><button class="rk-vsb" data-act="rk-ins-pick" data-w="new">'+rkPo(s.x,"lg")+'<b>'+esc(s.x.t)+'</b><small>'+(s.x.a||"")+'</small></button><span class="rk-vsx">ou</span>'+
    '<button class="rk-vsb" data-act="rk-ins-pick" data-w="old">'+rkPo(o,"lg")+'<b>'+esc(o.t)+'</b><small>n° '+(mid+1)+' · '+rkFmt(o.n)+'</small></button></div>'+
    '<div class="rk-insbar"><span style="left:'+(s.lo/RK.items.length*100)+'%;right:'+(100-s.hi/RK.items.length*100)+'%"></span></div><p class="note" style="text-align:center">Il sera entre la place n° '+(s.lo+1)+' et la place n° '+(s.hi+1)+'.</p>'+
    '<div class="row" style="justify-content:center"><button class="btn" data-act="rk-ins-eq">Autant l’un que l’autre</button><button class="btn ghost" data-act="rk-ins-stop">Arrêter</button>'+(s.lo>0||s.hi<RK.items.length?'<button class="btn ghost" data-act="rk-ins-wide">Tout le classement</button>':'')+'</div>'+(s.lo>0||s.hi<RK.items.length?'<p class="note" style="text-align:center">Duels resserrés grâce à ta note du journal.</p>':'');
}
ACTS["rk-ins-wide"]=()=>{const s=RKG.ins;if(!s)return;s.lo=0;s.hi=RK.items.length;s.tot=Math.max(1,Math.ceil(Math.log2(s.hi+1)));rkModalDraw();};
ACTS["rk-ins-pick"]=el=>{
  const s=RKG.ins;if(!s)return;const mid=Math.floor((s.lo+s.hi)/2);
  if(el.dataset.w==="new")s.hi=mid;else s.lo=mid+1;s.q++;
  if(s.lo>=s.hi)rkInsDone(s.lo);else rkModalDraw();
};
ACTS["rk-ins-eq"]=()=>{const s=RKG.ins;if(!s)return;const mid=Math.floor((s.lo+s.hi)/2);rkInsDone(mid+1,RK.items[mid].n);};
ACTS["rk-ins-stop"]=()=>{const s=RKG.ins;if(!s)return;rkInsDone(Math.floor((s.lo+s.hi)/2));};
function rkInsDone(pos,eqN){
  const s=RKG.ins;if(!s)return;const x=s.x,I=RK.items;
  RKG.ins=null;I.splice(pos,0,x);x.n=eqN!=null?eqN:rkBetween(I[pos-1],I[pos+1]);if(eqN==null)x.au=1;
  RKG.flash=x.k;rkSave();rkClose();viewRank();
  toast("« "+x.t+" » se place n° "+(pos+1)+" avec "+rkFmt(x.n));
}
/* face-à-face : deux films proches ; si le moins bien classé gagne, il passe juste devant */
function rkDuelNew(){
  const I=RK.items,lim=Math.min(I.length,RK.size||I.length);if(lim<2){rkClose();return;}
  const i=Math.floor(Math.random()*(lim-1)),j=Math.min(lim-1,i+1+Math.floor(Math.random()*Math.min(4,lim-1-i)));
  const D=RKG.duel||{done:0,moved:0};D.a=I[i].k;D.b=I[j].k;D.left=Math.random()<.5;RKG.duel=D;
}
ACTS["rk-duel"]=()=>{RKG.duel=null;rkDuelNew();RKG.modal="duel";rkModalDraw();};
function rkDuelHTML(){
  const D=RKG.duel;if(!D)return "";const ia=rkIdx(D.a),ib=rkIdx(D.b);if(ia<0||ib<0)return "";
  const btn=i=>{const x=RK.items[i];return '<button class="rk-vsb" data-act="rk-duel-pick" data-k="'+esc(x.k)+'">'+rkPo(x,"lg")+'<b>'+esc(x.t)+'</b><small>n° '+(i+1)+' · '+rkFmt(x.n)+'</small></button>';};
  const p=D.left?[ia,ib]:[ib,ia];
  return '<p class="eyebrow">Face à face · '+D.done+' duel'+(D.done>1?"s":"")+(D.moved?' · '+D.moved+' changement'+(D.moved>1?"s":""):'')+'</p><h2 class="rk-q">Lequel préfères-tu ?</h2>'+
    '<div class="rk-vs">'+btn(p[0])+'<span class="rk-vsx">ou</span>'+btn(p[1])+'</div>'+
    '<div class="row" style="justify-content:center"><button class="btn" data-act="rk-duel-skip">Passer</button><button class="btn ghost" data-act="rk-duel-end">Terminer</button></div><p class="note" style="text-align:center">Si le film le moins bien classé gagne, il passe juste devant l’autre et sa note se recalcule.</p>';
}
ACTS["rk-duel-pick"]=el=>{
  const D=RKG.duel;if(!D)return;const ia=rkIdx(D.a),ib=rkIdx(D.b),w=el.dataset.k;D.done++;
  const hi=Math.min(ia,ib),lo=Math.max(ia,ib);
  if(RK.items[lo]&&RK.items[lo].k===w){const [x]=RK.items.splice(lo,1);RK.items.splice(hi,0,x);x.n=rkBetween(RK.items[hi-1],RK.items[hi+1]);x.au=1;D.moved++;rkSave();toast("« "+x.t+" » monte en n° "+(hi+1));}
  rkDuelNew();rkModalDraw();
};
ACTS["rk-duel-skip"]=()=>{rkDuelNew();rkModalDraw();};
ACTS["rk-duel-end"]=()=>{const m=RKG.duel&&RKG.duel.moved;rkClose();viewRank();if(m)toast(m+" film"+(m>1?"s ont":" a")+" changé de place");};
/* fiche d'un film du classement */
ACTS["rk-open"]=el=>{const x=RK.items[+el.dataset.i];if(!x)return;RKG.op=x.k;RKG.del=null;RKG.modal="open";rkModalDraw();};
function rkOpenHTML(){
  const i=rkIdx(RKG.op),x=RK.items[i];if(!x)return "";
  const f=rkFilm(x),J=rkJournal(x),jr=J.filter(e=>e.r),pub=f&&f.n?f.n:(SOIR&&x.tm?(SOIR.f.find(s=>s.tm===x.tm)||{}).n:0),href=rkHref(x),bk=rkBack(x);
  return '<div class="rk-op"'+(bk?' style="--bk:url('+esc(bk)+')"':'')+'><div class="rk-op-h">'+rkPo(x,"md")+'<div><p class="eyebrow">N° '+(i+1)+' de ton classement</p><h2>'+esc(x.t)+'</h2><p class="muted">'+rkSub(x)+(x.p&&typeof paysNom==="function"&&PAYS_NOM[x.p]?' · '+esc(paysNom(x.p)):'')+'</p>'+
    '<div class="rk-op-n">'+rkStars(x.n,"lg")+'<button class="rk-n big" data-act="rk-ed" data-i="'+i+'">'+rkFmt(x.n)+'</button></div>'+
    (J.length?'<p class="note">Ton journal : vu '+J.length+' fois'+(jr.length?' · '+stars(Math.round(jr.reduce((s,e)=>s+(+e.r),0)/jr.length*2)/2):'')+(J.some(e=>e.like)?' · <span class="heart">♥</span>':'')+'</p>':'<p class="note">Pas encore dans ton journal.</p>')+
    (pub?'<p class="note">Note du public TMDB : '+String(Math.round(pub/2*100)/100).replace(".",",")+' / 5</p>':'')+
    (x.ia?'<p class="note">Trouvé par la recherche étendue de Claude : '+(rkImg(x)?'confirmé sur TMDB.':'l’affiche est demandée à TMDB, qui confirmera le film.')+'</p>':'')+'</div></div></div>'+
    '<label class="rk-cml" for="rk-cm">Ton mot sur ce film (facultatif)</label><textarea id="rk-cm" maxlength="300" rows="2" placeholder="Pourquoi il est à cette place…">'+esc(x.c||"")+'</textarea>'+
    '<div class="row rk-op-b"><button class="btn primary" data-act="rk-cm-ok" data-k="'+esc(x.k)+'">Enregistrer</button><button class="btn" data-act="rk-ed" data-i="'+i+'">Modifier la note</button><button class="btn" data-act="rk-fine-one" data-i="'+i+'">Affiner avec les voisins</button>'+(RK.items.length>1?'<button class="btn" data-act="rk-reins" data-i="'+i+'">Replacer par duels</button>':'')+
    (href?'<a class="btn ghost" href="'+esc(href)+'"'+(/^https/.test(href)?' target="_blank" rel="noopener"':'')+'>'+(/^https/.test(href)?'Sur TMDB ↗':'La fiche du film')+'</a>':'')+
    (J.length?'':'<button class="btn ghost" data-act="watch" data-t="'+esc(x.t)+'" data-a="'+(x.a||"")+'">+ À voir</button>')+
    '<button class="btn '+(RKG.del===x.k?'danger':'ghost')+'" data-act="rk-del" data-k="'+esc(x.k)+'">'+(RKG.del===x.k?'Confirmer le retrait':'Retirer')+'</button><button class="btn ghost" data-act="rk-close">Fermer</button></div>';
}
ACTS["rk-cm-ok"]=el=>{const i=rkIdx(el.dataset.k),x=RK.items[i];if(!x)return;const v=(document.getElementById("rk-cm")||{}).value||"";x.c=v.trim().slice(0,300);if(!x.c)delete x.c;rkSave();rkClose();viewRank();toast("Enregistré");};
ACTS["rk-reins"]=el=>{const x=RK.items[+el.dataset.i];if(!x)return;RKG.ed={x:x,i:+el.dataset.i,v:x.n};ACTS["rk-ins-go"]();};
ACTS["rk-del"]=el=>{const k=el.dataset.k;if(RKG.del!==k){RKG.del=k;rkModalDraw();return;}const i=rkIdx(k);if(i>=0){const x=RK.items.splice(i,1)[0];rkSave();toast("« "+x.t+" » retiré du classement");}rkClose();viewRank();};
ACTS["rk-mv"]=el=>{const i=+el.dataset.i,j=i+(+el.dataset.d);if(j<0||j>=RK.items.length)return;rkMove(i,j);};
function rkMove(from,to){
  const I=RK.items;if(from===to||from<0||from>=I.length)return;
  const [x]=I.splice(from,1);to=Math.max(0,Math.min(I.length,to));I.splice(to,0,x);
  x.n=rkBetween(I[to-1],I[to+1]);x.au=1;RKG.flash=null;rkSave();
  const l=document.getElementById("rk-list");if(l)l.innerHTML=rkListHTML();else viewRank();
}
/* glisser-déposer à la souris ou au doigt, par la poignée */
document.addEventListener("pointerdown",e=>{
  const h=e.target.closest(".rk-drag");if(!h||e.button>0)return;
  const it=h.closest(".rk-it");if(!it)return;e.preventDefault();
  const from=+it.dataset.i,r=it.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top,list=it.classList.contains("rk-row");
  const g=it.cloneNode(true);g.classList.add("rk-ghost");g.style.width=r.width+"px";g.style.left=(e.clientX-ox)+"px";g.style.top=(e.clientY-oy)+"px";document.body.appendChild(g);
  it.classList.add("rk-dragging");let to=null,last=null;
  const clear=()=>{if(last)last.classList.remove("drop-b","drop-a");};
  const move=ev=>{
    g.style.left=(ev.clientX-ox)+"px";g.style.top=(ev.clientY-oy)+"px";
    if(ev.clientY<70)window.scrollBy(0,-14);else if(ev.clientY>window.innerHeight-70)window.scrollBy(0,14);
    g.style.visibility="hidden";const el=document.elementFromPoint(ev.clientX,ev.clientY);g.style.visibility="";
    const t=el&&el.closest(".rk-it:not(.rk-ghost)");clear();
    if(t&&t!==it&&t.dataset.i!=null){const b=t.getBoundingClientRect(),before=list?ev.clientY<b.top+b.height/2:ev.clientX<b.left+b.width/2;t.classList.add(before?"drop-b":"drop-a");last=t;to={i:+t.dataset.i,before:before};}else to=null;
  };
  const up=()=>{
    window.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);
    g.remove();it.classList.remove("rk-dragging");clear();
    if(to){let d=to.before?to.i:to.i+1;if(from<d)d--;if(d!==from){rkMove(from,d);toast("« "+RK.items[d].t+" » passe n° "+(d+1)+" · "+rkFmt(RK.items[d].n));}}
  };
  window.addEventListener("pointermove",move);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
});

/* ---------- barre d'outils ---------- */
ACTS["rk-view"]=el=>{RKG.view=el.dataset.v;try{localStorage.setItem("bobine-rk-view",RKG.view);}catch(e){}viewRank();};
try{RKG.view=localStorage.getItem("bobine-rk-view")||"grid";}catch(e){}
ACTS["rk-size"]=el=>{RK.size=+el.dataset.v;rkSave();viewRank();};
ACTS["rk-reserve"]=()=>{RKG.reserve=!RKG.reserve;const l=document.getElementById("rk-list");if(l)l.innerHTML=rkListHTML();};
ACTS["rk-dec"]=el=>{RKG.dec=RKG.dec===el.dataset.v?"":el.dataset.v;viewRank();const l=document.getElementById("rk-list");if(l)l.scrollIntoView({block:"start"});};
ACTS["rk-title"]=()=>{RKG.modal="title";rkModalDraw();};
function rkTitleHTML(){return '<p class="eyebrow">Nom du classement</p><form id="rk-tf" onsubmit="return false"><input id="rk-tt" maxlength="80" value="'+esc(RK.title||"Mes films préférés")+'"></form><div class="row rk-ed-b"><button class="btn primary" data-act="rk-title-ok">Enregistrer</button><button class="btn ghost" data-act="rk-close">Annuler</button></div>';}
ACTS["rk-title-ok"]=()=>{const t=document.getElementById("rk-tt");RK.title=t?t.value.trim().slice(0,80):"";rkSave();rkClose();viewRank();};
KEYS.push(e=>{if(e.key==="Enter"&&e.target&&e.target.id==="rk-tt"){e.preventDefault();ACTS["rk-title-ok"]();return true;}return false;});
function rkText(n){const I=n?RK.items.slice(0,n):RK.items;return (RK.title||"Mes films préférés")+" · La Bobine du jour\n"+I.map((x,i)=>(i+1)+". "+x.t+(x.a?" ("+x.a+")":"")+" · "+rkFmt(x.n)+"/5").join("\n");}
ACTS["rk-copy"]=el=>{const t=rkText(+el.dataset.n);navigator.clipboard.writeText(t).then(()=>toast("Classement copié"),()=>toast("Copie impossible ici"));};
ACTS["rk-send"]=()=>{if(typeof shareOpen==="function")shareOpen({k:"liste",nom:RK.title||"Mes films préférés",items:RK.items.slice(0,30).map(x=>({t:x.t+" · "+rkFmt(x.n),a:x.a}))});};
ACTS["rk-csv"]=async()=>{
  const csv="Position,Title,Year,tmdbID,Directors,Rating10,Note\n"+RK.items.map((x,i)=>[i+1,x.t,x.a||"",x.tm||"",x.r||"",Math.max(1,Math.round(x.n*2)),rkFmt(x.n)].map(csvCell).join(",")).join("\n");
  let dl=null;try{dl=await BACKEND.cap("downloads");}catch(e){dl=null;}
  if(dl){try{await dl.save({filename:"mon-classement-bobine.csv",data:csv});toast("Fichier enregistré");return;}catch(e){if(e&&e.code==="declined"){toast("Téléchargement annulé");return;}}}
  navigator.clipboard.writeText(csv).then(()=>toast("Téléchargement indisponible : le CSV est copié"),()=>toast("Téléchargement indisponible ici"));
};

/* ---------- import : journal et Letterboxd ---------- */
function rkJImportList(mode){
  const m=new Map();
  JOURNAL.entries.forEach(e=>{if(!e.t)return;const k=e.fid||norm(e.t)+"|"+(e.a||"");const o=m.get(k)||{t:e.t,a:e.a,fid:e.fid,r:[],like:false,last:""};if(e.r)o.r.push(+e.r);if(e.like)o.like=true;if((e.date||"")>o.last)o.last=e.date||"";m.set(k,o);});
  return Array.from(m.values()).filter(o=>o.r.length&&(mode==="all"||(mode==="4"&&o.r.reduce((a,b)=>a+b,0)/o.r.length>=4)||(mode==="like"&&o.like)));
}
/* notes du journal (pas de 0,5) étalées sur ±0,24 selon coup de cœur puis date : un point de départ que les duels affinent */
function rkFromRated(list){
  const by={};list.forEach(o=>{const r=Math.round(o.r.reduce((a,b)=>a+b,0)/o.r.length*2)/2;(by[r]=by[r]||[]).push(o);});
  const out=[];
  Object.keys(by).forEach(r=>{const g=by[r].sort((a,b)=>(b.like-a.like)||String(b.last).localeCompare(String(a.last)));const hi=Math.min(5,+r+0.24),lo=Math.max(0,+r-0.24);
    g.forEach((o,i)=>{out.push(Object.assign(o,{n:r3(g.length>1?hi-(hi-lo)*i/(g.length-1):+r)}));});});
  return out;
}
function rkMake(o){
    const f=o.fid?filmById(o.fid):findFilmByTitle(o.t,o.a),s=!f?rkFind(o.t,o.a):null;
    const x=rkClean({k:s&&s.k,t:f?f.t:s?s.t:o.t,a:o.a||(f&&f.a)||(s&&s.a),n:o.n,fid:f&&f.id,vo:(f&&f.vo)||(s&&s.vo),en:(s&&s.en)||(norm(o.t)!==norm(f?f.t:s?s.t:o.t)&&(!s||norm(o.t)!==norm(s.vo||""))?o.t:""),r:(f&&f.r)||(s&&s.r),p:(f&&f.p)||(s&&s.p),tm:(f&&TMDB[f.id]&&TMDB[f.id].id)||(s&&s.tm),d:todayStr()});
    return x;
}
/* import : les films vont dans la pile (meilleures notes d'abord) et se placent par duels, plus de note posée d'office */
function rkPileSort(){const P=RK.sv.pile,h=new Map(P.map(x=>[x,rkJAvg(x)||x.n]));P.sort((a,b)=>h.get(b)-h.get(a));}
function rkAddMany(list,src){
  let add=0,skip=0;const P=RK.sv.pile;
  list.forEach(o=>{
    const x=rkMake(o);
    if(!x)return;if(rkHas(x)>=0||P.some(p=>p.k===x.k)||rkSkipHas(x)){skip++;return;}P.push(x);add++;
  });
  rkPileSort();rkSvSave();
  toast(add+" film"+(add>1?"s":"")+" dans ta pile"+(skip?" · "+skip+" déjà classé"+(skip>1?"s":"")+" ou en attente":"")+(src?" depuis "+src:""));
  const x=rkSvNextPile();if(x){rkSvSave();rkSvStartIns(x,"pile");}else{rkClose();viewRank();}
}
/* films importés jamais placés par duels : ajoutés le même jour par dizaines, ou note encore voisine de celle du journal */
function rkImportedList(){
  const day={};RK.items.forEach(x=>{if(x.d)day[x.d]=(day[x.d]||0)+1;});
  return RK.items.filter(x=>{if(x.au||x.c)return false;const ja=rkJAvg(x),r=Math.round(ja*2)/2;return (x.d&&day[x.d]>=10)||(ja&&x.n!==r&&Math.abs(x.n-r)<=0.25);});
}
function rkUnimport(){
  const L=rkImportedList(),P=RK.sv.pile;if(!L.length)return 0;
  const ks=new Set(L.map(x=>x.k));RK.items=RK.items.filter(x=>!ks.has(x.k));
  L.forEach(x=>{const c=rkClean(Object.assign({},x,{au:0,pr:0}));if(c&&!P.some(p=>p.k===c.k)){rkSkipDel(c.k);P.push(c);}});
  rkPileSort();rkSvSave();return L.length;
}
ACTS["rk-unimp"]=()=>{
  const n=rkImportedList().length;if(!n){toast("Aucun film importé à remettre dans la pile");return;}
  if(!RKG.unc){RKG.unc=true;viewRank();return;}
  RKG.unc=false;rkUnimport();rkSave();viewRank();toast(n+" film"+(n>1?"s":"")+" remis dans ta pile : à placer par duels");
};
/* coups de cœur du journal (même sans note) pas encore classés : ils vont dans la pile, placée par duels */
function rkJLiked(){
  const m=new Map();JOURNAL.entries.forEach(e=>{if(!e.t||!e.like)return;const k=e.fid||norm(e.t)+"|"+(e.a||"");if(!m.has(k))m.set(k,{t:e.t,a:e.a,fid:e.fid});});
  return Array.from(m.values()).map(rkMake).filter(x=>x&&rkHas(x)<0&&!rkSkipHas(x));
}
ACTS["rk-liked"]=()=>{
  const L=rkJLiked(),P=RK.sv.pile;if(!L.length){toast("Tous tes coups de cœur sont déjà classés");return;}
  L.forEach(x=>{if(!P.some(p=>p.k===x.k))P.push(x);});
  const x=rkSvNextPile();if(x){rkSvSave();rkSvStartIns(x,"pile");}
};
ACTS["rk-imp"]=()=>{RKG.modal="imp";rkModalDraw();};
ACTS["rk-imp-j"]=()=>{RKG.modal="imp";rkModalDraw();};
function rkImpHTML(){
  const a=rkJImportList("all").length,b=rkJImportList("4").length,c=rkJImportList("like").length;
  return '<p class="eyebrow">Importer</p><h2>Ajouter des films d’un coup</h2>'+
    '<section class="rk-imp"><h3>Depuis ton journal</h3><p class="muted">Les films vont dans ta pile, meilleures notes d’abord, puis tu les places par duels (resserrés grâce à ta note du journal). Les films déjà classés ne bougent pas.</p>'+
    '<div class="row"><button class="btn primary" data-act="rk-imp-go" data-m="all"'+(a?'':' disabled')+'>Tous les films notés ('+a+')</button><button class="btn" data-act="rk-imp-go" data-m="4"'+(b?'':' disabled')+'>Notés 4 ★ et plus ('+b+')</button><button class="btn" data-act="rk-imp-go" data-m="like"'+(c?'':' disabled')+'>Coups de cœur ('+c+')</button></div>'+(rkJLiked().length?'<div class="row" style="margin-top:8px"><button class="btn primary" data-act="rk-liked">Classer mes '+rkJLiked().length+' coups de cœur par duels</button></div><p class="note">Tes films likés, même sans note, un par un : tu choisis entre eux et ton classement.</p>':'')+(RK.sv.pile.length?'<div class="row" style="margin-top:8px"><button class="btn" data-act="sv-pile">Placer ma pile ('+RK.sv.pile.length+')</button></div>':'')+'</section>'+
    '<section class="rk-imp"><h3>Depuis Letterboxd</h3><p class="muted">Sur Letterboxd : ta liste → Export (fichier .csv), ou Réglages → Import &amp; Export → Export your data (fichier <code>ratings.csv</code>). Une liste garde son ordre ; un fichier de notes donne la note de départ.</p>'+
    '<input id="rk-file" type="file" accept=".csv,text/csv"><textarea id="rk-paste" rows="3" placeholder="…ou colle ici le contenu du fichier CSV"></textarea><div class="row"><button class="btn primary" data-act="rk-imp-csv">Importer le texte collé</button><span class="note" id="rk-imp-msg"></span></div></section>'+
    '<div class="row rk-ed-b"><button class="btn ghost" data-act="rk-close">Fermer</button></div>';
}
function rkImpBind(){const f=document.getElementById("rk-file");if(f)f.addEventListener("change",()=>{const fl=f.files[0];if(!fl)return;fl.text().then(t=>rkImpCSV(t,fl.name)).catch(()=>toast("Fichier illisible"));});}
ACTS["rk-imp-go"]=el=>rkAddMany(rkFromRated(rkJImportList(el.dataset.m)),"ton journal");
ACTS["rk-imp-csv"]=()=>{const t=(document.getElementById("rk-paste")||{}).value||"";if(t.trim())rkImpCSV(t,"le texte collé");};
function rkImpCSV(text,src){
  const rows=parseCSV(String(text).replace(/^﻿/,""));
  const hi=rows.findIndex(r=>r.some(c=>/^(name|title)$/i.test(c.trim()))&&r.some(c=>/^year$/i.test(c.trim())));
  const msg=document.getElementById("rk-imp-msg");
  if(hi<0){if(msg)msg.textContent="Colonnes « Name » (ou « Title ») et « Year » introuvables : est-ce bien un export Letterboxd ?";return;}
  const H=rows[hi].map(c=>c.trim().toLowerCase()),cn=H.findIndex(c=>c==="name"||c==="title"),cy=H.indexOf("year"),cp=H.indexOf("position"),cr=H.indexOf("rating");
  const data=rows.slice(hi+1).filter(r=>r[cn]&&r[cn].trim()).map((r,i)=>({t:r[cn].trim(),a:+r[cy]||null,pos:cp>=0?+r[cp]||i+1:i+1,rt:cr>=0?parseFloat(String(r[cr]).replace(",",".")):NaN}));
  if(!data.length){if(msg)msg.textContent="Aucun film trouvé dans ce fichier.";return;}
  let list;
  if(cr>=0&&data.some(d=>!isNaN(d.rt)))list=rkFromRated(data.filter(d=>!isNaN(d.rt)&&d.rt>0).map(d=>({t:d.t,a:d.a,r:[d.rt],like:false,last:""})));
  else{const N=data.length,step=Math.min(0.01,4/N),base=RK.items.length?Math.min(5,RK.items[0].n):5;list=data.sort((a,b)=>a.pos-b.pos).map((d,i)=>({t:d.t,a:d.a,n:r3(base-i*step)}));}
  rkAddMany(list,src);
}

/* ---------- profil public : top 10 ---------- */
function rkProfileSec(p,isMe){
  const L=isMe?rkPublic():(Array.isArray(p.rk)?p.rk:[]);
  if(!L.length)return "";
  return '<section class="lb-sec">'+lbHead(isMe?"Mon top 10":"Son top 10",isMe?"#mon-classement":"",isMe?"Tout le classement":"")+'<ol class="rk-pf">'+L.map((x,i)=>{const o={t:x[0],a:x[1],k:rkKey(x[0],x[1])};return '<li>'+rkPo(o,"sm")+'<span class="rk-rank">'+(i+1)+'</span><small>'+rkFmt(x[2])+'</small></li>';}).join("")+'</ol></section>';
}

/* ---------- « Ai-je vu ce film ? » (v68) : des films défilent pour réveiller la mémoire ----------
   RK.sv = {no:[clés « pas vu »], vu:[clés « vu, sans plus »], pile:[films vus à placer plus tard]} ; clé = "m"+id TMDB, sinon le slug.
   Paquet : catalogue sans les films classés, du journal, de la liste À voir ni déjà passés en revue.
   Ordre : célébrité (votes TMDB) + affinités du top (cinéastes, décennies, pays, genres) + un peu de hasard.
   Vu → le placer maintenant (duels), plus tard (pile) ou « vu, sans plus ». Clavier ← → ↓ Z, glissement au doigt.
   Base : data/users/<uid>/rank-seen {no,vu,pile}, fusionnée entre appareils. */
const RK_SVMAX=4000;
const RK_GENRES=["Drame","Comédie","Action","Aventure","Policier","Thriller","Horreur","Science-fiction","Fantastique","Animation","Romance","Guerre","Western","Historique","Musical","Documentaire","Familial","Mystère"];
function rkSvInit(){
  const s=RK.sv&&typeof RK.sv==="object"?RK.sv:{},str=a=>Array.from(new Set((Array.isArray(a)?a:[]).filter(x=>typeof x==="string"&&x).map(x=>x.slice(0,200)))).slice(-RK_SVMAX);
  RK.sv={no:str(s.no),vu:str(s.vu),pile:(Array.isArray(s.pile)?s.pile:[]).map(rkClean).filter(Boolean).slice(0,2000),skip:(Array.isArray(s.skip)?s.skip:[]).map(rkClean).filter(Boolean).slice(0,2000)};
}
/* v108 : « vu, sans classer » = RK.sv.skip (films complets, comme la pile) ; jamais reproposés ni remis dans la pile */
function rkSkipHas(x){return RK.sv.skip.some(s=>s.k===x.k||(x.tm&&s.tm===x.tm)||(x.fid&&s.fid===x.fid));}
function rkSkipAdd(x){if(!x)return;const P=RK.sv.pile,i=P.findIndex(p=>p.k===x.k);if(i>=0)P.splice(i,1);if(!rkSkipHas(x))RK.sv.skip.unshift(x);}
function rkSkipDel(k){const a=RK.sv.skip,i=a.findIndex(s=>s.k===k);return i>=0?a.splice(i,1)[0]:null;}
rkSvInit();
function rkSvMerge(d){
  const u=(a,b)=>(Array.isArray(b)?b:[]).concat(a);
  RK.sv.no=u(RK.sv.no,d.no);RK.sv.vu=u(RK.sv.vu,d.vu);
  const ks=new Set(RK.sv.pile.map(x=>x.k));
  (Array.isArray(d.pile)?d.pile:[]).forEach(x=>{const c=rkClean(x);if(c&&!ks.has(c.k)){ks.add(c.k);RK.sv.pile.push(c);}});
  const ks2=new Set(RK.sv.skip.map(x=>x.k));
  (Array.isArray(d.skip)?d.skip:[]).forEach(x=>{const c=rkClean(x);if(c&&!ks2.has(c.k)){ks2.add(c.k);RK.sv.skip.push(c);}});
  rkSvInit();rkLocal();
}
function rkSvKey(o){return o.tm?"m"+o.tm:String(o.k||rkKey(o.t,o.a));}
function rkSvSave(){rkLocal();clearTimeout(RKTIMER);RKTIMER=setTimeout(rkWrite,900);}
function rkSvNew(){return {deck:[],f:{m:"toi",dec:"",p:"",g:""},hist:[],c:{vu:0,no:0,w:0},prof:null,ask:false,open:false,busy:false};}

/* ce que dit le top : cinéastes, décennies, pays, genres (pondérés par le rang) */
function rkSvProfile(){
  const P={d:{},dc:{},dec:{},p:{},g:{}};
  const add=(o,w,rank)=>{
    const c=rkFind(o.t,o.a)||{},r=o.r||c.r,p=o.p||c.p,g=c.g||o.g,a=o.a||c.a;
    if(r)String(r).split(/\s*,\s*/).slice(0,2).forEach(x=>{const n=norm(x);if(!n)return;P.d[n]=(P.d[n]||0)+w;if(rank)P.dc[n]=(P.dc[n]||0)+1;});
    if(a){const d=Math.floor(a/10)*10;P.dec[d]=(P.dec[d]||0)+w;}
    if(p&&PAYS_NOM[p])P.p[p]=(P.p[p]||0)+w;
    if(g){const gn=norm(g),G=RK_GENRES.find(x=>gn.includes(norm(x)));if(G)P.g[G]=(P.g[G]||0)+w;}
  };
  RK.items.slice(0,200).forEach((x,i)=>add(x,1+(200-i)/200,1));
  JOURNAL.entries.forEach(e=>{if(+e.r>=4)add({t:e.t,a:e.a},0.6,0);});
  const top=o=>{let b=null,v=0;Object.keys(o).forEach(k=>{if(o[k]>v){v=o[k];b=k;}});return b;};
  const mx=o=>Math.max(1,...Object.values(o));
  P.mdec=mx(P.dec);P.mp=mx(P.p);P.mg=mx(P.g);P.topDec=+top(P.dec)||0;P.topP=top(P.p);
  P.gl=Object.keys(P.g).map(k=>[norm(k),P.g[k]]);
  return P;
}
/* ce qu'on ne repropose pas */
function rkSvSeenSet(){
  const S=new Set(RK.sv.no.concat(RK.sv.vu)),T=new Map();
  RK.sv.pile.concat(RK.sv.skip).forEach(x=>{S.add(rkSvKey(x));S.add(x.k);if(x.fid)S.add("f"+x.fid);});
  RK.items.forEach(x=>{S.add(rkSvKey(x));S.add(x.k);if(x.fid)S.add("f"+x.fid);});
  const tA=(t,a)=>{const n=norm(t||"");if(!n)return;if(!T.has(n))T.set(n,[]);T.get(n).push(+a||0);};
  JOURNAL.entries.forEach(e=>tA(e.t,e.a));(JOURNAL.watch||[]).forEach(w=>tA(w.t,w.a));
  return {S:S,T:T};
}
function rkSvOut(o,X){
  if(X.S.has(rkSvKey(o))||X.S.has(o.k||rkKey(o.t,o.a))||(o.fid&&X.S.has("f"+o.fid)))return true;
  for(const s of o.s){const ys=X.T.get(s);if(ys&&ys.some(y=>!y||!o.a||Math.abs(y-o.a)<=1))return true;}
  return false;
}
function rkSvBuild(n){
  const G=RKG.sv,f=G.f,P=G.prof||(G.prof=rkSvProfile()),X=rkSvSeenSet(),Y=new Date().getFullYear();
  const inDeck=new Set(G.deck.map(rkSvKey)),filt=!!(f.dec||f.p||f.g),fg=f.g?norm(f.g):"",hit=[];
  for(const o of rkCatalog()){
    if(!o.a||o.a>Y)continue;
    if(f.dec&&Math.floor(o.a/10)*10!==+f.dec)continue;
    if(f.p&&o.p!==f.p)continue;
    const gn=o.g?norm(o.g):"";
    if(fg&&!gn.includes(fg))continue;
    const nv=o.nv||0;if(nv<(f.m==="cin"?20:filt?60:250))continue;
    let dw=0;if(o.r){const ds=o.r.indexOf(",")<0?[o.rn]:o.r.split(/\s*,\s*/).map(norm);ds.forEach(d=>{if(P.d[d]>dw)dw=P.d[d];});}
    if(f.m==="cin"&&!dw)continue;
    if(inDeck.has(rkSvKey(o))||rkSvOut(o,X))continue;
    const pop=Math.log10(1+Math.min(nv,40000)),img=o.fid||rkAffTm(o.tm)?1:0;
    let gw=0;if(gn)P.gl.forEach(([k,w])=>{if(w>gw&&gn.includes(k))gw=w;});
    let sc;
    if(f.m==="pop")sc=pop*2+img*.3+Math.random()*.7;
    else if(f.m==="cin")sc=Math.min(1,dw/2)*3+pop*.8+Math.random()*.9;
    else sc=pop*1.1+Math.min(1,dw/3)*2.6+(P.dec[Math.floor(o.a/10)*10]||0)/P.mdec*1.1+(P.p[o.p]||0)/P.mp*.9+gw/P.mg*.6+img*.4+Math.random()*1.5;
    hit.push([sc,o]);
  }
  /* variété : 2 films au plus par cinéaste dans un paquet (sauf « Mes cinéastes » : 3), jamais deux de suite */
  hit.sort((a,b)=>b[0]-a[0]);
  const per={},out=[],cap=f.m==="cin"?3:2,wait=[];
  for(const [,o] of hit){
    if(out.length>=n)break;
    const d=o.rn||"";if(d&&(per[d]||0)>=cap)continue;
    const last=out[out.length-1];
    if(d&&last&&last.rn===d){wait.push(o);continue;}
    if(d)per[d]=(per[d]||0)+1;out.push(o);
    const w=wait.findIndex(x=>x.rn!==o.rn&&(per[x.rn]||0)<cap);if(w>=0&&out.length<n){const x=wait.splice(w,1)[0];per[x.rn]=(per[x.rn]||0)+1;out.push(x);}
  }
  return out;
}
function rkSvFill(){const G=RKG.sv;if(G&&G.deck.length<5)G.deck=G.deck.concat(rkSvBuild(30));}
function rkSvWhy(o){
  const P=RKG.sv.prof||{},dc=P.dc||{};
  for(const d of (o.r?String(o.r).split(/\s*,\s*/):[])){const c=dc[norm(d)];if(c)return c>1?"Tu as "+c+" films de "+d+" dans ton classement.":"Tu as déjà un film de "+d+" dans ton classement.";}
  if(o.src==="site")return "Un film qui a sa fiche sur La Bobine.";
  if((o.nv||0)>=15000)return "L’un des films les plus vus au monde.";
  const dec=o.a?Math.floor(o.a/10)*10:0;
  if(dec&&P.topDec===dec&&RK.items.length>=5)return "Les années "+dec+" : la décennie la plus présente dans ton top.";
  if(o.p&&P.topP===o.p&&PAYS_NOM[o.p]&&RK.items.length>=5)return "Cinéma de ce coin du monde ("+PAYS_NOM[o.p]+"), très présent dans ton top.";
  if((o.nv||0)>=4000)return "Un film très connu : beaucoup l’ont vu.";
  return "Peut-être un souvenir enfoui…";
}

/* affichage */
function rkSvFace(o){
  const im=rkImg(o),k=rkSvKey(o);
  const sub=[o.vo&&norm(o.vo)!==norm(o.t)?o.vo:"",o.en&&norm(o.en)!==norm(o.t)&&(!o.vo||norm(o.en)!==norm(o.vo))?o.en:""].filter(Boolean);
  const meta=[o.p&&PAYS_NOM[o.p]?PAYS_NOM[o.p]:""].concat(o.g?String(o.g).split(/s*,s*/).slice(0,2):[]).filter(Boolean);
  return '<div class="sv-face'+(im?' img':'')+'" style="'+grad(o.p&&CATS[o.p]?o.p:hashKey(k))+'">'+
    (im?'<img loading="lazy" decoding="async" src="'+esc(im)+'" alt="" draggable="false">':'<span class="sv-perf" aria-hidden="true"></span><span class="sv-yb" aria-hidden="true">'+(o.a||"")+'</span>')+
    '<div class="sv-txt"><span class="sv-y">'+(o.a||"")+'</span><h3>'+esc(o.t)+'</h3>'+
    (sub.length?'<p class="sv-vo">'+sub.map(esc).join(" · ")+'</p>':'')+
    (o.r?'<p class="sv-r">de '+esc(o.r)+'</p>':'')+
    (Array.isArray(o.c)&&o.c.length?'<p class="sv-c">avec '+esc(o.c.slice(0,3).join(", "))+'</p>':'')+
    (meta.length?'<p class="sv-m">'+meta.map(m=>'<span>'+esc(m)+'</span>').join("")+'</p>':'')+'</div></div>';
}
/* panneau d'infos à côté de la carte (grand écran seulement ; masqué sur téléphone où le texte est sur l'affiche) */
function rkSvInfo(o){
  const sub=[o.vo&&norm(o.vo)!==norm(o.t)?o.vo:"",o.en&&norm(o.en)!==norm(o.t)&&(!o.vo||norm(o.en)!==norm(o.vo))?o.en:""].filter(Boolean);
  const pays=o.p&&PAYS_NOM[o.p]?PAYS_NOM[o.p]:"",gs=o.g?String(o.g).split(/s*,s*/).slice(0,3).filter(Boolean):[];
  return '<div class="sv-info"><p class="sv-i-k">'+[o.a||"",pays].filter(Boolean).map(esc).join(" · ")+'</p><h3>'+esc(o.t)+'</h3>'+
    (sub.length?'<p class="sv-i-vo">'+sub.map(esc).join(" · ")+'</p>':'')+
    (o.r?'<p class="sv-i-r"><small>Réalisation</small>'+esc(o.r)+'</p>':'')+
    (Array.isArray(o.c)&&o.c.length?'<p class="sv-i-r"><small>Avec</small>'+esc(o.c.slice(0,4).join(", "))+'</p>':'')+
    (gs.length?'<p class="sv-i-g">'+gs.map(g=>'<span>'+esc(g)+'</span>').join("")+'</p>':'')+
    (o.ov?'<p class="sv-i-ov">'+esc(o.ov)+'</p>':'')+'</div>';
}
function rkSvAsk(){
  return '<div class="sv-ask" role="group" aria-label="Tu l’as vu"><p><b>Tu l’as vu !</b><br>Il entre dans ton classement ?</p>'+
    '<button class="btn primary" data-act="sv-place"><kbd>1</kbd>Le placer maintenant</button>'+
    '<button class="btn" data-act="sv-later"><kbd>2</kbd>Plus tard, dans ma pile</button>'+
    '<button class="btn" data-act="sv-meh"><kbd>3</kbd>Vu, sans plus</button>'+
    '<button class="mini" data-act="sv-back">← Retour</button></div>';
}
function rkSvStage(){
  const G=RKG.sv,o=G.deck[0];
  if(!o)return '<div class="sv-empty"><div><b>'+(G.f.m==="cin"&&!Object.keys((G.prof||{}).d||{}).length?'Classe d’abord quelques films.':'Plus aucun film à proposer ici.')+'</b><p class="muted">'+(G.f.m==="cin"?'« Mes cinéastes » propose les autres films des cinéastes de ton classement et de ton journal.':'Change d’époque, de pays ou de genre, ou passe à « Les plus célèbres ».')+'</p></div></div>';
  const back=G.deck.slice(1,3).map((b,i)=>'<div class="sv-card sv-back b'+(i+1)+'" aria-hidden="true">'+rkSvFace(b)+'</div>').reverse().join("");
  return '<div class="sv-pile">'+back+'<article class="sv-card sv-top'+(G.ask?' ask':'')+'" id="sv-top" aria-label="'+esc(o.t)+(o.a?' ('+o.a+')':'')+'">'+rkSvFace(o)+
      '<span class="sv-stamp s-vu" aria-hidden="true">Vu</span><span class="sv-stamp s-no" aria-hidden="true">Pas vu</span><span class="sv-stamp s-w" aria-hidden="true">À voir</span>'+(G.ask?rkSvAsk():'')+'</article></div>'+
    '<div class="sv-side">'+rkSvInfo(o)+'<p class="sv-why">'+esc(rkSvWhy(o))+'</p>'+(o.ov?'<p class="sv-ov">'+esc(o.ov)+'</p>':'')+
    '<div class="sv-acts"'+(G.ask?' hidden':'')+'><button class="sv-b no" data-act="sv-no" title="Flèche gauche"><span aria-hidden="true">←</span> Pas vu</button><button class="sv-b w" data-act="sv-w" title="Flèche bas"><span aria-hidden="true">↓</span> À voir</button><button class="sv-b vu" data-act="sv-vu" title="Flèche droite">Vu <span aria-hidden="true">→</span></button><button class="sv-b skip" data-act="sv-skip" title="Touche S : vu, mais je ne veux pas le classer">Vu, sans classer <kbd>S</kbd></button></div></div>';
}
function rkSvFoot(){
  const G=RKG.sv,c=G.c,P=RK.sv.pile.length;
  return '<div class="sv-cnt"><span><b>'+c.vu+'</b> vu'+(c.vu>1?'s':'')+'</span><span><b>'+c.no+'</b> pas vu'+(c.no>1?'s':'')+'</span><span><b>'+c.w+'</b> à voir</span>'+(G.hist.length?'<button class="mini" data-act="sv-undo" title="Touche Z">↶ Annuler</button>':'')+'</div>'+
    (P?'<button class="btn sv-pl" data-act="sv-pile" title="Place maintenant le dernier film vu, puis les suivants de la pile">Placer maintenant<b>'+P+'</b></button>':'')+
    '<p class="sv-keys">Clavier : ← pas vu · → vu · ↓ à voir · S vu sans classer · Z annuler. Sur téléphone, fais glisser la carte.</p>';
}
function rkSvHTML(){
  const G=RKG.sv;if(!G)return "";const f=G.f,Y=new Date().getFullYear(),decs=[];for(let d=1910;d<=Y;d+=10)decs.push(d);
  return '<div class="sv-h"><div><p class="eyebrow">Mon classement · mémoire</p><h2>Ai-je vu ce film ?</h2></div><button class="sv-x" data-act="rk-close" aria-label="Fermer">×</button></div>'+
    '<div class="sv-f"><div class="rk-seg" role="group" aria-label="Quels films">'+[["toi","Pour toi"],["pop","Les plus célèbres"],["cin","Mes cinéastes"]].map(([v,l])=>'<button data-act="sv-m" data-v="'+v+'" aria-pressed="'+(f.m===v)+'">'+l+'</button>').join("")+'</div>'+
      '<select id="sv-dec" aria-label="Époque"><option value="">Toutes les époques</option>'+decs.map(d=>'<option value="'+d+'"'+(f.dec===String(d)?' selected':'')+'>Années '+d+'</option>').join("")+'</select>'+
      '<select id="sv-p" aria-label="Pays"><option value="">Tous les pays</option>'+Object.keys(PAYS_NOM).sort((a,b)=>PAYS_NOM[a].localeCompare(PAYS_NOM[b],"fr")).map(p=>'<option value="'+p+'"'+(f.p===p?' selected':'')+'>'+esc(PAYS_NOM[p])+'</option>').join("")+'</select>'+
      '<select id="sv-g" aria-label="Genre"><option value="">Tous les genres</option>'+RK_GENRES.map(g=>'<option'+(f.g===g?' selected':'')+'>'+g+'</option>').join("")+'</select></div>'+
    '<div class="sv-stage" id="sv-stage">'+rkSvStage()+'</div><div class="sv-foot" id="sv-foot">'+rkSvFoot()+'</div>';
}
function rkSvDraw(){const st=document.getElementById("sv-stage"),ft=document.getElementById("sv-foot");if(!st){rkModalDraw();return;}st.innerHTML=rkSvStage();if(ft)ft.innerHTML=rkSvFoot();rkSvBind();}
function rkSvBindAll(){
  [["sv-dec","dec"],["sv-p","p"],["sv-g","g"]].forEach(([id,k])=>{const s=document.getElementById(id);if(s)s.addEventListener("change",()=>{const G=RKG.sv;G.f[k]=s.value;G.deck=[];G.ask=false;rkSvFill();rkSvDraw();});});
  rkSvBind();
}
/* glisser la carte : droite = vu, gauche = pas vu, bas = à voir */
function rkSvBind(){
  const c=document.getElementById("sv-top");if(!c||RKG.sv.ask)return;
  let x0=0,y0=0,dx=0,dy=0,on=false,id=null;
  const vars=(a,b,w)=>{c.style.setProperty("--vu",a);c.style.setProperty("--no",b);c.style.setProperty("--w",w);};
  c.addEventListener("pointerdown",e=>{if(e.button||RKG.sv.busy||e.target.closest("button,a"))return;on=true;id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=dy=0;try{c.setPointerCapture(id);}catch(_){}c.classList.add("drag");});
  c.addEventListener("pointermove",e=>{
    if(!on||e.pointerId!==id)return;dx=e.clientX-x0;dy=e.clientY-y0;
    c.style.transform="translate("+dx+"px,"+Math.max(-24,dy)+"px) rotate("+(dx/16).toFixed(2)+"deg)";
    const down=dy>Math.abs(dx);vars(down?0:Math.max(0,Math.min(1,dx/110)),down?0:Math.max(0,Math.min(1,-dx/110)),down?Math.max(0,Math.min(1,dy/110)):0);
  });
  const end=()=>{
    if(!on)return;on=false;c.classList.remove("drag");const ax=Math.abs(dx);
    if(dx<-100&&ax>dy)rkSvGo("no");
    else if(dy>100&&dy>ax)rkSvGo("w");
    else{c.style.transform="";vars(0,0,0);if(dx>100&&ax>dy)rkSvGo("vu");}
  };
  c.addEventListener("pointerup",end);c.addEventListener("pointercancel",end);
}
function rkSvFly(dir,done){
  const c=document.getElementById("sv-top"),G=RKG.sv;
  if(!c||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){done();return;}
  G.busy=true;c.classList.remove("drag");c.classList.add("fly-"+dir);setTimeout(()=>{G.busy=false;done();},240);
}
function rkSvObj(o){const f=o.fid?filmById(o.fid):null;return rkClean({k:o.k||rkKey(o.t,o.a),t:o.t,a:o.a,vo:o.vo,en:o.en,r:o.r||(f&&f.r),p:o.p||(f&&f.p),tm:o.tm||(f&&TMDB[f.id]&&TMDB[f.id].id),fid:o.fid,d:todayStr(),n:0});}
function rkSvGo(kind){
  const G=RKG.sv;if(!G||G.busy||!G.deck[0])return;const o=G.deck[0],k=rkSvKey(o);
  G.ask=false;
  /* v107 : « vu » met directement le film en tête de la pile « À placer » (sans doublon) et passe au suivant */
  if(kind==="vu"){const x=rkSvObj(o);if(x&&rkHas(x)<0){const P=RK.sv.pile,i=P.findIndex(p=>p.k===x.k);if(i>=0)P.splice(i,1);P.unshift(x);}G.c.vu++;toast("« "+o.t+" » est dans ta pile à placer");}
  else if(kind==="no"){RK.sv.no.push(k);G.c.no++;}
  else if(kind==="meh"){RK.sv.vu.push(k);G.c.vu++;}
  else if(kind==="skip"){rkSkipAdd(rkSvObj(o));G.c.vu++;toast("Vu, pas classé");}
  else if(kind==="later"){const x=rkSvObj(o);if(x)RK.sv.pile.push(x);G.c.vu++;}
  else if(kind==="w"){addWatch(o.t,o.a);G.c.w++;}
  ["no","vu"].forEach(a=>{if(RK.sv[a].length>RK_SVMAX)RK.sv[a].splice(0,RK.sv[a].length-RK_SVMAX);});
  G.hist.push({o:o,kind:kind});if(G.hist.length>60)G.hist.shift();
  rkSvSave();
  rkSvFly(kind==="no"?"l":kind==="w"?"d":"r",()=>{G.deck.shift();rkSvFill();rkSvDraw();});
}
ACTS["rk-sv"]=()=>{if(!RKG.sv)RKG.sv=rkSvNew();const G=RKG.sv;G.prof=null;G.ask=false;G.open=true;G.deck=[];rkSvFill();RKG.modal="seen";rkModalDraw();};
ACTS["sv-m"]=el=>{const G=RKG.sv;if(!G)return;G.f.m=el.dataset.v;G.deck=[];G.ask=false;rkSvFill();rkModalDraw();};
ACTS["sv-no"]=()=>rkSvGo("no");
ACTS["sv-w"]=()=>rkSvGo("w");
ACTS["sv-vu"]=()=>rkSvGo("vu");
ACTS["sv-later"]=()=>rkSvGo("later");
ACTS["sv-meh"]=()=>rkSvGo("meh");
ACTS["sv-skip"]=()=>rkSvGo("skip");
ACTS["sv-back"]=()=>{if(RKG.sv){RKG.sv.ask=false;rkSvDraw();}};
ACTS["sv-place"]=()=>{const G=RKG.sv;if(!G||!G.deck[0])return;const o=G.deck.shift();G.ask=false;G.c.vu++;G.hist.push({o:o,kind:"place"});rkSvStartIns(rkSvObj(o),"deck");};
ACTS["sv-pile"]=()=>{const x=rkSvNextPile();if(!x){toast("Ta pile est vide");return;}rkSvSave();rkSvStartIns(x,"pile");};
ACTS["sv-undo"]=()=>{
  const G=RKG.sv,h=G&&G.hist.pop();if(!h)return;const o=h.o,k=rkSvKey(o),kk=o.k||rkKey(o.t,o.a);
  const rm=(a,v)=>{const i=a.lastIndexOf(v);if(i>=0)a.splice(i,1);};
  let redraw=false;
  if(h.kind==="no"){rm(RK.sv.no,k);G.c.no--;}
  else if(h.kind==="meh"){rm(RK.sv.vu,k);G.c.vu--;}
  else if(h.kind==="skip"){rkSkipDel(kk);G.c.vu--;}
  else if(h.kind==="w"){const i=JOURNAL.watch.findIndex(w=>norm(w.t)===norm(o.t)&&(+w.a||0)===(+o.a||0));if(i>=0){JOURNAL.watch.splice(i,1);saveJournal();}G.c.w--;}
  else{const pi=RK.sv.pile.findIndex(p=>p.k===kk);if(pi>=0)RK.sv.pile.splice(pi,1);const ri=rkIdx(kk);if(ri>=0){RK.items.splice(ri,1);rkSave();redraw=true;}G.c.vu--;}
  G.ask=false;G.deck.unshift(o);rkSvSave();
  if(redraw)viewRank();else rkSvDraw();
  toast("Annulé : « "+o.t+" » revient");
};
function rkSvNextPile(){const P=RK.sv.pile;while(P.length&&(rkHas(P[0])>=0||rkSkipHas(P[0])))P.shift();return P.shift()||null;}
/* placement par duels depuis le défilement ou la pile ; on revient ensuite au défilement */
function rkSvStartIns(x,src){
  if(!x)return;const ja=rkJAvg(x);x.n=ja?r3(ja):4;
  /* duels resserrés : au-dessus les films que ton journal note au moins 1 ★ de plus, en dessous au moins 1 ★ de moins (bouton « tout le classement » pour élargir) */
  const I=RK.items;let lo=0,hi=I.length;
  if(ja){I.forEach((o,i)=>{const j=rkJAvg(o);if(j&&j>=ja+1)lo=i+1;});for(let i=lo;i<I.length;i++){const j=rkJAvg(I[i]);if(j&&j<=ja-1){hi=i;break;}}}
  RKG.ed=null;RKG.svBack=src;
  RKG.ins={x:x,lo:lo,hi:hi,q:0,tot:Math.max(1,Math.ceil(Math.log2(hi-lo+1))),was:false,from:-1,sv:src};RKG.modal="ins";
  if(lo>=hi){rkInsDone(lo);return;}
  rkModalDraw();
}
function rkSvBox(){
  const P=RK.sv.pile.length,n=RK.sv.no.length+RK.sv.vu.length+P;
  return '<section class="rk-box sv-promo"><p class="eyebrow">Mémoire</p><h3>Ai-je vu ce film ?</h3><p class="note">Des films défilent, tu réponds vu, pas vu ou à voir. Ceux que tu avais oubliés retrouvent leur place.</p>'+
    '<div class="row"><button class="btn primary" data-act="rk-sv">Faire défiler</button>'+(P?'<button class="btn" data-act="sv-pile">Placer ma pile ('+P+')</button>':'')+'</div>'+
    (n?'<p class="note">'+n.toLocaleString("fr-FR")+' film'+(n>1?'s':'')+' déjà passé'+(n>1?'s':'')+' en revue.</p>':'')+'</section>';
}
KEYS.push(e=>{
  if(RKG.modal!=="seen"||!RKG.sv||!document.getElementById("sv-stage"))return false;
  if(e.ctrlKey||e.metaKey||e.altKey||(e.target.closest&&e.target.closest("input,textarea,select")))return false;
  const G=RKG.sv,k=e.key;
  if(G.ask){
    if(k==="1")ACTS["sv-place"]();else if(k==="2")rkSvGo("later");else if(k==="3")rkSvGo("meh");
    else if(k==="ArrowLeft"||k==="Backspace"){G.ask=false;rkSvDraw();}else return false;
    e.preventDefault();return true;
  }
  if(k==="ArrowRight"||k==="v"||k==="V")rkSvGo("vu");
  else if(k==="ArrowLeft"||k==="n"||k==="N")rkSvGo("no");
  else if(k==="ArrowDown"||k==="a"||k==="A")rkSvGo("w");
  else if(k==="s"||k==="S")rkSvGo("skip");
  else if(k==="z"||k==="Z"||k==="Backspace")ACTS["sv-undo"]();
  else return false;
  e.preventDefault();return true;
});
