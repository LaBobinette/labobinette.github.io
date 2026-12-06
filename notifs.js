"use strict";
/* ===================== Notifications des messages (v115d) =====================
   Web Push par le relais Cloudflare : l'appareil s'abonne (clé VAPID publique du relais), le relais garde l'abonnement
   sous l'uid (KV, 90 jours). Après chaque message envoyé, le site demande au relais de prévenir le destinataire :
   le relais vérifie le message dans Firestore et envoie « Nouveau message de <nom> » (jamais le texte).
   iPhone : seulement depuis l'appli posée sur l'écran d'accueil (iOS 16.4+). Le service worker (sw.js, outils-github.js)
   affiche la notification et ouvre la page au toucher. */
const PN_KEY="bobine-notifs-v1",PN_REFAIRE=7*864e5;
function pnEtat(){try{return JSON.parse(localStorage.getItem(PN_KEY)||"{}")||{};}catch(e){return {};}}
function pnSet(o){try{localStorage.setItem(PN_KEY,JSON.stringify(o));}catch(e){}}
function pnRelais(){return typeof RELAIS_URL!=="undefined"&&RELAIS_URL?RELAIS_URL:null;}
function pnFb(){return typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase";}
function pnIOS(){return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);}
function pnAppli(){return typeof cxApp==="function"?cxApp():false;}
function pnPossible(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;}
function pnU8(s){s=String(s).replace(/-/g,"+").replace(/_/g,"/");s+="===".slice((s.length+3)%4);return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
async function pnJeton(){try{const u=typeof firebase!=="undefined"&&firebase.auth&&firebase.auth().currentUser;return u?await u.getIdToken():null;}catch(e){return null;}}
async function pnPost(chemin,o){
  const r=await fetch(pnRelais()+chemin,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.erreur||("HTTP "+r.status)),{statut:r.status});return j;
}
async function pnReg(){
  const ok=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),6000))]);
  if(!ok)throw new Error("service worker absent");return ok;
}
/* abonnement de cet appareil (crée ou réutilise) puis envoi au relais */
async function pnAbonner(){
  const jeton=await pnJeton();if(!jeton)throw new Error("connexion requise");
  const reg=await pnReg();
  let sub=await reg.pushManager.getSubscription();
  if(!sub){
    const c=await fetch(pnRelais()+"/push/cle").then(r=>r.json()).catch(()=>({}));
    if(!c.ok||!c.cle)throw new Error("relais pas prêt");
    sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pnU8(c.cle)});
  }
  await pnPost("/push/abonner",{jeton,sub:sub.toJSON()});
  pnSet({on:true,ep:sub.endpoint,t:Date.now()});
}
async function pnActiver(el){
  if(el)el.disabled=true;
  try{
    const p=await Notification.requestPermission();
    if(p!=="granted"){toast(p==="denied"?"Notifications refusées : tu peux les autoriser dans les réglages du téléphone.":"Notifications non autorisées.");return;}
    await pnAbonner();
    toast("C’est fait : tu seras prévenu quand un ami t’écrit");
  }catch(e){console.warn("Notifications",e);toast(e.message==="relais pas prêt"?"Les notifications arrivent bientôt.":"Impossible d’activer les notifications pour l’instant.");}
  finally{if(el)el.disabled=false;pnMaj();}
}
async function pnCouper(el){
  if(el)el.disabled=true;
  try{
    const reg=await pnReg(),sub=await reg.pushManager.getSubscription();
    if(sub){const jeton=await pnJeton();if(jeton)await pnPost("/push/retirer",{jeton,endpoint:sub.endpoint}).catch(()=>{});await sub.unsubscribe().catch(()=>{});}
    toast("Notifications coupées sur cet appareil");
  }catch(e){console.warn("Notifications",e);}
  finally{pnSet({on:false});if(el)el.disabled=false;pnMaj();}
}
ACTS["pn-on"]=el=>pnActiver(el);
ACTS["pn-off"]=el=>pnCouper(el);
/* carte affichée dans Réglages (Mon compte) et dans Amis, seulement connecté */
function pnCarteHTML(){
  if(!pnFb()||!pnRelais()||!BACKEND.shared())return "";
  let corps;
  if(pnIOS()&&!pnAppli())corps='<p class="note">Sur iPhone, les notifications marchent seulement depuis l’appli : dans Safari, touche Partager puis « Sur l’écran d’accueil », et ouvre la Bobine depuis son icône.</p>';
  else if(!pnPossible())corps='<p class="note">Ce navigateur ne reçoit pas les notifications.</p>';
  else if(Notification.permission==="denied")corps='<p class="note">Les notifications sont bloquées pour la Bobine. Autorise-les dans les réglages du téléphone ou du navigateur, puis reviens ici.</p>';
  else if(pnEtat().on&&Notification.permission==="granted")corps='<p>Tu es prévenu quand un ami t’écrit ou t’ajoute, même appli fermée.</p><button class="btn ghost" data-act="pn-off">Ne plus me prévenir</button>';
  else corps='<p class="note">Reçois une notification quand un ami t’écrit ou t’ajoute, même appli fermée. Seul le nom de ton ami s’affiche, jamais le message.</p><button class="btn primary" data-act="pn-on">Me prévenir des messages</button>';
  return '<section class="card rg-sec pn-card" data-pn="1"><p class="eyebrow">Notifications</p>'+corps+'</section>';
}
function pnMaj(){document.querySelectorAll('[data-pn="1"]').forEach(s=>{const h=pnCarteHTML();if(!h){s.remove();return;}const t=document.createElement("div");t.innerHTML=h;s.replaceWith(t.firstChild);});}
if(typeof cxAccountHTML==="function"){const ca=cxAccountHTML;cxAccountHTML=function(){const h=ca.apply(this,arguments);return h?h+pnCarteHTML():h;};}
if(typeof amiAddHTML==="function"){const aa=amiAddHTML;amiAddHTML=function(){const h=aa.apply(this,arguments);return h?h+pnCarteHTML():h;};}
/* après chaque message envoyé : le relais prévient le destinataire s'il a activé les notifications */
if(typeof msgSend==="function"){
  const ms=msgSend;
  msgSend=async function(to,body,mid){
    mid=mid||Date.now().toString(36)+Math.random().toString(36).slice(2,8);
    const ok=await ms.call(this,to,body,mid);
    if(ok&&pnFb()&&pnRelais())pnJeton().then(jeton=>{if(jeton)return pnPost("/push/envoyer",{jeton,to,id:mid});}).catch(e=>console.warn("Notification",e));
    return ok;
  };
}
/* à l'ouverture : l'abonnement peut changer (réinstallation, renouvellement) ; on le renvoie au plus une fois par semaine */
if(typeof DBREADY!=="undefined")DBREADY.push(async()=>{
  const e=pnEtat();
  if(!e.on||!pnFb()||!pnRelais()||!pnPossible()||Notification.permission!=="granted")return;
  try{
    const reg=await pnReg(),sub=await reg.pushManager.getSubscription();
    if(!sub||sub.endpoint!==e.ep||Date.now()-(e.t||0)>PN_REFAIRE)await pnAbonner();
  }catch(x){console.warn("Notifications",x);}
});
