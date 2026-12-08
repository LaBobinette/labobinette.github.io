"use strict";
/* ===================== Mon ciné ===================== */
const JOURNAL={entries:[],watch:[],lists:[],gone:[]};
const JKEY="bobine-journal-v1",CHUNK=150;
let journalTimer=null,journalRefs=null,journalWrite=Promise.resolve(),jEdit=null,jPrefill=null,jConfirmDel=null;
let SAMPLE=null,chatTurns=[],chatCtl=null,chatBusy=false;

const SERVICES=[
  {k:"arte",l:"Arte.tv",t:"gratuit",u:"https://www.arte.tv/fr/search/?q="},{k:"tf1",l:"TF1+",t:"gratuit"},{k:"m6",l:"M6+",t:"gratuit"},{k:"pluto",l:"Pluto TV",t:"gratuit"},
  {k:"netflix",l:"Netflix",t:"abo",u:"https://www.netflix.com/search?q="},
  {k:"prime",l:"Prime Video",t:"abo",u:"https://www.primevideo.com/search?phrase="},
  {k:"disney",l:"Disney+",t:"abo"},{k:"canal",l:"Canal+",t:"abo"},{k:"max",l:"HBO Max",t:"abo"},{k:"apple",l:"Apple TV+",t:"abo"},
  {k:"mubi",l:"MUBI",t:"abo",u:"https://mubi.com/fr/search/films?query="},
  {k:"paramount",l:"Paramount+",t:"abo"},{k:"ocs",l:"Ciné+ OCS",t:"abo"},
  {k:"artevod",l:"ARTE VOD",t:"vod"},{k:"cinetek",l:"LaCinetek",t:"vod"},{k:"applestore",l:"Apple TV (location)",t:"vod"},{k:"amazonvod",l:"Amazon (location)",t:"vod"},
  {k:"rakuten",l:"Rakuten TV",t:"vod"},{k:"orangevod",l:"Orange VOD",t:"vod"},{k:"canalvod",l:"Canal VOD",t:"vod"}
];
const SVC_T={gratuit:"Gratuit",abo:"Par abonnement",vod:"Location ou achat (VOD)"};
/* ---------- disponibilités (dispo.json publié, ou document db cine/dispo mis à jour chaque jour) ---------- */
let DISPO=null;
fetch("dispo.json").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.f){DISPO=j;if(typeof FILMS!=="undefined"&&FILMS.length&&/^#(filmdusoir|journal-avoir|film-|jfilm-)/.test(location.hash))softRoute();}}).catch(()=>{});
const DT={g:"gratuit",a:"abonnement",v:"location"};
function dispoSrc(){const d=typeof CINE!=="undefined"&&CINE.docs&&CINE.docs.dispo;return d&&d.f&&(!DISPO||String(d.maj)>=String(DISPO.maj))?d:DISPO;}
function dispoParse(v){const o={};String(v||"").split(",").forEach(x=>{const p=x.split(":");if(p[0]&&DT[p[1]])o[p[0]]=p[1];});return o;}
function dispoFilm(f){if(f&&f.x)return dispoParse(f.s);const d=dispoSrc();return d&&f?dispoParse(d.f[f.id]):null;}
/* grande base du Film du soir : films-soir.json (outils-soir.js), chargée à la première visite */
let SOIR=null,soirLoading=false;
function loadSoir(){
  if(SOIR||soirLoading)return;soirLoading=true;
  fetch("films-soir.json").then(r=>r.ok?r.json():null).then(j=>{
    if(j&&Array.isArray(j.f)){const known=new Set(FILMS.map(f=>norm(f.t)+"|"+f.a)),knownTm=new Set();FILMS.forEach(f=>{const t=TMDB&&TMDB[f.id];if(t&&+t.id>0)knownTm.add(+t.id);});j.f=j.f.filter(f=>{if(!f||!f.t||known.has(norm(f.t)+"|"+f.a))return false;const tm=+(f.tm||f.tmdb)||0;if(tm){if(knownTm.has(tm))return false;knownTm.add(tm);}return true;}).map(f=>Object.assign(f,{x:1,m:f.m||[]}));if(j.nb)FILMS.forEach(f=>{const v=j.nb[f.id];if(v){f.n=v[0];f.nv=v[1];if(v[2]&&v[2].length>=2)f.c=v[2];}});SOIR=j;}
    if(location.hash==="#filmdusoir")viewFilmDuSoir();
    else if(location.hash==="#collection"&&!document.getElementById("tc-zoom"))viewCollection();
  }).catch(e=>console.warn("Base du soir",e)).finally(()=>{soirLoading=false;});
}
function dispoSlug(sl){const d=dispoSrc();if(!d)return null;const v=(d.j||{})[sl];if(v)return dispoParse(v);return typeof AFF!=="undefined"&&AFF[sl]&&AFF[sl].tm?{}:null;}
function dispoOf(t,a){const f=findFilmByTitle(t,a);return f?dispoFilm(f):dispoSlug(jslug(t,a));}
function dispoList(o,only){return o?SERVICES.filter(s=>o[s.k]&&(!only||only.includes(s.k))).sort((a,b)=>"gav".indexOf(o[a.k])-"gav".indexOf(o[b.k])):[];}
function dispoBtns(o,t,only,max){return dispoList(o,only).slice(0,max||99).map(s=>'<a class="s-btn" href="'+(s.u?s.u+encodeURIComponent(t):"https://www.justwatch.com/fr/recherche?q="+encodeURIComponent(t))+'" target="_blank" rel="noopener">'+s.l+' · '+DT[o[s.k]]+'</a>').join("");}
function dispoMaj(){const d=dispoSrc();return d&&d.maj?"vérifiées le "+frDate(String(d.maj).slice(0,10)):"";}
function dispoCard(o,t){
  if(!o)return "";
  const l=dispoList(o),inc=l.filter(s=>o[s.k]!=="v"),loc=l.filter(s=>o[s.k]==="v");
  return '<section class="card dispo"><p class="eyebrow">Où le voir en ce moment</p>'+
    (!l.length?'<p class="muted">Pas disponible en streaming ni en location en France pour le moment.</p>':
      (inc.length?'<div class="row">'+dispoBtns(o,t,inc.map(s=>s.k))+'</div>':'<p class="muted">Inclus dans aucun abonnement et pas gratuit en ce moment.</p>')+
      (loc.length?'<p class="note">En location ou à l’achat : '+loc.map(s=>esc(s.l.replace(" (location)",""))).join(", ")+'.</p>':''))+
    '<p class="note">Disponibilités en France '+dispoMaj()+' (données JustWatch via TMDB). <a href="https://www.justwatch.com/fr/recherche?q='+encodeURIComponent(t)+'" target="_blank" rel="noopener">Vérifier sur JustWatch</a></p></section>';
}
const REGIONS=[["francais","France"],["europe","Europe"],["asie","Asie"],["ameriques","Amériques"],["monde","Afrique, Océanie"]];
function regionOf(p){return p==="francais"?"francais":["italien","scandinave","allemand","britannique","russe","espagnol","belge","esteurope"].includes(p)?"europe":["japonais","chinois","coreen","indien","iranien","asiese","moyenorient"].includes(p)?"asie":["hollywood","bresilien","chilien","mexicain","argentin","canadien","amlatine"].includes(p)?"ameriques":"monde";}
const GENRES=[["drame","Drame",g=>/drame|mélodrame|épopée/i.test(g)&&!/romantique/i.test(g)],["comedie","Comédie",g=>/comédie|satire/i.test(g)],["romance","Romance",g=>/romantique|romance/i.test(g)],
  ["suspense","Thriller, policier",g=>/thriller|policier|criminel|judiciaire|mystère/i.test(g)],["sf","SF, fantastique",g=>/science-fiction|fantastique|fantasy|monstres/i.test(g)],
  ["action","Action, aventure, western",g=>/action|aventure|arts martiaux|guerre|western/i.test(g)],["animation","Animation",g=>/animation/i.test(g)],["horreur","Horreur",g=>/horreur/i.test(g)],["doc","Documentaire",g=>/documentaire/i.test(g)]];
const HUMEURS=[["rire","Rire"],["frisson","Frissonner"],["emotion","Être ému"],["reflexion","Réfléchir"],["evasion","M’évader"],["action","De l’action"],["romance","Romance"]];

/* ---------- journal : stockage ---------- */
function jid(){return "e"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function loadJournalLocal(){
  try{const raw=localStorage.getItem(JKEY);if(raw){const j=JSON.parse(raw);JOURNAL.entries=Array.isArray(j.entries)?j.entries:[];JOURNAL.watch=Array.isArray(j.watch)?j.watch:[];JOURNAL.lists=Array.isArray(j.lists)?j.lists:[];JOURNAL.gone=Array.isArray(j.gone)?j.gone:[];}}catch(e){}
}
function jKey(e){return norm(e.t)+"|"+(e.a||"")+"|"+(e.date||"");}
function mergeJournal(remote){
  const seen=new Map();
  const gone=new Set((remote.gone||[]).concat(JOURNAL.gone||[]));JOURNAL.gone=Array.from(gone).slice(-800);
  remote.entries.concat(JOURNAL.entries).forEach(e=>{if(e&&e.id&&!gone.has(e.id)&&!seen.has(e.id))seen.set(e.id,e);});
  const byKey=new Map();
  seen.forEach(e=>{const k=jKey(e);if(!byKey.has(k))byKey.set(k,e);});
  JOURNAL.entries=Array.from(byKey.values()).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  if(typeof jRelink==="function")jRelink();
  const w=new Map();
  remote.watch.concat(JOURNAL.watch).forEach(x=>{if(x&&x.t)w.set(norm(x.t)+"|"+(x.a||""),x);});
  JOURNAL.watch=Array.from(w.values());
  const L=new Map();(remote.lists||[]).concat(JOURNAL.lists||[]).forEach(l=>{if(l&&l.id&&Array.isArray(l.items)){const o=L.get(l.id);if(!o||(l.maj||"")>(o.maj||""))L.set(l.id,l);}});
  JOURNAL.lists=Array.from(L.values());
}
DBREADY.push(async(db,uid)=>{
  try{
    const meta=db.doc("data/users/"+uid+"/journal-meta");
    const ms=await meta.get();
    const remote={entries:[],watch:[],lists:[],gone:[]};
    if(ms.exists){
      const m=ms.data();remote.watch=Array.isArray(m.watch)?m.watch:[];remote.lists=Array.isArray(m.lists)?m.lists:[];remote.gone=Array.isArray(m.gone)?m.gone:[];
      const n=+m.chunks||0;
      for(let i=0;i<n;i++){const cs=await db.doc("data/users/"+uid+"/journal-"+i).get();if(cs.exists&&Array.isArray(cs.data().entries))remote.entries=remote.entries.concat(cs.data().entries);}
    }
    const before=JSON.stringify(JOURNAL);
    mergeJournal(remote);
    journalRefs={db:db,uid:uid,last:{}};
    if(JSON.stringify(JOURNAL)!==before||!ms.exists)saveJournal(true);
    if(/^#(journal|moncine|filmdusoir|collection)/.test(location.hash)&&!quizRun)softRoute();
  }catch(e){console.warn("Journal",e);}
});
function saveJournal(now){
  if(typeof affSyncSoon==="function")affSyncSoon();
  try{localStorage.setItem(JKEY,JSON.stringify(JOURNAL));}catch(e){}
  if(!journalRefs)return;
  clearTimeout(journalTimer);
  journalTimer=setTimeout(writeJournal,now?0:800);
}
function writeJournal(){
  const r=journalRefs;if(!r)return;
  const chunks=[];
  for(let i=0;i<JOURNAL.entries.length;i+=CHUNK)chunks.push(JOURNAL.entries.slice(i,i+CHUNK));
  const jobs=[];
  chunks.forEach((c,i)=>{const body=JSON.stringify(c);if(r.last[i]!==body){r.last[i]=body;jobs.push(()=>r.db.doc("data/users/"+r.uid+"/journal-"+i).set({entries:JSON.parse(body)}));}});
  const meta={chunks:chunks.length,watch:JOURNAL.watch,lists:JOURNAL.lists||[],gone:JOURNAL.gone||[]};
  const mb=JSON.stringify(meta);
  if(r.last.meta!==mb){r.last.meta=mb;jobs.push(()=>r.db.doc("data/users/"+r.uid+"/journal-meta").set(JSON.parse(mb)));}
  jobs.forEach(j=>{journalWrite=journalWrite.then(j).catch(e=>{console.warn("Journal non enregistré",e);r.last={};});});
}

/* ---------- journal : helpers ---------- */
function stars(n){n=+n||0;if(!n)return '<span class="muted">sans note</span>';let s="";for(let i=1;i<=5;i++)s+=n>=i?"★":(n>=i-0.5?"½":"");return '<span class="stars" aria-label="'+n+' sur 5">'+s+'</span>';}
function addWatch(t,a){
  if(!t)return;
  const k=norm(t)+"|"+(a||"");
  if(JOURNAL.watch.some(x=>norm(x.t)+"|"+(x.a||"")===k)){toast("Déjà dans ta liste À voir");return;}
  JOURNAL.watch.unshift({t:t,a:a?+a:null,added:todayStr()});saveJournal();toast("Ajouté à ta liste À voir");
}
ACTS.watch=el=>addWatch(el.dataset.t,el.dataset.a);
function journalGain(){
  const t=todayStr();
  if(S.jx.date!==t)S.jx={date:t,xp:0};
  const g=Math.max(0,Math.min(3,JOURNAL_CAP-S.jx.xp));
  S.jx.xp+=g;return gain(g);
}

/* ---------- hub ---------- */
function viewMonCine(){
  setTab("moncine");
  const pk=packsAvailable(),owned=Object.keys(S.cards).length,total=FILMS.length+CINEASTES.length;
  app().innerHTML=pageHead("Mon ciné","Ton espace de cinéphile","Ton journal, tes envies, ta collection et un projectionniste pour toutes tes questions.")+
    '<div class="tiles3">'+
    tile("#journal","Journal","Tes films notés","Note, critique et coups de cœur, à la manière de Letterboxd, avec import et export.",JOURNAL.entries.length+" film"+(JOURNAL.entries.length>1?"s":"")+" · "+JOURNAL.watch.length+" à voir")+
    tile("#cinemas","Au cinéma","Séances et sorties","Les programmes de tes cinémas à Lille et Aix-en-Provence, et le calendrier des sorties.","Mise à jour chaque mercredi")+
    tile("#filmdusoir","Film du soir","Que regarder ce soir ?","Une suggestion selon ton humeur, ton temps et tes plateformes.","")+
    tile("#profil","Profil","Ta carte de cinéphile","Ton profil à partager, et le classement entre amis.",esc(level(S.xp).name))+
    tile("#journal-lb","Letterboxd",lbxNorm(S.prefs.lbx)?"Synchro active":"Relier ton compte","Ton journal Letterboxd ajouté ici tout seul avec ton pseudo, ou par import de fichier.",lbxNorm(S.prefs.lbx)?"@"+esc(lbxNorm(S.prefs.lbx)):"")+
    tile("#collection","Collection","Cartes à collectionner","Un booster tous les "+PACK_XP+" XP. Films, cinéastes, légendes et full art.",owned+" / "+total+" cartes"+(pk?" · "+pk+" booster"+(pk>1?"s":"")+" à ouvrir":""))+
    tile("#projectionniste","Projectionniste","Pose une question","Anecdotes, conseils, explications : réponses de Claude, avec les sources à vérifier.","")+
    tile("#carnet","Programme","Les 30 films des séances","La liste des films à voir du programme quotidien.",Object.keys(S.seen).length+" / 30 vus")+
    tile("#reglages","Règles","XP, grades et réglages","Le barème complet, les grades et la remise à zéro.",S.xp+" XP · "+esc(level(S.xp).name))+
    '</div>';
}

/* ---------- journal : vues ---------- */
function jTabs(cur){
  const t=(h,l,k,on)=>'<a href="#'+h+'" class="'+((on===undefined?cur===k:on)?"on":"")+'">'+l+'</a>';
  const grp=["l","cl"].includes(cur);
  let h='<nav class="subtabs jnav" aria-label="Ton espace">'+t("journal","Journal","j")+t("journal-avoir","À voir ("+JOURNAL.watch.length+")","w")+t("pour-toi","Pour toi","reco")+t("filmdusoir","Film du soir","fds")+t("listes","Listes","",grp)+
    t("journal-annee","Mon année","an")+t("collection","Collection","c")+t("journal-lb","Letterboxd","lb")+'</nav>';
  if(grp)h+='<nav class="subtabs jnav jsub" aria-label="Listes">'+t("listes","Mes listes","l")+t("mon-classement","Mon classement","cl")+'</nav>';
  return h;
}
function jForm(){
  const e=jEdit||jPrefill||{};
  const r=+e.r||0;
  return '<form class="card jform" id="jform" autocomplete="off"><p class="eyebrow">'+(jEdit?"Modifier":"Noter un film")+'</p>'+
    '<div class="formgrid"><div class="formrow wide"><label for="jf-t">Titre</label><input id="jf-t" list="films-dl" required value="'+esc(e.t||"")+'" placeholder="Ex. Le Voyage de Chihiro"></div>'+
    '<div class="formrow"><label for="jf-a">Année</label><input id="jf-a" type="number" min="1888" max="2100" value="'+(e.a||"")+'" placeholder="2001"></div>'+
    '<div class="formrow"><label for="jf-d">Vu le</label><input id="jf-d" type="date" value="'+(e.date||todayStr())+'"></div></div>'+
    '<div class="formrow"><label for="jf-r">Note : <span id="jf-rv">'+(r?r+" / 5":"sans note")+'</span></label><input id="jf-r" type="range" min="0" max="5" step="0.5" value="'+r+'"></div>'+
    '<div class="row"><label class="seen"><input type="checkbox" id="jf-l"'+(e.like?" checked":"")+'> Coup de cœur</label><label class="seen"><input type="checkbox" id="jf-w"'+(e.rw?" checked":"")+'> Revu</label><label class="seen"><input type="checkbox" id="jf-s"'+(e.salle?" checked":"")+'> Vu en salle</label></div>'+
    '<div class="formrow"><label for="jf-c">Ta critique (facultatif)</label><textarea id="jf-c" maxlength="1000" rows="3" placeholder="Ce que tu as aimé, ce qui t’a marqué…">'+esc(e.c||"")+'</textarea></div>'+
    '<div class="row"><button class="btn primary" type="submit">'+(jEdit?"Enregistrer":"Ajouter au journal")+'</button><button class="btn ghost" type="button" data-act="jf-cancel">Annuler</button>'+(jEdit?'':'<span class="note">+3 XP par film noté, 15 XP maximum par jour</span>')+'</div></form>';
}
/* v122 : comme avant, l'image est incrustée en bande sur toutes les lignes (ordinateur et téléphone).
   Sans fond large connu, on demande au relais les fonds TMDB du film (/tmdb/affiches/<tm>), une seule fois par film,
   et on garde le chemin dans ce navigateur (clé « bobine-jbd-v1 ») ; en attendant, l'affiche sert de bande. */
const JBD_LS="bobine-jbd-v1";
let JBD=null;const JBD_Q=[],JBD_ASK=new Set();let JBD_RUN=0,JBD_T=0;
function jbdMap(){if(JBD)return JBD;try{const o=JSON.parse(localStorage.getItem(JBD_LS)||"{}");JBD=o&&typeof o==="object"&&!Array.isArray(o)?o:{};}catch(e){JBD={};}return JBD;}
function jbdTm(e,f,slug){
  if(f){const t=TMDB[f.id];return t&&+t.id||0;}
  const A=typeof AFF!=="undefined"?AFF[slug]:null;if(A&&+A.tm)return +A.tm;
  const o=typeof catByTitle==="function"?catByTitle(e.t,e.a):null;return o&&+o.tm||0;
}
function jbdGet(tm){
  if(!tm||!(tm>0&&tm<1e9))return null;
  const v=jbdMap()[tm];
  if(typeof v==="string")return v&&typeof catImg==="function"?catImg(v,780):null;
  if(typeof RELAIS_URL!=="undefined"&&RELAIS_URL&&!JBD_ASK.has(tm)){JBD_ASK.add(tm);JBD_Q.push(tm);jbdPump();}
  return null;
}
function jbdPump(){
  while(JBD_RUN<3&&JBD_Q.length){
    const tm=JBD_Q.shift();JBD_RUN++;
    fetch(RELAIS_URL+"/tmdb/affiches/"+tm).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{
      JBD_RUN--;
      if(j&&j.ok){const b=(Array.isArray(j.b)?j.b:[]).find(p=>typeof catPhotoOk==="function"&&catPhotoOk(p));jbdMap()[tm]=b||"";
        try{localStorage.setItem(JBD_LS,JSON.stringify(JBD));}catch(e){}
        if(b){clearTimeout(JBD_T);JBD_T=setTimeout(()=>{if(/^#(journal|moncine)$/.test(location.hash)&&!document.querySelector(".jform")&&typeof softRoute==="function")softRoute();},700);}}
      jbdPump();
    });
  }
}
function jBack(e){
  const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a),slug=jslug(e.t,e.a);
  /* v123 : image large (fond) en bande ; si seule l'affiche existe, elle est montrée entière (pas étirée en bande, illisible) */
  let img=null,tall=false;
  if(f){const t=TMDB[f.id],u=userImg(f.id);img=(t&&t.b)||u||jbdGet(jbdTm(e,f,slug))||null;if(!img&&t&&t.p){img=t.p;tall=true;}}
  else{const u=userImg("j-"+slug),A=typeof AFF!=="undefined"?AFF[slug]:null,hasB=!!(A&&typeof affOk==="function"&&affOk(A.b));
    img=u||(hasB?affB(slug):null)||jbdGet(jbdTm(e,null,slug))||null;if(!img&&typeof affB==="function"){img=affB(slug);tall=!!img;}}
  return {img,tall,st:grad(f?f.p:hashKey(slug))};
}
/* v108 téléphone : état des <details> repliables (survit aux redessins) */
const JK={};
function jkPh(){return window.matchMedia&&matchMedia("(max-width:640px)").matches;}
function jkOpen(k,def){if(k in JK)return JK[k];try{const v=sessionStorage.getItem("jk-"+k);if(v!==null)return v==="1";}catch(_){}return !!def;}
function jkAttr(k,def){return jkOpen(k,def)?" open":"";}
document.addEventListener("toggle",ev=>{const d=ev.target;if(!d||!d.dataset||!d.dataset.jk)return;JK[d.dataset.jk]=d.open;try{sessionStorage.setItem("jk-"+d.dataset.jk,d.open?"1":"0");}catch(_){}},true);
function jRowPoster(e){
  const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a),slug=jslug(e.t,e.a);
  if(f){const t=TMDB[f.id];return (t&&t.p)||userImg(f.id)||null;}
  return userImg("j-"+slug)||(typeof affP==="function"?affP(slug):null);
}
function viewJournal(){
  setTab("journal");
  const byMonth={};
  JOURNAL.entries.forEach(e=>{const m=(e.date||"????-??").slice(0,7);(byMonth[m]=byMonth[m]||[]).push(e);});
  const months=Object.keys(byMonth).sort().reverse(),ph=false/* v115 : même présentation que le PC partout (mois non repliables, pas de carte à affiche, pas de menu ⋯) */;
  const list=months.map(m=>{
    const label=m.includes("?")?"Date inconnue":new Date(+m.slice(0,4),+m.slice(5,7)-1,1).toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
    return (ph?'<details class="jmonth" data-jk="jm-'+m+'"'+jkAttr("jm-"+m,m===months[0])+'><summary><h3>'+esc(label)+'</h3><span class="jcount">'+byMonth[m].length+'</span></summary>':'<section class="jmonth"><h3 class="jmsep"><span class="jml">'+esc(label)+'</span><span class="jcount">'+byMonth[m].length+'</span></h3>')/* v115 : séparateur de mois discret (nom + nombre) */+'<ul class="jlist">'+byMonth[m].map(e=>{const jb=jBack(e),jp=ph?jRowPoster(e):null;return '<li class="jbg'+(ph?' jph':'')+'" style="'+jb.st+'">'+(ph?(jp?'<img loading="lazy" decoding="async" class="jpost" src="'+jp+'" alt="" loading="lazy">':'<span class="jpost jnopost" aria-hidden="true">'+esc((e.t||"?").charAt(0))+'</span>'):'')+(jb.img?'<span class="jimg'+(jb.tall?' jimg-p':'')+'" style="background-image:url('+jb.img+')"></span>':'')+'<span class="jd">'+(e.date?+e.date.slice(8,10):"–")+'</span><div class="jm">'+(e.fid?'<a href="#film-'+e.fid+'"><b><em>'+esc(e.t)+'</em></b></a>':'<a href="#jfilm-'+jslug(e.t,e.a)+'"><b><em>'+esc(e.t)+'</em></b></a>')+(e.a?' <span class="muted">'+e.a+'</span>':'')+'<div class="jx">'+stars(e.r)+(e.like?' <span class="heart" aria-label="Coup de cœur">♥</span>':'')+(typeof jRwTag==="function"?jRwTag(e):(e.rw?' <span class="mono muted">revu</span>':''))+(e.salle?' <span class="tag">en salle</span>':'')+'</div>'+
      (e.c?'<details class="jc"><summary>Critique</summary><p>'+esc(e.c)+'</p></details>':'')+'</div>'+
      (ph?'<details class="jmore"'+(jConfirmDel===e.id?" open":"")+'><summary aria-label="Actions pour '+esc(e.t)+'">⋯</summary>':'')+'<div class="jb"><button class="mini" data-act="j-edit" data-id="'+e.id+'">Modifier</button><button class="mini'+(jConfirmDel===e.id?" danger":"")+'" data-act="j-del" data-id="'+e.id+'">'+(jConfirmDel===e.id?"Confirmer ?":"Supprimer")+'</button></div>'+(ph?'</details>':'')+'</li>';}).join("")+'</ul>'+(ph?'</details>':'</section>');
  }).join("");
  const formOpen=!!(jEdit||jPrefill||G.jOpen);
  const nudge=typeof jNudgeHTML==="function"?jNudgeHTML():"";
  app().innerHTML=jTabs("j")+(ph?pageHead("Journal","Tes films notés","Chaque film vu, avec ta note, ton coup de cœur et ta critique.").replace('class="section-h"','class="section-h jh"'):pageHead("Journal","Tes films notés","Chaque film vu, avec ta note, ton coup de cœur et ta critique."))+(ph?"":nudge)+
    (formOpen?jForm():'<div class="row" style="margin-bottom:16px"><button class="btn primary" data-act="jf-open">+ Noter un film</button>'+(typeof jViewToggle==="function"?jViewToggle():'')+'</div>')+(ph?nudge:"")+
    (G.jView==="cal"&&typeof jCalHTML==="function"?jCalHTML():list||emptyBlock("journal"));
  bindJForm();
}
function bindJForm(){
  const f=document.getElementById("jform");if(!f)return;
  const r=document.getElementById("jf-r"),rv=document.getElementById("jf-rv"),ti=document.getElementById("jf-t"),ai=document.getElementById("jf-a");
  r.addEventListener("input",()=>{rv.textContent=+r.value?r.value+" / 5":"sans note";});
  ti.addEventListener("change",()=>{const m=findFilmByTitle(ti.value);if(m&&!ai.value)ai.value=m.a;});
  f.addEventListener("submit",ev=>{
    ev.preventDefault();
    const t=ti.value.trim();if(!t)return;
    const a=+ai.value||null,m=findFilmByTitle(t,a);
    const data={t:t,a:a||(m?m.a:null),fid:m?m.id:null,date:document.getElementById("jf-d").value||todayStr(),r:+r.value||0,like:document.getElementById("jf-l").checked,rw:document.getElementById("jf-w").checked,salle:document.getElementById("jf-s").checked,c:document.getElementById("jf-c").value.trim().slice(0,1000)};
    if(jEdit){Object.assign(JOURNAL.entries.find(x=>x.id===jEdit.id)||{},data);toast("Entrée modifiée");}
    else{
      data.id=jid();
      const pv=typeof jPrev==="function"?jPrev(data):null;if(pv)data.rw=true;
      JOURNAL.entries.unshift(data);
      if(!data.c&&typeof jNudgeSet==="function")jNudgeSet(data.id);
      JOURNAL.watch=JOURNAL.watch.filter(x=>norm(x.t)!==norm(t));
      const g=journalGain();toast((pv?"Revu"+(pv.r&&data.r?" : ta note passe de "+String(pv.r).replace(".",",")+" à "+String(data.r).replace(".",",")+" ★":""):"Ajouté au journal")+(g?" · +"+g+" XP":""));
      if(typeof playFilmFx==="function")playFilmFx(data.fid,data.t,data.like);
      checkStamps();
    }
    JOURNAL.entries.sort((x,y)=>(y.date||"").localeCompare(x.date||""));
    jEdit=null;jPrefill=null;G.jOpen=false;saveJournal();save();viewJournal();
  });
  ti.focus({preventScroll:true});
}
ACTS["jf-open"]=()=>{G.jOpen=true;viewJournal();};
ACTS["jf-cancel"]=()=>{jEdit=null;jPrefill=null;G.jOpen=false;viewJournal();};
ACTS["j-edit"]=el=>{jEdit=JOURNAL.entries.find(x=>x.id===el.dataset.id)||null;viewJournal();window.scrollTo(0,0);};
ACTS["j-del"]=el=>{
  const id=el.dataset.id;
  if(jConfirmDel!==id){jConfirmDel=id;viewJournal();return;}
  JOURNAL.entries=JOURNAL.entries.filter(x=>x.id!==id);jConfirmDel=null;saveJournal();toast("Entrée supprimée");viewJournal();
};
function watchDispo(w){
  const o=dispoOf(w.t,w.a);if(!o)return "";
  const svc=S.prefs.services||[],l=dispoList(o),mine=l.filter(s=>svc.includes(s.k)),inc=l.filter(s=>o[s.k]!=="v");
  const show=(mine.length?mine:inc.length?inc:l).slice(0,4);
  return '<br><span class="w-dispo'+(mine.length?" on":"")+'">'+(!l.length?"Indisponible en France pour le moment":(mine.length?"Sur tes plateformes : ":inc.length?"":"Location : ")+show.map(s=>esc(s.l.replace(" (location)",""))+(mine.length||inc.length?" ("+DT[o[s.k]]+")":"")).join(", ")+(l.length>show.length&&!mine.length?(inc.length&&show.length===inc.length?" · aussi en location":"…"):""))+'</span>';
}
function viewWatch(){
  setTab("journal");
  const list=JOURNAL.watch.map((w,i)=>'<li><div><b><em>'+esc(w.t)+'</em></b>'+(w.a?' <span class="muted">'+w.a+'</span>':'')+'<br><span class="mono muted">ajouté le '+(w.added?frDate(w.added):"–")+'</span>'+watchDispo(w)+'</div><div class="jb"><a class="mini" href="https://www.justwatch.com/fr/recherche?q='+encodeURIComponent(w.t)+'" target="_blank" rel="noopener">Où le voir</a><button class="mini" data-act="w-seen" data-i="'+i+'">Vu</button><button class="mini" data-act="w-del" data-i="'+i+'">Retirer</button></div></li>').join("");
  app().innerHTML=jTabs("w")+pageHead("Journal","Ta liste À voir","Les films que tu as mis de côté depuis les fiches, les cycles, les jeux ou le film du soir.")+
    (list?'<ul class="jlist wl">'+list+'</ul>':emptyBlock("avoir"));
}
ACTS["w-seen"]=el=>{const w=JOURNAL.watch[+el.dataset.i];if(!w)return;jPrefill={t:w.t,a:w.a};location.hash="journal";};
ACTS["w-del"]=el=>{JOURNAL.watch.splice(+el.dataset.i,1);saveJournal();viewWatch();};
function bars(pairs,max){
  max=max||Math.max(1,...pairs.map(p=>p[1]));
  return '<ul class="bars">'+pairs.map(p=>'<li><span class="bl">'+esc(p[0])+'</span><span class="bt"><i style="width:'+Math.round(p[1]/max*100)+'%"></i></span><span class="bn mono">'+p[1]+'</span></li>').join("")+'</ul>';
}
/* ---------- v109 : statistiques enrichies (ST-BEGIN) ----------
   Durées de secours (films-plus-details.json, films-soir.json) et acteurs (casting.json) : chargés une seule fois, seulement ici, puis redessin par softRoute(). */
const ST={started:false,pend:0,plus:null,soir:null,cast:null,ix:null,ixSrc:null};
const ST_MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
const ST_JOURS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
function stN(n,d){n=+n;if(!isFinite(n))return "–";d=d||0;try{return n.toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d});}catch(_){return n.toFixed(d).replace(".",",");}}
function stPct(a,b){return b>0?Math.round(a/b*100):0;}
function stDay(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)return null;const t=Date.UTC(+m[1],+m[2]-1,+m[3]);return isFinite(t)?Math.round(t/864e5):null;}
function stDayStr(n){return new Date(n*864e5).toISOString().slice(0,10);}
function stFilm(e){try{return (e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a))||null;}catch(_){return null;}}
function stSoirIx(){
  const S=ST.soir||(typeof SOIR!=="undefined"?SOIR:null);
  if(!S||!Array.isArray(S.f))return null;
  if(ST.ix&&ST.ixSrc===S)return ST.ix;
  const ix={};S.f.forEach(f=>{if(f&&f.t){const k=norm(f.t)+"|"+(f.a||"");if(!ix[k])ix[k]=f;}});
  ST.ix=ix;ST.ixSrc=S;return ix;
}
function stDur(e,f){
  if(f&&+f.d>0)return +f.d;
  const P=ST.plus||(typeof PLUSD!=="undefined"?PLUSD:null),pd=(P&&P.d)||{};
  const dd=tm=>{const v=tm!=null&&pd[tm];return v&&+v[0]>0?+v[0]:0;};
  const tm=f&&typeof TMDB!=="undefined"&&TMDB[f.id]?TMDB[f.id].id:null,d1=dd(tm);if(d1)return d1;
  const ix=stSoirIx(),s=ix&&e.t&&ix[norm(e.t)+"|"+(e.a||"")];
  if(s){if(+s.d>0)return +s.d;const d2=dd(s.tm);if(d2)return d2;}
  return 0;
}
function stAgg(E){
  const A={n:0,min:0,known:0,salle:0,rated:0,sum:0,like:0,pays:{},real:{},genre:{},dec:{},cast:{},dow:[0,0,0,0,0,0,0],notes:{},days:[]};
  E.forEach(e=>{
    if(!e||typeof e!=="object")return;
    A.n++;const f=stFilm(e),d=stDur(e,f);
    if(d>0){A.known++;A.min+=d;}
    if(e.salle)A.salle++;
    if(e.like)A.like++;
    if(+e.r>0){A.rated++;A.sum+=+e.r;A.notes[+e.r]=(A.notes[+e.r]||0)+1;}
    if(+e.a>0){const k=Math.floor(e.a/10)*10;A.dec[k]=(A.dec[k]||0)+1;}
    if(f){
      if(f.p)A.pays[f.p]=(A.pays[f.p]||0)+1;
      if(f.r)A.real[f.r]=(A.real[f.r]||0)+1;
      if(f.g)A.genre[f.g]=(A.genre[f.g]||0)+1;
      const C=ST.cast&&ST.cast.f&&ST.cast.f[f.id];
      if(Array.isArray(C))C.slice(0,8).forEach(x=>{if(x&&x[1])A.cast[x[1]]=(A.cast[x[1]]||0)+1;});
    }
    const t=stDay(e.date);
    if(t!=null){A.days.push(t);A.dow[(new Date(t*864e5).getUTCDay()+6)%7]++;}
  });
  A.avg=A.rated?A.sum/A.rated:null;
  return A;
}
function stTop(o,n,lab){return Object.keys(o).sort((a,b)=>o[b]-o[a]||(a<b?-1:1)).slice(0,n).map(k=>[lab?lab(k):k,o[k]]);}
function stYears(E){const s={};E.forEach(e=>{if(e&&stDay(e.date)!=null)s[e.date.slice(0,4)]=1;});return Object.keys(s).sort().reverse();}
function stYear(E,y){
  const R={y:y,n:0,months:new Array(12).fill(0),best:-1,star:null,first:0,rw:0};
  E.forEach(e=>{
    if(!e||stDay(e.date)==null||e.date.slice(0,4)!==y)return;
    R.n++;R.months[+e.date.slice(5,7)-1]++;
    if(e.rw)R.rw++;else R.first++;
    if(+e.r>0&&(!R.star||+e.r>+R.star.r||(+e.r===+R.star.r&&((e.like&&!R.star.like)||(!!e.like===!!R.star.like&&e.date>R.star.date)))))R.star=e;
  });
  let mx=0;R.months.forEach((v,i)=>{if(v>mx){mx=v;R.best=i;}});
  return R;
}
function stStreak(E,today){
  const u=Array.from(new Set(E.filter(e=>e).map(e=>stDay(e.date)).filter(t=>t!=null))).sort((a,b)=>a-b);
  const R={best:0,bs:null,be:null,cur:0,last:u.length?u[u.length-1]:null};
  let s=0;
  for(let i=0;i<u.length;i++){
    if(i&&u[i]===u[i-1]+1){}else s=i;
    const len=i-s+1;if(len>R.best){R.best=len;R.bs=u[s];R.be=u[i];}
  }
  if(u.length&&today!=null&&(R.last===today||R.last===today-1)){let c=1;for(let i=u.length-1;i>0&&u[i-1]===u[i]-1;i--)c++;R.cur=c;}
  return R;
}
function stCmp(E,ref){
  const by={};
  E.slice().sort((a,b)=>String(a&&a.date||"").localeCompare(String(b&&b.date||""))).forEach(e=>{
    if(!e||!(+e.r>0))return;const f=stFilm(e);if(!f)return;
    let v=null;try{v=ref(f);}catch(_){}
    if(typeof v==="number"&&isFinite(v)&&v>0)by[f.id]={e:e,f:f,ref:v,diff:+e.r-v};
  });
  const L=Object.keys(by).map(k=>by[k]),R={n:L.length,mean:0,abs:0,gen:[],sev:[]};
  if(!L.length)return R;
  R.mean=L.reduce((s,x)=>s+x.diff,0)/L.length;R.abs=L.reduce((s,x)=>s+Math.abs(x.diff),0)/L.length;
  R.gen=L.filter(x=>x.diff>0.05).sort((a,b)=>b.diff-a.diff).slice(0,3);
  R.sev=L.filter(x=>x.diff<-0.05).sort((a,b)=>a.diff-b.diff).slice(0,3);
  return R;
}
function stPressRef(f){const c=typeof critOf==="function"&&typeof CRIT!=="undefined"&&CRIT.d?critOf(f):null;return c&&typeof c.m==="number"?c.m:null;}
/* spectateurs : branché seulement si le chargeur existe (specOf(fiche) -> note /5 ou {r}) ; sinon la carte n’en parle pas */
function stSpecRef(f){if(typeof specOf!=="function")return null;const v=specOf(f);return typeof v==="number"?v:(v&&typeof v.r==="number"?v.r:null);}
function stLoad(){
  if(ST.started)return;ST.started=true;
  const redraw=()=>{ST.pend--;if(location.hash==="#journal-stats")softRoute();};
  const get=(u,fn)=>{ST.pend++;fetch(u).then(r=>r.ok?r.json():null).then(j=>{if(j)fn(j);}).catch(()=>{}).then(redraw);};
  const E=JOURNAL.entries||[];
  const miss=E.some(e=>e&&!(()=>{const f=stFilm(e);return f&&+f.d>0;})());
  if(miss){
    if(typeof PLUSD!=="undefined"&&PLUSD)ST.plus=PLUSD;else get("films-plus-details.json",j=>{if(j.d)ST.plus=j;});
    if(!(typeof SOIR!=="undefined"&&SOIR))get("films-soir.json",j=>{if(Array.isArray(j.f))ST.soir={f:j.f.map(x=>x&&{t:x.t,a:x.a,d:x.d,tm:x.tm})};});
  }
  if(E.some(e=>e&&stFilm(e)))get("casting.json",j=>{if(j.f)ST.cast={f:j.f};});
  if(typeof critLoad==="function"&&typeof CRIT!=="undefined"&&!CRIT.d){
    critLoad();let n=0;const iv=setInterval(()=>{n++;if(CRIT.d||n>20){clearInterval(iv);if(CRIT.d&&location.hash==="#journal-stats")softRoute();}},700);
  }
  if(typeof specLoad==="function"){try{specLoad();}catch(_){}}
}
function stBars(pairs){
  const mx=Math.max(1,...pairs.map(p=>p[1]));
  return '<ul class="bars st-bars">'+pairs.map(p=>'<li><span class="bl" title="'+esc(p[0])+'">'+esc(p[0])+'</span><span class="bt"><i style="width:'+(p[1]>0?Math.max(2,Math.round(p[1]/mx*100)):0)+'%"></i></span><span class="bn mono">'+stN(p[1])+'</span></li>').join("")+'</ul>';
}
function stSum(pairs){return pairs.filter(p=>p[1]>0).map(p=>p[0]+" : "+p[1]).join(", ")||"aucune donnée";}
function stCard(k,title,body,label,ph,wide){
  const inner=label==null?body:'<div class="st-chart" role="img" aria-label="'+esc(title+". "+label)+'">'+body+'</div>';
  if(ph)return '<details class="card st-det" data-jk="st-'+k+'"'+(typeof jkAttr==="function"?jkAttr("st-"+k,false):"")+'><summary>'+esc(title)+'</summary>'+inner+'</details>';
  return '<section class="card st-card'+(wide?" st-wide":"")+'"><h3 class="eyebrow st-h">'+esc(title)+'</h3>'+inner+'</section>';
}
function stRank(k,title,pairs,empty,ph){
  const P=pairs.filter(p=>p[1]>0);
  return P.length?stCard(k,title,stBars(P),stSum(P),ph):stCard(k,title,'<p class="muted">'+empty+'</p>',null,ph);
}
function stMonthsSvg(c){
  const W=240,base=92,ph=74,bw=14,L=["J","F","M","A","M","J","J","A","S","O","N","D"],mx=Math.max(1,...c);
  let s='<svg class="st-svg" viewBox="0 0 '+W+' 118" aria-hidden="true" focusable="false"><line class="st-ax" x1="0" y1="'+base+'" x2="'+W+'" y2="'+base+'"/>';
  c.forEach((v,i)=>{
    const x=i*20+3;
    if(v>0){const h=Math.max(4,Math.round(v/mx*ph));s+='<path class="st-b" d="M'+x+' '+base+'v-'+(h-3)+'q0 -3 3 -3h8q3 0 3 3v'+(h-3)+'z"/><text class="st-v" x="'+(x+7)+'" y="'+(base-h-4)+'" text-anchor="middle">'+v+'</text>';}
    s+='<text class="st-m" x="'+(x+7)+'" y="108" text-anchor="middle">'+L[i]+'</text>';
  });
  return s+'</svg>';
}
function stYearCard(E,Y){
  const ys=stYears(E);if(!ys.length)return "";
  const cur=todayStr().slice(0,4);
  let y=G.stYear&&ys.indexOf(G.stYear)>=0?G.stYear:(ys.indexOf(cur)>=0?cur:ys[0]);
  const R=stYear(E,y),pills=ys.length>1?'<div class="st-years" role="group" aria-label="Choisir l’année">'+ys.map(v=>'<button class="mini st-y" data-act="st-y" data-y="'+v+'" aria-pressed="'+(v===y)+'">'+v+'</button>').join("")+'</div>':"";
  const facts=[];
  if(R.best>=0)facts.push('<li><span>Meilleur mois</span><b>'+ST_MOIS[R.best]+'</b> <span class="muted">· '+R.months[R.best]+' film'+(R.months[R.best]>1?"s":"")+'</span></li>');
  facts.push(R.star?'<li><span>Film le mieux noté</span><b><em>'+esc(R.star.t)+'</em></b> <span class="muted">· '+stN(R.star.r,1)+' ★</span></li>':'<li><span>Film le mieux noté</span><span class="muted">aucun film noté cette année</span></li>');
  facts.push('<li><span>Premières fois</span><b>'+R.first+'</b> <span class="muted">· revisionnages : '+R.rw+'</span></li>');
  const label=R.n+" film"+(R.n>1?"s":"")+" en "+y+". "+R.months.map((v,i)=>ST_MOIS[i]+" "+v).join(", ")+". "+(R.best>=0?"Meilleur mois : "+ST_MOIS[R.best]+".":"");
  return '<section class="card st-card st-year"><div class="st-yh"><h3 class="eyebrow st-h">Ton année en un coup d’œil · '+y+'</h3>'+pills+'</div>'+
    '<div class="st-yb"><div class="st-chart" role="img" aria-label="'+esc("Films par mois. "+label)+'">'+stMonthsSvg(R.months)+'</div><ul class="st-facts"><li><span>Films vus</span><b>'+R.n+'</b></li>'+facts.join("")+'</ul></div></section>';
}
function stStreakCard(E,ph){
  const S=stStreak(E,stDay(todayStr()));
  if(!S.best)return stCard("serie","Séries",'<p class="muted">Ajoute la date de tes films pour voir tes séries.</p>',null,ph);
  const d=n=>frDate(stDayStr(n)),range=S.bs===S.be?"le "+d(S.bs):"du "+d(S.bs)+" au "+d(S.be);
  const cur=S.cur?S.cur+" jour"+(S.cur>1?"s":"")+" d’affilée":"aucune pour le moment";
  const body='<div class="st-pair"><p><b>'+S.best+'</b> jour'+(S.best>1?"s":"")+' d’affilée<span class="muted">Plus longue série · '+range+'</span></p><p><b>'+S.cur+'</b> jour'+(S.cur>1?"s":"")+'<span class="muted">Série en cours'+(S.cur?'':' · dernier film le '+d(S.last))+'</span></p></div>';
  return stCard("serie","Séries",body,"Plus longue série : "+S.best+" jour"+(S.best>1?"s consécutifs":" consécutif")+", "+range+". Série en cours : "+cur+".",ph);
}
function stPressCard(E,ph){
  const title="Ta note vs la presse";
  if(typeof CRIT==="undefined"||!CRIT.d)return stCard("presse",title,'<p class="muted">Chargement des notes de la presse…</p>',null,ph,1);
  const P=stCmp(E,stPressRef),Sp=typeof specOf==="function"?stCmp(E,stSpecRef):{n:0};
  if(P.n<3)return stCard("presse",title,'<p class="muted">Il faut au moins 3 films notés et présents dans les critiques pour comparer (pour l’instant : '+P.n+').</p>',null,ph,1);
  const sg=v=>(v>0?"+":v<0?"−":"")+stN(Math.abs(v),1);
  const lead=Math.abs(P.mean)<0.05?"En moyenne, tu notes comme la presse":"En moyenne, tu notes <b>"+stN(Math.abs(P.mean),1)+" point"+(Math.abs(P.mean)>=2?"s":"")+" de "+(P.mean>0?"plus":"moins")+"</b> que la presse";
  const li=x=>'<li><em>'+esc(x.e.t)+'</em><span class="muted">toi '+stN(x.e.r,1)+' ★ · presse '+stN(x.ref,1)+'</span></li>';
  const col=(h,L)=>'<div><h4 class="st-h2">'+h+'</h4>'+(L.length?'<ul class="st-cmp">'+L.map(li).join("")+'</ul>':'<p class="muted">Aucun film.</p>')+'</div>';
  const spec=Sp.n>=3?'<p class="st-note">Spectateurs : écart moyen '+sg(Sp.mean)+' (écart absolu '+stN(Sp.abs,1)+'), sur '+Sp.n+' films.</p>':"";
  const body='<p class="st-lead">'+lead+'.</p><p class="st-note">Écart absolu moyen '+stN(P.abs,1)+' point, sur '+P.n+' films. Ta note moins la moyenne de la presse, sur 5.</p>'+spec+'<div class="st-two">'+col("Plus généreux que la presse",P.gen)+col("Plus sévère que la presse",P.sev)+'</div>';
  const lab=s=>s.map(x=>x.e.t+" toi "+stN(x.e.r,1)+" presse "+stN(x.ref,1)).join("; ")||"aucun";
  return stCard("presse",title+(Sp.n>=3?" et les spectateurs":""),body,"Écart moyen avec la presse : "+sg(P.mean)+" sur "+P.n+" films. Plus généreux : "+lab(P.gen)+". Plus sévère : "+lab(P.sev)+".",ph,1);
}
function viewStats(){
  setTab("journal");
  const E=(JOURNAL.entries||[]).filter(e=>e&&typeof e==="object"),ph=typeof jkPh==="function"&&jkPh();
  const head=jTabs("s")+pageHead("Journal","Tes statistiques","Ton profil de spectateur, à partir de ton journal.");
  if(!E.length){app().innerHTML=head+emptyBlock("stats");return;}
  if(E.length<3){app().innerHTML=head+'<section class="card st-invite"><p class="eyebrow">Tes statistiques arrivent</p><p>Tu as noté '+E.length+' film'+(E.length>1?"s":"")+'. Encore '+(3-E.length)+' et ton profil s’affichera : heures de cinéma, mois les plus actifs, genres, pays, cinéastes.</p><div class="row"><a class="btn" href="#journal">Noter un film</a></div></section>';return;}
  stLoad();
  const A=stAgg(E),hours=A.known?Math.round(A.min/60):null;
  const kpi=(n,l,sub)=>'<div class="kpi"><b>'+n+'</b><span>'+l+'</span>'+(sub?'<small class="st-sub">'+sub+'</small>':'')+'</div>';
  const hsub=!A.known?(ST.pend>0?"durées en cours de chargement":"durées inconnues"):(A.known<A.n?"sur "+A.known+" film"+(A.known>1?"s":"")+" dont la durée est connue":"");
  const kp='<div class="kpis st-kpis">'+kpi(stN(A.n),"films vus")+kpi(hours==null?"–":(hours===0?"&lt;1":stN(hours))+" h","heures de cinéma",hsub)+kpi(stN(A.salle),"vus en salle ("+stPct(A.salle,A.n)+" %)")+kpi(A.avg==null?"–":stN(A.avg,1),"note moyenne")+kpi(stN(A.like),"coups de cœur")+'</div>';
  const notes=[];for(let n=0.5;n<=5;n+=0.5)notes.push([String(n).replace(".",",")+" ★",A.notes[n]||0]);
  const unr=A.n-A.rated,nb=A.rated?stCard("notes","Répartition des notes",stBars(notes)+(unr?'<p class="st-note">'+unr+' film'+(unr>1?"s":"")+' sans note.</p>':""),stSum(notes),ph):stCard("notes","Répartition des notes",'<p class="muted">Aucun film noté pour l’instant.</p>',null,ph);
  const dec=Object.keys(A.dec).sort().map(k=>["Années "+k,A.dec[k]]);
  const noC=ST.cast?"Pas de distribution connue pour les films de ton journal.":"Chargement de la distribution…";
  const cells=[
    nb,
    stPressCard(E,ph),
    stRank("dec","Par décennie de sortie",dec,"Ajoute l’année des films pour voir cette répartition.",ph),
    stRank("pays","Pays les plus vus",stTop(A.pays,8,paysNom),"Calculé pour les films présents dans la base du site.",ph),
    stRank("genre","Genres les plus vus",stTop(A.genre,8),"Calculé pour les films présents dans la base du site.",ph),
    stRank("real","Cinéastes les plus vus",stTop(A.real,8),"Calculé pour les films présents dans la base du site.",ph),
    stRank("cast","Acteurs les plus vus",stTop(A.cast,8),noC,ph),
    stRank("dow","Jour de la semaine",ST_JOURS.map((j,i)=>[j,A.dow[i]]),"Ajoute la date de tes films pour voir cette répartition.",ph)
  ];
  let rw="";
  if(typeof jRwSection==="function")rw=ph?'<details class="card st-det" data-jk="st-rw"'+(typeof jkAttr==="function"?jkAttr("st-rw",false):"")+'><summary>Revisionnages</summary>'+jRwSection(true)+'</details>':jRwSection();
  app().innerHTML=head+kp+stYearCard(E)+stStreakCard(E,ph)+(typeof ptRecoRow==="function"?ptRecoRow():"")+(typeof ptYearCard==="function"?ptYearCard(E):"")+'<div class="st-grid">'+cells.join("")+rw+'</div>'+
    '<div class="row" style="margin-top:14px"><a class="btn" href="#journal-annee">Voir mon année</a><a class="btn ghost" href="#journal-defis">Mes défis</a></div>';
}
ACTS["st-y"]=el=>{G.stYear=el.dataset.y;viewStats();};
/* ST-END */

/* ---------- Letterboxd ---------- */
function parseCSV(text){
  const rows=[];let row=[],f="",q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
    else if(c==='"')q=true;
    else if(c===","){row.push(f);f="";}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f="";}
    else f+=c;
  }
  if(f||row.length){row.push(f);rows.push(row);}
  return rows.filter(r=>r.some(x=>x.trim()));
}
function csvCell(v){v=v==null?"":String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function viewLetterboxd(){
  setTab("journal");
  app().innerHTML=jTabs("lb")+pageHead("Journal","Relier Letterboxd","Deux façons : la synchronisation automatique avec ton pseudo (juste en dessous), ou l’import et l’export par fichier.")+lbxCard()+ /* v118 : synchro en tête de page */
    '<div class="grid2"><section class="card"><p class="eyebrow">Importer depuis Letterboxd</p>'+
    '<ol class="clean num"><li>Ouvre <b>letterboxd.com</b> dans ton <b>navigateur</b> (Chrome, Safari), pas dans l’appli Letterboxd.</li><li>Connecte-toi à ton compte.</li><li>Va dans <b>Settings</b>, puis l’onglet <b>Data</b>.</li><li>Touche <b>“Export your data”</b>.</li><li>Un fichier <span class="mono">letterboxd-pseudo-date.zip</span> se télécharge. Ne le décompresse pas.</li><li>Reviens ici et touche <b>Choisir le fichier</b>, puis <b>Parcourir</b> (ou <b>Fichiers</b>) et choisis ce <span class="mono">.zip</span>.</li></ol>'+
    '<details class="how"><summary style="min-height:44px;display:flex;align-items:center">Sur Android</summary><ol class="clean num"><li>Après l’export, le fichier est dans <b>Téléchargements</b>.</li><li>Tu le retrouves aussi dans l’appli <b>Fichiers</b> (Files).</li><li>Ici, touche <b>Choisir le fichier</b>, puis <b>Téléchargements</b>, puis le <span class="mono">.zip</span>.</li></ol></details>'+
    '<details class="how"><summary style="min-height:44px;display:flex;align-items:center">Sur iPhone</summary><ol class="clean num"><li>Safari range le fichier dans l’app <b>Fichiers</b>, dossier <b>Téléchargements</b> (dans <b>iCloud Drive</b> ou <b>Sur mon iPhone</b>).</li><li>Ici, touche <b>Choisir le fichier</b>, puis <b>Parcourir</b>, puis le <span class="mono">.zip</span>.</li><li>Si le zip a été décompressé en dossier, ouvre ce dossier et choisis <span class="mono">diary.csv</span> (ou <span class="mono">watched.csv</span>).</li></ol></details>'+
    '<p class="note">La Bobine ne te demande jamais ton mot de passe Letterboxd.</p>'+
    '<div class="drop" id="lb-drop"><p>Glisse ici ton fichier <span class="mono">.zip</span> Letterboxd (ou un <span class="mono">.csv</span>)</p><button class="btn primary" type="button" id="lb-pick" style="min-height:44px;min-width:44px">Choisir le fichier</button><input id="lb-file" type="file" accept=".zip,.csv,application/zip,application/x-zip-compressed,text/csv" class="sr" tabindex="-1"></div>'+
    '<p class="note" id="lb-msg">Sont importés : ton journal, tes notes, tes critiques, tes coups de cœur et ta liste À voir. Les films importés ne rapportent pas d’XP.</p>'+
    '<details class="how"><summary>Le bouton ne fait rien ? Colle le contenu à la place</summary><p class="note">Décompresse le fichier, ouvre <span class="mono">diary.csv</span> avec le Bloc-notes, sélectionne tout, copie et colle ici.</p><label for="lb-paste" class="sr">Contenu du fichier CSV</label><textarea id="lb-paste" rows="5" placeholder="Date,Name,Year,Letterboxd URI,Rating,Rewatch,Tags,Watched Date"></textarea><button class="btn" type="button" data-act="lb-paste">Importer le texte collé</button></details>'+
    '<a class="mini" href="https://letterboxd.com/settings/data/" target="_blank" rel="noopener">Ouvrir la page d’export de Letterboxd</a></section>'+
    '<section class="card"><p class="eyebrow">Exporter vers Letterboxd</p><p>Crée un fichier au format d’import de Letterboxd avec tous les films de ton journal ('+JOURNAL.entries.length+'), puis donne-le à leur page d’import.</p>'+
    '<div class="row"><button class="btn primary" data-act="lb-export"'+(JOURNAL.entries.length?"":" disabled")+'>Exporter mon journal</button><a class="mini" href="https://letterboxd.com/import/" target="_blank" rel="noopener">Page d’import de Letterboxd</a></div><div id="lb-out"></div></section></div>'+(typeof jDupCard==="function"?jDupCard():"");
  const inp=document.getElementById("lb-file"),drop=document.getElementById("lb-drop");
  document.getElementById("lb-pick").addEventListener("click",()=>{inp.value="";inp.click();});
  inp.addEventListener("change",()=>handleLbFile(inp.files[0]));
  ["dragenter","dragover"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add("over");}));
  ["dragleave","drop"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove("over");}));
  drop.addEventListener("drop",e=>{const f=e.dataTransfer&&e.dataTransfer.files[0];if(f)handleLbFile(f);});
}
function lbMsg(t){const m=document.getElementById("lb-msg");if(m)m.innerHTML=t;}
function handleLbFile(file){
  if(!file)return;
  lbMsg("Lecture de <b>"+esc(file.name)+"</b>…");
  if(/\.zip$/i.test(file.name)||/zip/.test(file.type||""))return importZip(file);
  if(!/\.csv$/i.test(file.name)&&!/csv|text\/plain/.test(file.type||"")){lbMsg("<b>"+esc(file.name)+"</b> n’est ni un <span class=\"mono\">.zip</span> ni un <span class=\"mono\">.csv</span>. Re-télécharge l’export depuis letterboxd.com dans ton navigateur (Settings, Data, “Export your data”), ou choisis directement <span class=\"mono\">diary.csv</span>.");return;}
  const rd=new FileReader();
  rd.onload=()=>importCSV(String(rd.result),file.name);
  rd.onerror=()=>lbMsg("Lecture du fichier impossible. Essaie le copier-coller ci-dessous.");
  rd.readAsText(file);
}
function loadJSZip(){
  if(window.JSZip)return Promise.resolve(window.JSZip);
  return new Promise((res,rej)=>{
    const s=document.createElement("script");
    s.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
    s.onload=()=>window.JSZip?res(window.JSZip):rej(new Error("JSZip absent"));
    s.onerror=()=>rej(new Error("JSZip non chargé"));
    document.head.appendChild(s);
  });
}
async function importZip(file){
  try{
    let JSZip;
    try{JSZip=await loadJSZip();}catch(e){console.warn(e);lbMsg("L’outil qui ouvre les fichiers .zip n’a pas pu se charger (connexion ?). Vérifie ta connexion et réessaie, ou décompresse le zip et choisis <span class=\"mono\">diary.csv</span>.");return;}
    if(!file.size){lbMsg("Ce fichier est vide. Re-télécharge l’export depuis letterboxd.com dans ton navigateur (pas dans l’appli), ou choisis <span class=\"mono\">diary.csv</span> directement.");return;}
    let zip;
    try{zip=await JSZip.loadAsync(file);}catch(e){console.warn(e);lbMsg("Ce fichier .zip est illisible ou incomplet. Re-télécharge l’export depuis letterboxd.com dans ton navigateur (Settings, Data, “Export your data”), ou choisis <span class=\"mono\">diary.csv</span> directement.");return;}
    if(!Object.keys(zip.files).length){lbMsg("Ce fichier .zip est vide. Re-télécharge l’export depuis letterboxd.com dans ton navigateur, ou choisis <span class=\"mono\">diary.csv</span> directement.");return;}
    const read=async re=>{const f=zip.file(re)[0];return f?parseCSV((await f.async("string")).replace(/^﻿/,"")):null;};
    const src={diary:await read(/(^|\/)diary\.csv$/i),watched:await read(/(^|\/)watched\.csv$/i),ratings:await read(/(^|\/)ratings\.csv$/i),
      reviews:await read(/(^|\/)reviews\.csv$/i),likes:await read(/(^|\/)likes\/films\.csv$/i),watch:await read(/(^|\/)watchlist\.csv$/i)};
    if(!src.diary&&!src.watched&&!src.ratings&&!src.watch){lbMsg("Ce fichier .zip ne ressemble pas à un export Letterboxd : il ne contient ni diary.csv ni watched.csv. Re-télécharge l’export depuis letterboxd.com dans ton navigateur, ou choisis <span class=\"mono\">diary.csv</span> directement.");return;}
    finishImport(mergeLetterboxd(src));
  }catch(e){
    console.warn(e);
    lbMsg("Le contenu de ce .zip n’a pas pu être lu. Re-télécharge l’export depuis letterboxd.com dans ton navigateur, ou décompresse-le et choisis <span class=\"mono\">diary.csv</span>, ou colle son contenu ci-dessous.");
  }
}
function rowsToObjs(rows){
  if(!rows||rows.length<2)return [];
  const h=rows[0].map(x=>x.trim().toLowerCase());
  return rows.slice(1).map(r=>{const o={};h.forEach((k,i)=>{o[k]=(r[i]||"").trim();});return o;}).filter(o=>o.name||o.title);
}
function mergeLetterboxd(src){
  const D=rowsToObjs(src.diary),W=rowsToObjs(src.watched),R=rowsToObjs(src.ratings),V=rowsToObjs(src.reviews),L=rowsToObjs(src.likes),WL=rowsToObjs(src.watch);
  const fk=o=>norm(o.name||o.title)+"|"+(o.year||"");
  const rating={},liked=new Set(L.map(fk)),revByDate={},revByFilm={};
  R.forEach(o=>{rating[fk(o)]=+o.rating||0;});
  V.forEach(o=>{const d=(o["watched date"]||o.date||"").slice(0,10);if(o.review){revByDate[fk(o)+"|"+d]=o.review;if(!revByFilm[fk(o)])revByFilm[fk(o)]=o.review;}});
  const incoming=[],films=new Set(),usedRev=new Set();
  const mk=(o,date,r,rw,c)=>({t:o.name||o.title,a:+o.year||null,date:date,r:r,rw:rw,like:liked.has(fk(o)),c:(c||"").slice(0,1000),salle:false});
  D.forEach(o=>{
    const k=fk(o),date=(o["watched date"]||o.watcheddate||o.date||"").slice(0,10);
    let c=o.review||revByDate[k+"|"+date]||"";
    if(!c&&revByFilm[k]&&!usedRev.has(k)){c=revByFilm[k];}
    if(c)usedRev.add(k);
    films.add(k);incoming.push(mk(o,date,+o.rating||rating[k]||0,/yes|true|1/i.test(o.rewatch||""),c));
  });
  W.forEach(o=>{const k=fk(o);if(films.has(k))return;films.add(k);incoming.push(mk(o,(o.date||"").slice(0,10),rating[k]||0,false,usedRev.has(k)?"":revByFilm[k]));});
  R.forEach(o=>{const k=fk(o);if(films.has(k))return;films.add(k);incoming.push(mk(o,(o.date||"").slice(0,10),+o.rating||0,false,""));});
  const keys=new Set(JOURNAL.entries.map(jKey));
  let added=0,watch=0;
  incoming.forEach(e=>{const m=findFilmByTitle(e.t,e.a);e.fid=m?m.id:null;const k=jKey(e);if(keys.has(k))return;keys.add(k);e.id=jid();JOURNAL.entries.push(e);added++;});
  const wk=new Set(JOURNAL.watch.map(x=>norm(x.t)+"|"+(x.a||"")));
  WL.forEach(o=>{const k=norm(o.name||o.title)+"|"+(+o.year||"");if(wk.has(k))return;wk.add(k);JOURNAL.watch.push({t:o.name||o.title,a:+o.year||null,added:todayStr()});watch++;});
  return {added:added,watch:watch,total:incoming.length};
}
function finishImport(r){
  JOURNAL.entries.sort((x,y)=>(y.date||"").localeCompare(x.date||""));
  saveJournal(true);
  if(r.added){checkStamps();save();}
  const parts=[];
  if(r.added)parts.push(r.added+" film"+(r.added>1?"s":"")+" ajouté"+(r.added>1?"s":"")+" à ton journal");
  if(r.watch)parts.push(r.watch+" film"+(r.watch>1?"s":"")+" ajouté"+(r.watch>1?"s":"")+" à ta liste À voir");
  lbMsg(parts.length?"✓ "+parts.join(" et ")+". <a href=\"#journal\">Voir mon journal</a>":"Aucun nouveau film : tout était déjà dans ton journal.");
}
function importCSV(text,name){
  const rows=parseCSV(String(text).replace(/^﻿/,""));
  if(rows.length<2||!rows[0].some(h=>/^(name|title)$/i.test(h.trim()))){lbMsg("Ce texte ne ressemble pas à un fichier Letterboxd : la première ligne doit contenir la colonne « Name ».");return;}
  finishImport(/watchlist/i.test(name||"")?mergeLetterboxd({watch:rows}):mergeLetterboxd({diary:rows}));
}
ACTS["lb-paste"]=()=>{const t=document.getElementById("lb-paste").value.trim();if(!t){lbMsg("Colle d’abord le contenu du fichier.");return;}importCSV(t,"diary");};

ACTS["lb-export"]=async()=>{
  const head="Title,Year,Rating,WatchedDate,Rewatch,Review\n";
  const csv=head+JOURNAL.entries.map(e=>[e.t,e.a||"",e.r||"",e.date||"",e.rw?"true":"false",e.c||""].map(csvCell).join(",")).join("\n");
  const out=document.getElementById("lb-out");
  let dl=null;
  try{dl=await BACKEND.cap("downloads");}catch(e){dl=null;}
  if(dl){
    try{await dl.save({filename:"journal-bobine-letterboxd.csv",data:csv});out.innerHTML='<p class="fb ok">Fichier enregistré. Importe-le sur la page d’import de Letterboxd.</p>';return;}
    catch(e){if(e&&e.code==="declined"){out.innerHTML='<p class="note">Téléchargement annulé.</p>';return;}}
  }
  out.innerHTML='<p class="note">Le téléchargement n’est pas disponible ici. Copie ce texte dans un fichier nommé journal.csv :</p><textarea class="csvbox" rows="6" readonly>'+esc(csv)+'</textarea><button class="mini" data-act="lb-copy">Copier</button>';
};
ACTS["lb-copy"]=el=>{const ta=document.querySelector(".csvbox");if(!ta)return;navigator.clipboard.writeText(ta.value).then(()=>toast("Copié"),()=>{ta.select();toast("Texte sélectionné : copie-le avec Ctrl+C");});};

/* ---------- film du soir ---------- */
const FDS_KEYS=["mood","genre","dur","era","region","seen","classic","fbase","fdsunk"];
/* v67 : le grand catalogue de Mon classement (films-plus.json, PLUS dans classement.js) rejoint le Film du soir.
   Humeur déduite du genre. v69 : films-plus-details.json (outils-plus-details.js) donne durée, résumé et plateformes FR
   (PLUSD.d[tm] = [durée, "service:type,…", résumé]) : un film qui a ses détails (ck:1) passe les filtres Durée et plateformes
   comme les autres ; sans détails, il reste « disponibilité non vérifiée » (jamais présenté comme disponible). */
let PLUSD=null,plusDLoading=false;
function fdsLoadD(){
  if(PLUSD||plusDLoading)return;plusDLoading=true;
  fetch("films-plus-details.json").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.d){PLUSD=j;FDSPLUS=null;if(location.hash==="#filmdusoir")fdsRefresh();}}).catch(()=>{}).finally(()=>{plusDLoading=false;});
}
const FDS_GM={"Action":"action","Aventure":"evasion","Animation":"evasion","Comédie":"rire","Policier":"frisson","Documentaire":"reflexion","Drame":"emotion","Familial":"evasion","Fantastique":"evasion","Historique":"reflexion","Horreur":"frisson","Musical":"emotion","Mystère":"frisson","Romance":"romance","Science-fiction":"evasion","Thriller":"frisson","Guerre":"action","Western":"action"};
let FDSPLUS=null;
function fdsPlus(){
  if(typeof PLUS==="undefined"||!PLUS||!Array.isArray(PLUS.f))return [];
  if(FDSPLUS&&FDSPLUS.src===PLUS&&FDSPLUS.ds===PLUSD)return FDSPLUS.l;
  const seen=new Set(FILMS.map(f=>norm(f.t)+"|"+f.a).concat(SOIR?SOIR.f.map(f=>norm(f.t)+"|"+f.a):[])),seenTm=new Set();
  FILMS.forEach(f=>{const t=TMDB&&TMDB[f.id];if(t&&+t.id>0)seenTm.add(+t.id);});if(SOIR)SOIR.f.forEach(f=>{const tm=+(f.tm||f.tmdb)||0;if(tm)seenTm.add(tm);});
  const l=PLUS.f.filter(x=>x&&x[0]&&x[1]&&x[4]&&!seen.has(norm(x[1])+"|"+x[4])&&!seenTm.has(+x[0])&&(seenTm.add(+x[0]),true)).map(x=>({id:"p"+x[0],tm:x[0],t:x[1],vo:x[2]||"",en:x[3]||"",a:+x[4],r:x[5]||"",p:x[6]||"",g:x[7]||"",nv:x[8]||0,m:FDS_GM[x[7]]?[FDS_GM[x[7]]]:[],x:1,pl:1}));
  if(PLUSD)l.forEach(f=>{const D=PLUSD.d[f.tm];if(!D)return;f.ck=1;f.d=D[0]||0;f.s=D[1]||"";f.ov=D[2]||"";});
  if(SOIR)FDSPLUS={src:PLUS,ds:PLUSD,l:l};
  return l;
}
function fdsPlusS(){return fdsPlus().filter(f=>f.s);}
function fdsBase(){const b=S.prefs.fbase;return b==="site"?FILMS:!SOIR?FILMS:b==="soir"?FILMS.concat(SOIR.f,fdsPlusS()):FILMS.concat(SOIR.f,fdsPlus());}
function fdsPool(){
  const pr=S.prefs,svc=(pr.services||[]).filter(k=>SERVICES.some(s=>s.k===k)),noted=new Set(JOURNAL.entries.map(e=>norm(e.t))),wl=new Set(JOURNAL.watch.map(w=>norm(w.t))),gen=GENRES.find(x=>x[0]===pr.genre),ds=!!dispoSrc();
  return fdsBase().filter(f=>(!pr.mood||f.m.includes(pr.mood))&&(!pr.dur||(f.d&&f.d<=+pr.dur))&&
    (!pr.era||(pr.era==="old"?f.a<1960:pr.era==="mid"?f.a>=1960&&f.a<2000:f.a>=2000))&&
    (!pr.region||(f.p&&regionOf(f.p)===pr.region))&&(!gen||gen[2](f.g))&&(!pr.classic||f.leg)&&
    (pr.seen==="tous"?true:pr.seen==="avoir"?wl.has(norm(f.t)):!noted.has(norm(f.t)))&&
    (!svc.length||!ds||(f.pl&&!f.ck?pr.fdsunk!=="non":Object.keys(dispoFilm(f)).some(k=>svc.includes(k)))));
}
function fdsCard(f,my){
  const T=TMDB[f.id],bg=T&&T.b?";background-image:linear-gradient(180deg,rgba(8,9,14,.5),rgba(8,9,14,.9)),url("+T.b+");background-size:cover;background-position:center":"";
  const chip=[f.p?paysNom(f.p):"",f.a,f.d?Math.floor(f.d/60)+" h "+pad(f.d%60):""].filter(Boolean).join(" · ");
  const sub=f.pl&&f.vo&&norm(f.vo)!==norm(f.t)?'<p class="mono">'+esc(f.vo)+'</p>':'';
  /* v115 : carte contenue dans sa colonne, textes longs coupés, fond (affiche) bien cadré */
  return '<article class="fds-card mini" style="'+grad(f.p)+bg+';min-width:0;max-width:100%;overflow-wrap:anywhere"><span class="chip">'+esc(chip)+'</span>'+
    (f.x?'<h3><a href="https://www.themoviedb.org/movie/'+(+f.tm)+'" target="_blank" rel="noopener">'+esc(f.t)+'</a></h3>':'<h3><a href="#film-'+f.id+'">'+esc(f.t)+'</a></h3>')+sub+'<p class="mono">'+esc([f.r,f.g].filter(Boolean).join(" · "))+'</p>'+
    (f.pl?'<p>'+(f.ov?esc(f.ov)+' ':'')+'<span class="mono fds-src">Grand catalogue'+(f.nv?' · '+(+f.nv).toLocaleString("fr-FR")+' votes TMDB':'')+(f.ck?(f.ov?' · résumé TMDB':''):' · disponibilité non vérifiée')+'</span></p>':f.x?(f.ov?'<p>'+esc(f.ov)+' <span class="mono fds-src">Résumé TMDB</span></p>':''):'<p>'+fmt(f.i[0])+'</p>')+
    '<div class="row"><a class="s-btn main" href="https://www.justwatch.com/fr/recherche?q='+encodeURIComponent(f.t)+'" target="_blank" rel="noopener">Où le voir</a>'+
    dispoBtns(dispoFilm(f),f.t,my.length?my.map(s=>s.k):null,my.length?99:3)+
    '<button class="s-btn" data-act="watch" data-t="'+esc(f.t)+'" data-a="'+f.a+'">+ À voir</button></div></article>';
}
function fdsList(){
  const pool=fdsPool(),svc=S.prefs.services||[];
  if(!G.fdsRank)G.fdsRank={};
  const wl=new Set(JOURNAL.watch.map(w=>norm(w.t))),ok=svc.length&&dispoSrc();
  return pool.map(f=>{if(G.fdsRank[f.id]==null)G.fdsRank[f.id]=Math.random();return {f:f,w:wl.has(norm(f.t))?0:1,u:ok&&f.pl&&!f.ck?1:0,r:G.fdsRank[f.id]};})
    .sort((a,b)=>a.w-b.w||a.u-b.u||a.r-b.r).map(o=>o.f);
}
function fdsTotal(){return FILMS.length+(SOIR?SOIR.f.length+fdsPlus().length:0);}
function fdsBoxHTML(list){
  const pr=S.prefs,svc=pr.services||[],active=FDS_KEYS.some(k=>pr[k]);
  const ch=(name,v,l,on)=>'<button type="button" data-act="fds-set" data-k="'+name+'" data-v="'+v+'" aria-pressed="'+(on?"true":"false")+'">'+l+'</button>';
  const grp=(l,html)=>'<div class="cgroup"><span class="note">'+l+'</span><div class="filters">'+html+'</div></div>';
  const nf=n=>n.toLocaleString("fr-FR"),pl=SOIR?fdsPlus():[],np=pl.filter(f=>!f.ck).length,nd=pl.filter(f=>!f.d).length;
  return grp("Humeur",ch("mood","","Peu importe",!pr.mood)+HUMEURS.map(h=>ch("mood",h[0],h[1],pr.mood===h[0])).join(""))+
    grp("Genre",ch("genre","","Peu importe",!pr.genre)+GENRES.map(g=>ch("genre",g[0],g[1],pr.genre===g[0])).join(""))+
    grp("Durée",ch("dur","","Peu importe",!pr.dur)+ch("dur","95","Moins d’1 h 35",pr.dur==="95")+ch("dur","115","Moins de 2 h",pr.dur==="115")+ch("dur","140","Moins de 2 h 20",pr.dur==="140"))+
    grp("Époque",ch("era","","Peu importe",!pr.era)+ch("era","old","Avant 1960",pr.era==="old")+ch("era","mid","1960 – 1999",pr.era==="mid")+ch("era","new","Depuis 2000",pr.era==="new"))+
    grp("Origine",ch("region","","Peu importe",!pr.region)+REGIONS.map(r=>ch("region",r[0],r[1],pr.region===r[0])).join(""))+
    grp("Déjà vus",ch("seen","","Pas encore vus",!pr.seen)+ch("seen","avoir","Dans ma liste À voir",pr.seen==="avoir")+ch("seen","tous","Tous, même déjà vus",pr.seen==="tous"))+
    grp("Classiques",ch("classic","","Peu importe",!pr.classic)+ch("classic","1","Grands classiques seulement",pr.classic==="1"))+
    grp("Films",ch("fbase","","Tous"+(SOIR?" ("+nf(fdsTotal())+")":""),!pr.fbase)+(SOIR?ch("fbase","soir","En streaming en France ("+nf(FILMS.length+SOIR.f.length+fdsPlusS().length)+")",pr.fbase==="soir"):"")+ch("fbase","site","Fiches complètes du site ("+FILMS.length+")",pr.fbase==="site"))+
    '<div class="cgroup"><span class="note">Mes plateformes</span><div class="svc-groups">'+Object.keys(SVC_T).map(t=>'<div><p class="svc-t">'+SVC_T[t]+'</p><div class="filters">'+
      SERVICES.filter(s=>s.t===t).map(s=>'<button type="button" data-act="fds-svc" data-v="'+s.k+'" aria-pressed="'+(svc.includes(s.k)?"true":"false")+'">'+s.l+'</button>').join("")+'</div></div>').join("")+'</div></div>'+
    (svc.length&&np&&!pr.fbase?grp("Grand catalogue (disponibilité inconnue)",ch("fdsunk","","Les montrer après les films disponibles",pr.fdsunk!=="non")+ch("fdsunk","non","Les masquer",pr.fdsunk==="non")):"")+
    '<p class="note">'+(dispoSrc()?(svc.length?'Les films disponibles en ce moment sur tes plateformes passent en premier'+(np&&!pr.fbase&&pr.fdsunk!=="non"?', puis ceux du grand catalogue, dont la disponibilité n’est pas connue':'')+'.':'Choisis tes plateformes pour ne voir que les films disponibles dessus.')+' Disponibilités en France '+dispoMaj()+', données JustWatch via TMDB, mises à jour chaque jour. Les catalogues peuvent changer dans la journée : « Où le voir » ouvre JustWatch pour confirmer.':'Disponibilités en cours de chargement…')+
      (nd&&!pr.fbase?' '+nf(nd)+' films du grand catalogue (celui de Mon classement) n’ont pas de durée connue : ils sont écartés par le filtre Durée.':'')+(SOIR&&!pl.length&&!pr.fbase&&typeof PLUS!=="undefined"&&!PLUS?' Grand catalogue en cours de chargement…':'')+'</p>'+
    '<div class="fds-live" role="status"><span><b>'+nf(list.length)+'</b> film'+(list.length>1?"s correspondent":" correspond")+'</span>'+(list.length?'<button class="mini" data-act="fds-see">Voir la sélection ↓</button>':'')+(active?'<button class="mini" data-act="fds-reset">Effacer les filtres</button>':'')+'</div>';
}
function fdsResHTML(list){
  const svc=S.prefs.services||[],n=G.fdsN||6,my=SERVICES.filter(s=>svc.includes(s.k));
  return list.length?'<div class="row fl-res"><p class="eyebrow" style="margin:0">'+list.length.toLocaleString("fr-FR")+' film'+(list.length>1?"s correspondent":" correspond")+'</p><button class="mini" data-act="fds-shuffle">Mélanger</button></div>'+
      '<div class="fds-list">'+list.slice(0,n).map(f=>fdsCard(f,my)).join("")+'</div>'+(list.length>n?'<div class="row" style="margin-top:14px"><button class="btn" data-act="fds-more">Voir plus de films</button></div>':'')
    :'<div class="card"><p>Aucun film de la base ne correspond à tous ces critères'+(svc.length?' sur tes plateformes en ce moment':'')+'. Élargis un peu la recherche'+(svc.length?' ou ajoute une plateforme':'')+'.</p><button class="mini" data-act="fds-reset">Effacer les filtres</button></div>';
}
function viewFilmDuSoir(){
  setTab("moncine");loadSoir();if(typeof rkLoadPlus==="function")rkLoadPlus();fdsLoadD();
  const list=fdsList();
  app().innerHTML=jTabs("fds")+pageHead("Film du soir","Que regarder ce soir ?","Affine selon ton envie : parmi "+(SOIR?fdsTotal().toLocaleString("fr-FR"):FILMS.length)+" films, la sélection se met à jour à chaque choix.")+(typeof ptRecoRow==="function"?'<div class="fds-reco" style="min-width:0;max-width:100%;overflow:hidden">'+ptRecoRow()+'</div>'/* v115 : la rangée d'affiches défile dans son cadre */:"")+
    '<section class="card fds" id="fds-box">'+fdsBoxHTML(list)+'</section><div id="fds-res" style="min-width:0;max-width:100%">'+fdsResHTML(list)+'</div>';
}
/* mise à jour sur place : filtres et résultats redessinés sans reconstruire la page (la position de lecture reste la même) */
function fdsRefresh(){
  const b=document.getElementById("fds-box"),r=document.getElementById("fds-res");
  if(!b||!r){viewFilmDuSoir();return;}
  const list=fdsList();b.innerHTML=fdsBoxHTML(list);r.innerHTML=fdsResHTML(list);
  r.classList.remove("fds-flash");void r.offsetWidth;r.classList.add("fds-flash");
}
ACTS["fds-set"]=el=>{S.prefs[el.dataset.k]=el.dataset.v||null;G.fdsN=6;save();fdsRefresh();};
ACTS["fds-svc"]=el=>{const s=S.prefs.services||[],v=el.dataset.v;S.prefs.services=s.includes(v)?s.filter(x=>x!==v):s.concat(v);G.fdsN=6;save();fdsRefresh();};
ACTS["fds-reset"]=()=>{FDS_KEYS.forEach(k=>{S.prefs[k]=null;});G.fdsN=6;save();fdsRefresh();};
ACTS["fds-shuffle"]=()=>{G.fdsRank=null;G.fdsN=6;fdsRefresh();};
ACTS["fds-more"]=()=>{G.fdsN=(G.fdsN||6)+6;fdsRefresh();};
ACTS["fds-see"]=()=>{const r=document.getElementById("fds-res");if(r)r.scrollIntoView({behavior:"smooth",block:"start"});};
ACTS["fds-go"]=ACTS["fds-shuffle"];

/* ---------- collection ---------- */
function cHash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
function cImg(c){const f=FILMS.find(f=>f.r===c.nom&&posterImg(f.id));return f?posterImg(f.id):null;}
/* Collections : chaque carte porte col:n. Ajouter de nouvelles cartes avec col:2 (puis une entrée ici) crée la collection suivante. */
const COLLECTIONS=[{n:1,nom:"Collection I",sig:"I",th:"or",rew:"Pseudo argenté",art:"metropolis",artT:"Metropolis (1927)"}]; // Collection II prévue : {n:2,nom:"Collection II",sig:"II",th:"argent",rew:…} (bord argenté déjà stylé : .tcol2)
function colStat(n){const p=cardPool().filter(c=>c.col===n);return {tot:p.length,own:p.filter(c=>S.cards[c.id]).length};}
function colsDone(){return COLLECTIONS.filter(k=>{const s=colStat(k.n);return s.tot>0&&s.own===s.tot;}).map(k=>k.n);}
function nameHTML(name,cols){return (cols||[]).includes(1)?'<span class="ag" title="Collection I complète">'+esc(name)+'</span>':esc(name);}
const RAR=["","Commune","Rare","Épique","Légendaire"];
/* films 5 étoiles : en plus de leur carte classique, un exemplaire légendaire (collection 1) */
const LEG5=["in-the-mood","chihiro","aftersun","old-boy","chantons","mademoiselle"];
/* légendaires dont l’affiche est trop claire pour la carte : on prend une image de scène, cadrée (position horizontale) */
const LEG_SCENE={"sept-samourais":"36%","eyes-wide-shut":"50%"};
/* ---------- collection : cartes façon jeu de cartes (v58) ----------
   Chaque carte : en-tête (catégorie, nom, année), grand cadre d’image, bandeau d’identité, « talent » (synopsis ou idée du cinéaste),
   deux « attaques » (anecdotes ou films à voir), pied (genre, pays, durée), texte d’ambiance, numéro et symbole de rareté.
   Couleur du corps = famille de genre (comme les types d’énergie) ; bord = collection (COLLECTIONS[].th) ; rareté = brillance. */
const TC_TYPES={
  drame:{n:"Drame",c1:"#BFE0FA",c2:"#5B9BD8",ic:"◆"},romance:{n:"Romance",c1:"#FAD0E2",c2:"#D9688F",ic:"♥"},comedie:{n:"Comédie",c1:"#FFF0A8",c2:"#E5B91C",ic:"☀"},
  noir:{n:"Polar",c1:"#D6CDE6",c2:"#6D5A96",ic:"◐"},horreur:{n:"Épouvante",c1:"#C9B6E4",c2:"#4F2F86",ic:"☾"},sf:{n:"Science-fiction",c1:"#BDEFF2",c2:"#2B97AE",ic:"✺"},
  action:{n:"Aventure",c1:"#FFD0A6",c2:"#D8642A",ic:"▲"},anim:{n:"Animation",c1:"#D2F0B4",c2:"#5AA83A",ic:"✿"},doc:{n:"Documentaire",c1:"#ECEBE2",c2:"#97968A",ic:"■"},
  cine:{n:"Cinéaste",c1:"#F4F1E8",c2:"#A99F88",ic:"✦"}
};
function tcType(c){
  if(c.kind==="Cinéaste")return "cine";const g=String(c.g||"");
  if(/animation/i.test(g))return "anim";if(/documentaire/i.test(g))return "doc";if(/horreur|monstre|épouvante/i.test(g))return "horreur";
  if(/science|fantas|fantasy/i.test(g))return "sf";if(/romantique/i.test(g))return "romance";if(/thriller|policier|criminel|noire/i.test(g))return "noir";
  if(/comédie|satire/i.test(g))return "comedie";if(/action|aventure|arts martiaux|western|guerre|épopée/i.test(g))return "action";return "drame";
}
const RAR_SYM=["","●","◆","★","★★"];
function cardPool(){
  const L=FILMS.map(f=>({id:"f-"+f.id,kind:"Film",col:1,rar:f.leg?4:(cHash(f.id)%100<35?2:1),title:f.t,vo:f.vo&&f.vo!==f.t?f.vo:"",sub:f.a+" · "+f.r,a:f.a,r:f.r,g:f.g,d:f.d,p:f.p,f:f,fact:f.i[1],href:"#film-"+f.id,img:LEG_SCENE[f.id]&&TMDB[f.id]&&TMDB[f.id].b?TMDB[f.id].b:f.leg?posterImg(f.id):((TMDB[f.id]&&TMDB[f.id].b)||posterImg(f.id)),pos:LEG_SCENE[f.id]&&TMDB[f.id]&&TMDB[f.id].b?LEG_SCENE[f.id]:"",wide:!f.leg&&!LEG_SCENE[f.id]&&!!(TMDB[f.id]&&TMDB[f.id].b)}))
    .concat(LEG5.map(id=>FILMS.find(f=>f.id===id)).filter(f=>f&&!f.leg).map(f=>({id:"l-"+f.id,kind:"Film",col:1,rar:4,title:f.t,vo:f.vo&&f.vo!==f.t?f.vo:"",sub:f.a+" · "+f.r,a:f.a,r:f.r,g:f.g,d:f.d,p:f.p,f:f,fact:f.i[1],href:"#film-"+f.id,img:posterImg(f.id),pos:"",wide:false})))
    .concat(CINEASTES.map(c=>({id:"c-"+c.id,kind:"Cinéaste",col:1,rar:3,title:c.nom,sub:c.vie,p:c.p,cn:c,fact:c.accroche,href:"#cineaste-"+c.id,img:c.ph||cImg(c)})));
  L.forEach((c,i)=>{c.no=i+1;});return L;
}
function tcDur(d){return d?Math.floor(d/60)+" h "+pad(d%60):"";}
function tcNote(f){return f&&f.n?String(Math.round(f.n*10)/10).replace(".",","):"";}
function cardHTML(c,owned,n,big){
  const tot=cardPool().length,num=String(c.no||0).padStart(3,"0")+"/"+tot,col=COLLECTIONS.find(k=>k.n===c.col)||COLLECTIONS[0];
  if(!owned)return '<div class="bcard back tcol'+c.col+'"><div class="tc-back"><span class="tc-bl">La Bobine</span><span class="tc-bq">?</span><span class="tc-bs">'+RAR[c.rar]+' · '+esc(c.kind)+'</span><span class="tc-bn mono">N° '+num+'</span></div></div>';
  const ty=tcType(c),T=TC_TYPES[ty],f=c.f,cn=c.cn;
  const top=c.kind==="Film"?'<span class="tc-hp"><small>'+(tcNote(f)?"NOTE":"ANNÉE")+'</small>'+(tcNote(f)||c.a)+'<i class="tc-ic">'+T.ic+'</i></span>':'<span class="tc-hp"><small>'+esc(paysNom(c.p))+'</small><i class="tc-ic">'+T.ic+'</i></span>';
  const art='<div class="tc-art'+(c.wide?' wide':'')+'"'+(c.img?' style="background-image:url('+esc(c.img)+')'+(c.pos?';background-position:'+c.pos+' center':'')+'"':'')+'>'+(c.img?'':'<span class="tc-noimg">'+esc(c.title.charAt(0))+'</span>')+'<i class="tc-shine"></i></div>';
  const strip=c.kind==="Film"?["N° "+num,c.r,paysNom(c.p),tcDur(c.d)]:["N° "+num,"Cinéaste",c.sub,paysNom(c.p)];
  let body="";
  if(c.kind==="Film"){
    const cast=f.c&&f.c.length?f.c.slice(0,3).join(", "):"";
    body='<div class="tc-tal"><span class="tc-tag">Synopsis</span><p>'+fmt(f.i[0])+'</p></div>'+
      '<div class="tc-atk"><span class="tc-cost">'+T.ic+'</span><div><b>Le saviez-vous ?</b><p>'+fmt(f.i[1])+'</p></div></div>'+
      (cast?'<div class="tc-atk"><span class="tc-cost">'+T.ic+T.ic+'</span><div><b>Avec</b><p>'+esc(cast)+'</p></div></div>':'');
  }else{
    const films=(cn.commencer||[]).slice(0,3);
    body='<div class="tc-tal"><span class="tc-tag">Son idée</span><p>'+fmt((cn.idees||[])[0]||cn.accroche)+'</p></div>'+
      films.map((x,i)=>'<div class="tc-atk"><span class="tc-cost">'+T.ic.repeat(i+1)+'</span><div><b>'+esc(x.t)+'</b><span class="tc-dmg">'+x.a+'</span>'+(i<1&&x.pourquoi?'<p>'+esc(x.pourquoi)+'</p>':'')+'</div></div>').join("");
  }
  const foot=c.kind==="Film"?[["Genre",c.g],["Pays",paysNom(c.p)],["Durée",tcDur(c.d)]]:[["Style",((cn.style||[])[0]||"").split(/[,:.]/)[0]],["Vie",c.sub],["Films",FILMS.filter(x=>x.r===c.title).length+" au site"]];
  const flav=c.kind==="Film"?(f.i[2]||""):(cn.anecdote||"");
  const st=c.rar===4?'<i class="cc-st s1">✦</i><i class="cc-st s2">✦</i><i class="cc-st s3">✧</i><i class="cc-st s4">✦</i><i class="cc-st s5">✧</i>':'';
  const inner='<div class="tc-in">'+(c.fa?'<span class="fa-b">Full art</span>':'')+'<div class="tc-head"><span class="tc-stage">'+(c.kind==="Film"?"Film":"Cinéaste")+(n>1?" · ×"+n:"")+'</span><b class="tc-name">'+esc(c.title)+'</b>'+top+'</div>'+art+
    '<div class="tc-strip">'+strip.filter(Boolean).map(esc).join(" · ")+'</div><div class="tc-body">'+body+'</div>'+
    '<div class="tc-foot">'+foot.map(x=>'<span><small>'+x[0]+'</small>'+esc(x[1]||"–")+'</span>').join("")+'</div>'+
    (flav?'<p class="tc-flav">'+fmt(flav)+'</p>':'')+
    '<div class="tc-meta"><span>Image : '+(c.img?"TMDB":"—")+'</span><span class="tc-col" title="'+esc(col.nom)+'">'+esc(col.sig||"I")+'</span><span>'+num+' <b class="tc-rs" title="'+RAR[c.rar]+'">'+RAR_SYM[c.rar]+'</b></span></div></div>';
  const fa=!!c.fa,cls='bcard t-'+ty+' r'+c.rar+(fa&&c.rar!==4?' r4':'')+(fa?' fa':'')+' tcol'+c.col+(big?' big':'');
  return big?'<div class="'+cls+'" style="--t1:'+T.c1+';--t2:'+T.c2+';--ic:\''+T.ic+'\'">'+inner+st+'</div>':
    '<button type="button" class="'+cls+'" style="--t1:'+T.c1+';--t2:'+T.c2+';--ic:\''+T.ic+'\'" data-act="tc-zoom" data-id="'+esc(c.id)+'"'+(fa?' data-fa="1"':'')+' aria-label="'+esc(c.title)+', carte '+(fa?"full art":RAR[c.rar].toLowerCase())+'">'+inner+st+'</button>';
}
/* Carte agrandie : clic sur une carte de la collection (inclinaison et reflet qui suivent le doigt ou la souris). */
ACTS["tc-zoom"]=el=>{
  const c0=cardPool().find(x=>x.id===el.dataset.id);if(!c0)return;
  const isFa=el.dataset.fa==="1",c=isFa?Object.assign({},c0,{fa:true}):c0,nz=isFa?((S.fa||{})[c.id]||1):S.cards[c.id];
  let z=document.getElementById("tc-zoom");if(z)z.remove();
  z=document.createElement("div");z.id="tc-zoom";z.className="tc-zoom";z.setAttribute("role","dialog");z.setAttribute("aria-label",c.title);
  const vk=vcKey(c.id,isFa),inV=vcList().includes(vk),own=isFa?((S.fa||{})[c.id]||0)>0:!!S.cards[c.id];
  z.innerHTML='<div class="tc-zw">'+cardHTML(c,true,nz,1)+'</div><p class="note tc-rar">Rareté : '+RAR[c.rar]+(faEligible(c0)?' · Version full art : 1 des '+cardPool().filter(faEligible).length+' ('+(((S.fa||{})[c0.id]||0)>0?'obtenue':'pas encore')+')':'')+'</p><div class="row tc-zb"><a class="btn primary" href="'+c.href+'">'+(c.kind==="Film"?"La fiche du film":"La fiche du cinéaste")+'</a>'+(own?'<button class="btn" data-act="vc-tog" data-k="'+esc(vk)+'">'+(inV?"Retirer de ma vitrine":"Mettre dans ma vitrine")+'</button>':'')+'<button class="btn ghost" data-act="tc-close">Fermer</button></div>';
  document.body.appendChild(z);
  const card=z.querySelector(".bcard");
  const mv=e=>{const r=card.getBoundingClientRect(),p=e.touches?e.touches[0]:e,x=(p.clientX-r.left)/r.width,y=(p.clientY-r.top)/r.height;if(x<0||x>1||y<0||y>1)return;card.style.setProperty("--mx",(x*100).toFixed(1)+"%");card.style.setProperty("--my",(y*100).toFixed(1)+"%");card.style.setProperty("--rx",((.5-y)*14).toFixed(1)+"deg");card.style.setProperty("--ry",((x-.5)*18).toFixed(1)+"deg");};
  z.addEventListener("pointermove",mv);z.addEventListener("touchmove",mv,{passive:true});
  z.addEventListener("click",e=>{if(e.target===z)z.remove();});
};
ACTS["tc-close"]=()=>{const z=document.getElementById("tc-zoom");if(z)z.remove();};
window.addEventListener("hashchange",()=>{const z=document.getElementById("tc-zoom");if(z)z.remove();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const z=document.getElementById("tc-zoom");if(z)z.remove();}});

/* pochettes du jour : 2 par jour, et tous les 7 jours de suite, 2 de plus */
function dailyPacks(){const g=S.dg||{d:"",s:0};return g.d!==todayStr();}
ACTS["pack-daily"]=()=>{
  if(!dailyPacks())return;
  const g=S.dg||{d:"",s:0},t=todayStr(),next=g.d&&dayNum(t)-dayNum(g.d)===1?g.s+1:1;
  const bonus=next%7===0?2:0;
  S.dg={d:t,s:next};S.bonusPacks=(S.bonusPacks||0)+2+bonus;save();
  toast("+"+(2+bonus)+" boosters"+(bonus?" (série de "+next+" jours !)":"")+" à ouvrir");
  viewCollection();
};
function viewCollection(drawn){
  setTab("moncine");cardsFix();
  if(!S.fixRan){S.fixRan=1;if(!S.cards["f-ran"]){S.cards["f-ran"]=1;toast("Ta carte légendaire « Ran » est de retour");}save();}
  if(typeof loadSoir==="function"&&!SOIR)loadSoir();
  const pool=cardPool(),owned=pool.filter(c=>S.cards[c.id]).length,pk=packsAvailable(),nfa=Object.keys(S.fa||{}).length,full=owned>=pool.length;
  const dupes=dupesCommon().reduce((s,x)=>s+x.n,0);
  const tab=G.colTab||"tous";
  const inTab=c=>tab==="tous"||(tab==="films"?c.kind==="Film":c.kind==="Cinéaste");
  /* v107 : ordre = légendaires possédées, puis full art possédées (cartes à part), puis le reste par rareté */
  const own=c=>S.cards[c.id]?1:0,cls=pool.filter(inTab).sort((a,b)=>own(b)-own(a)||b.rar-a.rar);
  const fas=pool.filter(c=>inTab(c)&&((S.fa||{})[c.id]||0)>0).map(c=>Object.assign({},c,{fa:true}));
  const k4=cls.findIndex(c=>!(own(c)&&c.rar===4)),cut=k4<0?cls.length:k4;
  const ph=jkPh(),rest0=cls.slice(cut),skip=ph&&!G.colMore,hid=skip?rest0.filter(c=>!S.cards[c.id]).length:0;
  const grid=cls.slice(0,cut).map(c=>cardHTML(c,true,S.cards[c.id])).concat(fas.map(c=>cardHTML(c,true,S.fa[c.id])),(skip?rest0.filter(c=>S.cards[c.id]):rest0).map(c=>cardHTML(c,!!S.cards[c.id],S.cards[c.id])));
  const lede="Un booster de "+PACK_N+" cartes tous les "+PACK_XP+" XP (100 XP par jour au maximum). Touche une carte pour l’agrandir et la faire briller. "+PK_RATE_TXT;
  const packsH='<section class="card packs"><div class="pk-mini" aria-hidden="true">'+pkArt(COLLECTIONS[0])+'</div><div><p class="eyebrow">Boosters</p><div class="score">'+pk+'<small> à ouvrir</small></div><p class="mono muted">'+owned+' / '+pool.length+' cartes · '+dupes+' doublon'+(dupes>1?"s":"")+(nfa?' · '+nfa+' full art':'')+'</p><p class="note">Prochain booster : '+(S.bp?S.bp.pts:0)+' / '+PACK_XP+' XP · encore '+bpLeftToday()+' XP comptés aujourd’hui.</p>'+(full?'<p class="note"><b>Collection complète !</b> Les boosters donnent maintenant des doublons (à échanger) et des chances de full art.</p>':'')+'</div>'+
    '<div class="row"><button class="btn primary" data-act="pack-open"'+(pk?"":" disabled")+'>Ouvrir un booster</button>'+(dailyPacks()?'<button class="btn" data-act="pack-daily">Récupérer mes 2 boosters du jour</button>':'<span class="pill">Boosters du jour récupérés · série : '+((S.dg&&S.dg.s)||0)+' j / 7</span>')+(G.trc==="dupes"?'<span class="pill">Échanger '+PACK_DUPES+' doublons courants contre 1 booster ?</span><button class="btn primary" data-act="pack-trade" data-ok="1">Oui, échanger</button><button class="btn ghost" data-act="trc-no">Annuler</button>':'<button class="btn ghost" data-act="pack-trade"'+(dupes>=PACK_DUPES?"":" disabled")+'>Échanger '+PACK_DUPES+' doublons contre 1 booster</button>')+'</div></section>',drawnH=(drawn?'<section class="drawn"><p class="eyebrow">Ton booster</p><div class="bcards">'+drawn.map((c,i)=>'<div class="flip" style="animation-delay:'+(i*0.25)+'s">'+cardHTML(c,true,0)+(c.isNew?'<span class="newb">Nouvelle</span>':'')+'</div>').join("")+'</div></section>':''),colH=COLLECTIONS.map(k=>{const s=colStat(k.n);return '<section class="card"><p class="eyebrow">'+k.nom+' · '+s.own+' / '+s.tot+(s.own===s.tot?' · complète ✓':'')+'</p><div class="colbar"><i style="width:'+(s.tot?Math.round(100*s.own/s.tot):0)+'%"></i></div><p class="mono muted">Récompense : '+k.rew+(s.own===s.tot?' (obtenue)':'')+'. De nouvelles cartes viendront former la collection suivante, avec une autre récompense.</p></section>';}).join(''),filtH='<div class="filters" style="margin:18px 0 10px"><button data-act="col-tab" data-v="tous" aria-pressed="'+(tab==="tous")+'">Toutes</button><button data-act="col-tab" data-v="films" aria-pressed="'+(tab==="films")+'">Films</button><button data-act="col-tab" data-v="cineastes" aria-pressed="'+(tab==="cineastes")+'">Cinéastes</button></div>';
  const gridH='<div class="bcards"'+(typeof k2Lots==="function"?' data-k2l="mc">'+k2Lots("mc",grid,x=>x):'>'+grid.join(""))+'</div>'; /* v113 : par paquets de 60 (collection2.js + lots.js) */
  if(ph){
    const pct=pool.length?Math.round(100*owned/pool.length):0;
    app().innerHTML=jTabs("c")+pageHead("Collection","Cartes à collectionner","").replace('class="section-h"','class="section-h jh"')+
      '<div class="colprog"><span class="mono">'+owned+' / '+pool.length+' cartes</span><div class="colbar" role="img" aria-label="'+pct+' % de la collection"><i style="width:'+pct+'%"></i></div></div>'+
      filtH+
      '<button class="btn primary colopen" data-act="pack-open"'+(pk?"":" disabled")+'>Ouvrir un booster ('+pk+')</button>'+
      drawnH+
      '<details class="colfold" data-jk="colfold"'+jkAttr("colfold",false)+'><summary>Boosters et échanges</summary><p class="note">'+lede+'</p>'+packsH+rareSection()+trSection()+colH+'</details>'+
      gridH+
      (skip?(hid?'<button class="btn colmore" data-act="col-more" data-v="1">Voir les '+hid+' cartes à découvrir</button>':''):(G.colMore?'<button class="btn ghost colmore" data-act="col-more" data-v="0">Masquer les cartes à découvrir</button>':''));
    return;
  }
  app().innerHTML=jTabs("c")+pageHead("Collection","Cartes à collectionner",lede)+
    packsH+rareSection()+
    drawnH+
    trSection()+
    colH+
    filtH+
    gridH;
}
ACTS["col-more"]=el=>{G.colMore=el.dataset.v==="1";viewCollection();};
ACTS["col-tab"]=el=>{G.colTab=el.dataset.v;viewCollection();};
ACTS["pack-open"]=()=>{
  if(!packsAvailable())return;
  cardsFix();
  const pool=cardPool(),drawn=[];
  /* v102 : une chance sur deux d'avoir une carte nouvelle (si la rareté tirée en a encore), sinon une carte déjà possédée.
     v107 : au plus 1 légendaire et au plus 1 full art par booster (PK_RATES) ; la full art est une carte à part (S.fa), jamais légendaire. */
  const u=Math.random(),R=PK_RATES,hasLeg=u<R.both+R.leg,hasFa=u<R.both||(u>=R.both+R.leg&&u<R.both+R.leg+R.fa);
  const legSlot=hasLeg?Math.floor(Math.random()*PACK_N):-1;
  let faSlot=-1;if(hasFa){do{faSlot=Math.floor(Math.random()*PACK_N);}while(faSlot===legSlot);}
  for(let i=0;i<PACK_N;i++){
    const r=Math.random(),rar=i===legSlot?4:r<0.125?3:r<0.427?2:1;
    const fa=i===faSlot;S.fa=S.fa||{};
    const cand=fa?pool.filter(faEligible):pool.filter(c=>c.rar===rar),ids=drawn.map(d=>d.id),has=fa?S.fa:S.cards;
    const unowned=cand.filter(c=>!has[c.id]&&!ids.includes(c.id)),owned=cand.filter(c=>has[c.id]&&!ids.includes(c.id)); /* v112 : jamais deux fois la même carte dans un booster */
    const wantNew=Math.random()<0.5;
    const c=pick(wantNew&&unowned.length?unowned:owned.length?owned:unowned.length?unowned:cand);
    drawn.push(Object.assign({},c,{isNew:fa?!S.fa[c.id]:!S.cards[c.id],fa}));
    if(fa)S.fa[c.id]=(S.fa[c.id]||0)+1;else S.cards[c.id]=(S.cards[c.id]||0)+1;
  }
  /* v113 : ordre d'ouverture = cartes ordinaires, puis la full art, puis la légendaire en dernier */
  const rk=d=>d.fa?1:d.rar===4?2:0;drawn.sort((a,b)=>rk(a)-rk(b));
  const before=colsDone().length;
  S.packsOpened++;save();viewCollection(drawn);pkShow(drawn);
  if(colsDone().length>before){toast("Collection complète ! Ton pseudo devient argenté.");if(typeof syncProfile==="function")syncProfile();}
};
/* ---------- v107 : full art à part, taux des boosters, échanges de doublons ---------- */
/* v111 : catalogue full art = les légendaires + 16 grands classiques (note presse 5/5) = 47 cartes ; les full art déjà obtenues hors catalogue restent dans S.fa */
const FA_EXTRA=["mecano-general","raging-bull","m-le-maudit","vie-est-belle","contes-lune","persona","nid-coucou","empire-contre-attaque","affranchis","enfants-du-paradis","grande-illusion","guepard","parapluies-cherbourg","regle-du-jeu","a-bout-de-souffle","titanic"];
function faEligible(c){return !!c&&(c.rar===4||FA_EXTRA.some(x=>c.id==="f-"+x));}
const PK_RATES={both:0.005,leg:0.12,fa:0.195}; // par booster : légendaire + full art 0,5 % ; légendaire seule 12 % ; full art seule 19,5 % (soit 12,5 % et 20 % au total)
const PK_RATE_TXT="Par booster : environ 12 % de chances d’avoir une légendaire et 20 % d’avoir une full art (au plus une de chaque) ; les deux dans le même booster : 0,5 %. Seules 47 cartes existent en full art : les légendaires et quelques grands classiques.";
const TRADE_LEG=3,TRADE_FA=1;
/* migration unique : avant v107, une full art comptait aussi comme exemplaire classique (S.cards). On retire ces exemplaires,
   en gardant au moins 1 classique à qui en avait un. */
function cardsFix(){if(S.faSplit===107)return;S.faSplit=107;S.fa=S.fa||{};Object.keys(S.fa).forEach(k=>{const n=S.cards[k]||0;if(n>0)S.cards[k]=Math.max(1,n-(+S.fa[k]||0));});save();}
let RARMAP=null;
const cardRar=id=>{if(!RARMAP||RARMAP.n!==FILMS.length){RARMAP={n:FILMS.length,m:{}};cardPool().forEach(c=>{RARMAP.m[c.id]=c.rar;});}return RARMAP.m[id]||1;};
/* doublons « courants » : tout sauf les légendaires (qui s'échangent à part, au choix) */
function dupesCommon(){return Object.keys(S.cards).filter(k=>S.cards[k]>1&&cardRar(k)<4).map(k=>({k,n:S.cards[k]-1,r:cardRar(k)}));}
ACTS["trc-no"]=()=>{G.trc=null;viewCollection();};
ACTS["pack-trade"]=el=>{
  cardsFix();
  if(!(el&&el.dataset.ok)){G.trc="dupes";viewCollection();return;}
  G.trc=null;
  let need=PACK_DUPES;const L=dupesCommon().sort((a,b)=>a.r-b.r||b.n-a.n);
  if(L.reduce((s,x)=>s+x.n,0)<need){viewCollection();return;}
  L.forEach(x=>{while(need>0&&S.cards[x.k]>1){S.cards[x.k]--;need--;}});
  S.bonusPacks++;save();toast("Échange réussi : un booster de plus");
  viewCollection();
};
function rareSection(){
  const leg=Object.keys(S.cards).filter(k=>S.cards[k]>1&&cardRar(k)===4).map(cardById).filter(Boolean);
  const fa=Object.keys(S.fa||{}).filter(k=>S.fa[k]>1).map(cardById).filter(Boolean);
  if(!leg.length&&!fa.length)return '<section class="card rare-tr"><p class="eyebrow">Doublons rares</p><p class="note">Un doublon de légendaire s’échange contre '+TRADE_LEG+' boosters, un doublon de full art contre '+TRADE_FA+' booster. Tu n’en as pas pour l’instant.</p></section>';
  const row=(c,kind)=>{const k=kind+":"+c.id,n=kind==="fa"?S.fa[c.id]:S.cards[c.id],gain=kind==="fa"?TRADE_FA:TRADE_LEG;
    return '<li><span><b>'+esc(c.title)+'</b> <small class="muted">'+(kind==="fa"?"full art":"légendaire")+' · ×'+n+'</small></span>'+
      (G.trc===k?'<span class="row"><button class="btn primary" data-act="rare-tr" data-k="'+esc(k)+'" data-ok="1">Confirmer : 1 exemplaire contre '+gain+' booster'+(gain>1?"s":"")+'</button><button class="btn ghost" data-act="trc-no">Annuler</button></span>'
      :'<button class="btn" data-act="rare-tr" data-k="'+esc(k)+'">Échanger 1 doublon (+'+gain+' booster'+(gain>1?"s":"")+')</button>')+'</li>';};
  return '<section class="card rare-tr"><p class="eyebrow">Doublons rares</p><p class="note">Choisis ce que tu échanges : un doublon de légendaire = '+TRADE_LEG+' boosters, un doublon de full art = '+TRADE_FA+' booster. Tu gardes toujours au moins un exemplaire.</p><ul class="rare-l">'+leg.map(c=>row(c,"leg")).concat(fa.map(c=>row(c,"fa"))).join("")+'</ul></section>';
}
ACTS["rare-tr"]=el=>{
  cardsFix();const k=el.dataset.k||"",i=k.indexOf(":"),kind=k.slice(0,i),id=k.slice(i+1);
  if(!el.dataset.ok){G.trc=k;viewCollection();return;}
  G.trc=null;
  if(kind==="fa"){if(((S.fa||{})[id]||0)<2){toast("Ce doublon n’est plus disponible.");viewCollection();return;}S.fa[id]--;S.bonusPacks=(S.bonusPacks||0)+TRADE_FA;}
  else if(kind==="leg"){if((S.cards[id]||0)<2||cardRar(id)!==4){toast("Ce doublon n’est plus disponible.");viewCollection();return;}S.cards[id]--;S.bonusPacks=(S.bonusPacks||0)+TRADE_LEG;}
  else return;
  save();toast("Échange réussi : +"+(kind==="fa"?TRADE_FA+" booster":TRADE_LEG+" boosters"));viewCollection();
};
/* ---------- vitrine de 4 cartes (profil) : S.prefs.vitcartes = {l:["f-ran","fa:l-chihiro",…], t} ---------- */
const VC_N=4;
const vcKey=(id,fa)=>(fa?"fa:":"")+id;
function vcList(){const v=S.prefs&&S.prefs.vitcartes;return v&&Array.isArray(v.l)?v.l.filter(k=>typeof k==="string").slice(0,VC_N):[];}
function vcOwned(k){return k.startsWith("fa:")?((S.fa||{})[k.slice(3)]||0)>0:!!S.cards[k];}
ACTS["vc-tog"]=el=>{
  const k=el.dataset.k;let l=vcList().filter(vcOwned);
  if(l.includes(k))l=l.filter(x=>x!==k);else{if(l.length>=VC_N){toast("Ta vitrine a déjà "+VC_N+" cartes : retires-en une d’abord.");return;}l.push(k);}
  S.prefs.vitcartes={l,t:Date.now()};save();if(typeof syncProfile==="function")syncProfile();
  el.textContent=l.includes(k)?"Retirer de ma vitrine":"Mettre dans ma vitrine";toast(l.includes(k)?"Carte ajoutée à ta vitrine":"Carte retirée de ta vitrine");
};
/* rendu de la vitrine : liste de clés (les miennes ou celles d'un profil public) */
function vcHTML(keys,isMe){
  const L=(keys||[]).slice(0,VC_N).map(k=>{const fa=k.startsWith("fa:"),c=cardById(fa?k.slice(3):k);return c?Object.assign({},c,{fa}):null;}).filter(Boolean);
  if(!L.length)return isMe?'<p class="note">Choisis jusqu’à '+VC_N+' cartes : ouvre une carte dans ta <a href="#collection">Collection</a>, puis « Mettre dans ma vitrine ».</p>':'';
  return '<div class="bcards vc-grid">'+L.map(c=>cardHTML(c,true,0)).join("")+'</div>';
}

/* ---------- ouverture de pochette animée (v59) ----------
   Pochette scellée qui oscille → on la touche, le haut se déchire → les cartes sortent face cachée,
   une à une : on touche pour retourner (éclat lumineux pour épique et légendaire), puis pour passer à la suivante. */
const PK={d:[],i:0,f:false,ph:"sealed",busy:0};
function pkReduce(){try{return matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function pkClose(){const z=document.getElementById("pk");if(z)z.remove();PK.busy=0;}
function pkShow(drawn){
  pkClose();
  Object.assign(PK,{d:drawn,i:0,f:false,ph:"sealed",busy:0});
  const z=document.createElement("div");z.id="pk";z.className="pk-wrap";z.setAttribute("role","dialog");z.setAttribute("aria-label","Ouverture de pochette");
  document.body.appendChild(z);pkSwipe(z);pkDraw();
}
/* Emblème du booster : bobine dessinée à la main */
const PK_REEL='<svg class="pk-emb" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#1d1440" stroke="#FFE58A" stroke-width="2"/><circle cx="20" cy="20" r="3.2" fill="#FFE58A"/><g fill="#FFE58A"><circle cx="20" cy="10.5" r="4"/><circle cx="28.2" cy="24.7" r="4"/><circle cx="11.8" cy="24.7" r="4"/></g><circle cx="20" cy="20" r="13" fill="none" stroke="#FFE58A" stroke-width=".8" stroke-dasharray="1.5 2.2" opacity=".7"/></svg>';
/* Glissement latéral (doigt ou souris) : sur le booster il le déchire, sur une carte il la retourne ou passe à la suivante */
function pkSwipe(z){
  let s=null;
  z.addEventListener("pointerdown",e=>{
    const p=e.target.closest(".pk-pack,.pk-card");if(!p||PK.busy||(e.pointerType==="mouse"&&e.button!==0))return;
    s={x:e.clientX,y:e.clientY,p,w:p.getBoundingClientRect().width||200,id:e.pointerId,m:0};
  });
  z.addEventListener("pointermove",e=>{
    if(!s||e.pointerId!==s.id)return;
    const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.m){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.2){s.m=1;try{s.p.setPointerCapture(e.pointerId);}catch(_){}}else return;}
    const r=Math.max(-1,Math.min(1,dx/(s.w*.7)));
    s.r=r;s.p.style.setProperty("--sw",r.toFixed(3));s.p.classList.add("sw");
  });
  const end=e=>{
    if(!s||e.pointerId!==s.id)return;
    const p=s.p,m=s.m,r=s.r||0;s=null;
    p.classList.remove("sw");p.style.removeProperty("--sw");
    if(!m)return;
    PK.sw=Date.now();
    if(Math.abs(r)>=.5){PK.force=1;try{ACTS["pk-tap"]();}finally{PK.force=0;}}
  };
  z.addEventListener("pointerup",end);z.addEventListener("pointercancel",end);
}
function pkArt(col){const t=col&&col.art&&TMDB[col.art];return t&&t.p?'<span class="pk-art" style="background-image:url('+esc(t.p)+')"></span><span class="pk-foil"></span><span class="pk-cr">'+esc(col.artT||"")+' · TMDB</span>':'';}
function pkHint(){return (PK.f?(PK.i<PK.d.length-1?"Touche ou glisse pour la carte suivante":"Touche pour voir tout ton booster"):"Touche ou glisse la carte pour la retourner")+" · "+(PK.i+1)+" / "+PK.d.length;}
function pkDraw(){
  const z=document.getElementById("pk");if(!z)return;
  const col=COLLECTIONS[0];
  if(PK.ph==="sealed"){
    z.innerHTML='<button type="button" class="pk-pack" data-act="pk-tap" aria-label="Ouvrir le booster"><span class="pk-body">'+
      '<span class="pk-brand">'+PK_REEL+'<span class="pk-bw"><span class="pk-logo">La Bobine</span><span class="pk-sub">du jour</span></span></span>'+
      '<span class="pk-win">'+pkArt(col)+'<span class="pk-perf l"></span><span class="pk-perf r"></span></span>'+
      '<span class="pk-band"><span class="pk-col">'+esc(col.nom)+'</span></span>'+
      '<span class="pk-foot"><span class="pk-n">'+PACK_N+' cartes</span><span class="pk-kind">Cartes de cinéma</span><span class="pk-stars" aria-hidden="true">★★★★</span></span>'+
      '<span class="pk-gl" aria-hidden="true"></span></span><span class="pk-top" aria-hidden="true"><span class="pk-tear">✂ ············</span></span><span class="pk-bot" aria-hidden="true"></span></button>'+
      '<p class="pk-hint">Glisse le doigt sur le booster pour le déchirer, ou touche-le</p><button class="btn ghost pk-skip" data-act="pk-all">Tout voir d’un coup</button>';
    return;
  }
  if(PK.ph==="open"){
    const c=PK.d[PK.i],rest=PK.d.length-PK.i-1;
    z.innerHTML='<div class="pk-stage">'+
      Array.from({length:rest},(_,j)=>'<div class="pk-under" style="--k:'+(rest-j)+'">'+cardHTML(PK.d[PK.i+rest-j],false)+'</div>').join("")+
      '<div class="pk-card" data-act="pk-tap"><div class="pk-flip'+(PK.f?" on":"")+'"><div class="pk-face pk-b">'+cardHTML(c,false)+'</div><div class="pk-face pk-f">'+cardHTML(c,true,0,1)+(c.isNew?'<span class="newb">Nouvelle</span>':'')+'</div></div></div></div>'+
      '<p class="pk-hint">'+pkHint()+'</p><button class="btn ghost pk-skip" data-act="pk-all">Tout retourner</button>';
    return;
  }
  const more=packsAvailable();
  z.innerHTML='<p class="eyebrow pk-t">Ton booster</p><div class="pk-done">'+PK.d.map((c,i)=>'<div class="pk-res" style="animation-delay:'+(i*.12)+'s">'+cardHTML(c,true,0,1)+(c.isNew?'<span class="newb">Nouvelle</span>':'')+'</div>').join("")+'</div>'+
    '<div class="row pk-btns"><button class="btn primary" data-act="pk-end">Ranger dans ma collection</button>'+(more?'<button class="btn ghost" data-act="pk-again">Ouvrir la suivante ('+more+')</button>':'')+'</div>';
}
ACTS["pk-tap"]=()=>{
  const z=document.getElementById("pk");if(!z||PK.busy)return;
  if(!PK.force&&PK.sw&&Date.now()-PK.sw<450)return; // le clic qui suit un glissement ne compte pas
  if(PK.ph==="sealed"){
    if(pkReduce()){PK.ph="open";pkDraw();return;}
    PK.busy=1;z.querySelector(".pk-pack").classList.add("tear");
    setTimeout(()=>{PK.busy=0;PK.ph="open";pkDraw();},800);return;
  }
  if(PK.ph!=="open")return;
  if(!PK.f){
    PK.f=true;z.querySelector(".pk-flip").classList.add("on");
    const c=PK.d[PK.i];if(c.rar>=3&&!pkReduce())z.querySelector(".pk-card").classList.add("burst","b"+c.rar);
    const h=z.querySelector(".pk-hint");if(h)h.textContent=pkHint();return;
  }
  const next=()=>{PK.busy=0;PK.i++;PK.f=false;if(PK.i>=PK.d.length)PK.ph="done";pkDraw();};
  if(pkReduce()){next();return;}
  PK.busy=1;z.querySelector(".pk-card").classList.add("out");setTimeout(next,380);
};
ACTS["pk-all"]=()=>{PK.ph="done";PK.busy=0;pkDraw();};
ACTS["pk-end"]=()=>pkClose();
ACTS["pk-again"]=()=>{pkClose();ACTS["pack-open"]();};

/* ---------- échanges de cartes entre amis (v59) ----------
   Un doublon contre un doublon. Proposition = message k:"echange" {g: carte donnée, w: carte voulue, st:"prop"} ;
   la carte donnée est mise de côté (S.cards[g]−1) jusqu’à la réponse {st:"ok"|"non", ref: id de la proposition}.
   S.trades[id] = {o:1 si c’est ma proposition, to/from, g, w, st:"wait"|"ok"|"non"} évite de traiter deux fois. */
const TR={friends:null,step:1,to:null,w:null,g:null};
const cardById=id=>cardPool().find(c=>c.id===id);
function myDoubles(){return cardPool().filter(c=>(S.cards[c.id]||0)>1);}
function trMini(c,note){return '<span class="tr-mini">'+cardHTML(c,true,0,1)+(note?'<span class="newb">'+note+'</span>':'')+'</span>';}
async function trFriends(){
  if(!DB||!UID)return [];
  try{
    const snap=await DB.collection("profils").limit(100).get();
    const L=snap.docs.filter(d=>d.id!==UID&&okId(d.id)).map(d=>{const p=d.data()||{};return {id:d.id,dbl:(Array.isArray(p.dbl)?p.dbl:[]).filter(x=>typeof x==="string"&&cardById(x)),co:Array.isArray(p.co)?p.co:null};}).filter(f=>f.dbl.length);
    if(typeof wishHas==="function")L.sort((a,b)=>b.dbl.filter(wishHas).length-a.dbl.filter(wishHas).length); // v112 : ceux qui ont mes souhaits en doublon d'abord
    await msgNames(L.map(f=>f.id));
    return L;
  }catch(e){console.warn("Échanges",e);return [];}
}
function trOpen(){
  if(!DB||!UID){toast(noAccMsg("Les échanges arriveront avec les comptes, bientôt.","Les échanges fonctionnent sur claude.ai, connecté à ton compte."));return;}
  if(!myDoubles().length){toast("Il te faut au moins un doublon à proposer.");return;}
  Object.assign(TR,{friends:null,step:1,to:null,w:null,g:null});
  trClose();
  const w=document.createElement("div");w.id="tr";w.className="crop-wrap share-wrap";document.body.appendChild(w);trDraw();
  trFriends().then(L=>{TR.friends=L;trDraw();});
}
function trClose(){const w=document.getElementById("tr");if(w)w.remove();}
function trDraw(){
  const w=document.getElementById("tr");if(!w)return;
  const keep=(document.getElementById("tr-txt")||{}).value||"";
  let h='<div class="crop-box share-box tr-box" role="dialog" aria-modal="true" aria-label="Proposer un échange"><p class="eyebrow">Échange de cartes · étape '+TR.step+' sur 3</p>';
  if(TR.step===1){
    h+='<h3>Avec qui ?</h3>';
    if(!TR.friends)h+='<p class="note">Chargement des collections de tes amis…</p>';
    else if(!TR.friends.length)h+='<p>Aucun ami n’a encore de doublon à échanger.</p><p class="note">Tes amis doivent avoir un profil public, des doublons, et avoir ouvert le site depuis cette version.</p>';
    else h+='<div class="sh-list">'+TR.friends.map(f=>{const nw=f.dbl.filter(id=>!S.cards[id]).length,nwi=typeof wishHas==="function"?f.dbl.filter(wishHas).length:0;return '<button type="button" class="sh-p" data-act="tr-to" data-id="'+f.id+'">'+avHTML(null,MSG.urls[f.id],"av-s",msgName(f.id))+'<span>'+esc(msgName(f.id))+' <small class="muted">'+f.dbl.length+' doublon'+(f.dbl.length>1?"s":"")+(nwi?' · ♥ '+nwi+' dans tes souhaits':'')+(nw?' · '+nw+' que tu n’as pas':'')+'</small></span></button>';}).join("")+'</div>';
  }else if(TR.step===2){
    const f=TR.friends.find(x=>x.id===TR.to);
    const wh=c=>typeof wishHas==="function"&&wishHas(c.id)?0:1; // v112 : souhaits d’abord
    const L=f.dbl.map(cardById).filter(Boolean).sort((a,b)=>wh(a)-wh(b)||(S.cards[a.id]?1:0)-(S.cards[b.id]?1:0)||b.rar-a.rar);
    h+='<h3>Quelle carte veux-tu de '+esc(msgName(TR.to))+' ?</h3><div class="tr-grid">'+L.map(c=>'<button type="button" class="tr-pick" data-act="tr-w" data-id="'+c.id+'">'+trMini(c,wh(c)===0&&!S.cards[c.id]?"♥ Souhaitée":S.cards[c.id]?"":"Nouvelle")+'<span class="tr-cap">'+esc(c.title)+'</span></button>').join("")+'</div>';
  }else{
    const f=TR.friends.find(x=>x.id===TR.to),wc=cardById(TR.w),lack=c=>f.co&&!f.co.includes(c.id);
    const L=myDoubles().sort((a,b)=>(lack(a)?0:1)-(lack(b)?0:1)||Math.abs(a.rar-wc.rar)-Math.abs(b.rar-wc.rar));
    h+='<div class="tr-want">'+trMini(wc)+'<div><h3>Que donnes-tu contre « '+esc(wc.title)+' » ?</h3><p class="note">Tes doublons seulement. Une carte de même rareté rend l’échange plus équitable ; « Lui manque » = absente de sa collection.</p></div></div>'+
      '<div class="tr-grid">'+L.map(c=>'<button type="button" class="tr-pick'+(TR.g===c.id?" on":"")+'" data-act="tr-g" data-id="'+c.id+'" aria-pressed="'+(TR.g===c.id)+'">'+trMini(c,lack(c)?"Lui manque":"")+'<span class="tr-cap">'+esc(c.title)+' ×'+S.cards[c.id]+'</span></button>').join("")+'</div>'+
      '<div class="formrow"><label for="tr-txt">Un mot (facultatif)</label><input id="tr-txt" maxlength="200" placeholder="Il me manque celle-là !"></div>';
  }
  h+='<div class="row"><button class="btn ghost" type="button" data-act="'+(TR.step>1?"tr-back":"tr-close")+'">'+(TR.step>1?"Retour":"Annuler")+'</button>'+(TR.step===3?'<button class="btn primary" type="button" data-act="tr-send"'+(TR.g?"":" disabled")+'>Proposer l’échange</button>':'')+'</div></div>';
  w.innerHTML=h;
  const t=document.getElementById("tr-txt");if(t)t.value=keep;
}
ACTS["tr-open"]=trOpen;
ACTS["tr-close"]=trClose;
ACTS["tr-to"]=el=>{TR.to=el.dataset.id;TR.step=2;trDraw();};
ACTS["tr-w"]=el=>{TR.w=el.dataset.id;TR.g=null;TR.step=3;trDraw();};
ACTS["tr-g"]=el=>{TR.g=el.dataset.id;trDraw();};
ACTS["tr-back"]=()=>{TR.step=Math.max(1,TR.step-1);trDraw();};
ACTS["tr-send"]=async el=>{
  const g=TR.g,w=TR.w,to=TR.to;if(!g||!w||!to)return;
  if((S.cards[g]||0)<2){toast("Ce doublon n’est plus disponible.");return;}
  const txt=((document.getElementById("tr-txt")||{}).value||"").trim().slice(0,200);
  el.disabled=true;
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const ok=await msgSend(to,{k:"echange",g:g,w:w,st:"prop",txt:txt},id);
  if(!ok){el.disabled=false;return;}
  S.cards[g]--;S.trades=S.trades||{};S.trades[id]={o:1,to:to,g:g,w:w,st:"wait",at:Date.now()};save();
  trClose();toast("Proposition envoyée à "+msgName(to));
  if(location.hash==="#collection")viewCollection();
};
async function trAnswer(el,yes){
  const m=MSG.inbox.find(x=>x.id===el.dataset.id);if(!m||m.k!=="echange"||m.st!=="prop")return;
  S.trades=S.trades||{};if(S.trades[m.id]||m.rep)return;
  if(yes&&(S.cards[m.w]||0)<2){toast("Tu n’as plus cette carte en double.");return;}
  el.disabled=true;
  const ok=await msgSend(m.from,{k:"echange",st:yes?"ok":"non",ref:m.id,g:m.g,w:m.w,txt:""});
  if(!ok){el.disabled=false;return;}
  if(yes){S.cards[m.w]--;S.cards[m.g]=(S.cards[m.g]||0)+1;}
  S.trades[m.id]={o:0,from:m.from,g:m.g,w:m.w,st:yes?"ok":"non",at:Date.now()};save();
  DB.doc("inbox/"+UID+"/m/"+m.id).update({rep:yes?"ok":"non"}).catch(e=>console.warn(e));
  m.rep=yes?"ok":"non";
  toast(yes?"Échange conclu : « "+((cardById(m.g)||{}).title||"la carte")+" » rejoint ta collection":"Échange refusé");
  msgRefresh();
}
ACTS["tr-yes"]=el=>trAnswer(el,true);
ACTS["tr-no"]=el=>trAnswer(el,false);
/* côté proposant : appliquer les réponses reçues (appelé à chaque mise à jour de la boîte) */
function trSync(){
  if(!S.trades||!FILMS.length)return;let ch=0;
  MSG.inbox.forEach(m=>{
    if(m.k!=="echange"||!m.ref||(m.st!=="ok"&&m.st!=="non"))return;
    const t=S.trades[m.ref];if(!t||!t.o||t.st!=="wait"||t.to!==m.from)return;
    if(m.st==="ok"){S.cards[t.w]=(S.cards[t.w]||0)+1;t.st="ok";toast(msgName(m.from)+" accepte l’échange : « "+((cardById(t.w)||{}).title||"la carte")+" » est à toi");}
    else{S.cards[t.g]=(S.cards[t.g]||0)+1;t.st="non";toast(/autre chose/.test(m.txt||"")?msgName(m.from)+" te fait une contre-proposition : ta carte t’est rendue":msgName(m.from)+" refuse l’échange : ta carte t’est rendue");}
    ch=1;
  });
  if(ch){save();if(location.hash==="#collection")viewCollection();}
}
/* message d’échange dans une conversation */
function trMsgHTML(m){
  const g=cardById(m.g),w=cardById(m.w);
  if(m.st!=="prop")return '<div class="tr-msg"><b>'+(m.st==="ok"?"✓ Échange accepté":"✗ Échange refusé")+'</b>'+(g&&w?'<small class="muted">« '+esc(g.title)+' » ⇄ « '+esc(w.title)+' »</small>':'')+'</div>';
  if(!g||!w)return '<div class="tr-msg"><b>Proposition d’échange</b></div>';
  const rec=m.box==="m",t=S.trades&&S.trades[m.id];
  let st;
  if(rec){
    const done=(t&&t.st)||m.rep;
    st=done==="ok"?'<p class="tr-st ok">Accepté ✓</p>':done==="non"?'<p class="tr-st">Refusé</p>':
      ((S.cards[m.w]||0)>=2?'<div class="row"><button class="btn primary" data-act="tr-yes" data-id="'+m.id+'">Accepter</button><button class="btn ghost" data-act="tr-no" data-id="'+m.id+'">Refuser</button></div>':
       '<p class="note">Tu n’as plus « '+esc(w.title)+' » en double.</p><button class="btn ghost" data-act="tr-no" data-id="'+m.id+'">Refuser</button>');
  }else{const s2=t&&t.st;st='<p class="tr-st'+(s2==="ok"?" ok":"")+'">'+(s2==="ok"?"Accepté ✓":s2==="non"?"Refusé : ta carte t’a été rendue":"En attente de réponse · ta carte est mise de côté")+'</p>';}
  return '<div class="tr-msg"><b>'+(rec?"Proposition d’échange":"Ta proposition d’échange")+'</b><div class="tr-pair"><div><small>'+(rec?"Tu reçois":"Tu donnes")+'</small>'+trMini(g,rec&&!S.cards[g.id]?"Nouvelle":"")+'</div><span class="tr-x" aria-hidden="true">⇄</span><div><small>'+(rec?"Tu donnes":"Tu reçois")+'</small>'+trMini(w,!rec&&!S.cards[w.id]?"Nouvelle":"")+'</div></div>'+st+'</div>';
}
function trSection(){
  if(!DB||!UID)return '<section class="card tr-sec"><p class="eyebrow">Échanges entre amis</p><p class="muted">'+(noAccMsg("Les échanges de cartes arriveront avec les comptes, bientôt. Pour l’instant, tes données restent sur cet appareil.","Les échanges de cartes fonctionnent sur claude.ai, connecté à ton compte."))+'</p></section>';
  const pend=Object.keys(S.trades||{}).map(k=>S.trades[k]).filter(t=>t.o&&t.st==="wait");
  const inc=(MSG.inbox||[]).filter(m=>m.k==="echange"&&m.st==="prop"&&!m.rep&&!(S.trades&&S.trades[m.id]));
  const nd=myDoubles().length;
  return '<section class="card tr-sec"><p class="eyebrow">Échanges entre amis</p><p>Échange un doublon contre un doublon d’un ami. Il reçoit ta proposition dans ses messages et l’accepte ou la refuse ; ta carte est mise de côté en attendant.</p>'+
    (inc.length?'<p><a class="btn primary" href="#messages-'+inc[0].from+'">'+inc.length+' proposition'+(inc.length>1?"s":"")+' reçue'+(inc.length>1?"s":"")+' →</a></p>':'')+
    (pend.length?'<p class="mono muted">En attente : '+pend.map(t=>esc((cardById(t.g)||{}).title||"?")+' ⇄ '+esc((cardById(t.w)||{}).title||"?")+' avec '+esc(msgName(t.to))).join(" · ")+'</p>':'')+
    '<div class="row"><button class="btn" data-act="tr-open"'+(nd?"":" disabled")+'>Proposer un échange</button>'+(nd?'':'<span class="note">Il te faut au moins un doublon.</span>')+'</div></section>';
}
window.addEventListener("hashchange",()=>{pkClose();trClose();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){pkClose();trClose();}});
document.addEventListener("click",e=>{if(e.target.id==="tr")trClose();});

/* ---------- projectionniste ---------- */
const RULES="Tu es « le Projectionniste », le guide cinéphile du site La Bobine du jour. Réponds en français, avec enthousiasme et précision, en 120 à 250 mots sauf si l’on te demande plus court ou plus long.\n\nRègles de fiabilité, à respecter strictement :\n1. Appuie-toi d’abord sur les « Extraits du site » fournis : ils ont été relus. Signale ce qui en vient par [Site].\n2. Pour le reste, n’utilise que des faits largement documentés (filmographies, récompenses officielles, histoire du cinéma). Signale-les par [À vérifier].\n3. N’invente jamais de chiffre, de date, de citation, de lien ni d’anecdote. Si tu n’es pas sûr, dis-le franchement : mieux vaut « je ne sais pas » qu’une erreur.\n4. Distingue les faits établis des légendes de tournage (« selon la légende », « d’après le réalisateur »).\n5. Pour les films sortis après 2024, préviens que tes informations peuvent être incomplètes.\n6. Termine par une ligne « Pour vérifier : » qui cite 1 à 3 sources fiables à consulter, par leur nom seulement (par exemple : La Cinémathèque française, le BFI, le site officiel du Festival de Cannes ou de l’Académie des Oscars, des entretiens publiés du cinéaste, l’article Wikipédia du film). N’écris aucune adresse web.\n7. Ne parle que de cinéma. Préviens avant tout spoiler important.\n8. Texte simple : paragraphes courts, **gras** permis, pas de titres.";
async function connectSample(){
  SAMPLE=await BACKEND.cap("sample");
  const fab=document.getElementById("fab");if(fab)fab.hidden=!SAMPLE;
  if(location.hash==="#projectionniste")viewProj();
}
function siteSearch(q){
  const terms=norm(q).split(" ").filter(w=>w.length>3);
  if(!terms.length)return [];
  const docs=[];
  FILMS.forEach(f=>docs.push({t:"Film : "+f.t+" ("+f.a+"), de "+f.r+", "+paysNom(f.p)+". "+f.i.join(" "),k:norm(f.t+" "+(f.vo||"")+" "+f.r)}));
  CINEASTES.forEach(c=>docs.push({t:"Cinéaste : "+c.nom+" ("+c.vie+"). "+c.bio.join(" ")+" Anecdote : "+c.anecdote,k:norm(c.nom)}));
  COURTS.forEach(s=>docs.push({t:"Histoire : "+plain(s.titre)+". "+plain(s.slides.join(" ")),k:norm(s.titre)}));
  TECHS.forEach(t=>docs.push({t:"Technique : "+t.titre+". "+plain(t.texte.join(" "))+" Exemples : "+t.exemples.map(x=>x.t+" ("+x.a+") : "+x.d).join(" ; "),k:norm(t.titre)}));
  PROG.forEach(d=>docs.push({t:"Leçon : "+plain(d.titre)+". "+plain(d.texte.join(" ")),k:norm(d.titre)}));
  docs.forEach(d=>{const body=norm(d.t);d.s=terms.reduce((s,w)=>s+(d.k.includes(w)?4:0)+(body.includes(w)?1:0),0);});
  return docs.filter(d=>d.s>0).sort((a,b)=>b.s-a.s).slice(0,5).map(d=>plain(d.t).slice(0,900));
}
function answerHTML(t){
  return esc(t).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\[Site\]/g,'<span class="tag ok">Site</span>').replace(/\[À vérifier\]/g,'<span class="tag">À vérifier</span>').split(/\n{2,}/).map(p=>"<p>"+p.replace(/\n/g,"<br>")+"</p>").join("");
}
function viewProj(){
  setTab("moncine");
  const sugg=["Raconte-moi une anecdote sur le tournage d’Alien","Par quel film de Kurosawa commencer ?","Pourquoi Citizen Kane est-il si célèbre ?","Trois films chiliens à voir absolument ?","C’est quoi, la politique des auteurs ?"];
  const msgs=chatTurns.map(m=>'<div class="msg '+(m.role==="user"?"me":"bot")+'">'+(m.role==="user"?esc(m.content):answerHTML(m.content))+'</div>').join("");
  app().innerHTML=jTabs("pj")+pageHead("Le projectionniste","Pose ta question","Anecdotes, conseils, explications. Réponses écrites par Claude, à partir des contenus du site.")+
    '<details class="card how"><summary>Comment ça marche, et peut-on s’y fier ?</summary><ul class="clean"><li>Ta question est d’abord cherchée dans les contenus du site (fiches, histoires, leçons), qui ont été relus. Ces passages sont envoyés à Claude avec ta question.</li><li>Claude ne peut pas naviguer sur Internet depuis cette page : il complète avec ses connaissances générales.</li><li>Chaque information est marquée <span class="tag ok">Site</span> ou <span class="tag">À vérifier</span>, et la réponse se termine par des sources fiables à consulter.</li><li>Claude peut se tromper, surtout sur les détails et les films très récents. Vérifie avant de répéter une anecdote.</li><li>Chaque question utilise ton propre compte Claude. La première fois, la plateforme te demande ton accord.</li></ul></details>'+
    (SAMPLE?'<div class="chat" id="chat">'+(msgs||'<div class="sugg">'+sugg.map(s=>'<button class="mini" data-act="proj-sugg">'+esc(s)+'</button>').join("")+'</div>')+'</div>'+
    '<form class="guess" id="pform" autocomplete="off"><label for="pin" class="sr">Ta question</label><input id="pin" maxlength="500" placeholder="Ta question sur le cinéma…"'+(chatBusy?" disabled":"")+'><button class="btn primary" type="submit"'+(chatBusy?" disabled":"")+'>Demander</button>'+(chatBusy?'<button class="btn ghost" type="button" data-act="proj-stop">Arrêter</button>':'')+'</form>'+
    (chatTurns.length?'<button class="mini" data-act="proj-clear">Nouvelle conversation</button>':'')
    :'<div class="card"><p>Le projectionniste n’est pas disponible ici. Il fonctionne quand le site est ouvert depuis claude.ai, avec ton accord pour utiliser Claude.</p></div>');
  const f=document.getElementById("pform");
  if(f)f.addEventListener("submit",e=>{e.preventDefault();const v=document.getElementById("pin").value.trim();if(v)askProj(v);});
  const c=document.getElementById("chat");if(c)c.scrollTop=c.scrollHeight;
}
function askProj(q){
  if(!SAMPLE||chatBusy)return;
  chatBusy=true;
  chatTurns.push({role:"user",content:q});
  const extraits=siteSearch(q);
  const last="Extraits du site :\n"+(extraits.length?extraits.map((x,i)=>"("+(i+1)+") "+x).join("\n"):"(aucun extrait pertinent)")+"\n\nQuestion : "+q;
  const hist=chatTurns.slice(-9,-1).filter(m=>m.content&&m.content.trim()).map(m=>({role:m.role,content:m.content}));
  const input=[{role:"user",content:RULES}].concat(hist,[{role:"user",content:last}]);
  const bot={role:"assistant",content:""};chatTurns.push(bot);
  viewProj();
  const bubble=()=>{const els=document.querySelectorAll("#chat .msg.bot");return els[els.length-1];};
  const b=bubble();if(b)b.innerHTML='<p class="muted">Le projectionniste cherche dans ses bobines…</p>';
  chatCtl=new AbortController();
  SAMPLE(input,{signal:chatCtl.signal,cache:false,onText:({text})=>{bot.content=text;const el=bubble();if(el)el.innerHTML=answerHTML(text);const c=document.getElementById("chat");if(c)c.scrollTop=c.scrollHeight;}})
    .then(r=>{bot.content=r.text+(r.truncated?"\n\n(Réponse coupée : pose une question plus précise.)":"");})
    .catch(e=>{
      const code=e&&e.code;
      if(code==="not_granted"||code==="sampling_disabled"){SAMPLE=null;}
      bot.content=(e&&e.text?e.text+"\n\n":"")+(code==="cancelled"?"(Réponse interrompue.)":code==="rate_limited"?"Trop de questions d’un coup : réessaie dans un moment.":code==="refused"?"Je ne peux pas répondre à cette question. Essaie de la formuler autrement.":code==="not_granted"?"Tu n’as pas autorisé le site à utiliser Claude.":"La réponse n’a pas pu aboutir. Réessaie.");
    })
    .finally(()=>{chatBusy=false;chatCtl=null;if(location.hash==="#projectionniste")viewProj();});
}
ACTS["proj-sugg"]=el=>askProj(el.textContent);
ACTS["proj-stop"]=()=>{if(chatCtl)chatCtl.abort();};
ACTS["proj-clear"]=()=>{chatTurns=[];viewProj();};

ROUTES[""]=viewJournal;ROUTES.moncine=viewJournal;ROUTES.journal=viewJournal;ROUTES["journal-avoir"]=viewWatch;ROUTES["journal-stats"]=viewStats;ROUTES["journal-lb"]=viewLetterboxd;
ROUTES.filmdusoir=viewFilmDuSoir;ROUTES.collection=()=>viewCollection();ROUTES.projectionniste=viewProj;

/* Letterboxd automatique : la tâche du matin lit le flux RSS public (outils-lbx.js → cine/lbx), le site ajoute les entrées absentes */
function lbxNorm(p){p=String(p||"").trim().replace(/^.*letterboxd\.com\//i,"").replace(/\/.*$/,"").replace(/^@/,"");return /^[A-Za-z0-9_]{1,40}$/.test(p)?p:"";}
function lbxDoc(){return typeof CINE!=="undefined"&&CINE.docs.lbx&&CINE.docs.lbx.u?CINE.docs.lbx:null;}
let lbxTry=0;
function lbxSync(){
  const p=lbxNorm(S.prefs.lbx),d=lbxDoc();if(!p||!d)return;
  const L=d.u[p.toLowerCase()];if(!Array.isArray(L))return;
  if(typeof journalRefs==="undefined"||!journalRefs){if(lbxTry++<20)setTimeout(lbxSync,1500);return;}
  const done=new Set(S.prefs.lbxg||[]),before=done.size,byKey=new Map(JOURNAL.entries.map(e=>[jKey(e),e]));let n=0,ch=false;
  L.forEach(x=>{
    if(!x||!x.t||!x.g||done.has(x.g))return;done.add(x.g);
    const e={t:String(x.t).slice(0,200),a:+x.a||null,date:String(x.d||"").slice(0,10),r:+x.r||0,rw:!!x.rw,like:!!x.like,c:"",salle:false,lbx:String(x.g)};
    const old=byKey.get(jKey(e));
    if(old){if(e.like&&!old.like){old.like=true;ch=true;}if(e.r&&!old.r){old.r=e.r;ch=true;}return;}
    const f=findFilmByTitle(e.t,e.a);e.fid=f?f.id:null;e.id=jid();byKey.set(jKey(e),e);JOURNAL.entries.push(e);n++;
  });
  if(n||ch){JOURNAL.entries.sort((a,b)=>(b.date||"").localeCompare(a.date||""));saveJournal(true);if(typeof checkStamps==="function")checkStamps();}
  if(done.size!==before){S.prefs.lbxg=Array.from(done).slice(-400);save();}
  if(n){toast(n+" film"+(n>1?"s":"")+" ajouté"+(n>1?"s":"")+" depuis Letterboxd");if(/^#(journal|moncine|$)/.test(location.hash||"#")&&!quizRun)softRoute();}
}
function lbxCard(){
  const p=lbxNorm(S.prefs.lbx),d=lbxDoc(),L=p&&d?d.u[p.toLowerCase()]:null;
  const st=!p?"Pas encore relié.":!d?"En attente du premier passage (chaque matin vers 7 h 30).":Array.isArray(L)?"Relié à "+esc(p)+" · flux lu le "+frDate(d.maj)+" ("+L.length+" entrées récentes).":"Relié à "+esc(p)+" : le flux sera lu au prochain passage du matin.";
  const pubTx=typeof PUBLIC_COPY!=="undefined"&&PUBLIC_COPY?'<p class="note">Sur ce site public : la lecture se fait une fois par jour (vers 6 h 45), pas en temps réel, et seulement pour les pseudos inscrits au relais ('+(typeof RELAIS_PRET!=="undefined"&&RELAIS_PRET?"bouton ci-dessous":"pour l’instant, demande l’inscription à labobinettedujour@gmail.com")+'). Le pseudo et les dernières entrées du flux public (titre, année, date, note, cœur) sont alors visibles dans un fichier public.</p>'+(typeof lbxRelaisHTML==="function"?lbxRelaisHTML():""):'';
  return '<section class="card lbx-card" style="margin:0 0 16px"><p class="eyebrow">Synchronisation automatique</p>'+pubTx+
    '<p>Chaque matin, le site lit ton flux public Letterboxd (tes ~50 dernières entrées de journal) et ajoute à ton journal les films qui n’y sont pas encore, avec la date, la note, le revisionnage et le cœur. Aucun mot de passe : seulement ton pseudo. Ton journal Letterboxd doit être public, et ton profil visible des amis sur ce site pour que la tâche trouve ton pseudo.</p>'+
    '<div class="row"><label class="sr" for="lbx-in">Pseudo Letterboxd</label><input id="lbx-in" type="text" value="'+esc(p)+'" placeholder="Pseudo Letterboxd (ex. dans letterboxd.com/pseudo/)" autocomplete="off" style="flex:1;min-width:200px"><button class="btn" data-act="lbx-save">Enregistrer</button></div>'+
    '<p class="note">'+st+' Pour l’historique complet, garde l’import par fichier ci-dessous.</p></section>';
}
ACTS["lbx-save"]=()=>{const el=document.getElementById("lbx-in");const raw=el?el.value:"";const p=lbxNorm(raw);if(raw.trim()&&!p){toast("Pseudo invalide : lettres, chiffres et _ seulement");return;}S.prefs.lbx=p;save();lbxTry=0;lbxSync();toast(p?"Letterboxd relié : "+p:"Synchronisation Letterboxd retirée");viewLetterboxd();};
