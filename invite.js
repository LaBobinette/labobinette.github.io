/* ===================== Inviter un ami par lien (v107) =====================
   Lien : <adresse du site>#ami=<code>. Le code est un document invites/<code> = {from: uid de l'invitant, at, exp}.
   La personne invitée ouvre le lien, se connecte, puis son appareil lit invites/<code> et envoie une demande d'ami
   (message k:"ami", st:"prop", inv:<code>) à l'invitant. L'appareil de l'invitant reconnaît ses propres codes
   (S.amis["inv:<code>"]) et accepte tout seul. Tout passe par backend.js : la fonction ne s'affiche qu'avec un serveur
   partagé hors claude.ai (Firebase) ; sur la copie publique sans Firebase, « bientôt disponible » ; sur claude.ai, rien. */
const INV_DAYS=14,INV_KEY="bobine-invite";
const invOk=c=>typeof c==="string"&&/^[a-z0-9]{6,16}$/.test(c);
/* v115b : code court à taper dans l'appli (Amis) ; même document invites/<code> */
const INV_AB="abcdefghjkmnpqrstuvwxyz23456789";
const invCode=c=>String(c||"").toUpperCase();
function invNorm(v){v=String(v||"").trim();const m=/#ami=([a-z0-9]{6,16})/i.exec(v);return (m?m[1]:v).toLowerCase().replace(/[^a-z0-9]/g,"");}
function invOn(){return typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase"&&BACKEND.shared()&&!!DB&&!!UID;}
function invNew(){const b=new Uint8Array(6);crypto.getRandomValues(b);return Array.from(b,x=>INV_AB[x%INV_AB.length]).join("");}
function invMine(c){const a=amis()["inv:"+c];return !!(a&&a.st==="inv");}
/* 1. l'adresse #ami=<code> est gardée de côté (même si la personne doit d'abord se connecter) */
(function(){const m=/^#ami=([a-z0-9]{6,16})$/i.exec(location.hash);if(!m)return;try{localStorage.setItem(INV_KEY,m[1].toLowerCase());}catch(e){}history.replaceState(null,"",location.pathname+location.search+"#profil");})();
/* 2. une fois connecté : demande d'ami à l'invitant */
async function invUse(c,tape){
  const quoi=tape?"Ce code":"Ce lien d’invitation";
  try{
    const s=await DB.doc("invites/"+c).get();
    const d=s.exists?s.data():null;
    try{localStorage.removeItem(INV_KEY);}catch(e){}
    if(!d||!okId(d.from)){toast(tape?"Ce code n’existe pas ou n’est plus valable : vérifie les lettres.":"Ce lien d’invitation n’est plus valable.");return false;}
    if(d.from===UID){toast("C’est ton propre code d’invitation : envoie-le à un ami.");return false;}
    if((+d.exp||0)<Date.now()){toast(quoi+" a expiré : demande-en un nouveau.");return false;}
    const cur=amis()[d.from]||{};if(cur.st==="ok"){toast("Vous êtes déjà amis.");return true;}
    const ok=await msgSend(d.from,{k:"ami",st:"prop",inv:c,txt:""});
    if(ok){amiSet(d.from,"att");toast("Invitation acceptée : vous serez amis dès que ton ami ouvrira la Bobine");}
    return !!ok;
  }catch(e){console.warn("Invitation",e);toast("Impossible d’utiliser "+(tape?"ce code":"ce lien")+" pour l’instant.");return false;}
}
DBREADY.push(async()=>{
  let c=null;try{c=localStorage.getItem(INV_KEY);}catch(e){}
  if(!invOk(c))return;
  if(!invOn())return; // claude.ai : les liens publics ne le concernent pas ; sans compte : on attend la connexion
  await invUse(c,false);
});
/* 3. côté invitant : garder le code dans les messages, et accepter les demandes venues de ses propres liens */
(function(){
  const mc=msgClean;
  msgClean=function(id,d){const m=mc.apply(this,arguments);if(m&&d&&invOk(d.inv))m.inv=d.inv;return m;};
  const ts=trSync;
  trSync=function(){
    try{ts.apply(this,arguments);}catch(e){console.warn(e);}
    if(typeof MSG==="undefined"||!invOn())return;
    MSG.inbox.forEach(m=>{
      if(m.k!=="ami"||m.st!=="prop"||!m.inv||!invMine(m.inv))return;
      const u=m.from,cur=amis()[u]||{};if(cur.st==="ok")return;
      amiSet(u,"ok");
      msgSend(u,{k:"ami",st:"ok",ref:m.id,txt:""}).then(ok=>{if(ok)toast(msgName(u)+" a rejoint la Bobine avec ton invitation : vous êtes amis");});
    });
  };
})();
ACTS["inv-make"]=async el=>{
  if(!invOn()){toast("Les invitations par lien arrivent bientôt.");return;}
  el.disabled=true;
  const c=invNew(),now=Date.now();
  try{
    await DB.doc("invites/"+c).set({from:UID,at:now,exp:now+INV_DAYS*864e5});
    amis()["inv:"+c]={st:"inv",at:now};save();
    const url=location.origin+location.pathname+"#ami="+c;
    const box=document.getElementById("inv-box");
    if(box)box.innerHTML='<p class="note">Valable '+INV_DAYS+' jours. Ton ami peut taper ce code dans Amis, ou ouvrir le lien :</p><p class="inv-cd" id="inv-cd" data-c="'+esc(c)+'">'+esc(invCode(c))+'</p><label class="sr-only" for="inv-url">Lien d’invitation</label><input id="inv-url" class="inp" readonly value="'+esc(url)+'"><div class="row">'+(navigator.share?'<button class="btn" data-act="inv-share">Envoyer…</button>':'')+'<button class="btn'+(navigator.share?' ghost':'')+'" data-act="inv-copy">Copier le message</button></div>';
  }catch(e){console.warn(e);toast("Impossible de créer le lien pour l’instant.");}
  el.disabled=false;
};
function invMsg(){const p=document.getElementById("inv-cd");return "Rejoins-moi sur la Bobine du jour ! Si tu as déjà l’appli, va dans Amis et tape ce code : "+(p?p.textContent:"")+". Sinon, ouvre ce lien :";}
ACTS["inv-copy"]=async()=>{const i=document.getElementById("inv-url");if(!i)return;try{await navigator.clipboard.writeText(invMsg()+" "+i.value);toast("Message copié : colle-le dans une conversation");}catch(e){i.select();toast("Sélectionne le lien et copie-le");}};
ACTS["inv-share"]=()=>{const i=document.getElementById("inv-url");if(i&&navigator.share)navigator.share({title:"La Bobine du jour",text:invMsg(),url:i.value}).catch(()=>{});};
/* v115b : code tapé dans Amis (appli installée : les liens s'ouvrent dans Safari, qui n'a pas la même connexion) */
async function invTape(f){
  const i=f.querySelector("input"),b=f.querySelector("button");
  const c=invNorm(i&&i.value);
  if(!invOk(c)){toast("Le code fait 6 caractères, par exemple K7P2QX.");if(i)i.focus();return;}
  if(!invOn()){try{localStorage.setItem(INV_KEY,c);}catch(e){}toast("Connecte-toi : l’invitation sera acceptée juste après.");if(typeof cxOpen==="function")cxOpen(false);return;}
  if(b)b.disabled=true;
  const ok=await invUse(c,true);
  if(b)b.disabled=false;
  if(ok&&i)i.value="";
}
document.addEventListener("submit",e=>{if(e.target&&e.target.id==="inv-tape"){e.preventDefault();invTape(e.target);}});
/* v115b : lien ouvert sans être connecté (souvent Safari sur iPhone) : feuille avec le code à copier, ou connexion ici */
function invSheet(){
  if(document.getElementById("cx-sheet"))return;
  let c=null;try{c=localStorage.getItem(INV_KEY);}catch(e){}
  if(!invOk(c))return;
  const s=document.createElement("div");s.id="cx-sheet";s.className="cx-sheet inv-sheet";s.setAttribute("role","dialog");s.setAttribute("aria-labelledby","inv-t");
  const app=typeof cxApp==="function"&&cxApp();
  s.innerHTML='<button type="button" class="cx-x" data-act="cx-later" aria-label="Fermer">✕</button>'+
    '<p class="eyebrow">Invitation</p><p class="cx-t" id="inv-t">Un ami t’invite sur la Bobine</p>'+
    (app?'':'<p class="note"><b>Tu as déjà l’appli sur ton écran d’accueil ?</b> Ouvre-la, va dans Amis et tape ce code :</p><div class="inv-cdr"><p class="inv-cd" id="inv-cd">'+esc(invCode(c))+'</p><button type="button" class="btn ghost" data-act="inv-cd-copy">Copier</button></div><p class="note"><b>Sinon</b>, connecte-toi ici : vous serez amis tout de suite.</p>')+
    (app?'<p class="note">Connecte-toi : vous serez amis tout de suite.</p>':'')+
    (typeof cxButtons==="function"?cxButtons("cxv"):'')+'<button type="button" class="cx-later" data-act="cx-later">Plus tard</button>';
  document.body.appendChild(s);document.body.classList.add("cx-on");
}
ACTS["inv-cd-copy"]=async()=>{const p=document.getElementById("inv-cd");if(!p)return;try{await navigator.clipboard.writeText(p.textContent);toast("Code copié");}catch(e){toast("Retiens ce code : "+p.textContent);}};
/* bloc ajouté à la carte « Mes amis » du profil */
function invTapeHTML(){return '<form class="ami-code" id="inv-tape" autocomplete="off"><label for="inv-in"><b>Tu as reçu un code d’invitation ?</b></label><div class="row"><input id="inv-in" class="inp" type="text" inputmode="text" autocapitalize="characters" spellcheck="false" maxlength="80" placeholder="K7P2QX"><button class="btn primary" type="submit">Devenir amis</button></div></form>';}
function invHTML(){
  if(invOn())return '<div class="inv"><p class="note">Ton ami n’est pas encore sur la Bobine ? Envoie-lui un lien : dès qu’il se connecte, la demande d’ami est faite.</p><div id="inv-box"><button class="btn" data-act="inv-make">Inviter un ami par lien</button></div>'+invTapeHTML()+'</div>';
  if(typeof BACKEND!=="undefined"&&BACKEND.canSignIn()&&!BACKEND.shared())return '<div class="inv"><p class="note">Connecte-toi pour ajouter des amis'+(invPending()?" et accepter ton invitation":"")+'.</p>'+(typeof cxButtons==="function"?cxButtons("cxi"):'<button class="btn primary" data-act="be-signin">Se connecter avec Google</button>')+'</div>';
  if(typeof BACKEND!=="undefined"&&BACKEND.public)return BACKEND.soon("Inviter un ami par lien");
  return "";
}
function invPending(){try{return invOk(localStorage.getItem(INV_KEY));}catch(e){return false;}}
ACTS["be-signin"]=async el=>{el.disabled=true;try{await BACKEND.signIn();}catch(e){console.warn(e);toast("Connexion impossible pour l’instant.");el.disabled=false;}}; /* remplacé par connexion.js (v114) */
/* invitation en attente et pas encore connecté (Firebase) : on le dit à l'ouverture */
if(typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase"&&BACKEND.canSignIn())BACKEND.connect().then(()=>{if(invPending()&&!BACKEND.shared())setTimeout(invSheet,500);}).catch(()=>{});
(function(){const al=amiListHTML;amiListHTML=function(){return al.apply(this,arguments).replace(/<\/section>$/,invHTML()+"</section>");};})();
/* v114 : page Amis, carte « Ajouter un ami » : bouton d'invitation bien visible + recherche par nom (profils publics) */
function amiAddHTML(){
  if(!invOn())return "";
  return '<section class="card ami-add"><p class="eyebrow">Ajouter un ami</p>'+
    '<div class="ami-add-g"><div><p><b>Ton ami n’est pas encore inscrit ?</b></p><p class="note">« Inviter un ami » crée un lien valable '+INV_DAYS+' jours. Envoie-le par message : dès que ton ami l’ouvre et se connecte, vous êtes amis, sans autre étape.</p>'+
    '<div id="inv-box"><button class="btn primary ami-inv" data-act="inv-make">+ Inviter un ami</button></div></div>'+
    '<div><p><b>Il est déjà sur la Bobine ?</b></p><p class="note">Cherche-le par son nom (celui de son compte), puis touche « Ajouter en ami ».</p>'+
    '<label class="sr-only" for="ami-q">Nom de ton ami</label><input id="ami-q" class="inp" type="search" autocomplete="off" placeholder="Nom de ton ami"><ul class="clean ami-res" id="ami-res" aria-live="polite"></ul></div></div>'+
    invTapeHTML()+'</section>';
}
let AMI_T=null;
document.addEventListener("input",e=>{
  if(!e.target||e.target.id!=="ami-q")return;
  clearTimeout(AMI_T);const q=e.target.value.trim();
  AMI_T=setTimeout(async()=>{
    const box=document.getElementById("ami-res");if(!box)return;
    if(q.length<2){box.innerHTML="";return;}
    if(!USER||!USER.search){box.innerHTML='<li class="muted">Recherche indisponible.</li>';return;}
    box.innerHTML='<li class="muted">Recherche…</li>';
    try{
      const vs=Array.from(new Set([q,q.charAt(0).toUpperCase()+q.slice(1),q.toLowerCase()]));
      const seen=new Map();
      const addP=p=>{if(p&&okId(p.id)&&p.id!==UID&&!seen.has(p.id))seen.set(p.id,p);};
      if(typeof pfSearchN==="function")(await pfSearchN(q)).forEach(addP); /* v121f : sans majuscules ni accents */
      for(const v of vs){(await USER.search(v)||[]).forEach(addP);} /* profils pas encore republiés avec nomq */
      if(document.getElementById("ami-q").value.trim()!==q)return;
      const L=Array.from(seen.values()).slice(0,12);
      L.forEach(p=>{if(typeof MSG!=="undefined"){MSG.names[p.id]=p.name||"";MSG.urls[p.id]=p.avatarUrl;}});
      box.innerHTML=L.length?L.map(p=>'<li><a href="#profil-'+esc(p.id)+'">'+avHTML(null,p.avatarUrl,"av-s",p.name)+'<b>'+esc(p.name||"Un cinéphile")+'</b></a><span class="row">'+amiBtn(p.id)+'</span></li>').join(""):'<li class="muted">Personne à ce nom. Vérifie l’orthographe, ou envoie-lui un lien d’invitation.</li>';
    }catch(err){console.warn(err);box.innerHTML='<li class="muted">La recherche n’a pas marché. Réessaie dans un instant.</li>';}
  },300);
});
