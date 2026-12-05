"use strict";
/* ===================== Critique : presse, indépendants, vidéos d’analyse (v55) =====================
   Données : critiques.json (outils-critiques.js + outils-critiques-build.js, non publiés)
     s : semaines de sorties [{d, f:[{a (id AlloCiné), t, vo, r, g, y, d, rep, fid, tm, p, b, ov, m, n, o:[[journal, étoiles, critique, lien, avis]]}]}]
     c : films du site {fid:{a, m, n, o:[[journal, étoiles, critique, lien]]}}
     b : avis de la Bobine {fid: texte}
   Les documents db cine/critiques-AAAA-MM-JJ ({maj, d, f}) remplacent la semaine d du fichier s’ils sont plus récents (tâche du mercredi) ; on garde les 5 dernières semaines.
   On ne garde jamais le texte des critiques : seulement la note, le nom du critique, le lien et un avis reformulé. */
const CRIT={d:null,loading:false};
/* ---------- note des spectateurs AlloCiné (spectateurs.json : outils-spectateurs.js ; nombres seulement, jamais de texte d’avis) ----------
   f : {idAlloCiné : {n note /5, c nombre de notes, k nombre de critiques, r [5★..0★], u date du relevé}}. Le document db cine/sp (même forme) a priorité sur le fichier. */
const SPEC={d:null,loading:false,tried:false};
function spLoad(){
  try{
    if(SPEC.d||SPEC.loading||SPEC.tried)return;
    SPEC.loading=true;
    fetch("spectateurs.json").then(r=>r.ok?r.json():null).then(j=>{if(j&&j.f&&typeof j.f==="object"){SPEC.d=j;if(/^#(critique|film-|journal-stats)/.test(location.hash))softRoute();}})
      .catch(()=>{}).finally(()=>{SPEC.loading=false;SPEC.tried=true;});
  }catch(e){}
}
function spOf(a){
  try{
    if(!a)return null;
    const D=typeof CINE!=="undefined"&&CINE.docs&&CINE.docs.sp,S=D&&D.f?D:SPEC.d;
    const e=S&&S.f?S.f[String(a)]:null;
    return e&&typeof e.n==="number"&&e.c>0?e:null;
  }catch(err){return null;}
}
/* alias pour la page Statistiques (moncine.js) : note spectateurs /5 d’une fiche de films.json, ou null */
function specLoad(){spLoad();}
function specOf(fiche){
  try{
    if(!fiche||!CRIT.d||!CRIT.d.c)return null;
    const c=CRIT.d.c[fiche.id],e=c?spOf(c.a):null;
    return e?e.n:null;
  }catch(err){return null;}
}
function spFr(v){return String(v).replace(".",",");}
function spInt(v){return String(v||0).replace(/\B(?=(\d{3})+(?!\d))/g," ");}
/* petit indicateur pour les cartes et les bandeaux */
function spBadge(a){
  const e=spOf(a);if(!e)return "";
  return '<span class="sp-mini" title="Note des spectateurs AlloCiné ('+spInt(e.c)+' notes)"><span class="sp-lab">Spectateurs</span> <b>'+spFr(e.n)+'</b></span>';
}
/* bloc complet de la fiche critique */
function spBlock(a){
  const e=spOf(a);if(!e)return "";
  const r=Array.isArray(e.r)&&e.r.length===6?e.r:null,mx=r?Math.max.apply(null,r.concat([1])):1;
  const lab=["5 étoiles","4 étoiles","3 étoiles","2 étoiles","1 étoile","0 étoile"];
  const sum="Répartition des critiques spectateurs : "+(r?r.map((v,i)=>lab[i]+" "+v).join(", "):"indisponible");
  return '<aside class="sp-box" aria-label="Spectateurs AlloCiné"><div class="sp-head"><p class="sp-ttl">Spectateurs AlloCiné</p>'+
    '<p class="sp-note"><b>'+spFr(e.n)+'</b><span> / 5</span></p><p class="sp-cnt">'+spInt(e.c)+' note'+(e.c>1?'s':'')+(e.k?' · '+spInt(e.k)+' critique'+(e.k>1?'s':''):'')+'</p></div>'+
    (r&&r.some(v=>v>0)?'<div class="sp-dist" role="img" aria-label="'+esc(sum)+'">'+r.map((v,i)=>'<div class="sp-row" aria-hidden="true"><span class="sp-st">'+(5-i)+' ★</span><span class="sp-bar"><i style="width:'+Math.round(v/mx*100)+'%"></i></span><span class="sp-nb">'+v+'</span></div>').join("")+'</div>':'')+
    '<a class="sp-lien" href="https://www.allocine.fr/film/fichefilm-'+(+a)+'/critiques/spectateurs/" target="_blank" rel="noopener">Lire les avis sur AlloCiné ↗</a></aside>';
}
function critLoad(){
  spLoad();
  vidsLoad();
  if(CRIT.d||CRIT.loading)return;CRIT.loading=true;
  fetch("critiques.json").then(r=>r.ok?r.json():null).then(j=>{if(j){CRIT.d=j;critIndex();}if(/^#(critique|bandes-annonces)/.test(location.hash))softRoute();})
    .catch(e=>console.warn("Critiques",e)).finally(()=>{CRIT.loading=false;});
}
function critWeeks(){
  const d=CRIT.d;if(!d)return [];
  const W={};(d.s||[]).forEach(w=>{W[w.d]={w:w,maj:d.maj};});
  const D=typeof CINE!=="undefined"&&CINE.docs||{};
  Object.keys(D).forEach(k=>{const x=D[k];if(!/^critiques-\d{4}-\d\d-\d\d$/.test(k)||!x||!Array.isArray(x.f))return;const p=W[x.d];if(!p||(x.maj||"")>=p.maj)W[x.d]={w:{d:x.d,f:x.f},maj:x.maj||""};});
  return Object.keys(W).sort().slice(-5).map(k=>W[k].w);
}
DBREADY.push(db=>{try{db.collection("cine").onSnapshot(()=>{setTimeout(()=>{if(/^#critique/.test(location.hash)&&CRIT.d&&!document.activeElement.closest("input"))softRoute();},0);},()=>{});}catch(e){}});

/* ---------- vidéos YouTube (videos.json : outils-videos.js, API officielle ; jamais de miniature) ----------
   v : {idFilm | "s"+idAlloCiné : [[idVidéo, titre, chaîne, durée s, vues, date]]} ; ch : noms des chaînes ; last : 3 dernières vidéos par chaîne ; ba : {titre normalisé : clé YouTube} (TMDB).
   Le document db cine/videos-sorties ({maj, v}) remplace les sorties s’il est plus récent (tâche du mercredi). */
const VIDS={d:null,loading:false};
G.ytNo=1; /* claude.ai interdit les lecteurs YouTube (CSP, constaté le 23/11) : liens seulement, chapitres = liens &t= */
function vidsLoad(){
  if(VIDS.d||VIDS.loading)return;VIDS.loading=true;
  fetch("videos.json").then(r=>r.ok?r.json():null).then(j=>{if(j){VIDS.d=j;if(/^#(critique|bandes-annonces|sorties)/.test(location.hash)&&!(document.activeElement&&document.activeElement.closest("input")))softRoute();}})
    .catch(e=>console.warn("Vidéos",e)).finally(()=>{VIDS.loading=false;});
}
function vidsDb(){const D=typeof CINE!=="undefined"&&CINE.docs||{};return D["videos-sorties"]||null;}
function cVids(F){
  const d=VIDS.d,X=vidsDb();if(!d&&!X)return [];
  const V=(d&&d.v)||{},k1=F.f?F.f.id:null,k2=F.x&&F.x.a?"s"+F.x.a:null;
  let L=(k1&&V[k1])||(k2&&V[k2])||[];
  if(X&&X.v&&k2&&Array.isArray(X.v[k2])&&(!d||(X.maj||"")>=(d.maj||"")))L=X.v[k2];
  return L.filter(x=>Array.isArray(x)&&/^[\w-]{6,15}$/.test(x[0]));
}
const baKey=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/&/g," et ").replace(/[^a-z0-9]+/g," ").trim();
function vDur(s){if(!s)return "";const h=Math.floor(s/3600),m=Math.round(s%3600/60);return h?h+" h "+pad(m):m+" min";}
function vVues(n){if(!n)return "";return (n>=1e6?String(Math.round(n/1e5)/10).replace(".",",")+" M":n>=1e3?Math.round(n/1e3)+" k":String(n))+" vues";}
function vCh(h){const v=typeof VOIX!=="undefined"&&VOIX.find(x=>x.h===h);return v?v.n:((VIDS.d&&VIDS.d.ch||{})[h]||h);}
function ytW(id){return "https://www.youtube.com/watch?v="+id;}
function vTime(s){const h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;return (h?h+":"+pad(m):m)+":"+pad(r);}
/* x[6] (facultatif) : {c:[[secondes,titre]] chapitres, s:1 sous-titres disponibles, l:langue audio si pas français, n:1 lecteur interdit} */
function vTags(x){const e=x[6]||{},t=[];if(e.l)t.push(e.s?"VO · sous-titres":"VO");if(x[3]&&x[3]<600)t.push("format court");return t;}
function vChaps(x){const e=x[6]||{},c=e.c;if(!c||c.length<3)return "";const id=x[0];
  return '<details class="cvid-c"><summary>Chapitres ('+c.length+')</summary><ul>'+c.map(k=>'<li>'+(G.ytNo||e.n?'<a href="'+ytW(id)+'&t='+k[0]+'s" target="_blank" rel="noopener"><span class="mono">'+vTime(k[0])+'</span> '+esc(k[1])+' ↗</a>':'<button class="cchap" data-act="c-play" data-v="'+esc(id)+'" data-t="'+k[0]+'"><span class="mono">'+vTime(k[0])+'</span> '+esc(k[1])+'</button>')+'</li>').join("")+'</ul></details>';}
function vItem(x,noCh){const e=x[6]||{};return '<li class="cvid"><div class="cvid-t"><a href="'+ytW(x[0])+'" target="_blank" rel="noopener">'+esc(x[1])+' ↗</a><p class="mono muted">'+[noCh?"":vCh(x[2]),vDur(x[3]),vVues(x[4]),x[5]?frDate(x[5]):""].concat(vTags(x)).filter(Boolean).map(esc).join(" · ")+'</p></div>'+(G.ytNo||e.n?'':'<button class="mini" data-act="c-play" data-v="'+esc(x[0])+'">▶ Regarder ici</button>')+'<div class="cvid-p" id="cvp-'+esc(x[0])+'"></div>'+vChaps(x)+'</li>';}
function vPlay(id){return "https://www.youtube.com/playlist?list="+id;}
function cPlFilm(F){const P=(VIDS.d&&VIDS.d.pf&&F.f&&VIDS.d.pf[F.f.id])||[];if(!P.length)return "";
  return '<p class="cc-vid"><span class="mono muted">Playlists :</span> '+P.filter(p=>/^[\w-]{10,50}$/.test(p[0])).map(p=>'<a href="'+vPlay(p[0])+'" target="_blank" rel="noopener">'+esc(p[1])+' <small>'+esc(vCh(p[2]))+' · '+p[3]+' vidéos</small> ↗</a>').join(" · ")+'</p>';}
function cVidsSec(F){
  const L=cVids(F);if(!L.length)return "";
  return '<section class="card cvids"><div class="ch-h"><p class="eyebrow">Les vidéos</p><span class="muted mono">'+L.length+' vidéo'+(L.length>1?"s":"")+'</span></div><ul class="cvidl">'+L.map(x=>vItem(x)).join("")+'</ul>'+cPlFilm(F)+'<p class="note">Critiques et analyses choisies dans des chaînes reconnues, via l’API officielle de YouTube (titre, chaîne, durée, vues, date). Le lecteur ne se charge que si tu cliques.</p></section>';
}
function cVidLine(F){
  const L=cVids(F);if(!L.length)return "";const seen=new Set(),k=L.filter(x=>!seen.has(x[2])&&seen.add(x[2])).slice(0,3);
  return '<p class="cc-vid"><span class="mono muted">En vidéo :</span> '+k.map(x=>'<a href="'+ytW(x[0])+'" target="_blank" rel="noopener" title="'+esc(x[1])+'">'+esc(vCh(x[2]))+(x[3]?' <small>'+esc(vDur(x[3]))+'</small>':'')+' ↗</a>').join(" · ")+'</p>';
}
ACTS["c-play"]=el=>{
  const id=el.dataset.v;if(!/^[\w-]{6,15}$/.test(id))return;const box=document.getElementById("cvp-"+id);if(!box)return;
  const t=Math.max(0,Math.floor(+el.dataset.t||0)),main=box.parentNode.querySelector('button.mini[data-act="c-play"]');
  if(box.firstChild&&el.dataset.t===undefined){box.innerHTML="";if(main)main.textContent="▶ Regarder ici";return;}
  box.innerHTML='<div class="cvid-f"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'+(t?'&start='+t:'')+'" title="Lecteur YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><p class="muted cvid-fb">Rien ne s’affiche ? <a href="'+ytW(id)+'" target="_blank" rel="noopener">Ouvre la vidéo sur YouTube ↗</a></p>';
  (main||el).textContent="Fermer le lecteur";
};
document.addEventListener("securitypolicyviolation",e=>{if(/youtube/.test(e.blockedURI||"")){G.ytNo=1;document.querySelectorAll(".cvid-f").forEach(n=>n.remove());document.querySelectorAll('[data-act="c-play"]').forEach(n=>n.remove());}});

/* ---------- journaux ---------- */
const cslug=s=>norm(s).replace(/ /g,"-");
const JOURNAUX={
  "le-monde":{n:"Le Monde",k:"Quotidien",u:"https://www.lemonde.fr/cinema/",d:"Le quotidien de référence, fondé en 1944. Critique exigeante et argumentée, attentive au cinéma d’auteur comme aux grands films populaires."},
  "telerama":{n:"Télérama",k:"Hebdomadaire culturel",u:"https://www.telerama.fr/cinema",d:"L’hebdo culturel le plus lu par les cinéphiles. Célèbre pour son petit bonhomme qui applaudit ou qui dort, et pour ses « pour / contre »."},
  "liberation":{n:"Libération",k:"Quotidien",u:"https://www.liberation.fr/culture/cinema/",d:"Fondé en 1973. Une plume libre, souvent à rebours du consensus, capable d’éreinter un succès comme de défendre un film oublié."},
  "cahiers-du-cinema":{n:"Cahiers du Cinéma",k:"Revue mensuelle",u:"https://www.cahiersducinema.com/",d:"La revue fondée en 1951, berceau de la Nouvelle Vague (Truffaut, Godard, Rohmer y écrivaient). Un regard théorique, sévère et passionné."},
  "positif":{n:"Positif",k:"Revue mensuelle",u:"https://www.revue-positif.net/",d:"La grande rivale des Cahiers, née en 1952 à Lyon. Érudite, ouverte sur le monde, fidèle aux grands auteurs."},
  "les-inrockuptibles":{n:"Les Inrockuptibles",k:"Magazine culturel",u:"https://www.lesinrocks.com/cinema/",d:"Né du rock en 1986. Une critique pop et engagée, qui aime les découvertes et n’hésite pas à trancher."},
  "premiere":{n:"Première",k:"Magazine de cinéma",u:"https://www.premiere.fr/",d:"Le magazine grand public du cinéma depuis 1976 : sorties, tournages, entretiens. Plus proche du goût des spectateurs."},
  "l-obs":{n:"L’Obs",k:"Hebdomadaire",u:"https://www.nouvelobs.com/cinema/",d:"L’ancien Nouvel Observateur. Des critiques souvent tranchées, avec un goût pour le cinéma d’auteur."},
  "le-figaro":{n:"Le Figaro",k:"Quotidien",u:"https://www.lefigaro.fr/cinema",d:"Le plus ancien quotidien français (1826). Critique classique, sensible aux grands récits et aux acteurs."},
  "le-parisien":{n:"Le Parisien",k:"Quotidien",u:"https://www.leparisien.fr/culture-loisirs/cinema/",d:"Le quotidien populaire d’Île-de-France. Avis courts et directs, pensés pour le spectateur qui choisit sa séance."},
  "le-journal-du-dimanche":{n:"Le Journal du Dimanche",k:"Hebdomadaire",u:"https://www.lejdd.fr/",d:"Le journal du dimanche matin, avec une page cinéma dense chaque semaine."},
  "la-croix":{n:"La Croix",k:"Quotidien",u:"https://www.la-croix.com/culture/cinema",d:"Quotidien attentif aux questions morales et humaines que posent les films."},
  "l-humanite":{n:"L’Humanité",k:"Quotidien",u:"https://www.humanite.fr/",d:"Le quotidien de gauche, attentif au cinéma social et politique."},
  "le-point":{n:"Le Point",k:"Hebdomadaire",u:"https://www.lepoint.fr/culture/",d:"Hebdo d’actualité aux critiques souvent incisives."},
  "paris-match":{n:"Paris Match",k:"Hebdomadaire",u:"https://www.parismatch.com/culture/cinema",d:"Le magazine des stars, qui suit de près les sorties et les tournages."},
  "les-echos":{n:"Les Echos",k:"Quotidien",u:"https://www.lesechos.fr/weekend/cinema-series",d:"Le quotidien économique, avec une critique cinéma soignée."},
  "ouest-france":{n:"Ouest France",k:"Quotidien régional",u:"https://www.ouest-france.fr/culture/cinema/",d:"Premier quotidien français par la diffusion, avec une rubrique cinéma très suivie."},
  "la-voix-du-nord":{n:"La Voix du Nord",k:"Quotidien régional",u:"https://www.lavoixdunord.fr/",d:"Le quotidien de Lille et de la région : l’avis de ton coin."},
  "20-minutes":{n:"20 Minutes",k:"Quotidien",u:"https://www.20minutes.fr/arts-stars/cinema/",d:"Avis rapides et enthousiastes, souvent les premiers publiés."},
  "franceinfo-culture":{n:"Franceinfo Culture",k:"Service public",u:"https://www.francetvinfo.fr/culture/cinema/",d:"La rubrique culture du service public : critiques claires et accessibles."},
  "les-fiches-du-cinema":{n:"Les Fiches du Cinéma",k:"Revue associative",u:"https://www.fichesducinema.com/",d:"Une fiche pour chaque film qui sort en France, depuis 1934. Un regard sérieux et sans esbroufe."},
  "l-express":{n:"L’Express",k:"Hebdomadaire",u:"https://www.lexpress.fr/culture/cinema/",d:"Hebdo d’actualité, archives de critiques riches sur les classiques."},
  "critikat-com":{n:"Critikat",k:"Revue indépendante en ligne",u:"https://www.critikat.com/",d:"Revue en ligne gratuite et indépendante, très exigeante. Souvent la voix la plus sévère, toujours argumentée.",ind:1},
  "ecran-large":{n:"Écran Large",k:"Site indépendant",u:"https://www.ecranlarge.com/",d:"Le site des fans de cinéma de genre et de blockbusters, avec un franc-parler revendiqué.",ind:1},
  "avoir-alire-com":{n:"aVoir-aLire",k:"Site culturel",u:"https://www.avoir-alire.com/",d:"Site culturel bénévole, qui critique presque toutes les sorties et entretient une rubrique films cultes.",ind:1},
  "abus-de-cine":{n:"Abus de Ciné",k:"Site indépendant",u:"https://www.abusdecine.com/",d:"Site de critiques présent sur de nombreux festivals, avec parfois un « pour » et un « contre ».",ind:1},
  "bande-a-part":{n:"Bande à part",k:"Magazine en ligne",u:"https://www.bande-a-part.fr/",d:"Magazine de cinéma en ligne : critiques, portraits et entretiens passionnés.",ind:1},
  "culturopoing-com":{n:"Culturopoing",k:"Webzine indépendant",u:"https://www.culturopoing.com/",d:"Webzine culturel indépendant, curieux des films singuliers et du cinéma de patrimoine.",ind:1},
  "cinemateaser":{n:"CinemaTeaser",k:"Magazine",u:"https://cinemateaser.com/",d:"Magazine de cinéma qui aime le genre et le cinéma populaire bien fait.",ind:1},
  "so-film":{n:"So Film",k:"Magazine",u:"https://www.sofilm.fr/",d:"Magazine au ton décalé, plein de récits de tournage et d’enquêtes.",ind:1},
  "la-septieme-obsession":{n:"La Septième Obsession",k:"Revue",u:"",d:"Revue de cinéma qui privilégie les longs dossiers sur les cinéastes.",ind:1},
  "mad-movies":{n:"Mad Movies",k:"Magazine de genre",u:"https://www.mad-movies.com/",d:"La bible française du fantastique, de l’horreur et de l’action depuis les années 70.",ind:1},
  "chronic-art-com":{n:"Chronic’art",k:"Magazine (archives)",u:"https://www.chronicart.com/",d:"Magazine culturel des années 2000, aux critiques souvent audacieuses.",ind:1},
  "rolling-stone":{n:"Rolling Stone",k:"Magazine",u:"https://www.rollingstone.fr/",d:"L’édition française du magazine musical, avec une rubrique cinéma pop."},
  "konbini":{n:"Konbini",k:"Média en ligne",u:"https://www.konbini.com/",d:"Média des jeunes adultes, connu pour ses formats vidéo avec les stars."},
  "le-journal-du-geek":{n:"Le Journal du Geek",k:"Site",u:"https://www.journaldugeek.com/",d:"Site tech et pop culture, attentif aux blockbusters et à la science-fiction.",ind:1}
};
function jrnInfo(name){const k=cslug(name);return Object.assign({n:name,k:"",u:"",d:""},JOURNAUX[k]||{},{slug:k});}
const JRN_TOP=["le-monde","telerama","liberation","cahiers-du-cinema","positif","les-inrockuptibles","premiere","l-obs","le-figaro","le-parisien","critikat-com","ecran-large"];

/* ---------- index : par journal, par film ---------- */
const CIDX={j:{},films:[]};
function critIndex(){
  CIDX.j={};CIDX.films=[];
  const add=(film,o)=>{const k=cslug(o[0]);const j=CIDX.j[k]||(CIDX.j[k]={n:o[0],slug:k,rev:[]});j.rev.push({f:film,s:o[1],c:o[2],u:o[3],v:o[4]});};
  critWeeks().forEach(w=>(w.f||[]).forEach(x=>{const film={key:String(x.a),t:x.t,a:x.y,x:x,w:w.d};CIDX.films.push(film);(x.o||[]).forEach(o=>add(film,o));}));
  const c=CRIT.d.c||{};Object.keys(c).forEach(id=>{const f=filmById(id);if(!f)return;const film={key:id,t:f.t,a:f.a,f:f,x:c[id]};CIDX.films.push(film);(c[id].o||[]).forEach(o=>add(film,o));});
  Object.values(CIDX.j).forEach(j=>{const v=j.rev.map(r=>r.s).filter(s=>s!=null);j.m=v.length?v.reduce((a,b)=>a+b,0)/v.length:null;j.nv=v.length;});
}
function critFilm(key){
  if(!CRIT.d)return null;key=String(key);
  for(const w of critWeeks())for(const x of (w.f||[]))if(String(x.a)===key||(x.fid&&x.fid===key&&!CRIT.d.c[key]))return {key:String(x.a),x:x,w:w.d,f:x.fid?filmById(x.fid):null,sortie:1};
  const c=CRIT.d.c[key],f=filmById(key);
  if(f)return {key:key,x:c||{o:[],n:0},f:f};
  return null;
}
function critOf(f){return f&&CRIT.d&&CRIT.d.c?CRIT.d.c[f.id]:null;}

/* ---------- petits éléments ---------- */
function cStars(n){if(n==null)return '<span class="muted">–</span>';const full=Math.floor(n),half=n-full>=.5;let s="";for(let i=1;i<=5;i++)s+=i<=full?'<i class="on">★</i>':(i===full+1&&half?'<i class="hf">★</i>':'<i>★</i>');return '<span class="cstars" aria-label="'+String(n).replace(".",",")+' sur 5">'+s+'</span>';}
function cNote(m,n,big){if(m==null)return '<span class="cnote none'+(big?" big":"")+'">Critiques<br>à venir</span>';const c=m>=4?"hi":m>=3?"mid":"lo";return '<span class="cnote '+c+(big?" big":"")+'"><b>'+String(Math.round(m*10)/10).replace(".",",")+'</b><small>'+n+' '+(n>1?"critiques":"critique")+'</small></span>';}
function cDist(o){const c=[0,0,0,0,0,0];(o||[]).forEach(x=>{if(x[1]!=null)c[Math.round(x[1])]++;});const t=c.reduce((a,b)=>a+b,0)||1;
  return '<div class="cdist" aria-hidden="true">'+[5,4,3,2,1,0].map(i=>c[i]?'<span class="s'+i+'" style="flex:'+c[i]+'" title="'+c[i]+' × '+i+' ★"></span>':'').join("")+'</div><p class="cdist-l mono muted">'+[5,4,3,2,1].map(i=>c[i]?i+'★ '+c[i]:'').filter(Boolean).join(" · ")+(c[0]?' · 0★ '+c[0]:'')+'</p>';}
function cHref(key){return "#critique-f-"+encodeURIComponent(key);}
function cPoster(F){
  if(F.f)return poster(F.f);
  const x=F.x||{};return '<a class="poster'+(x.p?" real":"")+'" href="'+cHref(F.key)+'" style="'+grad(hashKey(x.t||""))+'" aria-label="'+esc(x.t)+'">'+(x.p?'<img loading="lazy" decoding="async" src="'+esc(x.p)+'" alt="" loading="lazy">':'<span class="po-motif">'+esc((x.g||"").split(",")[0])+'</span>')+'<span class="po-t">'+esc(x.t)+'</span><span class="po-y">'+(x.y||"")+'</span></a>';
}
function cTitle(F){return F.f?F.f.t:F.x.t;}
function cYear(F){return F.f?F.f.a:F.x.y;}
function cDir(F){return F.f?F.f.r:F.x.r;}
function cTabs(cur){
  const L=[["critique","À la une"],["critique-sorties","À l’affiche"],["critique-pour-toi","Pour toi"],["critique-journaux","Les journaux"],["critique-independants","Indépendants"],["critique-videos","Vidéos et analyses"]];
  return '<nav class="subtabs ctabs">'+L.map(l=>'<a href="#'+l[0]+'" class="'+(cur===l[0]?"on":"")+'">'+l[1]+'</a>').join("")+'</nav>';
}
function cWait(cur,title){setTab("critique");critLoad();app().innerHTML=cTabs(cur)+pageHead("Critique",title,"")+'<div class="card"><p class="muted">Chargement de la revue de presse…</p></div>';}
function cSrc(){const d=CRIT.d;return '<p class="note">Notes et liens : critiques presse relevées sur <a href="https://www.allocine.fr/" target="_blank" rel="noopener">AlloCiné</a> (mise à jour du '+frDate(d.maj)+'). Les avis en une ligne sont reformulés par la Bobine : lis la critique complète sur le site du journal. Affiches : TMDB.</p>';}

/* ---------- le journal de l’utilisateur ---------- */
function cMine(){
  const E=(typeof JOURNAL!=="undefined"?JOURNAL.entries:[])||[],byId={},byT={};
  E.forEach(e=>{const f=typeof jFilmOf==="function"?jFilmOf(e):null;const r=+e.r||0;const k=f&&!f.x?f.id:null;
    const rec={r:r,like:!!e.like};
    if(k){const p=byId[k];if(!p||r)byId[k]=rec;}
    const tk=norm(e.t)+"|"+(+e.a||0);const p2=byT[tk];if(!p2||r)byT[tk]=rec;});
  return {byId:byId,byT:byT,n:E.length};
}
function cSeen(M,F){if(F.f&&M.byId[F.f.id])return M.byId[F.f.id];const t=norm(cTitle(F)),y=+cYear(F)||0;return M.byT[t+"|"+y]||M.byT[t+"|"+(y-1)]||M.byT[t+"|"+(y+1)]||null;}
function cCommun(a){return '<ul class="clean cjl">'+a.com.slice().sort((p,q)=>Math.abs(q.me-q.j)-Math.abs(p.me-p.j)).map(c=>'<li><a href="'+cHref(c.k)+'"><em>'+esc(c.t)+'</em></a> <span class="muted">toi</span> '+stars(c.me)+' <span class="muted">· lui</span> '+cStars(c.j)+'</li>').join("")+'</ul>';}
function cAffinity(M){
  const out=[];
  Object.values(CIDX.j).forEach(j=>{
    let n=0,sum=0;const seenK=new Set(),com=[];
    j.rev.forEach(r=>{if(r.s==null||seenK.has(r.f.key))return;const me=cSeen(M,r.f);if(!me||!me.r)return;seenK.add(r.f.key);n++;sum+=Math.abs(me.r-r.s);com.push({k:r.f.key,t:r.f.t,me:me.r,j:r.s});});
    if(n>=3)out.push({j:j,n:n,com:com,mad:sum/n,pct:Math.max(0,Math.round(100-sum/n*25))});
  });
  return out.sort((a,b)=>b.pct-a.pct||b.n-a.n);
}

/* ---------- recommandations : films cultes non vus ---------- */
function cRecos(M){
  const loved=[];FILMS.forEach(f=>{const me=M.byId[f.id];if(me&&(me.like||me.r>=4))loved.push(f);});
  const byR={},byG={},byP={};loved.forEach(f=>{byR[f.r]=(byR[f.r]||0)+1;byG[f.g]=(byG[f.g]||0)+1;byP[f.p]=(byP[f.p]||0)+1;(f.m||[]).forEach(m=>{byG["m:"+m]=(byG["m:"+m]||0)+1;});});
  const watch=new Set(((typeof JOURNAL!=="undefined"&&JOURNAL.watch)||[]).map(w=>norm(w.t)));
  const res=[];
  FILMS.forEach(f=>{
    if(M.byId[f.id]||M.byT[norm(f.t)+"|"+f.a])return;
    const c=critOf(f),m=c&&c.m!=null?c.m:3.6;
    let sc=(m-3)*2+(f.leg?1:0),why=null,src=null;
    if(byR[f.r]){sc+=3+byR[f.r];why="du même cinéaste que";src=loved.find(x=>x.r===f.r);}
    else if(byG[f.g]){sc+=Math.min(3,byG[f.g])*.8;why="dans la veine de";src=loved.find(x=>x.g===f.g);}
    (f.m||[]).forEach(mm=>{if(byG["m:"+mm])sc+=.35;});
    if(byP[f.p]){sc+=Math.min(2,byP[f.p])*.3;if(!why){why="du même horizon que";src=loved.find(x=>x.p===f.p);}}
    if(watch.has(norm(f.t)))sc+=1.5;
    res.push({f:f,c:c,sc:sc,why:why,src:src,wl:watch.has(norm(f.t))});
  });
  return {loved:loved.length,list:res.sort((a,b)=>b.sc-a.sc)};
}

/* ---------- carte film (listes) ---------- */
function cCard(F,opt){
  opt=opt||{};const x=F.x||{},o=(x.o||[]).slice().sort((a,b)=>(b[1]==null?-1:b[1])-(a[1]==null?-1:a[1]));
  const top=JRN_TOP.map(k=>o.find(r=>cslug(r[0])===k)).filter(Boolean).slice(0,4);
  const meta=[cYear(F),cDir(F),F.f?F.f.g:(x.g||"").split(",")[0],x.d?Math.floor(x.d/60)+" h "+pad(x.d%60):(F.f?Math.floor(F.f.d/60)+" h "+pad(F.f.d%60):"")].filter(Boolean).map(esc).join(" · ");
  return '<article class="ccard">'+cPoster(F)+'<div class="cc-tx"><div class="cc-h"><h3><a href="'+cHref(F.key)+'">'+esc(cTitle(F))+'</a>'+(x.rep?' <span class="tag">reprise</span>':'')+'</h3>'+cNote(x.m,x.n)+spBadge(x.a)+'</div>'+
    '<p class="mono muted cc-meta">'+meta+'</p>'+(opt.why?'<p class="rc-why">'+opt.why+'</p>':'')+
    (top.length?'<ul class="cc-top">'+top.map(r=>'<li><span>'+esc(jrnInfo(r[0]).n)+'</span>'+cStars(r[1])+'</li>').join("")+'</ul>':(x.n?'':'<p class="muted cc-wait">Les critiques arrivent le jour de la sortie.</p>'))+
    (opt.bob&&CRIT.d.b[F.key]?'<p class="cc-bob">'+esc(CRIT.d.b[F.key])+'</p>':'')+cVidLine(F)+
    '<div class="row"><a class="mini" href="'+cHref(F.key)+'">Toutes les critiques</a>'+watchBtn(cTitle(F),cYear(F))+'</div></div></article>';
}

/* ---------- À la une ---------- */
function viewCritique(){
  if(!CRIT.d)return cWait("critique","La critique");
  setTab("critique");critIndex();
  const W=critWeeks(),cur=W.filter(w=>w.f.some(x=>x.n)).slice(-2),M=cMine();
  const all=[];cur.forEach(w=>w.f.forEach(x=>{if(x.n>=5&&!x.rep)all.push({key:String(x.a),x:x,w:w.d,f:x.fid?filmById(x.fid):null});}));
  const best=all.slice().sort((a,b)=>b.x.m-a.x.m).slice(0,4);
  const sd=F=>{const v=F.x.o.map(o=>o[1]).filter(s=>s!=null);const m=v.reduce((a,b)=>a+b,0)/v.length;return Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/v.length);};
  const duel=all.slice().sort((a,b)=>sd(b)-sd(a))[0];
  const next=W.find(w=>w.f.length&&!w.f.some(x=>x.n&&!x.rep));
  const R=cRecos(M).list.slice(0,3),A=cAffinity(M);
  let h=cTabs("critique")+pageHead("Critique","La critique","Ce qui se dit sur les sorties de la semaine, les classiques pour toi et les voix indépendantes.");
  h+='<section class="card"><div class="ch-h"><p class="eyebrow">Les mieux reçus en salles</p><a class="mini" href="#critique-sorties">Toutes les sorties</a></div><ul class="clean">'+best.slice(0,3).map(F=>'<li><a href="'+cHref(F.key)+'"><em>'+esc(F.x.t)+'</em></a> '+cStars(Math.round(F.x.m*2)/2)+' <span class="muted">'+String(Math.round(F.x.m*10)/10).replace(".",",")+' sur '+F.x.n+' critiques</span></li>').join("")+'</ul></section>';
  if(duel){const o=duel.x.o.filter(r=>r[1]!=null).sort((a,b)=>b[1]-a[1]),hi=o[0],lo=o[o.length-1];
    h+='<section class="card cduel"><p class="eyebrow">Le film qui divise</p><h2><a href="'+cHref(duel.key)+'">'+esc(duel.x.t)+'</a></h2><div class="cd-row"><div><b>'+esc(jrnInfo(hi[0]).n)+'</b>'+cStars(hi[1])+(hi[4]?'<p>'+esc(hi[4])+'</p>':'')+'</div><span class="cd-vs">contre</span><div><b>'+esc(jrnInfo(lo[0]).n)+'</b>'+cStars(lo[1])+(lo[4]?'<p>'+esc(lo[4])+'</p>':'')+'</div></div><a class="mini" href="'+cHref(duel.key)+'">Lire les '+duel.x.n+' critiques</a></section>';}
  h+='<section class="ch-sec"><div class="ch-h"><h2>'+(M.n?"Des classiques pour toi":"Des classiques à découvrir")+'</h2><a class="mini" href="#critique-pour-toi">Plus d’idées</a></div><div class="ccards">'+R.map(r=>cCard({key:r.f.id,f:r.f,x:r.c||{o:[],n:0}},{bob:1,why:r.src?'Parce que tu as aimé <a href="#film-'+r.src.id+'"><em>'+esc(r.src.t)+'</em></a>':''})).join("")+'</div></section>';
  h+='<div class="grid2">';
  h+='<section class="card"><p class="eyebrow">Quel critique te ressemble ?</p>'+(A.length?'<ol class="caff">'+A.slice(0,5).map(a=>'<li><a href="#critique-journal-'+a.j.slug+'">'+esc(jrnInfo(a.j.n).n)+'</a><span class="caff-b"><i style="width:'+a.pct+'%"></i></span><b>'+a.pct+' %</b><small class="muted">'+a.n+' films en commun</small><details class="cfc"><summary class="muted">Voir les films</summary>'+cCommun(a)+'</details></li>').join("")+'</ol>':'<p class="muted">Note au moins trois films critiqués par un même journal pour voir avec qui tu es d’accord.</p>')+'<a class="mini" href="#critique-journaux">Tous les journaux</a></section>';
  h+='<section class="card"><p class="eyebrow">'+(next?"Sorties du "+frDate(next.d):"Bientôt")+'</p>'+(next?'<ul class="clean cnext">'+next.f.filter(x=>!x.rep).slice(0,6).map(x=>'<li><a href="'+cHref(x.a)+'"><em>'+esc(x.t)+'</em></a> <span class="muted">· '+esc(x.r)+'</span></li>').join("")+'</ul><p class="muted">Les critiques arrivent le mercredi de la sortie.</p>':'<p class="muted">Rien d’annoncé pour l’instant.</p>')+'<a class="mini" href="#critique-sorties">Calendrier</a></section>';
  h+='</div>';
  h+='<section class="ch-sec"><div class="ch-h"><h2>Les voix indépendantes</h2><a class="mini" href="#critique-independants">Tout voir</a></div><div class="cvoices">'+VOIX.filter(v=>v.top).map(v=>cVoice(v)).join("")+'</div></section>';
  h+='<section class="card"><p class="eyebrow">Comprendre un film</p><p>Des analyses en vidéo et des textes de fond pour chacun des films du site : Blow Up, le Ciné-club de M. Bobine, Every Frame a Painting et d’autres.</p><a class="btn" href="#critique-videos">Vidéos et analyses</a></section>';
  app().innerHTML=h+cSrc();
}

/* ---------- À l’affiche (semaines) ---------- */
function viewCritSorties(m){
  if(!CRIT.d)return cWait("critique-sorties","À l’affiche");
  setTab("critique");
  const W=critWeeks();let i=m&&m[1]?W.findIndex(w=>w.d===m[1]):-1;
  if(i<0){i=W.length-1;for(let k=W.length-1;k>=0;k--)if(W[k].f.some(x=>x.n&&!x.rep)){i=k;break;}}
  const w=W[i]||{f:[]},sort=G.cSort||"note";
  let L=w.f.map(x=>({key:String(x.a),x:x,w:w.d,f:x.fid?filmById(x.fid):null}));
  if(sort==="note")L.sort((a,b)=>(b.x.n?1:0)-(a.x.n?1:0)||(b.x.m||0)-(a.x.m||0));
  else if(sort==="nb")L.sort((a,b)=>b.x.n-a.x.n);
  const news=L.filter(F=>!F.x.rep),reps=L.filter(F=>F.x.rep);
  let h=cTabs("critique-sorties")+pageHead("Critique","À l’affiche","La revue de presse de chaque sortie : note de chaque journal, avis en une ligne, lien complet.");
  h+='<div class="row cweeks">'+W.map(x=>'<a class="mini'+(x.d===w.d?" on":"")+'" href="#critique-sorties-'+x.d+'">Mercredi '+frDate(x.d).replace(/ \d{4}$/,"")+'</a>').join("")+'</div>';
  h+='<div class="row csort"><span class="muted mono">Trier :</span>'+[["note","Mieux notés"],["nb","Plus critiqués"],["aff","Ordre de sortie"]].map(s=>'<button class="mini'+(sort===s[0]?" on":"")+'" data-act="c-sort" data-s="'+s[0]+'">'+s[1]+'</button>').join("")+'</div>';
  h+='<div class="ccards">'+news.map(F=>cCard(F)).join("")+'</div>';
  if(reps.length)h+='<section class="ch-sec"><div class="ch-h"><h2>Reprises et ressorties</h2></div><div class="ccards">'+reps.map(F=>cCard(F)).join("")+'</div></section>';
  app().innerHTML=h+cSrc();
}
ACTS["c-sort"]=el=>{G.cSort=el.dataset.s;route();};

/* ---------- fiche critique d’un film ---------- */
function viewCritFilm(m){
  if(!CRIT.d)return cWait("critique","La critique");
  setTab("critique");
  const F=critFilm(decodeURIComponent(m[1]));if(!F){location.hash="critique";return;}
  const x=F.x||{o:[]},f=F.f,M=cMine(),me=cSeen(M,F),bob=CRIT.d.b[f?f.id:""];
  const o=(x.o||[]).slice().sort((a,b)=>(b[1]==null?-1:b[1])-(a[1]==null?-1:a[1]));
  const bg=x.b||(f&&TMDB[f.id]&&TMDB[f.id].b)||"";
  const more=G.cAll===F.key,show=more?o:o.slice(0,14);
  const t=cTitle(F),y=cYear(F);
  let h='<section class="chero"'+(bg?' style="--cbg:url(\''+esc(bg)+'\')"':'')+'><div class="chero-in">'+cPoster(F)+'<div class="chero-tx"><p class="eyebrow">'+(F.sortie?(x.rep?"Reprise · ":"")+"Sortie du "+frDate(F.w):"Film culte")+'</p><h1>'+esc(t)+'</h1>'+(x.vo||f&&f.vo&&f.vo!==f.t?'<p class="fh-vo">'+esc(x.vo||f.vo)+'</p>':'')+
    '<p class="mono">'+[y,cDir(F),f?f.g:x.g,x.d?Math.floor(x.d/60)+" h "+pad(x.d%60):(f?Math.floor(f.d/60)+" h "+pad(f.d%60):"")].filter(Boolean).map(esc).join(" · ")+'</p>'+
    '<div class="chero-n">'+cNote(x.m,x.n,1)+(x.n?'<div class="chero-d">'+cDist(o)+'</div>':'')+spBlock(x.a)+'</div>'+
    '<div class="row">'+(f?'<a class="btn" href="#film-'+f.id+'">La fiche du film</a>':'')+watchBtn(t,y)+(F.sortie&&!x.rep&&typeof baLink==="function"?baLink({t:t}):'')+(F.sortie?'<a class="mini light" href="#cinemas">Séances</a>':'')+(x.a&&x.n?'<a class="mini light" href="https://www.allocine.fr/film/fichefilm-'+(+x.a)+'/critiques/presse/" target="_blank" rel="noopener">AlloCiné ↗</a>':'')+'</div></div></div></section>';
  if(me)h+='<section class="card cme"><p class="eyebrow">Toi et la presse</p><p>Tu lui as mis '+(me.r?stars(me.r):"un cœur sans note")+(me.like?' <span class="heart">♥</span>':'')+(me.r&&x.m!=null?' : '+cVerdict(me.r,x.m):'')+'</p></section>';
  if(bob)h+='<section class="card ticket"><p class="eyebrow">L’avis de la Bobine</p><p>'+esc(bob)+'</p></section>';
  else if(x.ov)h+='<section class="card"><p class="eyebrow">L’histoire</p><p>'+esc(x.ov)+'</p><p class="note">Résumé : TMDB.</p></section>';
  if(o.length){
    const hi=o[0],lo=o.filter(r=>r[1]!=null).slice(-1)[0];
    h+='<section class="card"><div class="ch-h"><p class="eyebrow">Ce qu’en dit la presse</p><span class="muted mono">'+o.length+' titres</span></div>'+
      (hi&&lo&&hi[1]-lo[1]>=2?'<p class="cdiv">Ça divise : de '+cStars(hi[1])+' pour '+esc(jrnInfo(hi[0]).n)+' à '+cStars(lo[1])+' pour '+esc(jrnInfo(lo[0]).n)+'.</p>':'')+
      '<ul class="cpress">'+show.map(r=>{const J=jrnInfo(r[0]);return '<li><div class="cp-h"><a href="#critique-journal-'+J.slug+'" class="cp-j">'+esc(J.n)+'</a>'+cStars(r[1])+'</div>'+
        (r[4]?'<p class="cp-v">'+esc(r[4])+'</p>':'')+'<p class="cp-m mono muted">'+(r[2]?esc(r[2]):'')+(r[3]?(r[2]?' · ':'')+'<a href="'+esc(r[3])+'" target="_blank" rel="noopener">Lire la critique ↗</a>':'')+'</p></li>';}).join("")+'</ul>'+
      (o.length>show.length?'<button class="btn" data-act="c-all" data-k="'+esc(F.key)+'">Voir les '+o.length+' critiques</button>':'')+'</section>';
  }else h+='<section class="card"><p class="eyebrow">Ce qu’en dit la presse</p><p class="muted">'+(F.sortie?"Les journaux publient leurs critiques le mercredi de la sortie : reviens à ce moment-là.":"Pas de revue de presse disponible pour ce film.")+'</p></section>';
  const nv=cVids(F).length;h+=cVidsSec(F);
  h+=cLinksSec({t:t,vo:x.vo||(f&&f.vo),en:f&&f.al,a:y,r:cDir(F),g:f?f.g:x.g,p:f?f.p:"",fid:f?f.id:null,aid:x.a,nv:nv});
  h+='<div class="row"><a class="back" href="#'+(F.sortie?"critique-sorties-"+F.w:"critique-pour-toi")+'">← '+(F.sortie?"Les sorties":"Pour toi")+'</a></div>';
  app().innerHTML=h+cSrc();
}
function cVerdict(r,m){const d=r-m;if(Math.abs(d)<.5)return "pile dans la moyenne de la presse ("+String(Math.round(m*10)/10).replace(".",",")+").";return d>0?"plus généreux que la presse ("+String(Math.round(m*10)/10).replace(".",",")+" de moyenne).":"plus sévère que la presse ("+String(Math.round(m*10)/10).replace(".",",")+" de moyenne).";}
ACTS["c-all"]=el=>{G.cAll=el.dataset.k;route();};

/* ---------- Pour toi ---------- */
function viewCritPourToi(){
  if(!CRIT.d)return cWait("critique-pour-toi","Pour toi");
  setTab("critique");
  const M=cMine(),R=cRecos(M),n=G.cRecoN||12;
  const seen=FILMS.map(f=>({f:f,me:M.byId[f.id],c:critOf(f)})).filter(x=>x.me&&x.me.r&&x.c&&x.c.m!=null).map(x=>Object.assign(x,{d:x.me.r-x.c.m})).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
  let h=cTabs("critique-pour-toi")+pageHead("Critique","Pour toi",R.loved?"Des films cultes que tu n’as pas encore vus, choisis d’après tes coups de cœur et la presse.":"Des films cultes classés d’après la critique. Mets des cœurs dans ton journal pour affiner.");
  h+='<div class="ccards">'+R.list.slice(0,n).map(r=>cCard({key:r.f.id,f:r.f,x:r.c||{o:[],n:0}},{bob:1,why:(r.src?'Parce que tu as aimé <a href="#film-'+r.src.id+'"><em>'+esc(r.src.t)+'</em></a>':'')+(r.wl?(r.src?' · ':'')+'Dans ta liste À voir':'')})).join("")+'</div>';
  if(R.list.length>n)h+='<div class="row" style="margin-top:14px"><button class="btn" data-act="c-more">Autres idées</button></div>';
  if(seen.length)h+='<section class="card"><p class="eyebrow">Toi contre la presse</p><p class="muted">Les films du site où ta note s’écarte le plus de la moyenne des journaux.</p><ul class="cvs">'+seen.slice(0,8).map(x=>'<li><a href="'+cHref(x.f.id)+'"><em>'+esc(x.f.t)+'</em></a><span>toi '+stars(x.me.r)+'</span><span>presse '+cStars(Math.round(x.c.m*2)/2)+'</span><b class="'+(x.d>0?"up":"down")+'">'+(x.d>0?"+":"")+String(Math.round(x.d*10)/10).replace(".",",")+'</b></li>').join("")+'</ul></section>';
  app().innerHTML=h+cSrc();
}
ACTS["c-more"]=()=>{G.cRecoN=(G.cRecoN||12)+12;route();};

/* ---------- Les journaux ---------- */
function viewCritJournaux(){
  if(!CRIT.d)return cWait("critique-journaux","Les journaux");
  setTab("critique");critIndex();
  const M=cMine(),A=cAffinity(M),aff={};A.forEach(a=>aff[a.j.slug]=a);
  const J=Object.values(CIDX.j).filter(j=>j.nv>=8).sort((a,b)=>(JOURNAUX[b.slug]?1:0)-(JOURNAUX[a.slug]?1:0)||b.nv-a.nv);
  const all=Object.values(CIDX.j).reduce((s,j)=>s+(j.m||0)*j.nv,0)/Object.values(CIDX.j).reduce((s,j)=>s+j.nv,0);
  const card=j=>{const I=jrnInfo(j.n),a=aff[j.slug],d=j.m-all;
    return '<a class="cjrn" href="#critique-journal-'+j.slug+'"><span class="cj-n">'+esc(I.n)+'</span><span class="cj-k mono muted">'+esc(I.k||"Presse")+'</span>'+
      '<span class="cj-s"><b>'+String(Math.round(j.m*10)/10).replace(".",",")+'</b> de moyenne sur '+j.nv+' films</span><span class="cj-t '+(d>.25?"up":d<-.25?"down":"")+'">'+(d>.25?"Plutôt généreux":d<-.25?"Plutôt sévère":"Dans la moyenne")+'</span>'+(a?'<span class="cj-a">'+a.pct+' % d’accord avec toi</span>':'')+'</a>';};
  let h=cTabs("critique-journaux")+pageHead("Critique","Les journaux","Chaque titre de presse a son goût : qui est sévère, qui s’enthousiasme, qui pense comme toi.");
  h+='<div class="cjrns">'+J.filter(j=>JOURNAUX[j.slug]&&!JOURNAUX[j.slug].ind).map(card).join("")+'</div>';
  h+='<section class="ch-sec"><div class="ch-h"><h2>Revues et sites indépendants</h2></div><div class="cjrns">'+J.filter(j=>JOURNAUX[j.slug]&&JOURNAUX[j.slug].ind).map(card).join("")+'</div></section>';
  const rest=J.filter(j=>!JOURNAUX[j.slug]);if(rest.length)h+='<section class="ch-sec"><div class="ch-h"><h2>Autres titres</h2></div><div class="cjrns small">'+rest.map(card).join("")+'</div></section>';
  h+='<section class="card"><p class="eyebrow">À écouter</p><ul class="clean"><li><a href="https://www.radiofrance.fr/franceinter/podcasts/le-masque-et-la-plume" target="_blank" rel="noopener">Le Masque et la Plume ↗</a> · France Inter. Les critiques s’écharpent en public depuis 1955 : l’émission la plus vivante pour entendre la presse débattre.</li></ul></section>';
  app().innerHTML=h+cSrc();
}
function viewCritJournal(m){
  if(!CRIT.d)return cWait("critique-journaux","Les journaux");
  setTab("critique");critIndex();
  const j=CIDX.j[m[1]];if(!j){location.hash="critique-journaux";return;}
  const I=jrnInfo(j.n),M=cMine(),a=cAffinity(M).find(x=>x.j.slug===j.slug);
  const rated=j.rev.filter(r=>r.s!=null),top=rated.filter(r=>r.s>=5).slice(0,12),low=rated.filter(r=>r.s<=1.5).slice(0,8);
  const recent=j.rev.filter(r=>r.f.w).sort((p,q)=>q.f.w.localeCompare(p.f.w));
  const c=[0,0,0,0,0,0];rated.forEach(r=>c[Math.round(r.s)]++);
  const li=r=>'<li><a href="'+cHref(r.f.key)+'"><em>'+esc(r.f.t)+'</em></a> <span class="muted">'+(r.f.a||"")+'</span> '+cStars(r.s)+(r.v?'<br><span class="muted">'+esc(r.v)+'</span>':'')+'</li>';
  let h=cTabs("critique-journaux")+pageHead(esc(I.k||"Presse"),esc(I.n),esc(I.d||""));
  h+='<div class="row">'+(I.u?'<a class="btn" href="'+esc(I.u)+'" target="_blank" rel="noopener">Le site ↗</a>':'')+'<a class="mini" href="#critique-journaux">Tous les journaux</a></div>';
  h+='<div class="grid2"><section class="card"><p class="eyebrow">Son goût</p><p><b class="big-n">'+String(Math.round(j.m*10)/10).replace(".",",")+'</b> de moyenne sur '+j.nv+' films relevés.</p>'+cDist(rated.map(r=>[0,r.s]))+'</section>'+
    '<section class="card"><p class="eyebrow">Toi et '+esc(I.n)+'</p>'+(a?'<p><b class="big-n">'+a.pct+' %</b> d’accord, sur '+a.n+' films notés en commun (écart moyen de '+String(Math.round(a.mad*10)/10).replace(".",",")+' étoile).</p>':'<p class="muted">Pas encore assez de films notés en commun (il en faut trois).</p>')+(a?'<details><summary class="muted">Voir les '+a.n+' films en commun</summary>'+cCommun(a)+'</details>':'')+'</section></div>';
  if(recent.length)h+='<section class="card"><p class="eyebrow">Ses critiques des dernières sorties</p><ul class="clean cjl">'+recent.slice(0,20).map(li).join("")+'</ul></section>';
  if(top.length)h+='<section class="card"><p class="eyebrow">Ses chefs-d’œuvre parmi les films du site</p><ul class="clean cjl">'+top.map(li).join("")+'</ul></section>';
  if(low.length)h+='<section class="card"><p class="eyebrow">Ses descentes en flammes</p><ul class="clean cjl">'+low.map(li).join("")+'</ul></section>';
  app().innerHTML=h+cSrc();
}

/* ---------- Indépendants : vidéastes et sites ---------- */
const VOIX=[
  {n:"Regelegorila",h:"Regelegorila",ab:"393 k",lg:"fr",top:1,tag:"Critique à chaud",d:"Le critique ciné le plus suivi des réseaux, installé à Lille. Des avis francs et sans filtre sur les sorties, des files d’attente à chacune de ses apparitions en salle. Il a aussi un très gros public sur TikTok.",q:"Pour avoir un avis cash sur un film de la semaine."},
  {n:"Antoine Goya",h:"AntoineGoya",ab:"106 k",lg:"fr",top:1,tag:"Critique et polémique",d:"Sur YouTube depuis le début des années 2010 : critiques de sorties, coups de gueule et débats avec d’autres vidéastes. Un ton provocateur qui ne laisse pas indifférent.",q:"Pour un avis tranché, à prendre avec du recul."},
  {n:"Le Fossoyeur de Films",h:"deadwattsofficiel",ab:"800 k",lg:"fr",top:1,tag:"Cinéma de genre",d:"François Theurel raconte le cinéma de genre (horreur, science-fiction, fantastique) dans des vidéos très écrites et très documentées, mises en scène dans son décor de fossoyeur.",q:"Pour les films de genre et l’histoire des monstres."},
  {n:"INTHEPANDA",h:"INTHEPANDA",ab:"263 k",lg:"fr",top:1,tag:"Actualité et analyse",d:"Victor Bonnefoy décortique l’actualité du cinéma trois fois par semaine, avec la série Unknown Movies sur les films méconnus et le podcast Pardon le cinéma.",q:"Pour suivre l’actu et découvrir des films oubliés."},
  {n:"Le Ciné-club de M. Bobine",h:"MonsieurBobine",ab:"104 k",lg:"fr",top:1,tag:"Analyse animée",d:"Des analyses illustrées et animées des grands films et des grands cinéastes. Le nom ne s’invente pas : c’est presque notre cousin.",q:"Pour comprendre comment un film est construit."},
  {n:"Blow Up (Arte)",h:"blowuplactualiteducinema",ab:"256 k",lg:"fr",top:1,tag:"Essais vidéo",d:"La web-série d’Arte créée par Luc Lagier : des milliers de petits essais en montage, sur un film, un cinéaste, un motif, une scène.",q:"Pour tout savoir d’un film en dix minutes."},
  {n:"Le Cinéma de Durendal",h:"Durendal1",ab:"326 k",lg:"fr",tag:"Critique grand public",d:"Timothée Fontaine critique les sorties et les franchises, souvent à contre-courant de l’avis général.",q:"Pour les blockbusters et les sagas."},
  {n:"Calmos",h:"Calmos",ab:"217 k",lg:"fr",tag:"Conversation",d:"Un trio de cinéphiles qui discute longuement des films, en vidéo et en podcast.",q:"Pour une vraie conversation de cinéphiles."},
  {n:"Meeea",h:"Meeea",ab:"181 k",lg:"fr",tag:"Années 80 et au-delà",d:"Damien Duvot défend les films mal aimés et raconte les anecdotes de production du cinéma populaire depuis les années 80.",q:"Pour les coulisses des films populaires."},
  {n:"Bolchegeek",h:"bolchegeek",ab:"201 k",lg:"fr",tag:"Pop culture et société",d:"Benjamin Patinaud lit la culture populaire (films, séries, BD) sous un angle social et politique.",q:"Pour réfléchir à ce que racontent les films populaires."},
  {n:"Karim Debbache",h:"KarimDebbache",ab:"300 k",lg:"fr",tag:"Essai et humour",d:"L’auteur de Crossed (les films de jeux vidéo) et de Chroma : de la critique vidéo écrite, drôle et cinéphile.",q:"Pour rire en apprenant."},
  {n:"Le Tropeur",h:"LeTropeur",ab:"224 k",lg:"fr",tag:"Récit et clichés",d:"Il décortique les ficelles narratives (le mentor, le faux méchant…) qui reviennent de film en film.",q:"Pour repérer les recettes des scénaristes."},
  {n:"MATH se fait des films",h:"MathSeFaitDesFilms",ab:"1,9 M",lg:"fr",tag:"Parodie",d:"Des critiques parodiques des grosses franchises qui pointent leurs incohérences de scénario.",q:"Pour se moquer gentiment des blockbusters."},
  {n:"Faux Raccord (AlloCiné)",h:"allocine",ab:"1,2 M",lg:"fr",tag:"Erreurs de tournage",d:"La série culte d’AlloCiné qui traque les faux raccords et les gaffes des films célèbres.",q:"Pour revoir un film avec un œil de lynx.",s:"Faux Raccord"},
  {n:"Every Frame a Painting",h:"everyframeapainting",ab:"2,3 M",lg:"en",top:1,tag:"Mise en scène",d:"Tony Zhou et Taylor Ramos ont fait école avec leurs essais sur la forme : Kurosawa, Buster Keaton, Jackie Chan, les Coen… En anglais, sous-titres disponibles.",q:"Pour apprendre à regarder un plan."},
  {n:"Lessons from the Screenplay",h:"LessonsfromtheScreenplay",ab:"1,5 M",lg:"en",tag:"Scénario",d:"Michael Tucker analyse les films à partir de leur scénario : structure, personnages, dialogues.",q:"Pour comprendre pourquoi une histoire fonctionne."},
  {n:"Nerdwriter1",h:"Nerdwriter1",ab:"3,2 M",lg:"en",tag:"Essais",d:"Evan Puschak part d’un plan, d’une réplique ou d’un tableau pour en tirer un essai brillant.",q:"Pour les essais courts et inspirés."},
  {n:"Thomas Flight",h:"ThomasFlight",ab:"1,3 M",lg:"en",tag:"Cinéastes d’aujourd’hui",d:"Le style des cinéastes contemporains et des grandes séries, expliqué avec clarté.",q:"Pour les auteurs actuels."},
  {n:"Like Stories of Old",h:"LikeStoriesofOld",ab:"1 M",lg:"en",tag:"Philosophie",d:"De longs essais méditatifs sur ce que les films disent de nos vies.",q:"Pour la science-fiction et les grands thèmes."},
  {n:"Accented Cinema",h:"AccentedCinema",ab:"534 k",lg:"en",tag:"Cinémas d’Asie",d:"Le cinéma asiatique, du wuxia de Hong Kong aux auteurs contemporains.",q:"Pour Wong Kar-wai, Kurosawa, Bong Joon-ho…"},
  {n:"CinemaTyler",h:"CinemaTyler",ab:"371 k",lg:"en",tag:"Analyses longues",d:"Des analyses très détaillées des grands films américains.",q:"Pour plonger longtemps dans un film."},
  {n:"The Royal Ocean Film Society",h:"TheRoyalOceanFilmSociety",ab:"313 k",lg:"en",tag:"Histoire du cinéma",d:"Des essais sur l’histoire des films et des genres, sans jargon.",q:"Pour le contexte et les coulisses."},
  {n:"Patrick (H) Willems",h:"patrickhwillems",ab:"664 k",lg:"en",tag:"Franchises et auteurs",d:"Un cinéaste qui parle de cinéma avec humour, sketchs à l’appui.",q:"Pour les blockbusters vus par un réalisateur."},
  {n:"Pop Culture Detective",h:"PopCultureDetective",ab:"1,2 M",lg:"en",tag:"Représentations",d:"Jonathan McIntosh étudie les clichés et les messages des films populaires.",q:"Pour regarder les films autrement."},
  {n:"Lindsay Ellis",h:"LindsayEllisVids",ab:"1,4 M",lg:"en",tag:"Animation et comédie musicale",d:"Des essais sur Disney, les comédies musicales et Hollywood.",q:"Pour l’animation et le musical."},
  {n:"kaptainkristian",h:"kaptainkristian",ab:"569 k",lg:"en",tag:"Lettres d’amour",d:"Des vidéos très montées, « lettres d’amour » à des œuvres et à des artistes.",q:"Pour le plaisir des yeux."}
];
const SITES=[
  {n:"Critikat",u:"https://www.critikat.com/",d:"Revue en ligne gratuite et indépendante, exigeante, avec dossiers et podcasts."},
  {n:"Débordements",u:"https://debordements.fr/",d:"Revue de critique, de recherche et de création, très pointue."},
  {n:"Le Polyester",u:"https://lepolyester.com/",d:"« La fibre du cinéma d’auteur » : festivals du monde entier et découvertes."},
  {n:"Culturopoing",u:"https://www.culturopoing.com/",d:"Webzine indépendant, curieux des films singuliers et du patrimoine."},
  {n:"Cinématraque",u:"https://www.cinematraque.com/",d:"Magazine-blog : sorties, festivals, entretiens et podcasts."},
  {n:"DVDClassik",u:"https://www.dvdclassik.com/",d:"La référence du cinéma classique : critiques fouillées et tests des éditions."},
  {n:"Écran Large",u:"https://www.ecranlarge.com/",d:"Le site du cinéma de genre et des blockbusters, au franc-parler assumé."},
  {n:"Bande à part",u:"https://www.bande-a-part.fr/",d:"Magazine en ligne : critiques, portraits et entretiens."},
  {n:"Il était une fois le cinéma",u:"https://www.iletaitunefoislecinema.com/",d:"Critiques, études et « coin du cinéphile » thématique."},
  {n:"Abus de Ciné",u:"https://www.abusdecine.com/",d:"Critiques et couverture de nombreux festivals."},
  {n:"aVoir-aLire",u:"https://www.avoir-alire.com/",d:"Site culturel bénévole, avec une rubrique Films cultes."},
  {n:"Senses of Cinema",u:"https://www.sensesofcinema.com/",d:"Revue en ligne australienne (en anglais) : grandes études sur les cinéastes."}
];
function ytChan(h){return "https://www.youtube.com/@"+h;}
function ytIn(h,q){return "https://www.youtube.com/@"+h+"/search?query="+encodeURIComponent(q);}
function cPlChan(h){const P=(VIDS.d&&VIDS.d.pl&&VIDS.d.pl[h])||[];if(!P.length)return "";
  return '<div class="cv-last"><p class="mono muted">Playlists</p><p class="cv-pl">'+P.filter(p=>/^[\w-]{10,50}$/.test(p[0])).map(p=>'<a href="'+vPlay(p[0])+'" target="_blank" rel="noopener">'+esc(p[1])+' <small>('+p[2]+')</small></a>').join(" · ")+'</p></div>';}
function cVoice(v,last){const LV=last&&VIDS.d&&VIDS.d.last&&VIDS.d.last[v.h]||[];return '<article class="cvoice"><div class="cv-h"><span class="cv-ini" style="'+grad(hashKey(v.n))+'">'+esc(v.n.replace(/^(Le |La |L’)/,"").charAt(0))+'</span><div><h3>'+esc(v.n)+'</h3><p class="mono muted">'+esc(v.tag)+' · '+v.ab+' abonnés'+(v.lg==="en"?' · en anglais':'')+'</p></div></div><p>'+esc(v.d)+'</p><p class="cv-q">'+esc(v.q)+'</p>'+(LV.length?'<div class="cv-last"><p class="mono muted">Dernières vidéos</p><ul class="cvidl">'+LV.map(x=>vItem([x[0],x[1],v.h,x[2],x[3],x[4]],1)).join("")+'</ul></div>':'')+cPlChan(v.h)+'<div class="row"><a class="mini" href="'+ytChan(v.h)+'" target="_blank" rel="noopener">La chaîne ↗</a>'+(v.s?'<a class="mini" href="'+ytIn(v.h,v.s)+'" target="_blank" rel="noopener">'+esc(v.s)+' ↗</a>':'')+'</div></article>';}
function viewCritIndep(){
  if(!CRIT.d)return cWait("critique-independants","Indépendants");
  setTab("critique");
  const f=G.cLg||"tout";
  let h=cTabs("critique-independants")+pageHead("Critique","Les voix indépendantes","Vidéastes, critiques des réseaux et revues en ligne : d’autres façons de parler de cinéma.");
  h+='<div class="row csort">'+[["tout","Tous"],["fr","En français"],["en","En anglais"]].map(s=>'<button class="mini'+(f===s[0]?" on":"")+'" data-act="c-lg" data-s="'+s[0]+'">'+s[1]+'</button>').join("")+'</div>';
  h+='<div class="cvoices">'+VOIX.filter(v=>f==="tout"||v.lg===f).map(v=>cVoice(v,1)).join("")+'</div>';
  h+='<section class="ch-sec"><div class="ch-h"><h2>Revues et sites indépendants</h2></div><div class="csites">'+SITES.map(s=>'<a class="csite" href="'+s.u+'" target="_blank" rel="noopener"><b>'+esc(s.n)+' ↗</b><span>'+esc(s.d)+'</span></a>').join("")+'</div></section>';
  h+='<p class="note">Abonnés relevés sur YouTube le 23 novembre 2026. Les descriptions sont celles de la Bobine.'+(VIDS.d?' Dernières vidéos relevées le '+frDate(VIDS.d.maj)+' via l’API YouTube.':'')+'</p>';
  app().innerHTML=h;
}
ACTS["c-lg"]=el=>{G.cLg=el.dataset.s;route();};
ACTS["c-vv"]=el=>{G.cVv=el.dataset.s==="1";route();};

/* ---------- Vidéos et analyses ---------- */
const OLD=y=>(+y||2000)<1970;
function cChannels(F){
  const g=norm(F.g||""),y=+F.a||2000,asie=/^(japon|coree|chine|hongkong|taiwan|inde|asiese)/.test(F.p||""),genre=/horreur|epouvante|fantas|science|thriller|action|aventure/.test(g);
  const L=[["blowuplactualiteducinema",1],["MonsieurBobine",1]];
  if(genre)L.push(["deadwattsofficiel",1]);
  if(y>=1975)L.push(["INTHEPANDA",1]);
  if(y>=1980&&(genre||/comedie/.test(g)))L.push(["Meeea",1]);
  if(y>=2010)L.push(["Regelegorila",1],["Calmos",1]);
  if(asie)L.push(["AccentedCinema",0]);
  L.push(["everyframeapainting",0]);
  if(y>=1970)L.push(["LessonsfromtheScreenplay",0]);
  L.push(["Nerdwriter1",0]);
  if(y>=1990)L.push(["ThomasFlight",0]);
  if(/science/.test(g))L.push(["LikeStoriesofOld",0]);
  if(OLD(y))L.push(["TheRoyalOceanFilmSociety",0]);
  return L.map(([h,fr])=>({v:VOIX.find(v=>v.h===h),q:fr?F.t:(F.en||F.vo||F.t)})).filter(x=>x.v);
}
/* Quelques essais célèbres, cherchés par leur titre dans la chaîne. */
const ESSAIS={
  "sept-samourais":[["everyframeapainting","Akira Kurosawa - Composing Movement"]],"ran":[["everyframeapainting","Akira Kurosawa - Composing Movement"]],"rashomon":[["everyframeapainting","Akira Kurosawa - Composing Movement"]],"ikiru":[["everyframeapainting","Akira Kurosawa - Composing Movement"]],
  "mecano-general":[["everyframeapainting","Buster Keaton - The Art of the Gag"]],
  "fight-club":[["everyframeapainting","David Fincher - And the Other Way is Wrong"]],"seven":[["everyframeapainting","David Fincher - And the Other Way is Wrong"]],
  "fargo":[["everyframeapainting","Joel & Ethan Coen - Shot | Reverse Shot"]],"no-country":[["everyframeapainting","Joel & Ethan Coen - Shot | Reverse Shot"]],
  "jurassic-park":[["everyframeapainting","The Spielberg Oner"]],"et":[["everyframeapainting","The Spielberg Oner"]],"arche-perdue":[["everyframeapainting","The Spielberg Oner"]],"dents-de-la-mer":[["everyframeapainting","The Spielberg Oner"]],"liste-schindler":[["everyframeapainting","The Spielberg Oner"]],
  "chihiro":[["Nerdwriter1","Hayao Miyazaki: The Essence of Humanity"]],"totoro":[["Nerdwriter1","Hayao Miyazaki: The Essence of Humanity"]],"mononoke":[["Nerdwriter1","Hayao Miyazaki: The Essence of Humanity"]]
};
function cLinksSec(F){
  const ch=cChannels(F),q=encodeURIComponent(F.t+" "+(F.a||"")),qt=encodeURIComponent(F.t);
  const es=(F.fid&&ESSAIS[F.fid])||[];
  return '<section class="card clinks"><p class="eyebrow">Comprendre le film</p>'+
    (es.length?'<div class="cess">'+es.map(e=>{const v=VOIX.find(x=>x.h===e[0]);return '<a class="cess-i" href="'+ytIn(e[0],e[1])+'" target="_blank" rel="noopener"><span class="mono muted">Essai célèbre · '+esc(v?v.n:e[0])+'</span><b>« '+esc(e[1])+' » ↗</b></a>';}).join("")+'</div>':'')+
    '<p class="muted">'+(F.nv?'Pour aller plus loin, cherche d’autres analyses de <em>'+esc(F.t)+'</em> dans ces chaînes :':'Cherche une analyse de <em>'+esc(F.t)+'</em> directement dans ces chaînes reconnues :')+'</p>'+
    '<div class="cchips">'+ch.map(c=>'<a class="cchip" href="'+ytIn(c.v.h,c.q)+'" target="_blank" rel="noopener"><b>'+esc(c.v.n)+'</b><span>'+esc(c.v.tag)+(c.v.lg==="en"?' · EN':'')+'</span></a>').join("")+'</div>'+
    '<p class="muted">Ou lis :</p><div class="row">'+
      '<a class="mini" href="https://fr.wikipedia.org/w/index.php?search='+q+'" target="_blank" rel="noopener">Wikipédia ↗</a>'+
      (OLD(F.a)||F.a<1990?'<a class="mini" href="https://www.google.com/search?q='+encodeURIComponent("site:dvdclassik.com "+F.t)+'" target="_blank" rel="noopener">DVDClassik ↗</a>':'')+
      '<a class="mini" href="https://www.google.com/search?q='+encodeURIComponent("site:critikat.com "+F.t)+'" target="_blank" rel="noopener">Critikat ↗</a>'+
      '<a class="mini" href="https://www.google.com/search?q='+encodeURIComponent("site:transmettrelecinema.com "+F.t)+'" target="_blank" rel="noopener">Transmettre le cinéma ↗</a>'+
      '<a class="mini" href="https://www.senscritique.com/search?query='+qt+'" target="_blank" rel="noopener">SensCritique ↗</a>'+
      '<a class="mini" href="https://www.youtube.com/results?search_query='+encodeURIComponent(F.t+" analyse film")+'" target="_blank" rel="noopener">Toutes les vidéos ↗</a>'+
    '</div></section>';
}
function viewCritVideos(){
  if(!CRIT.d)return cWait("critique-videos","Vidéos et analyses");
  setTab("critique");
  const q=norm(G.cVq||""),M=cMine(),nv=f=>cVids({f:f}).length,only=G.cVv;
  let L=FILMS.slice();
  if(only)L=L.filter(f=>nv(f));
  if(q)L=L.filter(f=>fuzzy(f.t,q)||(f.vo&&fuzzy(f.vo,q))||fuzzy(f.r,q));
  else L.sort((a,b)=>(M.byId[b.id]?1:0)-(M.byId[a.id]?1:0)||(nv(b)?1:0)-(nv(a)?1:0)||(ESSAIS[b.id]?1:0)-(ESSAIS[a.id]?1:0));
  let h=cTabs("critique-videos")+pageHead("Critique","Vidéos et analyses","Les essais vidéo et les textes qui expliquent le mieux chaque film. Tes films vus d’abord.");
  h+='<div class="card"><label class="mono muted" for="cvq">Chercher un film ou un cinéaste</label><input id="cvq" class="cvq" type="search" value="'+esc(G.cVq||"")+'" placeholder="Ex. : Vertigo, Kurosawa…" autocomplete="off"><div class="row csort">'+[[0,"Tous les films"],[1,"Avec des vidéos"]].map(s=>'<button class="mini'+((only?1:0)===s[0]?" on":"")+'" data-act="c-vv" data-s="'+s[0]+'">'+s[1]+'</button>').join("")+'<span class="muted mono">'+FILMS.filter(f=>nv(f)).length+' films avec des vidéos</span></div></div>';
  h+='<section class="ch-sec"><div class="ch-h"><h2>Les chaînes à connaître</h2></div><div class="cchips big">'+VOIX.filter(v=>["blowuplactualiteducinema","MonsieurBobine","deadwattsofficiel","INTHEPANDA","everyframeapainting","LessonsfromtheScreenplay","Nerdwriter1","AccentedCinema"].includes(v.h)).map(v=>'<a class="cchip" href="'+ytChan(v.h)+'" target="_blank" rel="noopener"><b>'+esc(v.n)+' ↗</b><span>'+esc(v.tag)+(v.lg==="en"?' · EN':'')+'</span></a>').join("")+'</div></section>';
  h+='<div class="cvlist">'+L.slice(0,q?60:40).map(f=>{const me=M.byId[f.id];return '<a class="cvl" href="#critique-f-'+f.id+'">'+poster(f).replace(/^<a /,"<span ").replace(/<\/a>$/,"</span>").replace(/ href="[^"]*"/,"")+'<span class="cvl-t"><b>'+esc(f.t)+'</b><span class="mono muted">'+f.a+' · '+esc(f.r)+'</span>'+(nv(f)?'<span class="tag">'+nv(f)+' vidéo'+(nv(f)>1?"s":"")+'</span>':'')+(ESSAIS[f.id]?'<span class="tag">essai célèbre</span>':'')+(me?'<span class="tag">vu</span>':'')+'</span></a>';}).join("")+'</div>';
  if(!q&&L.length>40)h+='<p class="muted">Cherche un titre pour voir les '+FILMS.length+' films.</p>';
  app().innerHTML=h;
  const inp=document.getElementById("cvq");if(inp){if(G.cVq){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}let t;inp.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>{G.cVq=inp.value;viewCritVideos();},250);});}
}

/* ---------- carte sur la fiche film ---------- */
function critCard(f){
  spLoad();
  if(!CRIT.d){critLoad();return "";}
  vidsLoad();const nv=cVids({f:f}).length;
  const c=critOf(f),bob=CRIT.d.b[f.id];if(!c&&!bob)return "";
  const o=c?c.o.slice().sort((a,b)=>(b[1]==null?-1:b[1])-(a[1]==null?-1:a[1])):[];
  const top=JRN_TOP.map(k=>o.find(r=>cslug(r[0])===k)).filter(Boolean).slice(0,5);
  return '<section class="card ccrit"><div class="ch-h"><p class="eyebrow">La critique</p>'+(c?cNote(c.m,c.n):'')+(c?spBadge(c.a):'')+'</div>'+(bob?'<p>'+esc(bob)+'</p>':'')+
    (top.length?'<ul class="cc-top">'+top.map(r=>'<li><span>'+esc(jrnInfo(r[0]).n)+'</span>'+cStars(r[1])+'</li>').join("")+'</ul>':'')+
    '<div class="row"><a class="btn" href="#critique-f-'+f.id+'">'+(c?"Toutes les critiques et les vidéos":"Vidéos et analyses")+(nv?" ("+nv+" vidéo"+(nv>1?"s":"")+")":"")+'</a></div></section>';
}

ROUTES.critique=viewCritique;ROUTES["critique-sorties"]=()=>viewCritSorties(null);ROUTES["critique-pour-toi"]=viewCritPourToi;
ROUTES["critique-journaux"]=viewCritJournaux;ROUTES["critique-independants"]=viewCritIndep;ROUTES["critique-videos"]=viewCritVideos;
PATTERNS.push({re:/^critique-sorties-(\d{4}-\d\d-\d\d)$/,fn:viewCritSorties});
PATTERNS.push({re:/^critique-f-(.+)$/,fn:viewCritFilm});
PATTERNS.push({re:/^critique-journal-([a-z0-9-]+)$/,fn:viewCritJournal});
setTimeout(critLoad,3000);
