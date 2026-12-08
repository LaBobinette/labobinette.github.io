/* ---------- Messages entre amis : partager un film, une affiche, un photogramme, ou écrire un mot ----------
   db : inbox/<destinataire>/m/<id> (reçus) et inbox/<moi>/sent/<id> (copie envoyée).
   Règles : « inbox » lecture self (personne d’autre ne lit une boîte), écriture interact (on peut déposer chez un ami) ;
   « inbox/{self} » : chacun lit et range sa propre boîte. */
const MSG={inbox:[],sent:[],ready:false,first:true,names:{},urls:{},contacts:null,share:null};
const MSG_MAX=500;
const okImg=s=>typeof s==="string"&&(/^tmdb\/[a-z0-9-]+-[pb]\.jpg$/.test(s)||/^img\/[a-z0-9-]+\.jpg$/.test(s)||/^\/_blob\/[A-Za-z0-9_-]{8,64}$/.test(s));
function msgClean(id,d,box){
  if(!d||typeof d!=="object")return null;
  const m={id:id,box:box,from:okId(d.from)?d.from:null,to:okId(d.to)?d.to:null,k:["film","jfilm","photo","texte","echange"].includes(d.k)?d.k:"texte",
    fid:typeof d.fid==="string"&&filmById(d.fid)?d.fid:null,t:typeof d.t==="string"?d.t.slice(0,200):"",a:+d.a||null,
    img:okImg(d.img)?d.img:null,txt:typeof d.txt==="string"?d.txt.slice(0,MSG_MAX):"",at:typeof d.at==="string"?d.at:"",lu:!!d.lu,
    g:typeof d.g==="string"?d.g.slice(0,60):null,w:typeof d.w==="string"?d.w.slice(0,60):null,st:["prop","ok","non"].includes(d.st)?d.st:null,ref:typeof d.ref==="string"?d.ref.slice(0,40):null,rep:["ok","non"].includes(d.rep)?d.rep:null};
  if(m.k==="echange"&&!m.st)m.k="texte";
  if(box==="m"&&!m.from)return null;
  if(box==="sent"&&!m.to)return null;
  return m;
}
function msgUnread(){return MSG.inbox.filter(m=>!m.lu).length;}
DBREADY.push(db=>{
  if(!UID)return;
  const sub=(box,key)=>{try{db.collection("inbox/"+UID+"/"+box).orderBy("at","desc").limit(200).onSnapshot(snap=>{
    const list=snap.docs.map(d=>msgClean(d.id,d.data(),box)).filter(Boolean);
    if(box==="m"&&MSG.ready&&!MSG.first){const old=new Set(MSG.inbox.map(m=>m.id));const nw=list.filter(m=>!old.has(m.id)&&!m.lu);if(nw.length)msgNames(nw.map(m=>m.from)).then(()=>toast("✉ Nouveau message de "+(MSG.names[nw[0].from]||"un ami")));}
    MSG[key]=list;if(box==="m"){MSG.first=false;if(typeof trSync==="function")try{trSync();}catch(e){console.warn(e);}}MSG.ready=true;
    msgNames(list.map(m=>box==="m"?m.from:m.to)).then(()=>{renderStats();if(typeof fabMsgSync==="function")fabMsgSync();if(/^#(messages|amis$)/.test(location.hash))msgRefresh();});
  },e=>console.warn("Messages",e));}catch(e){console.warn(e);}};
  sub("m","inbox");sub("sent","sent");
});
async function msgNames(ids){
  ids=Array.from(new Set(ids.filter(id=>okId(id)&&!(id in MSG.names))));
  if(!ids.length||!USER)return;
  try{const ps=await USER.profiles(ids);ids.forEach(id=>{MSG.names[id]=(ps[id]&&ps[id].name)||"";MSG.urls[id]=ps[id]&&ps[id].avatarUrl;});}catch(e){}
}
/* v122 : surnom donné à un ami (S.prefs.surn = {uid:{n,t}}), privé, prioritaire sur son pseudo */
function surn(id){const s=typeof S!=="undefined"&&S&&S.prefs&&S.prefs.surn,x=s&&s[id];return x&&typeof x.n==="string"?x.n:"";}
const msgName=id=>surn(id)||MSG.names[id]||"Un ami";
function msgChip(){
  if(!DB||!UID)return "";
  const n=msgUnread();
  return '<a class="msg-chip'+(n?" on":"")+'" href="#messages" title="Messages" aria-label="Messages'+(n?" : "+n+" non lu"+(n>1?"s":""):"")+'">✉'+(n?'<span>'+n+'</span>':'')+'</a>';
}

/* --- conversations --- */
function msgThreads(){
  const th={};
  MSG.inbox.forEach(m=>{(th[m.from]=th[m.from]||[]).push(m);});
  MSG.sent.forEach(m=>{(th[m.to]=th[m.to]||[]).push(m);});
  return Object.keys(th).map(id=>{const l=th[id].sort((a,b)=>a.at<b.at?-1:1);return {id:id,list:l,last:l[l.length-1],unread:l.filter(m=>m.box==="m"&&!m.lu).length};}).sort((a,b)=>a.last.at<b.last.at?1:-1);
}
function msgPreview(m){
  const what=m.k==="echange"?"🃏 "+(m.st==="prop"?"Proposition d’échange de cartes":m.st==="ok"?"Échange accepté":"Échange refusé"):m.k==="film"||m.k==="jfilm"?"🎬 "+m.t:m.k==="photo"?"🖼 Image de "+m.t:"";
  return (m.box==="sent"?"Toi : ":"")+(what?what+(m.txt?" · ":""):"")+m.txt;
}
function msgWhen(at){
  const d=new Date(at);if(isNaN(d))return "";
  const now=new Date(),same=d.toDateString()===now.toDateString();
  return same?d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}):d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"});
}
function msgNeedDb(){return emptyBlock("social",'<p class="note">Tes amis doivent avoir accès au site (menu Partager de l’artifact) et l’avoir ouvert une fois.</p>');}
function viewMessages(){
  setTab("journal");
  let h=jTabs("msg")+'<div class="section-h"><p class="eyebrow">Entre amis</p><h1>Messages</h1><p class="lede">Envoie un film, une affiche ou un photogramme à un ami, avec un mot (bouton sur chaque fiche).</p></div>';
  if(!DB||!UID){app().innerHTML=h+msgNeedDb();return;}
  const th=msgThreads();
  h+='<div class="row"><button class="btn primary" data-act="msg-new">Nouveau message</button></div>';
  if(!MSG.ready)h+='<div class="card"><p class="muted">Chargement de ta boîte…</p></div>';
  else if(!th.length)h+='<div class="card"><p>Aucun message pour l’instant.</p><p class="muted" style="font-size:.95rem">Ouvre la fiche d’un film que tu aimes et clique sur « Envoyer à un ami ».</p></div>';
  else h+='<ul class="threads">'+th.map(t=>'<li><a class="thread'+(t.unread?" unread":"")+'" href="#messages-'+t.id+'">'+avHTML(null,MSG.urls[t.id],"av-m",msgName(t.id))+
    '<span class="th-tx"><b>'+esc(msgName(t.id))+'</b><small>'+esc(msgPreview(t.last))+'</small></span><span class="th-r"><span class="note">'+esc(msgWhen(t.last.at))+'</span>'+(t.unread?'<span class="th-n">'+t.unread+'</span>':'')+'</span></a></li>').join("")+'</ul>';
  app().innerHTML=h;
}
function msgCard(m){
  const f=m.fid?filmById(m.fid):null;
  let att="";
  if(m.k==="film"&&f){const p=posterImg(f.id);att='<a class="msg-att" href="#film-'+f.id+'">'+(p?'<img loading="lazy" decoding="async" src="'+esc(p)+'" alt="">':'')+'<span><b>'+esc(f.t)+'</b><small>'+f.a+' · '+esc(f.r)+'</small></span></a>';}
  else if(m.k==="jfilm")att='<div class="msg-att"><span><b>'+esc(m.t)+'</b><small>'+(m.a||"")+'</small></span></div>';
  else if(m.k==="echange"&&typeof trMsgHTML==="function")att=trMsgHTML(m);
  else if(m.k==="photo"&&m.img)att='<a class="msg-ph"'+(f?' href="#film-'+f.id+'"':'')+'><img loading="lazy" decoding="async" src="'+esc(m.img)+'" alt="Image de '+esc(m.t)+'"><span>'+esc(m.t)+'</span></a>';
  return '<div class="msg '+(m.box==="sent"?"me":"bot")+' msgx">'+att+(m.txt?'<p>'+esc(m.txt).replace(/\n/g,"<br>")+'</p>':'')+'<span class="msg-t">'+esc(msgWhen(m.at))+'</span></div>';
}
/* v123 : contenu de l'en-tête (retour, nom, renommer) */
function msgHeadIn(id){
  return '<a class="msg-back" href="#amis" aria-label="Retour à Amis" title="Retour à Amis"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>'+
    '<a class="msg-who" href="#profil-'+id+'">'+avHTML(null,MSG.urls[id],"av-m",msgName(id))+'<span><h2>'+esc(msgName(id))+'</h2>'+(surn(id)&&MSG.names[id]&&MSG.names[id]!==surn(id)?'<small>'+esc(MSG.names[id])+'</small>':'')+'</span></a>'+
    '<button class="msg-ren" type="button" data-act="msg-ren" data-u="'+id+'" aria-label="Renommer cet ami" title="Renommer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>';
}
function viewThread(id){
  setTab("journal");
  if(!okId(id)){location.hash="messages";return;}
  let h=back("#amis","Amis");
  if(!DB||!UID){app().innerHTML=h+msgNeedDb();return;}
  h="";msgFullOn(); /* v122 : conversation sur une page fixe et entière */
  const t=msgThreads().find(x=>x.id===id),list=t?t.list:[];
  /* v123 : conversation déjà affichée : on ne redessine que l'en-tête et les messages, jamais la zone de saisie (sinon le clavier se ferme) */
  const f0=document.getElementById("msg-form"),c0=document.getElementById("msg-chat"),hd0=document.querySelector(".msg-thread .msg-head");
  if(f0&&c0&&hd0&&f0.dataset.to===id&&!document.getElementById("msg-ren-f")){
    const atB=c0.scrollTop+c0.clientHeight>=c0.scrollHeight-60;
    hd0.innerHTML=msgHeadIn(id);
    c0.innerHTML=list.length?list.map(msgCard).join(""):'<p class="muted">Écris-lui le premier message.</p>';
    if(atB)c0.scrollTop=c0.scrollHeight;
    msgMarkRead(id);return;
  }
  h+='<section class="card msg-thread"><div class="msg-head">'+msgHeadIn(id)+'</div>'+
    '<div class="chat" id="msg-chat">'+(list.length?list.map(msgCard).join(""):'<p class="muted">Écris-lui le premier message.</p>')+'</div>'+
    '<form class="msg-form msg-ios" id="msg-form" data-to="'+id+'" autocomplete="off">'+ /* v121c : saisie façon Messages (iPhone) */
    '<button class="msg-plus" type="button" data-act="msg-film" data-to="'+id+'" aria-label="Partager un film" title="Partager un film"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>'+
    '<span class="msg-pill"><label for="msg-txt" class="sr">Message</label><textarea id="msg-txt" rows="1" maxlength="'+MSG_MAX+'" placeholder="Message" enterkeyhint="send"></textarea>'+
    '<button class="msg-go" type="submit" aria-label="Envoyer" title="Envoyer" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span></form></section>';
  app().innerHTML=h;
  const c=document.getElementById("msg-chat");if(c)c.scrollTop=c.scrollHeight;
  msgMarkRead(id);
  document.getElementById("msg-form").addEventListener("submit",ev=>{ev.preventDefault();const ta=document.getElementById("msg-txt"),v=ta.value.trim();if(!v)return;ta.value="";msgGrow(ta);msgSend(id,{k:"texte",txt:v});});
  const ta0=document.getElementById("msg-txt");
  const pill=ta0.closest(".msg-pill");if(pill)pill.addEventListener("click",e=>{if(e.target===pill&&document.activeElement!==ta0)ta0.focus();});
  ta0.addEventListener("input",()=>msgGrow(ta0));
  /* sur ordinateur, Entrée envoie et Maj+Entrée va à la ligne ; sur téléphone, Entrée va à la ligne */
  ta0.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&!ev.shiftKey&&!ev.isComposing&&matchMedia("(hover:hover) and (pointer:fine)").matches){ev.preventDefault();ta0.form.requestSubmit();}});
}
/* v121c : la bulle de saisie grandit avec le texte (5 lignes environ), le bouton s'allume quand il y a du texte */
function msgGrow(ta){if(!ta)return;ta.style.height="auto";ta.style.height=Math.min(ta.scrollHeight,140)+"px";const b=ta.form&&ta.form.querySelector(".msg-go");if(b)b.disabled=!ta.value.trim();}
function msgRefresh(){
  const h=location.hash.replace(/^#/,"");
  if(h==="messages"||h==="amis"){if(document.getElementById("amis-list")&&typeof amisListDraw==="function")amisListDraw();else viewMessages();} /* v121 : page Amis réunie */
  else if(h.startsWith("messages-")){
    if(document.getElementById("msg-ren-f"))return; /* v122 : ne pas effacer un renommage en cours */
    const ta=document.getElementById("msg-txt"),draft=ta?ta.value:"",foc=document.activeElement===ta;
    viewThread(h.slice(9));
    const t2=document.getElementById("msg-txt");if(t2){t2.value=draft;msgGrow(t2);if(foc)t2.focus();}
  }
}
function msgMarkRead(id){
  MSG.inbox.filter(m=>m.from===id&&!m.lu).forEach(m=>{m.lu=true;DB.doc("inbox/"+UID+"/m/"+m.id).update({lu:true}).catch(e=>console.warn(e));});
  renderStats();
}
async function msgSend(to,body,mid){
  if(!DB||!UID||!okId(to))return false;
  const id=mid||Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const d=Object.assign({from:UID,to:to,at:new Date().toISOString(),lu:false,txt:""},body);
  d.txt=String(d.txt||"").slice(0,MSG_MAX);
  try{
    await DB.doc("inbox/"+to+"/m/"+id).set(d);
    DB.doc("inbox/"+UID+"/sent/"+id).set(d).catch(e=>console.warn(e));
    return true;
  }catch(e){console.warn(e);toast("Envoi impossible : ton ami doit avoir accès au site, et toi le droit d’y participer.");return false;}
}

/* --- contacts et fenêtre d’envoi --- */
async function msgContacts(){
  if(MSG.contacts)return MSG.contacts;
  const ids=new Set(msgThreads().map(t=>t.id));
  try{const snap=await DB.collection("profils").limit(100).get();snap.docs.forEach(d=>{if(okId(d.id))ids.add(d.id);});}catch(e){}
  try{if(USER&&USER.search){const hits=await USER.search("");(hits||[]).forEach(p=>{if(p&&okId(p.id)){ids.add(p.id);MSG.names[p.id]=p.name||"";MSG.urls[p.id]=p.avatarUrl;}});}}catch(e){}
  ids.delete(UID);
  await msgNames(Array.from(ids));
  MSG.contacts=Array.from(ids).sort((a,b)=>msgName(a).localeCompare(msgName(b),"fr"));
  return MSG.contacts;
}
function shareOpen(item){
  if(!DB||!UID){toast(noAccMsg("Les messages arriveront avec les comptes, bientôt.","Les messages fonctionnent sur claude.ai, connecté à ton compte."));return;}
  MSG.share={item:item,to:item.to||null,q:"",hits:null};
  const w=document.createElement("div");w.className="crop-wrap share-wrap";w.id="share";
  document.body.appendChild(w);shareDraw();
  msgContacts().then(shareDraw);
  setTimeout(()=>{const s=document.getElementById("sh-q")||document.getElementById("sh-film");if(s)s.focus();},50);
}
function shareItemHTML(it){
  if(it.k==="film"){const f=filmById(it.fid),p=f&&posterImg(f.id);return '<div class="msg-att">'+(p?'<img loading="lazy" decoding="async" src="'+esc(p)+'" alt="">':'')+'<span><b>'+esc(it.t)+'</b><small>'+(f?f.a+' · '+esc(f.r):'')+'</small></span></div>';}
  if(it.k==="jfilm")return '<div class="msg-att"><span><b>'+esc(it.t)+'</b><small>'+(it.a||"")+'</small></span></div>';
  if(it.k==="photo")return '<div class="msg-ph"><img loading="lazy" decoding="async" src="'+esc(it.img)+'" alt=""><span>'+esc(it.t)+'</span></div>';
  if(it.k==="liste")return '<div class="msg-att"><span><b>Liste : '+esc(it.nom)+'</b><small>'+it.items.length+' film'+(it.items.length>1?"s":"")+'</small></span></div>';
  return '<div class="formrow"><label for="sh-film">Film à partager</label><input id="sh-film" list="films-dl" placeholder="Titre d’un film du site"></div>';
}
function shareDraw(){
  const w=document.getElementById("share"),s=MSG.share;if(!w||!s)return;
  const keepTxt=(document.getElementById("sh-txt")||{}).value||"",keepFilm=(document.getElementById("sh-film")||{}).value||"";
  const base=s.hits||MSG.contacts;
  const list=base?base.filter(id=>id!==UID&&(!s.q||norm(msgName(id)).includes(norm(s.q)))):null;
  w.innerHTML='<div class="crop-box share-box" role="dialog" aria-modal="true" aria-label="Envoyer à un ami"><p class="eyebrow">Envoyer à un ami</p>'+shareItemHTML(s.item)+
    (s.item.to?'<p>À : <b>'+esc(msgName(s.to))+'</b></p>':
    '<div class="formrow"><label for="sh-q">Ami</label><input id="sh-q" value="'+esc(s.q)+'" placeholder="Chercher un nom"></div>'+
    '<div class="sh-list">'+(list==null?'<p class="note">Chargement des contacts…</p>':list.length?list.slice(0,30).map(id=>'<button type="button" class="sh-p'+(s.to===id?" on":"")+'" data-act="sh-to" data-id="'+id+'">'+avHTML(null,MSG.urls[id],"av-s",msgName(id))+esc(msgName(id))+'</button>').join(""):
      '<p class="note">Personne trouvé. Tes amis doivent avoir accès au site et l’avoir ouvert une fois.</p>')+'</div>')+
    '<div class="formrow"><label for="sh-txt">Un mot (facultatif)</label><textarea id="sh-txt" rows="2" maxlength="'+MSG_MAX+'" placeholder="Regarde ça, tu vas adorer…"></textarea></div>'+
    '<div class="row"><button class="btn ghost" type="button" data-act="sh-close">Annuler</button><button class="btn primary" type="button" data-act="sh-send"'+(s.to?"":" disabled")+'>Envoyer</button></div></div>';
  const t=document.getElementById("sh-txt");if(t)t.value=keepTxt;
  const f=document.getElementById("sh-film");if(f)f.value=keepFilm;
}
function shareClose(){const w=document.getElementById("share");if(w)w.remove();MSG.share=null;}
let shTimer=0;
document.addEventListener("input",e=>{
  if(e.target.id!=="sh-q"||!MSG.share)return;
  MSG.share.q=e.target.value;
  clearTimeout(shTimer);
  shTimer=setTimeout(async()=>{
    const s=MSG.share;if(!s)return;
    if(s.q.trim().length>=2&&USER&&USER.search){try{const h0=typeof pfSearchN==="function"?await pfSearchN(s.q):[],h1=await USER.search(s.q.trim())||[],hits=h0.concat(h1.filter(p=>p&&!h0.some(x=>x.id===p.id))); /* v121f */(hits||[]).forEach(p=>{if(p&&okId(p.id)){MSG.names[p.id]=p.name||"";MSG.urls[p.id]=p.avatarUrl;}});s.hits=Array.from(new Set((hits||[]).map(p=>p.id).filter(okId).concat(MSG.contacts||[])));}catch(err){}}
    else s.hits=null;
    const pos=e.target.selectionStart;shareDraw();const q=document.getElementById("sh-q");if(q){q.focus();try{q.setSelectionRange(pos,pos);}catch(err){}}
  },250);
});
KEYS.push(e=>{if(e.key==="Escape"&&MSG.share){shareClose();return true;}return false;});
document.addEventListener("click",e=>{if(e.target.id==="share")shareClose();});
ACTS["sh-close"]=shareClose;
ACTS["sh-to"]=el=>{if(!MSG.share)return;MSG.share.to=el.dataset.id;shareDraw();};
ACTS["sh-send"]=async el=>{
  const s=MSG.share;if(!s||!s.to)return;
  let it=s.item;
  if(it.k==="choix"){
    const v=((document.getElementById("sh-film")||{}).value||"").trim(),f=FILMS.find(x=>norm(x.t)===norm(v));
    if(!f){toast("Choisis un film de la liste.");return;}
    it={k:"film",fid:f.id,t:f.t,a:f.a};
  }
  let txt=((document.getElementById("sh-txt")||{}).value||"").trim();
  if(it.k==="liste"){txt="Ma liste « "+it.nom+" » :\n"+it.items.map((x,i)=>(i+1)+". "+x.t+(x.a?" ("+x.a+")":"")).join("\n")+(txt?"\n\n"+txt:"");it={k:"texte"};}
  el.disabled=true;
  const body={k:it.k,t:it.t||"",a:it.a||null,txt:txt};
  if(it.fid)body.fid=it.fid;
  if(it.img)body.img=it.img;
  const ok=await msgSend(s.to,body);
  if(ok){const to=s.to;shareClose();toast("Envoyé à "+msgName(to));}else el.disabled=false;
};
ACTS["msg-new"]=()=>shareOpen({k:"choix"});
/* v122 : renommer un ami (surnom privé, gardé sur ton compte) */
ACTS["msg-ren"]=el=>{
  const id=el.dataset.u,head=el.closest(".msg-head");if(!okId(id)||!head)return;
  const who=head.querySelector(".msg-who");if(!who)return;
  const f=document.createElement("form");f.className="msg-ren-f";f.id="msg-ren-f";f.autocomplete="off";
  f.innerHTML='<label for="msg-ren-in" class="sr">Nom affiché pour cet ami</label><input id="msg-ren-in" class="inp" type="text" maxlength="60" autocapitalize="off" spellcheck="false" value="'+esc(surn(id)||MSG.names[id]||"")+'" placeholder="'+esc(MSG.names[id]||"Nom de ton ami")+'">'+
    '<button class="btn primary" type="submit">OK</button><button class="btn ghost" type="button" data-x="1">Annuler</button>'+(surn(id)?'<button class="btn ghost" type="button" data-z="1">Nom d’origine</button>':'');
  who.replaceWith(f);el.hidden=true;
  const inp=f.querySelector("input");inp.focus();inp.select();
  const done=v=>{
    S.prefs.surn=Object.assign({},S.prefs.surn||{});
    if(v!==null)S.prefs.surn[id]={n:v,t:Date.now()};
    f.remove();save();viewThread(id);
    if(v!==null)toast(v?"Ton ami s’appelle maintenant « "+v+" » pour toi":"Nom d’origine rétabli");
  };
  f.addEventListener("submit",ev=>{ev.preventDefault();const v=Array.from(String(inp.value||"").normalize("NFC").replace(/[\u0000-\u001f\u007f]/g,"").trim()).slice(0,30).join("");done(v===(MSG.names[id]||"")?"":v);});
  f.addEventListener("click",ev=>{if(ev.target.dataset.x)done(null);else if(ev.target.dataset.z)done("");});
  inp.addEventListener("keydown",ev=>{if(ev.key==="Escape")done(null);});
};
/* v122 : la conversation occupe tout l'écran (fixe) ; sur téléphone, elle suit le clavier */
let MSG_FULL=false;
function msgFullVv(){const v=window.visualViewport,r=document.documentElement.style;if(!v)return;r.setProperty("--vvh",v.height+"px");r.setProperty("--vvt",v.offsetTop+"px");const c=document.getElementById("msg-chat");if(c&&document.activeElement&&document.activeElement.id==="msg-txt")c.scrollTop=c.scrollHeight;}
function msgFullOn(){
  document.body.classList.add("msg-full");
  if(MSG_FULL)return;MSG_FULL=true;
  const v=window.visualViewport;if(v){v.addEventListener("resize",msgFullVv);v.addEventListener("scroll",msgFullVv);msgFullVv();}
  STOPPERS.push(()=>{MSG_FULL=false;document.body.classList.remove("msg-full");if(v){v.removeEventListener("resize",msgFullVv);v.removeEventListener("scroll",msgFullVv);}const r=document.documentElement.style;r.removeProperty("--vvh");r.removeProperty("--vvt");});
}
ACTS["msg-film"]=el=>shareOpen({k:"choix",to:el.dataset.to});
ACTS["film-share"]=el=>{const f=filmById(el.dataset.id);if(f)shareOpen({k:"film",fid:f.id,t:f.t,a:f.a});};
ACTS["jfilm-share"]=el=>shareOpen({k:"jfilm",t:el.dataset.t,a:+el.dataset.a||null});
ACTS["ph-share"]=()=>{const g=G.ph;if(!g||!g.p||!okImg(g.p.file))return;shareOpen({k:"photo",img:g.p.file,t:g.p.t,a:g.p.a,fid:g.p.fid||null});};

ROUTES.messages=viewMessages;
PATTERNS.push({re:/^messages-([A-Za-z0-9_-]{8,64})$/,fn:m=>viewThread(m[1])});
