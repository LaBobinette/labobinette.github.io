/* ===================== Ajouter en ami (v102) =====================
   Une demande d'ami est un message de type « ami » déposé dans la boîte de l'autre (inbox/<uid>/m) :
   st:"prop" = demande, st:"ok" / "non" = réponse (ref = id de la demande).
   État local S.amis = {uid:{st, at, mid}} : "att" demande envoyée, "dem" demande reçue, "ok" amis, "non" refusée.
   Fonctionne là où la base partagée existe (claude.ai) ; ailleurs, un message clair l'explique. */
const AMI_LBL={prop:"Demande d’ami",ok:"Demande d’ami acceptée",non:"Demande d’ami refusée"};
function amis(){S.amis=S.amis&&typeof S.amis==="object"?S.amis:{};return S.amis;}
function amiSet(uid,st,mid){const a=amis();a[uid]=Object.assign({},a[uid]||{},{st:st,at:Date.now()},mid?{mid:mid}:{});save();}
(function(){
  const mc=msgClean;
  msgClean=function(id,d,box){const m=mc.apply(this,arguments);if(m&&d&&d.k==="ami"&&["prop","ok","non"].includes(d.st)){m.k="ami";m.st=d.st;}return m;};
  const mp=msgPreview;
  msgPreview=function(m){if(m.k!=="ami")return mp.apply(this,arguments);return (m.box==="sent"?"Toi : ":"")+"🤝 "+AMI_LBL[m.st];};
  const mcard=msgCard;
  msgCard=function(m){
    if(m.k!=="ami")return mcard.apply(this,arguments);
    const a=amis()[m.box==="sent"?m.to:m.from]||{};
    let act="";
    if(m.box==="m"&&m.st==="prop"){
      act=a.st==="ok"?'<span class="pill ok">Vous êtes amis</span>':a.st==="non"?'<span class="pill">Demande refusée</span>':
        '<div class="row"><button class="btn primary" data-act="ami-ok" data-u="'+esc(m.from)+'" data-id="'+esc(m.id)+'">Accepter</button><button class="btn ghost" data-act="ami-non" data-u="'+esc(m.from)+'" data-id="'+esc(m.id)+'">Refuser</button></div>';
    }
    return '<div class="msg '+(m.box==="sent"?"me":"bot")+' msgx"><div class="msg-att ami-att"><span><b>🤝 '+AMI_LBL[m.st]+'</b>'+act+'</span></div><span class="msg-t">'+esc(msgWhen(m.at))+'</span></div>';
  };
  /* à chaque arrivée de messages : demandes reçues et réponses */
  const ts=typeof trSync==="function"?trSync:function(){};
  trSync=function(){
    try{ts.apply(this,arguments);}catch(e){console.warn(e);}
    if(typeof MSG==="undefined")return;const a=amis();let ch=0;
    MSG.inbox.forEach(m=>{
      if(m.k!=="ami")return;const u=m.from,cur=a[u]||{};
      if(m.st==="prop"&&!cur.st){a[u]={st:"dem",at:Date.now(),mid:m.id};ch=1;toast(msgName(u)+" veut t’ajouter en ami");}
      else if(m.st==="prop"&&cur.st==="att"){a[u]={st:"ok",at:Date.now()};ch=1;}
      else if((m.st==="ok"||m.st==="non")&&cur.st==="att"){a[u]={st:m.st,at:Date.now()};ch=1;toast(msgName(u)+(m.st==="ok"?" a accepté ta demande d’ami":" a refusé ta demande d’ami"));}
    });
    if(ch)save();
  };
})();
function amiNeedDb(){toast(noAccMsg("Les amis arriveront avec les comptes, bientôt. Pour l’instant, tes données restent sur cet appareil.","Les amis fonctionnent sur la version claude.ai du site, partagée avec ton ami."));}
ACTS["ami-add"]=async el=>{
  const u=el.dataset.u;if(!okId(u)||u===UID)return;
  if(!DB||!UID){amiNeedDb();return;}
  const cur=amis()[u]||{};if(cur.st==="ok"||cur.st==="att")return;
  el.disabled=true;el.textContent="Envoi…";
  if(cur.st==="dem"&&cur.mid){const ok=await msgSend(u,{k:"ami",st:"ok",ref:cur.mid,txt:""});if(ok){amiSet(u,"ok");toast("Vous êtes maintenant amis");}amiRefresh();return;}
  const ok=await msgSend(u,{k:"ami",st:"prop",txt:""});
  if(ok){amiSet(u,"att");toast("Demande d’ami envoyée");}
  amiRefresh();
};
async function amiAnswer(el,yes){
  const u=el.dataset.u,id=el.dataset.id;if(!okId(u))return;
  if(!DB||!UID){amiNeedDb();return;}
  el.disabled=true;
  const ok=await msgSend(u,{k:"ami",st:yes?"ok":"non",ref:id,txt:""});
  if(!ok){el.disabled=false;return;}
  amiSet(u,yes?"ok":"non");toast(yes?"Vous êtes maintenant amis":"Demande refusée");amiRefresh();
}
ACTS["ami-ok"]=el=>amiAnswer(el,true);
ACTS["ami-non"]=el=>amiAnswer(el,false);
function amiRefresh(){const h=location.hash;if(/^#messages-/.test(h))viewThread(h.slice(10));else if(/^#profil/.test(h))route();else if(h==="#amis"){const q=document.getElementById("ami-q");if(q)q.dispatchEvent(new Event("input",{bubbles:true}));} /* v114 : bouton à jour dans la recherche de la page Amis */}
function amiBtn(u){
  const a=amis()[u]||{};
  if(a.st==="ok")return '<span class="pill ok">Ami ✓</span><a class="btn ghost" href="#messages-'+esc(u)+'">Écrire</a>';
  if(a.st==="att")return '<button class="btn" disabled>Demande envoyée</button>';
  if(a.st==="dem")return '<button class="btn primary" data-act="ami-add" data-u="'+esc(u)+'">Accepter sa demande d’ami</button>';
  return '<button class="btn primary" data-act="ami-add" data-u="'+esc(u)+'">+ Ajouter en ami</button>';
}
function amiListHTML(){
  const a=amis(),ids=Object.keys(a).filter(okId);
  const by=st=>ids.filter(u=>a[u].st===st);
  const li=u=>'<li><a href="#profil-'+esc(u)+'">'+esc(msgName(u))+'</a></li>';
  const ok=by("ok"),dem=by("dem"),att=by("att");
  return '<section class="card ami-card"><p class="eyebrow">Mes amis</p>'+
    (dem.length?'<p><b>Demandes reçues</b></p><ul class="clean">'+dem.map(u=>'<li>'+esc(msgName(u))+' <button class="mini" data-act="ami-ok" data-u="'+esc(u)+'" data-id="'+esc(a[u].mid||"")+'">Accepter</button> <button class="mini" data-act="ami-non" data-u="'+esc(u)+'" data-id="'+esc(a[u].mid||"")+'">Refuser</button></li>').join("")+'</ul>':'')+
    (ok.length?'<ul class="clean">'+ok.map(li).join("")+'</ul>':'<p class="muted">Pas encore d’ami. Ouvre le profil d’un cinéphile depuis le classement et touche « Ajouter en ami ».</p>')+
    (att.length?'<p class="note">En attente de réponse : '+att.map(u=>esc(msgName(u))).join(", ")+'.</p>':'')+
    '<div class="row"><a class="btn ghost" href="#classement">Trouver des cinéphiles</a></div></section>';
}
(function(){
  const vp=viewProfil;
  viewProfil=async function(id){
    await vp.apply(this,arguments);
    const me=!id||id===UID;
    if(me){if(location.hash!=="#profil")return;const ids=Object.keys(amis());if(ids.length&&typeof msgNames==="function")await msgNames(ids);const box=document.querySelector("#app");if(box&&location.hash==="#profil")box.insertAdjacentHTML("beforeend",amiListHTML());return;}
    if(location.hash!=="#profil-"+id)return;
        const card=document.querySelector("#app .pf, #app .profile, #app section, #app .card");
    const html='<div class="row ami-row" id="ami-row">'+amiBtn(id)+'</div>';
    if(card)card.insertAdjacentHTML("afterend",html);else document.getElementById("app").insertAdjacentHTML("beforeend",html);
  };
})();
