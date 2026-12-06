/* backend.js (v107) : seul point d'accès aux services du site.
   Trois implémentations, même interface que la base de claude.ai (doc/collection, get/set/update/delete, onSnapshot, orderBy, limit) :
   - "claude"   : window.claude.use(...), comportement d'avant v107 inchangé ;
   - "firebase" : Auth Google + Firestore, actif seulement si firebase-config.js définit window.FIREBASE_CONFIG (squelette, non testé) ;
   - "local"    : localStorage, propre à cet appareil (version GitHub aujourd'hui).
   Règle : une fonction qui a besoin d'un serveur (amis, invitations, alertes partagées, photo synchronisée) teste BACKEND.shared() ;
   sans serveur, elle se cache ou affiche BACKEND.soon(), jamais une erreur.
   Marqueur unique de la version publique : PUBLIC_COPY (défini dans blobs.js par outils-github.js), recopié ici dans window.BOBINE_PUBLIC. */
const BACKEND=(function(){
  const PUB=typeof PUBLIC_COPY!=="undefined"&&!!PUBLIC_COPY;
  window.BOBINE_PUBLIC=PUB;
  const hasClaude=()=>!!(window.claude&&typeof window.claude.use==="function");
  const FBC=window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey?window.FIREBASE_CONFIG:null;
  const MODE=hasClaude()?"claude":FBC?"firebase":"local";
  const err=(code,msg)=>{const e=new Error(msg||code);e.code=code;return e;};
  const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));

  /* ---------- implémentation locale (localStorage, cet appareil seulement) ---------- */
  const LP="bobine-be:",subs=new Set();
  const lget=p=>{try{const t=localStorage.getItem(LP+p);return t?JSON.parse(t):null;}catch(e){return null;}};
  const lput=(p,v)=>{try{if(v==null)localStorage.removeItem(LP+p);else localStorage.setItem(LP+p,JSON.stringify(v));}catch(e){throw err("quota_or_state","Stockage local plein");}notify();};
  const lkeys=()=>{const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LP))out.push(k.slice(LP.length));}}catch(e){}return out;};
  let nt=null;function notify(){clearTimeout(nt);nt=setTimeout(()=>subs.forEach(fn=>{try{fn();}catch(e){console.warn(e);}}),0);}
  try{addEventListener("storage",e=>{if(e.key&&e.key.startsWith(LP))notify();});}catch(e){}
  const dsnap=(p,v)=>({id:p.split("/").pop(),exists:v!=null,data:()=>clone(v)});
  function localDoc(p){
    return {id:p.split("/").pop(),path:p,
      get:async()=>dsnap(p,lget(p)),
      set:async(v,o)=>{lput(p,o&&o.merge?Object.assign({},lget(p)||{},clone(v)):clone(v));},
      update:async v=>{const c=lget(p);if(c==null)throw err("not_found","Document absent");lput(p,Object.assign(c,clone(v)));},
      delete:async()=>{lput(p,null);},
      onSnapshot(cb,onErr){const run=()=>{try{cb(dsnap(p,lget(p)));}catch(e){onErr&&onErr(e);}};subs.add(run);setTimeout(run,0);return ()=>subs.delete(run);}};
  }
  function localCol(p,q){
    q=q||{};const depth=p.split("/").length+1;
    const read=()=>{let rows=lkeys().filter(k=>k.startsWith(p+"/")&&k.split("/").length===depth).map(k=>dsnap(k,lget(k)));
      if(q.ob){const f=q.ob[0],s=q.ob[1]==="desc"?-1:1;rows.sort((a,b)=>{const x=a.data()[f],y=b.data()[f];return x===y?0:(x>y?s:-s);});}
      if(q.lim)rows=rows.slice(0,q.lim);return {docs:rows,size:rows.length,empty:!rows.length,forEach:fn=>rows.forEach(fn)};};
    return {path:p,
      orderBy:(f,dir)=>localCol(p,Object.assign({},q,{ob:[f,dir||"asc"]})),
      limit:n=>localCol(p,Object.assign({},q,{lim:n})),
      doc:id=>localDoc(p+"/"+id),
      add:async v=>{const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);lput(p+"/"+id,clone(v));return localDoc(p+"/"+id);},
      get:async()=>read(),
      onSnapshot(cb,onErr){const run=()=>{try{cb(read());}catch(e){onErr&&onErr(e);}};subs.add(run);setTimeout(run,0);return ()=>subs.delete(run);}};
  }
  const LOCALDB={doc:localDoc,collection:p=>localCol(p)};

  /* ---------- Firebase (squelette : inactif sans firebase-config.js) ----------
     SDK « compat » chargé à la demande depuis gstatic.com (dépendance externe Google, seulement si Firebase est configuré).
     Son API (doc/collection/get/set/update/delete/onSnapshot/orderBy/limit, snap.exists, snap.data(), snap.docs) est celle
     qu'utilise déjà le site : les chemins actuels (data/users/<uid>/progress, profils/<uid>, inbox/<uid>/m/<id>…) sont valides. */
  const FBV="10.12.2";
  function loadScript(src){return new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>ko(err("load","Chargement impossible : "+src));document.head.appendChild(s);});}
  let fbApp=null,AUTH_ERR=null,JUST_IN="";
  const EM_KEY="bobine-email-lien";
  /* téléphone ou appli installée : la fenêtre Google y est souvent bloquée */
  const mobile=()=>{try{return matchMedia("(pointer:coarse)").matches||matchMedia("(display-mode:standalone)").matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);}catch(e){return false;}};
  /* redirection fiable seulement si le site sert lui-même /__/auth/ (authDomain = domaine du site, voir firebase/LISEZMOI.md) */
  const sameDomain=()=>!!(FBC&&FBC.authDomain===location.host);
  const POPUP_KO=new Set(["auth/popup-blocked","auth/operation-not-supported-in-this-environment","auth/web-storage-unsupported","auth/internal-error"]);
  async function firebaseInit(){
    if(fbApp)return fbApp;
    for(const m of ["app","auth","firestore"])await loadScript("https://www.gstatic.com/firebasejs/"+FBV+"/firebase-"+m+"-compat.js");
    const fb=window.firebase;fb.initializeApp(FBC);
    const auth=fb.auth(),fs=fb.firestore();
    /* v114 : retour d'une connexion Google par redirection (repli quand la fenêtre est bloquée) : erreur gardée pour l'afficher */
    try{await auth.getRedirectResult();}catch(e){AUTH_ERR=e;console.warn("Connexion (redirection)",e);}
    /* v114 : lien magique reçu par e-mail (sendSignInLinkToEmail) : l'adresse a été gardée sur cet appareil ; sinon on la redemande */
    try{
      if(auth.isSignInWithEmailLink(location.href)){
        let em="";try{em=localStorage.getItem(EM_KEY)||"";}catch(e){}
        if(!em)em=(prompt("Pour terminer la connexion, confirme ton adresse e-mail :")||"").trim();
        const clean=()=>history.replaceState(null,"",location.pathname+location.hash);
        if(em){try{await auth.signInWithEmailLink(em,location.href);try{localStorage.removeItem(EM_KEY);}catch(e){}JUST_IN="email";}catch(e){AUTH_ERR=e;console.warn("Connexion (lien e-mail)",e);}}
        clean();
      }
    }catch(e){console.warn(e);}
    // l'utilisateur déjà connecté revient tout seul ; sinon on attend qu'il clique « Se connecter » (BACKEND.signIn)
    const u=await new Promise(ok=>{const off=auth.onAuthStateChanged(x=>{off();ok(x);});});
    fbApp={fb,auth,fs,user:u};return fbApp;
  }
  function firebaseUser(a){
    const admins=new Set(FBC&&FBC.admins||[]);
    return {
      id:async()=>a.auth.currentUser?a.auth.currentUser.uid:null,
      me:async()=>{const u=a.auth.currentUser;return u?{id:u.uid,name:u.displayName||"",avatarUrl:u.photoURL||null}:{};},
      canEdit:async()=>!!(a.auth.currentUser&&admins.has(a.auth.currentUser.uid)),
      // noms et photos publics : champs « nom » et « avu » du document profils/<uid> (écrits par syncProfile, voir BACKEND.profileExtra)
      profiles:async ids=>{const out={};await Promise.all((ids||[]).map(async id=>{try{const s=await a.fs.doc("profils/"+id).get();if(s.exists){const d=s.data();out[id]={name:d.nom||"",avatarUrl:d.avu||(d.av&&d.av.k==="photo"?d.av.d:null)||null};}}catch(e){}}));return out;},
      search:async q=>{q=String(q||"").trim();let r=a.fs.collection("profils");r=q?r.orderBy("nom").startAt(q).endAt(q+"").limit(20):r.limit(50);const s=await r.get();return s.docs.map(d=>({id:d.id,name:d.data().nom||"",avatarUrl:d.data().avu||null}));}
    };
  }

  /* ---------- connexion ---------- */
  let CONN=null,CONNP=null;
  /* v114 : une seule connexion même si plusieurs scripts la demandent en même temps */
  function connect(){return CONNP||(CONNP=connect0());}
  async function connect0(){
    if(CONN)return CONN;
    if(MODE==="claude"){
      // exactement l'appel d'avant v107
      const res=await Promise.all([window.claude.use("db"),window.claude.use("user")]);
      CONN={db:res[0],user:res[1],shared:!!(res[0]&&res[1])};
    }else if(MODE==="firebase"){
      try{const a=await firebaseInit();CONN={db:a.user?a.fs:null,user:a.user?firebaseUser(a):null,shared:!!a.user};}
      catch(e){console.warn("Firebase",e);CONN={db:null,user:null,shared:false};}
    }else CONN={db:null,user:null,shared:false};
    return CONN;
  }
  // capacités propres à claude.ai (tts, sample, room, downloads, assets) : null si absentes, jamais d'exception
  async function cap(name){
    if(MODE!=="claude")return null;
    try{return await window.claude.use(name);}catch(e){return null;}
  }
  // image -> texte encodé (data:image/jpeg;base64,…), pour un profil Firebase ou le stockage local (sans Firebase Storage)
  function blobToDataUrl(b){return new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(err("lecture"));r.readAsDataURL(b);});}
  return {
    mode:MODE,public:PUB,
    connect,cap,blobToDataUrl,
    has:name=>MODE==="claude"&&!!name,
    shared:()=>!!(CONN&&CONN.shared),
    canSignIn:()=>MODE==="firebase",
    /* v114 : Google. Fenêtre d'abord ; redirection si la fenêtre est bloquée (ou d'emblée sur téléphone quand le site sert /__/auth/).
       « prompt: select_account » : Google demande toujours quel compte utiliser (utile quand on en a plusieurs). */
    signIn:async()=>{
      if(MODE!=="firebase")return false;const a=await firebaseInit();
      const p=new a.fb.auth.GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});
      if(mobile()&&sameDomain()){await a.auth.signInWithRedirect(p);return true;}
      try{await a.auth.signInWithPopup(p);}
      catch(e){
        if(e&&(e.code==="auth/popup-closed-by-user"||e.code==="auth/cancelled-popup-request"))return false;
        if(e&&POPUP_KO.has(e.code)){await a.auth.signInWithRedirect(p);return true;}
        throw e;
      }
      location.reload();return true;
    },
    /* v114 : lien magique par e-mail (méthode « Lien envoyé par e-mail » à activer dans la console Firebase) */
    sendEmailLink:async email=>{
      if(MODE!=="firebase")return false;const a=await firebaseInit();
      email=String(email||"").trim();
      await a.auth.sendSignInLinkToEmail(email,{url:location.origin+location.pathname,handleCodeInApp:true});
      try{localStorage.setItem(EM_KEY,email);}catch(e){}
      return true;
    },
    /* v115 : code à 6 chiffres reçu par e-mail : le relais Cloudflare vérifie le code et renvoie un jeton Firebase (reste dans l'appli, sans fenêtre ni redirection) */
    signInWithToken:async tok=>{if(MODE!=="firebase")return false;const a=await firebaseInit();await a.auth.signInWithCustomToken(tok);try{sessionStorage.setItem("bobine-just-in","code");}catch(e){}location.reload();return true;},
    signOut:async()=>{if(MODE!=="firebase")return;const a=await firebaseInit();await a.auth.signOut();location.reload();},
    /* v114 : compte connecté (affiché seulement à son propriétaire, jamais écrit dans le profil public) */
    account:()=>{if(MODE!=="firebase"||!fbApp||!fbApp.auth.currentUser)return null;const u=fbApp.auth.currentUser,pr=(u.providerData||[]).map(x=>x&&x.providerId).filter(Boolean);
      return {email:u.email||"",name:u.displayName||"",google:pr.includes("google.com"),lien:pr.includes("password")||pr.includes("emailLink")||(!pr.includes("google.com")&&!!u.email)};},
    authError:()=>{const e=AUTH_ERR;AUTH_ERR=null;return e;},
    justIn:()=>{let j=JUST_IN;JUST_IN="";try{if(!j)j=sessionStorage.getItem("bobine-just-in")||"";sessionStorage.removeItem("bobine-just-in");}catch(e){}return j;},
    // champs publics ajoutés au profil en mode Firebase (sur claude.ai, le nom vient de USER.profiles)
    profileExtra:()=>{if(MODE!=="firebase"||!fbApp||!fbApp.auth.currentUser)return {};const u=fbApp.auth.currentUser;return {nom:(u.displayName||"").slice(0,60)};},
    local:LOCALDB,
    soon:(t)=>'<p class="note be-soon">'+(t||"Bientôt disponible")+' · bientôt disponible</p>'
  };
})();
