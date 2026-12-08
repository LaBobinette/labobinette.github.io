/* ===================== Connexion (v114) =====================
   Seulement en mode Firebase (copie publique labobinette.github.io) ; sur claude.ai et en mode local, rien ne s'affiche.
   - Google : BACKEND.signIn (fenêtre, puis redirection en repli) ; lien magique par e-mail : BACKEND.sendEmailLink.
   - Première visite : invitation douce, une seule fois par appareil (localStorage CX_KEY) ; « Plus tard » la range.
   - Après connexion, la progression de cet appareil est fusionnée avec celle du compte (merge de core.js, rien n'est effacé).
   - Mon compte : adresse e-mail du compte connecté (visible par son propriétaire seulement), changer de compte, se déconnecter. */
const CX_KEY="bobine-connexion-proposee",CX_SWITCH="bobine-changer-compte";
function cxOn(){return typeof BACKEND!=="undefined"&&BACKEND.canSignIn();}
function cxOut(){return cxOn()&&!BACKEND.shared();}
/* v115 : appli installée (écran d'accueil) : sa propre invitation à la première ouverture, même si le navigateur l'a déjà montrée */
function cxApp(){try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;}catch(e){return false;}}
const cxK=()=>CX_KEY+(cxApp()?"-app":"");
function cxSeen(){try{return localStorage.getItem(cxK())==="1";}catch(e){return true;}}
function cxMark(){try{localStorage.setItem(cxK(),"1");}catch(e){}}
/* v115 : code à 6 chiffres par e-mail (Brevo, via le relais Cloudflare), comme Gourmandos : tout se passe dans l'appli.
   Proposé seulement quand le relais dit qu'il est prêt (GET /code/etat) ; sinon on garde le lien par e-mail.
   Dans l'appli installée, Google (qui ouvre le navigateur et fait sortir de l'appli) est retiré quand le code est prêt. */
let CX_CODE=null;
function cxRelais(){return typeof RELAIS_URL!=="undefined"&&RELAIS_URL?RELAIS_URL:null;}
function cxCodeCheck(){
  const R=cxRelais();if(!R||CX_CODE!==null)return;CX_CODE=false;
  fetch(R+"/code/etat").then(r=>r.ok?r.json():null).then(j=>{CX_CODE=!!(j&&j.ok);document.body.classList.toggle("cx-code",CX_CODE);}).catch(()=>{});
}
function cxCodeForm(id){
  return '<form class="cx-codef" id="'+id+'-code" autocomplete="on" novalidate>'+
    '<div class="cx-s1"><label class="note" for="'+id+'-ce">Ton adresse e-mail : tu reçois un code à 6 chiffres, à taper ici.</label>'+
    '<div class="row"><input class="inp" id="'+id+'-ce" type="email" inputmode="email" autocomplete="email" placeholder="prenom@exemple.fr"><button class="btn primary" type="submit">Recevoir un code</button></div></div>'+
    '<div class="cx-s2" hidden><label class="note" for="'+id+'-cc">Code reçu par e-mail <span class="cx-em"></span></label>'+
    '<div class="row"><input class="inp cx-cc" id="'+id+'-cc" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" maxlength="6" placeholder="123456"><button class="btn primary" type="submit">Se connecter</button></div>'+
    '<button type="button" class="cx-later" data-act="cx-code-back">Changer d’adresse ou renvoyer un code</button></div>'+
    '<p class="note cx-res" aria-live="polite"></p></form>';
}
async function cxCodeSend(f){
  const R=cxRelais(),s2=f.querySelector(".cx-s2"),r=f.querySelector(".cx-res"),say=t=>{if(r)r.textContent=t;};
  const b=f.querySelector((s2.hidden?".cx-s1":".cx-s2")+" button[type=submit]");if(!R)return;
  if(s2.hidden){
    const em=(f.querySelector("input[type=email]").value||"").trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){say("Cette adresse e-mail n’a pas l’air valable.");return;}
    cxMark();b.disabled=true;say("Envoi du code…");
    try{
      const res=await fetch(R+"/code/envoyer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:em})});
      if(!res.ok){const dj=await res.json().catch(()=>({}));say(res.status===429?"Trop de codes demandés aujourd’hui : réessaie plus tard.":res.status===400?"Cette adresse e-mail n’a pas l’air valable.":"Envoi impossible pour l’instant : réessaie dans un moment."+(dj.detail?" (Brevo : "+String(dj.detail).slice(0,120)+")":""));b.disabled=false;return;} /* v116 : raison de Brevo affichée */
      f.dataset.em=em;f.querySelector(".cx-s1").hidden=true;s2.hidden=false;f.querySelector(".cx-em").textContent="("+em+")";
      say("Code envoyé. Regarde aussi dans les indésirables. Il est valable 10 minutes.");
      const c=f.querySelector(".cx-cc");c.value="";c.focus();
    }catch(e){say("Pas de réseau pour l’instant : réessaie dans un moment.");}
    b.disabled=false;return;
  }
  const code=(f.querySelector(".cx-cc").value||"").replace(/\D/g,"");
  if(code.length!==6){say("Le code a 6 chiffres.");return;}
  b.disabled=true;say("Vérification…");
  try{
    const res=await fetch(R+"/code/verifier",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:f.dataset.em,code:code})});
    const j=await res.json().catch(()=>({}));
    if(res.ok&&j.token){say("Connexion…");await BACKEND.signInWithToken(j.token);return;}
    if(j.code==="faux")say("Ce code n’est pas le bon"+(j.reste?" : encore "+j.reste+" essai"+(j.reste>1?"s":""):"")+".");
    else if(j.code==="expire"){say("Ce code a expiré : demandes-en un nouveau.");f.querySelector(".cx-s1").hidden=false;s2.hidden=true;}
    else say("Connexion impossible pour l’instant : réessaie dans un moment.");
  }catch(e){console.warn(e);say("Connexion impossible pour l’instant.");}
  b.disabled=false;
}
ACTS["cx-code-back"]=el=>{const f=el.closest(".cx-codef");if(!f)return;f.querySelector(".cx-s1").hidden=false;f.querySelector(".cx-s2").hidden=true;const r=f.querySelector(".cx-res");if(r)r.textContent="";const i=f.querySelector("input[type=email]");if(i)i.focus();};
document.addEventListener("input",e=>{const i=e.target;if(i&&i.classList&&i.classList.contains("cx-cc")){i.value=i.value.replace(/\D/g,"").slice(0,6);if(i.value.length===6){const f=i.closest(".cx-codef");if(f&&f.dataset.busy!=="1"){f.dataset.busy="1";cxCodeSend(f).finally(()=>{f.dataset.busy="";});}}}},true);
document.addEventListener("submit",e=>{const f=e.target;if(f&&f.classList&&f.classList.contains("cx-codef")){e.preventDefault();if(f.dataset.busy==="1")return;f.dataset.busy="1";cxCodeSend(f).finally(()=>{f.dataset.busy="";});}},true);
const CX_G='<svg viewBox="0 0 48 48" aria-hidden="true" width="18" height="18"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
/* boutons de connexion réutilisables (feuille, menu, profil, pages amis) */
function cxButtons(id){
  id=id||"cx";
  cxCodeCheck();
  return cxCodeForm(id)+'<div class="cx-btns"><button type="button" class="btn primary cx-g" data-act="be-signin">'+CX_G+'<span>Continuer avec Google</span></button>'+
    '<button type="button" class="btn ghost cx-linkb" data-act="cx-mail" data-id="'+id+'">Recevoir un lien par e-mail</button></div>'+
    '<form class="cx-mailf" id="'+id+'-mail" hidden><label class="note" for="'+id+'-em">Ton adresse e-mail : tu recevras un lien, il suffit de le toucher pour être connecté.</label>'+
    '<div class="row"><input class="inp" id="'+id+'-em" type="email" inputmode="email" autocomplete="email" required placeholder="prenom@exemple.fr"><button class="btn primary" type="submit">Envoyer le lien</button></div><p class="note cx-res" aria-live="polite"></p></form>';
}
function cxErrTxt(e){
  const c=e&&e.code||"";
  return c==="auth/operation-not-allowed"?"Cette façon de se connecter n’est pas encore activée sur le site."
    :c==="auth/invalid-email"||c==="auth/missing-email"?"Cette adresse e-mail n’a pas l’air valable."
    :c==="auth/invalid-action-code"||c==="auth/expired-action-code"?"Ce lien de connexion a expiré ou a déjà servi : demandes-en un nouveau."
    :c==="auth/network-request-failed"?"Pas de réseau pour l’instant : réessaie dans un moment."
    :c==="auth/too-many-requests"||c==="auth/quota-exceeded"?"Trop d’essais d’un coup : réessaie un peu plus tard."
    :c==="auth/unauthorized-domain"||c==="auth/unauthorized-continue-uri"?"Ce site n’est pas encore autorisé pour la connexion."
    :c==="auth/account-exists-with-different-credential"?"Cette adresse est déjà reliée à un compte : connecte-toi avec Google."
    :c==="auth/user-disabled"?"Ce compte est désactivé."
    :"Connexion impossible pour l’instant.";
}
/* ---------- feuille d'invitation ---------- */
function cxClose(){const s=document.getElementById("cx-sheet");if(s)s.remove();document.body.classList.remove("cx-on");}
function cxOpen(sw){
  if(!cxOut()||document.getElementById("cx-sheet"))return;
  const s=document.createElement("div");s.id="cx-sheet";s.className="cx-sheet";s.setAttribute("role","dialog");s.setAttribute("aria-labelledby","cx-t");
  s.innerHTML='<button type="button" class="cx-x" data-act="cx-later" aria-label="Fermer">✕</button>'+
    '<p class="eyebrow">'+(sw?"Changer de compte":"Bienvenue dans la salle")+'</p><p class="cx-t" id="cx-t">'+(sw?"Choisis le compte à utiliser":"Connecte-toi pour garder ta progression sur tous tes appareils")+'</p>'+
    '<p class="note">'+(sw?"La progression de cet appareil s’ajoutera à celle du compte choisi. Rien n’est effacé.":"Tes séances, cartes, notes et ton journal te suivent du téléphone à l’ordinateur. Ce que tu as déjà fait ici est gardé et ajouté à ton compte.")+'</p>'+
    cxButtons("cxs")+'<button type="button" class="cx-later" data-act="cx-later">Plus tard</button>';
  document.body.appendChild(s);document.body.classList.add("cx-on");
  setTimeout(()=>{const b=document.body.classList.contains("cx-code")?s.querySelector(".cx-codef input"):s.querySelector(".cx-g");if(b)b.focus({preventScroll:true});},60);
}
ACTS["cx-later"]=()=>{cxMark();cxClose();};
ACTS["be-signin"]=async el=>{
  cxMark();el.disabled=true;
  try{const ok=await BACKEND.signIn();if(!ok)el.disabled=false;}
  catch(e){console.warn(e);toast(cxErrTxt(e));el.disabled=false;}
};
ACTS["cx-mail"]=el=>{const f=document.getElementById((el.dataset.id||"cx")+"-mail");if(!f)return;f.hidden=!f.hidden;if(!f.hidden){const i=f.querySelector("input");if(i)i.focus();}};
async function cxSend(f){
  const i=f.querySelector("input[type=email]"),r=f.querySelector(".cx-res"),b=f.querySelector("button[type=submit]");
  const em=(i&&i.value||"").trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){if(r)r.textContent="Cette adresse e-mail n’a pas l’air valable.";return;}
  cxMark();if(b)b.disabled=true;if(r)r.textContent="Envoi…";
  try{await BACKEND.sendEmailLink(em);if(r)r.innerHTML="C’est parti : ouvre l’e-mail reçu <b>sur cet appareil</b> et touche le lien. Pense à regarder dans les indésirables.";}
  catch(e){console.warn(e);if(r)r.textContent=cxErrTxt(e);if(b)b.disabled=false;}
}
document.addEventListener("submit",e=>{const f=e.target;if(f&&f.classList&&f.classList.contains("cx-mailf")){e.preventDefault();cxSend(f);}},true);
/* ---------- changer de compte, se déconnecter ---------- */
ACTS["be-switch"]=async el=>{el.disabled=true;try{sessionStorage.setItem(CX_SWITCH,"1");}catch(e){}try{await BACKEND.signOut();}catch(e){console.warn(e);el.disabled=false;}};
ACTS["be-out"]=async el=>{
  if(el.dataset.ok!=="1"){el.dataset.ok="1";el.textContent="Confirmer la déconnexion";return;}
  el.disabled=true;cxMark();try{await BACKEND.signOut();}catch(e){console.warn(e);el.disabled=false;}
};
/* ---------- carte « Mon compte » (Réglages) ---------- */
function cxAccountHTML(){
  if(!cxOn())return "";
  const a=BACKEND.account();
  if(!a)return '<section class="card rg-sec cx-acc" id="rg-compte"><p class="eyebrow">Mon compte</p><p><b>Non connecté.</b> Ta progression est enregistrée dans ce navigateur seulement.</p>'+cxButtons("cxr")+'</section>';
  const how=a.google?"Google":a.lien?"ton adresse e-mail":"compte";
  return '<section class="card rg-sec cx-acc" id="rg-compte"><p class="eyebrow">Mon compte</p>'+
    '<div class="rg-row"><div><b>Connecté avec '+how+'</b><p class="cx-mail-a">'+esc(a.email||"adresse inconnue")+'</p>'+(a.name?'<p class="note">'+esc(a.name)+'</p>':'')+
    '<p class="note">Cette adresse n’est visible que par toi. Sur ton autre appareil, ouvre Réglages : si l’adresse n’est pas la même, c’est un autre compte.</p></div></div>'+
    (typeof pseudoFormHTML==="function"?'<div class="rg-row"><div style="flex:1">'+pseudoFormHTML()+'</div></div>':'')+
    '<div class="rg-row"><div><b>Réunir deux comptes</b><p class="note">Sur l’appareil relié au mauvais compte : « Changer de compte », puis choisis le bon. La progression de cet appareil s’ajoute à celle du bon compte, rien n’est effacé.</p></div>'+
    '<div class="row"><button class="btn" data-act="be-switch">Changer de compte</button><button class="btn ghost" data-act="be-out">Se déconnecter</button></div></div></section>';
}
if(typeof viewReglages==="function"){
  const vr=viewReglages;
  viewReglages=function(){
    vr.apply(this,arguments);
    const h=cxAccountHTML();if(!h)return;
    const first=document.getElementById("rg-aff");
    if(first)first.insertAdjacentHTML("beforebegin",h);
    const toc=document.querySelector(".rg-toc");if(toc&&!toc.querySelector('[data-id="rg-compte"]'))toc.insertAdjacentHTML("afterbegin",'<a href="#reglages" data-act="rg-go" data-id="rg-compte">Mon compte</a>');
  };
  ROUTES.reglages=viewReglages;ROUTES.regles=viewReglages;
}
/* ---------- au chargement : erreurs de connexion, bienvenue, invitation ---------- */
if(typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase"){
  if(cxApp())document.body.classList.add("cx-app");
  cxCodeCheck();
  BACKEND.connect().then(()=>{
    const er=BACKEND.authError();if(er)setTimeout(()=>toast(cxErrTxt(er)),800);
    const a=BACKEND.account();
    if(BACKEND.justIn()&&a){setTimeout(()=>toast("Connecté : "+(a.email||"compte")),800);if(typeof bvAfterSignIn==="function")setTimeout(bvAfterSignIn,1500);} /* v123 : fenêtre de bienvenue (bienvenue.js) */
    if(location.hash==="#reglages"&&typeof softRoute==="function")softRoute();
    let sw=false;try{sw=sessionStorage.getItem(CX_SWITCH)==="1";sessionStorage.removeItem(CX_SWITCH);}catch(e){}
    if(!BACKEND.shared()&&(sw||!cxSeen()))setTimeout(()=>{if(!document.body.classList.contains("mnav-on"))cxOpen(sw);},sw?300:1500); /* v115 : invitation plus tôt (1,5 s) à la première ouverture */
  }).catch(e=>console.warn(e));
}
