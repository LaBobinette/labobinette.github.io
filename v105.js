"use strict";
/* ===================== v105 : classement unique à onglets =====================
   Chargé en dernier. #classement : onglets XP / Étoiles de la Carte / Records des jeux, filtre Amis ou Tous.
   Le profil public gagne « jeux » = {clé du jeu: record} (via myProfileData), lu par l’onglet Records. */
const LB5={tab:"xp",who:"amis",game:"repliques",rows:null,fr:[]};
const LB5_GAMES=[["repliques","La réplique culte"],["casting","Le casting"],["quiadit","Qui a dit ?"],["boxoffice","Box-office : duel"],["boxoffice2","Devine les entrées"],["vraifaux","Vrai ou faux"],["plusmoins","Plus ou moins"],["sixdegres","Défi Six degrés (jours d’affilée)"]];
function lb5Mine(){
  const o={};
  LB5_GAMES.forEach(([k])=>{const s=(S.games&&S.games[k])||{};const v=k==="sixdegres"?(+s.dailyStreak||0):(+s.best||0);if(v)o[k]=v;});
  return o;
}
(function(){const md=myProfileData;myProfileData=function(){const d=md.apply(this,arguments);try{d.jeux=lb5Mine();}catch(e){}return d;};})();
function lb5Val(r){
  if(LB5.tab==="xp")return +r.xp||0;
  if(LB5.tab==="etoiles"){const c=typeof avRankScore==="function"?avRankScore(r):{s:0,o:0};return (+c.s||0)*100+(+c.o||0);}
  return (r.jeux&&+r.jeux[LB5.game])||0;
}
function lb5Ctl(){
  const b=document.getElementById("lb5-ctl");if(!b)return;
  const tabs=[["xp","XP"],["etoiles","Étoiles de la Carte"],["jeux","Records des jeux"]];
  b.innerHTML='<nav class="gmodes lb5-tabs" aria-label="Classements">'+tabs.map(t=>'<button data-act="lb5-tab" data-t="'+t[0]+'"'+(LB5.tab===t[0]?' aria-current="page"':'')+'>'+t[1]+'</button>').join("")+'</nav>'+
    '<div class="row lb5-who"><span class="muted">Voir :</span>'+[["amis","Mes amis"],["tous","Tous les profils"]].map(w=>'<button class="btn ghost'+(LB5.who===w[0]?" on":"")+'" data-act="lb5-who" data-w="'+w[0]+'" aria-pressed="'+(LB5.who===w[0])+'">'+w[1]+'</button>').join("")+'</div>'+
    (LB5.tab==="jeux"?'<div class="lbg-fam lb5-games">'+LB5_GAMES.map(g=>'<button data-act="lb5-game" data-g="'+g[0]+'" aria-pressed="'+(LB5.game===g[0])+'">'+g[1]+'</button>').join("")+'</div>':'');
}
async function lb5Load(){
  const box=document.getElementById("lb");if(!box)return;
  if(!DB){box.innerHTML=emptyBlock("social");return;}
  if(typeof syncProfile==="function")syncProfile();
  const A=typeof amis==="function"?amis():{};LB5.fr=Object.keys(A).filter(id=>A[id]&&A[id].st==="ok"&&(typeof okId!=="function"||okId(id)));
  let rows=[];
  try{
    if(LB5.who==="amis"&&LB5.fr.length){
      const got=await Promise.all(LB5.fr.slice(0,60).map(id=>DB.doc("profils/"+id).get().then(s=>s.exists?Object.assign({id:id},s.data()):null).catch(()=>null)));
      rows=got.filter(Boolean);
    }else{
      const snap=await DB.collection("profils").orderBy("xp","desc").limit(100).get();
      rows=snap.docs.map(d=>Object.assign({id:d.id},d.data()));
    }
  }catch(e){console.warn("Classement",e);if(document.getElementById("lb"))box.innerHTML='<div class="card"><p>Le classement n’a pas pu être chargé. Réessaie dans un instant.</p></div>';return;}
  rows=rows.filter(r=>r.id!==UID);
  let me={id:UID};try{me=Object.assign({id:UID},myProfileData());}catch(e){}
  me.me=true;rows.push(me);
  const ps={};if(USER){try{const p=await USER.profiles(rows.map(r=>r.id));Object.assign(ps,p||{});}catch(e){}}
  rows.forEach(r=>{r.nm=r.me?"Toi":((ps[r.id]&&ps[r.id].name)||"Un cinéphile");r.url=ps[r.id]&&ps[r.id].avatarUrl;});
  LB5.rows=rows;lb5Draw();
}
function lb5Draw(){
  const box=document.getElementById("lb");if(!box||!LB5.rows)return;
  const rows=LB5.rows.filter(r=>r.me||lb5Val(r)>0).sort((a,b)=>lb5Val(b)-lb5Val(a));
  const nm=r=>'<a class="lb-n" href="#profil-'+esc(r.id)+'">'+avHTML(r.av,r.url,"av-s")+(typeof nameHTML==="function"?nameHTML(r.nm,r.col):esc(r.nm))+'</a>'+(r.me?' <span class="pill now">toi</span>':'');
  let head,cells;
  if(LB5.tab==="xp"){head='<th>Grade</th><th>XP</th><th>Séances</th><th>Pays</th><th>Badges</th>';cells=r=>'<td>'+esc(r.niveau||"")+'</td><td class="mono">'+(r.xp||0)+'</td><td class="mono">'+(r.seances||0)+'</td><td class="mono">'+(r.pays||0)+'</td><td class="mono">'+(r.nbBadges||0)+'</td>';}
  else if(LB5.tab==="etoiles"){head='<th>Étoiles</th><th>Étoiles d’or</th><th>Cartes finies</th>';cells=r=>{const c=avRankScore(r);return '<td class="mono">'+c.s+' ★</td><td class="mono">'+(c.o?c.o+' ⭐':'—')+'</td><td class="mono">'+(c.n||'—')+'</td>';};}
  else{const g=LB5_GAMES.find(x=>x[0]===LB5.game);head='<th>'+esc(g?g[1]:"Record")+'</th>';cells=r=>'<td class="mono">'+(lb5Val(r)||'—')+'</td>';}
  const solo=rows.length<2;
  box.innerHTML='<div class="tablewrap"><table class="xpt lbt"><thead><tr><th>#</th><th>Cinéphile</th>'+head+'</tr></thead><tbody>'+
    rows.slice(0,50).map((r,i)=>'<tr class="'+(r.me?"me":"")+'"><td class="mono">'+(i+1)+'</td><td>'+nm(r)+'</td>'+cells(r)+'</tr>').join("")+'</tbody></table></div>'+
    '<p class="note">'+(LB5.who==="amis"&&!LB5.fr.length?"Tu n’as pas encore d’amis sur le site : voici tous les profils visibles. ":"")+
    (LB5.tab==="jeux"?"Records publiés à ta prochaine visite de chaque ami (profils mis à jour à l’ouverture du site). ":"")+
    (solo?"Partage le site avec tes amis (bouton Partager, niveau Contributeur) pour les voir apparaître ici.":"")+'</p>';
}
function viewClassement5(){
  setTab("moncine");
  app().innerHTML=jTabs("p")+pageHead("Classement","Entre amis","Un seul classement, trois façons de compter : l’XP, les étoiles de la Carte du cinéma et les records des jeux.")+'<div id="lb5-ctl"></div><div id="lb"><p class="muted">Chargement…</p></div>';
  lb5Ctl();lb5Load();
}
ACTS["lb5-tab"]=el=>{LB5.tab=el.dataset.t;lb5Ctl();lb5Draw();};
ACTS["lb5-game"]=el=>{LB5.game=el.dataset.g;lb5Ctl();lb5Draw();};
ACTS["lb5-who"]=el=>{if(LB5.who===el.dataset.w)return;LB5.who=el.dataset.w;lb5Ctl();const b=document.getElementById("lb");if(b)b.innerHTML='<p class="muted">Chargement…</p>';lb5Load();};
ROUTES.classement=viewClassement5;
PATTERNS.push({re:/^classement-(xp|etoiles|jeux)$/,fn:m=>{LB5.tab=m[1];viewClassement5();}});
