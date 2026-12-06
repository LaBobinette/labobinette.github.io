/* ===================== v121 : page Amis et messages réunis, « Vu », pseudo =====================
   #amis et #messages ouvrent la même page : une ligne par ami (dernier message, non-lus, « Vu »).
   Le fil des films notés par les amis acceptés passe dans l'onglet #amis-fil.
   « Vu » : quand tu lis les messages d'un ami, un accusé {k:"lu", t:<heure du dernier message lu>} est déposé
   dans sa boîte (lu:true, donc jamais compté comme non lu). Chacun ne garde que le dernier accusé par ami.
   Pseudo : S.prefs.pseudo, publié comme « nom » du profil (c'est ce que voient et cherchent tes amis). */

/* ---------- pseudo ---------- */
function pseudoClean(v){return String(v||"").replace(/[<>"`\u0000-\u001f]/g,"").replace(/\s+/g," ").trim().slice(0,30);}
function myPseudo(){return pseudoClean(S.prefs&&S.prefs.pseudo);}
function pseudoFormHTML(compact){
  const v=myPseudo();
  return '<form class="pseudo-f'+(compact?" pseudo-c":"")+'" autocomplete="off"><label for="pseudo-in"><b>Ton pseudo</b></label>'+
    '<p class="note">C’est le nom que voient tes amis (et celui qu’ils tapent pour te trouver).</p>'+
    '<div class="row"><input id="pseudo-in" class="inp" type="text" maxlength="30" minlength="2" required value="'+esc(v)+'" placeholder="Ex. Cinéphile_du_dimanche"><button class="btn primary" type="submit">'+(v?"Modifier":"Enregistrer")+'</button></div></form>';
}
document.addEventListener("submit",e=>{
  const f=e.target;if(!f||!f.classList||!f.classList.contains("pseudo-f"))return;
  e.preventDefault();
  const inp=f.querySelector("input"),v=pseudoClean(inp&&inp.value);
  if(v.length<2){toast("Choisis un pseudo d’au moins 2 caractères.");return;}
  S.prefs.pseudo=v;save();
  if(typeof syncProfile==="function")syncProfile();
  if(typeof MSG!=="undefined"&&UID)MSG.names[UID]=v;
  toast("Pseudo enregistré : "+v);
  if(typeof renderStats==="function")renderStats();
  if(location.hash==="#amis"||location.hash==="#messages")viewAmisHub();
});

/* ---------- accusés de lecture ---------- */
(function(){
  const mc=msgClean;
  msgClean=function(id,d,box){const m=mc.apply(this,arguments);if(m&&d&&d.k==="lu"){m.k="lu";m.lu=true;}return m;};
  const mr=msgMarkRead;
  msgMarkRead=function(id){
    const nw=MSG.inbox.filter(m=>m.from===id&&!m.lu&&m.k!=="lu");
    mr.apply(this,arguments);
    if(!nw.length||!DB||!UID||!okId(id))return;
    const upto=nw.reduce((x,m)=>m.at>x?m.at:x,"");
    const rid="lu"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    DB.doc("inbox/"+id+"/m/"+rid).set({from:UID,to:id,k:"lu",t:upto,at:new Date().toISOString(),lu:true,txt:""}).catch(e=>console.warn(e));
  };
  /* ménage : un seul accusé gardé par ami */
  const ts=typeof trSync==="function"?trSync:function(){};
  trSync=function(){
    try{ts.apply(this,arguments);}catch(e){console.warn(e);}
    if(typeof MSG==="undefined"||!DB||!UID)return;
    const by={};
    MSG.inbox.forEach(m=>{if(m.k==="lu")(by[m.from]=by[m.from]||[]).push(m);});
    Object.keys(by).forEach(u=>{by[u].sort((a,b)=>a.at<b.at?1:-1).slice(1).forEach(m=>DB.doc("inbox/"+UID+"/m/"+m.id).delete().catch(()=>{}));});
  };
})();
/* le dernier accusé reçu d'un ami : {t: heure du dernier message lu, at: moment de la lecture} */
function seenBy(id){
  let r=null;
  MSG.inbox.forEach(m=>{if(m.k==="lu"&&m.from===id&&(!r||m.at>r.at))r=m;});
  return r;
}
function seenLast(t){
  if(!t||!t.last||t.last.box!=="sent")return null;
  const r=seenBy(t.id);
  return r&&r.t&&r.t>=t.last.at?r:null;
}
/* conversations sans les accusés */
msgThreads=function(){
  const th={};
  MSG.inbox.forEach(m=>{if(m.k!=="lu")(th[m.from]=th[m.from]||[]).push(m);});
  MSG.sent.forEach(m=>{(th[m.to]=th[m.to]||[]).push(m);});
  return Object.keys(th).map(id=>{const l=th[id].sort((a,b)=>a.at<b.at?-1:1);return {id:id,list:l,last:l[l.length-1],unread:l.filter(m=>m.box==="m"&&!m.lu).length};}).sort((a,b)=>a.last.at<b.last.at?1:-1);
};
(function(){
  const vt=viewThread;
  viewThread=function(id){
    vt.apply(this,arguments);
    const c=document.getElementById("msg-chat");if(!c||!okId(id))return;
    const t=msgThreads().find(x=>x.id===id),r=seenLast(t);
    if(r){const d=new Date(r.at);c.insertAdjacentHTML("beforeend",'<p class="msg-vu">Vu'+(isNaN(d)?"":" "+(d.toDateString()===new Date().toDateString()?"à "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}):"le "+d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})))+'</p>');c.scrollTop=c.scrollHeight;}
  };
})();

/* ---------- la page ---------- */
let AMIS_ADD=null;
function amisSubtabs(cur){
  return '<nav class="subtabs amis-tabs" aria-label="Amis"><a href="#amis"'+(cur==="hub"?' class="on" aria-current="page"':'')+'>Amis et messages</a><a href="#amis-fil"'+(cur==="fil"?' class="on" aria-current="page"':'')+'>Fil des films</a></nav>';
}
function amisRowsHTML(){
  const a=amis(),th=msgThreads(),T={};th.forEach(t=>T[t.id]=t);
  const ids=u=>Object.keys(a).filter(x=>okId(x)&&a[x].st===u);
  const dem=ids("dem"),att=ids("att").filter(u=>!T[u]);
  const av=u=>avHTML(null,MSG.urls[u],"av-m",msgName(u));
  let rows=dem.map(u=>'<li><div class="thread ami-dem">'+av(u)+'<span class="th-tx"><b><a href="#profil-'+esc(u)+'">'+esc(msgName(u))+'</a></b><small>veut t’ajouter en ami</small></span>'+
    '<span class="th-r ami-dem-b"><button class="mini primary" data-act="ami-ok" data-u="'+esc(u)+'" data-id="'+esc(a[u].mid||"")+'">Accepter</button><button class="mini" data-act="ami-non" data-u="'+esc(u)+'" data-id="'+esc(a[u].mid||"")+'">Refuser</button></span></div></li>');
  const done=new Set(dem);
  th.forEach(t=>{if(done.has(t.id))return;done.add(t.id);const r=seenLast(t);
    rows.push('<li><a class="thread'+(t.unread?" unread":"")+'" href="#messages-'+t.id+'">'+av(t.id)+
      '<span class="th-tx"><b>'+esc(msgName(t.id))+'</b><small>'+esc(msgPreview(t.last))+'</small></span>'+
      '<span class="th-r"><span class="note">'+esc(msgWhen(t.last.at))+'</span>'+(t.unread?'<span class="th-n" aria-label="'+t.unread+' non lu'+(t.unread>1?"s":"")+'">'+t.unread+'</span>':r?'<span class="th-vu">Vu</span>':'')+'</span></a></li>');});
  ids("ok").filter(u=>!done.has(u)).sort((x,y)=>msgName(x).localeCompare(msgName(y),"fr")).forEach(u=>{done.add(u);
    rows.push('<li><a class="thread" href="#messages-'+u+'">'+av(u)+'<span class="th-tx"><b>'+esc(msgName(u))+'</b><small>Vous êtes amis · écris-lui un premier mot</small></span><span class="th-r"></span></a></li>');});
  att.filter(u=>!done.has(u)).forEach(u=>rows.push('<li><div class="thread ami-att-r">'+av(u)+'<span class="th-tx"><b><a href="#profil-'+esc(u)+'">'+esc(msgName(u))+'</a></b><small>Demande d’ami envoyée</small></span><span class="th-r"></span></div></li>'));
  if(!rows.length)return '<div class="card"><p><b>Pas encore d’ami ici.</b></p><p class="muted">Invite un ami avec un lien, ou cherche-le par son pseudo avec « + Ajouter un ami ».</p></div>';
  return '<ul class="threads amis-list">'+rows.join("")+'</ul>';
}
function amisListDraw(){const b=document.getElementById("amis-list");if(b)b.innerHTML=amisRowsHTML();}
async function viewAmisHub(){
  setTab("journal");
  let h=pageHead("Entre amis","Amis","Tes amis et vos messages au même endroit. Partage un film depuis sa fiche avec « Envoyer à un ami ».")+amisSubtabs("hub");
  if(!DB||!UID){app().innerHTML=h+emptyBlock("social");return;}
  const a=amis(),n=Object.keys(a).filter(u=>okId(u)&&a[u].st!=="non").length;
  const open=AMIS_ADD===null?!n:AMIS_ADD;
  h+='<div class="row amis-acts"><button class="btn primary" data-act="msg-new">Nouveau message</button><button class="btn'+(open?" on":"")+'" data-act="amis-add" aria-expanded="'+open+'" aria-controls="amis-add">+ Ajouter un ami</button></div>'+
    (myPseudo()?'':'<section class="card amis-pseudo">'+pseudoFormHTML(true)+'</section>')+
    '<div id="amis-add"'+(open?'':' hidden')+'>'+(typeof amiAddHTML==="function"?amiAddHTML():"")+'</div>'+
    '<div id="amis-list">'+(MSG.ready?'':'<div class="card"><p class="muted">Chargement…</p></div>')+'</div>';
  app().innerHTML=h;
  const ids=Object.keys(a).filter(okId).concat(msgThreads().map(t=>t.id));
  if(ids.length&&typeof msgNames==="function")await msgNames(ids);
  if(!/^#(amis|messages)$/.test(location.hash))return;
  if(MSG.ready)amisListDraw();
}
ACTS["amis-add"]=el=>{
  const b=document.getElementById("amis-add");if(!b)return;
  AMIS_ADD=b.hidden;b.hidden=!AMIS_ADD;el.setAttribute("aria-expanded",AMIS_ADD);el.classList.toggle("on",AMIS_ADD);
  if(AMIS_ADD){const q=document.getElementById("ami-q");if(q)q.focus({preventScroll:true});}
};
/* fil : seulement les amis acceptés */
async function viewAmisFil(){
  setTab("journal");
  let h=pageHead("Entre amis","Fil des films","Les derniers films notés par tes amis. Un cœur leur envoie un petit mot dans leurs messages.")+amisSubtabs("fil");
  if(!DB||!UID){app().innerHTML=h+emptyBlock("social");return;}
  const a=amis(),ok=Object.keys(a).filter(u=>okId(u)&&a[u].st==="ok");
  if(!ok.length){app().innerHTML=h+'<div class="card"><p><b>Ton fil est vide.</b></p><p class="muted">Il montre les films notés par tes amis acceptés. Ajoute un ami depuis l’onglet « Amis et messages ».</p><div class="row"><a class="btn primary" href="#amis">Ajouter un ami</a></div></div>';return;}
  app().innerHTML=h+'<div id="feed"><p class="muted">Chargement…</p></div>';
  try{
    const items=[];
    await Promise.all(ok.slice(0,60).map(async u=>{try{const s=await DB.doc("profils/"+u).get();if(!s.exists)return;const p=s.data()||{};
      (Array.isArray(p.rec)?p.rec:[]).forEach(x=>{if(Array.isArray(x)&&x[0])items.push({uid:u,t:String(x[0]),a:+x[1]||null,r:+x[2]||0,like:!!x[3],date:String(x[4]||"")});});}catch(e){}}));
    if(typeof msgNames==="function")await msgNames(ok);
    FEED=items.sort((x,y)=>y.date.localeCompare(x.date)).slice(0,80);
    if(location.hash!=="#amis-fil")return;
    if(!FEED.length){const b=document.getElementById("feed");if(b)b.innerHTML='<div class="card"><p>Tes amis n’ont pas encore noté de film. Leurs prochaines notes apparaîtront ici.</p></div>';return;}
    feedDraw();
  }catch(e){console.warn(e);const b=document.getElementById("feed");if(b)b.innerHTML='<div class="card"><p>Le fil n’a pas pu être chargé. Réessaie dans un instant.</p></div>';}
}
/* après accepter / refuser / ajouter : liste à jour */
(function(){const ar=amiRefresh;amiRefresh=function(){ar.apply(this,arguments);if(/^#(amis|messages)$/.test(location.hash))amisListDraw();};})();
viewMessages=viewAmisHub;
ROUTES.amis=viewAmisHub;ROUTES.messages=viewAmisHub;ROUTES["amis-fil"]=viewAmisFil;
