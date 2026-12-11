"use strict";
/* ===================== Au cinéma : programmes et sorties ===================== */
const CINEMAS=[
  {id:"lille-ugc",nom:"UGC Ciné Cité Lille",ville:"Lille",type:"Multiplexe",zone:"nord"},
  {id:"lille-majestic",nom:"Le Majestic",ville:"Lille",type:"Centre-ville",zone:"nord"},
  {id:"lille-metropole",nom:"Le Métropole",ville:"Lille",type:"Art et essai",zone:"nord"},
  {id:"lille-univers",nom:"L’Univers",ville:"Lille",type:"Cinéma associatif",zone:"nord"},
  {id:"lomme-kinepolis",nom:"Kinepolis Lomme",ville:"Lomme",type:"Multiplexe",zone:"nord"},
  {id:"vda-melies",nom:"Le Méliès",ville:"Villeneuve-d’Ascq",type:"Art et essai",zone:"nord"},
  {id:"aix-renoir",nom:"Le Renoir",ville:"Aix-en-Provence",type:"Art et essai",zone:"aix"},
  {id:"aix-mazarin",nom:"Le Mazarin",ville:"Aix-en-Provence",type:"Art et essai",zone:"aix"},
  {id:"aix-institut",nom:"Institut de l’image",ville:"Aix-en-Provence",type:"Cinémathèque",zone:"aix"}
];
const ZONES={mes:"Mes cinémas",nord:"Lille et métropole",aix:"Aix-en-Provence",autre:"Une autre ville"};
const CINE={docs:{},loaded:false,unsub:null};
let cineZone=null,cineVO=false,cineLang="",cineQ="";
/* Langue des séances : « Français » (film français), « VO », « VF ». VF/Français seulement si le relevé connaît la langue (d.lg). */
function cineTags(f,d){return f.fr?' <span class="tag">Français</span>':(f.vo?' <span class="tag">VO</span>':'')+(d&&d.lg&&f.vf?' <span class="tag">VF</span>':'');}
function cineLgOn(list){return list.some(c=>(CINE.docs[c.id]||{}).lg);}
function cineKeep(f,d,lg){if(!lg)return !cineVO||f.vo;if(!cineLang)return true;if(cineLang==="vo")return !!f.vo&&!f.fr;if(!d.lg)return false;return cineLang==="vf"?!!f.vf:!!f.fr;}

DBREADY.push(db=>{
  try{
    CINE.unsub=db.collection("cine").onSnapshot(snap=>{
      snap.docs.forEach(d=>{CINE.docs[d.id]=d.data();});
      CINE.loaded=true;
      if(typeof lbxSync==="function")lbxSync();
      if(typeof cineAlertCheck==="function")cineAlertCheck();
      if(/^#(cinemas|sorties|bandes-annonces)/.test(location.hash)&&!document.activeElement.closest("input"))softRoute();
    },err=>{console.warn("Programmes",err);CINE.loaded=true;});
  }catch(e){console.warn(e);}
});
function searchLink(c){return "https://www.google.com/search?q="+encodeURIComponent(c.nom+" "+c.ville+" programme séances");}
function cineTabs(cur){return '<nav class="subtabs"><a href="#cinemas" class="'+(cur==="c"?"on":"")+'">Programmes de la semaine</a><a href="#sorties" class="'+(cur==="s"?"on":"")+'">Calendrier des sorties</a><a href="#bandes-annonces" class="'+(cur==="b"?"on":"")+'">Bandes-annonces</a></nav>';}
/* v108 téléphone : état ouvert/fermé des <details> de la page Séances (survit aux redessins) */
const CINE_OPEN={};
const cinePh=()=>{try{return matchMedia("(max-width:640px)").matches;}catch(e){return false;}};
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.dataset&&d.dataset.ck)CINE_OPEN[d.dataset.ck]=d.open;},true);
function cineOp(k,dflt){return (k in CINE_OPEN?CINE_OPEN[k]:dflt)?" open":"";}
function majLine(d){return d&&d.maj?'Mis à jour le '+frDate(d.maj)+(d.semaine?' · '+esc(d.semaine):''):'';}
/* Séances spéciales : ressorties de films anciens, cycles, séances présentées ou uniques. Dit en quoi la séance est spéciale. */
/* jours d’un film triés à partir de la date de relevé, avec le nom entier du jour : « lun. 30 » → « lundi 30 » */
const JNOMS={"lun.":"lundi","mar.":"mardi","mer.":"mercredi","jeu.":"jeudi","ven.":"vendredi","sam.":"samedi","dim.":"dimanche"};
function jourList(f,d){
  const base=+String(d&&d.maj||"").slice(8,10)||1;
  const num=j=>{const m=j.match(/(\d+)\s*$/);return m?(+m[1]-base+40)%40:99;};
  return Object.keys(f.jours||{}).sort((a,b)=>num(a)-num(b)).map(j=>[j.replace(/^\S+\.(?=\s)/,m=>JNOMS[m]||m),f.jours[j]]);
}
function specialWhy(f,c,d){
  const why=[],info=String(f.info||""),ym=info.match(/^(\d{4})\b/),yr=ym?+ym[1]:0;
  if(typeof f.rep==="string"&&f.rep)why.push(f.rep);
  const rest=info.replace(/^\d{4}\s*,?\s*/,"").replace(/^\d+\s*h\s*\d*\s*,?\s*/i,"").trim();
  const cyc=d&&d.note?String(d.note).match(/[Cc]ycle\s*[«"]\s*([^»"]+?)\s*[»"]/):null;
  if(yr&&yr<=new Date().getFullYear()-2)why.push("Ressortie : film de "+yr);
  else if(f.rep===true||(c&&c.type==="Cinémathèque"))why.push("Programmation de cinémathèque"+(yr?" · film de "+yr:""));
  if(cyc)why.push("Cycle « "+cyc[1]+" »");
  if(/pr[ée]sent|rencontre|d[ée]bat|en pr[ée]sence|s[ée]ance unique|version (longue|restaur|director)|avant-premi|ciné-?club|copie restaur/i.test(rest))why.push(rest.replace(/^./,x=>x.toUpperCase()));
  return why;
}
function cineSpecials(list){
  const items=[];
  list.forEach(c=>{const d=CINE.docs[c.id]||{};(d.films||[]).forEach(f=>{const w=specialWhy(f,c,d);if(w.length)items.push({f:f,c:c,w:w});});});
  if(!items.length)return"";
  const ph=cinePh();
  return (ph?'<details class="cine-spe" data-ck="spe"'+cineOp("spe",false)+'><summary>Séances spéciales de la semaine ('+items.length+')</summary>':'')+'<section class="card"><p class="eyebrow">À part</p><h3>Séances spéciales de la semaine</h3><p class="note">Anciens films repassés en salle, cycles, séances présentées ou uniques. La raison est indiquée sous chaque titre.</p><ul class="cfilms">'+
    items.map(x=>{const jours=x.f.jours?jourList(x.f,CINE.docs[x.c.id]).map(([j,h])=>esc(j)+" "+esc(h)).join(" · "):"horaires : voir le programme officiel";
      return '<li><b><em>'+esc(x.f.t)+'</em></b>'+(x.f.r?' <span class="muted">· '+esc(x.f.r)+'</span>':'')+cineTags(x.f,CINE.docs[x.c.id])+'<br><span class="mono muted">'+esc(x.c.nom)+' · '+jours+'</span><br>'+x.w.map(t=>'<span class="tag spe">'+esc(t)+'</span>').join(" ")+'</li>';}).join("")+'</ul></section>'+(ph?'</details>':'');
}
function viewCinemas(){
  setTab("seances");if(CINE.left){CINE.left=false;cineZone=null;}
  const mineL=typeof cineMine==="function"?cineMine():[];
  let zone=cineZone||(mineL.length?"mes":(S.prefs.ville||(S.prefs.mesCines||[]).length)?"autre":S.prefs.cineZone)||"nord";if(!ZONES[zone])zone="nord";
  const list=zone==="mes"?CINEMAS.filter(c=>mineL.includes(c.id)).sort((a,b)=>mineL.indexOf(a.id)-mineL.indexOf(b.id)):CINEMAS.filter(c=>c.zone===zone);
  const lgOn=cineLgOn(list);
  const ph=cinePh(),single=ph&&list.length===1&&zone!=="autre";
  const anyData=CINEMAS.some(c=>CINE.docs[c.id]&&(CINE.docs[c.id].films||[]).length);
  const cards=zone==="autre"?cineAutre():list.map(c=>{
    const d=CINE.docs[c.id]||{},films=(d.films||[]).filter(f=>cineKeep(f,d,lgOn));
    const src=d.source?'<a class="mini" href="'+esc(d.source)+'" target="_blank" rel="noopener">Programme officiel</a>':'<a class="mini" href="'+searchLink(c)+'" target="_blank" rel="noopener">Chercher le programme</a>';
    let body;
    if(!d.maj)body='<p class="muted">Le programme arrive à la prochaine mise à jour (chaque matin).</p>';
    else if(d.note&&!(d.films||[]).length)body='<p class="muted">'+esc(d.note)+'</p>';
    else if(!films.length)body='<p class="muted">Aucun film ne correspond à ce filtre.</p>';
    else body='<ul class="cfilms">'+films.map((f,fi)=>{
      const known=findFilmByTitle(f.t);
      const jours=f.jours?jourList(f,d).map(([j,h])=>'<li><span class="mono">'+esc(j)+'</span> '+esc(h)+'</li>').join(""):"";
      const ck=ph?c.id+"|"+f.t:"";
      return '<li><details'+(ph?' data-ck="'+esc(ck)+'"'+cineOp(ck,single&&fi<3):'')+'><summary><b><em>'+esc(f.t)+'</em></b>'+cineTags(f,d)+(specialWhy(f,c,d).length?' <span class="tag spe">Séance spéciale</span>':'')+(f.r?' <span class="muted">· '+esc(f.r)+'</span>':'')+'</summary>'+
        (f.info?'<p>'+esc(f.info)+'</p>':'')+(jours?'<ul class="hor">'+jours+'</ul>':'<p class="muted">Horaires non relevés : vois le programme officiel.</p>')+
        '<div class="row">'+watchBtn(f.t,f.a||"")+(known?'<a class="mini" href="#jeu-devine">Dans la salle de jeux</a>':'')+'</div></details></li>';
    }).join("")+'</ul>';
    return '<section class="card cine"><div class="row" style="justify-content:space-between"><div><h3>'+esc(c.nom)+'</h3><span class="mono muted">'+esc(c.ville)+' · '+esc(c.type)+'</span></div>'+src+'</div><p class="note">'+majLine(d)+'</p>'+body+'</section>';
  }).join("");
  app().innerHTML=pageHead("Au cinéma","Les séances de la semaine",ph?"":"Les programmes de tes cinémas, relevés chaque matin. "+(lgOn?"Cherche un titre ou filtre par langue : VO, VF ou film français.":"Cherche un titre ou filtre en VO."))+cineTabs("c")+
    '<div class="filters">'+(ph?'<div class="fz">':'')+Object.keys(ZONES).map(z=>'<button data-act="cine-zone" data-v="'+z+'" aria-pressed="'+(zone===z)+'">'+ZONES[z]+'</button>').join("")+(ph?'</div><div class="fl">':'')+(lgOn?[["","Toutes"],["vo","VO"],["vf","VF"],["fr","Français"]].map(x=>'<button data-act="cine-lang" data-v="'+x[0]+'" aria-pressed="'+(cineLang===x[0])+'" style="min-height:44px">'+x[1]+'</button>').join(""):'<button data-act="cine-vo" aria-pressed="'+cineVO+'">VO seulement</button>')+(ph?'</div>':'')+'</div>'+
    '<form class="guess cine-find-f" id="cineq-f" role="search" autocomplete="off"><label for="cineq" class="sr">Chercher un film</label><input id="cineq" type="search" enterkeyhint="search" placeholder="Où passe ce film ? Tape un titre…" value="'+esc(cineQ)+'"><button class="btn primary cf-go" type="submit" aria-label="Chercher"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><span class="cf-t">Chercher</span></button></form>'+
    '<div id="cine-find" aria-live="polite">'+cineFindHTML(cineQ)+'</div>'+
    (!ph&&typeof alertesHTML==="function"?alertesHTML(list):'')+
    (zone==="mes"&&!list.length?'<p class="note">Touche l’étoile d’un cinéma (dans sa ville) pour l’ajouter à tes cinémas : son programme de la semaine s’affiche aussitôt ici.</p>':'')+
    (!DB&&!CINE.loaded?'<div class="card"><p>'+(typeof SEANCES_URL!=="undefined"&&SEANCES_URL?'Chargement des programmes…':'Les programmes s’affichent quand le site est ouvert depuis claude.ai. En attendant, utilise les liens de chaque cinéma.')+'</p></div>':(!anyData&&CINE.loaded?'<p class="note">Aucun programme enregistré pour l’instant : la première mise à jour est en cours ou aura lieu mercredi.</p>':''))+
    '<div class="cines">'+cards+'</div>'+(ph&&typeof alertesHTML==="function"?alertesHTML(list):'')+(zone==="autre"?'':cineSpecials(list))+'<p class="note">Les horaires peuvent changer : vérifie toujours sur le site du cinéma avant de te déplacer.</p>';
  cineAutreBind();
  const inp=document.getElementById("cineq"),fm=document.getElementById("cineq-f");
  const fill=()=>{const b=document.getElementById("cine-find");if(b)b.innerHTML=cineFindHTML(cineQ);};
  inp.addEventListener("input",()=>{cineQ=inp.value;clearTimeout(CINE.t);CINE.t=setTimeout(fill,200);});
  fm.addEventListener("submit",e=>{e.preventDefault();cineQ=inp.value;clearTimeout(CINE.t);fill();inp.blur();
    const b=document.getElementById("cine-find");if(b&&b.firstElementChild)b.firstElementChild.scrollIntoView({behavior:"smooth",block:"start"});});
}
/* v124 : « Où passe ce film ? » : cherche dans TOUS les cinémas relevés (pas seulement la ville affichée), regroupé par film */
function cineFindHTML(raw){
  const q=String(raw||"").trim();if(norm(q).length<2)return "";
  const mine=typeof cineMine==="function"?cineMine():[],groups={},order=[];
  CINEMAS.forEach(c=>{const d=CINE.docs[c.id];if(!d)return;(d.films||[]).forEach(f=>{
    if(!f||!f.t||!(fuzzy(f.t,q)||(f.vo&&fuzzy(String(f.vo),q))))return;
    const k=norm(f.t);if(!groups[k]){groups[k]={f:f,l:[]};order.push(k);}groups[k].l.push({c:c,f:f,d:d});});});
  const exact=k=>k===norm(q)?0:k.startsWith(norm(q))?1:2;
  order.sort((a,b)=>exact(a)-exact(b));
  if(!order.length){
    const wait=!CINE.loaded;
    return '<section class="card cine-find"><p class="eyebrow">Où passe ce film ?</p><h3>« '+esc(q)+' »</h3><p>'+(wait?"Les programmes se chargent encore : réessaie dans un instant.":"Ce film ne passe cette semaine dans aucun des cinémas suivis (Lille et sa métropole, Aix-en-Provence). Vérifie l’orthographe, ou crée une alerte : je te préviens dès qu’il est programmé.")+'</p>'+
      (wait?'':'<div class="row"><button class="btn primary" data-act="al-add" data-t="'+esc(q)+'">M’alerter quand il passe</button>'+(typeof watchBtn==="function"?watchBtn(q,""):'')+'</div>')+'</section>';
  }
  return '<section class="card cine-find"><p class="eyebrow">Où passe ce film ?</p><p class="note">'+order.length+' film'+(order.length>1?"s trouvés":" trouvé")+' dans les cinémas suivis cette semaine.</p>'+order.slice(0,8).map(k=>{
    const g=groups[k];g.l.sort((a,b)=>(mine.includes(b.c.id)?1:0)-(mine.includes(a.c.id)?1:0));
    return '<div class="cf-film"><h3><em>'+esc(g.f.t)+'</em></h3>'+(g.f.r?'<p class="muted">'+esc(g.f.r)+'</p>':'')+'<ul class="cf-l">'+g.l.map(x=>{
      const jours=x.f.jours?jourList(x.f,x.d).map(([j,h])=>'<li><span class="mono">'+esc(j)+'</span> '+esc(h)+'</li>').join(""):"";
      return '<li><details'+(g.l.length<=2?" open":"")+'><summary><b>'+esc(x.c.nom)+'</b>'+(mine.includes(x.c.id)?' <span class="tag">Mes cinémas</span>':'')+cineTags(x.f,x.d)+' <span class="muted">· '+esc(x.c.ville)+'</span></summary>'+
        (jours?'<ul class="hor">'+jours+'</ul>':'<p class="muted">Horaires non relevés : vois le programme officiel.</p>')+
        (x.d.source?'<a class="mini" href="'+esc(x.d.source)+'" target="_blank" rel="noopener">Programme officiel</a>':'')+'</details></li>';}).join("")+'</ul></div>';
  }).join("")+'</section>';
}
/* v124 : chaque arrivée sur Séances repart des cinémas favoris (le choix d'une autre ville ne vaut que pour la visite) */
window.addEventListener("hashchange",()=>{if(!/^#cinemas/.test(location.hash))CINE.left=true;});
ACTS["cine-zone"]=el=>{cineZone=el.dataset.v;S.prefs.cineZone=cineZone;save();viewCinemas();};
ACTS["cine-vo"]=()=>{cineVO=!cineVO;viewCinemas();};
ACTS["cine-lang"]=el=>{cineLang=el.dataset.v||"";viewCinemas();};
/* v115 : semaines de sorties : document « sorties » s'il existe, sinon les semaines de critiques.json (mises à jour chaque mercredi
   mais déjà présentes pour la semaine en cours et les suivantes) : le calendrier s'affiche dès la première visite. */
function cineWeeks(){
  const d=CINE.docs.sorties||{};let w=(d.semaines||[]).slice();
  if(!w.length&&typeof critLoad==="function"){critLoad();if(CRIT.d)w=critWeeks().map(x=>({date:x.d,films:(x.f||[]).map(y=>({rep:y.rep,t:y.t,r:y.r,genre:String(y.g||"").split(",")[0]}))}));}
  return w.sort((a,b)=>(a.date||"").localeCompare(b.date||""));
}
function cineCurWeek(){const t=todayStr();return cineWeeks().filter(w=>w.date&&w.date<=t&&addDays(w.date,6)>=t)[0]||null;}
function viewSorties(){
  setTab("seances");
  const d=CINE.docs.sorties||{},weeks=cineWeeks().filter(w=>!(w.date&&addDays(w.date,13)<todayStr()));
  const t=todayStr();
  const body=weeks.length?weeks.map(w=>{
    const past=w.date&&addDays(w.date,6)<t,cur=w.date&&w.date<=t&&!past;
    return '<section class="card'+(cur?" curweek":"")+'"><div class="row" style="justify-content:space-between"><h3>'+(w.date?"Mercredi "+frDate(w.date):"Prochainement")+'</h3>'+(cur?'<span class="pill now">Cette semaine</span>':past?'<span class="pill">Passée</span>':'')+'</div>'+
      '<ul class="flist">'+(w.films||[]).map(f=>'<li><div><b><em>'+esc(f.t)+'</em></b>'+(f.r?' <span class="muted">· '+esc(f.r)+'</span>':'')+(f.rep?' <span class="tag spe">Séance spéciale</span>':'')+(f.genre?' <span class="tag">'+esc(f.genre)+'</span>':'')+(f.pitch?'<br><span>'+esc(f.pitch)+'</span>':'')+'</div>'+baLink(f)+watchBtn(f.t,"")+'</li>').join("")+'</ul></section>';
  }).join(""):emptyBlock("sorties");
  app().innerHTML=pageHead("Au cinéma","Le calendrier des sorties","Les films qui sortent bientôt en France, avec bande-annonce et lien pour savoir où les voir.")+cineTabs("s")+(d.maj?'<p class="note">'+majLine(d)+'</p>':'')+body;
}
ROUTES.cinemas=viewCinemas;ROUTES.sorties=viewSorties;

/* ---------- autre ville (préférence enregistrée) ---------- */
function cineAutre(){
  const v=S.prefs.ville||"",L=S.prefs.mesCines||[],g=q=>"https://www.google.com/search?q="+encodeURIComponent(q);
  return '<section class="card"><p class="eyebrow">Ta ville</p><p>Les programmes relevés chaque matin couvrent Lille et Aix-en-Provence. Pour une autre ville, enregistre-la : ton choix est gardé pour tes prochaines visites, avec des liens vers les séances et la liste de tes cinémas.</p>'+
    '<form id="ville-f" class="row" autocomplete="off"><label class="sr" for="ville-i">Ta ville</label><input id="ville-i" maxlength="60" value="'+esc(v)+'" placeholder="Ex. Nantes" style="flex:1;min-width:180px"><button class="btn primary" type="submit">Enregistrer</button></form>'+
    (v?'<div class="row" style="margin-top:10px"><a class="mini" href="'+g("séances cinéma "+v+" programme cette semaine")+'" target="_blank" rel="noopener">Séances à '+esc(v)+'</a><a class="mini" href="'+g("cinémas "+v+" allociné")+'" target="_blank" rel="noopener">Cinémas à '+esc(v)+'</a></div>':'')+'</section>'+
    cineWeekCard()+'<section class="card"><p class="eyebrow">Mes cinémas</p>'+(L.length?'<ul class="clean">'+L.map((c,i)=>'<li><b>'+esc(c.n)+'</b> <a class="mini" href="'+esc(c.u)+'" target="_blank" rel="noopener">Programme</a> <button class="mini" data-act="mc-del" data-i="'+i+'">Retirer</button></li>').join("")+'</ul>':'<p class="muted">Ajoute la page programme de tes cinémas pour les retrouver ici.</p>')+
    '<form id="mc-f" class="row" autocomplete="off" style="margin-top:10px"><input id="mc-n" maxlength="60" required placeholder="Nom du cinéma" style="flex:1;min-width:150px"><input id="mc-u" type="url" required placeholder="https://… (page du programme)" style="flex:2;min-width:200px"><button class="btn" type="submit">Ajouter</button></form></section>';
}
/* v115 : sorties nationales de la semaine en cours (pour une ville sans relevé) */
function cineWeekCard(){
  const w=cineCurWeek();if(!w||!(w.films||[]).length)return "";
  return '<section class="card"><p class="eyebrow">Sorties de la semaine · mercredi '+frDate(w.date)+'</p><ul class="flist">'+w.films.filter(f=>!f.rep).slice(0,12).map(f=>'<li><div><b><em>'+esc(f.t)+'</em></b>'+(f.r?' <span class="muted">· '+esc(f.r)+'</span>':'')+(f.genre?' <span class="tag">'+esc(f.genre)+'</span>':'')+'</div>'+watchBtn(f.t,"")+'</li>').join("")+'</ul><div class="row"><a class="mini" href="#sorties">Tout le calendrier</a></div></section>';
}
function cineAutreBind(){
  const f=document.getElementById("ville-f"),m=document.getElementById("mc-f");
  if(f)f.addEventListener("submit",e=>{e.preventDefault();S.prefs.ville=document.getElementById("ville-i").value.trim().slice(0,60);save();toast(S.prefs.ville?"Ville enregistrée : "+S.prefs.ville:"Ville effacée");viewCinemas();});
  if(m)m.addEventListener("submit",e=>{
    e.preventDefault();const n=document.getElementById("mc-n").value.trim().slice(0,60);let u=document.getElementById("mc-u").value.trim();
    try{const o=new URL(u);if(!/^https?:$/.test(o.protocol))throw 0;u=o.href;}catch(x){toast("Adresse invalide : commence par https://");return;}
    const L=(S.prefs.mesCines||[]).slice();if(L.length>=20){toast("20 cinémas au maximum");return;}
    L.push({n:n,u:u});S.prefs.mesCines=L;save();toast("Cinéma ajouté");viewCinemas();
  });
}
ACTS["mc-del"]=el=>{const L=(S.prefs.mesCines||[]).slice();L.splice(+el.dataset.i,1);S.prefs.mesCines=L;save();viewCinemas();};

/* ---------- bandes-annonces des prochaines sorties ---------- */
function baKeyOf(f){if(f.ba&&/^[\w-]{6,15}$/.test(f.ba))return f.ba;const B=typeof VIDS!=="undefined"&&VIDS.d&&VIDS.d.ba;const k=B&&B[baKey(f.t)];return k&&/^[\w-]{6,15}$/.test(k)?k:"";}
function baUrl(f){const k=baKeyOf(f);return k?"https://www.youtube.com/watch?v="+k:"https://www.youtube.com/results?search_query="+encodeURIComponent(f.t+" bande annonce VOSTFR");}
function baLink(f){if(typeof vidsLoad==="function")vidsLoad();return '<a class="mini" href="'+esc(baUrl(f))+'" target="_blank" rel="noopener" title="'+(baKeyOf(f)?"Bande-annonce officielle (TMDB)":"Recherche sur YouTube")+'">▶ Bande-annonce</a>';}
function viewBA(){
  setTab("seances");
  const d=CINE.docs.sorties||{},t=todayStr();
  let weeks=cineWeeks().filter(w=>!(w.date&&addDays(w.date,6)<t)); /* v115 : même source que le calendrier */
  const body=weeks.length?weeks.map(w=>'<section class="card"><h3>'+(w.date?"Sorties du mercredi "+frDate(w.date):"Prochainement")+'</h3><ul class="flist">'+(w.films||[]).map(f=>'<li><div><b><em>'+esc(f.t)+'</em></b>'+(f.r?' <span class="muted">· '+esc(f.r)+'</span>':'')+(f.rep?' <span class="tag spe">Séance spéciale</span>':'')+(f.genre?' <span class="tag">'+esc(f.genre)+'</span>':'')+(f.pitch?'<br><span>'+esc(f.pitch)+'</span>':'')+'</div>'+baLink(f)+watchBtn(f.t,"")+'</li>').join("")+'</ul></section>').join(""):
    '<div class="card"><p>'+(DB?"Les prochaines sorties arrivent avec la mise à jour du mercredi.":"Les sorties s’affichent quand le site est ouvert depuis claude.ai.")+'</p></div>';
  app().innerHTML=pageHead("Au cinéma","Les bandes-annonces","Les films qui sortent bientôt. Un bouton ouvre la bande-annonce dans un nouvel onglet.")+cineTabs("b")+(d.maj?'<p class="note">'+majLine(d)+'</p>':'')+body;
}
ROUTES["bandes-annonces"]=viewBA;
