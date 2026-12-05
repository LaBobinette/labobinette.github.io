/* ---------- collection2.js (v112) : Collection de cartes, 2e génération ----------
   À charger APRÈS moncine.js (il en redéfinit quelques fonctions) et avant messages.js.
   A. Révélation par le dos (légendaires et full art) dans l’ouverture de booster
   B. Dos de carte travaillé, numéro « n° 012 / 660 », bouton « Retourner » + fiche technique dans la carte agrandie
   C. Classeurs (sagas, cinéastes, décennies, pays) : progression, favori, silhouettes, pages de 9
   D. Souhaits (S.wish) et échanges : « Tu donnes ⇄ Tu reçois », Accepter / Contre-proposer / Refuser
   Onglets : Classeurs · Mes cartes (l’écran d’avant, inchangé) · Catalogue · Souhaits.
   Noms réservés : K2, k2…, actions « k2-… », classes CSS « k2-… » (voir collection2.css). */
const K2={sagas:null,sagasP:null,cast:null,castP:null,st:"idle",tm:[],lines:[],fr:null,frAt:0,frBusy:0,ctr:null,PER:9};

/* ---------- données chargées à la demande (échec = on s’en passe) ---------- */
function k2Json(u){return fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);}
function k2LoadSagas(){
  if(K2.sagasP)return;
  K2.sagasP=k2Json("sagas.json").then(j=>{
    K2.sagas=j&&Array.isArray(j.s)?j.s:[];
    if(location.hash==="#collection"&&(G.k2tab||"cartes")==="classeurs")softRoute();
  });
}
function k2LoadCast(){
  if(K2.castP)return;
  K2.castP=k2Json("casting.json").then(j=>{K2.cast=j&&j.f?j.f:{};});
}

/* ---------- réserve de cartes : cardPool() reconstruit tout à chaque appel ; on le garde 4 secondes ---------- */
const k2CardPool=cardPool;
let k2PM=null;
cardPool=function(){
  const t=Date.now();
  if(k2PM&&k2PM.n===FILMS.length&&k2PM.c===CINEASTES.length&&t-k2PM.t<4000)return k2PM.l;
  const l=k2CardPool();k2PM={n:FILMS.length,c:CINEASTES.length,t,l};return l;
};
const k2Tot=()=>cardPool().length;
const k2No=c=>String(c.no||0).padStart(3,"0");
const k2NoTxt=c=>"n° "+k2No(c)+" / "+k2Tot();

/* ---------- pays : drapeaux (SVG du site quand il existe, sinon emoji) ---------- */
const K2_FL={francais:["fr","🇫🇷"],belge:[0,"🇧🇪"],hollywood:["us","🇺🇸"],canadien:[0,"🇨🇦"],mexicain:[0,"🇲🇽"],argentin:[0,"🇦🇷"],bresilien:[0,"🇧🇷"],chilien:[0,"🇨🇱"],amlatine:[0,"🌎"],
  britannique:["gb","🇬🇧"],espagnol:[0,"🇪🇸"],italien:["it","🇮🇹"],allemand:[0,"🇩🇪"],scandinave:[0,"🌍"],russe:[0,"🇷🇺"],esteurope:[0,"🌍"],iranien:[0,"🇮🇷"],moyenorient:[0,"🌍"],
  indien:["in","🇮🇳"],chinois:[0,"🇨🇳"],japonais:["jp","🇯🇵"],coreen:[0,"🇰🇷"],asiese:[0,"🌏"],africain:[0,"🌍"],oceanie:[0,"🌏"]};
function k2Flag(p){
  const x=K2_FL[p];if(!x)return "";
  return x[0]&&typeof sdFlag==="function"?sdFlag(x[0],18):'<span class="k2-fe" aria-hidden="true">'+x[1]+'</span> ';
}

/* ---------- souhaits, favoris, dates d’obtention (S.wish, S.cdate : voir core.js) ---------- */
function wishHas(id){const e=S.wish&&S.wish.d&&S.wish.d[id];return !!(e&&e.on);}
function wishSet(id,on){S.wish=S.wish||{v:1,d:{},fav:{}};S.wish.d[id]={on:on?1:0,u:Date.now()};save();}
function favHas(id){const e=S.wish&&S.wish.fav&&S.wish.fav[id];return !!(e&&e.on);}
function favSet(id,on){S.wish=S.wish||{v:1,d:{},fav:{}};S.wish.fav[id]={on:on?1:0,u:Date.now()};save();}
function wishList(){return Object.keys((S.wish&&S.wish.d)||{}).filter(wishHas);}
/* un souhait exaucé (carte obtenue) est retiré sans bruit */
function k2WishClean(){const L=wishList().filter(id=>(S.cards[id]||0)>0);if(!L.length)return L;L.forEach(id=>{S.wish.d[id]={on:0,u:Date.now()};});save();return L;}
/* date d’obtention : connue seulement pour les cartes gagnées depuis cette version (les anciennes restent à « ») */
function k2DateFix(){
  const t=todayStr();let ch=0;
  const own=()=>Object.keys(S.cards).filter(k=>S.cards[k]>0).concat(Object.keys(S.fa||{}).filter(k=>S.fa[k]>0).map(k=>"fa:"+k));
  if(!S.cdate){S.cdate={};own().forEach(k=>{S.cdate[k]="";});ch=1;}
  else own().forEach(k=>{if(!(k in S.cdate)){S.cdate[k]=t;ch=1;}});
  if(ch)save();
}
const k2Date=(id,fa)=>{const d=S.cdate&&S.cdate[(fa?"fa:":"")+id];try{return d?frDate(d):"";}catch(e){return "";}};

/* ---------- B. dos de carte ---------- */
const K2_REEL='<svg class="k2-reel" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 4"/><circle cx="50" cy="50" r="9" fill="currentColor"/><g fill="currentColor"><circle cx="50" cy="24" r="10"/><circle cx="72.5" cy="63" r="10"/><circle cx="27.5" cy="63" r="10"/></g><g fill="#0b0716"><circle cx="50" cy="24" r="5"/><circle cx="72.5" cy="63" r="5"/><circle cx="27.5" cy="63" r="5"/></g></svg>';
function k2RarLabel(c){return c.fa?"Full art":RAR[c.rar]||"";}
function k2Back(c,o){
  const col=COLLECTIONS.find(k=>k.n===c.col)||COLLECTIONS[0];
  const mid=o&&o.clues!=null?'<div class="k2-cl" aria-live="polite">'+o.clues+'</div>':K2_REEL+'<span class="k2-lg">La Bobine</span><span class="k2-q">?</span>';
  return '<div class="bcard back k2-bk k2r'+c.rar+(c.fa?' k2fa':'')+' tcol'+c.col+'"><div class="k2-bi"><i class="k2-neb"></i><i class="k2-ph l"></i><i class="k2-ph r"></i>'+
    '<span class="k2-rl">'+esc(k2RarLabel(c))+'</span><span class="k2-ed">'+esc(col.nom)+'</span><div class="k2-mid">'+mid+'</div><span class="k2-no mono">'+k2NoTxt(c)+'</span></div></div>';
}
const k2CardHTML=cardHTML;
cardHTML=function(c,owned,n,big){return owned?k2CardHTML(c,owned,n,big):k2Back(c);};

/* ---------- A. révélation par le dos ---------- */
const k2Special=c=>!!c&&(c.rar===4||!!c.fa);
function k2Count(c){
  const P=cardPool();
  if(c.fa)return "1 des "+P.filter(faEligible).length+" full art";
  const n=P.filter(x=>x.rar===c.rar).length,nm=["","communes","rares","épiques","légendaires"][c.rar]||"cartes";
  return "1 des "+n+" "+nm;
}
function k2Clues(c){
  const L=(k,v,cl)=>'<p class="k2-l'+(cl?" "+cl:"")+'">'+(k?'<small>'+k+'</small>':'')+v+'</p>',out=[];
  if(c.kind==="Film"){
    const f=c.f,cast=K2.cast&&K2.cast[f.id]&&K2.cast[f.id][0]&&K2.cast[f.id][0][1];
    out.push(L("","Film","k2-big"),L("","Sortie&nbsp;: "+f.a),L("",esc(c.g||"")));
    if(cast)out.push(L("Avec","&nbsp;<b>"+esc(cast)+"</b>"));
    out.push(L("Réalisé par","<b>"+esc(c.r)+"</b>"));
  }else{
    const cn=c.cn||{};
    out.push(L("","Cinéaste","k2-big"),L("","Vie&nbsp;: "+esc(c.sub||"")),L("Style","<b>"+esc(((cn.style||[])[0]||"").split(/[,:.]/)[0])+"</b>"));
  }
  out.push(L("",k2Flag(c.p)+esc(paysNom(c.p))),L("",esc(k2Count(c)),"k2-rar"));
  if(wishHas(c.id))out.push(L("","♥ Tu la voulais","k2-wsh"));
  return out;
}
function k2Stop(){K2.tm.forEach(clearTimeout);K2.tm=[];K2.st="idle";}
function k2Hint(){
  if(PK.f)return pkHint();
  return (K2.st==="run"?"Touche pour passer les indices":"Touche la carte pour découvrir ses indices")+" · "+(PK.i+1)+" / "+PK.d.length;
}
function k2DrawOpen(z,c){
  const rest=PK.d.length-PK.i-1;
  if(pkReduce())PK.f=true; // pas d’animation : la carte est montrée tout de suite
  const on=PK.f;
  z.innerHTML='<div class="pk-stage">'+
    Array.from({length:rest},(_,j)=>'<div class="pk-under" style="--k:'+(rest-j)+'">'+cardHTML(PK.d[PK.i+rest-j],false)+'</div>').join("")+
    '<div class="pk-card k2-pc k2h'+(c.fa?"f":c.rar)+(on?" k2-on":"")+'" data-act="pk-tap"><i class="k2-hl" aria-hidden="true"></i><div class="pk-flip'+(on?" on":"")+'"><div class="pk-face pk-b">'+k2Back(c,{clues:on?k2Clues(c).map(x=>x.replace('class="k2-l','class="k2-l k2-now')).join(""):""})+'</div><div class="pk-face pk-f">'+cardHTML(c,true,0,1)+(c.isNew?'<span class="newb">Nouvelle</span>':'')+'</div></div></div></div>'+
    '<p class="pk-hint">'+k2Hint()+'</p><div class="row k2-pbt">'+(on?'':'<button class="btn k2-pass" data-act="k2-pass">Passer</button>')+'<button class="btn ghost pk-skip" data-act="pk-all">Tout retourner</button></div>';
}
const k2PkDraw=pkDraw;
pkDraw=function(){
  k2Stop();
  const z=document.getElementById("pk");
  if(z&&PK.ph==="open"&&k2Special(PK.d[PK.i])){k2LoadCast();k2DrawOpen(z,PK.d[PK.i]);return;}
  k2PkDraw();
};
const k2PkClose=pkClose;
pkClose=function(){k2Stop();k2PkClose();};
/* indices ligne par ligne, puis la carte se retourne */
function k2Run(z){
  const c=PK.d[PK.i],cl=z.querySelector(".k2-cl");if(!cl)return;
  K2.st="run";K2.lines=k2Clues(c);let i=0;
  const h=z.querySelector(".pk-hint");if(h)h.textContent=k2Hint();
  const step=()=>{
    if(K2.st!=="run")return;
    if(i<K2.lines.length){cl.insertAdjacentHTML("beforeend",K2.lines[i++]);K2.tm.push(setTimeout(step,i===1?700:620));}
    else K2.tm.push(setTimeout(()=>k2Flip(z),850));
  };
  step();
}
function k2Flip(z){
  z=z||document.getElementById("pk");if(!z||PK.ph!=="open"||PK.f)return;
  const c=PK.d[PK.i],cl=z.querySelector(".k2-cl");
  K2.tm.forEach(clearTimeout);K2.tm=[];K2.st="idle";
  PK.f=true;
  const card=z.querySelector(".pk-card");if(!card)return;
  card.classList.add("k2-on");z.querySelector(".pk-flip").classList.add("on");
  if(c.rar>=3&&!pkReduce())card.classList.add("burst","b"+c.rar);
  const p=z.querySelector(".k2-pass");if(p)p.remove();
  const h=z.querySelector(".pk-hint");if(h)h.textContent=pkHint();
}
const k2PkTap=ACTS["pk-tap"];
ACTS["pk-tap"]=function(){
  const z=document.getElementById("pk");
  if(z&&PK.ph==="open"&&!PK.f&&!PK.busy&&k2Special(PK.d[PK.i])&&z.querySelector(".k2-cl")){
    if(!PK.force&&PK.sw&&Date.now()-PK.sw<450)return;
    if(K2.st==="idle")k2Run(z);else k2Flip(z); // un 2e toucher saute les indices
    return;
  }
  return k2PkTap.apply(this,arguments);
};
ACTS["k2-pass"]=()=>{const z=document.getElementById("pk");if(z&&PK.ph==="open"&&!PK.f&&k2Special(PK.d[PK.i]))k2Flip(z);};

/* ---------- B. carte agrandie : « Retourner » et fiche technique ---------- */
function k2Sheet(c,isFa){
  const R=(k,v)=>'<div class="k2-sr"><small>'+k+'</small><span>'+v+'</span></div>',rows=[];
  const fe=faEligible(c),faOwn=((S.fa||{})[c.id]||0)>0,dt=k2Date(c.id,isFa);
  if(c.kind==="Film"){
    rows.push(R("Année",c.a||"–"),R("Réalisé par",esc(c.r||"–")),R("Pays",k2Flag(c.p)+esc(paysNom(c.p))),R("Genres",esc(c.g||"–")));
    if(c.d)rows.push(R("Durée",esc(tcDur(c.d))));
  }else{
    const cn=c.cn||{};
    rows.push(R("Vie",esc(c.sub||"–")),R("Pays",k2Flag(c.p)+esc(paysNom(c.p))),R("Style",esc(((cn.style||[])[0]||"–").split(/[,:.]/)[0])),R("Films au site",FILMS.filter(x=>x.r===c.title).length));
  }
  rows.push(R("Rareté",esc(RAR[c.rar]||"")));
  if(fe)rows.push(R("Version full art",faOwn?"obtenue ✓":"pas encore"));
  rows.push(R("Obtenue le",dt?esc(dt):"date inconnue"));
  return '<div class="bcard back k2-bk k2-sheet k2r'+c.rar+(isFa?' k2fa':'')+'"><div class="k2-bi"><i class="k2-neb"></i><i class="k2-ph l"></i><i class="k2-ph r"></i>'+
    '<div class="k2-sh"><span class="k2-sht">Fiche technique</span><b class="k2-shn">'+esc(c.title)+'</b>'+rows.join("")+'</div><span class="k2-no mono">'+k2NoTxt(c)+'</span></div></div>';
}
const k2Zoom=ACTS["tc-zoom"];
ACTS["tc-zoom"]=function(el){
  k2Zoom.apply(this,arguments);
  const z=document.getElementById("tc-zoom");if(!z)return;
  const c0=cardPool().find(x=>x.id===el.dataset.id);if(!c0)return;
  const isFa=el.dataset.fa==="1",c=isFa?Object.assign({},c0,{fa:true}):c0;
  const zw=z.querySelector(".tc-zw"),card=zw&&zw.querySelector(".bcard");if(!zw||!card)return;
  const fl=document.createElement("div");fl.className="k2-fl";
  const ff=document.createElement("div");ff.className="k2-fc k2-ff";ff.appendChild(card); // la carte (et son reflet qui suit le doigt) est déplacée, pas recréée
  const fb=document.createElement("div");fb.className="k2-fc k2-fb";fb.innerHTML=k2Sheet(c,isFa);
  fl.appendChild(ff);fl.appendChild(fb);zw.appendChild(fl);
  const zb=z.querySelector(".tc-zb"),cl=zb&&zb.querySelector('[data-act="tc-close"]');
  if(zb){const b=document.createElement("button");b.className="btn";b.type="button";b.dataset.act="k2-flip";b.textContent="Retourner";b.setAttribute("aria-pressed","false");zb.insertBefore(b,cl);}
};
ACTS["k2-flip"]=el=>{
  const z=document.getElementById("tc-zoom"),fl=z&&z.querySelector(".k2-fl");if(!fl)return;
  const on=fl.classList.toggle("on");
  if(el){el.textContent=on?"Voir la face":"Retourner";el.setAttribute("aria-pressed",on?"true":"false");}
};

/* ---------- C. classeurs ---------- */
const K2_KIND={saga:["Saga","🎞️"],cine:["Cinéaste","🎬"],dec:["Décennie","📅"],pays:["Pays","🌍"]};
function k2Binders(){
  const pool=cardPool(),byId={};pool.forEach(c=>{byId[c.id]=c;});
  const films=pool.filter(c=>c.kind==="Film"&&c.id.startsWith("f-")),B=[];
  const yr=(a,b)=>(a.a||0)-(b.a||0)||a.title.localeCompare(b.title,"fr");
  (K2.sagas||[]).forEach(s=>{
    const cards=(s.f||[]).map(fid=>byId["f-"+fid]).filter(Boolean);
    if(cards.length>=2)B.push({id:"s-"+s.id,kind:"saga",n:s.n,cards:cards.slice().sort(yr)});
  });
  const by=(key)=>{const m={};films.forEach(c=>{const k=key(c);if(k!=null&&k!=="")(m[k]=m[k]||[]).push(c);});return m;};
  const dir=by(c=>c.r);
  Object.keys(dir).filter(r=>dir[r].length>=3).forEach(r=>{
    const cn=pool.find(c=>c.kind==="Cinéaste"&&c.title===r);
    B.push({id:"r-"+norm(r).replace(/ /g,"-"),kind:"cine",n:r,cards:(cn?[cn]:[]).concat(dir[r].slice().sort(yr))});
  });
  const dec=by(c=>c.a?Math.floor(c.a/10)*10:null);
  Object.keys(dec).sort().forEach(d=>B.push({id:"d-"+d,kind:"dec",n:"Années "+d,cards:dec[d].slice().sort(yr)}));
  const pays=by(c=>c.p);
  pool.filter(c=>c.kind==="Cinéaste"&&c.p).forEach(c=>{(pays[c.p]=pays[c.p]||[]).push(c);});
  Object.keys(pays).forEach(p=>B.push({id:"p-"+p,kind:"pays",n:paysNom(p),flag:p,cards:pays[p].slice().sort((a,b)=>(a.kind===b.kind?0:a.kind==="Cinéaste"?-1:1)||yr(a,b))}));
  B.forEach(b=>{b.own=b.cards.filter(c=>S.cards[c.id]).length;b.tot=b.cards.length;b.fav=favHas(b.id);});
  return B;
}
function k2BinderRow(b){
  const pct=b.tot?Math.round(100*b.own/b.tot):0,first=b.cards.find(c=>S.cards[c.id])||b.cards[0],th=first&&(first.f?posterImg(first.f.id):first.img);
  return '<li class="k2-br'+(b.own===b.tot?" done":"")+'"><button type="button" class="k2-bo" data-act="k2-bopen" data-id="'+esc(b.id)+'"><span class="k2-ic" aria-hidden="true">'+K2_KIND[b.kind][1]+(th?'<img loading="lazy" decoding="async" src="'+esc(th)+'" alt="" loading="lazy" onerror="this.remove()">':'')+'</span>'+
    '<span class="k2-bt"><small>'+K2_KIND[b.kind][0]+'</small><b>'+esc(b.n)+'</b><span class="k2-pb" role="img" aria-label="'+b.own+' sur '+b.tot+'"><i style="width:'+pct+'%"></i></span></span><span class="k2-cnt mono">'+b.own+'/'+b.tot+(b.own===b.tot?" ✓":"")+'</span></button>'+
    '<button type="button" class="k2-star'+(b.fav?" on":"")+'" data-act="k2-fav" data-id="'+esc(b.id)+'" aria-pressed="'+b.fav+'" aria-label="'+(b.fav?"Retirer des favoris":"Mettre en favori")+' : '+esc(b.n)+'">'+(b.fav?"★":"☆")+'</button></li>';
}
function k2Slot(c){
  const w=wishHas(c.id),th=c.f?posterImg(c.f.id)||c.img:c.img;
  return '<div class="k2-sl"><div class="k2-sil" aria-hidden="true"'+(th?' style="background-image:url('+esc(th)+')"':'')+'><b>?</b></div>'+
    '<button type="button" class="k2-hrt'+(w?" on":"")+'" data-act="k2-wish" data-id="'+esc(c.id)+'" aria-pressed="'+w+'" aria-label="'+(w?"Retirer des souhaits":"Ajouter aux souhaits")+' : '+esc(c.title)+'">'+(w?"♥":"♡")+'</button>'+
    '<span class="k2-cap">'+esc(c.title)+'</span><small class="k2-n mono">'+k2NoTxt(c)+'</small></div>';
}
const k2Cell=c=>S.cards[c.id]?'<div class="k2-sl own">'+cardHTML(c,true,S.cards[c.id])+'</div>':k2Slot(c);
function k2BinderView(b){
  const pages=Math.max(1,Math.ceil(b.tot/K2.PER)),p=Math.min(Math.max(0,G.k2p|0),pages-1),sl=b.cards.slice(p*K2.PER,(p+1)*K2.PER);
  const pct=b.tot?Math.round(100*b.own/b.tot):0;
  return '<div class="k2-bh" id="k2-bh"><button type="button" class="mini" data-act="k2-bback">‹ Classeurs</button><div class="k2-bn"><small>'+K2_KIND[b.kind][0]+'</small><h2>'+esc(b.n)+'</h2></div>'+
    '<button type="button" class="k2-star'+(b.fav?" on":"")+'" data-act="k2-fav" data-id="'+esc(b.id)+'" aria-pressed="'+b.fav+'" aria-label="'+(b.fav?"Retirer des favoris":"Mettre en favori")+'">'+(b.fav?"★":"☆")+'</button></div>'+
    '<div class="k2-bp"><span class="mono">'+b.own+' / '+b.tot+'</span><span class="k2-pb" role="img" aria-label="'+pct+' %"><i style="width:'+pct+'%"></i></span></div>'+
    '<div class="k2-pg">'+sl.map(k2Cell).join("")+Array.from({length:K2.PER-sl.length},()=>'<div class="k2-sl empty" aria-hidden="true"></div>').join("")+'</div>'+
    '<div class="k2-pn"><button type="button" class="btn ghost" data-act="k2-pg" data-d="-1"'+(p?"":" disabled")+'>‹ Page précédente</button><span class="mono">Page '+(p+1)+' / '+pages+'</span><button type="button" class="btn ghost" data-act="k2-pg" data-d="1"'+(p<pages-1?"":" disabled")+'>Page suivante ›</button></div>';
}
/* v113 : grandes listes par paquets de 60 (lots.js). K2L[clé]={items,render,opts} ; k2LotsInit() branche les conteneurs [data-k2l] déjà insérés */
const K2L={};
function k2Lots(key,items,render,tag){K2L[key]={items:items,render:render,tag:tag};return lotsHTML(items,render)+(items.length>LOTS_N?lotsSentinel(false,tag):"");}
function k2LotsInit(root){
  if(typeof lotsAttach!=="function")return;
  (root||document).querySelectorAll("[data-k2l]").forEach(h=>{const L=K2L[h.dataset.k2l];if(L)lotsAttach(h,L.items,L.render,{done:LOTS_N,tag:L.tag});});
}
function k2TabClasseurs(){
  k2LoadSagas();
  const B=k2Binders();
  if(G.k2b){const b=B.find(x=>x.id===G.k2b);if(b)return k2BinderView(b);G.k2b=null;}
  const k=G.k2bk||"tous",chips=[["tous","Tous"],["fav","Favoris"],["saga","Sagas"],["cine","Cinéastes"],["dec","Décennies"],["pays","Pays"]];
  let L=B.filter(b=>k==="tous"||(k==="fav"?b.fav:b.kind===k));
  L=L.sort((a,b)=>(b.fav-a.fav)||((a.own===a.tot)-(b.own===b.tot))||(b.own/b.tot-a.own/a.tot)||a.n.localeCompare(b.n,"fr"));
  return '<p class="note k2-lede">Remplis des classeurs : chaque carte que tu obtiens prend sa place. Touche l’étoile pour garder un classeur en tête de liste.</p>'+
    '<div class="filters k2-chips">'+chips.map(c=>'<button type="button" data-act="k2-bk" data-v="'+c[0]+'" aria-pressed="'+(k===c[0])+'">'+c[1]+'</button>').join("")+'</div>'+
    (L.length?'<ul class="k2-bl" data-k2l="bl">'+k2Lots("bl",L,k2BinderRow,"li")+'</ul>':'<div class="card"><p>'+(k==="fav"?"Aucun favori pour l’instant : touche une étoile ☆ sur un classeur.":(k==="saga"&&!K2.sagas?"Chargement des sagas…":"Aucun classeur ici."))+'</p></div>');
}
ACTS["k2-bk"]=el=>{G.k2bk=el.dataset.v;viewCollection();};
ACTS["k2-bopen"]=el=>{G.k2b=el.dataset.id;G.k2p=0;viewCollection();k2Top();};
ACTS["k2-bback"]=()=>{G.k2b=null;viewCollection();k2Top();};
ACTS["k2-pg"]=el=>{G.k2p=Math.max(0,(G.k2p|0)+(+el.dataset.d||0));viewCollection();const h=document.getElementById("k2-bh");if(h)h.scrollIntoView({block:"start"});};
ACTS["k2-fav"]=el=>{const id=el.dataset.id;favSet(id,!favHas(id));viewCollection();};
function k2Top(){const b=document.querySelector(".k2-bar");if(b)b.scrollIntoView({block:"start"});}

/* ---------- catalogue : toutes les cartes, dans l’ordre des numéros ---------- */
function k2CatList(){
  const f=G.k2c||(G.k2c={s:"toutes",k:"",r:0,q:"",n:60}),q=norm(f.q);
  return cardPool().filter(c=>(f.s==="toutes"||(f.s==="possedees")===!!S.cards[c.id])&&(!f.k||c.kind===f.k)&&(!f.r||c.rar===f.r)&&(!q||norm(c.title+" "+(c.sub||"")).includes(q)));
}
function k2CatRes(){
  const f=G.k2c,L=k2CatList();
  return '<p class="mono muted k2-count">'+L.length+' carte'+(L.length>1?"s":"")+'</p>'+(L.length?'<div class="k2-pg k2-cat" data-k2l="cat">'+k2Lots("cat",L,k2Cell)+'</div>':'<div class="card"><p>Aucune carte ne correspond.</p></div>');
}
function k2TabCatalogue(){
  const f=G.k2c||(G.k2c={s:"toutes",k:"",r:0,q:"",n:60});
  const ch=(k,v,l,on)=>'<button type="button" data-act="k2-cat" data-k="'+k+'" data-v="'+v+'" aria-pressed="'+on+'">'+l+'</button>';
  return '<div class="formrow k2-find"><label class="sr" for="k2-q">Chercher une carte</label><input id="k2-q" type="search" value="'+esc(f.q)+'" placeholder="Chercher une carte (titre, cinéaste…)" autocomplete="off"></div>'+
    '<div class="filters k2-chips">'+ch("s","toutes","Toutes",f.s==="toutes")+ch("s","possedees","Possédées",f.s==="possedees")+ch("s","manquantes","Manquantes",f.s==="manquantes")+'</div>'+
    '<div class="filters k2-chips">'+ch("k","","Tout",!f.k)+ch("k","Film","Films",f.k==="Film")+ch("k","Cinéaste","Cinéastes",f.k==="Cinéaste")+'<span class="k2-sep"></span>'+ch("r",0,"Toutes raretés",!f.r)+[4,3,2,1].map(r=>ch("r",r,RAR[r],f.r===r)).join("")+'</div>'+
    '<div id="k2-res">'+k2CatRes()+'</div>';
}
ACTS["k2-cat"]=el=>{const f=G.k2c;f[el.dataset.k]=el.dataset.k==="r"?+el.dataset.v:el.dataset.v;f.n=60;viewCollection();};
ACTS["k2-more"]=()=>{const g=document.querySelector("[data-k2l=cat]");if(g&&g._lots)g._lots.more();}; /* v113 : la suite se charge toute seule au défilement */
let k2QT=0;
document.addEventListener("input",e=>{
  if(e.target.id!=="k2-q"||!G.k2c)return;
  const v=e.target.value;clearTimeout(k2QT);
  k2QT=setTimeout(()=>{G.k2c.q=v;G.k2c.n=60;const r=document.getElementById("k2-res");if(r){r.innerHTML=k2CatRes();k2LotsInit(r);}},220);
});

/* ---------- D. souhaits ---------- */
ACTS["k2-wish"]=el=>{
  const id=el.dataset.id,on=!wishHas(id);wishSet(id,on);
  if((G.k2tab||"cartes")==="souhaits"&&!on){viewCollection();return;}
  document.querySelectorAll('[data-act="k2-wish"]').forEach(b=>{if(b.dataset.id!==id)return;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");b.textContent=on?"♥":"♡";});
  toast(on?"Ajoutée à tes souhaits":"Retirée de tes souhaits");
};
function k2FriendsLoad(){
  if(!DB||!UID||typeof trFriends!=="function"||K2.frBusy)return;
  if(K2.fr&&Date.now()-K2.frAt<60000)return;
  K2.frBusy=1;
  trFriends().then(L=>{K2.fr=L;K2.frAt=Date.now();}).catch(()=>{K2.fr=[];}).then(()=>{K2.frBusy=0;const e=document.getElementById("k2-fr");if(e)e.innerHTML=k2FriendsHTML();});
}
function k2FriendsHTML(){
  if(!DB||!UID)return '<p class="note">'+noAccMsg("Les échanges avec les amis arriveront avec les comptes, bientôt.","Les échanges fonctionnent sur claude.ai, connecté à ton compte.")+'</p>';
  if(!K2.fr)return '<p class="note">Chargement des collections de tes amis…</p>';
  const W=wishList().filter(id=>!S.cards[id]),rows=K2.fr.map(f=>({f,l:f.dbl.filter(id=>W.includes(id))})).filter(x=>x.l.length);
  if(!W.length)return '<p class="note">Ajoute des cartes à tes souhaits : les doublons de tes amis qui y correspondent apparaîtront ici.</p>';
  if(!rows.length)return '<p class="note">Aucun de tes amis n’a de doublon dans tes souhaits pour l’instant.</p>';
  return rows.map(x=>'<div class="k2-fr"><div class="k2-frh">'+avHTML(null,MSG.urls[x.f.id],"av-s",msgName(x.f.id))+'<b>'+esc(msgName(x.f.id))+'</b><small class="muted">'+x.l.length+' de tes souhaits en doublon</small></div><div class="k2-frc">'+
    x.l.map(id=>{const c=cardById(id);return c?'<div class="k2-fc1">'+trMini(c,"♥")+'<span class="tr-cap">'+esc(c.title)+'</span><button type="button" class="btn" data-act="k2-want" data-f="'+x.f.id+'" data-id="'+esc(id)+'">Proposer un échange</button></div>':"";}).join("")+'</div></div>').join("");
}
ACTS["k2-want"]=el=>{
  const f=K2.fr&&K2.fr.find(x=>x.id===el.dataset.f);if(!f)return;
  if(!myDoubles().length){toast("Il te faut au moins un doublon à proposer pour faire un échange.");return;}
  Object.assign(TR,{friends:K2.fr,step:3,to:f.id,w:el.dataset.id,g:null});
  trClose();
  const w=document.createElement("div");w.id="tr";w.className="crop-wrap share-wrap";document.body.appendChild(w);trDraw();
};
function k2TabSouhaits(){
  const W=wishList().map(id=>cardById(id)).filter(Boolean).filter(c=>!S.cards[c.id]).sort((a,b)=>b.rar-a.rar||(a.no-b.no));
  k2FriendsLoad();
  return '<section class="card k2-sec"><p class="eyebrow">Mes souhaits · '+W.length+'</p>'+(W.length?'<div class="k2-pg k2-cat" data-k2l="wish">'+k2Lots("wish",W,k2Slot)+'</div>':
      '<p class="note">Touche le cœur ♡ d’une carte manquante (dans le Catalogue ou un Classeur) pour la mettre ici. Si un ami a cette carte en double, tu pourras lui proposer un échange.</p>')+'</section>'+
    '<section class="card k2-sec"><p class="eyebrow">Chez tes amis</p><div id="k2-fr">'+k2FriendsHTML()+'</div></section>'+trSection();
}

/* la date d’obtention est notée avant le tirage (sinon les cartes du booster seraient comptées comme « anciennes ») */
const k2PackOpen=ACTS["pack-open"];
ACTS["pack-open"]=function(){try{k2DateFix();}catch(e){}return k2PackOpen.apply(this,arguments);};

/* ---------- onglets et écran de la collection ---------- */
function k2Bar(t){
  const pk=packsAvailable(),tab=(v,l)=>'<button type="button" data-act="k2-tab" data-v="'+v+'" aria-pressed="'+(t===v)+'"'+(t===v?' aria-current="page"':'')+'>'+l+'</button>';
  return '<div class="k2-bar"><div class="k2-tabs" role="group" aria-label="Sections de la collection">'+tab("classeurs","Classeurs")+tab("cartes","Mes cartes")+tab("catalogue","Catalogue")+tab("souhaits","Souhaits"+(wishList().length?" ("+wishList().length+")":""))+'</div>'+
    (t==="cartes"?'':'<button type="button" class="btn primary k2-open" data-act="pack-open"'+(pk?"":" disabled")+'>Booster ('+pk+')</button>')+'</div>';
}
ACTS["k2-tab"]=el=>{G.k2tab=el.dataset.v;viewCollection();};
const k2ViewCollection=viewCollection;
viewCollection=function(drawn){
  if(drawn)G.k2tab="cartes";
  const t=G.k2tab||"cartes";
  k2LoadCast();
  try{k2DateFix();const done=k2WishClean();if(drawn&&done.length)toast("Un de tes souhaits est exaucé !");}catch(e){console.warn(e);}
  if(t==="cartes"){
    k2ViewCollection(drawn);
    const h=app().querySelector(".section-h");
    if(h)h.insertAdjacentHTML("afterend",k2Bar(t));
    k2LotsInit(app()); /* v113 : grille « Mes cartes » par paquets */
    return;
  }
  setTab("moncine");
  if(typeof cardsFix==="function")cardsFix();
  const body=t==="classeurs"?k2TabClasseurs():t==="catalogue"?k2TabCatalogue():k2TabSouhaits();
  const pool=cardPool(),owned=pool.filter(c=>S.cards[c.id]).length;
  app().innerHTML=jTabs("c")+pageHead("Collection","Cartes à collectionner","").replace('class="section-h"','class="section-h jh"')+k2Bar(t)+
    '<div class="colprog"><span class="mono">'+owned+' / '+pool.length+' cartes</span><div class="colbar" role="img" aria-label="'+(pool.length?Math.round(100*owned/pool.length):0)+' % de la collection"><i style="width:'+(pool.length?Math.round(100*owned/pool.length):0)+'%"></i></div></div>'+
    '<div class="k2-body">'+body+'</div>';
  k2LotsInit(app());
};

/* ---------- D. échanges : « Tu donnes ⇄ Tu reçois », Accepter / Contre-proposer / Refuser ---------- */
trMsgHTML=function(m){
  const g=cardById(m.g),w=cardById(m.w);
  if(m.st!=="prop"){
    const ctr=m.st==="non"&&/autre chose/.test(m.txt||"");
    return '<div class="tr-msg"><b>'+(m.st==="ok"?"✓ Échange accepté":ctr?"↻ Contre-proposition à suivre":"✗ Échange refusé")+'</b>'+(g&&w?'<small class="muted">« '+esc(g.title)+' » ⇄ « '+esc(w.title)+' »</small>':'')+'</div>';
  }
  if(!g||!w)return '<div class="tr-msg"><b>Proposition d’échange</b></div>';
  const rec=m.box==="m",t=S.trades&&S.trades[m.id],ctr=!!m.ref;
  const give=rec?w:g,get=rec?g:w;
  let st;
  if(rec){
    const done=(t&&t.st)||m.rep;
    if(done==="ok")st='<p class="tr-st ok">Accepté ✓</p>';
    else if(done==="non")st='<p class="tr-st">'+(t&&t.ctr?"Contre-proposition envoyée":"Refusé")+'</p>';
    else if((S.cards[m.w]||0)>=2)st='<div class="k2-trb"><button class="btn primary k2-acc" data-act="tr-yes" data-id="'+m.id+'">Accepter</button><button class="btn" data-act="k2-ctr" data-id="'+m.id+'">Contre-proposer</button><button class="btn ghost" data-act="tr-no" data-id="'+m.id+'">Refuser</button></div>';
    else st='<p class="note">Tu n’as plus « '+esc(w.title)+' » en double.</p><button class="btn ghost" data-act="tr-no" data-id="'+m.id+'">Refuser</button>';
  }else{const s2=t&&t.st;st='<p class="tr-st'+(s2==="ok"?" ok":"")+'">'+(s2==="ok"?"Accepté ✓":s2==="non"?"Refusé : ta carte t’a été rendue":"En attente de réponse · ta carte est mise de côté")+'</p>';}
  return '<div class="tr-msg"><b>'+(ctr?(rec?"Contre-proposition d’échange":"Ta contre-proposition"):(rec?"Proposition d’échange":"Ta proposition d’échange"))+'</b>'+
    '<div class="tr-pair k2-pair"><div><small>Tu donnes</small>'+trMini(give,"")+'<span class="tr-cap">'+esc(give.title)+'</span></div><span class="tr-x" aria-hidden="true">⇄</span><div><small>Tu reçois</small>'+trMini(get,!S.cards[get.id]?(wishHas(get.id)?"♥ Souhaitée":"Nouvelle"):"")+'<span class="tr-cap">'+esc(get.title)+'</span></div></div>'+st+'</div>';
};
/* contre-proposer : je garde la carte que je donnais, je choisis une autre carte parmi les doublons de l’autre */
function k2CtrClose(){const w=document.getElementById("k2-ctr");if(w)w.remove();K2.ctr=null;}
function k2CtrDraw(){
  const w=document.getElementById("k2-ctr"),x=K2.ctr;if(!w||!x)return;
  const m=x.m,mine=cardById(m.w),name=esc(msgName(m.from));
  let h='<div class="crop-box share-box tr-box" role="dialog" aria-modal="true" aria-label="Contre-proposition"><p class="eyebrow">Contre-proposition à '+name+'</p>';
  if(!x.list)h+='<p class="note">Chargement de ses doublons…</p>';
  else if(!x.list.length)h+='<p>'+name+' n’a pas d’autre doublon à te proposer pour l’instant.</p>';
  else{
    h+='<div class="tr-want">'+trMini(mine)+'<div><h3>Tu donnes toujours « '+esc(mine.title)+' »</h3><p class="note">Choisis ce que tu veux recevoir à la place, parmi ses autres doublons. Tes souhaits ♥ sont en premier.</p></div></div>'+
      '<div class="tr-grid">'+x.list.map(c=>'<button type="button" class="tr-pick'+(x.pick===c.id?" on":"")+'" data-act="k2-ctr-pick" data-id="'+esc(c.id)+'" aria-pressed="'+(x.pick===c.id)+'">'+trMini(c,wishHas(c.id)&&!S.cards[c.id]?"♥ Souhaitée":S.cards[c.id]?"":"Nouvelle")+'<span class="tr-cap">'+esc(c.title)+'</span></button>').join("")+'</div>';
  }
  h+='<div class="row"><button class="btn ghost" type="button" data-act="k2-ctr-close">Annuler</button><button class="btn primary" type="button" data-act="k2-ctr-send"'+(x.pick?"":" disabled")+'>Envoyer la contre-proposition</button></div></div>';
  w.innerHTML=h;
}
ACTS["k2-ctr"]=async el=>{
  const m=(MSG.inbox||[]).find(x=>x.id===el.dataset.id);
  if(!m||m.k!=="echange"||m.st!=="prop"||m.rep||(S.trades&&S.trades[m.id]))return;
  if(!DB||!UID){toast(noAccMsg("Les échanges arriveront avec les comptes, bientôt.","Les échanges fonctionnent sur claude.ai, connecté à ton compte."));return;}
  if((S.cards[m.w]||0)<2){toast("Tu n’as plus cette carte en double.");return;}
  k2CtrClose();
  K2.ctr={m,list:null,pick:null};
  const w=document.createElement("div");w.id="k2-ctr";w.className="crop-wrap share-wrap";document.body.appendChild(w);k2CtrDraw();
  let dbl=[];
  try{const s=await DB.doc("profils/"+m.from).get();const p=s&&s.exists?(s.data()||{}):{};dbl=(Array.isArray(p.dbl)?p.dbl:[]).filter(x=>typeof x==="string"&&x!==m.g);}catch(e){console.warn("Contre-proposition",e);}
  if(!K2.ctr||K2.ctr.m!==m)return;
  const wr=c=>wishHas(c.id)&&!S.cards[c.id]?0:1,rw=cardById(m.w);
  K2.ctr.list=dbl.map(cardById).filter(Boolean).sort((a,b)=>wr(a)-wr(b)||(S.cards[a.id]?1:0)-(S.cards[b.id]?1:0)||Math.abs(a.rar-rw.rar)-Math.abs(b.rar-rw.rar));
  k2CtrDraw();
};
ACTS["k2-ctr-pick"]=el=>{if(K2.ctr){K2.ctr.pick=el.dataset.id;k2CtrDraw();}};
ACTS["k2-ctr-close"]=k2CtrClose;
ACTS["k2-ctr-send"]=async el=>{
  const x=K2.ctr;if(!x||!x.pick)return;
  const m=x.m;
  if(S.trades&&S.trades[m.id]){k2CtrClose();return;}
  if((S.cards[m.w]||0)<2){toast("Tu n’as plus cette carte en double.");return;}
  el.disabled=true;
  // 1) la proposition d’origine est écartée (l’autre récupère sa carte), 2) la nouvelle part : si 2 échoue, rien n’est bloqué
  const ok1=await msgSend(m.from,{k:"echange",st:"non",ref:m.id,g:m.g,w:m.w,txt:"Je te propose autre chose juste après."});
  if(!ok1){el.disabled=false;return;}
  S.trades=S.trades||{};S.trades[m.id]={o:0,from:m.from,g:m.g,w:m.w,st:"non",ctr:1,at:Date.now()};
  DB.doc("inbox/"+UID+"/m/"+m.id).update({rep:"non"}).catch(e=>console.warn(e));m.rep="non";
  const nid=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const ok2=await msgSend(m.from,{k:"echange",g:m.w,w:x.pick,st:"prop",ref:m.id,txt:""},nid);
  if(ok2){S.cards[m.w]--;S.trades[nid]={o:1,to:m.from,g:m.w,w:x.pick,st:"wait",at:Date.now(),ctr:1};}
  save();k2CtrClose();
  toast(ok2?"Contre-proposition envoyée à "+msgName(m.from):"La proposition est refusée, mais ta contre-proposition n’a pas pu partir : propose un échange depuis ta collection.");
  msgRefresh();
};
window.addEventListener("hashchange",k2CtrClose);
document.addEventListener("keydown",e=>{if(e.key==="Escape")k2CtrClose();});
document.addEventListener("click",e=>{if(e.target.id==="k2-ctr")k2CtrClose();});
