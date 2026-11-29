/* ===================== Inviter un ami par lien (v107) =====================
   Lien : <adresse du site>#ami=<code>. Le code est un document invites/<code> = {from: uid de l'invitant, at, exp}.
   La personne invitée ouvre le lien, se connecte, puis son appareil lit invites/<code> et envoie une demande d'ami
   (message k:"ami", st:"prop", inv:<code>) à l'invitant. L'appareil de l'invitant reconnaît ses propres codes
   (S.amis["inv:<code>"]) et accepte tout seul. Tout passe par backend.js : la fonction ne s'affiche qu'avec un serveur
   partagé hors claude.ai (Firebase) ; sur la copie publique sans Firebase, « bientôt disponible » ; sur claude.ai, rien. */
const INV_DAYS=14,INV_KEY="bobine-invite";
const invOk=c=>typeof c==="string"&&/^[a-z0-9]{10,16}$/.test(c);
function invOn(){return typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase"&&BACKEND.shared()&&!!DB&&!!UID;}
function invNew(){const b=new Uint8Array(8);crypto.getRandomValues(b);return Array.from(b,x=>(x%36).toString(36)).join("")+Date.now().toString(36).slice(-4);}
function invMine(c){const a=amis()["inv:"+c];return !!(a&&a.st==="inv");}
/* 1. l'adresse #ami=<code> est gardée de côté (même si la personne doit d'abord se connecter) */
(function(){const m=/^#ami=([a-z0-9]{10,16})$/.exec(location.hash);if(!m)return;try{localStorage.setItem(INV_KEY,m[1]);}catch(e){}history.replaceState(null,"",location.pathname+location.search+"#profil");})();
/* 2. une fois connecté : demande d'ami à l'invitant */
DBREADY.push(async()=>{
  let c=null;try{c=localStorage.getItem(INV_KEY);}catch(e){}
  if(!invOk(c))return;
  if(!invOn())return; // claude.ai : les liens publics ne le concernent pas ; sans compte : on attend la connexion
  try{
    const s=await DB.doc("invites/"+c).get();
    const d=s.exists?s.data():null;
    try{localStorage.removeItem(INV_KEY);}catch(e){}
    if(!d||!okId(d.from)){toast("Ce lien d’invitation n’est plus valable.");return;}
    if(d.from===UID){toast("C’est ton propre lien d’invitation : envoie-le à un ami.");return;}
    if((+d.exp||0)<Date.now()){toast("Ce lien d’invitation a expiré : demande-en un nouveau.");return;}
    const cur=amis()[d.from]||{};if(cur.st==="ok"){toast("Vous êtes déjà amis.");return;}
    const ok=await msgSend(d.from,{k:"ami",st:"prop",inv:c,txt:""});
    if(ok){amiSet(d.from,"att");toast("Demande d’ami envoyée grâce à l’invitation");}
  }catch(e){console.warn("Invitation",e);toast("Impossible d’utiliser ce lien pour l’instant.");}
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
    if(box)box.innerHTML='<label class="note" for="inv-url">Lien valable '+INV_DAYS+' jours, à envoyer à ton ami :</label><input id="inv-url" class="inp" readonly value="'+esc(url)+'"><div class="row"><button class="btn" data-act="inv-copy">Copier le lien</button>'+(navigator.share?'<button class="btn ghost" data-act="inv-share">Partager…</button>':'')+'</div>';
  }catch(e){console.warn(e);toast("Impossible de créer le lien pour l’instant.");}
  el.disabled=false;
};
ACTS["inv-copy"]=async()=>{const i=document.getElementById("inv-url");if(!i)return;try{await navigator.clipboard.writeText(i.value);toast("Lien copié");}catch(e){i.select();toast("Sélectionne le lien et copie-le");}};
ACTS["inv-share"]=()=>{const i=document.getElementById("inv-url");if(i&&navigator.share)navigator.share({title:"La Bobine du jour",text:"Rejoins-moi sur la Bobine du jour",url:i.value}).catch(()=>{});};
/* bloc ajouté à la carte « Mes amis » du profil */
function invHTML(){
  if(invOn())return '<div class="inv"><p class="note">Ton ami n’est pas encore sur la Bobine ? Envoie-lui un lien : dès qu’il se connecte, la demande d’ami est faite.</p><div id="inv-box"><button class="btn" data-act="inv-make">Inviter un ami par lien</button></div></div>';
  if(typeof BACKEND!=="undefined"&&BACKEND.canSignIn()&&!BACKEND.shared())return '<div class="inv"><p class="note">Connecte-toi pour ajouter des amis'+(invPending()?" et accepter ton invitation":"")+'.</p><button class="btn primary" data-act="be-signin">Se connecter avec Google</button></div>';
  if(typeof BACKEND!=="undefined"&&BACKEND.public)return BACKEND.soon("Inviter un ami par lien");
  return "";
}
function invPending(){try{return invOk(localStorage.getItem(INV_KEY));}catch(e){return false;}}
ACTS["be-signin"]=async el=>{el.disabled=true;try{await BACKEND.signIn();}catch(e){console.warn(e);toast("Connexion impossible pour l’instant.");el.disabled=false;}};
/* invitation en attente et pas encore connecté (Firebase) : on le dit à l'ouverture */
setTimeout(()=>{if(invPending()&&typeof BACKEND!=="undefined"&&BACKEND.canSignIn()&&!BACKEND.shared())toast("Invitation reçue : connecte-toi depuis ton profil pour devenir amis.");},2500);
(function(){const al=amiListHTML;amiListHTML=function(){return al.apply(this,arguments).replace(/<\/section>$/,invHTML()+"</section>");};})();
