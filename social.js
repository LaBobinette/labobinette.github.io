"use strict";
/* ===================== Badges, profil, classement ===================== */
const TIER=["","Bronze","Argent","Or"],TIER_XP=[0,10,25,50];
const jn=()=>typeof JOURNAL!=="undefined"?JOURNAL.entries:[];
const gv=(k,f)=>(S.games[k]||{})[f]||0;
const BADGES=[
  {id:"premier-pas",l:"Premier pas",d:"Valider ta première séance",t:1,c:()=>doneCount()>=1},
  {id:"sans-faute",l:"Sans faute",d:"Faire 5/5 au quiz d’une séance",t:1,c:()=>Object.values(S.done).some(x=>x.best===5)},
  {id:"pionnier",l:"Pionnier",d:"Terminer le module I du programme",t:2,c:()=>[1,2,3,4,5].every(j=>S.done[j])},
  {id:"diplome",l:"Diplômé",d:"Valider les 30 séances",t:3,c:()=>doneCount()>=30},
  {id:"serie-3",l:"Habitué",d:"Revenir 3 jours de suite",t:1,c:()=>streak()>=3},
  {id:"serie-7",l:"Fidèle",d:"Revenir 7 jours de suite",t:2,c:()=>streak()>=7},
  {id:"serie-30",l:"Inséparable",d:"Revenir 30 jours de suite",t:3,c:()=>streak()>=30},
  {id:"films-5",l:"Spectateur assidu",d:"Voir 5 films du programme",t:1,c:()=>Object.keys(S.seen).length>=5},
  {id:"films-15",l:"Boulimique",d:"Voir 15 films du programme",t:2,c:()=>Object.keys(S.seen).length>=15},
  {id:"films-30",l:"Intégrale",d:"Voir les 30 films du programme",t:3,c:()=>Object.keys(S.seen).length>=30},
  {id:"journal-10",l:"Carnet ouvert",d:"Noter 10 films dans ton journal",t:1,c:()=>jn().length>=10},
  {id:"journal-50",l:"Mémoire vive",d:"Noter 50 films dans ton journal",t:2,c:()=>jn().length>=50},
  {id:"journal-100",l:"Archiviste",d:"Noter 100 films dans ton journal",t:3,c:()=>jn().length>=100},
  {id:"plume",l:"Plume",d:"Écrire 5 critiques dans ton journal",t:1,c:()=>jn().filter(e=>e.c&&e.c.length>20).length>=5},
  {id:"salle-5",l:"Salles obscures",d:"Noter 5 films vus en salle",t:2,c:()=>jn().filter(e=>e.salle).length>=5},
  {id:"biographe",l:"Biographe",d:"Lire 10 fiches de cinéastes",t:1,c:()=>CINEASTES.filter(c=>S.read["c-"+c.id]).length>=10},
  {id:"encyclo",l:"Encyclopédiste",d:"Lire toutes les fiches de cinéastes",t:3,c:()=>CINEASTES.length&&CINEASTES.every(c=>S.read["c-"+c.id])},
  {id:"technicien",l:"Technicien",d:"Découvrir toutes les techniques de tournage",t:2,c:()=>TECHS.length&&TECHS.every(t=>S.read["t-"+t.id])},
  {id:"voyageur",l:"Voyageur",d:"Tamponner 5 pays",t:1,c:()=>Object.keys(S.stamps).length>=5},
  {id:"globe",l:"Globe-trotter",d:"Tamponner 12 pays",t:2,c:()=>Object.keys(S.stamps).length>=12},
  {id:"tour-monde",l:"Tour du monde",d:"Tamponner tous les pays",t:3,c:()=>Object.keys(S.stamps).length>=PAYS.length},
  {id:"conteur",l:"Conteur",d:"Voir 25 histoires courtes",t:1,c:()=>Object.keys(S.courts).length>=25},
  {id:"intarissable",l:"Intarissable",d:"Voir toutes les histoires courtes",t:3,c:()=>COURTS.length&&COURTS.every(s=>S.courts[s.id])},
  {id:"cycle-1",l:"En cycle",d:"Terminer un cycle thématique",t:1,c:()=>Object.keys(S.cyclesDone).length>=1},
  {id:"cycle-5",l:"Programmateur",d:"Terminer 5 cycles thématiques",t:3,c:()=>Object.keys(S.cyclesDone).length>=5},
  {id:"detective",l:"Détective",d:"Trouver le film mystère 7 jours de suite",t:3,c:()=>gv("devine","dailyStreak")>=7},
  {id:"flair",l:"Flair",d:"Deviner un film dès le premier indice",t:2,c:()=>gv("devine","oneClue")>=1},
  {id:"boussole",l:"Boussole",d:"Atteindre 100 points au Plus ou moins",t:2,c:()=>gv("plusmoins","best")>=100},
  {id:"historien",l:"Historien",d:"Réussir 10 frises parfaites",t:2,c:()=>gv("frise","perfect")>=10},
  {id:"decodeur",l:"Décodeur",d:"Jouer 20 parties de Photogramme",t:2,c:()=>gv("emojis","best")>=15||gv("photogramme","played")>=20},
  {id:"demineur",l:"Marathonien",d:"Trouver 20 films dans un Marathon",t:2,c:()=>gv("vraifaux","best")>=20||gv("marathon","best")>=20},
  {id:"memoire-or",l:"Mémoire d’or",d:"10 répliques trouvées d’affilée",t:2,c:()=>gv("repliques","best")>=10},
  {id:"directeur-casting",l:"Directeur de casting",d:"15 bonnes réponses d’affilée au Casting",t:2,c:()=>gv("casting","best")>=15},
  {id:"duelliste",l:"Duelliste",d:"Gagner un duel",t:2,c:()=>gv("duel","won")>=1},
  {id:"chanceux",l:"Chanceux",d:"Obtenir une carte légendaire",t:1,c:()=>FILMS.some(f=>f.leg&&S.cards["f-"+f.id])},
  {id:"collection-50",l:"Collectionneur",d:"Réunir 50 cartes différentes",t:2,c:()=>Object.keys(S.cards).length>=50},
  {id:"collection-all",l:"Album complet",d:"Réunir toutes les cartes",t:3,c:()=>FILMS.length&&Object.keys(S.cards).length>=FILMS.length+CINEASTES.length},
  {id:"studio-producteur",l:"Producteur",d:"Engager un premier cinéaste dans Idle Miner Ciné",t:1,c:()=>Object.keys(gv("studio","mg")||{}).length>=1},
  {id:"studio-palme",l:"Plateau palmé",d:"Porter un plateau d’Idle Miner Ciné au niveau 100",t:2,c:()=>(gv("studio","fl")||[]).some(x=>x>=100)},
  {id:"studio-nabab",l:"Nabab",d:"Atteindre l’ère du Technicolor dans Idle Miner Ciné",t:2,c:()=>gv("studio","era")>=2},
  {id:"studio-magnat",l:"Magnat",d:"Atteindre l’ère du Numérique dans Idle Miner Ciné",t:3,c:()=>gv("studio","era")>=5},
  /* v112 (S34) : Bibliothèque */
  {id:"biblio-10",l:"Collectionneur",d:"Ranger 10 disques dans ta bibliothèque",t:1,c:()=>typeof bibCount==="function"&&bibCount()>=10},
  {id:"biblio-50",l:"Vidéothécaire",d:"Ranger 50 disques dans ta bibliothèque",t:2,c:()=>typeof bibCount==="function"&&bibCount()>=50},
  {id:"biblio-100",l:"Cinémathèque",d:"Ranger 100 disques dans ta bibliothèque",t:3,c:()=>typeof bibCount==="function"&&bibCount()>=100}
];
let badgeLock=false;
function checkBadges(){
  if(badgeLock||!PROG.length)return;
  badgeLock=true;
  try{
    if(!S.badges)S.badges={};
    const fresh=[];
    BADGES.forEach(b=>{let ok=false;try{ok=!!b.c();}catch(e){}if(ok&&!S.badges[b.id]){S.badges[b.id]=todayStr();fresh.push(b);}});
    fresh.forEach(b=>{gain(TIER_XP[b.t]);rewardPop({t:b.t,kind:"Badge "+TIER[b.t].toLowerCase()+" débloqué",title:b.l,sub:b.d,xp:TIER_XP[b.t],ic:badgeIcon(b.id)});});
  }finally{badgeLock=false;}
}
function badgeIcon(id){
  const m=[[/^biblio/,"◎"],[/^(premier|sans|pionnier|diplome)/,"✦"],[/^serie/,"☀"],[/^films/,"◉"],[/^(journal|plume)/,"✎"],[/^salle/,"▶"],[/^(biographe|encyclo)/,"✍"],[/^technicien/,"⚙"],[/^(voyageur|globe|tour)/,"✈"],[/^(conteur|intarissable)/,"❝"],[/^cycle/,"↻"],[/^duel/,"⚔"],[/^studio/,"◎"],[/^(chanceux|collection)/,"❖"]];
  for(const [re,ic] of m)if(re.test(id))return ic;
  return "♟";
}
function medal(t,ic,on){return '<span class="medal m'+t+(on?"":" off")+'" aria-hidden="true"><span class="m-disc">'+(on?ic:"?")+'</span></span>';}
function badgeHTML(b,on,date){
  return '<div class="badge t'+b.t+(on?" on":"")+'" title="'+esc(b.d)+'">'+medal(b.t,badgeIcon(b.id),on)+'<span class="b-l">'+esc(b.l)+'</span><span class="b-d">'+esc(b.d)+'</span><span class="b-t">'+TIER[b.t]+' · '+TIER_XP[b.t]+' XP'+(on&&date?'<br>'+frDate(date):'')+'</span></div>';
}
/* ---------- fenêtre de récompense ---------- */
const REWARDS=[];let rewardOpen=false;
function rewardPop(r){REWARDS.push(r);if(!rewardOpen)setTimeout(nextReward,500);}
function nextReward(){
  const r=REWARDS.shift();
  if(!r){rewardOpen=false;return;}
  rewardOpen=true;
  const el=document.createElement("div");
  el.className="reward-wrap";el.setAttribute("role","dialog");el.setAttribute("aria-label",r.kind);
  el.innerHTML='<div class="reward t'+(r.t||3)+'"><span class="r-kind">'+esc(r.kind)+'</span>'+medal(r.t||3,r.ic||"★",true)+'<span class="r-title">'+esc(r.title)+'</span>'+(r.sub?'<span class="r-sub">'+esc(r.sub)+'</span>':'')+(r.xp?'<span class="r-xp">+'+r.xp+' XP</span>':'')+'<button class="r-ok" type="button">Super !</button></div>';
  document.body.appendChild(el);
  const close=()=>{clearTimeout(tm);el.classList.add("out");setTimeout(()=>{el.remove();nextReward();},250);};
  const tm=setTimeout(close,6000);
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest(".r-ok"))close();});
  el.querySelector(".r-ok").focus({preventScroll:true});
}
function viewBadges(){
  setTab("moncine");
  checkBadges();
  const own=BADGES.filter(b=>S.badges[b.id]).length;
  app().innerHTML=jTabs("b")+pageHead("Badges et succès","Ton tableau d’honneur","Des défis pour toutes les envies. Bronze 10 XP, argent 25 XP, or 50 XP.")+
    '<p class="mono">'+own+' / '+BADGES.length+' badges</p>'+
    [3,2,1].map(t=>'<section><p class="eyebrow">'+TIER[t]+'</p><div class="badges">'+BADGES.filter(b=>b.t===t).map(b=>badgeHTML(b,!!S.badges[b.id],S.badges[b.id])).join("")+'</div></section>').join("");
}

/* ---------- photo de profil ---------- */
let ME=null,CANEDIT=false;
/* v108 : avatars = personnages de films d’animation, classés par famille de couleur (h) pour former un dégradé ; filtre par famille AV_FIL */
const AV_PERSOS=[
{k:"draag",img:"img/av/draag.jpg",n:"Le Draag",f:"la-planete-sauvage",src:"p",h:"bleu",z:1.9,x:46,y:53},
{k:"mima",img:"img/av/mima.jpg",n:"Mima",f:"perfect-blue",src:"p",h:"bleu",z:2.63,x:65,y:9},
{k:"saoirse",img:"img/av/saoirse.jpg",n:"Saoirse",f:"le-chant-de-la-mer",src:"p",h:"bleu",z:3.11,x:50,y:11},
{k:"fukamachi",img:"img/av/fukamachi.jpg",n:"Fukamachi",f:"le-sommet-des-dieux",src:"p",h:"bleu",z:3.11,x:63,y:58},
{k:"taki",img:"img/av/taki.jpg",n:"Taki",f:"your-name",src:"b",h:"bleu",z:7.09,x:23,y:8},
{k:"mitsuha",img:"img/av/mitsuha.jpg",n:"Mitsuha",f:"your-name",src:"b",h:"bleu",z:7.09,x:78,y:14},
{k:"suzu",img:"img/av/suzu.jpg",n:"Suzu",f:"dans-un-recoin-de-ce-monde",src:"p",h:"bleu",z:1.8,x:36,y:65},
{k:"woody",img:"img/av/woody.jpg",n:"Woody",f:"toy-story",src:"p",h:"bleu",z:2.85,x:1,y:48},
{k:"courgette",img:"img/av/courgette.jpg",n:"Courgette",f:"ma-vie-de-courgette",src:"p",h:"bleu",z:2.28,x:52,y:98},
{k:"howl",img:"img/av/howl.jpg",n:"Howl",f:"chateau-ambulant",ft:"Le Château ambulant",h:"bleu"},
{k:"sophie",img:"img/av/sophie.jpg",n:"Sophie",f:"chateau-ambulant",ft:"Le Château ambulant",h:"bleu"},
{k:"nausicaa",img:"img/av/nausicaa.jpg",n:"Nausicaä",f:"nausicaa",ft:"Nausicaä de la Vallée du Vent",h:"bleu"},
{k:"marnie",img:"img/av/marnie.jpg",n:"Marnie",f:"souvenirs-de-marnie",ft:"Souvenirs de Marnie",h:"bleu"},
{k:"jiro",img:"img/av/jiro.jpg",n:"Jiro",f:"vent-se-leve",ft:"Le vent se lève",h:"bleu"},
{k:"sansvisage",img:"img/av/sansvisage.jpg",n:"Sans-Visage",f:"chihiro",ft:"Le Voyage de Chihiro",h:"bleu"},
{k:"satsuki",img:"img/av/satsuki.jpg",n:"Satsuki",f:"totoro",ft:"Mon voisin Totoro",h:"bleu"},
{k:"roz",img:"img/av/roz.jpg",n:"Roz",f:"robot-sauvage",src:"p",h:"vert",z:1.27,x:42,y:31},
{k:"totoro",img:"img/av/totoro.jpg",n:"Totoro",f:"totoro",src:"p",h:"vert",z:2.63,x:82,y:51},
{k:"san",img:"img/av/san.jpg",n:"San",f:"mononoke",src:"p",h:"vert",z:3.11,x:23,y:37},
{k:"garcon",img:"img/av/garcon.jpg",n:"Le petit garçon",f:"le-garcon-et-le-monde",src:"p",h:"vert",z:2.63,x:53,y:70},
{k:"ame",img:"img/av/ame.jpg",n:"Ame",f:"les-enfants-loups-ame-yuki",src:"p",h:"vert",z:4.02,x:59,y:47},
{k:"yuki",img:"img/av/yuki.jpg",n:"Yuki",f:"les-enfants-loups-ame-yuki",src:"p",h:"vert",z:3.8,x:37,y:43},
{k:"sheeta",img:"img/av/sheeta.jpg",n:"Sheeta",f:"chateau-ciel",ft:"Le Château dans le ciel",h:"vert"},
{k:"pazu",img:"img/av/pazu.jpg",n:"Pazu",f:"chateau-ciel",ft:"Le Château dans le ciel",h:"vert"},
{k:"arrietty",img:"img/av/arrietty.jpg",n:"Arrietty",f:"arrietty",ft:"Arrietty, le petit monde des chapardeurs",h:"vert"},
{k:"anna",img:"img/av/anna.jpg",n:"Anna",f:"souvenirs-de-marnie",ft:"Souvenirs de Marnie",h:"vert"},
{k:"heron",img:"img/av/heron.jpg",n:"Le Héron",f:"garcon-heron",ft:"Le Garçon et le Héron",h:"vert"},
{k:"haku",img:"img/av/haku.jpg",n:"Haku",f:"chihiro",ft:"Le Voyage de Chihiro",h:"vert"},
{k:"seita",img:"img/av/seita.jpg",n:"Seita",f:"tombeau-lucioles",src:"b",h:"ocre",z:7.8,x:57,y:26},
{k:"setsuko",img:"img/av/setsuko.jpg",n:"Setsuko",f:"tombeau-lucioles",src:"b",h:"ocre",z:8.67,x:66,y:19},
{k:"simba",img:"img/av/simba.jpg",n:"Simba",f:"roi-lion",src:"p",h:"ocre",z:2.01,x:12,y:16},
{k:"ernest",img:"img/av/ernest.jpg",n:"Ernest",f:"ernest-et-celestine",src:"p",h:"ocre",z:2.44,x:57,y:21},
{k:"triplette",img:"img/av/triplette.jpg",n:"Une Triplette",f:"les-triplettes-de-belleville",src:"p",h:"ocre",z:2.63,x:99,y:20},
{k:"marjane",img:"img/av/marjane.jpg",n:"Marjane",f:"persepolis",src:"p",h:"ocre",z:3.8,x:56,y:23,fx:"saturate(1.1) sepia(.6) contrast(1.05)"},
{k:"kiki",img:"img/av/kiki.jpg",n:"Kiki",f:"kiki",ft:"Kiki la petite sorcière",h:"ocre"},
{k:"jiji",img:"img/av/jiji.jpg",n:"Jiji",f:"kiki",ft:"Kiki la petite sorcière",h:"ocre"},
{k:"shizuku",img:"img/av/shizuku.jpg",n:"Shizuku",f:"si-tu-tends-oreille",ft:"Si tu tends l’oreille",h:"ocre"},
{k:"paprika",img:"img/av/paprika.jpg",n:"Paprika",f:"paprika",src:"p",h:"rouge",z:1.32,x:49,y:34},
{k:"naoufel",img:"img/av/naoufel.jpg",n:"Naoufel",f:"j-ai-perdu-mon-corps",src:"p",h:"rouge",z:3.11,x:73,y:61},
{k:"kaneda",img:"img/av/kaneda.jpg",n:"Kaneda",f:"akira",src:"b",h:"rouge",z:5.2,x:49,y:7},
{k:"karaba",img:"img/av/karaba.jpg",n:"Karaba la sorcière",f:"kirikou-et-la-sorciere",src:"p",h:"rouge",z:1.8,x:79,y:11},
{k:"kirikou",img:"img/av/kirikou.jpg",n:"Kirikou",f:"kirikou-et-la-sorciere",src:"p",h:"rouge",z:3.11,x:11,y:46},
{k:"celestine",img:"img/av/celestine.jpg",n:"Célestine",f:"ernest-et-celestine",src:"p",h:"rouge",z:3.42,x:14,y:12},
{k:"chihiro",img:"img/av/chihiro.jpg",n:"Chihiro",f:"chihiro",src:"p",h:"rouge",z:2.01,x:49,y:45},
{k:"calcifer",img:"img/av/calcifer.jpg",n:"Calcifer",f:"chateau-ambulant",ft:"Le Château ambulant",h:"rouge"},
{k:"porco",img:"img/av/porco.jpg",n:"Porco Rosso",f:"porco-rosso",ft:"Porco Rosso",h:"rouge"},
{k:"kaguya",img:"img/av/kaguya.jpg",n:"Kaguya",f:"le-conte-de-la-princesse-kaguya",src:"p",h:"rose",z:2.28,x:34,y:80},
{k:"miles",img:"img/av/miles.jpg",n:"Miles Morales",f:"spider-verse",src:"p",h:"rose",z:2.05,x:49,y:32},
{k:"gwen",img:"img/av/gwen.jpg",n:"Gwen Stacy",f:"spider-verse",src:"p",h:"rose",z:3.11,x:86,y:58},
{k:"dog",img:"img/av/dog.jpg",n:"Dog",f:"mon-ami-robot",src:"p",h:"rose",z:2.85,x:38,y:60},
{k:"ponyo",img:"img/av/ponyo.jpg",n:"Ponyo",f:"ponyo",ft:"Ponyo sur la falaise",h:"rose"}
];
const AV_FIL={bleu:"saturate(.8) contrast(1.05)",vert:"saturate(.8) sepia(.15) contrast(1.05)",ocre:"saturate(.9) sepia(.3) contrast(1.05)",rouge:"saturate(.8) sepia(.12) hue-rotate(-6deg) contrast(1.05)",rose:"saturate(.85) sepia(.1) hue-rotate(-8deg) contrast(1.05)"};
/* anciens avatars en prise de vue réelle retirés -> remplaçant d’animation proche (couleur ou esprit) */
const AV_REMAP={travis:"kaneda",amelie:"celestine",leon:"ame",mia:"mima",samourai:"seita",marion:"paprika",jack:"karaba",neo:"roz",leia:"kaguya",han:"woody",luke:"taki",deckard:"draag",alex:"kaneda",ilsa:"gwen",cleo:"marjane",doinel:"garcon",ripley:"suzu",furiosa:"kirikou",dorothy:"chihiro",vito:"simba",suli:"kaguya",diouana:"karaba",jeanne:"yuki",indy:"woody"};
const persoOf=k=>AV_PERSOS.find(p=>p.k===k)||(typeof k==="string"&&Object.prototype.hasOwnProperty.call(AV_REMAP,k)?AV_PERSOS.find(p=>p.k===AV_REMAP[k]):undefined);
function persoStyle(p){
  /* v112 : vraie image carrée recadrée sur le visage (img/av/<k>.jpg) ; repli = ancien recadrage d’une affiche TMDB */
  if(p&&p.img&&/^img\/av\/[a-z0-9-]+\.jpg$/.test(p.img))return "background:#1B1E27 url('"+p.img+"') center/cover no-repeat;filter:"+(p.fx||AV_FIL[p.h]||"none");
  const u=p&&typeof TMDB!=="undefined"&&TMDB[p.f]&&TMDB[p.f][p.src];
  if(!u||/['")\s]/.test(u))return "";
  return "background:#1B1E27 url('"+u+"') no-repeat;background-size:"+Math.round(p.z*100)+"%;background-position:"+p.x+"% "+p.y+"%;filter:"+(p.fx||AV_FIL[p.h]||"none");
}
DBREADY.push(()=>loadMe());
async function loadMe(){
  if(!USER)return;
  try{ME=await USER.me();}catch(e){}
  try{CANEDIT=!!(await USER.canEdit());}catch(e){}
  renderStats();
  if(/^#(profil$|film-|jfilm-)/.test(location.hash)||location.hash===""||location.hash==="#")softRoute();
}
const okId=id=>typeof id==="string"&&/^[A-Za-z0-9_-]{8,64}$/.test(id);
function avHTML(av,url,cls,label){
  cls="av"+(cls?" "+cls:"");
  if(av&&av.k==="perso"){const p=persoOf(av.p),st=p?persoStyle(p):"";if(st)return '<span class="'+cls+' av-perso" style="'+esc(st)+'" role="img" aria-label="Avatar : '+esc(p.n)+'"></span>';}
  if(av&&(av.k==="perso"||av.k==="ic"))return '<span class="'+cls+' av-ic av-sil" aria-hidden="true">'+AV_SIL+'</span>'; /* ancien avatar émoji ou personnage inconnu : silhouette */
  const ph=av&&av.k==="photo"&&AV_PHOTO_OK(av.d)?av.d:null; /* v107 : photo recadrée en data-URL (copie publique) */
  const src=ph||(av&&av.k==="asset"&&okId(av.id)?blobUrl(av.id):url);
  if(src)return '<img loading="lazy" decoding="async" class="'+cls+'" src="'+esc(src)+'" alt=""'+(url&&src!==url?' data-fb="'+esc(url)+'"':'')+'>';
  return '<span class="'+cls+' av-ic av-sil" aria-hidden="true">'+AV_SIL+'</span>';
}
/* silhouette neutre (v107) : remplace l’initiale et l’émoji de repli */
const AV_SIL='<svg viewBox="0 0 40 40" width="100%" height="100%" focusable="false"><rect width="40" height="40" fill="#2A2E38"/><circle cx="20" cy="15.5" r="7" fill="#8A909C"/><path d="M5 40c0-9.5 6.7-14.5 15-14.5S35 30.5 35 40z" fill="#8A909C"/></svg>';
const AV_PHOTO_OK=d=>typeof d==="string"&&d.length<120000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(d);
document.addEventListener("error",e=>{const t=e.target;if(t&&t.tagName==="IMG"&&t.dataset&&t.dataset.fb){const f=t.dataset.fb;t.removeAttribute("data-fb");t.src=f;}},true);
function myAv(){return S.prefs.avatar||{k:"claude"};}
function avPublic(){const a=myAv();return a.k==="asset"&&okId(a.id)?{k:"asset",id:a.id}:a.k==="perso"&&persoOf(a.p)?{k:"perso",p:persoOf(a.p).k}:a.k==="photo"&&typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase"&&AV_PHOTO_OK(a.d)?{k:"photo",d:a.d}:{k:"claude"};}
/* v107 : libellé du compte = pseudo Letterboxd, sinon prénom claude.ai, sinon « Mon compte » */
function acctName(){
  const p=typeof lbxNorm==="function"?lbxNorm(S.prefs.lbx):"";
  return p||(ME&&ME.name?String(ME.name).split(/\s+/)[0]:"")||"Mon compte";
}
function avChip(){
  const nm=acctName(),L=(h,l)=>'<a href="#'+h+'">'+l+'</a>';
  return '<details class="me-menu"><summary class="me-chip" aria-label="Menu du compte : '+esc(nm)+'">'+avHTML(myAv(),ME&&ME.avatarUrl,"",ME&&ME.name)+'<span class="me-l">'+(typeof nameHTML==="function"?nameHTML(nm,colsDone()):esc(nm))+'</span><span class="me-car" aria-hidden="true">▾</span></summary>'+
    '<nav class="me-drop" aria-label="'+esc(nm)+'">'+(typeof pubNoAcc==="function"&&pubNoAcc()?'<p class="note" style="margin:0;padding:8px 12px;max-width:240px;text-transform:none;letter-spacing:0">'+PUB_NOACC+'</p><hr>':"")+(typeof cxOut==="function"&&cxOut()?'<div class="cx-menu">'+cxButtons("cxm")+'</div><hr>':"")+L("","Accueil")+L("profil","Profil")+L("journal","Journal")+L("journal-avoir","À voir")+L("journal-stats","Stats")+
    '<hr>'+L("mon-classement","Mon classement")+L("collection","Collection")+L("bibliotheque","Ma bibliothèque")+L("bo","Bandes originales")+L("badges","Badges")+'<hr>'+L("amis","Amis")+(DB&&UID?L("messages","Messages"):"")+L("classement","Classement entre amis")+'<hr>'+L("reglages","Réglages")+(typeof cxOut==="function"&&!cxOut()&&typeof BACKEND!=="undefined"&&BACKEND.account&&BACKEND.account()?'<hr><p class="cx-who">Connecté : <b>'+esc(BACKEND.account().email||"compte")+'</b><a href="#reglages">Voir le compte</a></p>':"")+'</nav></details>';
}
document.addEventListener("click",e=>{document.querySelectorAll("details.me-menu[open]").forEach(d=>{if(!d.contains(e.target)||e.target.closest(".me-drop a"))d.removeAttribute("open");});});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll("details.me-menu[open]").forEach(d=>{d.removeAttribute("open");const su=d.querySelector("summary");if(su)su.focus();});});
function setAvatar(patch){
  S.prefs.avatar=Object.assign({},myAv(),patch,{t:Date.now()});
  if(S.prefs.avatar.k!=="photo")delete S.prefs.avatar.d; /* pas de donnée lourde gardée une fois la photo retirée */
  save();syncProfile();renderStats();
  if(location.hash==="#profil")route();
}
function avatarSection(){
  const av=myAv(),can=!!ASSETS,pc=av.k==="perso"?persoOf(av.p):null;
  return '<section class="card avcard"><p class="eyebrow">Photo de profil</p><div class="avpick">'+
    '<button class="avopt'+(av.k==="claude"?" on":"")+'" data-act="av-claude">'+avHTML(null,ME&&ME.avatarUrl,"av-m",ME&&ME.name)+'<span>Photo du compte</span></button>'+
    (!can&&av.k==="photo"&&AV_PHOTO_OK(av.d)?'<button class="avopt on" data-act="av-photo">'+avHTML(av,null,"av-m")+'<span>Ma photo</span></button><button class="avopt" data-act="av-rm"><span>Retirer la photo</span></button>':'')+
    (!can?'<button class="avopt" data-act="av-pick"><span class="av av-m av-ic av-add" aria-hidden="true">+</span><span>'+(av.k==="photo"?"Changer de photo":"Choisir une photo")+'</span></button>':'')+
    (can?(okId(av.id)?'<button class="avopt'+(av.k==="asset"?" on":"")+'" data-act="av-asset">'+avHTML({k:"asset",id:av.id},null,"av-m")+'<span>Ma photo</span></button>':'')+
      '<button class="avopt" data-act="av-pick"><span class="av av-m av-ic av-add" aria-hidden="true">+</span><span>'+(okId(av.id)?"Changer de photo":"Envoyer une photo")+'</span></button>':'')+
    '</div><p class="note">Ou un personnage de film :</p><div class="avglyphs">'+AV_PERSOS.filter(p=>persoStyle(p)).map(p=>{const fm=(typeof FILMS!=="undefined"&&FILMS.find(f=>f.id===p.f))||null,lb=p.n+(fm?" (« "+fm.t+" »)":p.ft?" (« "+p.ft+" »)":"");return '<button class="avg avp'+(pc&&pc.k===p.k?" on":"")+'" data-act="av-perso" data-p="'+p.k+'" style="'+esc(persoStyle(p))+'" aria-pressed="'+!!(pc&&pc.k===p.k)+'" aria-label="'+esc(lb)+'" title="'+esc(lb)+'"></button>';}).join("")+'</div><p class="note">Images : TMDB</p>'+
    ('<input id="av-file" type="file" accept="image/jpeg,image/png,image/webp" class="sr" tabindex="-1">')+
    '<p class="note" id="av-msg">'+(can?'Pour reprendre ta photo Letterboxd : ouvre ton profil Letterboxd, enregistre ta photo sur ton appareil (appui long sur mobile), puis envoie-la ici. Tu pourras la recadrer avant l’envoi.':'Ta photo reste sur cet appareil (réduite à 256 px). Tes amis verront ton icône ou la silhouette tant que le partage en ligne n’est pas activé.')+'</p></section>';
}
/* Recadrage générique : cropImage(file,{title,ratios:[{l,r}],round,max}) -> Promise<{blob,w,h}|null> */
function cropImage(file,o){
  return new Promise((resolve,reject)=>{
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>buildCropper(im,url,o||{},resolve);
    im.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("lecture"));};
    im.src=url;
  });
}
function openCropper(file){
  const say=t=>{const m=document.getElementById("av-msg");if(m)m.textContent=t;};
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){say("Choisis une image JPEG, PNG ou WebP.");return;}
  cropImage(file,{title:"Recadrer ta photo",ratios:[{l:"Carré",r:1}],round:true,max:ASSETS?360:512})
    .then(res=>{if(res)(ASSETS?uploadAvatar:savePhotoLocal)(res.blob);})
    .catch(()=>say("Impossible de lire cette image."));
}
function buildCropper(im,url,o,resolve){
  const ratios=o.ratios&&o.ratios.length?o.ratios:[{l:"Carré",r:1}],max=o.max||1600;
  const prev=document.activeElement,wrap=document.createElement("div");
  wrap.className="crop-wrap";wrap.setAttribute("role","dialog");wrap.setAttribute("aria-modal","true");wrap.setAttribute("aria-label",o.title||"Recadrer l’image");
  wrap.innerHTML='<div class="crop-box'+(o.round?"":" wide")+'"><p class="eyebrow">'+esc(o.title||"Recadrer l’image")+'</p>'+
    (ratios.length>1?'<div class="filters crop-r" role="group" aria-label="Format">'+ratios.map((x,i)=>'<button type="button" data-r="'+i+'" aria-pressed="'+(i===0)+'">'+esc(x.l)+'</button>').join("")+'</div>':'')+
    '<div class="crop-view" tabindex="0" aria-label="Image à recadrer : flèches pour déplacer, plus et moins pour zoomer"><img loading="lazy" decoding="async" alt="" draggable="false"><span class="crop-mask'+(o.round?" round":"")+'" aria-hidden="true"></span></div>'+
    '<label class="crop-z"><span>Zoom</span><input type="range" min="1" max="4" step="0.01" value="1"></label>'+
    '<p class="note">Fais glisser l’image pour choisir ce qui reste'+(o.round?" dans le cercle":"")+'. Molette ou pincement pour zoomer.</p>'+
    '<div class="row"><button class="btn ghost" type="button" data-c="no">Annuler</button><button class="btn primary" type="button" data-c="ok">Valider</button></div></div>';
  document.body.appendChild(wrap);
  const view=wrap.querySelector(".crop-view"),img=view.querySelector("img"),zr=wrap.querySelector(".crop-z input");
  img.src=url;
  const w=im.naturalWidth,h=im.naturalHeight;
  let ratio=ratios[0].r||w/h;
  let VW=0,VH=0,bs=1,z=1,x=0,y=0;
  function setup(){view.style.aspectRatio=String(ratio);view.style.setProperty("--r",ratio);VW=view.clientWidth||300;VH=VW/ratio;bs=Math.max(VW/w,VH/h);z=1;zr.value=1;x=(VW-w*bs)/2;y=(VH-h*bs)/2;draw();}
  function draw(){const k=bs*z;x=Math.min(0,Math.max(VW-w*k,x));y=Math.min(0,Math.max(VH-h*k,y));
    img.style.width=w*k+"px";img.style.height=h*k+"px";img.style.transform="translate("+x+"px,"+y+"px)";}
  function zoomTo(nz,cx,cy){nz=Math.max(1,Math.min(4,nz));if(cx==null){cx=VW/2;cy=VH/2;}const k=nz/z;x=cx-(cx-x)*k;y=cy-(cy-y)*k;z=nz;zr.value=z;draw();}
  function fit(){const n=view.clientWidth;if(n&&n!==VW){const k=n/VW;x*=k;y*=k;bs*=k;VW=n;VH=n/ratio;draw();}}
  setup();
  const pts=new Map();let pinch=null;
  view.addEventListener("pointerdown",e=>{try{view.setPointerCapture(e.pointerId);}catch(_){}pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2){const q=Array.from(pts.values());pinch={d:Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y)||1,z:z};}});
  view.addEventListener("pointermove",e=>{const p0=pts.get(e.pointerId);if(!p0)return;const dx=e.clientX-p0.x,dy=e.clientY-p0.y;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===2&&pinch){const q=Array.from(pts.values()),r=view.getBoundingClientRect();zoomTo(pinch.z*Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y)/pinch.d,(q[0].x+q[1].x)/2-r.left,(q[0].y+q[1].y)/2-r.top);}
    else if(pts.size===1){x+=dx;y+=dy;draw();}});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;};
  view.addEventListener("pointerup",up);view.addEventListener("pointercancel",up);
  view.addEventListener("wheel",e=>{e.preventDefault();const r=view.getBoundingClientRect();zoomTo(z*Math.exp(-e.deltaY*0.0015),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  zr.addEventListener("input",()=>zoomTo(+zr.value));
  const onKey=e=>{
    if(e.key==="Escape"){e.preventDefault();close(null);return;}
    if(e.target!==view)return;
    const m={ArrowLeft:[10,0],ArrowRight:[-10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key];
    if(m){e.preventDefault();x+=m[0];y+=m[1];draw();}
    else if(e.key==="+"||e.key==="="){e.preventDefault();zoomTo(z*1.1);}
    else if(e.key==="-"){e.preventDefault();zoomTo(z/1.1);}
  };
  document.addEventListener("keydown",onKey);window.addEventListener("resize",fit);
  let done=false;
  function close(res){if(done)return;done=true;wrap.remove();URL.revokeObjectURL(url);document.removeEventListener("keydown",onKey);window.removeEventListener("resize",fit);if(prev&&prev.focus)prev.focus({preventScroll:true});resolve(res);}
  wrap.addEventListener("click",e=>{
    const rb=e.target.closest("[data-r]");
    if(rb){ratio=ratios[+rb.dataset.r].r||w/h;wrap.querySelectorAll("[data-r]").forEach(b=>b.setAttribute("aria-pressed",String(b===rb)));setup();return;}
    const b=e.target.closest("[data-c]");if(!b)return;
    if(b.dataset.c==="no"){close(null);return;}
    b.disabled=true;
    const k=bs*z,sw=VW/k,sh=VH/k,sc=Math.min(1,max/Math.max(sw,sh)),ow=Math.max(1,Math.round(sw*sc)),oh=Math.max(1,Math.round(sh*sc));
    const cv=document.createElement("canvas");cv.width=ow;cv.height=oh;
    const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,ow,oh);
    ctx.drawImage(im,-x/k,-y/k,sw,sh,0,0,ow,oh);
    cv.toBlob(bl=>close(bl?{blob:bl,w:ow,h:oh}:null),"image/jpeg",0.88);
  });
  wrap.querySelector('[data-c="ok"]').focus({preventScroll:true});
}
/* v107 : hors claude.ai (pas d’ASSETS) la photo carrée est réduite à 256 px et stockée en data-URL JPEG < 50 Ko dans S.prefs.avatar */
async function savePhotoLocal(b){
  const say=t=>{const m=document.getElementById("av-msg");if(m)m.textContent=t;};
  say("Enregistrement de la photo…");
  try{
    const url=URL.createObjectURL(b);
    const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error("lecture"));i.src=url;}).finally(()=>URL.revokeObjectURL(url));
    const cv=document.createElement("canvas");cv.width=cv.height=256;
    const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,256,256);ctx.drawImage(im,0,0,256,256);
    let out=null;
    for(let q=0.85;q>=0.45;q-=0.05){
      out=await new Promise(ok=>cv.toBlob(ok,"image/jpeg",q));
      if(!out)throw new Error("encodage");
      if(out.size<50000)break;
    }
    if(!out||out.size>=50000)throw new Error("trop lourd");
    const d=typeof BACKEND!=="undefined"&&BACKEND.blobToDataUrl?await BACKEND.blobToDataUrl(out):await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(new Error("lecture"));r.readAsDataURL(out);});
    if(!AV_PHOTO_OK(d))throw new Error("format");
    setAvatar({k:"photo",d});
    toast("Photo de profil mise à jour");
  }catch(e){
    console.warn(e);
    say("Impossible de lire ou d’enregistrer cette image. Essaie une autre photo (JPEG, PNG ou WebP).");
  }
}
async function uploadAvatar(b){
  const say=t=>{const m=document.getElementById("av-msg");if(m)m.textContent=t;};
  if(!ASSETS){say("L’envoi de photo n’est pas disponible ici.");return;}
  say("Envoi de la photo…");
  try{
    const up=await ASSETS.upload(b,{type:"image/jpeg"});
    const old=myAv().id;
    setAvatar({k:"asset",id:up.id});
    if(old&&old!==up.id)ASSETS.delete(old).catch(()=>{});
    toast("Photo de profil mise à jour");
  }catch(e){
    console.warn(e);const c=e&&e.code;
    say(c==="too_large"?"Image trop lourde.":c==="quota_or_state"?"L’espace de stockage du site est plein.":c==="rate_limited"?"Trop d’envois d’un coup : réessaie dans un instant.":c==="not_granted"?"Tu n’as pas le droit d’envoyer des fichiers sur ce site.":"L’envoi n’a pas abouti. Réessaie.");
  }
}
ACTS["av-claude"]=()=>setAvatar({k:"claude"});
ACTS["av-asset"]=()=>setAvatar({k:"asset"});
ACTS["av-photo"]=()=>setAvatar({k:"photo"});
ACTS["av-rm"]=()=>{setAvatar({k:"claude"});toast("Photo retirée");};
ACTS["av-pick"]=()=>{const i=document.getElementById("av-file");if(i){i.value="";i.click();}};
ACTS["av-perso"]=el=>{if(persoOf(el.dataset.p)){setAvatar({k:"perso",p:el.dataset.p});toast("Avatar : "+persoOf(el.dataset.p).n);}};
CHANGES.push(e=>{const i=e.target.closest("#av-file");if(i&&i.files[0])openCropper(i.files[0]);});

/* ---------- profil ---------- */
let profileTimer=null,lastProfile="";
function myProfileData(){
  const E=jn(),real={};
  E.forEach(e=>{const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);if(f)real[f.r]=(real[f.r]||0)+1;});
  return {
    xp:S.xp,niveau:level(S.xp).name,serie:streak(),seances:doneCount(),filmsProg:Object.keys(S.seen).length,
    journal:E.length,pays:Object.keys(S.stamps).length,cartes:Object.keys(S.cards).length,dbl:Object.keys(S.cards).filter(k=>S.cards[k]>1).slice(0,150),co:Object.keys(S.cards).filter(k=>S.cards[k]>0).slice(0,400),col:typeof colsDone==="function"?colsDone():[],
    badges:BADGES.filter(b=>S.badges&&S.badges[b.id]).sort((a,b)=>b.t-a.t).map(b=>b.id).slice(0,12),nbBadges:Object.keys(S.badges||{}).length,
    coeurs:E.filter(e=>e.like).slice(0,6).map(e=>e.t),
    annee:E.filter(e=>(e.date||"").startsWith(todayStr().slice(0,4))).length,avoir:typeof JOURNAL!=="undefined"?JOURNAL.watch.length:0,h:notesHist(E),
    bn:(u=>BG_OK(u)||(typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase"&&BN_PHOTO_OK(u))?u:"")(bnUrl(S.prefs.banner)),bx:bnX(S.prefs.banner),
    lbx:typeof lbxNorm==="function"?lbxNorm(S.prefs.lbx):"",
    rec:E.slice(0,8).map(e=>[String(e.t||"").slice(0,120),+e.a||0,+e.r||0,e.like?1:0,String(e.date||"").slice(0,10)]),
    av:avPublic(),
    cineastes:Object.keys(real).sort((a,b)=>real[b]-real[a]).slice(0,3),
    listes:typeof lstPublic==="function"?lstPublic():[],
    rk:typeof rkPublic==="function"?rkPublic():[],
    maj:todayStr(),
    ...(typeof BACKEND!=="undefined"?BACKEND.profileExtra():{})
  };
}
function syncProfile(){
  if(!DB||!UID)return;
  clearTimeout(profileTimer);
  profileTimer=setTimeout(()=>{
    const ref=DB.doc("profils/"+UID);
    if(S.prefs.public===false){if(lastProfile!=="off"){lastProfile="off";ref.delete().catch(()=>{});}return;}
    const d=myProfileData(),body=JSON.stringify(Object.assign({},d,{maj:""}));
    if(body===lastProfile)return;
    lastProfile=body;
    ref.set(d).catch(e=>{console.warn("Profil",e);lastProfile="";});
  },3000);
}
function favPosters(p,isMe){
  if(isMe){
    const seen=new Set(),out=[];
    jn().forEach(e=>{if(!e.like||out.length>=6)return;const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a),k=f?"f"+f.id:"j"+jslug(e.t,e.a);if(seen.has(k))return;seen.add(k);
      out.push(f?poster(f):jPoster({slug:jslug(e.t,e.a),t:e.t,a:e.a}));});
    return out;
  }
  return (p.coeurs||[]).map(t=>{const f=findFilmByTitle(t);return f?poster(f):'<span class="poster" style="'+grad(hashKey(norm(t)||"film"))+'"><span class="po-motif">Coup de cœur</span><span class="po-t">'+esc(t)+'</span></span>';});
}
function topReal(){
  const real={};
  jn().forEach(e=>{const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);if(f&&f.r)real[f.r]=(real[f.r]||0)+1;});
  return Object.keys(real).sort((a,b)=>real[b]-real[a]).slice(0,6).map(k=>[k,real[k]]);
}
function notesHist(E){const h=Array(10).fill(0);E.forEach(e=>{const r=Math.round((+e.r||0)*2);if(r>=1&&r<=10)h[r-1]++;});return h;}
function recPoster(x){const f=findFilmByTitle(x[0],x[1]);return f?poster(f):jPoster({slug:jslug(x[0],x[1]),t:x[0],a:x[1]});}
const BN_OK=u=>typeof u==="string"&&/^\/_blob\/[A-Za-z0-9_-]{8,64}$/.test(u);
const BN_PHOTO_OK=d=>typeof d==="string"&&d.length<165000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d);
const BN_X_OK=x=>typeof x==="string"&&/^\d{1,3}% \d{1,3}%$/.test(x);
/* v108 : galerie prête de bandeaux (cadrage x = background-position de la bande 3:1) */
const BN_GAL=[
  {f:"metropolis",x:"50% 12%"},{f:"lumieres-de-la-ville",x:"50% 15%"},{f:"atalante",x:"50% 5%"},{f:"rashomon",x:"50% 20%"},
  {f:"pather-panchali",x:"50% 22%"},{f:"quatre-cents-coups",x:"50% 10%"},{f:"dolce-vita",x:"50% 40%"},{f:"lawrence",x:"50% 12%"},
  {f:"septieme-sceau",x:"50% 70%"},{f:"touki-bouki",x:"50% 12%"},{f:"totoro",x:"50% 14%"},{f:"chungking-express",x:"50% 28%"},
  {f:"gout-cerise",x:"50% 15%"},{f:"in-the-mood",x:"50% 3%"},{f:"parasite",x:"50% 12%"},{f:"interstellar",x:"50% 45%"}
];
const bnX=b=>b&&b.k==="f"&&BN_X_OK(b.x)?b.x:"";
const bnIsOwn=b=>!!b&&(b.k==="asset"&&okId(b.id)||b.k==="photo"&&BN_PHOTO_OK(b.d));
function bnUrl(b){if(!b)return null;if(b.k==="f"){const T=TMDB[b.id];return T&&T.b||null;}if(b.k==="j"&&typeof affB==="function")return affB(b.slug);if(b.k==="asset"&&okId(b.id))return blobUrl(b.id);if(b.k==="photo"&&BN_PHOTO_OK(b.d))return b.d;return null;}
function pfBack(p,isMe){
  const tb=f=>f&&TMDB[f.id]&&TMDB[f.id].b?TMDB[f.id].b:null;
  if(isMe){const u=bnUrl(S.prefs.banner);if(BG_OK(u)||BN_PHOTO_OK(u))return u;}
  else if(BG_OK(p.bn)||BN_PHOTO_OK(p.bn))return p.bn;
  if(isMe){const E=jn();for(const e of E.filter(e=>e.like).concat(E.slice(0,30))){const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);const u=f?tb(f):(typeof affB==="function"?affB(jslug(e.t,e.a)):null);if(u)return u;}return null;}
  for(const t of (p.coeurs||[]).concat((p.rec||[]).map(x=>x[0]))){const u=tb(findFilmByTitle(t));if(u)return u;}
  return null;
}
/* v108 : profil sur téléphone (repliables mémorisés, section « Modifier le profil » construite à l'ouverture) */
const pfPh=()=>matchMedia("(max-width:640px)").matches;
const PF_OPEN=(()=>{try{return JSON.parse(sessionStorage.getItem("pf-open")||"{}")||{};}catch(e){return {};}})();
function pfSave(){try{sessionStorage.setItem("pf-open",JSON.stringify(PF_OPEN));}catch(e){}}
function pfFold(key,title,inner,cls){
  if(!pfPh())return '<section class="lb-sec'+(cls?" "+cls:"")+'">'+title.h+inner+'</section>';
  return '<details class="lb-sec pf-fold'+(cls?" "+cls:"")+'" data-pfk="'+key+'"'+(PF_OPEN[key]?" open":"")+'><summary>'+title.t+'</summary>'+inner+'</details>';
}
function shareSection(){
  return '<section class="card"><p class="eyebrow">Partage</p><label class="seen"><input type="checkbox" id="pub"'+(S.prefs.public!==false?" checked":"")+'> Rendre mon profil visible par les personnes qui ont accès au site</label>'+
    '<p class="note">Visibles : ton avatar, ton grade, tes chiffres, tes coups de cœur et tes 8 derniers films notés (titre, note, date). Tes critiques restent privées.</p><p class="note">Pour inviter des amis : page <a href="#amis">Amis</a>, bouton « Inviter un ami ». Il crée un lien valable 14 jours ; dès que ton ami l’ouvre et se connecte, vous êtes amis. Tu peux aussi chercher un cinéphile par son nom. Chacun garde sa propre progression.</p>'+
    '<div class="row"><a class="btn" href="#classement">Voir le classement</a></div></section>';
}
function pfEditWire(){
  const bq=document.getElementById("bn-q");if(bq)bq.addEventListener("input",()=>bnFilter(bq.value));
  const pub=document.getElementById("pub");
  if(pub)pub.addEventListener("change",()=>{S.prefs.public=pub.checked;save();toast(pub.checked?"Profil visible":"Profil masqué");});
}
function pfEditFill(){
  const b=document.getElementById("pf-edit-body");
  if(b&&!b.dataset.ok){b.dataset.ok="1";b.innerHTML=bannerSection()+avatarSection()+shareSection();pfEditWire();}
}
document.addEventListener("toggle",e=>{
  const d=e.target;if(!d||!d.dataset||!d.dataset.pfk)return;
  PF_OPEN[d.dataset.pfk]=d.open;pfSave();
  if(d.dataset.pfk==="edit"&&d.open)pfEditFill();
},true);
function bannerSection(){
  const cur=S.prefs.banner,seen=new Set(),c=[];
  const add=(k,v,t,a,u)=>{const key=k+v;if(!BG_OK(u)||seen.has(key))return;seen.add(key);c.push({k,v,t,a,u});};
  const E=jn();
  E.filter(e=>e.like).concat(E).forEach(e=>{const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);if(f)add("f",f.id,f.t,f.a,TMDB[f.id]&&TMDB[f.id].b);else if(typeof affB==="function"){const sl=jslug(e.t,e.a);add("j",sl,e.t,e.a,affB(sl));}});
  FILMS.forEach(f=>add("f",f.id,f.t,f.a,TMDB[f.id]&&TMDB[f.id].b));
  const on=x=>cur&&!cur.x&&cur.k===x.k&&(cur.id===x.v||cur.slug===x.v);
  const gal=BN_GAL.filter(g=>TMDB[g.f]&&BG_OK(TMDB[g.f].b)).map(g=>{const f=typeof filmById==="function"?filmById(g.f):null,t=f?f.t:g.f,o=cur&&cur.k==="f"&&cur.id===g.f&&cur.x===g.x;
    return '<button class="bn-gl'+(o?" on":"")+'" data-act="pf-bn" data-k="f" data-v="'+esc(g.f)+'" data-x="'+esc(g.x)+'" aria-pressed="'+o+'" aria-label="'+esc(t)+'" title="'+esc(t)+'"><img loading="lazy" decoding="async" src="'+esc(TMDB[g.f].b)+'" alt="" loading="lazy" style="object-position:'+esc(g.x)+'"></button>';}).join("");
  const own=bnIsOwn(cur);
  return '<section class="card bncard" id="bn-sec"><div class="row" style="justify-content:space-between"><p class="eyebrow">Bandeau du profil</p><button class="mini'+(cur&&cur.k?"":" on")+'" data-act="pf-bn" data-k="">Automatique</button></div>'+
    '<div class="bn-tools"><button class="mini" data-act="bn-pick">Mon image</button>'+(own?'<button class="mini" data-act="bn-rm">Retirer</button>':'')+'<input id="bn-file" type="file" accept="image/*" class="sr" tabindex="-1" aria-label="Choisir une image de bandeau"></div><p class="note" id="bn-msg" role="status" aria-live="polite"></p>'+
    (gal?'<p class="note">Une sélection prête à l’emploi :</p><div class="bn-gal">'+gal+'</div><p class="note">Ou n’importe quel autre film :</p>':'')+
    '<p class="note">Choisis l’image d’un film pour le haut de ton profil : tes coups de cœur et ton journal d’abord, puis les films du site. Tes amis la voient aussi.</p>'+
    '<label class="bn-find"><span class="sr">Chercher un film</span><input id="bn-q" type="search" placeholder="Chercher un film ('+c.length+' images)…" autocomplete="off"></label>'+
    '<div class="bn-grid" id="bn-grid">'+c.map((x,i)=>'<button class="bn-opt'+(on(x)?" on":"")+'" data-act="pf-bn" data-k="'+x.k+'" data-v="'+esc(x.v)+'" data-t="'+esc(norm(x.t))+'"'+(i>=24?' hidden':'')+'><img loading="lazy" decoding="async" src="'+x.u+'" alt="" loading="lazy"><span>'+esc(x.t)+(x.a?' <i>'+x.a+'</i>':'')+'</span></button>').join("")+'</div></section>';
}
function bnFilter(q){
  q=norm(q||"");let n=0;
  document.querySelectorAll("#bn-grid .bn-opt").forEach(b=>{const ok=q?fuzzy(b.dataset.t,q):n<24;b.hidden=!(ok&&n<60);if(ok)n++;});
}
ACTS["pf-bn"]=el=>{const k=el.dataset.k,old=S.prefs.banner;if(old&&old.k==="asset"&&okId(old.id)&&ASSETS)ASSETS.delete(old.id).catch(()=>{});S.prefs.banner=k==="f"?Object.assign({k:"f",id:el.dataset.v},BN_X_OK(el.dataset.x)?{x:el.dataset.x}:{},{t:Date.now()}):k==="j"?{k:"j",slug:el.dataset.v,t:Date.now()}:{t:Date.now()};save();syncProfile();toast(k?"Bandeau changé":"Bandeau automatique");const y=scrollY;route();requestAnimationFrame(()=>scrollTo(0,y));};
/* v108 : image perso du bandeau (claude.ai : asset ; ailleurs : data-URL JPEG réduite) */
const bnSay=t=>{const m=document.getElementById("bn-msg");if(m)m.textContent=t;};
function bnSet(b,msg){
  S.prefs.banner=Object.assign(b,{t:Date.now()});save();syncProfile();toast(msg);
  const y=scrollY;route();requestAnimationFrame(()=>scrollTo(0,y));
}
function openBnCropper(file){
  if(!/^image\//.test(file.type)){bnSay("Choisis un fichier image (JPEG, PNG ou WebP).");return;}
  cropImage(file,{title:"Recadrer ton bandeau",ratios:[{l:"Bandeau",r:3}],round:false,max:ASSETS?1500:1200})
    .then(res=>{if(res)(ASSETS?uploadBanner:saveBannerLocal)(res.blob);})
    .catch(()=>bnSay("Impossible de lire cette image."));
}
async function saveBannerLocal(b){
  bnSay("Enregistrement de l’image…");
  try{
    const url=URL.createObjectURL(b);
    const im=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error("lecture"));i.src=url;}).finally(()=>URL.revokeObjectURL(url));
    let out=null;
    for(const W of [1200,960]){
      const w=Math.min(W,im.naturalWidth||W),h=Math.max(1,Math.round(w/3));
      const cv=document.createElement("canvas");cv.width=w;cv.height=h;
      const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);ctx.drawImage(im,0,0,w,h);
      for(let q=0.85;q>=0.399;q-=0.05){
        out=await new Promise(ok=>cv.toBlob(ok,"image/jpeg",q));
        if(!out)throw new Error("encodage");
        if(out.size<118000)break;
      }
      if(out&&out.size<118000)break;
    }
    if(!out||out.size>=118000)throw new Error("trop lourd");
    const d=typeof BACKEND!=="undefined"&&BACKEND.blobToDataUrl?await BACKEND.blobToDataUrl(out):await new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(new Error("lecture"));r.readAsDataURL(out);});
    if(!BN_PHOTO_OK(d))throw new Error("format");
    bnSet({k:"photo",d},"Bandeau mis à jour");
  }catch(e){
    console.warn(e);
    bnSay("Impossible de lire ou d’enregistrer cette image. Essaie-en une autre (JPEG, PNG ou WebP).");
  }
}
async function uploadBanner(b){
  if(!ASSETS){bnSay("L’envoi d’image n’est pas disponible ici.");return;}
  bnSay("Envoi de l’image…");
  try{
    const up=await ASSETS.upload(b,{type:"image/jpeg"});
    const o=S.prefs.banner,old=o&&o.k==="asset"?o.id:null;
    bnSet({k:"asset",id:up.id},"Bandeau mis à jour");
    if(old&&old!==up.id)ASSETS.delete(old).catch(()=>{});
  }catch(e){
    console.warn(e);const c=e&&e.code;
    bnSay(c==="too_large"?"Image trop lourde.":c==="quota_or_state"?"L’espace de stockage du site est plein.":c==="rate_limited"?"Trop d’envois d’un coup : réessaie dans un instant.":c==="not_granted"?"Tu n’as pas le droit d’envoyer des fichiers sur ce site.":"L’envoi n’a pas abouti. Réessaie.");
  }
}
ACTS["bn-pick"]=()=>{const i=document.getElementById("bn-file");if(i){i.value="";i.click();}};
ACTS["bn-rm"]=()=>{const o=S.prefs.banner;if(o&&o.k==="asset"&&okId(o.id)&&ASSETS)ASSETS.delete(o.id).catch(()=>{});bnSet({},"Image retirée : bandeau automatique");};
CHANGES.push(e=>{const i=e.target.closest("#bn-file");if(i&&i.files[0])openBnCropper(i.files[0]);});
ACTS["pf-bn-go"]=()=>{const d=document.querySelector("details.pf-edit");if(d&&!d.open){d.open=true;PF_OPEN.edit=true;pfSave();}pfEditFill();const e=document.getElementById("bn-sec");if(e)e.scrollIntoView({behavior:"smooth",block:"start"});};
function shortDate(d){const p=String(d).split("-").map(Number);return p.length<3?"":new Date(p[0],p[1]-1,p[2]).toLocaleDateString("fr-FR",{day:"numeric",month:"short"});}
function pfHist(h){
  const mx=Math.max(1,...h),n=h.reduce((a,b)=>a+b,0);
  return '<div class="pf-hist" role="img" aria-label="Répartition de '+n+' notes, de une demi-étoile à cinq étoiles"><span class="ph-s">★</span><div class="ph-bars">'+
    h.map((c,i)=>'<i style="height:'+Math.max(3,Math.round(c/mx*100))+'%" title="'+String((i+1)/2).replace(".",",")+' ★ : '+c+' film'+(c>1?"s":"")+'"></i>').join("")+'</div><span class="ph-s">★★★★★</span></div>';
}
function stCell(poster,r,like){return '<div class="lb-cell">'+poster+'<div class="lb-st small">'+(r?stars(r):'')+(like?'<span class="s-heart on">'+IC.heart+'</span>':'')+'</div></div>';}
function vcMini(keys,isMe){
  const L=(keys||[]).slice(0,12).map(k=>{const fa=k.startsWith("fa:");return typeof cardById==="function"?cardById(fa?k.slice(3):k):null;}).filter(Boolean);
  if(!L.length)return vcHTML(keys,isMe);
  return '<div class="pf-vit">'+L.map(c=>{const f=c.kind==="Film"&&c.f&&c.f.id?c.f:null;
    return '<a class="pf-vc" href="'+(f?"#film-"+f.id:"#collection")+'">'+(f?poster(f):'<span class="pf-vc-i"'+(c.img?' style="background-image:url('+esc(c.img)+')"':'')+'>'+(c.img?'':esc(String(c.title||"?").charAt(0)))+'</span>')+'<span class="pf-vc-n">'+esc(c.title||(f&&f.t)||"")+'</span></a>';}).join("")+'</div>';
}
function profileCard(p,name,isMe,url){
  const E=isMe?jn():[],badges=(p.badges||[]).map(id=>BADGES.find(b=>b.id===id)).filter(Boolean);
  const nYear=isMe?E.filter(e=>(e.date||"").startsWith(todayStr().slice(0,4))).length:(p.annee||0);
  const nW=isMe?JOURNAL.watch.length:(p.avoir||0),bg=pfBack(p,isMe);
  const bpos=bg?(isMe?(bg===bnUrl(S.prefs.banner)?bnX(S.prefs.banner):""):(BN_X_OK(p.bx)&&bg===p.bn?p.bx:"")):"";
  const num=(n,l,h)=>(h?'<a class="pf-num" '+h+'>':'<div class="pf-num">')+'<b>'+n+'</b><span>'+l+'</span>'+(h?'</a>':'</div>');
  const favs=favPosters(p,isMe).slice(0,4),nLike=isMe?jn().filter(e=>e.like).length:favs.length;
  const rec=isMe?E.slice(0,4).map(e=>stCell(entryPoster(e),e.r,e.like)):(p.rec||[]).slice(0,4).map(x=>stCell(recPoster(x),x[2],x[3]));
  const revs=isMe?E.filter(e=>e.c&&String(e.c).trim()).slice(0,3):[];
  const diary=isMe?E.filter(e=>e.date).slice(0,8):(p.rec||[]).filter(x=>x[4]).slice(0,8).map(x=>({t:x[0],a:x[1],r:x[2],date:x[4]}));
  const h=isMe?notesHist(E):(Array.isArray(p.h)&&p.h.length===10?p.h:null),nH=h?h.reduce((a,b)=>a+b,0):0;
  const reals=isMe?topReal():(p.cineastes||[]).map(r=>[r,0]);
  const realLi=r=>{const c=CINEASTES.find(x=>norm(r[0]).includes(norm(x.nom)));
    return '<li><button class="linkish" data-act="films-go" data-vu="'+(isMe?"vus":"")+'" data-r="'+esc(r[0])+'">'+esc(r[0])+'</button>'+(r[1]?' <span class="mono muted">'+r[1]+' film'+(r[1]>1?"s":"")+'</span>':'')+(c?' · <a class="mono" href="#cineaste-'+c.id+'">portrait</a>':'')+'</li>';};
  const filmOf=e=>e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);
  const titleLink=e=>{const f=filmOf(e);return '<a href="'+(f?"#film-"+f.id:"#jfilm-"+jslug(e.t,e.a))+'"><em>'+esc(e.t)+'</em></a>';};
  return '<header class="pf-top"><div class="pf-banner'+(bg?"":" none")+'" style="'+(bg?"background-image:url('"+String(bg).replace(/['"\\()\s]/g,encodeURIComponent)+"')"+(bpos?";background-position:"+bpos:""):grad("recents"))+'">'+(isMe?'<button class="mini light pf-bn-btn" data-act="pf-bn-go">Changer le bandeau</button>':'')+'</div>'+
    '<div class="pf-head">'+avHTML(p.av,url,"av-xl",name)+'<div class="pf-id"><h1>'+nameHTML(name,isMe?colsDone():p.col)+'</h1><p class="mono">'+esc(p.niveau||"")+' · '+(p.xp||0)+' XP · série de '+(p.serie||0)+' jour'+((p.serie||0)>1?"s":"")+'</p></div>'+
    '<div class="pf-nums">'+num(p.journal||0,"Films",isMe&&'href="#films" data-act="films-go" data-vu="vus" data-sort="vu"')+num(nYear,"Cette année",isMe&&'href="#journal"')+num(nW,"À voir",isMe&&'href="#journal-avoir"')+num(p.nbBadges||0,"Badges",isMe&&'href="#badges"')+'</div></div></header>'+
    (isMe?'<nav class="filters pf-nav" aria-label="Mes films"><button data-act="films-go" data-vu="vus" data-sort="vu">Vus récemment</button><button data-act="films-go" data-vu="vus" data-sort="note">Mieux notés</button><button data-act="films-go" data-vu="coeurs">Coups de cœur</button><button data-act="films-go" data-vu="avoir">À voir</button><a href="#journal-stats">Stats</a><a href="#collection">Collection</a><a href="#bibliotheque">Ma bibliothèque · '+(typeof bibCount==="function"?bibCount():0)+' disque'+((typeof bibCount==="function"?bibCount():0)>1?"s":"")+'</a></nav>':'')+
    '<div class="pf-grid"><div class="pf-main">'+
      '<section class="lb-sec pf-s-fav">'+lbHead("Coups de cœur",isMe&&nLike>4?"#films":"",isMe?"Tous ("+nLike+")":"",' data-act="films-go" data-vu="coeurs"')+
        (favs.length?'<div class="pf-four">'+favs.join("")+'</div>':'<p class="muted">Pas encore de coup de cœur'+(isMe?" : touche le cœur en notant un film.":".")+'</p>')+'</section>'+
      (rec.length?pfFold("rec",{h:lbHead("Activité récente",isMe?"#journal":"",isMe?"Tout le journal":""),t:"Activité récente"},'<div class="pf-four">'+rec.join("")+'</div>'):'')+
      (revs.length?'<section class="lb-sec">'+lbHead("Critiques récentes",isMe?"#journal":"",isMe?"Plus":"")+'<ul class="pf-revs">'+revs.map(e=>'<li>'+entryPoster(e)+'<div><h3>'+titleLink(e)+(e.a?' <span class="muted">'+e.a+'</span>':'')+'</h3><p class="mono muted">'+(e.r?stars(e.r)+' · ':'')+(e.date?"vu le "+frDate(e.date):"")+(e.like?' · <span class="heart">♥</span>':'')+'</p><p>'+esc(String(e.c).slice(0,420))+(String(e.c).length>420?"…":"")+'</p></div></li>').join("")+'</ul></section>':'')+
      (typeof rkProfileSec==="function"?rkProfileSec(p,isMe):'')+(typeof lstProfileSec==="function"?lstProfileSec(p,isMe,p.uid):'')+
      pfFold("real",{h:lbHead("Cinéastes les plus vus","",""),t:"Cinéastes les plus vus"},(reals.length?'<ul class="clean">'+reals.map(realLi).join("")+'</ul>':'<p class="muted">Calculé à partir du journal, pour les films présents dans la base du site.</p>'))+
      (typeof vcHTML==="function"&&(isMe||(Array.isArray(p.vc)&&p.vc.length))?'<section class="lb-sec vc-sec">'+lbHead(isMe?"Ma vitrine de cartes":"Sa vitrine de cartes",isMe?"#collection":"",isMe?"Collection":"")+(pfPh()?vcMini:vcHTML)(isMe?vcList().filter(vcOwned):p.vc.filter(k=>typeof k==="string"),isMe)+'</section>':'')+
      (badges.length?'<section class="lb-sec pf-s-badges">'+lbHead("Badges",isMe?"#badges":"",isMe?"Tous":"")+'<div class="badges">'+badges.map(b=>badgeHTML(b,true)).join("")+'</div></section>':'')+
    '</div><aside class="pf-side">'+
      (isMe?'<section class="lb-sec pf-s-voir">'+lbHead("À voir","#journal-avoir",String(nW))+(nW?'<a class="pf-stack" href="#journal-avoir">'+JOURNAL.watch.slice(0,4).map(w=>watchPoster(w)).join("")+'</a>':'<p class="muted">Liste vide.</p>')+'</section>':'')+
      (diary.length?'<section class="lb-sec pf-s-diary">'+lbHead("Journal",isMe?"#journal":"",isMe?"Tout":"")+'<ul class="pf-diary">'+diary.map(e=>'<li><span class="pd-d">'+shortDate(e.date)+'</span><span class="pd-t">'+(isMe?titleLink(e):'<em>'+esc(e.t)+'</em>')+'</span><span class="pd-r">'+(e.r?stars(e.r):'')+'</span></li>').join("")+'</ul></section>':'')+
      (nH?'<section class="lb-sec">'+lbHead("Notes",isMe?"#journal-stats":"",isMe?nH+" notes":"")+pfHist(h)+'</section>':'')+
      '<section class="lb-sec">'+lbHead("Ciné-club",isMe?"#parcours":"",isMe?"Parcours":"")+'<ul class="pf-diary pf-club"><li><span class="pd-t">Séances</span><b>'+(p.seances||0)+'/30</b></li><li><span class="pd-t">Pays tamponnés</span><b>'+(p.pays||0)+'/'+PAYS.length+'</b></li><li><span class="pd-t">Cartes</span><b>'+(p.cartes||0)+'</b></li></ul></section>'+
    '</aside></div>';
}
async function viewProfil(id){
  setTab("moncine");
  const me=!id||id===UID;
  if(me){
    checkBadges();
    let name="Toi";
    if(typeof USER!=="undefined"&&USER){try{const m=await USER.me();name=m.name||"Toi";}catch(e){}}
    {const lp=typeof lbxNorm==="function"?lbxNorm(S.prefs.lbx):"";if(lp)name=lp;} /* v107 : pseudo Letterboxd en priorité */
    if(!/^#profil/.test(location.hash))return;
    const ph=pfPh();
    app().innerHTML=jTabs("p")+profileCard(myProfileData(),name,true,ME&&ME.avatarUrl)+(ph?
      '<details class="card pf-edit" data-pfk="edit"'+(PF_OPEN.edit?" open":"")+'><summary>Modifier le profil</summary><div id="pf-edit-body"></div></details>':
      bannerSection()+avatarSection()+shareSection());
    if(ph){if(PF_OPEN.edit)pfEditFill();}else pfEditWire();
    return;
  }
  app().innerHTML=back("#classement","Classement")+'<p class="muted">Chargement du profil…</p>';
  if(!DB){app().innerHTML=back("#classement","Classement")+'<div class="card"><p>'+(noAccMsg("Les profils arriveront avec les comptes, bientôt.","Les profils ne sont visibles que sur claude.ai."))+'</p></div>';return;}
  try{
    const snap=await DB.doc("profils/"+id).get();
    if(!snap.exists){app().innerHTML=back("#classement","Classement")+'<div class="card"><p>Ce profil est masqué ou n’existe plus.</p></div>';return;}
    let name="Un cinéphile",url=null;
    if(USER){const ps=await USER.profiles([id]);name=(ps[id]&&ps[id].name)||name;url=ps[id]&&ps[id].avatarUrl;}
    if(location.hash==="#profil-"+id)app().innerHTML=back("#classement","Classement")+profileCard(Object.assign({},snap.data(),{uid:id}),name,false,url);
  }catch(e){app().innerHTML=back("#classement","Classement")+'<div class="card"><p>Impossible de charger ce profil.</p></div>';}
}
async function viewClassement(){
  setTab("moncine");
  app().innerHTML=jTabs("p")+pageHead("Classement","Entre amis","Toutes les personnes qui ont accès au site et ont laissé leur profil visible.")+'<div id="lb"><p class="muted">Chargement…</p></div>';
  const box=document.getElementById("lb");
  if(!DB){box.innerHTML=emptyBlock("social");return;}
  syncProfile();
  try{
    const snap=await DB.collection("profils").orderBy("xp","desc").limit(50).get();
    const rows=snap.docs.map(d=>Object.assign({id:d.id},d.data()));
    let names={},urls={};
    if(USER&&rows.length){try{const ps=await USER.profiles(rows.map(r=>r.id));rows.forEach(r=>{names[r.id]=(ps[r.id]&&ps[r.id].name)||"";urls[r.id]=ps[r.id]&&ps[r.id].avatarUrl;});}catch(e){}}
    if(!document.getElementById("lb"))return;
    if(!rows.length){box.innerHTML='<div class="card"><p>Personne pour l’instant. Ton profil apparaîtra dans quelques secondes.</p></div>';return;}
    box.innerHTML='<div class="tablewrap"><table class="xpt lbt"><thead><tr><th>#</th><th>Cinéphile</th><th>Grade</th><th>XP</th><th>Séances</th><th>Pays</th><th>Badges</th></tr></thead><tbody>'+
      rows.map((r,i)=>'<tr class="'+(r.id===UID?"me":"")+'"><td class="mono">'+(i+1)+'</td><td><a class="lb-n" href="#profil-'+esc(r.id)+'">'+avHTML(r.av,urls[r.id],"av-s")+nameHTML(names[r.id]||(r.id===UID?"Toi":"Un cinéphile"),r.col)+'</a>'+(r.id===UID?' <span class="pill now">toi</span>':'')+'</td><td>'+esc(r.niveau||"")+'</td><td class="mono">'+(r.xp||0)+'</td><td class="mono">'+(r.seances||0)+'</td><td class="mono">'+(r.pays||0)+'</td><td class="mono">'+(r.nbBadges||0)+'</td></tr>').join("")+'</tbody></table></div>'+
      (rows.length<2?'<p class="note">Invite tes amis depuis la page <a href="#amis">Amis</a> (lien valable 14 jours) pour les voir apparaître ici.</p>':'');
  }catch(e){console.warn(e);box.innerHTML='<div class="card"><p>Le classement n’a pas pu être chargé. Réessaie dans un instant.</p></div>';}
}
ROUTES.badges=viewBadges;ROUTES.profil=()=>viewProfil();ROUTES.classement=viewClassement;
PATTERNS.push({re:/^profil-(u_[A-Za-z0-9_-]+)$/,fn:m=>viewProfil(m[1])});

/* fonds d'écran discrets : images des coups de cœur de chaque utilisateur */
const BGF={pool:null,sig:""};
/* v107 : sur la copie publique, TMDB[id].b est un chemin de fichier (tmdb/xxx-b.jpg), pas un /_blob/<id> : BN_OK le rejetait, d’où un fond vide */
const BG_OK=u=>BN_OK(u)||(typeof u==="string"&&/^tmdb\/[a-z0-9-]+-[pb]\.jpg$/.test(u));
function bgPool(){
  const E=jn(),sig=E.length+"|"+((S.prefs.banner&&S.prefs.banner.t)||0)+"|"+Object.keys(AFF).length+"|"+Object.keys(TMDB).length;
  if(BGF.pool&&BGF.sig===sig)return BGF.pool;
  const seen=new Set(),out=[],add=u=>{if(BG_OK(u)&&!seen.has(u)){seen.add(u);out.push(u);}};
  const img=e=>{const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);return f?(TMDB[f.id]&&TMDB[f.id].b):(typeof affB==="function"?affB(jslug(e.t,e.a)):null);};
  E.forEach(e=>{if(e.like)add(img(e));});
  add(bnUrl(S.prefs.banner));
  if(out.length<6)E.forEach(e=>{if((+e.r||0)>=4.5)add(img(e));});
  /* v107 : réserve tirée du catalogue quand le journal donne peu d’images (copie publique : journal vide) */
  if(out.length<8)FILMS.forEach(f=>add(TMDB[f.id]&&TMDB[f.id].b));
  BGF.pool=out;BGF.sig=sig;return out;
}
function bgFilm(h){
  const el=document.getElementById("bg-film");if(!el)return;
  if(/^profil/.test(h||"")){el.classList.remove("on");return;} /* v106c : le bandeau montre déjà l'image ; un fond fixe de moins à repeindre au défilement */
  const pool=S.prefs.bgoff?[]:bgPool();
  if(!pool.length){el.classList.remove("on");el.dataset.u="";return;}
  const k=(h||"accueil")+"|"+todayStr();let x=7;for(let i=0;i<k.length;i++)x=(x*31+k.charCodeAt(i))|0;
  let u=pool[Math.abs(x)%pool.length];
  if(h==="mon-classement"&&typeof rkBgUrl==="function"){const r=rkBgUrl();if(r)u=r;}
  if(el.dataset.u===u){el.classList.add("on");return;}
  el.dataset.u=u;el.classList.remove("on");
  const im=new Image();im.onload=()=>{if(el.dataset.u!==u)return;el.style.backgroundImage='url("'+u+'")';requestAnimationFrame(()=>el.classList.add("on"));};im.src=u;
}
ACTS["bg-set"]=el=>{S.prefs.bgoff=el.dataset.v==="0";save();viewReglages();bgFilm(location.hash.replace(/^#/,""));toast(S.prefs.bgoff?"Fond d’écran désactivé":"Fond d’écran activé");};
