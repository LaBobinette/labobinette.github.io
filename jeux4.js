"use strict";
/* ===================== v104 : Six degrés, L'Affiche floue, Box-office, Qui a dit ? ===================== */
/* Données chargées à la demande : casting.json (TMDB), boxoffice.json (JP's Box-Office + 2e source), citations.json (Wikiquote). */
Object.assign(GAME_TXT,{"jeu-photogramme":"Deux modes : l’image zoomée ou l’affiche floue.","jeu-sixdegres":"Relie deux acteurs en six films au plus.","jeu-boxoffice":"Lequel a fait le plus d’entrées en France ?","jeu-quiadit":"Quel cinéaste a dit cette phrase ?"});
/* affiches TMDB (crédit dans le hub et dans l’en-tête du jeu) */
Object.assign(GAME_IMG,{"jeu-sixdegres":"tmdb/pulp-fiction-p.jpg","jeu-affiche":"tmdb/vertigo-p.jpg","jeu-boxoffice":"tmdb/titanic-p.jpg","jeu-quiadit":"tmdb/mepris-p.jpg"});
Object.assign(GAME_THEME,{"jeu-sixdegres":["#1D2B4F","#5A3E8C","🔗"],"jeu-affiche":["#2A1630","#7D3557","🖼️"],"jeu-boxoffice":["#4A3208","#9C7410","🎟️"],"jeu-quiadit":["#13343B","#3A6F6A","🗣️"]});
Object.assign(GAME_FILM,{"jeu-sixdegres":"pulp-fiction","jeu-affiche":"psychose","jeu-boxoffice":"titanic","jeu-quiadit":"mepris"});
function g4Json(u){return fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);}
function g4Loading(id){return '<div id="'+id+'"><section class="card"><p class="muted">Chargement…</p></section></div>';}
function g4Fail(id,what){const b=document.getElementById(id);if(b)b.innerHTML='<section class="card"><p>Impossible de charger '+what+'. Réessaie plus tard.</p></section>';}
function fmtN(n){return Number(n).toLocaleString("fr-FR");}
function g4P(id){const t=TMDB[id];return t&&t.p?t.p:"";}
function g4Reduced(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
/* bascule Photogramme / Affiche floue (même tuile dans la salle de jeux) */
function phModes(cur){
  const m=[["photogramme","#jeu-photogramme","🎞️ Le photogramme"],["affiche","#jeu-affiche","🖼️ L’Affiche floue"]];
  return '<nav class="gmodes" aria-label="Modes de jeu">'+m.map(x=>'<a href="'+x[1]+'"'+(x[0]===cur?' aria-current="page"':'')+'>'+x[2]+'</a>').join("")+'</nav>';
}

/* ---------- Six degrés ---------- */
/* v105 : graphe élargi (casting.json.x = films du grand catalogue, hors site), impasses signalées,
   recherche par nom (prop. 10), défi du jour (même paire pour tous, prop. 1), variante « avec les réalisateurs ». */
let SIXD=null;
function sxNorm(s){return String(s||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();}
function sxLoad(){
  if(SIXD)return Promise.resolve(SIXD);
  return g4Json("casting.json").then(j=>{
    if(!j||!j.f)return null;
    const X=j.x||{},FL={};
    Object.keys(j.f).forEach(s=>{const f=filmById(s);if(f)FL[s]={id:s,t:f.t,a:f.a,r:f.r||"",site:1};else if(X[s])FL[s]={id:s,t:X[s][0],a:X[s][1],r:X[s][2]||""};});
    SIXD={j:j,FL:FL,gr:[]};
    sxUse(0);
    return SIXD;
  });
}
/* graphe 0 : acteurs seulement ; graphe 1 : les réalisateurs comptent aussi comme maillons */
function sxBuild(dir){
  const j=SIXD.j,A={},F={},byName={};
  if(dir)Object.keys(j.n||{}).forEach(p=>{const k=sxNorm(j.n[p]);if(!(k in byName))byName[k]=String(p);});
  Object.keys(SIXD.FL).forEach(s=>{
    const L=j.f[s].map(x=>String(x[0]));
    if(dir)String(SIXD.FL[s].r||"").split(/\s+et\s+|,\s*/).map(x=>x.trim()).filter(Boolean).forEach(nm=>{const id=byName[sxNorm(nm)]||("r:"+nm);if(!L.includes(id))L.push(id);});
    F[s]=L;L.forEach(p=>{(A[p]=A[p]||[]).push(s);});
  });
  const piv=Object.keys(j.ph||{}).filter(p=>A[p]&&A[p].length>=2).sort();
  return {A:A,F:F,piv:piv};
}
function sxUse(dir){const k=dir?1:0;if(!SIXD.gr[k])SIXD.gr[k]=sxBuild(dir);const g=SIXD.gr[k];SIXD.A=g.A;SIXD.F=g.F;SIXD.piv=g.piv;}
function sxFilm(s){return SIXD.FL[s]||filmById(s);}
function sxName(p){p=String(p);if(p.startsWith("r:"))return p.slice(2);return (SIXD.j.n&&SIXD.j.n[p])||"?";}
function sxDirPic(n){const c=(typeof CINEASTES!=="undefined"&&CINEASTES||[]).find(x=>x.nom===n);return c&&c.ph||"";}
function sxPic(p,cls){
  p=String(p);const n=sxName(p),u=p.startsWith("r:")?sxDirPic(n):(SIXD.j.ph&&SIXD.j.ph[p]);
  if(u)return '<img loading="lazy" decoding="async" class="'+cls+'" src="'+esc(u)+'" alt="" loading="lazy">';
  const ini=n.split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join("").toUpperCase();
  return '<span class="'+cls+' sx-ini" aria-hidden="true">'+esc(ini)+'</span>';
}
function sxPoster(s){const p=g4P(s);return p?'<img loading="lazy" decoding="async" src="'+p+'" alt="" loading="lazy">':'<span class="sx-np" aria-hidden="true">🎬</span>';}
function sxDist(a,ban){
  const d={},q=[a];d[a]=0;
  for(let h=0;h<q.length;h++){const x=q[h];(SIXD.A[x]||[]).forEach(s=>{if(ban&&ban.has(s))return;SIXD.F[s].forEach(p=>{if(!(p in d)){d[p]=d[x]+1;q.push(p);}});});}
  return d;
}
/* plus court chemin de a vers b : [[film, personne], …] ; ban = films déjà utilisés */
function sxPath(a,b,ban){
  if(a===b)return [];
  const prev={},q=[a];prev[a]=null;
  for(let h=0;h<q.length;h++){
    const x=q[h],fl=SIXD.A[x]||[];
    for(let i=0;i<fl.length;i++){const s=fl[i];if(ban&&ban.has(s))continue;
      const cast=SIXD.F[s];
      for(let k=0;k<cast.length;k++){const p=cast[k];if(p in prev)continue;prev[p]=[x,s];
        if(p===b){const path=[];let c=b;while(prev[c]){path.unshift([prev[c][1],c]);c=prev[c][0];}return path;}
        q.push(p);}
    }
  }
  return null;
}
function sxHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function sxRng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function sxPair(st,rnd){
  const R=rnd||Math.random,pk=a=>a[Math.floor(R()*a.length)];
  const rec=st.rec=Array.isArray(st.rec)?st.rec:[];
  for(let k=0;k<40;k++){
    const a=pk(SIXD.piv),d=sxDist(a);
    const far=R()<0.5?3:2;
    let c=SIXD.piv.filter(p=>d[p]===far&&(rnd||!rec.includes(a+"-"+p)));
    if(!c.length)c=SIXD.piv.filter(p=>(d[p]===2||d[p]===3)&&(rnd||!rec.includes(a+"-"+p)));
    if(c.length){const b=pk(c);if(!rnd){rec.push(a+"-"+b);while(rec.length>40)rec.shift();}return {a:a,b:b,par:d[b]};}
  }
  return null;
}
/* défi du jour : même paire pour tout le monde (acteurs seulement, à 3 films de distance si possible) */
function sxDaily(){sxUse(0);const t=todayStr();return Object.assign(sxPair({},sxRng(sxHash("sixd|"+t)))||{},{day:t});}
function viewSixDegres(){
  setTab("jouer");
  app().innerHTML=gameHead("Six degrés","Relie deux actrices ou acteurs par les films qu’ils ont tournés : six films au plus. Plus ta chaîne est courte, plus tu marques.")+g4Loading("sx");
  sxLoad().then(P=>{if(location.hash!=="#jeu-sixdegres")return;if(!P||!P.piv.length)return g4Fail("sx","les castings");
    const st=gst("sixdegres"),t=todayStr();
    if(G.sx&&G.sx.live&&!G.sx.over){sxUse(G.sx.dir);sxDraw();return;}
    if(!st.daily||st.daily.d!==t)sxNew("jour");else sxNew();});
}
function sxNew(mode){
  const st=gst("sixdegres"),daily=mode==="jour",dir=!daily&&!!st.dir;
  if(daily&&st.daily&&st.daily.d===todayStr()&&st.daily.done){G.sx={daily:true,over:true,recap:true};sxUse(0);return sxDraw();}
  sxUse(dir);
  const pr=daily?sxDaily():sxPair(st);
  if(!pr||!pr.a)return g4Fail("sx","une paire d’acteurs");
  G.sx={a:pr.a,b:pr.b,par:pr.par,cur:pr.a,chain:[],film:null,hint:null,hints:0,over:false,won:false,daily:daily,dir:dir,live:true,q:""};
  if(daily){st.daily={d:todayStr(),a:pr.a,b:pr.b,par:pr.par,done:false};save();}
  sxDraw();
}
function sxUsed(){return new Set(G.sx.chain.map(c=>c[0]));}
/* une personne mène-t-elle encore quelque part ? (films non utilisés, hors celui qu’on vient de prendre) */
function sxOut(p,used,skip){return (SIXD.A[p]||[]).filter(s=>s!==skip&&!used.has(s)).length;}
function sxShareTxt(){
  const d=gst("sixdegres").daily||{};
  return "🔗 Six degrés du "+frDate(d.d||todayStr())+" : "+sxName(d.a)+" → "+sxName(d.b)+(d.won?" en "+d.n+" film"+(d.n>1?"s":"")+" (par "+d.par+")"+(d.hints?" avec "+d.hints+" indice"+(d.hints>1?"s":""):"")+" · "+d.pts+" pts "+"🎬".repeat(d.n):" : chaîne non bouclée")+" — La Bobine du jour";
}
function sxModes(){
  const g=G.sx||{},st=gst("sixdegres"),dd=st.daily&&st.daily.d===todayStr();
  return '<nav class="gmodes" aria-label="Modes de Six degrés"><button data-act="sx-mode" data-m="jour"'+(g.daily?' aria-current="page"':'')+'>📅 Défi du jour'+(dd&&st.daily.done?" ✓":"")+'</button><button data-act="sx-mode" data-m="libre"'+(!g.daily&&!g.dir?' aria-current="page"':'')+'>🎭 Acteurs</button><button data-act="sx-mode" data-m="dir"'+(!g.daily&&g.dir?' aria-current="page"':'')+'>🎬 Avec les réalisateurs</button></nav>';
}
function sxDraw(){
  const g=G.sx,box=document.getElementById("sx");if(!box||!g)return;
  const credit='<p class="note">Castings et portraits : <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB ↗</a> (huit premiers rôles de '+fmtN(Object.keys(SIXD.FL).length)+' films'+(g.dir?" ; les réalisateurs comptent aussi comme maillons":"")+').</p>';
  if(g.recap){
    const d=gst("sixdegres").daily;
    box.innerHTML=sxModes()+'<section class="card"><p class="eyebrow">Défi du jour · '+esc(frDate(d.d))+'</p><div class="sx-ends"><div class="sx-end">'+sxPic(d.a,"sx-ph")+'<b>'+esc(sxName(d.a))+'</b></div><span class="sx-arrow" aria-hidden="true">⟶</span><div class="sx-end">'+sxPic(d.b,"sx-ph")+'<b>'+esc(sxName(d.b))+'</b></div></div>'+
      '<div class="reveal '+(d.won?"ok":"ko")+'"><p>'+(d.won?"Bouclé en "+d.n+" film"+(d.n>1?"s":"")+" (par "+d.par+") · "+d.pts+" pts.":"Chaîne non bouclée aujourd’hui.")+'</p>'+(d.path?'<p class="muted">'+esc(d.path)+'</p>':'')+
      '<div class="row"><button class="btn primary" data-act="sx-share">Partager mon score</button><button class="btn ghost" data-act="sx-mode" data-m="libre">Partie libre</button></div><p class="note">Nouveau défi demain : la même paire pour tout le monde.</p></div></section>';
    return;
  }
  const used=sxUsed(),inChain=new Set([g.a].concat(g.chain.map(c=>c[1])));
  const ends='<div class="sx-ends"><div class="sx-end">'+sxPic(g.a,"sx-ph")+'<b>'+esc(sxName(g.a))+'</b><small>Départ</small></div><span class="sx-arrow" aria-hidden="true">⟶</span><div class="sx-end">'+sxPic(g.b,"sx-ph")+'<b>'+esc(sxName(g.b))+'</b><small>Arrivée</small></div></div>'+
    '<div class="row" style="justify-content:space-between"><span class="mono">'+(g.daily?"Défi du jour · ":"")+'Films : '+g.chain.length+' / 6</span><span class="mono muted">Par : '+g.par+' film'+(g.par>1?"s":"")+(g.hints?" · "+g.hints+" indice"+(g.hints>1?"s":""):"")+'</span></div>';
  const chain=g.chain.length?'<ol class="sx-chain"><li>'+esc(sxName(g.a))+'</li>'+g.chain.map(c=>{const f=sxFilm(c[0]);return '<li class="sx-f"><em>'+esc(f.t)+'</em> <span class="muted">('+f.a+')</span></li><li>'+esc(sxName(c[1]))+'</li>';}).join("")+'</ol>':'';
  let body="";
  if(g.over){
    const best=g.won?null:sxPath(g.a,g.b);
    body='<div class="reveal '+(g.won?"ok":"ko")+'"><p class="eyebrow">'+(g.won?"Chaîne réussie en "+g.chain.length+" film"+(g.chain.length>1?"s":"")+" · +"+g.pts+" pts":"Chaîne non bouclée")+'</p>'+
      (g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+
      (best?'<p>Un chemin le plus court ('+best.length+' film'+(best.length>1?"s":"")+') : '+esc(sxName(g.a))+best.map(c=>' → <em>'+esc(sxFilm(c[0]).t)+'</em> → '+esc(sxName(c[1]))).join("")+'.</p>':'')+
      (g.won&&g.chain.length>g.par?'<p class="muted">Le chemin le plus court tenait en '+g.par+' film'+(g.par>1?"s":"")+'.</p>':'')+
      '<div class="row">'+(g.daily?'<button class="btn primary" data-act="sx-share">Partager mon score</button><button class="btn ghost" data-act="sx-new">Partie libre</button>':'<button class="btn primary" data-act="sx-new">Nouvelle paire</button>')+'</div></div>';
  }else if(!g.film){
    const fl=(SIXD.A[g.cur]||[]).filter(s=>!used.has(s)).map(sxFilm).filter(Boolean).map(f=>{
      const nxt=SIXD.F[f.id].filter(p=>!inChain.has(p)&&(p===g.b||sxOut(p,used,f.id)>0));return {f:f,n:nxt.length};}).sort((x,y)=>(y.n>0)-(x.n>0)||x.f.a-y.f.a);
    body='<p class="qtext">Choisis un film avec '+esc(sxName(g.cur))+'</p>'+
      '<label class="sx-q"><span class="sx-sr">Chercher</span><input id="sx-q" type="search" autocomplete="off" placeholder="Chercher un film ou un nom (Entrée pour choisir)" value="'+esc(g.q||"")+'"></label><div id="sx-via" class="sx-via"></div>'+
      (fl.length?'<div class="sx-films">'+fl.map(x=>{const f=x.f;return '<button class="sx-fb'+(g.hint&&g.hint[0]===f.id?" hint":"")+(x.n?"":" dead")+'" data-act="sx-film" data-s="'+esc(f.id)+'" data-q="'+esc(sxNorm(f.t))+'"'+(x.n?"":" disabled")+'>'+sxPoster(f.id)+'<b>'+esc(f.t)+'</b><small>'+f.a+(x.n?"":" · impasse")+'</small></button>';}).join("")+'</div>':'<p class="muted">Plus aucun film disponible depuis cette personne : annule une étape.</p>');
  }else{
    const f=sxFilm(g.film),cast=SIXD.F[g.film].filter(p=>!inChain.has(p)).map(p=>({p:p,n:p===g.b?99:sxOut(p,used,g.film)})).sort((x,y)=>y.n-x.n);
    body='<div class="row sx-pickf">'+(g4P(f.id)?'<img loading="lazy" decoding="async" src="'+g4P(f.id)+'" alt="" loading="lazy">':'')+'<p class="qtext">Dans <em>'+esc(f.t)+'</em> ('+f.a+'), avec qui continuer ?</p></div>'+
      '<label class="sx-q"><span class="sx-sr">Chercher</span><input id="sx-q" type="search" autocomplete="off" placeholder="Taper un nom (Entrée pour choisir)" value="'+esc(g.q||"")+'"></label>'+
      '<div class="sx-cast">'+cast.map(x=>{const p=x.p,dead=x.n===0;return '<button class="sx-ab'+(p===g.b?" goal":"")+(dead?" dead":"")+(g.hint&&g.hint[0]===g.film&&g.hint[1]===p?" hint":"")+'" data-act="sx-actor" data-p="'+esc(p)+'" data-q="'+esc(sxNorm(sxName(p)))+'"'+(dead?" disabled":"")+'>'+sxPic(p,"sx-ph")+'<b>'+esc(sxName(p))+'</b><small>'+(p===g.b?"Arrivée !":dead?"impasse":x.n+" autre"+(x.n>1?"s":"")+" film"+(x.n>1?"s":""))+'</small></button>';}).join("")+'</div>'+
      '<div class="row"><button class="btn ghost" data-act="sx-back">← Autre film</button></div>';
  }
  const ctl=g.over?'':'<div class="row sx-ctl"><button class="btn ghost" data-act="sx-hint">💡 Indice (−15 pts)</button><button class="btn ghost" data-act="sx-undo"'+(g.chain.length?"":" disabled")+'>↶ Annuler une étape</button><button class="btn ghost" data-act="sx-give">Abandonner</button></div>';
  box.innerHTML=sxModes()+'<section class="card">'+ends+chain+body+ctl+credit+'</section>';
  if(g.q)sxFilter(g.q);
}
/* recherche au clavier : filtre la grille ; à l’étape « film », propose aussi les partenaires de jeu par leur nom */
function sxFilter(v){
  const g=G.sx;if(!g)return;g.q=v;const q=sxNorm(v).trim();
  document.querySelectorAll("#sx .sx-films [data-q], #sx .sx-cast [data-q]").forEach(b=>{b.hidden=!!q&&!b.dataset.q.includes(q)&&!(b.dataset.act==="sx-film"&&sxViaFor(b.dataset.s,q).length);});
  const via=document.getElementById("sx-via");if(!via)return;
  if(q.length<2){via.innerHTML="";return;}
  const used=sxUsed(),inChain=new Set([g.a].concat(g.chain.map(c=>c[1]))),out=[];
  (SIXD.A[g.cur]||[]).filter(s=>!used.has(s)).forEach(s=>sxViaFor(s,q).forEach(p=>{if(!inChain.has(p)&&out.length<8&&(p===g.b||sxOut(p,used,s)>0))out.push([s,p]);}));
  via.innerHTML=out.length?'<p class="note">Directement :</p>'+out.map(x=>{const f=sxFilm(x[0]);return '<button class="sx-vb" data-act="sx-via" data-s="'+esc(x[0])+'" data-p="'+esc(x[1])+'">'+esc(sxName(x[1]))+' <span class="muted">· via '+esc(f.t)+' ('+f.a+')</span></button>';}).join(""):"";
}
function sxViaFor(s,q){return (SIXD.F[s]||[]).filter(p=>p!==G.sx.cur&&sxNorm(sxName(p)).includes(q));}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="sx-q")sxFilter(e.target.value);});
document.addEventListener("keydown",e=>{
  if(!e.target||e.target.id!=="sx-q"||e.key!=="Enter")return;e.preventDefault();
  const vis=[...document.querySelectorAll("#sx .sx-films button:not([hidden]):not([disabled]), #sx .sx-cast button:not([hidden]):not([disabled])")],via=[...document.querySelectorAll("#sx-via button")];
  const one=vis.length===1?vis[0]:(!vis.length&&via.length===1?via[0]:null);
  if(one)one.click();else toast(vis.length+via.length?"Plusieurs résultats : précise le nom.":"Aucun résultat.");
});
function sxStep(s,p){
  const g=G.sx;g.chain.push([s,p]);g.cur=p;g.film=null;g.hint=null;g.q="";
  if(p===g.b)return sxEnd(true);
  if(g.chain.length>=6)return sxEnd(false);
  sxDraw();
}
function sxEnd(won){
  const g=G.sx;g.over=true;g.won=won;
  const st=gst("sixdegres");st.played=(st.played||0)+1;
  if(won){st.won=(st.won||0)+1;st.best=st.best?Math.min(st.best,g.chain.length):g.chain.length;
    g.pts=Math.max(10,100-20*(g.chain.length-g.par)-15*g.hints);st.pts=Math.max(st.pts||0,g.pts);g.xp=gameGain(Math.max(1,Math.round(g.pts/20))+(g.daily?2:0));}
  else{g.pts=0;g.xp=0;}
  if(g.daily&&st.daily&&st.daily.d===todayStr()){Object.assign(st.daily,{done:true,won:won,n:g.chain.length,pts:g.pts,hints:g.hints,
    path:won?sxName(g.a)+g.chain.map(c=>" → "+sxFilm(c[0]).t+" → "+sxName(c[1])).join(""):""});
    st.dailyStreak=won?((st.dailyLast===dayBefore(todayStr())?(st.dailyStreak||0):0)+1):0;st.dailyLast=todayStr();}
  save();sxDraw();if(typeof syncProfile==="function")syncProfile();
}
function dayBefore(t){const d=new Date(t+"T12:00:00");d.setDate(d.getDate()-1);return d.toISOString().slice(0,10);}
ACTS["sx-film"]=el=>{const g=G.sx;if(!g||g.over)return;g.film=el.dataset.s;g.q="";sxDraw();};
ACTS["sx-back"]=()=>{const g=G.sx;if(!g||g.over)return;g.film=null;g.q="";sxDraw();};
ACTS["sx-actor"]=el=>{const g=G.sx;if(!g||g.over||!g.film)return;sxStep(g.film,el.dataset.p);};
ACTS["sx-via"]=el=>{const g=G.sx;if(!g||g.over)return;sxStep(el.dataset.s,el.dataset.p);};
ACTS["sx-undo"]=()=>{const g=G.sx;if(!g||g.over||!g.chain.length)return;g.chain.pop();g.cur=g.chain.length?g.chain[g.chain.length-1][1]:g.a;g.film=null;g.hint=null;g.q="";sxDraw();};
ACTS["sx-hint"]=()=>{
  const g=G.sx;if(!g||g.over)return;
  const path=sxPath(g.cur,g.b,sxUsed());
  if(!path||!path.length){toast("Plus de chemin possible d’ici : annule une étape.");return;}
  if(g.chain.length+path.length>6){toast("Le plus court chemin d’ici dépasse six films : annule une étape.");}
  if(!g.hint||g.hint[0]!==path[0][0]){g.hints++;}
  g.hint=path[0];if(g.film&&g.film!==g.hint[0])g.film=null;g.q="";sxDraw();
};
ACTS["sx-give"]=()=>{const g=G.sx;if(!g||g.over)return;sxEnd(false);};
ACTS["sx-new"]=()=>sxNew();
ACTS["sx-mode"]=el=>{
  const m=el.dataset.m,st=gst("sixdegres"),g=G.sx;
  if(g&&!g.over&&!g.recap&&g.chain&&g.chain.length&&!confirm("Abandonner la chaîne en cours ?"))return;
  if(m==="jour")return sxNew("jour");
  st.dir=m==="dir";save();sxNew();
};
ACTS["sx-share"]=()=>{
  const t=sxShareTxt();
  if(navigator.share)navigator.share({text:t}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast("Score copié : colle-le où tu veux.")).catch(()=>toast(t));
  else toast(t);
};

/* ---------- L'Affiche floue ---------- */
const AF_BLUR=[30,22,15,10,6,3.5,1.5,0],AF_PTS=[100,85,70,55,40,30,20,10],AF_XP=[5,5,4,4,3,2,2,1],AF_MS=2200;
function afPool(){return FILMS.filter(f=>g4P(f.id));}
function viewAffiche(){
  setTab("jouer");afStop();
  app().innerHTML=gameHead("L’Affiche floue","Une affiche floue qui se précise peu à peu. Réponds tôt pour marquer gros : une seule réponse par affiche.")+phModes("affiche")+'<div id="af"></div>';
  G.af={score:0,n:0};afNext();
}
function afStop(){if(G.af&&G.af.tm){clearInterval(G.af.tm);G.af.tm=null;}}
function afNext(){
  const g=G.af,ALL=afPool(),st=gst("affiche"),rec=st.rec=Array.isArray(st.rec)?st.rec:[];
  if(!ALL.length)return;
  let pool=ALL.filter(f=>!rec.includes(f.id));if(!pool.length)pool=ALL;
  g.f=pick(pool);rec.push(g.f.id);while(rec.length>Math.min(80,ALL.length-4))rec.shift();
  /* v109 : leurres de la même époque (±10 ans), du même pays et du même genre quand c’est possible, jamais de la même série ni du même titre */
  const dec=qzProche(g.f,ALL.filter(x=>x.id!==g.f.id),3);
  if(dec.length<3)dec.push(...shuffle(ALL.filter(x=>x.id!==g.f.id&&!dec.includes(x))).slice(0,3-dec.length));
  g.opts=shuffle([g.f].concat(dec));g.lvl=0;g.over=false;g.won=false;g.pickI=null;g.xp=0;g.pts=0;
  afStop();afDraw();
  if(!g4Reduced())g.tm=setInterval(afTick,AF_MS);
}
function afTick(){
  const g=G.af;if(!g||g.over||location.hash!=="#jeu-affiche"){afStop();return;}
  if(document.hidden)return;
  if(g.lvl<AF_BLUR.length-1){g.lvl++;afPaint();}else afStop();
}
function afPaint(){
  const g=G.af,img=document.querySelector("#af .af-frame img"),lab=document.getElementById("af-lvl"),btn=document.querySelector('#af [data-act="af-more"]');
  if(img)img.style.filter="blur("+AF_BLUR[g.lvl]+"px)";
  if(lab)lab.textContent="Netteté "+(g.lvl+1)+" / "+AF_BLUR.length+" · "+AF_PTS[g.lvl]+" pts";
  if(btn&&g.lvl>=AF_BLUR.length-1){btn.disabled=true;btn.textContent="Affiche nette";}
}
function afDraw(){
  const g=G.af,box=document.getElementById("af");if(!box)return;const f=g.f;
  box.innerHTML='<section class="card"><div class="row" style="justify-content:space-between"><span class="mono">Score : '+g.score+' · '+g.n+' affiche'+(g.n>1?"s":"")+'</span><span class="mono muted" id="af-lvl">'+(g.over?"":"Netteté "+(g.lvl+1)+" / "+AF_BLUR.length+" · "+AF_PTS[g.lvl]+" pts")+'</span></div>'+
    '<div class="af-frame"><img loading="lazy" decoding="async" src="'+g4P(f.id)+'" alt="Affiche à deviner" style="filter:blur('+(g.over?0:AF_BLUR[g.lvl])+'px)"></div>'+
    (!g.over?'<div class="opts">'+g.opts.map((o,i)=>'<button class="opt" data-act="af-ans" data-i="'+i+'"><span class="k">'+"ABCD"[i]+'</span><span>'+esc(o.t)+'</span></button>').join("")+'</div>'+
      '<div class="row"><button class="btn ghost" data-act="af-more">Préciser l’affiche</button><span class="note">'+(g4Reduced()?"Défilement automatique coupé (réglage « réduire les animations ») : précise à la main.":"L’affiche se précise toute seule.")+'</span></div>'
    :'<div class="reveal '+(g.won?"ok":"ko")+'"><p class="eyebrow">'+(g.won?"Bravo ! +"+g.pts+" pts":(g.pickI!=null?"Raté : ce n’était pas « "+esc(g.opts[g.pickI].t)+" ». C’était…":"C’était…"))+'</p><h2>'+esc(f.t)+'</h2><p class="mono">'+f.a+' · '+esc(f.r)+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+
      tmdbNote(TMDB[f.id].id)+'<div class="row"><button class="btn primary" data-act="af-next">Affiche suivante</button><a class="btn ghost" href="#film-'+f.id+'">Fiche du film</a></div></div>')+'</section>';
}
ACTS["af-more"]=()=>{const g=G.af;if(!g||g.over||g.lvl>=AF_BLUR.length-1)return;g.lvl++;afPaint();};
ACTS["af-ans"]=el=>{
  const g=G.af;if(!g||g.over)return;afStop();const i=+el.dataset.i;
  g.over=true;g.n++;
  if(g.opts[i]===g.f){g.won=true;g.pts=AF_PTS[g.lvl];g.score+=g.pts;g.xp=gameGain(AF_XP[g.lvl]);}else{g.pickI=i;}
  const st=gst("affiche");st.played=(st.played||0)+1;if(g.won)st.won=(st.won||0)+1;st.best=Math.max(st.best||0,g.score);
  save();afDraw();
};
ACTS["af-next"]=afNext;

/* ---------- Box-office ---------- */
let BOX=null;
function boLoad(){if(BOX)return Promise.resolve(BOX);return g4Json("boxoffice.json").then(j=>{if(j&&Array.isArray(j.f)){j.f=j.f.filter(x=>filmById(x.id)&&x.e>0);BOX=j;}return BOX;});}
function boPair(g){
  const L=BOX.f;let a,b;
  for(let k=0;k<60;k++){
    a=pick(L);b=pick(L);if(a===b)continue;
    if(Math.max(a.e,b.e)/Math.min(a.e,b.e)<1.08)continue;
    const key=[a.id,b.id].sort().join("|");if(k<45&&g.recent.includes(key))continue;
    g.recent.push(key);if(g.recent.length>40)g.recent.shift();break;
  }
  return {p:[a,b],gi:a.e>b.e?0:1};
}
function boSrc(x){
  return '<a href="'+esc(x.s)+'" target="_blank" rel="noopener">'+esc(x.sn)+' ↗</a>'+(x.s2?' · <a href="'+esc(x.s2)+'" target="_blank" rel="noopener">'+esc(x.sn2||"2e source")+' ↗</a>'+(x.e2&&x.e2!==x.e?' ('+fmtN(x.e2)+')':''):'')+(x.d?' <span class="muted">· sources divergentes, chiffre principal retenu</span>':'');
}
function viewBoxOffice(){
  setTab("jouer");
  app().innerHTML=gameHead("Box-office","Deux films : lequel a fait le plus d’entrées en France ? Chiffres sourcés, trois vies.")+g4Loading("g-boxoffice");
  boLoad().then(B=>{
    if(location.hash!=="#jeu-boxoffice")return;
    if(!B||B.f.length<2)return g4Fail("g-boxoffice","les chiffres du box-office");
    streakGame("boxoffice","Box-office","Deux films : lequel a fait le plus d’entrées en France ? Chiffres sourcés, trois vies.",g=>boPair(g),
      (it,fb,lock)=>{
        const mx=Math.max(it.p[0].e,it.p[1].e);
        return boModes("duel")+'<p class="qtext">Lequel a fait le plus d’entrées en France ?</p><div class="bo-duel">'+it.p.map((x,i)=>{const f=filmById(x.id);
          return (i?'<span class="bo-vs" aria-hidden="true">ou</span>':'')+'<button class="bo-c'+(fb&&i===it.gi?" right":"")+(fb&&!fb.ok&&fb.i===i?" wrong":"")+'" data-act="bo-ans" data-i="'+i+'"'+(lock?" disabled":"")+'>'+(g4P(x.id)?'<img loading="lazy" decoding="async" src="'+g4P(x.id)+'" alt="" loading="lazy">':'')+'<b>'+esc(f.t)+'</b><small>'+f.a+(x.sf&&x.sf!==f.a?' · sorti en France en '+x.sf:'')+'</small>'+
            (fb?'<span class="bo-n">'+fmtN(x.e)+' entrées</span><span class="bo-bar"><i style="width:'+Math.max(4,Math.round(100*x.e/mx))+'%"></i></span>':'')+'</button>';}).join("")+'</div>'+
          (fb?'<div class="reveal '+(fb.ok?"ok":"ko")+'"><p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ Exact":"✗ Raté")+' : <em>'+esc(filmById(it.p[it.gi].id).t)+'</em> devance de '+fmtN(Math.abs(it.p[0].e-it.p[1].e))+' entrées.</p>'+
            it.p.map(x=>'<p class="note"><em>'+esc(filmById(x.id).t)+'</em> : '+boSrc(x)+'</p>').join("")+'</div>':'')+
          '<p class="note">'+esc(BOX.def||"")+(BOX.maj?' Chiffres relevés le '+esc(BOX.maj)+'.':'')+'</p>';
      });
  });
}
ACTS["bo-ans"]=el=>{const g=G.boxoffice;if(!g||!g.item||g.lock||g.over)return;const i=+el.dataset.i;g.answer(i===g.item.gi,i);};
/* v105 : modes du Box-office (duel / devine les entrées à ±20 %) */
function boModes(cur){
  const m=[["duel","#jeu-boxoffice","⚖️ Le duel"],["entrees","#jeu-boxoffice-entrees","🎯 Devine les entrées"]];
  return '<nav class="gmodes" aria-label="Modes du Box-office">'+m.map(x=>'<a href="'+x[1]+'"'+(x[0]===cur?' aria-current="page"':'')+'>'+x[2]+'</a>').join("")+'</nav>';
}
const BO_MIN=5e4,BO_MAX=3e7;
function boVal(v){const n=BO_MIN*Math.pow(BO_MAX/BO_MIN,v/1000),p=Math.pow(10,Math.floor(Math.log10(n))-1);return Math.round(n/p)*p;}
function viewBoxEntrees(){
  setTab("jouer");
  const sub="Un film, une réglette : estime ses entrées en France. Juste si tu tombes à 20 % près. Trois vies.";
  app().innerHTML=gameHead("Box-office · Devine les entrées",sub)+g4Loading("g-boxoffice2");
  boLoad().then(B=>{
    if(location.hash!=="#jeu-boxoffice-entrees")return;
    if(!B||B.f.length<2)return g4Fail("g-boxoffice2","les chiffres du box-office");
    streakGame("boxoffice2","Box-office · Devine les entrées",sub,g=>{const x=freshPick(g,BOX.f,y=>y.id);return {x:x,guess:null};},
      (it,fb,lock)=>{
        const x=it.x,f=filmById(x.id),v0=it.v!=null?it.v:500;
        let h=boModes("entrees")+'<div class="bo-one">'+(g4P(x.id)?'<img loading="lazy" decoding="async" src="'+g4P(x.id)+'" alt="" loading="lazy">':'')+'<div><p class="qtext">Combien d’entrées en France pour <em>'+esc(f.t)+'</em> ?</p><p class="mono muted">'+f.a+' · '+esc(f.r)+(x.sf&&x.sf!==f.a?' · sorti en France en '+x.sf:'')+'</p>'+
          '<label class="bo-range"><span id="bo-out" class="bo-n">'+fmtN(boVal(v0))+' entrées</span><input id="bo-r" type="range" min="0" max="1000" step="1" value="'+v0+'"'+(lock?" disabled":"")+' aria-label="Estimation des entrées"></label>'+
          '<div class="row bo-scale"><small>50 000</small><small>1 million</small><small>30 millions</small></div>'+
          (lock?'':'<div class="row"><button class="btn primary" data-act="bo-guess">Valider mon estimation</button></div>')+'</div></div>';
        if(fb){const e=x.e,gs=it.guess,ec=Math.round(100*(gs-e)/e);
          h+='<div class="reveal '+(fb.ok?"ok":"ko")+'"><p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ Dans le mille (à 20 % près)":"✗ Trop loin")+' : '+fmtN(e)+' entrées.</p><p>Ton estimation : '+fmtN(gs)+' ('+(ec>0?"+":"")+ec+' %).</p><p class="note">Source : '+boSrc(x)+'</p></div>';}
        return h+'<p class="note">'+esc(BOX.def||"")+(BOX.maj?' Chiffres relevés le '+esc(BOX.maj)+'.':'')+'</p>';
      });
  });
}
document.addEventListener("input",e=>{if(e.target&&e.target.id==="bo-r"){const o=document.getElementById("bo-out");if(o)o.textContent=fmtN(boVal(+e.target.value))+" entrées";}});
ACTS["bo-guess"]=()=>{const g=G.boxoffice2;if(!g||!g.item||g.lock||g.over)return;const r=document.getElementById("bo-r");if(!r)return;
  const v=+r.value,gs=boVal(v);g.item.v=v;g.item.guess=gs;g.answer(Math.abs(gs-g.item.x.e)/g.item.x.e<=0.2);};
ROUTES["jeu-boxoffice-entrees"]=viewBoxEntrees;

/* ---------- Qui a dit ? ---------- */
let CIT=null;
function qdLoad(){if(CIT)return Promise.resolve(CIT);return g4Json("citations.json").then(j=>{if(j&&Array.isArray(j.q)&&j.q.length)CIT=j;return CIT;});}
function qdMake(g){
  const q=freshPick(g,CIT.q,x=>x.c);
  const auth=Array.from(new Set(CIT.q.map(x=>x.n))).filter(n=>n!==q.n);
  const pays=n=>{const x=CIT.q.find(y=>y.n===n);return x?x.p:"";};
  /* v109 : leurres choisis par proximité d’époque (année de naissance, fiche cinéaste) et de pays ; repli sur le pays seul si la fiche manque */
  const an=n=>{const c=(CINEASTES||[]).find(x=>x.nom===n),m=c&&String(c.vie||"").match(/\d{4}/);return m?+m[0]:null;},y0=an(q.n);
  const sc=n=>{const y=an(n);return (y0&&y?Math.abs(y-y0)/10:2)+(pays(n)===q.p?0:1.2)+Math.random()*1.5;};
  let dec=auth.map(n=>({n:n,s:sc(n)})).sort((a,b)=>a.s-b.s).slice(0,3).map(x=>x.n);
  if(dec.length<3)dec=dec.concat(shuffle((CINEASTES||[]).map(c=>c.nom).filter(n=>n!==q.n&&!dec.includes(n))).slice(0,3-dec.length));
  return {q:q,good:q.n,opts:shuffle([q.n].concat(dec))};
}
function viewQuiADit(){
  setTab("jouer");
  app().innerHTML=gameHead("Qui a dit ?","Une citation, quatre cinéastes. Toutes les phrases sont sourcées. Trois vies.")+g4Loading("g-quiadit");
  qdLoad().then(C=>{
    if(location.hash!=="#jeu-quiadit")return;
    if(!C)return g4Fail("g-quiadit","les citations");
    streakGame("quiadit","Qui a dit ?","Une citation, quatre cinéastes. Toutes les phrases sont sourcées. Trois vies.",g=>qdMake(g),
      (it,fb,lock)=>{
        const q=it.q,cin=q.cid&&(CINEASTES||[]).find(c=>c.id===q.cid);
        return '<figure class="qd-card"><blockquote>« '+esc(q.c)+' »</blockquote>'+(q.tr?'<figcaption>Citation traduite</figcaption>':'')+'<button class="btn ghost qd-say" data-act="qd-say" aria-label="Écouter la citation">🔊 Écouter</button></figure>'+optButtons("quiadit",it,fb,lock)+
          (fb?'<div class="reveal '+(fb.ok?"ok":"ko")+'"><p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ Exact":"✗ Raté")+' : c’est '+esc(q.n)+'.</p>'+(q.ctx?'<p>'+esc(q.ctx)+'</p>':'')+
            (q.tr&&q.o?'<p class="muted">Texte original : <i>« '+esc(q.o)+' »</i></p>':'')+'<p class="note">Source : '+esc(q.ref||"")+(q.s?' · <a href="'+esc(q.s)+'" target="_blank" rel="noopener">'+(/wikiquote/.test(q.s)?"Wikiquote":"Source")+' ↗</a>':'')+'</p>'+
            (cin?'<div class="row"><a class="btn ghost" href="#cineaste-'+cin.id+'">Fiche : '+esc(cin.nom)+'</a></div>':'')+'</div>':'');
      });
  });
}

/* v105 : lecture à voix haute (voix claude.ai si accordée, sinon voix du navigateur) */
ACTS["qd-say"]=()=>{
  const g=G.quiadit;if(!g||!g.item)return;const txt=g.item.q.c;
  const nav=()=>{if(!("speechSynthesis" in window)){toast("Pas de voix disponible sur cet appareil.");return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang="fr-FR";try{const v=typeof vxPick==="function"&&vxPick();if(v)u.voice=v;}catch(e){}speechSynthesis.speak(u);};
  try{if(typeof TTS!=="undefined"&&TTS&&TTS!==VOIXH&&typeof TTS.speak==="function"){TTS.speak(txt).catch(nav);return;}
    if(typeof VX!=="undefined"&&VX.claude){VX.claude.speak(txt,{language:"fr"}).catch(nav);return;}}catch(e){}
  nav();
};
/* relance des parties : ajoute les nouveaux jeux au bouton « Rejouer » commun */
const _sgAgain4=ACTS["sg-again"];
ACTS["sg-again"]=el=>{const k=el.dataset.k;if(k==="boxoffice")return viewBoxOffice();if(k==="boxoffice2")return viewBoxEntrees();if(k==="quiadit")return viewQuiADit();_sgAgain4(el);};
ROUTES["jeu-sixdegres"]=viewSixDegres;ROUTES["jeu-affiche"]=viewAffiche;ROUTES["jeu-boxoffice"]=viewBoxOffice;ROUTES["jeu-quiadit"]=viewQuiADit;
