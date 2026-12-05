"use strict";
/* ===================== Journal enrichi =====================
   Mon année (#journal-annee[-AAAA]), listes (#listes, #liste-<id>, #liste-<uid>-<id>), défis annuels (#journal-defis),
   calendrier (vue du #journal), revisionnages (note d'avant), recommandations (#pour-toi), fil d'amis (#amis).
   Stockage : listes dans JOURNAL.lists (journal-meta) ; défis réussis dans S.games.defis ; réactions déjà envoyées en localStorage. */

/* ---------- outils ---------- */
let JSOIR_IDX=null;
function jSoirFind(t,a){
  if(typeof SOIR==="undefined"||!SOIR)return null;
  if(!JSOIR_IDX){JSOIR_IDX=new Map();SOIR.f.forEach(f=>{[f.t,f.vo,f.en].forEach(x=>{if(!x)return;const n=norm(x);JSOIR_IDX.set(n+"|"+f.a,f);if(!JSOIR_IDX.has(n))JSOIR_IDX.set(n,f);});});}
  const n=norm(t);return JSOIR_IDX.get(n+"|"+(a||""))||JSOIR_IDX.get(n)||null;
}
function jFilmOf(e){if(e.fid){const f=filmById(e.fid);if(f)return f;}return findFilmByTitle(e.t,e.a)||jSoirFind(e.t,e.a);}
function jHref(x){const f=x.fid?filmById(x.fid):findFilmByTitle(x.t,x.a);return f?"#film-"+f.id:"#jfilm-"+jslug(x.t,x.a);}
function jPosterUrl(x){const f=x.fid?filmById(x.fid):findFilmByTitle(x.t,x.a);if(f)return posterImg(f.id);return typeof affP==="function"?affP(jslug(x.t,x.a)):null;}
function jPosterOf(t,a){const f=findFilmByTitle(t,a);return f?poster(f):jPoster({slug:jslug(t,a),t:t,a:a});}
/* film de la grande base (pas de fiche sur le site) : affiche dessinée */
function jSoirPoster(f){return '<a class="poster" href="https://www.themoviedb.org/movie/'+(+f.tm)+'" target="_blank" rel="noopener" style="'+grad(f.p)+'" aria-label="'+esc(f.t)+'"><span class="po-motif">'+esc(f.g||"")+'</span><span class="po-t">'+esc(f.t)+'</span><span class="po-y">'+f.a+'</span></a>';}
function jWhenSoir(hash){if(typeof SOIR!=="undefined"&&SOIR)return;loadSoir();let n=0;const iv=setInterval(()=>{n++;if(SOIR||n>40){clearInterval(iv);if(SOIR&&location.hash===hash)softRoute();}},300);}
const jKpi=(n,l)=>'<div class="kpi"><b>'+n+'</b><span>'+l+'</span></div>';
const jPlur=(n,w)=>n+" "+w+(n>1?"s":"");

/* ---------- revisionnages ---------- */
function jPrev(e){
  const k=norm(e.t),a=e.a||null;
  return JOURNAL.entries.filter(x=>x.id!==e.id&&norm(x.t)===k&&(!a||!x.a||x.a===a)&&(x.date||"")<=(e.date||"9")&&x!==e)
    .sort((x,y)=>(y.date||"").localeCompare(x.date||""))[0]||null;
}
function jRwTag(e){
  if(!e.rw)return "";
  const p=jPrev(e);
  if(!p||!p.r||!e.r)return ' <span class="mono muted">revu</span>';
  const d=e.r-p.r;
  return ' <span class="rw-tag'+(d>0?" up":d<0?" down":"")+'" title="Ta note lors du visionnage précédent'+(p.date?" ("+frDate(p.date)+")":"")+'">revu · avant '+String(p.r).replace(".",",")+' ★'+(d?(d>0?" ↗":" ↘"):" =")+'</span>';
}
function jRewatches(E){
  const m=new Map();(E||JOURNAL.entries).forEach(e=>{const k=norm(e.t)+"|"+(e.a||"");if(!m.has(k))m.set(k,[]);m.get(k).push(e);});
  return Array.from(m.values()).filter(l=>l.length>1).map(l=>l.sort((x,y)=>(x.date||"").localeCompare(y.date||"")));
}
function jRwSection(bare){
  const R=jRewatches().sort((a,b)=>(b[b.length-1].date||"").localeCompare(a[a.length-1].date||"")).slice(0,12),O=bare?'':'<section class="card">',C=bare?'':'</section>';
  if(!R.length)return O+'<p class="eyebrow">Revisionnages</p><p class="muted">Quand tu notes un film déjà présent dans ton journal, il est marqué « revu » et tu vois comment ton avis a changé.</p>'+C;
  return O+'<p class="eyebrow">Revisionnages · '+jPlur(jRewatches().length,"film")+' revu'+(jRewatches().length>1?"s":"")+'</p><ul class="rw-list">'+R.map(l=>{
    const e=l[l.length-1];
    return '<li><a href="'+jHref(e)+'"><em>'+esc(e.t)+'</em></a>'+(e.a?' <span class="muted">'+e.a+'</span>':'')+'<span class="rw-notes">'+l.map(x=>'<span title="'+(x.date?frDate(x.date):"")+'">'+(x.r?String(x.r).replace(".",",")+" ★":"–")+'</span>').join('<i>→</i>')+'</span></li>';
  }).join("")+'</ul>'+C;
}

/* ---------- calendrier ---------- */
function jCalHTML(){
  const m=G.calM||todayStr().slice(0,7),Y=+m.slice(0,4),M=+m.slice(5,7);
  const first=new Date(Y,M-1,1),days=new Date(Y,M,0).getDate(),off=(first.getDay()+6)%7;
  const by={};JOURNAL.entries.forEach(e=>{if((e.date||"").startsWith(m)){const d=+e.date.slice(8,10);(by[d]=by[d]||[]).push(e);}});
  const n=Object.values(by).reduce((s,l)=>s+l.length,0);
  let cells="";for(let i=0;i<off;i++)cells+='<div class="cal-d empty" aria-hidden="true"></div>';
  for(let d=1;d<=days;d++){
    const l=by[d]||[],e=l[0],today=m+"-"+pad(d)===todayStr();
    if(!e){cells+='<div class="cal-d'+(today?" today":"")+'"><span class="cal-n">'+d+'</span></div>';continue;}
    const u=jPosterUrl(e);
    cells+='<a class="cal-d on'+(today?" today":"")+'" href="'+jHref(e)+'" title="'+esc(l.map(x=>x.t+(x.r?" ("+x.r+" ★)":"")).join(" · "))+'" style="'+(u?"background-image:url("+esc(u)+")":grad(hashKey(jslug(e.t,e.a))))+'">'+
      '<span class="cal-n">'+d+'</span>'+(u?'':'<span class="cal-t">'+esc(e.t)+'</span>')+(l.length>1?'<span class="cal-more">+'+(l.length-1)+'</span>':'')+(e.like?'<span class="cal-h" aria-label="Coup de cœur">♥</span>':'')+'</a>';
  }
  const lab=first.toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
  return '<section class="card cal"><div class="cal-top"><button class="mini" data-act="cal-m" data-d="-1" aria-label="Mois précédent">‹</button><h3>'+esc(lab)+' <small class="muted">· '+jPlur(n,"film")+'</small></h3><button class="mini" data-act="cal-m" data-d="1" aria-label="Mois suivant">›</button></div>'+
    '<div class="cal-g">'+["lun","mar","mer","jeu","ven","sam","dim"].map(x=>'<span class="cal-w">'+x+'</span>').join("")+cells+'</div></section>';
}
ACTS["cal-m"]=el=>{let Y=+(G.calM||todayStr()).slice(0,4),M=+(G.calM||todayStr()).slice(5,7)+(+el.dataset.d);if(M<1){M=12;Y--;}if(M>12){M=1;Y++;}G.calM=Y+"-"+pad(M);viewJournal();};
ACTS["jv"]=el=>{G.jView=el.dataset.v;viewJournal();};
function jViewToggle(){const v=G.jView||"liste";return '<div class="filters jview" role="group" aria-label="Affichage du journal"><button data-act="jv" data-v="liste" aria-pressed="'+(v==="liste")+'">Liste</button><button data-act="jv" data-v="cal" aria-pressed="'+(v==="cal")+'">Calendrier</button></div>';}

/* ---------- mon année ---------- */
function viewAnnee0(y){
  setTab("journal");
  y=String(y||todayStr().slice(0,4));
  jWhenSoir(location.hash);
  const all=JOURNAL.entries,E=all.filter(e=>(e.date||"").startsWith(y));
  const years=Array.from(new Set(all.map(e=>(e.date||"").slice(0,4)).filter(x=>/^\d{4}$/.test(x)).concat([todayStr().slice(0,4)]))).sort().reverse();
  const sel='<nav class="filters yr-sel" aria-label="Année">'+years.map(x=>'<a href="#journal-annee-'+x+'" aria-current="'+(x===y)+'" class="'+(x===y?"on":"")+'">'+x+'</a>').join("")+'</nav>';
  let h=jTabs("an")+pageHead("Journal","Mon année "+y,"Ton bilan de spectateur, en images.")+sel;
  if(!E.length){app().innerHTML=h+emptyBlock("annee");return;}
  const F=E.map(e=>({e:e,f:jFilmOf(e)}));
  const mins=F.reduce((s,x)=>s+(x.f&&x.f.d?x.f.d:0),0),known=F.filter(x=>x.f&&x.f.d).length,estim=known?Math.round(mins/known*E.length/60):0;
  const rated=E.filter(e=>e.r),avg=rated.length?(rated.reduce((s,e)=>s+e.r,0)/rated.length).toFixed(1).replace(".",","):"–";
  const podium=E.slice().sort((a,b)=>(b.r||0)-(a.r||0)||(b.like?1:0)-(a.like?1:0)||(b.date||"").localeCompare(a.date||"")).slice(0,5);
  const months=Array(12).fill(0);E.forEach(e=>{const m=+(e.date||"").slice(5,7);if(m)months[m-1]++;});
  const MN=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
  const best=months.indexOf(Math.max(...months));
  const cnt=(fn)=>{const o={};F.forEach(x=>{const k=x.f&&fn(x);if(k)o[k]=(o[k]||0)+1;});return Object.keys(o).sort((a,b)=>o[b]-o[a]).map(k=>[k,o[k]]);};
  const reals=cnt(x=>x.f.r).slice(0,5),pays=cnt(x=>x.f.p).slice(0,5).map(p=>[paysNom(p[0]),p[1]]);
  const decs={};E.forEach(e=>{if(e.a){const d=Math.floor(e.a/10)*10;decs[d]=(decs[d]||0)+1;}});
  const oldest=E.filter(e=>e.a).sort((a,b)=>a.a-b.a)[0],firstE=E.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||""))[0];
  const rw=E.filter(e=>e.rw);
  h+='<div class="kpis">'+jKpi(E.length,jPlur(E.length,"film").replace(/^\d+ /,""))+jKpi(estim?"≈ "+estim+" h":"–","devant l’écran")+jKpi(avg,"note moyenne")+jKpi(E.filter(e=>e.like).length,"coups de cœur")+jKpi(E.filter(e=>e.salle).length,"en salle")+jKpi(rw.length,rw.length>1?"revus":"revu")+'</div>'+
    jTopHTML(y,E)+
    '<div class="grid2"><section class="card"><p class="eyebrow">Mois par mois</p><div class="yr-months">'+months.map((n,i)=>'<div class="ym'+(i===best&&n?" best":"")+'" title="'+n+' en '+MN[i]+'"><i style="height:'+Math.max(4,Math.round(n/Math.max(1,...months)*100))+'%"></i><span>'+MN[i].slice(0,3)+'</span><b>'+(n||"")+'</b></div>').join("")+'</div>'+
      (months[best]?'<p class="note">Ton mois le plus cinéphile : '+["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][best]+' ('+jPlur(months[best],"film")+').</p>':'')+'</section>'+
    '<section class="card"><p class="eyebrow">Repères</p><ul class="yr-facts">'+
      (firstE?'<li><span>Premier film de l’année</span><a href="'+jHref(firstE)+'"><em>'+esc(firstE.t)+'</em></a></li>':'')+
      (oldest?'<li><span>Le plus ancien</span><a href="'+jHref(oldest)+'"><em>'+esc(oldest.t)+'</em></a> <span class="muted">'+oldest.a+'</span></li>':'')+
      (reals[0]?'<li><span>Cinéaste le plus vu</span><b>'+esc(reals[0][0])+'</b> <span class="muted">'+jPlur(reals[0][1],"film")+'</span></li>':'')+
      (pays[0]?'<li><span>Cinéma le plus vu</span><b>'+esc(pays[0][0])+'</b></li>':'')+
      '<li><span>Décennies explorées</span><b>'+Object.keys(decs).length+'</b></li>'+
      '<li><span>Critiques écrites</span><b>'+E.filter(e=>e.c&&e.c.length>20).length+'</b></li></ul></section>'+
    (reals.length?'<section class="card"><p class="eyebrow">Cinéastes</p>'+bars(reals)+'</section>':'')+
    (pays.length?'<section class="card"><p class="eyebrow">Pays</p>'+bars(pays)+'</section>':'')+'</div>'+
    (rw.length?'<section class="card"><p class="eyebrow">Revus cette année</p><ul class="rw-list">'+rw.map(e=>{const p=jPrev(e);return '<li><a href="'+jHref(e)+'"><em>'+esc(e.t)+'</em></a><span class="rw-notes">'+(p&&p.r?String(p.r).replace(".",",")+" ★":"–")+'<i>→</i>'+(e.r?String(e.r).replace(".",",")+" ★":"–")+'</span></li>';}).join("")+'</ul></section>':'')+
    '<section class="lb-sec">'+lbHead("Toute ton année en affiches","","")+'<div class="yr-wall">'+E.slice().reverse().map(e=>entryPoster(e)).join("")+'</div></section>'+
    '<div class="row"><button class="btn" data-act="yr-copy" data-y="'+y+'">Copier mon bilan</button><a class="btn ghost" href="#journal-defis">Mes défis '+todayStr().slice(0,4)+'</a></div>'+
    (estim&&known<E.length?'<p class="note">Durée estimée à partir des '+known+' films dont la durée est connue.</p>':'');
  app().innerHTML=h;
}
ACTS["yr-copy"]=el=>{
  const y=el.dataset.y,E=JOURNAL.entries.filter(e=>(e.date||"").startsWith(y));
  const top=jTopGet(y).map((e,i)=>(i+1)+". "+e.t+(e.a?" ("+e.a+")":"")).join("\n");
  const txt="Mon année cinéma "+y+" : "+jPlur(E.length,"film")+", "+E.filter(e=>e.like).length+" coups de cœur, "+E.filter(e=>e.salle).length+" en salle."+(top?"\nMon top :\n"+top:"");
  navigator.clipboard.writeText(txt).then(()=>toast("Bilan copié"),()=>toast("Copie impossible"));
};
ROUTES["journal-annee"]=()=>viewAnnee();
PATTERNS.push({re:/^journal-annee-(\d{4})$/,fn:m=>viewAnnee(m[1])});

/* ---------- défis de l'année ---------- */
const DEFIS=[
  {id:"52",l:"52 films en 52 semaines",d:"Voir 52 films dans l’année.",n:52,xp:80,pack:1,c:E=>E.length},
  {id:"dec",l:"Le tour des décennies",d:"Un film de chaque décennie, des années 1920 aux années 2020.",n:11,xp:60,pack:1,c:E=>new Set(E.filter(e=>e.a>=1920).map(e=>Math.floor(e.a/10))).size},
  {id:"monde",l:"Tour du monde",d:"Des films de 5 régions : France, Europe, Asie, Amériques, Afrique et Océanie.",n:5,xp:50,c:E=>new Set(E.map(e=>{const f=jFilmOf(e);return f&&f.p?regionOf(f.p):null;}).filter(Boolean)).size},
  {id:"salle",l:"Habitué des salles",d:"10 films vus au cinéma.",n:10,xp:40,c:E=>E.filter(e=>e.salle).length},
  {id:"classiques",l:"Retour aux classiques",d:"5 films sortis avant 1960.",n:5,xp:30,c:E=>E.filter(e=>e.a&&e.a<1960).length},
  {id:"plume",l:"Plume de l’année",d:"12 critiques écrites dans ton journal.",n:12,xp:40,c:E=>E.filter(e=>e.c&&e.c.length>20).length},
  {id:"marathon",l:"Mois marathon",d:"15 films dans un même mois.",n:15,xp:40,c:E=>{const m={};E.forEach(e=>{const k=(e.date||"").slice(0,7);m[k]=(m[k]||0)+1;});return Math.max(0,...Object.values(m));}},
  {id:"auteur",l:"Rétrospective",d:"3 films d’un même cinéaste.",n:3,xp:30,c:E=>{const m={};E.forEach(e=>{const f=jFilmOf(e);if(f&&f.r)m[f.r]=(m[f.r]||0)+1;});return Math.max(0,...Object.values(m));}},
  {id:"revus",l:"Deuxième regard",d:"Revoir 3 films déjà dans ton journal.",n:3,xp:20,c:E=>E.filter(e=>e.rw).length},
  {id:"prog",l:"Élève modèle",d:"10 films présents dans la base du site.",n:10,xp:30,c:E=>E.filter(e=>e.fid||findFilmByTitle(e.t,e.a)).length}
];
function defSt(){const s=gst("defis");if(!s.done)s.done={};return s;}
function viewDefis(){
  setTab("journal");jWhenSoir(location.hash);
  const y=todayStr().slice(0,4),E=JOURNAL.entries.filter(e=>(e.date||"").startsWith(y)),st=defSt();
  const won=DEFIS.filter(d=>st.done[d.id+"-"+y]).length;
  app().innerHTML=jTabs("d")+pageHead("Badges et succès","Mes défis "+y,"Des objectifs pour l’année, récompensés en XP et en cartes. Remise à zéro chaque 1er janvier.")+
    '<p class="mono muted">'+won+' / '+DEFIS.length+' défis réussis en '+y+'</p><div class="defis">'+DEFIS.map(d=>{
      const c=Math.min(d.n,d.c(E)),ok=c>=d.n,got=st.done[d.id+"-"+y];
      return '<article class="defi'+(got?" got":ok?" ok":"")+'"><div class="df-h"><b>'+esc(d.l)+'</b><span class="pill'+(got?" gold":"")+'">'+(got?"Réussi":"+"+d.xp+" XP"+(d.pack?" · pochette":""))+'</span></div><p>'+esc(d.d)+'</p>'+
        '<div class="df-bar"><i style="width:'+Math.round(c/d.n*100)+'%"></i></div><div class="df-f"><span class="mono">'+c+' / '+d.n+'</span>'+(ok&&!got?'<button class="btn primary mini-btn" data-act="df-claim" data-id="'+d.id+'">Récupérer</button>':'')+'</div></article>';
    }).join("")+'</div>';
}
ACTS["df-claim"]=el=>{
  const y=todayStr().slice(0,4),d=DEFIS.find(x=>x.id===el.dataset.id),st=defSt();if(!d)return;
  const E=JOURNAL.entries.filter(e=>(e.date||"").startsWith(y));if(d.c(E)<d.n||st.done[d.id+"-"+y])return;
  st.done[d.id+"-"+y]=todayStr();st.played=(st.played||0)+1;
  const xp=gain(d.xp);if(d.pack)S.bonusPacks=(S.bonusPacks||0)+1;save();
  rewardPop({t:d.xp>=60?3:d.xp>=40?2:1,kind:"Défi "+y+" réussi",title:d.l,sub:d.pack?"Et une pochette de cartes à ouvrir dans ta collection.":d.d,ic:"✓",xp:xp});
  viewDefis();
};
ROUTES["journal-defis"]=viewDefis;

/* ---------- listes ---------- */
function jLists(){if(!Array.isArray(JOURNAL.lists))JOURNAL.lists=[];return JOURNAL.lists;}
function lstStack(items){const p=items.slice(0,4).map(x=>jPosterOf(x.t,x.a));return '<span class="lst-stack">'+(p.length?p.join(""):'<span class="poster" style="'+grad("recents")+'"><span class="po-motif">Liste vide</span></span>')+'</span>';}
function viewListes(){
  setTab("journal");
  const L=jLists();
  app().innerHTML=jTabs("l")+pageHead("Journal","Mes listes","Rassemble des films autour d’une idée, et montre-les à tes amis sur ton profil.")+
    '<form class="card lst-new" id="lst-new" autocomplete="off"><p class="eyebrow">Nouvelle liste</p><div class="formgrid"><div class="formrow wide"><label for="ln-n">Nom</label><input id="ln-n" maxlength="80" required placeholder="Ex. Mes westerns préférés"></div></div>'+
    '<div class="formrow"><label for="ln-d">Description (facultatif)</label><input id="ln-d" maxlength="200" placeholder="Pourquoi ces films ?"></div><div class="row"><button class="btn primary" type="submit">Créer la liste</button></div></form>'+
    (L.length?'<div class="lsts">'+L.map(l=>'<a class="lst" href="#liste-'+l.id+'">'+lstStack(l.items)+'<span class="lst-tx"><b>'+esc(l.nom)+'</b><small>'+jPlur(l.items.length,"film")+(l.pub?' · visible par tes amis':' · privée')+'</small></span></a>').join("")+'</div>':emptyBlock("listes"))+
    '<section class="lb-sec"><div id="lst-amis"></div></section>';
  document.getElementById("lst-new").addEventListener("submit",ev=>{
    ev.preventDefault();const n=document.getElementById("ln-n").value.trim();if(!n)return;
    const l={id:jid(),nom:n.slice(0,80),desc:document.getElementById("ln-d").value.trim().slice(0,200),items:[],pub:true,maj:new Date().toISOString()};
    jLists().unshift(l);saveJournal();syncProfile();location.hash="liste-"+l.id;
  });
  lstFriends();
}
async function lstFriends(){
  const box=document.getElementById("lst-amis");if(!box||!DB||!UID)return;
  try{
    const snap=await DB.collection("profils").limit(60).get();
    const rows=[];snap.docs.forEach(d=>{if(d.id===UID)return;const p=d.data()||{};(Array.isArray(p.listes)?p.listes:[]).forEach(l=>{if(l&&l.id&&Array.isArray(l.it))rows.push({uid:d.id,l:l});});});
    if(!rows.length)return;
    if(typeof msgNames==="function")await msgNames(rows.map(r=>r.uid));
    if(!document.getElementById("lst-amis"))return;
    box.innerHTML=lbHead("Les listes de tes amis","","")+'<div class="lsts">'+rows.slice(0,24).map(r=>'<a class="lst" href="#liste-'+r.uid+'-'+esc(r.l.id)+'">'+lstStack(r.l.it.map(x=>({t:x[0],a:x[1]})))+'<span class="lst-tx"><b>'+esc(r.l.nom)+'</b><small>par '+esc(msgName(r.uid))+' · '+jPlur(r.l.it.length,"film")+'</small></span></a>').join("")+'</div>';
  }catch(e){console.warn("Listes des amis",e);}
}
function viewListe(id){
  setTab("journal");
  const l=jLists().find(x=>x.id===id);
  if(!l){app().innerHTML=jTabs("l")+back("#listes","Mes listes")+'<div class="card"><p>Cette liste n’existe plus.</p></div>';return;}
  const opts=Array.from(new Set(JOURNAL.entries.map(e=>e.t).concat(FILMS.map(f=>f.t)))).slice(0,1500);
  app().innerHTML=jTabs("l")+back("#listes","Mes listes")+
    '<section class="card lst-head"><form id="lst-edit" autocomplete="off"><div class="formrow"><label for="le-n">Nom</label><input id="le-n" maxlength="80" value="'+esc(l.nom)+'"></div><div class="formrow"><label for="le-d">Description</label><input id="le-d" maxlength="200" value="'+esc(l.desc||"")+'"></div>'+
    '<div class="row"><label class="seen"><input type="checkbox" id="le-p"'+(l.pub?" checked":"")+'> Visible par tes amis (sur ton profil)</label><button class="btn" type="submit">Enregistrer</button><button class="btn ghost" type="button" data-act="lst-send" data-id="'+l.id+'">Envoyer à un ami</button><button class="btn ghost" type="button" data-act="pt-lst" data-id="'+l.id+'">Partager par lien</button><button class="btn '+(G.lstDel===l.id?"danger":"ghost")+'" type="button" data-act="lst-del" data-id="'+l.id+'">'+(G.lstDel===l.id?"Confirmer la suppression":"Supprimer la liste")+'</button></div></form></section>'+
    '<form class="card lst-add" id="lst-add" autocomplete="off"><div class="formgrid"><div class="formrow wide"><label for="la-t">Ajouter un film</label><input id="la-t" list="lst-dl" required placeholder="Titre (de ton journal, du site ou autre)"><datalist id="lst-dl">'+opts.map(t=>'<option value="'+esc(t)+'">').join("")+'</datalist></div><div class="formrow"><label for="la-a">Année</label><input id="la-a" type="number" min="1888" max="2100" placeholder="facultatif"></div></div><div class="row"><button class="btn primary" type="submit">Ajouter</button></div></form>'+
    (l.items.length?'<ol class="lst-items">'+l.items.map((x,i)=>'<li>'+jPosterOf(x.t,x.a)+'<div class="li-tx"><span class="mono muted">'+(i+1)+'</span><a href="'+jHref(x)+'"><em>'+esc(x.t)+'</em></a>'+(x.a?' <span class="muted">'+x.a+'</span>':'')+'</div><div class="jb">'+(i?'<button class="mini" data-act="lst-mv" data-id="'+l.id+'" data-i="'+i+'" data-d="-1" aria-label="Monter">↑</button>':'')+(i<l.items.length-1?'<button class="mini" data-act="lst-mv" data-id="'+l.id+'" data-i="'+i+'" data-d="1" aria-label="Descendre">↓</button>':'')+'<button class="mini" data-act="lst-rm" data-id="'+l.id+'" data-i="'+i+'">Retirer</button></div></li>').join("")+'</ol>':'<div class="card"><p class="muted">La liste est vide : ajoute ton premier film.</p></div>');
  document.getElementById("lst-edit").addEventListener("submit",ev=>{ev.preventDefault();l.nom=document.getElementById("le-n").value.trim().slice(0,80)||l.nom;l.desc=document.getElementById("le-d").value.trim().slice(0,200);l.pub=document.getElementById("le-p").checked;l.maj=new Date().toISOString();saveJournal();syncProfile();toast("Liste enregistrée");viewListe(id);});
  const ti=document.getElementById("la-t"),ai=document.getElementById("la-a");
  ti.addEventListener("change",()=>{const f=findFilmByTitle(ti.value)||(JOURNAL.entries.find(e=>norm(e.t)===norm(ti.value)));if(f&&!ai.value&&f.a)ai.value=f.a;});
  document.getElementById("lst-add").addEventListener("submit",ev=>{
    ev.preventDefault();const t=ti.value.trim();if(!t)return;const a=+ai.value||null;
    if(l.items.some(x=>norm(x.t)===norm(t)&&(!a||!x.a||x.a===a))){toast("Déjà dans la liste");return;}
    if(l.items.length>=200){toast("200 films au maximum par liste");return;}
    const f=findFilmByTitle(t,a);l.items.push({t:f?f.t:t,a:a||(f?f.a:null)});l.maj=new Date().toISOString();saveJournal();syncProfile();viewListe(id);
    const n=document.getElementById("la-t");if(n)n.focus();
  });
}
async function viewListeAmi(uid,lid){
  setTab("journal");
  app().innerHTML=jTabs("l")+back("#listes","Listes")+'<p class="muted">Chargement…</p>';
  if(!DB){app().innerHTML=jTabs("l")+back("#listes","Listes")+'<div class="card"><p>'+(noAccMsg("Les listes des amis arriveront avec les comptes, bientôt.","Les listes des amis sont visibles sur claude.ai."))+'</p></div>';return;}
  try{
    const snap=await DB.doc("profils/"+uid).get(),p=snap.exists?snap.data():null,l=p&&Array.isArray(p.listes)?p.listes.find(x=>x&&x.id===lid):null;
    if(typeof msgNames==="function")await msgNames([uid]);
    if(location.hash!=="#liste-"+uid+"-"+lid)return;
    if(!l){app().innerHTML=jTabs("l")+back("#listes","Listes")+'<div class="card"><p>Cette liste n’est plus partagée.</p></div>';return;}
    app().innerHTML=jTabs("l")+back("#listes","Listes")+'<div class="section-h"><p class="eyebrow">Liste de <a href="#profil-'+esc(uid)+'">'+esc(msgName(uid))+'</a></p><h1>'+esc(l.nom)+'</h1>'+(l.d?'<p class="lede">'+esc(l.d)+'</p>':'')+'</div>'+
      '<ol class="lst-items">'+(l.it||[]).map((x,i)=>'<li>'+jPosterOf(x[0],x[1])+'<div class="li-tx"><span class="mono muted">'+(i+1)+'</span><a href="'+jHref({t:x[0],a:x[1]})+'"><em>'+esc(x[0])+'</em></a>'+(x[1]?' <span class="muted">'+x[1]+'</span>':'')+'</div><div class="jb"><button class="mini" data-act="watch" data-t="'+esc(x[0])+'" data-a="'+(x[1]||"")+'">+ À voir</button></div></li>').join("")+'</ol>';
  }catch(e){app().innerHTML=jTabs("l")+back("#listes","Listes")+'<div class="card"><p>Impossible de charger cette liste.</p></div>';}
}
ACTS["lst-rm"]=el=>{const l=jLists().find(x=>x.id===el.dataset.id);if(!l)return;l.items.splice(+el.dataset.i,1);l.maj=new Date().toISOString();saveJournal();syncProfile();viewListe(l.id);};
ACTS["lst-mv"]=el=>{const l=jLists().find(x=>x.id===el.dataset.id);if(!l)return;const i=+el.dataset.i,j=i+(+el.dataset.d);if(j<0||j>=l.items.length)return;const t=l.items[i];l.items[i]=l.items[j];l.items[j]=t;l.maj=new Date().toISOString();saveJournal();syncProfile();viewListe(l.id);};
ACTS["lst-del"]=el=>{const id=el.dataset.id;if(G.lstDel!==id){G.lstDel=id;viewListe(id);return;}G.lstDel=null;JOURNAL.lists=jLists().filter(x=>x.id!==id);saveJournal();syncProfile();toast("Liste supprimée");location.hash="listes";};
ACTS["lst-send"]=el=>{const l=jLists().find(x=>x.id===el.dataset.id);if(l&&typeof shareOpen==="function")shareOpen({k:"liste",nom:l.nom,items:l.items.slice(0,30)});};
ROUTES.listes=viewListes;
PATTERNS.push({re:/^liste-(u_[A-Za-z0-9_-]+)-([a-z0-9]+)$/,fn:m=>viewListeAmi(m[1],m[2])});
PATTERNS.push({re:/^liste-([a-z0-9]+)$/,fn:m=>viewListe(m[1])});
/* données publiques pour le profil (listes marquées visibles) */
function lstPublic(){return jLists().filter(l=>l.pub).slice(0,6).map(l=>({id:l.id,nom:String(l.nom).slice(0,80),d:String(l.desc||"").slice(0,200),it:l.items.slice(0,40).map(x=>[String(x.t).slice(0,120),+x.a||0])}));}
function lstProfileSec(p,isMe,uid){
  const L=isMe?lstPublic():(Array.isArray(p.listes)?p.listes:[]);
  if(!L.length)return "";
  return '<section class="lb-sec">'+lbHead("Listes",isMe?"#listes":"",isMe?"Toutes":"")+'<div class="lsts">'+L.map(l=>'<a class="lst" href="#liste-'+(isMe?l.id:esc(uid)+'-'+esc(l.id))+'">'+lstStack((l.it||[]).map(x=>({t:x[0],a:x[1]})))+'<span class="lst-tx"><b>'+esc(l.nom)+'</b><small>'+jPlur((l.it||[]).length,"film")+'</small></span></a>').join("")+'</div></section>';
}

/* ---------- recommandations ---------- */
function jRecos(){
  const E=JOURNAL.entries,pool=FILMS.concat(SOIR?SOIR.f:[]);
  const have=new Set(E.map(e=>norm(e.t)).concat(JOURNAL.watch.map(w=>norm(w.t)))),haveId=new Set();
  E.concat(JOURNAL.watch).forEach(e=>{const f=e.fid?filmById(e.fid):jFilmOf(e);if(f){haveId.add(f.id);if(f.t)have.add(norm(f.t));if(f.vo)have.add(norm(f.vo));}});
  const seen=f=>haveId.has(f.id)||have.has(norm(f.t))||(f.vo&&have.has(norm(f.vo)))||(f.en&&have.has(norm(f.en)));
  const loved=E.filter(e=>e.like||(+e.r||0)>=4).map(e=>({e:e,f:jFilmOf(e)})).filter(x=>x.f);
  if(!loved.length)return [];
  const byR={},byC={},byG={},pays={};
  loved.forEach(x=>{const f=x.f;if(f.r)(byR[f.r]=byR[f.r]||[]).push(x.e);(f.c||[]).forEach(a=>{(byC[a]=byC[a]||[]).push(x.e);});if(f.g)(byG[f.g]=byG[f.g]||[]).push(x.e);pays[f.p]=(pays[f.p]||0)+1;});
  const out=[];
  pool.forEach(f=>{
    if(!f||!f.t||seen(f))return;
    let sc=0,why=null,src=null;
    if(f.r&&byR[f.r]){sc+=4+Math.min(3,byR[f.r].length);why="du même cinéaste";src=byR[f.r][0];}
    (f.c||[]).forEach(a=>{if(byC[a]){sc+=2.5;if(!why){why="avec "+a;src=byC[a][0];}}});
    if(f.g&&byG[f.g]){sc+=Math.min(3,byG[f.g].length)*0.7;if(!why){why="dans la même veine";src=byG[f.g][0];}}
    if(sc<2)return;
    if(pays[f.p])sc+=0.3*Math.min(3,pays[f.p]);
    sc+=((f.n||6.8)-6.5)*1.3+Math.log10(Math.max(10,f.nv||300))*0.4+(f.leg?1.2:0);
    out.push({f:f,sc:sc,why:why,src:src});
  });
  out.sort((a,b)=>b.sc-a.sc);
  const per={},res=[];
  for(const r of out){const k=r.src?r.src.id:"";if((per[k]||0)>=3)continue;per[k]=(per[k]||0)+1;res.push(r);if(res.length>=60)break;}
  return res;
}
function viewPourToi(){
  setTab("journal");
  jWhenSoir(location.hash);
  const R=(typeof SOIR!=="undefined"&&SOIR)?jRecos():null,n=G.recoN||12;
  let h=jTabs("reco")+pageHead("Journal","Pour toi","Des films choisis d’après tes coups de cœur et tes notes, parmi les "+(SOIR?(FILMS.length+SOIR.f.length).toLocaleString("fr-FR"):"milliers de")+" films du site.");
  if(!R)h+='<div class="card"><p class="muted">Chargement de la grande base de films…</p></div>';
  else if(!R.length)h+=emptyBlock("pourtoi");
  else h+='<div class="recos">'+R.slice(0,n).map(r=>{const f=r.f;
    return '<article class="reco">'+(f.x?jSoirPoster(f):poster(f))+'<div class="rc-tx"><h3>'+(f.x?'<a href="https://www.themoviedb.org/movie/'+(+f.tm)+'" target="_blank" rel="noopener">'+esc(f.t)+'</a>':'<a href="#film-'+f.id+'">'+esc(f.t)+'</a>')+'</h3>'+
      '<p class="mono muted">'+f.a+' · '+esc(f.r||"")+(f.d?' · '+Math.floor(f.d/60)+' h '+pad(f.d%60):'')+(f.n?' · '+String(f.n).replace(".",",")+'/10':'')+'</p>'+
      (r.src?'<p class="rc-why">Parce que tu as aimé <a href="'+jHref(r.src)+'"><em>'+esc(r.src.t)+'</em></a> · '+esc(r.why)+'</p>':'')+
      '<div class="row"><button class="s-btn" data-act="watch" data-t="'+esc(f.t)+'" data-a="'+f.a+'">+ À voir</button><a class="s-btn" href="https://www.justwatch.com/fr/recherche?q='+encodeURIComponent(f.t)+'" target="_blank" rel="noopener">Où le voir ↗</a></div></div></article>';
  }).join("")+'</div>'+(R.length>n?'<div class="row" style="margin-top:14px"><button class="btn" data-act="reco-more">Autres idées</button></div>':'');
  app().innerHTML=h;
}
ACTS["reco-more"]=()=>{G.recoN=(G.recoN||12)+12;const y=scrollY;viewPourToi();scrollTo(0,y);};
ROUTES["pour-toi"]=viewPourToi;

/* ---------- fil d'amis ---------- */
const REAC_KEY="bobine-reactions";
function reacGet(){try{return JSON.parse(localStorage.getItem(REAC_KEY)||"{}")||{};}catch(e){return {};}}
function reacSet(k){try{const o=reacGet();o[k]=Date.now();const ks=Object.keys(o);if(ks.length>400)ks.sort((a,b)=>o[a]-o[b]).slice(0,ks.length-400).forEach(x=>delete o[x]);localStorage.setItem(REAC_KEY,JSON.stringify(o));}catch(e){}}
let FEED=null;
async function viewAmis(){
  setTab("journal");
  let h=jTabs("amis")+pageHead("Journal","Le fil de tes amis","Les derniers films notés par tes amis. Un cœur leur envoie un petit mot dans leurs messages.");
  if(!DB||!UID){app().innerHTML=h+emptyBlock("social");return;}
  app().innerHTML=h+(typeof amiAddHTML==="function"?amiAddHTML():"")+'<div id="feed"><p class="muted">Chargement…</p></div>';
  try{
    const snap=await DB.collection("profils").limit(80).get(),items=[],uids=[];
    snap.docs.forEach(d=>{if(d.id===UID)return;const p=d.data()||{};uids.push(d.id);(Array.isArray(p.rec)?p.rec:[]).forEach(x=>{if(Array.isArray(x)&&x[0])items.push({uid:d.id,t:String(x[0]),a:+x[1]||null,r:+x[2]||0,like:!!x[3],date:String(x[4]||"")});});});
    if(typeof msgNames==="function")await msgNames(uids);
    FEED=items.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,80);
    if(location.hash!=="#amis")return;
    feedDraw();
  }catch(e){console.warn(e);const b=document.getElementById("feed");if(b)b.innerHTML='<div class="card"><p>Le fil n’a pas pu être chargé. Réessaie dans un instant.</p></div>';}
}
function feedDraw(){
  const box=document.getElementById("feed");if(!box||!FEED)return;
  if(!FEED.length){box.innerHTML='<div class="card"><p>Rien pour l’instant. Invite tes amis avec le bouton ci-dessus : leurs films notés apparaîtront ici.</p></div>';return;}
  const R=reacGet();
  box.innerHTML='<ul class="feed">'+FEED.map((x,i)=>{const k=x.uid+"|"+x.t+"|"+x.date,done=!!R[k];
    return '<li>'+jPosterOf(x.t,x.a)+'<div class="fd-tx"><p class="fd-who"><a href="#profil-'+esc(x.uid)+'">'+avHTML(null,MSG.urls[x.uid],"av-s",msgName(x.uid))+'<b>'+esc(msgName(x.uid))+'</b></a> <span class="muted">'+(x.date?shortDate(x.date):"")+'</span></p>'+
      '<p><a href="'+jHref(x)+'"><em>'+esc(x.t)+'</em></a>'+(x.a?' <span class="muted">'+x.a+'</span>':'')+'</p><p>'+(x.r?stars(x.r):'')+(x.like?' <span class="heart">♥</span>':'')+'</p>'+
      '<div class="row"><button class="mini'+(done?" on":"")+'" data-act="fd-like" data-i="'+i+'"'+(done?" disabled":"")+'>'+(done?"♥ Envoyé":"♡ J’aime")+'</button><button class="mini" data-act="fd-reply" data-i="'+i+'">Lui écrire</button><button class="mini" data-act="watch" data-t="'+esc(x.t)+'" data-a="'+(x.a||"")+'">+ À voir</button></div></div></li>';
  }).join("")+'</ul>';
}
function feedItem(x){const f=findFilmByTitle(x.t,x.a);return f?{k:"film",fid:f.id,t:f.t,a:f.a}:{k:"jfilm",t:x.t,a:x.a};}
ACTS["fd-like"]=async el=>{
  const x=FEED&&FEED[+el.dataset.i];if(!x||typeof msgSend!=="function")return;
  el.disabled=true;
  const it=feedItem(x),ok=await msgSend(x.uid,Object.assign({},it,{txt:"♥ J’aime ta note de « "+x.t+" »"+(x.r?" ("+x.r+" ★)":"")}));
  if(ok){reacSet(x.uid+"|"+x.t+"|"+x.date);toast("Cœur envoyé à "+msgName(x.uid));feedDraw();}else el.disabled=false;
};
ACTS["fd-reply"]=el=>{const x=FEED&&FEED[+el.dataset.i];if(x&&typeof shareOpen==="function")shareOpen(Object.assign(feedItem(x),{to:x.uid}));};
ROUTES.amis=viewAmis;

/* ===================== v46 : top de l’année, rappel de critique, doublons ===================== */

/* ---------- Mon top de l’année (vierge au départ, choisi par l’utilisateur) ---------- */
function jTopGet(y){const o=S.prefs.tops&&S.prefs.tops[y];return Array.isArray(o)?o.filter(x=>x&&x.t):[];}
function jTopSet(y,a){S.prefs.tops=Object.assign({},S.prefs.tops||{});S.prefs.tops[y]=a.slice(0,10);save();}
function jTopHTML(y,E){
  const T=jTopGet(y),ed=G.topEdit===y;
  const cell=x=>{const e=E.find(z=>norm(z.t)===norm(x.t)&&(!x.a||!z.a||z.a===x.a));return e?stCell(entryPoster(e),e.r,e.like):'<div class="lb-cell">'+jPosterOf(x.t,x.a)+'</div>';};
  let h='<section class="lb-sec yr-podium">'+lbHead("Mon top "+y,"","");
  if(!ed){
    h+=T.length?'<div class="pf-four five">'+T.map(cell).join("")+'</div><div class="row" style="margin-top:10px"><button class="mini" data-act="top-edit" data-y="'+y+'">Modifier mon top</button></div>'
      :'<div class="card"><p>Ton top '+y+' est vide pour l’instant. Choisis jusqu’à 10 films de l’année, dans l’ordre que tu veux.</p><button class="btn primary" data-act="top-edit" data-y="'+y+'">Composer mon top</button></div>';
  }else{
    const titles=Array.from(new Set(E.map(e=>e.t)));
    h+='<div class="card">'+(T.length?'<ol class="lst-items">'+T.map((x,i)=>'<li>'+jPosterOf(x.t,x.a)+'<div class="li-tx"><span class="mono muted">'+(i+1)+'</span><em>'+esc(x.t)+'</em>'+(x.a?' <span class="muted">'+x.a+'</span>':'')+'</div><div class="jb">'+
      (i?'<button class="mini" data-act="top-mv" data-y="'+y+'" data-i="'+i+'" data-d="-1" aria-label="Monter">↑</button>':'')+(i<T.length-1?'<button class="mini" data-act="top-mv" data-y="'+y+'" data-i="'+i+'" data-d="1" aria-label="Descendre">↓</button>':'')+
      '<button class="mini" data-act="top-rm" data-y="'+y+'" data-i="'+i+'">Retirer</button></div></li>').join("")+'</ol>':'<p class="muted">Aucun film pour l’instant.</p>')+
      '<form id="top-add" class="row" autocomplete="off" style="margin-top:12px"><label class="sr" for="top-t">Film à ajouter</label><input id="top-t" list="top-dl" required placeholder="Un film noté en '+y+'" style="flex:1;min-width:200px"><datalist id="top-dl">'+titles.map(t=>'<option value="'+esc(t)+'">').join("")+'</datalist>'+
      '<button class="btn primary" type="submit">Ajouter</button><button class="btn ghost" type="button" data-act="top-done" data-y="'+y+'">Terminé</button></form>'+
      '<p class="note">'+T.length+' / 10 films. Seuls les films de ton journal '+y+' peuvent entrer dans ton top.</p></div>';
  }
  return h+'</section>';
}
function jTopBind(y){
  const f=document.getElementById("top-add");if(!f)return;
  f.addEventListener("submit",ev=>{
    ev.preventDefault();
    const v=document.getElementById("top-t").value.trim();if(!v)return;
    const e=JOURNAL.entries.find(z=>(z.date||"").startsWith(y)&&norm(z.t)===norm(v));
    if(!e){toast("Ce film n’est pas dans ton journal de "+y);return;}
    const T=jTopGet(y);
    if(T.some(x=>norm(x.t)===norm(e.t)&&(x.a||0)===(e.a||0))){toast("Déjà dans ton top");return;}
    if(T.length>=10){toast("10 films au maximum");return;}
    T.push({t:e.t,a:e.a||null});jTopSet(y,T);viewAnnee(y);
    const n=document.getElementById("top-t");if(n)n.focus();
  });
}
function viewAnnee(y){viewAnnee0(y);jTopBind(String(y||todayStr().slice(0,4)));}
ACTS["top-edit"]=el=>{G.topEdit=el.dataset.y;viewAnnee(el.dataset.y);};
ACTS["top-done"]=el=>{G.topEdit=null;viewAnnee(el.dataset.y);};
ACTS["top-rm"]=el=>{const y=el.dataset.y,T=jTopGet(y);T.splice(+el.dataset.i,1);jTopSet(y,T);viewAnnee(y);};
ACTS["top-mv"]=el=>{const y=el.dataset.y,T=jTopGet(y),i=+el.dataset.i,j=i+(+el.dataset.d);if(j<0||j>=T.length)return;const x=T[i];T[i]=T[j];T[j]=x;jTopSet(y,T);viewAnnee(y);};

/* ---------- Rappel de critique ---------- */
const NUDGE_Q=[["scene","Une scène qui t’a marqué","Scène retenue"],["avec","Avec qui tu l’as vu","Vu avec"],["perso","Un personnage marquant","Personnage marquant"],["conseil","À qui le conseiller","À conseiller à"]];
function jNudgeSet(id){if(S.prefs.nudgeOff)return;S.prefs.nudge=id;G.nudgeHide=false;}
function jNudgeEntry(){
  if(S.prefs.nudgeOff||G.nudgeHide||!S.prefs.nudge)return null;
  const e=JOURNAL.entries.find(x=>x.id===S.prefs.nudge);
  return e&&!(e.c&&e.c.trim())?e:null;
}
function jNudgeQs(e){const skip=String(e.id).split("").reduce((s,c)=>s+c.charCodeAt(0),0)%NUDGE_Q.length;return NUDGE_Q.filter((q,i)=>i!==skip);}
function jNudgeHTML(){
  const e=jNudgeEntry();if(!e)return "";
  const ph=window.matchMedia&&matchMedia("(max-width:640px)").matches;
  return (ph?'<details class="nudge-fold" data-jk="nudge"'+(typeof jkAttr==="function"?jkAttr("nudge",false):"")+'><summary>Un mot pour t’en souvenir ? (1)</summary>':'')+'<section class="card nudge" style="margin-bottom:16px">'+(ph?'':'<p class="eyebrow">Un mot pour t’en souvenir ?</p>')+'<p>Tu as noté <em>'+esc(e.t)+'</em> sans critique. Quelques mots suffisent, tout est facultatif.</p>'+
    '<div class="formgrid">'+jNudgeQs(e).map(q=>'<div class="formrow wide"><label for="nq-'+q[0]+'">'+q[1]+'</label><input id="nq-'+q[0]+'" maxlength="120" autocomplete="off"></div>').join("")+'</div>'+
    '<div class="row"><button class="btn primary" type="button" data-act="nudge-ok">Ajouter à ma critique</button><button class="btn ghost" type="button" data-act="nudge-later">Plus tard</button></div>'+
    '<p class="note">Tu peux désactiver ce rappel dans Règles.</p></section>'+(ph?'</details>':'');
}
ACTS["nudge-ok"]=()=>{
  const e=jNudgeEntry();if(!e)return;
  const parts=[];
  jNudgeQs(e).forEach(q=>{const i=document.getElementById("nq-"+q[0]),v=i?i.value.trim().replace(/[.\s]+$/,""):"";if(v)parts.push(q[2]+" : "+v+".");});
  if(!parts.length){toast("Écris au moins un mot, ou choisis Plus tard");return;}
  e.c=((e.c?e.c+" ":"")+parts.join(" ")).slice(0,1000);
  S.prefs.nudge=null;saveJournal();save();toast("Critique ajoutée");viewJournal();
};
ACTS["nudge-later"]=()=>{G.nudgeHide=true;viewJournal();};
ACTS["nudge-set"]=el=>{S.prefs.nudgeOff=el.dataset.v==="0";if(S.prefs.nudgeOff)S.prefs.nudge=null;save();viewReglages();toast(S.prefs.nudgeOff?"Rappel de critique désactivé":"Rappel de critique activé");};

/* ---------- Doublons du journal ---------- */
function jDupScore(e){return (e.c?100:0)+(e.r?10:0)+(e.like?5:0)+(e.fid?1:0);}
function jDupFind(){
  const g=new Map();
  JOURNAL.entries.forEach(e=>{const k=norm(e.t);if(!g.has(k))g.set(k,[]);g.get(k).push(e);});
  const out=[];
  g.forEach(l=>{
    if(l.length<2)return;
    const keep=[];
    l.slice().sort((a,b)=>jDupScore(b)-jDupScore(a)).forEach(e=>{
      const k=keep.find(x=>(x.a&&e.a&&x.a!==e.a)?false:(x.date||"")===(e.date||"")||!x.date||!e.date||(!e.r&&!e.c&&!e.like&&!e.rw)||(!x.rw&&!e.rw&&(+x.r||0)===(+e.r||0)&&!!x.like===!!e.like&&(x.c||"")===(e.c||"")));
      if(k)out.push({keep:k,drop:e});else keep.push(e);
    });
  });
  return out;
}
function jDupCard(){
  const r=G.dupRes;let b;
  if(!r)b='<p>Si un import a été fait deux fois, des films apparaissent en double. Cet outil repère les entrées du même film (même date, même note et critique, ou entrée sans note ni critique alors qu’une autre existe) et ne garde que la plus complète. Rien n’est supprimé sans ta confirmation.</p><button class="btn" data-act="dup-scan">Chercher les doublons</button>';
  else if(!r.length)b='<p>Aucun doublon trouvé dans ton journal.</p><button class="btn ghost" data-act="dup-reset">OK</button>';
  else b='<p><b>'+r.length+' doublon'+(r.length>1?'s':'')+'</b> à supprimer (la meilleure entrée de chaque film est gardée) :</p><ul class="clean">'+r.slice(0,15).map(x=>'<li><em>'+esc(x.drop.t)+'</em>'+(x.drop.a?' <span class="muted">'+x.drop.a+'</span>':'')+' <span class="mono muted">'+(x.drop.date?frDate(x.drop.date):'sans date')+'</span></li>').join("")+(r.length>15?'<li class="muted">… et '+(r.length-15)+' autres</li>':'')+'</ul>'+
    '<div class="row"><button class="btn danger" data-act="dup-do">Supprimer ces '+r.length+' doublon'+(r.length>1?'s':'')+'</button><button class="btn ghost" data-act="dup-reset">Annuler</button></div>';
  return '<section class="card" style="margin-top:16px"><p class="eyebrow">Doublons dans le journal</p>'+b+'</section>';
}
ACTS["dup-scan"]=()=>{G.dupRes=jDupFind();viewLetterboxd();};
ACTS["dup-reset"]=()=>{G.dupRes=null;viewLetterboxd();};
ACTS["dup-do"]=()=>{
  const r=G.dupRes||[];if(!r.length)return;
  const gone=new Set(r.map(x=>x.drop.id));
  r.forEach(x=>{const k=x.keep,d=x.drop;if(!k.r&&d.r)k.r=d.r;if(!k.like&&d.like)k.like=true;if(!k.c&&d.c)k.c=d.c;if(!k.date&&d.date)k.date=d.date;if(!k.fid&&d.fid)k.fid=d.fid;});
  JOURNAL.gone=(JOURNAL.gone||[]).concat(Array.from(gone)).slice(-800);
  JOURNAL.entries=JOURNAL.entries.filter(e=>!gone.has(e.id));
  G.dupRes=null;saveJournal(true);save();toast(gone.size+" doublon"+(gone.size>1?"s":"")+" supprimé"+(gone.size>1?"s":""));viewLetterboxd();
};

/* Relie au site les films du journal qui n'ont pas de fiche liée (titres anglais d'un export Letterboxd, etc.) */
function jRelink(){
  let n=0;
  JOURNAL.entries.forEach(e=>{
    if(e.fid&&filmById(e.fid))return;
    const m=findFilmByTitle(e.t,e.a);
    if(m){e.fid=m.id;n++;}
  });
  return n;
}
