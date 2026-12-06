/* ===================== Navigation (v102) =====================
   Loupe dans l'en-tête, menu téléphone en feuille, bouton du Projectionniste,
   panneau « Parcourir par » sur place à l'accueil, états vides, indices de défilement. */
const NAVI={
  search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  proj:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="14.5" cy="7" r="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="3" y="12" width="13" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 14.5 21 12v8l-5-2.5" fill="currentColor"/></svg>'
};
const NAV_PAGES=[
  ["Accueil","#","accueil films semaine"],["Mon journal","#journal","journal films notés calendrier"],["Ma liste À voir","#journal-avoir","a voir watchlist liste"],
  ["Pour toi","#pour-toi","suggestions recommandations"],["Film du soir","#filmdusoir","ce soir streaming plateforme"],["Mes listes","#listes","listes"],
  ["Mon classement","#mon-classement","classement top classer duel"],["Mon année","#journal-annee","bilan annee"],["Collection","#collection","cartes pochettes booster collection"],["Ma bibliothèque","#bibliotheque","bibliotheque dvd blu-ray bluray 4k vhs steelbook disques"],["Bandes originales","#bo","bo bande originale musique vinyle soundtrack compositeur"],
  ["Letterboxd","#journal-lb","import letterboxd synchro synchronisation relier compte"],["Profil","#profil","profil avatar"],["Statistiques","#journal-stats","stats statistiques"],["Défis de l’année","#journal-defis","defis objectifs annee"],
  ["Séances","#cinemas","cinema seances programme salles"],["Sorties en salle","#sorties","sorties calendrier"],["Critique","#critique","presse critique journaux"],
  ["Jouer","#jouer","jeux"],["Le Photogramme","#jeu-photogramme","photogramme image zoom jeu"],["Devine le film","#jeu-devine-jour","devine indices jeu"],
  ["L’Affiche floue","#jeu-affiche","affiche floue poster jeu"],["Six degrés","#jeu-sixdegres","six degres acteurs relier casting jeu"],["Box-office","#jeu-boxoffice","box office entrees france jeu"],["Devine les entrées","#jeu-boxoffice-entrees","box office estimer entrees france jeu"],["Défi Six degrés du jour","#jeu-sixdegres","six degres defi du jour"],["Classement","#classement","classement xp etoiles series amis"],["Qui a dit ?","#jeu-quiadit","citation cineaste qui a dit jeu"],
  ["La Carte du cinéma","#jeu-aventure","carte aventure epoques jeu"],["Idle Miner Ciné","#jeu-studio","studio idle miner jeu"],["Ciné-club","#cineclub","cineclub seance du jour lecon"],
  ["Histoires courtes","#courts","histoires courtes recits voix"],["Cinéastes","#cineastes","cineastes realisateurs"],["Techniques","#techniques","techniques tournage"],
  ["Cycles","#cycles","cycles themes"],["Carte du monde","#carte","carte monde pays passeport"],["Projectionniste","#projectionniste","projectionniste question ia claude"],
  ["Messages","#messages","messages amis"],["Amis","#amis","amis fil"],["Réglages","#reglages","reglages regles xp"]
];
const NAV_MAIN=[["Accueil","#",""],["Journal","#journal","journal"],["Séances","#cinemas","seances"],["Critique","#critique","critique"],["Jouer","#jouer","jouer"],["Ciné-club","#cineclub","cineclub"]];

/* ---------- loupe : recherche films + pages, sur place ---------- */
const NAVN=new WeakMap(); /* v112 : textes de recherche normalisés une seule fois */
function navSearch(q){
  const n=norm(q);if(!n)return {films:[],pages:[],people:[]};
  const films=[],seen=new Set();
  FILMS.forEach(f=>{if(!NAVN.has(f))NAVN.set(f,norm(f.t+" "+(f.vo||"")+" "+(f.al||[]).join(" ")+" "+(f.r||"")+" "+f.a));const hay=NAVN.get(f);if(fuzzy(hay,n)){seen.add(norm(f.t));films.push({t:f.t,a:f.a,r:f.r,h:"#film-"+f.id,img:posterImg(f.id),sc:norm(f.t).startsWith(n)?0:norm(f.t).includes(n)?1:2});}});
  if(typeof jFilmsHorsBase==="function")jFilmsHorsBase().forEach(x=>{if(seen.has(norm(x.t)))return;if(fuzzy(x.t+" "+(x.a||""),n)){seen.add(norm(x.t));films.push({t:x.t,a:x.a,r:"Ton journal",h:"#jfilm-"+x.slug,img:typeof affP==="function"?affP(x.slug):null,sc:3});}});
  films.sort((a,b)=>a.sc-b.sc||a.t.localeCompare(b.t,"fr"));
  /* catalogue (films-plus + films-soir), chargé à l’ouverture de la loupe */
  if(typeof catSearchItems==="function"){const ex=new Set(films.map(f=>norm(f.t)));catSearchItems(q,ex).forEach(x=>films.push(x));}
  const people=(typeof CINEASTES!=="undefined"?CINEASTES:[]).filter(c=>fuzzy(c.nom,n)).slice(0,3).map(c=>({t:c.nom,h:"#cineaste-"+c.id,s:c.vie}));
  const pages=NAV_PAGES.filter(p=>fuzzy(p[0]+" "+p[2],n)).slice(0,4);
  const bo=typeof boSearch==="function"?boSearch(q):[];
  return {films,pages,people,bo};
}
/* le catalogue se charge à l'ouverture de la loupe ; à l'arrivée, on redessine les résultats */
function navCatLoad(){
  if(typeof catLoad!=="function")return;
  catLoad(()=>{
    const i=document.getElementById("hs-q"),b=document.getElementById("hs-res");
    if(i&&b&&i.value.trim()&&document.querySelector(".top.searching"))b.innerHTML=navResHTML(i.value);
    const m=document.getElementById("mnav-q"),mb=document.getElementById("mnav-res");
    if(m&&mb&&m.value.trim())mb.innerHTML=navResHTML(m.value);
  });
}
function catNb(){return typeof catCount==="function"&&catCount()?(catCount()+FILMS.length).toLocaleString("fr-FR"):"plus de 20 000";}
function navResHTML(q){
  const r=navSearch(q);
  if(!q.trim())return '<p class="hs-hint">Un titre, un cinéaste, une rubrique… <span>Ex. « Kurosawa », « photogramme », « Chihiro »</span></p>';
  if(!r.films.length&&!r.pages.length&&!r.people.length&&!(r.bo&&r.bo.length))return '<p class="hs-hint">Rien dans la bobine pour « '+esc(q)+' ». <a href="#mon-classement">Chercher dans le grand catalogue</a> ('+catNb()+' films).</p>';
  let h="";
  if(r.films.length)h+='<p class="hs-g">Films</p>'+r.films.slice(0,7).map(f=>'<a class="hs-i" href="'+f.h+'">'+(f.img?'<img loading="lazy" decoding="async" src="'+esc(f.img)+'" alt="" loading="lazy"'+(f.cat?' onerror="this.remove()"':'')+'>':'<span class="hs-ph" aria-hidden="true"></span>')+'<span><b>'+esc(f.t)+'</b><small>'+(f.a||"")+(f.r?" · "+esc(f.r):"")+'</small></span></a>').join("")+
    (r.films.length>7?'<button class="hs-more" data-act="hs-all" data-q="'+esc(q)+'">Voir les '+r.films.length+' films</button>':'');
  if(r.bo&&r.bo.length)h+='<p class="hs-g">Bandes originales</p>'+r.bo.slice(0,4).map(b=>'<a class="hs-i" href="'+esc(b.h)+'">'+(b.img?'<img loading="lazy" decoding="async" src="'+esc(b.img)+'" alt="" loading="lazy" onerror="this.remove()">':'<span class="hs-ph" aria-hidden="true"></span>')+'<span><b>'+esc(b.t)+'</b><small>'+esc(b.ar||"")+'</small></span></a>').join("");
  if(r.people.length)h+='<p class="hs-g">Cinéastes</p>'+r.people.map(c=>'<a class="hs-i txt" href="'+c.h+'"><span><b>'+esc(c.t)+'</b><small>'+esc(c.s||"")+'</small></span></a>').join("");
  if(r.pages.length)h+='<p class="hs-g">Rubriques</p>'+r.pages.map(p=>'<a class="hs-i txt" href="'+p[1]+'"><span><b>'+esc(p[0])+'</b></span></a>').join("");
  return h;
}
function navSearchOpen(){
  const top=document.querySelector(".top");if(!top)return;
  top.classList.add("searching"); /* v113 : le grand catalogue ne part qu'à la première frappe (navCatLoad dans les écouteurs input) */
  const i=document.getElementById("hs-q");if(i){i.focus();i.select();document.getElementById("hs-res").innerHTML=navResHTML(i.value);}
}
function navSearchClose(){const top=document.querySelector(".top");if(top)top.classList.remove("searching");}
ACTS["hs-open"]=()=>{const top=document.querySelector(".top");if(top&&top.classList.contains("searching"))navSearchClose();else navSearchOpen();};
ACTS["hs-close"]=navSearchClose;
ACTS["hs-all"]=el=>{navSearchClose();mnavClose();const q=el.dataset.q||"";HB.q=q;HB.open=true;const h="?q="+encodeURIComponent(q);if(location.hash==="#"+h)viewHome();else location.hash=h;};/* v112 : passe par l'adresse #?q= (viewHome réinitialise HB sinon) */

/* ---------- thème (v108) : Automatique / Clair / Sombre ---------- */
const THEME_LBL={auto:"Automatique",light:"Clair",dark:"Sombre"};
function applyTheme(t){
  const r=document.documentElement;
  if(t==="light"||t==="dark")r.setAttribute("data-theme",t);else{t="auto";r.removeAttribute("data-theme");}
  try{if(t==="auto")localStorage.removeItem("bobine-theme");else localStorage.setItem("bobine-theme",t);}catch(e){}
  try{if(typeof themeMeta==="function")themeMeta();}catch(e){}
  const b=document.querySelector(".mnav-theme");if(b){b.textContent="Thème : "+THEME_LBL[t];b.dataset.v=t;}
  if(typeof mnavThemeSync==="function")mnavThemeSync();
}
window.applyTheme=applyTheme;
ACTS["theme-cycle"]=el=>{
  const cur=(S.prefs&&S.prefs.ui&&S.prefs.ui.theme)||el.dataset.v||"auto";
  const nx={auto:"light",light:"dark",dark:"auto"}[cur]||"light";
  if(typeof uiSet==="function")uiSet("theme",nx);else applyTheme(nx);
  const b=document.querySelector(".mnav-theme");if(b){b.textContent="Thème : "+THEME_LBL[nx];b.dataset.v=nx;}
  const rg=document.getElementById("rg-aff");if(rg&&typeof viewReglages==="function"&&(location.hash||"").indexOf("reglages")>0)viewReglages();
};

/* ---------- menu téléphone (feuille qui monte du bas) ---------- */
/* v116 : bandeau du profil avec barre d'XP, titres en petites capitales, compteurs, liseré sur la rubrique ouverte,
   thème en sélecteur Sombre / Clair (« Automatique » reste dans les Réglages) */
function mnavDark(){const th=(S.prefs&&S.prefs.ui&&S.prefs.ui.theme)||"auto";return th==="dark"||(th!=="light"&&(()=>{try{return matchMedia("(prefers-color-scheme: dark)").matches;}catch(_){return true;}})());}
function mnavThemeSync(){const dk=mnavDark();document.querySelectorAll(".mnav-th button").forEach(b=>{const on=(b.dataset.v==="dark")===dk;b.setAttribute("aria-pressed",on?"true":"false");});}
function mnavHTML(){
  const cur=location.hash||"#",isCur=h=>cur===h||(h!=="#"&&cur.startsWith(h));
  const J=typeof JOURNAL!=="undefined"?JOURNAL:{entries:[],watch:[]};
  const unread=typeof msgUnread==="function"&&typeof DB!=="undefined"&&DB&&UID?msgUnread():0;
  const cnt={"#journal":J.entries.length,"#journal-avoir":J.watch.length,"#collection":Object.keys(S.cards||{}).length};
  const nTag=(h)=>h==="#messages"?(unread?'<span class="mnav-n hot" aria-label="'+unread+' non lu'+(unread>1?"s":"")+'">'+unread+'</span>':''):(cnt[h]?'<span class="mnav-n">'+cnt[h].toLocaleString("fr-FR")+'</span>':'');
  const acc=[["Profil","#profil"],["À voir","#journal-avoir"],["Mon classement","#mon-classement"],["Collection","#collection"],["Ma bibliothèque","#bibliotheque"],["Bandes originales","#bo"],[typeof lbxUrl==="function"&&lbxUrl()?"Synchro Letterboxd":"Relier Letterboxd","#journal-lb"],["Stats","#journal-stats"],["Amis","#amis"],["Réglages","#reglages"]]; /* v120 : Messages et Projectionniste passent en boutons flottants */
  const nm=typeof acctName==="function"?acctName():"Mon compte",X=xpLvl(S.xp),lv=level(S.xp);
  const link=(m)=>'<a href="'+m[1]+'"'+(isCur(m[1])?' aria-current="page"':'')+'><span>'+m[0]+'</span>'+nTag(m[1])+'</a>';
  const dk=mnavDark();
  return '<div class="mnav-top"><a class="mnav-me" href="#profil">'+(typeof avHTML==="function"?avHTML(myAv(),ME&&ME.avatarUrl,"",ME&&ME.name):'')+
      '<span class="mnav-mt"><b>'+esc(nm)+'</b><small>Niveau '+X.L+' · '+esc(lv.name)+'</small>'+
      '<span class="mnav-xp" role="progressbar" aria-label="Progression vers le niveau '+(X.L+1)+'" aria-valuemin="0" aria-valuemax="'+X.need+'" aria-valuenow="'+X.cur+'"><i style="width:'+X.pct+'%"></i></span>'+
      '<small class="mnav-xpt">'+X.cur+' / '+X.need+' XP</small></span></a>'+
      (typeof DB!=="undefined"&&DB&&UID&&typeof FAB_MSG!=="undefined"?'<a class="mnav-msg" href="#messages" aria-label="Messages'+(unread?" : "+unread+" non lu"+(unread>1?"s":""):"")+'">'+FAB_MSG+(unread?'<span class="mnav-mn" aria-hidden="true">'+(unread>9?"9+":unread)+'</span>':'')+'</a>':'')+ /* v120b : Messages dans l'en-tête du menu */
      '<button class="mnav-x" data-act="mnav-close" aria-label="Fermer le menu">'+NAVI.close+'</button></div>'+
    '<label class="mnav-s">'+NAVI.search+'<input id="mnav-q" type="search" placeholder="Chercher un film, un cinéaste…" autocomplete="off" aria-label="Chercher"></label><div id="mnav-res" class="hs-res in"></div>'+
    '<p class="mnav-g">Rubriques</p><nav class="mnav-main" aria-label="Rubriques">'+NAV_MAIN.map(link).join("")+'</nav>'+
    '<p class="mnav-g">Mon espace</p><nav class="mnav-acc" aria-label="Mon espace">'+acc.map(link).join("")+(typeof lbxUrl==="function"&&lbxUrl()?'<a class="mnav-lbx" href="'+lbxUrl()+'" target="_blank" rel="noopener" aria-label="Mon Letterboxd (nouvel onglet)"><span>Mon Letterboxd</span>'+LBX_EXT+'</a>':'')+'</nav>'+
    '<p class="mnav-g">Affichage</p><div class="mnav-th" role="group" aria-label="Thème">'+
      '<button type="button" data-act="theme-set" data-v="dark" aria-pressed="'+(dk?"true":"false")+'">Sombre</button>'+
      '<button type="button" data-act="theme-set" data-v="light" aria-pressed="'+(dk?"false":"true")+'">Clair</button></div>';
}
ACTS["theme-set"]=el=>{const v=el.dataset.v==="light"?"light":"dark";if(typeof uiSet==="function")uiSet("theme",v);else applyTheme(v);mnavThemeSync();};
function mnavOpen(){
  let s=document.getElementById("mnav");
  if(!s){s=document.createElement("div");s.id="mnav";s.className="mnav";s.setAttribute("role","dialog");s.setAttribute("aria-modal","true");s.setAttribute("aria-label","Menu");document.body.appendChild(s);
    s.addEventListener("click",e=>{if(e.target===s||e.target.closest(".mnav a"))mnavClose();});}
  s.innerHTML='<div class="mnav-sheet">'+mnavHTML()+'</div>';
  document.body.classList.add("mnav-on");s.hidden=false;requestAnimationFrame(()=>s.classList.add("open"));
  const q=document.getElementById("mnav-q");q.addEventListener("input",()=>{if(q.value.trim())navCatLoad();document.getElementById("mnav-res").innerHTML=q.value.trim()?navResHTML(q.value):"";});
  const b=document.getElementById("mnav-btn");if(b)b.setAttribute("aria-expanded","true");
  setTimeout(()=>{const f=s.querySelector(".mnav-main a");if(f)f.focus({preventScroll:true});},60);
}
function mnavClose(){
  const s=document.getElementById("mnav");if(!s||s.hidden)return;
  s.classList.remove("open");document.body.classList.remove("mnav-on");
  setTimeout(()=>{s.hidden=true;},220);
  const b=document.getElementById("mnav-btn");if(b){b.setAttribute("aria-expanded","false");}
}
ACTS["mnav-open"]=mnavOpen;ACTS["mnav-close"]=mnavClose;

function navInit(){
  const w=document.querySelector(".top .wrap");
  if(w&&!document.getElementById("hs-btn")){
    const b=document.createElement("div");b.className="hs";
    b.innerHTML='<button class="hs-btn" id="hs-btn" data-act="hs-open" aria-label="Chercher un film ou une rubrique" aria-controls="hs-box">'+NAVI.search+'</button>'+
      '<div class="hs-box" id="hs-box" role="search"><label class="hs-f">'+NAVI.search+'<input id="hs-q" type="search" placeholder="Chercher un film, un cinéaste, une rubrique…" autocomplete="off" aria-label="Chercher"></label>'+
      '<button class="hs-x" data-act="hs-close" aria-label="Fermer la recherche">'+NAVI.close+'</button><div class="hs-res" id="hs-res"></div></div>';
    const st=document.getElementById("stats");w.insertBefore(b,st||null);
    const q=document.getElementById("hs-q");
    q.addEventListener("input",()=>{if(q.value.trim())navCatLoad();document.getElementById("hs-res").innerHTML=navResHTML(q.value);});
    q.addEventListener("keydown",e=>{if(e.key==="Enter"){const a=document.querySelector("#hs-res a.hs-i");if(a){location.hash=a.getAttribute("href").slice(1)||"";navSearchClose();}}});
    document.addEventListener("click",e=>{const t=document.querySelector(".top");if(t&&t.classList.contains("searching")&&!e.target.closest(".hs"))navSearchClose();if(e.target.closest("#hs-res a"))navSearchClose();});
  }
  /* téléphone : l'avatar ouvre aussi la feuille de menu (plus de menu déroulant à faire défiler) */
  document.addEventListener("click",e=>{if(matchMedia("(max-width:820px)").matches&&e.target.closest(".me-chip")){e.preventDefault();mnavOpen();}},true);
  const fab=document.getElementById("fab");
  if(fab&&fab.dataset.v!=="3"){fab.dataset.v="3";fab.hidden=false;fab.setAttribute("aria-label","Demander au Projectionniste");fab.title="Demander au Projectionniste";fab.innerHTML=FAB_PJ+'<span class="fab-l">Projectionniste</span>';
    new MutationObserver(()=>{if(fab.hidden)fab.hidden=false;}).observe(fab,{attributes:true,attributeFilter:["hidden"]});}
  /* v120 : bouton Messages flottant (téléphone seulement, au-dessus du Projectionniste) */
  /* v120b : bouton flottant retiré, Messages est en haut du menu téléphone (icône + pastille) */
  fabMsgSync();window.addEventListener("hashchange",fabMsgSync);
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"){navSearchClose();mnavClose();}
    if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||"")){e.preventDefault();navSearchOpen();}
  });
  window.addEventListener("hashchange",()=>{navSearchClose();mnavClose();});
  scrollHintsInit();
}

/* barre du bas (téléphone) : 5 rubriques au choix + « Menu » tout à droite */
(function(){const r=renderNavBar;renderNavBar=function(){r.apply(this,arguments);const n=document.getElementById("bnav");if(!n||n.querySelector("#mnav-btn"))return;
  n.style.setProperty("--n",n.children.length+1);
  n.insertAdjacentHTML("beforeend",'<button id="mnav-btn" class="bn-menu" data-act="mnav-open" aria-label="Ouvrir le menu" aria-expanded="false" aria-haspopup="dialog">'+NAVI.menu+'<span>Menu</span></button>');};})();

/* ---------- crédit de l'image d'arrière-plan, en bas de page ---------- */
function bgCredit(){
  const el=document.getElementById("bg-film"),u=el?el.dataset.u||"":"";
  let c=document.getElementById("bg-cr");
  if(!c){const f=document.querySelector("footer .wrap");if(!f)return;c=document.createElement("span");c.id="bg-cr";c.className="note";f.insertBefore(c,f.firstChild);}
  if(!u){c.hidden=true;return;}
  let film=FILMS.find(f=>{const t=TMDB[f.id];return t&&(t.b===u||t.p===u);})||FILMS.find(f=>typeof userImg==="function"&&userImg(f.id)===u);
  let txt="";
  if(film)txt='Image de fond : <a href="#film-'+film.id+'"><em>'+esc(film.t)+'</em></a> ('+film.a+'), '+esc(film.r)+(typeof userImg==="function"&&userImg(film.id)===u?" · image ajoutée par toi":" · TMDB");
  else if(typeof RK!=="undefined"){const x=RK.items.find(i=>(typeof rkBack==="function"&&rkBack(i)===u)||(typeof rkImg==="function"&&rkImg(i)===u));if(x)txt='Image de fond : <em>'+esc(x.t)+'</em>'+(x.a?' ('+x.a+')':'')+' · TMDB';}
  c.hidden=!txt;c.innerHTML=txt;
}
(function(){const b=bgFilm;bgFilm=function(){b.apply(this,arguments);setTimeout(bgCredit,700);};})();

/* Bouton du Projectionniste (v103) : projecteur 35 mm dessiné à la main (deux bobines, carter, objectif, faisceau) */
const FAB_MSG='<svg class="fab-env" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 7.5 12 13l7.5-5.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* v120 : visible seulement avec un compte connecté (les messages en ont besoin), pastille = non lus */
function fabMsgSync(){
  const m=document.getElementById("fab-msg");if(!m)return;
  const on=typeof DB!=="undefined"&&!!DB&&typeof UID!=="undefined"&&!!UID;
  const n=on&&typeof msgUnread==="function"?msgUnread():0;
  m.hidden=!on;
  const lab="Messages"+(n?" : "+n+" non lu"+(n>1?"s":""):"");
  if(m.getAttribute("aria-label")===lab&&m.firstChild)return;
  m.setAttribute("aria-label",lab);m.title=lab;
  m.innerHTML=FAB_MSG+(n?'<span class="fab-n" aria-hidden="true">'+(n>9?"9+":n)+'</span>':'');
}
const FAB_PJ='<svg class="fab-pj" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="fpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9AE"/><stop offset="1" stop-color="#C9952F"/></linearGradient></defs><polygon class="fpb" points="41.6,31.5 48,24 48,39" fill="#FFE9AE"/><path d="M15 14 19.5 26M31 13 26.5 26" stroke="#C9952F" stroke-width="2" stroke-linecap="round"/><g class="fr r2"><circle cx="31" cy="13" r="8" fill="url(#fpg)"/><circle cx="31" cy="13" r="6.6" fill="none" stroke="#4A0F1B" stroke-width=".6" opacity=".5"/><circle cx="31.00" cy="9.10" r="1.9" fill="#4A0F1B"/><circle cx="34.38" cy="14.95" r="1.9" fill="#4A0F1B"/><circle cx="27.62" cy="14.95" r="1.9" fill="#4A0F1B"/><circle cx="31" cy="13" r="1.1" fill="#4A0F1B"/></g><g class="fr r1"><circle cx="15" cy="14" r="10.5" fill="url(#fpg)"/><circle cx="15" cy="14" r="8.8" fill="none" stroke="#4A0F1B" stroke-width=".6" opacity=".5"/><circle cx="15.00" cy="8.80" r="2.6" fill="#4A0F1B"/><circle cx="19.50" cy="16.60" r="2.6" fill="#4A0F1B"/><circle cx="10.50" cy="16.60" r="2.6" fill="#4A0F1B"/><circle cx="15" cy="14" r="1.4" fill="#4A0F1B"/></g><path d="M4.6 15.5C4.4 23 7.5 26.5 10.5 27" fill="none" stroke="#FFE9AE" stroke-width="1" opacity=".85"/><rect x="8" y="25" width="25" height="13" rx="2.5" fill="url(#fpg)"/><path d="M12 29h8.5M12 31.5h8.5M12 34h8.5" stroke="#4A0F1B" stroke-width="1.1" stroke-linecap="round" opacity=".55"/><circle cx="27" cy="31.5" r="2.6" fill="none" stroke="#4A0F1B" stroke-width="1.2" opacity=".6"/><path d="M27 31.5l1.6-1.4" stroke="#4A0F1B" stroke-width="1.1" stroke-linecap="round" opacity=".6"/><rect x="33" y="28" width="6" height="7" rx="1" fill="url(#fpg)"/><rect x="38.5" y="26.5" width="3.6" height="10" rx="1.2" fill="#FFE9AE"/><rect x="41" y="28.6" width="1.1" height="5.8" rx=".5" fill="#fff" opacity=".9"/><path d="M11.5 38v2.6M29.5 38v2.6" stroke="#C9952F" stroke-width="2.2" stroke-linecap="round"/></svg>';
/* ---------- indices de défilement (barres masquées) ---------- */
const SH_X=".lb-track,.tabs,.subtabs,.strip-scroll,.mapwrap,.tablewrap,.rowscroll,.hb-track",SH_Y=".chat,.me-drop,.lb-menu,.rk-drop,.rk-mod,.tr-box,.cvid-c ul,.sh-list,.mnav-sheet,.hs-res,.pk-wrap";
function shUpd(el){
  if(el.classList.contains("shx")){const l=el.scrollLeft>4,r=el.scrollLeft+el.clientWidth<el.scrollWidth-4;el.classList.toggle("shd-l",l);el.classList.toggle("shd-r",r);}
  else{const t=el.scrollTop>4,b=el.scrollTop+el.clientHeight<el.scrollHeight-4;el.classList.toggle("shd-t",t);el.classList.toggle("shd-b",b);}
}
function shScan(root){
  (root||document).querySelectorAll(SH_X+","+SH_Y).forEach(el=>{
    if(!el.dataset.sh){el.dataset.sh="1";el.classList.add(el.matches(SH_X)?"shx":"shy");el.addEventListener("scroll",()=>shUpd(el),{passive:true});}
    shUpd(el);
  });
}
function scrollHintsInit(){
  let t=null;const go=()=>{clearTimeout(t);t=setTimeout(()=>shScan(document),120);};
  new MutationObserver(go).observe(document.body,{childList:true,subtree:true});
  window.addEventListener("resize",go,{passive:true});
  document.addEventListener("toggle",go,true);
  go();
}

/* ---------- accueil : « Parcourir par » sur place ---------- */
const HB={open:false,vu:"",dec:"",note:0,g:"",p:"",sort:"",q:"",n:18,mode:"tiroir"};
/* v103 : tiroir qui pousse les rangées + adresse partageable (#?dec=1960&g=drame). Modes « panneau » et « plein » = maquettes (#maquettes-filtres). */
const HB_KEYS=["q","dec","g","p","note","vu","sort"];
function hbQuery(){const u=new URLSearchParams();HB_KEYS.forEach(k=>{if(HB[k])u.set(k,HB[k]);});if(HB.mode&&HB.mode!=="tiroir")u.set("mode",HB.mode);return u.toString();}
function hbFromQuery(str){
  const u=new URLSearchParams(str||"");
  Object.assign(HB,{vu:"",dec:"",note:0,g:"",p:"",sort:"",q:""});
  HB_KEYS.forEach(k=>{const v=u.get(k);if(v!=null&&v!=="")HB[k]=k==="note"?(+v||0):v;});
  const m=u.get("mode");HB.mode=m==="panneau"||m==="plein"?m:"tiroir";
  HB.open=!!(hbChips().length||u.has("open"));
}
function hbReset(){Object.assign(HB,{open:false,vu:"",dec:"",note:0,g:"",p:"",sort:"",q:"",n:18,mode:"tiroir"});}
function hbUrl(){
  const h=location.hash;if(h&&h!=="#"&&!/^#\?/.test(h))return; // seulement sur l'accueil
  const q=HB.open?hbQuery():"",want=q?"#?"+q:"";
  if(want===(h==="#"?"":h))return;
  try{history.replaceState(history.state,"",want||location.pathname+location.search);}catch(e){}
}
function hbShareUrl(){
  const local=/^(localhost|127\.|\[::1\])/.test(location.hostname);
  let top=true;try{top=window===window.top;}catch(e){top=false;}
  const base=!local&&!top?"https://claude.ai/artifact/JWEsGxk5M3BQvzUUHeU3rd":location.origin+location.pathname;
  return base+"#?"+hbQuery();
}
const HB_LAB={vu:{vus:"Vus",coeurs:"Coups de cœur",avoir:"À voir",nonvus:"Pas encore vus"}};
function hbFilter(){
  const all=filmItems(),q=norm(HB.q);
  const list=all.filter(i=>(!q||fuzzy(i.t+" "+i.real+" "+i.vo+" "+(i.al||""),q))&&(!HB.p||i.p===HB.p)&&(!HB.dec||(i.a&&Math.floor(i.a/10)*10===+HB.dec))&&
    (!HB.g||(i.g&&genreOk(i.g,HB.g)))&&(!HB.note||i.r>=HB.note)&&(HB.vu==="vus"?i.n:HB.vu==="coeurs"?i.like:HB.vu==="avoir"?i.w:HB.vu==="nonvus"?!i.n:true));
  const by={titre:(a,b)=>a.t.localeCompare(b.t,"fr"),annee:(a,b)=>(a.a||9999)-(b.a||9999),recent:(a,b)=>(b.a||0)-(a.a||0),
    note:(a,b)=>b.r-a.r||a.t.localeCompare(b.t,"fr"),vu:(a,b)=>(b.last||"").localeCompare(a.last||"")||a.t.localeCompare(b.t,"fr")};
  list.sort(by[HB.sort]||by.titre);
  /* + films du catalogue (films-plus / films-soir) qui correspondent à la recherche */
  if(q&&!HB.vu&&!HB.note&&typeof catSearch==="function"){
    const ex=new Set(list.map(i=>norm(i.t)));
    catSearch(HB.q,ex,300).forEach(o=>{
      if(HB.p&&o.p!==HB.p)return;if(HB.dec&&!(o.a&&Math.floor(o.a/10)*10===+HB.dec))return;if(HB.g&&!(o.g&&genreOk(o.g,HB.g)))return;
      list.push({cat:o,t:o.t,a:o.a||0,r:0,n:0});
    });
  }
  return list;
}
function hbChips(){
  const c=[];
  if(HB.q)c.push(["q","« "+HB.q+" »"]);
  if(HB.dec)c.push(["dec","Années "+HB.dec]);
  if(HB.g){const g=GENRES.find(x=>x[0]===HB.g);c.push(["g",g?g[1]:HB.g]);}
  if(HB.p)c.push(["p",paysNom(HB.p)]);
  if(HB.note)c.push(["note",HB.note===5?"★★★★★":HB.note+" ★ et plus"]);
  if(HB.vu)c.push(["vu",HB_LAB.vu[HB.vu]||HB.vu]);
  return c;
}
const hbCell=i=>i.cat?catCell(i.cat):filmCell(i);
function hbRender(){
  const box=document.getElementById("hb-res");if(!box)return;
  document.querySelectorAll(".lb-browse .lb-dd").forEach(d=>{const k=d.dataset.k;d.classList.toggle("act",!!(k&&HB[k]));});
  const m=HB.mode||"tiroir";
  box.className="hb-res hb-m-"+m+(HB.open?" open":"");box.hidden=false;
  let sc=document.getElementById("hb-scrim");
  if(m!=="tiroir"&&HB.open){if(!sc){sc=document.createElement("div");sc.id="hb-scrim";sc.className="hb-scrim";sc.dataset.act="hb-close";document.body.appendChild(sc);}}else if(sc)sc.remove();
  hbUrl();
  if(!HB.open){box.setAttribute("aria-hidden","true");clearTimeout(HB.ct);HB.ct=setTimeout(()=>{if(!HB.open)box.innerHTML="";},450);return;}
  clearTimeout(HB.ct);box.removeAttribute("aria-hidden");
  if(HB.q&&typeof catLoad==="function"&&!CAT.l)catLoad(()=>{if(HB.open)hbRender();});
  const list=hbFilter(),chips=hbChips();
  const opt=(v,l)=>'<option value="'+v+'"'+((HB.sort||"titre")===v?" selected":"")+'>'+l+'</option>';
  box.innerHTML='<div class="hb-in"><div class="hb-pad">'+(m!=="tiroir"?'<p class="hb-mode">Maquette · '+(m==="panneau"?"panneau à droite":"page Films en plein écran")+' · <a href="#maquettes-filtres">les 4 solutions</a></p>':'')+'<div class="hb-top"><div class="hb-chips">'+(chips.length?chips.map(c=>'<button class="hb-chip" data-act="hb-rm" data-k="'+c[0]+'" aria-label="Retirer le filtre '+esc(c[1])+'">'+esc(c[1])+'<span aria-hidden="true">×</span></button>').join(""):'<span class="muted">Tous les films</span>')+
    '</div><span class="hb-n" aria-live="polite">'+list.length+' film'+(list.length>1?"s":"")+'</span>'+
    '<label class="hb-sort"><span class="sr">Trier</span><select id="hb-sort">'+opt("titre","Titre")+opt("recent","Plus récents")+opt("annee","Plus anciens")+opt("note","Ma note")+opt("vu","Vus récemment")+'</select></label>'+
    '<button class="hb-share" data-act="hb-share" title="Copier l’adresse de ces filtres"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12 18.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Copier le lien</button>'+
    '<button class="hb-x" data-act="hb-close" aria-label="Fermer les résultats">'+NAVI.close+'</button></div>'+
    (list.length?'<div class="posters hb-grid" id="hb-grid">'+(typeof lotsHTML==="function"?lotsHTML(list,hbCell)+(list.length>LOTS_N?lotsSentinel(false):""):list.slice(0,HB.n).map(hbCell).join(""))+'</div>'+
      (typeof lotsHTML!=="function"&&list.length>HB.n?'<div class="row hb-more"><button class="btn ghost" data-act="hb-more">Voir '+Math.min(18,list.length-HB.n)+' de plus</button><span class="note">'+(list.length-HB.n)+' autres</span></div>':'')
     :'<div class="hb-empty"><p><b>Aucun film ne coche toutes ces cases.</b></p><p class="muted">Retire un filtre, ou cherche dans le grand catalogue de <a href="#mon-classement">Mon classement</a>.</p></div>')+
    '<p class="note hb-foot">Les filtres se cumulent (décennie <em>et</em> genre <em>et</em> pays) et restent dans l’adresse. <a href="#films" data-act="hb-full">Ouvrir en pleine page</a> · <a href="#maquettes-filtres">Autres présentations</a></p></div></div>';
  /* v113 : résultats par paquets de 60 au défilement (lots.js) */
  {const g=document.getElementById("hb-grid");if(g&&typeof lotsAttach==="function")lotsAttach(g,list,hbCell,{done:LOTS_N});}
  const s=document.getElementById("hb-sort");if(s)s.addEventListener("change",()=>{HB.sort=s.value;hbRender();});
}
function hbMount(){
  const br=document.querySelector(".lb-browse");if(!br||br.dataset.hb)return;br.dataset.hb="1";
  const old=document.getElementById("hb-res");if(old)old.remove();
  const keys={"Année":"dec","Note":"note","Populaires":"vu","Genre":"g","Pays":"p","Autre":"vu"};
  br.querySelectorAll(".lb-dd").forEach(d=>{const s=d.querySelector("summary");if(s)d.dataset.k=keys[s.textContent.trim()]||"";});
  br.querySelectorAll('[data-act="films-go"]').forEach(b=>b.setAttribute("data-act","hb-go"));
  const box=document.createElement("section");box.id="hb-res";box.className="hb-res";box.setAttribute("aria-label","Résultats des filtres");
  if((HB.mode||"tiroir")==="tiroir")br.after(box);else document.body.appendChild(box);
  STOPPERS.push(()=>{const b=document.getElementById("hb-res");if(b&&b.parentNode===document.body)b.remove();const s=document.getElementById("hb-scrim");if(s)s.remove();});
  const q=document.getElementById("lb-q");
  if(q){q.value=HB.q||"";q.addEventListener("input",()=>{clearTimeout(HB.t);HB.t=setTimeout(()=>{HB.q=q.value.trim();HB.open=!!(HB.q||hbChips().length);HB.n=18;hbRender();},180);});}
  hbRender();
}
ACTS["hb-go"]=el=>{
  const d=el.dataset;
  if(d.dec!==undefined)HB.dec=d.dec;if(d.g!==undefined)HB.g=d.g;if(d.p!==undefined)HB.p=d.p;
  if(d.note!==undefined)HB.note=+d.note;if(d.vu!==undefined)HB.vu=d.vu;if(d.sort)HB.sort=d.sort;
  if(HB.vu==="nonvus")HB.note=0;
  HB.open=true;HB.n=18;hbRender();
  const box=document.getElementById("hb-res");if(box&&box.getBoundingClientRect().top>innerHeight*.6)box.scrollIntoView({behavior:"smooth",block:"start"});
};
ACTS["hb-rm"]=el=>{const k=el.dataset.k;HB[k]=k==="note"?0:"";if(k==="q"){const q=document.getElementById("lb-q");if(q)q.value="";}HB.open=!!hbChips().length;hbRender();};
ACTS["hb-close"]=()=>{Object.assign(HB,{open:false,vu:"",dec:"",note:0,g:"",p:"",sort:"",q:"",n:18});const q=document.getElementById("lb-q");if(q)q.value="";hbRender();};
ACTS["hb-more"]=()=>{HB.n+=18;hbRender();};
ACTS["hb-full"]=()=>{filmsVu=HB.vu;filmsDec=HB.dec;filmsNote=HB.note;filmsGenre=HB.g;filmsPays=HB.p;filmsQ=HB.q;filmsReal="";filmsSort=HB.sort||"titre";location.hash="films";};
(function(){const vh=viewHome;viewHome=function(){const h=location.hash;if(/^#\?/.test(h))hbFromQuery(h.slice(2));else hbReset();vh.apply(this,arguments);hbMount();};ROUTES[""]=viewHome;})();
PATTERNS.push({re:/^\?(.*)$/,fn:()=>viewHome()});
ACTS["hb-share"]=async()=>{const url=hbShareUrl();try{await navigator.clipboard.writeText(url);toast("Lien copié : ces filtres s’ouvriront tels quels.");}catch(e){toast("Adresse : "+url);}};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&HB.open&&HB.mode!=="tiroir"&&document.getElementById("hb-res"))ACTS["hb-close"]();});
/* ---------- maquettes des 4 solutions de filtres (v103) ---------- */
function viewMaquettes(){
  setTab("home");
  const sk=parts=>'<div class="mq-s" aria-hidden="true">'+parts+'</div>';
  const rows=top=>[0,1,2].map(k=>'<i style="left:8px;right:8px;top:'+(top+k*24)+'px;height:16px"></i>').join("");
  const C=[
    ["a","",'Maquette',"A · Panneau à droite","Les résultats glissent depuis la droite, par-dessus l’accueil, façon boutique. L’accueil reste visible derrière.",
      sk('<i class="a" style="left:8px;right:42%;top:8px;height:10px"></i>'+'<i style="left:8px;right:42%;top:28px;height:16px"></i><i style="left:8px;right:42%;top:52px;height:16px"></i><i style="left:8px;right:42%;top:76px;height:16px"></i><i class="p" style="right:0;top:0;bottom:0;width:38%"></i>'+[0,1,2,3,4,5].map(k=>'<i style="right:'+(8+(k%3)*26)+'px;top:'+(16+Math.floor(k/3)*46)+'px;width:20px;height:32px;background:var(--accent);opacity:.35"></i>').join("")),
      '<a class="btn primary" href="#?g=drame&mode=panneau">Essayer</a>'],
    ["b","on","En place","B · Tiroir qui pousse les rangées","Les résultats s’ouvrent sous la barre « Parcourir par » et poussent les rangées vers le bas. On reste sur l’accueil.",
      sk('<i class="a" style="left:8px;right:8px;top:8px;height:10px"></i><i class="p" style="left:8px;right:8px;top:22px;height:58px"></i>'+rows(88)),
      '<a class="btn ghost" href="#?g=drame">Voir</a>'],
    ["c","",'Maquette',"C · Page Films en plein écran","Les filtres ouvrent une page entière de résultats par-dessus tout ; Échap ou × pour revenir là où tu étais.",
      sk('<i class="p" style="inset:6px"></i>'+[0,1,2,3,4,5,6,7].map(k=>'<i style="left:'+(18+(k%4)*34)+'px;top:'+(22+Math.floor(k/4)*58)+'px;width:26px;height:44px;background:var(--accent);opacity:.35"></i>').join("")),
      '<a class="btn primary" href="#?dec=1960&mode=plein">Essayer</a>'],
    ["d","on","En place","D · Adresse partageable","Les filtres s’écrivent dans l’adresse (#?dec=1960&g=drame) : on les retrouve en revenant en arrière, au rechargement, ou en envoyant le lien.",
      sk('<i style="left:8px;right:8px;top:10px;height:22px;background:var(--surface);border:1px solid var(--line)"></i><span style="position:absolute;left:16px;top:13px;font-size:.8rem;color:var(--muted)">…/#?dec=1960&amp;g=drame</span>'+rows(46)),
      '<a class="btn ghost" href="#?dec=1960&g=drame">Ouvrir cet exemple</a>']
  ];
  app().innerHTML=pageHead("Maquettes","Filtres de l’accueil","Quatre présentations des filtres. B et D sont en place ; essaie A et C, puis choisis.")+
    '<div class="mq-grid">'+C.map(c=>'<section class="mq-c '+c[1]+'"><span class="mq-tag">'+c[2]+'</span><h2>'+c[3]+'</h2>'+c[5]+'<p>'+c[4]+'</p><div class="row">'+c[6]+'</div></section>').join("")+'</div>'+
    '<p class="note">A et C réutilisent les mêmes filtres que B : seul l’affichage change. Dis-moi laquelle garder.</p>';
}
ROUTES["maquettes-filtres"]=viewMaquettes;
/* « Trouver un film » : Entrée ouvre la fiche si le titre est exact, sinon les résultats restent sur place */
homeFind=function(v){v=(v||"").trim();if(!v)return;const f=findFilmByTitle(v);if(f){location.hash="film-"+f.id;return;}HB.q=v;HB.open=true;hbRender();};

/* ---------- accueil sans données ---------- */
function homeStarter(){
  const pool=FILMS.filter(f=>TMDB[f.id]&&TMDB[f.id].b);
  const f=pool.length?pool[(dayNum()*31)%pool.length]:FILMS[dayNum()%FILMS.length];
  const t=TMDB[f.id]||{};
  const hero='<section class="lb-sec"><div class="lb-h"><h2>Le film du jour</h2><a href="#film-'+f.id+'">La fiche</a></div>'+
    '<a class="fdj" href="#film-'+f.id+'" style="'+(t.b?'background-image:linear-gradient(90deg,rgba(8,9,13,.92) 0,rgba(8,9,13,.55) 55%,rgba(8,9,13,.15)),url('+esc(t.b)+')':grad(f.p))+'">'+
    '<span class="fdj-e">'+esc(paysNom(f.p))+' · '+f.a+(f.d?' · '+Math.floor(f.d/60)+' h '+pad(f.d%60):'')+'</span><b class="fdj-t">'+esc(f.t)+'</b><span class="fdj-r">de '+esc(f.r)+'</span>'+
    '<span class="fdj-i">'+esc((f.i||[])[1]||(f.i||[])[0]||"")+'</span><span class="fdj-c">Découvrir le film →</span></a></section>';
  const leg=seedShuffle(FILMS.filter(f=>f.leg&&TMDB[f.id]&&TMDB[f.id].p),weekNum()*131).slice(0,12).map(x=>'<div class="lb-cell">'+poster(x)+homeStats(x)+'</div>');
  const q=[["#mon-classement","Mon classement","Classe les films de ta vie, du chef-d’œuvre au nanar","rk"],["#jeu-photogramme","Le Photogramme","Une image, de plus en plus large : quel film ?","ph"],
    ["#collection","Collection","Ouvre des pochettes de cartes de films","co"],["#courts","Histoires courtes","Le cinéma raconté en deux minutes","hi"],
    ["#jeu-aventure","La Carte du cinéma","Traverse l’histoire du cinéma, époque par époque","ca"],["#journal-lb","Importer Letterboxd","Ton historique en un fichier","lb"]];
  return hero+(leg.length?'<section class="lb-sec">'+lbHead("Les incontournables","#films","Tous les films",' data-act="hb-go" data-vu=""')+lbRow("leg",leg)+'<p class="note">Des films qui ont changé le cinéma : un bon point de départ.</p></section>':'')+
    '<section class="lb-sec"><div class="lb-h"><h2>Par où commencer</h2></div><div class="qk">'+q.map(x=>'<a class="qk-c qk-'+x[3]+'" href="'+x[0]+'"><b>'+x[1]+'</b><span>'+x[2]+'</span></a>').join("")+'</div></section>';
}

/* ---------- états vides ---------- */
const EMPTY={
  journal:["Une page blanche, comme l’écran avant la séance.","Note ton premier film : il apparaîtra ici, avec ton calendrier de spectateur.",[["+ Noter un film","lb-log"],["Importer Letterboxd","#journal-lb"]]],
  avoir:["Rien en attente. Pour l’instant.","Touche « + À voir » sur une affiche : le film se range ici pour un soir de pluie.",[["Film du soir","#filmdusoir"],["Les incontournables","#films"]]],
  stats:["Les chiffres arrivent après la séance.","Dès quelques films notés : tes genres, tes pays, tes cinéastes et ta courbe de notes.",[["+ Noter un film","lb-log"],["Importer Letterboxd","#journal-lb"]]],
  annee:["L’année est encore une bobine vierge.","Chaque film noté cette année viendra remplir ton bilan, en images.",[["+ Noter un film","lb-log"],["Film du soir","#filmdusoir"]]],
  listes:["Pas encore de liste.","Une idée, quelques films : « Mes films de pluie », « À montrer à papa »… Crée-la juste au-dessus.",[]],
  pourtoi:["Dis-nous ce que tu aimes.","Mets des cœurs ou des notes de 4 étoiles et plus : les suggestions se dessinent à partir de tes goûts. En attendant, voici de quoi commencer.",[["+ Noter un film","lb-log"]]],
  revisions:["Rien à réviser… pour l’instant.","Les révisions s’ouvrent après ta première séance du Ciné-club : quelques minutes par jour pour ne rien oublier.",[["La séance du jour","#aujourdhui"]]],
  social:["Une salle encore vide.","Les amis, messages et classements fonctionnent quand le site est ouvert depuis claude.ai, connecté à ton compte. Ici, tout le reste marche normalement.",[["Mon classement","#mon-classement"],["Jouer","#jouer"]]],
  sorties:["Le calendrier arrive mercredi.","Les sorties sont relevées chaque mercredi matin. En attendant, les critiques de la semaine sont déjà là.",[["Critique","#critique"],["Bandes-annonces","#bandes-annonces"]]]
};
/* v109 : copie publique sans connexion possible (mode local) : message clair au lieu de « claude.ai » */
/* v111 (D) : public sans compte → « bientôt » ; public avec Firebase mais non connecté → inviter à se connecter ; claude.ai → texte d'origine */
function noAccMsg(soon,claude){if(pubNoAcc())return soon;if(window.BOBINE_PUBLIC)return "Connecte-toi avec ton compte Google (menu du compte, en haut à droite) pour utiliser cette fonction.";return claude;}
function pubNoAcc(){return !!(window.BOBINE_PUBLIC&&!(typeof BACKEND!=="undefined"&&BACKEND&&typeof BACKEND.canSignIn==="function"&&BACKEND.canSignIn()));}
const PUB_NOACC="Les comptes arrivent bientôt : tes données restent sur cet appareil.";
function emptyBlock(k,extra){
  let e=EMPTY[k]||EMPTY.journal;
  if(k==="social"&&window.BOBINE_PUBLIC&&typeof cxOut==="function"&&cxOut())return '<div class="empty-b"><p class="empty-t">Une salle encore vide.</p><p class="empty-s">Connecte-toi pour retrouver tes amis, tes messages et le classement, et garder ta progression sur tous tes appareils.</p>'+cxButtons("cxe")+'</div>';
  if(k==="social"&&pubNoAcc())e=["Une salle encore vide.","Les amis, messages et classements arriveront avec les comptes, bientôt. Pour l’instant, tes données restent sur cet appareil. Ici, tout le reste marche normalement.",e[2]];
  const sel=typeof homeSelection==="function"?homeSelection().slice(0,6):[];
  return '<div class="empty-b"><svg class="empty-i" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="32" cy="32" r="5" fill="currentColor"/><circle cx="32" cy="16" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="32" cy="48" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="16" cy="32" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="48" cy="32" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>'+
    '<p class="empty-t">'+e[0]+'</p><p class="empty-s">'+e[1]+'</p>'+(extra||"")+
    (e[2].length?'<div class="row empty-a">'+e[2].map((b,i)=>b[1].startsWith("#")?'<a class="btn '+(i?"ghost":"primary")+'" href="'+b[1]+'">'+b[0]+'</a>':'<button class="btn '+(i?"ghost":"primary")+'" data-act="'+b[1]+'">'+b[0]+'</button>').join("")+'</div>':'')+
    (sel.length?'<div class="empty-p"><p class="hs-g">En attendant, la sélection de la semaine</p><div class="posters">'+sel.map(f=>'<div class="po-wrap">'+poster(f)+'</div>').join("")+'</div></div>':'')+'</div>';
}

navInit();
