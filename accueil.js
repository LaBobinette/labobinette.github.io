/* ===================== Accueil (inspiré de la page Films de Letterboxd) ===================== */
const HOME={};
function weekNum(){return Math.floor((dayNum()+3)/7);}
function seedShuffle(arr,seed){const a=arr.slice();let s=seed>>>0||1;for(let i=a.length-1;i>0;i--){s=(s*1664525+1013904223)>>>0;const j=s%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function homeSelection(){
  const J=typeof JOURNAL!=="undefined"?JOURNAL.entries:[];
  const seen=new Set(J.map(e=>e.fid).filter(Boolean));
  const pool=FILMS.filter(f=>TMDB[f.id]&&TMDB[f.id].p);
  const mix=seedShuffle(pool,weekNum()*7919);
  const unseen=mix.filter(f=>!seen.has(f.id)),vus=mix.filter(f=>seen.has(f.id));
  return unseen.concat(vus).slice(0,12);
}
const IC={
  eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5C6.5 5 2.7 9.4 1.5 12c1.2 2.6 5 7 10.5 7s9.3-4.4 10.5-7C21.3 9.4 17.5 5 12 5Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z" fill="currentColor"/></svg>',
  heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 3.6 1.2 5.4 3.2 1.8-2 3.2-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21Z" fill="currentColor"/></svg>',
  list:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h7v7H3zM14 4h7v7h-7zM3 13h7v7H3zM14 13h7v7h-7z" fill="currentColor"/></svg>',
  chev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
};
function homeStats(f){
  const mine=journalFor(f),w=(typeof JOURNAL!=="undefined"?JOURNAL.watch:[]).some(x=>norm(x.t)===norm(f.t));
  const rated=mine.filter(e=>e.r),avg=rated.length?Math.round(rated.reduce((s,e)=>s+e.r,0)/rated.length*2)/2:0;
  const dur=f.d?Math.floor(f.d/60)+" h "+pad(f.d%60):"";
  return '<div class="lb-st">'+
    '<span class="s-eye'+(mine.length?" on":"")+'" title="'+(mine.length?"Vu "+mine.length+" fois":"Pas encore vu")+'">'+IC.eye+(mine.length?mine.length+"×":"–")+'</span>'+
    '<span class="s-list'+(w?" on":"")+'" title="'+(w?"Dans ta liste À voir":"Pas dans ta liste")+'">'+IC.list+(avg?String(avg).replace(".",",")+"★":dur)+'</span>'+
    '<span class="s-heart'+(mine.some(e=>e.like)?" on":"")+'" title="Coup de cœur">'+IC.heart+'</span></div>';
}
function lbHead(title,href,label,act){
  return '<div class="lb-h"><h2>'+title+'</h2>'+(href?'<a href="'+href+'"'+(act||"")+'>'+(label||"Plus")+'</a>':'')+'</div>';
}
function lbRow(id,cells,big){
  return '<div class="lb-row'+(big?" big":"")+'" data-row="'+id+'"><button class="lb-arr prev" data-act="lb-scroll" data-row="'+id+'" data-dir="-1" aria-label="Précédents">'+IC.chev+'</button>'+
    '<div class="lb-track" id="lbt-'+id+'">'+cells.join("")+'</div>'+
    '<button class="lb-arr next" data-act="lb-scroll" data-row="'+id+'" data-dir="1" aria-label="Suivants">'+IC.chev+'</button></div>';
}
function entryPoster(e){
  if(e.fid){const f=filmById(e.fid);if(f)return poster(f);}
  return jPoster({slug:jslug(e.t,e.a),t:e.t,a:e.a});
}
function watchPoster(w){const f=findFilmByTitle(w.t,w.a);return f?poster(f):wPoster(w);}
function lbDrop(label,items){
  return '<details class="lb-dd"><summary>'+label+'</summary><div class="lb-menu">'+items.join("")+'</div></details>';
}
function hmStack(urls){urls=(urls||[]).filter(Boolean).slice(0,3);return '<span class="hm-stack" aria-hidden="true">'+(urls.length?urls.map((u,i)=>'<img loading="lazy" decoding="async" src="'+esc(u)+'" alt="" loading="lazy" style="--i:'+i+'">').join(""):'<i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i>')+'</span>';}
function hmSmall(href,eye,title,sub,urls,act){return '<a class="hm-s" href="'+href+'"'+(act||"")+'>'+hmStack(urls)+'<span class="hm-st"><span class="hm-e">'+eye+'</span><b>'+title+'</b><span class="hm-sub">'+sub+'</span></span></a>';}
function hmMid(href,eye,title,sub,bg){return '<a class="hm-m'+(bg?"":" nobg")+'" href="'+href+'"'+(bg?' style="--bg:url('+esc(bg)+')"':'')+'><span class="hm-e">'+eye+'</span><b>'+title+'</b><span class="hm-sub">'+sub+'</span></a>';}
function goBtn(label,attrs){return '<button data-act="films-go" '+attrs+'>'+esc(label)+'</button>';}
/* v108 : sur téléphone, « Parcourir » est replié (état conservé entre les redessins) */
const hmPhone=()=>{try{return matchMedia("(max-width:640px)").matches;}catch(_){return false;}};
const hmFoldOpen=()=>{try{return sessionStorage.getItem("hm-fold")==="1";}catch(_){return false;}};
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.id==="lb-fold"){try{sessionStorage.setItem("hm-fold",d.open?"1":"0");}catch(_){}}},true);
function viewHome(){
  setTab("home");
  const J=typeof JOURNAL!=="undefined"?JOURNAL:{entries:[],watch:[]};
  const first=ME&&ME.name?String(ME.name).split(/\s+/)[0]:"";
  const y=todayStr().slice(0,4),m=todayStr().slice(0,7);
  const nY=J.entries.filter(e=>(e.date||"").startsWith(y)).length,nM=J.entries.filter(e=>(e.date||"").startsWith(m)).length;
  const decs=Array.from(new Set(FILMS.map(f=>Math.floor(f.a/10)*10))).sort((a,b)=>b-a);
  const pays=PAYS.filter(k=>FILMS.some(f=>f.p===k));
  const browse='<div class="lb-browse"><span class="lb-bl">Parcourir par</span><div class="lb-seg">'+
    lbDrop("Année",decs.map(d=>goBtn("Années "+d,'data-dec="'+d+'" data-sort="annee"')))+
    lbDrop("Note",[goBtn("★★★★★",'data-vu="vus" data-note="5" data-sort="note"'),goBtn("4 ★ et plus",'data-vu="vus" data-note="4" data-sort="note"'),goBtn("3 ★ et plus",'data-vu="vus" data-note="3" data-sort="note"'),goBtn("Mieux notés",'data-vu="vus" data-sort="note"')])+
    lbDrop("Populaires",[goBtn("Vus récemment",'data-vu="vus" data-sort="vu"'),goBtn("Coups de cœur",'data-vu="coeurs"'),goBtn("Plus récents",'data-sort="recent"'),goBtn("Plus anciens",'data-sort="annee"')])+
    lbDrop("Genre",GENRES.map(g=>goBtn(g[1],'data-g="'+g[0]+'"')))+
    lbDrop("Pays",pays.map(k=>goBtn(paysNom(k),'data-p="'+k+'"')))+
    lbDrop("Autre",[goBtn("Ta liste À voir",'data-vu="avoir"'),goBtn("Pas encore vus",'data-vu="nonvus"'),'<a href="#cineastes">Cinéastes</a>','<a href="#cycles">Cycles</a>','<a href="#documentaires">Documentaires</a>','<a href="#sorties">Sorties en salle</a>'])+
    '</div><label class="lb-find"><span>Trouver un film</span><input id="lb-q" list="films-dl" autocomplete="off" placeholder="Titre, cinéaste…"></label></div>';
  const sel=homeSelection().map(f=>'<div class="lb-cell">'+poster(f)+homeStats(f)+'</div>');
  /* v103 : accueil allégé et hiérarchisé — une seule rangée « À la une », puis une grande carte, des cartes moyennes, des petites */
  const t=todayStr(),sd=typeof CINE!=="undefined"?CINE.docs.sorties:null;
  const wk=sd&&(sd.semaines||[]).find(w=>w.date&&w.date<=t&&addDays(w.date,6)>=t);
  const nd=typeof nextDay==="function"?nextDay():null,tasks=typeof dayTasks==="function"?dayTasks():[],nDone=tasks.filter(x=>x.done).length;
  const bdPool=FILMS.filter(f=>TMDB[f.id]&&TMDB[f.id].b);
  const bdAt=k=>bdPool.length?bdPool[((dayNum()*31)+k)%bdPool.length]:null;
  // grande carte : la séance du jour du Ciné-club
  const pf=nd?PROG[nd-1]:null,pfFilm=pf&&pf.film?findFilmByTitle(pf.film.titre,pf.film.annee):null;
  const bigF=pfFilm&&TMDB[pfFilm.id]&&TMDB[pfFilm.id].b?pfFilm:bdAt(0);
  const done=lockedToday();
  const big='<a class="hm-big" href="#cineclub"'+(bigF?' style="--bg:url('+esc(TMDB[bigF.id].b)+')"':'')+'>'+
    '<span class="hm-e">Ciné-club · '+(nd===null?"programme terminé":done?"séance du jour validée":"ta séance du jour")+'</span>'+
    '<b class="hm-bt">'+(nd===null?"Trente séances, bravo":esc(plain(pf.titre)))+'</b>'+
    (pf&&!done?'<span class="hm-bi">'+esc(plain(pf.accroche||""))+'</span>':done?'<span class="hm-bi">La suivante s’ouvre demain. En attendant, révise ou lis une histoire.</span>':'')+
    '<span class="hm-pr" aria-label="Ta journée : '+nDone+' sur 4"><i style="width:'+(nDone*25)+'%"></i></span>'+
    '<span class="hm-c">'+(nd===null?"Revoir le programme":done?"Voir ma journée":"Commencer la séance")+' · ta journée '+nDone+' / 4 →</span>'+
    (bigF?'<span class="hm-cr">Image : '+esc(bigF.t)+' ('+bigF.a+') · TMDB</span>':'')+'</a>';
  // cartes moyennes
  const dv=typeof gst==="function"?gst("devine"):{},dvDone=dv.dailyDate===t;
  const mysF=typeof GAME_FILM!=="undefined"?filmById(GAME_FILM["jeu-devine-jour"]):null;
  const bd=f=>f&&TMDB[f.id]&&TMDB[f.id].b?TMDB[f.id].b:"";
  const mid=[hmMid("#jeu-devine-jour","Jouer","Le film mystère du jour",dvDone?(dv.dailyWon?"Trouvé ✓ · série de "+(dv.dailyStreak||0)+" j":"Pas trouvé : revanche demain"):"Cinq indices, une seule chance · 10 XP",bd(mysF))];
  /* v116 : « Ce soir sur tes plateformes » et « Au cinéma cette semaine » deviennent des rangées plus bas */
  mid.push(hmMid("#filmdusoir","Film du soir","Que regarder ce soir ?","Ton humeur, ta durée, tes plateformes",bd(bdAt(7))));
  mid.push(hmMid("#cinemas","Séances","Les programmes de tes cinémas","Lille et Aix, relevés chaque matin",""));
  // petites cartes
  const img=e=>{if(!e)return "";if(e.fid){const u=posterImg(e.fid);if(u)return u;}const f=e.fid?null:findFilmByTitle(e.t,e.a);if(f){const u=posterImg(f.id);if(u)return u;}try{return typeof affP==="function"?affP(jslug(e.t,e.a))||"":"";}catch(_){return "";}};
  const legP=seedShuffle(FILMS.filter(f=>f.leg&&TMDB[f.id]&&TMDB[f.id].p),weekNum()*131).map(f=>TMDB[f.id].p);
  const small=[];
  small.push(J.entries.length?hmSmall("#journal","Journal","Ton activité récente",nM+" ce mois-ci · "+J.entries.length+" au total",J.entries.slice(0,3).map(img))
    :hmSmall("#journal","Journal","Note ton premier film","Ou importe ton historique Letterboxd",legP.slice(0,3),' data-act="lb-log"'));
  small.push(hmSmall("#journal-avoir","À voir","Ta liste À voir",J.watch.length?J.watch.length+" film"+(J.watch.length>1?"s":"")+" en attente":"Vide pour l’instant",J.watch.slice(0,3).map(img)));
  small.push('<div id="home-amis" class="hm-s-slot"></div>');
  const pk=typeof packsAvailable==="function"?packsAvailable():0;
  small.push(hmSmall("#collection","Collection",pk?pk+" booster"+(pk>1?"s":"")+" à ouvrir":"Tes cartes de films",Object.keys(S.cards||{}).length+" cartes réunies",legP.slice(3,6)));
  const cs=typeof COURTS!=="undefined"?COURTS:[],cv=cs.filter(c=>S.courts&&S.courts[c.id]).length;
  small.push(hmSmall("#courts","Ciné-club","Histoires courtes",cv+" / "+cs.length+" lues",cs.filter(c=>c.img&&!(S.courts&&S.courts[c.id])).slice(0,3).map(c=>c.img)));
  small.push(hmSmall("#mon-classement","Mon classement","Les films de ta vie","Du chef-d’œuvre au nanar, par duels",legP.slice(6,9)));
  /* v123 : nouveaux venus (moins de 3 films notés, avec ou sans Letterboxd) : accueil qui explique et propose 4 premiers pas */
  const lbxP=typeof lbxNorm==="function"?lbxNorm(S.prefs.lbx):"",newb=J.entries.length<3;
  const start=newb?hmStart(J,dvDone,bdAt):"";
  app().innerHTML=
    '<section class="lb-hello'+(newb?" hm-new":"")+'"><h1>'+(newb?(first?"Bienvenue, <span>"+esc(first)+"</span>.":"Bienvenue dans la salle."):(first?"Bon retour, <span>"+esc(first)+"</span>.":"Bon retour dans la salle."))+'</h1>'+
      (newb?'<p class="lede">Ton carnet de cinéma : note les films que tu vois, trouve quoi regarder ce soir, joue et découvre les séances près de chez toi.</p>'
        :'<p class="lede">'+(J.entries.length?nM+" film"+(nM>1?"s":"")+" ce mois-ci, "+nY+" cette année. ":"")+'Voici ce qui t’attend cette semaine.</p>')+
      '<p class="note lbx-home">'+(lbxP?'Letterboxd : <a href="https://letterboxd.com/'+encodeURIComponent(lbxP)+'/" target="_blank" rel="noopener"><b>@'+esc(lbxP)+'</b></a> · <a href="#journal-lb">Gérer</a>':newb?'Tu as un compte Letterboxd ? <a href="#journal-lb">Relie-le</a> pour importer tes films (facultatif : tout marche sans).':'Letterboxd : <a href="#journal-lb">relier ton compte</a>')+'</p>'+
      '<div class="row"><button class="btn primary" data-act="lb-log">+ Noter un film</button>'+(newb?'<a class="btn ghost" href="#filmdusoir">Que regarder ce soir ?</a><a class="btn ghost" href="#bienvenue">Découvrir le site</a>':'<a class="btn ghost" href="#journal">Ton journal</a><a class="btn ghost" href="#filmdusoir">Film du soir</a>')+'</div></section>'+start+
    (hmPhone()?'<details class="lb-fold" id="lb-fold"'+(hmFoldOpen()?" open":"")+'><summary>Parcourir / chercher un film</summary>'+browse+'</details>':browse)+
    '<section class="lb-sec hm-une">'+lbHead("À la une","#films","Plus",' data-act="films-go" data-vu="nonvus"')+lbRow("sel",sel,true)+'<p class="note">Douze films renouvelés chaque lundi, ceux que tu n’as pas vus d’abord.</p></section>'+
    '<section class="lb-sec hm-today">'+lbHead("Pour aujourd’hui")+big+'<div class="hm-mid">'+mid.join("")+'</div></section>'+
    '<section class="lb-sec hm-espace">'+lbHead("Ton espace")+'<div class="hm-small">'+small.join("")+'</div></section>'+hmRowsHTML();
  const q=document.getElementById("lb-q");
  q.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();homeFind(q.value);}});
  q.addEventListener("change",()=>{const f=findFilmByTitle(q.value);if(f)location.hash="film-"+f.id;});
  document.querySelectorAll(".lb-track").forEach(lbArrows);
  homeFriends();
  document.querySelectorAll(".lb-track").forEach(tr=>tr.addEventListener("scroll",()=>lbArrows(tr),{passive:true}));
  hmRowsFill();
}
/* v123 : « Pour bien commencer » : 4 premiers pas illustrés, cochés quand ils sont faits */
function hmStart(J,dvDone,bdAt){
  const bg=k=>{const f=bdAt(k);return f&&TMDB[f.id]&&TMDB[f.id].b?' style="--bg:url('+esc(TMDB[f.id].b)+')"':"";};
  const svc=(S.prefs.services||[]).length>0;
  const st=[
    [J.entries.length>0,"lb-log","#journal","Note un film que tu as vu","Une note, un cœur si tu l’as adoré : ton journal commence.",11],
    [J.watch.length>0,"","#films","Garde des films à voir","Parcours le catalogue et ajoute ceux qui te tentent.",12],
    [svc,"","#filmdusoir","Choisis tes plateformes","Netflix, Canal+, Prime Video… pour savoir quoi regarder ce soir.",13],
    [dvDone,"","#jeu-devine-jour","Trouve le film mystère","Cinq indices pour deviner le film du jour.",14]
  ];
  const n=st.filter(x=>x[0]).length;
  return '<section class="lb-sec hm-start">'+lbHead("Pour bien commencer")+'<p class="note hm-start-n">'+n+' sur 4 · quelques secondes chacun</p><ol class="hm-steps">'+
    st.map((x,i)=>'<li><a class="hm-step'+(x[0]?" done":"")+'" href="'+x[2]+'"'+(x[1]?' data-act="'+x[1]+'"':"")+bg(x[5])+'><span class="hm-step-n" aria-hidden="true">'+(x[0]?"✓":(i+1))+'</span><b>'+x[3]+'</b><span class="hm-sub">'+x[4]+'</span>'+(x[0]?'<span class="sr"> (fait)</span>':"")+'</a></li>').join("")+'</ol></section>';
}
/* ---------- v116 : rangées d'affiches sous les blocs du haut
   ordre : amis, pour toi, au cinéma, ce soir sur tes plateformes, activité récente ---------- */
function hmSec(id,title,href,label,act){return '<section class="lb-sec hm-r" id="hm-r-'+id+'" hidden>'+lbHead(title,href,label,act)+'<div class="hm-r-b"></div></section>';}
function hmRowsHTML(){
  return hmSec("amis","Nouveautés de tes amis","#amis","Tes amis")+hmSec("toi","Pour toi","#films","Plus",' data-act="films-go" data-vu="nonvus"')+
    hmSec("cine","Au cinéma cette semaine","#sorties","Toutes les sorties")+hmSec("soir","Ce soir sur tes plateformes","#filmdusoir","Film du soir")+hmSec("act","Ton activité récente","#journal","Ton journal");
}
function hmCap(t){return '<div class="lb-st small"><span class="hm-cap">'+t+'</span></div>';}
function hmPut(id,cells,note){
  const s=document.getElementById("hm-r-"+id);if(!s)return false;
  const b=s.querySelector(".hm-r-b");
  if(!cells||!cells.length){if(!note){s.hidden=true;return false;}b.innerHTML='<p class="note">'+note+'</p>';s.hidden=false;return true;}
  b.innerHTML=lbRow("r-"+id,cells);s.hidden=false;
  const tr=document.getElementById("lbt-r-"+id);if(tr){lbArrows(tr);tr.addEventListener("scroll",()=>lbArrows(tr),{passive:true});}
  return true;
}
/* réessaie quand les données arrivent (critiques.json, dispo.json chargés à part) */
function hmLater(ready,fill,n){if(!document.getElementById("hm-r-cine"))return;if(ready()){fill();return;}if((n||0)<25)setTimeout(()=>hmLater(ready,fill,(n||0)+1),400);else fill();}
function hmPourToi(J){
  const W={r:{},g:{},p:{},d:{}},add=(o,k,v)=>{if(k)o[k]=(o[k]||0)+v;};
  let n=0;
  J.entries.forEach(e=>{const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);if(!f)return;const w=(e.r?e.r-2.5:0)+(e.like?1.5:0);if(w<=0)return;n++;
    add(W.r,f.r,w);String(f.g||"").split(/,\s*/).forEach(g=>add(W.g,g,w));add(W.p,f.p,w);add(W.d,Math.floor(f.a/10),w);});
  if(n<3)return [];
  const seen=new Set(J.entries.map(e=>e.fid||norm(e.t)));
  const sc=FILMS.filter(f=>TMDB[f.id]&&TMDB[f.id].p&&!seen.has(f.id)&&!seen.has(norm(f.t))).map(f=>{
    let s=3*(W.r[f.r]||0)+0.7*(W.p[f.p]||0)+0.5*(W.d[Math.floor(f.a/10)]||0);String(f.g||"").split(/,\s*/).forEach(g=>s+=W.g[g]||0);
    return [f,s];}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  return seedShuffle(sc.slice(0,30),dayNum()*17).slice(0,14).map(x=>x[0]);
}
/* v116b : « Ton activité récente » : les films hors base prennent leur affiche dans le grand catalogue, que l’accueil ne charge pas
   à l’ouverture (v113) ; s’il manque des affiches, on le charge 1 s après et on ne redessine que cette rangée */
function hmActFill(){
  const J=typeof JOURNAL!=="undefined"?JOURNAL:{entries:[],watch:[]};
  const L=J.entries.filter(e=>e.r||e.like).slice(0,6),cells=L.map(e=>'<div class="lb-cell">'+entryPoster(e)+'<div class="lb-st small">'+(e.r?stars(e.r):'')+(e.like?'<span class="s-heart on">'+IC.heart+'</span>':'')+'</div></div>');
  hmPut("act",cells,J.entries.length?"":'Note tes premiers films : ils s’afficheront ici. <a href="#journal" data-act="lb-log">Noter un film</a>');
  const manque=cells.some(c=>!/<img /.test(c));
  if(manque&&typeof CAT!=="undefined"&&!CAT.ti&&typeof catLoad==="function"&&!HOME.catAsk){HOME.catAsk=true;
    setTimeout(()=>catLoad(()=>{if(document.getElementById("hm-r-act"))hmActFill();}),1000);}
}
function hmRowsFill(){
  const J=typeof JOURNAL!=="undefined"?JOURNAL:{entries:[],watch:[]};
  // 3. pour toi
  hmPut("toi",hmPourToi(J).map(f=>'<div class="lb-cell">'+poster(f)+hmCap(esc(f.r||""))+'</div>'));
  // 5. activité récente : les 6 derniers films notés
  hmActFill();
  // 4. au cinéma cette semaine (semaines de critiques.json)
  if(typeof critLoad==="function")critLoad();
  hmLater(()=>typeof CRIT!=="undefined"&&CRIT.d,()=>{
    const t=todayStr(),ws=typeof critWeeks==="function"?critWeeks():[];
    const w=ws.filter(x=>x.d&&x.d<=t&&addDays(x.d,6)>=t)[0]||ws.filter(x=>x.d&&x.d>t)[0];
    const f=w?(w.f||[]):[],nw=f.filter(x=>!x.rep);
    hmPut("cine",(nw.length?nw:f).slice(0,16).map(x=>'<div class="lb-cell">'+cPoster({key:String(x.a),x:x})+hmCap(esc(x.r||String(x.g||"").split(",")[0]||""))+'</div>'));
  });
  // 1. ce soir sur tes plateformes
  const svc=(S.prefs.services||[]).filter(k=>typeof SERVICES!=="undefined"&&SERVICES.some(s=>s.k===k));
  if(!svc.length){hmPut("soir",null,'Choisis tes plateformes (Netflix, Canal+, Prime Video…) pour voir ici ce que tu peux regarder ce soir. <a href="#filmdusoir">Choisir mes plateformes</a>');}
  else hmLater(()=>typeof dispoSrc==="function"&&dispoSrc(),()=>{
    if(typeof dispoSrc!=="function"||!dispoSrc()){hmPut("soir",null);return;}
    const seenT=new Set(J.entries.map(e=>norm(e.t)));
    const av=FILMS.filter(f=>!seenT.has(norm(f.t))&&TMDB[f.id]&&TMDB[f.id].p).map(f=>[f,dispoList(dispoFilm(f),svc)]).filter(x=>x[1].length);
    hmPut("soir",seedShuffle(av,dayNum()*7+3).slice(0,16).map(x=>'<div class="lb-cell">'+poster(x[0])+hmCap(esc(x[1][0].l.replace(" (location)","")))+'</div>'),
      av.length?"":"Aucun film du catalogue n’est disponible sur tes plateformes en ce moment.");
  });
}
async function homeFriends(){
  if(typeof DB==="undefined"||!DB||!document.getElementById("home-amis"))return;
  try{
    const snap=await DB.collection("profils").orderBy("xp","desc").limit(50).get();
    const docs=snap.docs.filter(d=>d.id!==UID).map(d=>({id:d.id,p:d.data()})).filter(x=>Array.isArray(x.p.rec)&&x.p.rec.length);
    if(!docs.length)return;
    let ps={};try{if(USER)ps=await USER.profiles(docs.map(x=>x.id))||{};}catch(e){}
    const items=[];docs.forEach(x=>x.p.rec.slice(0,6).forEach(r=>{if(Array.isArray(r)&&r[0])items.push({id:x.id,p:x.p,r});}));
    items.sort((a,b)=>String(b.r[4]||"").localeCompare(String(a.r[4]||"")));
    const cells=items.slice(0,14).map(it=>{const q=ps[it.id]||{},nm=(typeof surn==="function"&&surn(it.id))||q.name||"Un ami";
      return '<div class="lb-cell fr-cell">'+recPoster(it.r)+'<a class="fr-av" href="#profil-'+esc(it.id)+'" title="'+esc(nm)+'">'+avHTML(it.p.av,q.avatarUrl,"",nm)+'</a>'+
        '<div class="lb-st small"><span class="fr-n">'+esc(String(nm).split(/\s+/)[0])+'</span>'+(it.r[2]?stars(it.r[2]):'')+(it.r[3]?'<span class="s-heart on">'+IC.heart+'</span>':'')+'</div></div>';});
    if(cells.length)hmPut("amis",cells); /* v116 : rangée « Nouveautés de tes amis » */
    const box=document.getElementById("home-amis");if(!box||!cells.length)return;
    const who=[...new Set(items.slice(0,14).map(it=>(typeof surn==="function"&&surn(it.id))||(ps[it.id]||{}).name||"Un ami"))].map(n=>String(n).split(/\s+/)[0]);
    box.outerHTML=hmSmall("#classement","Amis","Nouveautés de tes amis",esc(who.slice(0,3).join(", "))+(who.length>3?" et "+(who.length-3)+" autre"+(who.length>4?"s":""):""),items.slice(0,3).map(it=>{const r=it.r;const f=findFilmByTitle(r[0],r[1]);return f?posterImg(f.id):(typeof affP==="function"?affP(jslug(r[0],r[1])):"");}));
    const le=document.querySelector(".lb-hello .lede");if(le)le.textContent=le.textContent.replace("Voici ce qui t’attend cette semaine.","Voici ce que tes amis ont regardé et ce qui t’attend cette semaine.");
  }catch(e){console.warn("Amis",e);}
}
function homeFind(v){
  v=(v||"").trim();if(!v)return;
  const f=findFilmByTitle(v);if(f){location.hash="film-"+f.id;return;}
  filmsVu="";filmsReal="";filmsDec="";filmsNote=0;filmsPays="";filmsGenre="";filmsQ=v;filmsSort="titre";location.hash="films";
}
function lbArrows(tr){
  const row=tr.parentNode;if(!row)return;
  row.classList.toggle("at-start",tr.scrollLeft<4);
  row.classList.toggle("at-end",tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-4);
}
ACTS["lb-scroll"]=el=>{const tr=document.getElementById("lbt-"+el.dataset.row);if(tr)tr.scrollBy({left:(+el.dataset.dir)*tr.clientWidth*.9,behavior:"smooth"});};
ACTS["lb-log"]=()=>{G.jOpen=true;if(location.hash==="#journal")viewJournal();else location.hash="journal";};
document.addEventListener("click",e=>{
  document.querySelectorAll(".lb-dd[open]").forEach(d=>{if(!d.contains(e.target)||e.target.closest(".lb-menu button,.lb-menu a"))d.removeAttribute("open");});
});
document.addEventListener("toggle",e=>{const d=e.target;if(d.classList&&d.classList.contains("lb-dd")&&d.open)document.querySelectorAll(".lb-dd[open]").forEach(x=>{if(x!==d)x.removeAttribute("open");});},true);
ROUTES[""]=viewHome;
ACTS.home=()=>{if(location.hash&&location.hash!=="#")location.hash="";else route();window.scrollTo(0,0);};
