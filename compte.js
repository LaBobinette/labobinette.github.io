"use strict";
/* ===================== Compte (v103) : page Réglages unique, export / import de la progression, vitrine de 4 favoris =====================
   Chargé après nav.js. Préférences d'affichage dans S.prefs.ui = {theme:"auto"|"light"|"dark", big:0|1, t}
   Vitrine dans S.prefs.vitrine = {l:[{t,a,fid?}] (4 au plus), t}. Les deux sont fusionnés entre appareils (le plus récent gagne). */

/* ---------- téléchargement d'un fichier (claude.ai, sinon navigateur) ---------- */
async function dlSave(filename,data,mime){
  try{const dl=await BACKEND.cap("downloads");
    if(dl){await dl.save({filename,data});return "ok";}}
  catch(e){if(e&&e.code==="declined")return "declined";}
  try{
    const url=URL.createObjectURL(new Blob([data],{type:(mime||"application/octet-stream")+";charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);return "ok";
  }catch(e){return "fail";}
}
window.dlSave=dlSave;

/* ---------- affichage : thème et grands caractères ---------- */
function uiPrefs(){return (S.prefs&&S.prefs.ui)||{theme:"auto",big:0};}
function applyPrefs(){
  const u=uiPrefs(),r=document.documentElement;
  if(S.prefs&&S.prefs.ui&&S.prefs.ui.theme&&typeof applyTheme==="function")applyTheme(S.prefs.ui.theme);
  r.classList.toggle("big-txt",!!u.big);
}
(function(){const rs=renderStats;renderStats=function(){try{applyPrefs();}catch(e){}return rs.apply(this,arguments);};})();
try{applyPrefs();}catch(e){}
function uiSet(k,v){S.prefs.ui=Object.assign({theme:"auto",big:0},uiPrefs(),{[k]:v,t:Date.now()});save();applyPrefs();}
ACTS["ui-theme"]=el=>{uiSet("theme",el.dataset.v);viewReglages();toast(el.dataset.v==="auto"?"Thème : comme l’appareil":el.dataset.v==="dark"?"Thème sombre":"Thème clair");};
ACTS["ui-big"]=el=>{uiSet("big",el.dataset.v==="1"?1:0);viewReglages();};

/* fusion entre appareils : préférences datées, le plus récent gagne */
(function(){const m0=merge;merge=function(a,b){const m=m0(a,b);
  ["ui","vitrine","vitcartes","cines","alertes"].forEach(k=>{const x=a&&a.prefs&&a.prefs[k],y=b&&b.prefs&&b.prefs[k],w=(y&&(!x||(+y.t||0)>=(+x.t||0)))?y:x;if(w)m.prefs[k]=w;});
  return m;};})();

/* ---------- export / import de la progression (fichier JSON) ---------- */
const BK_APP="la-bobine-du-jour";
function bkData(){
  return {app:BK_APP,format:1,site:"v103",date:new Date().toISOString(),
    progress:S,
    journal:typeof JOURNAL!=="undefined"?{entries:JOURNAL.entries||[],watch:JOURNAL.watch||[],lists:JOURNAL.lists||[],gone:JOURNAL.gone||[]}:null,
    classement:typeof RK!=="undefined"?RK:null};
}
ACTS["bk-export"]=async()=>{
  const name="bobine-progression-"+todayStr()+".json",txt=JSON.stringify(bkData());
  const r=await dlSave(name,txt,"application/json");
  const out=document.getElementById("bk-out");
  if(r==="ok"){toast("Progression enregistrée dans « "+name+" »");if(out)out.innerHTML='<p class="fb ok">Fichier enregistré : '+esc(name)+' ('+Math.round(txt.length/1024)+' Ko). Garde-le précieusement.</p>';}
  else if(r==="declined"){if(out)out.innerHTML='<p class="note">Téléchargement annulé.</p>';}
  else if(out)out.innerHTML='<p class="note">Le téléchargement n’est pas disponible ici. Copie ce texte dans un fichier .json :</p><textarea class="csvbox" rows="5" readonly>'+esc(txt)+'</textarea>';
};
let BK_IN=null;
function bkSummary(d){
  const p=d.progress||{},j=d.journal||{},rk=d.classement||{};
  return '<ul class="bk-sum"><li><b>'+(+p.xp||0).toLocaleString("fr-FR")+'</b> XP</li><li><b>'+Object.keys(p.done||{}).length+'</b> séances</li><li><b>'+((j.entries||[]).length)+'</b> films au journal</li><li><b>'+((j.watch||[]).length)+'</b> à voir</li><li><b>'+((rk.items||[]).length)+'</b> films classés</li><li><b>'+Object.keys(p.cards||{}).length+'</b> cartes</li></ul>'+
    '<p class="note">Fichier du '+(d.date?new Date(d.date).toLocaleString("fr-FR",{dateStyle:"long",timeStyle:"short"}):"?")+'.</p>';
}
function bkPick(file){
  const out=document.getElementById("bk-out");if(!file||!out)return;
  if(file.size>40*1024*1024){out.innerHTML='<p class="fb ko">Fichier trop gros pour une sauvegarde de la Bobine.</p>';return;}
  const fr=new FileReader();
  fr.onload=()=>{
    let d=null;try{d=JSON.parse(String(fr.result||""));}catch(e){}
    if(!d||typeof d!=="object"||(d.app!==BK_APP&&!d.progress)||!d.progress||typeof d.progress!=="object"){BK_IN=null;out.innerHTML='<p class="fb ko">Ce fichier n’est pas une sauvegarde de la Bobine du jour.</p>';return;}
    BK_IN=d;
    out.innerHTML='<div class="bk-conf"><p style="margin:0"><b>Sauvegarde trouvée.</b> Elle sera <b>fusionnée</b> avec ta progression actuelle : rien n’est effacé, on garde le meilleur des deux (XP, séances, cartes, films du journal, classement).</p>'+bkSummary(d)+
      '<div class="row"><button class="btn primary" data-act="bk-merge">Fusionner</button><button class="btn" data-act="bk-cancel">Annuler</button></div></div>';
  };
  fr.onerror=()=>{out.innerHTML='<p class="fb ko">Lecture du fichier impossible.</p>';};
  fr.readAsText(file);
}
ACTS["bk-cancel"]=()=>{BK_IN=null;const o=document.getElementById("bk-out");if(o)o.innerHTML="";};
ACTS["bk-merge"]=()=>{
  const d=BK_IN;if(!d)return;BK_IN=null;
  const before={xp:S.xp,j:typeof JOURNAL!=="undefined"?JOURNAL.entries.length:0,rk:typeof RK!=="undefined"?RK.items.length:0};
  try{S=merge(S,d.progress);save();}catch(e){console.warn("Import progression",e);toast("Progression : fusion impossible");return;}
  try{
    if(d.journal&&typeof mergeJournal==="function"&&typeof JOURNAL!=="undefined"){
      const A=x=>Array.isArray(x)?x:[];
      mergeJournal({entries:A(d.journal.entries).filter(e=>e&&e.id&&e.t),watch:A(d.journal.watch).filter(x=>x&&x.t),lists:A(d.journal.lists),gone:A(d.journal.gone)});
      saveJournal(true);
    }
  }catch(e){console.warn("Import journal",e);}
  try{
    if(d.classement&&Array.isArray(d.classement.items)&&typeof RK!=="undefined"&&typeof rkClean==="function"){
      const have=new Set(RK.items.map(x=>x.k));let add=0;
      d.classement.items.map(rkClean).filter(Boolean).forEach(x=>{if(!have.has(x.k)&&rkHas(x)<0){RK.items.push(x);have.add(x.k);add++;}});
      if(!RK.title&&d.classement.title)RK.title=String(d.classement.title).slice(0,120);
      if(add){rkSort();if(typeof rkSave==="function")rkSave();else if(typeof rkLocal==="function")rkLocal();}
    }
  }catch(e){console.warn("Import classement",e);}
  const nJ=(typeof JOURNAL!=="undefined"?JOURNAL.entries.length:0)-before.j,nR=(typeof RK!=="undefined"?RK.items.length:0)-before.rk;
  toast("Fusion faite : +"+Math.max(0,S.xp-before.xp)+" XP, +"+Math.max(0,nJ)+" films au journal, +"+Math.max(0,nR)+" au classement");
  viewReglages();
};

/* ---------- page Réglages unique ---------- */
/* v108 : sur téléphone, rubriques repliables dont l'état survit aux redessins */
const rgPhone=()=>{try{return matchMedia("(max-width:640px)").matches;}catch(_){return false;}};
const rgOpenGet=(k,def)=>{try{const v=sessionStorage.getItem("rg-"+k);return v===null?def:v==="1";}catch(_){return def;}};
const rgOpenSet=(k,v)=>{try{sessionStorage.setItem("rg-"+k,v?"1":"0");}catch(_){}};
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.dataset&&d.dataset.rgk)rgOpenSet(d.dataset.rgk,d.open);},true);
const rgFold=(id,label,inner,def,cls)=>'<details class="'+(cls||"card")+' rg-sec rg-fold" id="'+id+'" data-rgk="'+id+'"'+(rgOpenGet(id,def)?" open":"")+'><summary>'+label+'</summary>'+inner+'</details>';
viewReglages=function(){
  setTab("moncine");
  const ph=rgPhone();
  const u=uiPrefs(),lv=level(S.xp);
  const seg=(act,cur,opts)=>'<div class="seg" role="group">'+opts.map(o=>'<button class="mini'+(cur===o[0]?" on":"")+'" data-act="'+act+'" data-v="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>').join("")+'</div>';
  const rows=XP_RULES.map(r=>'<tr><td>'+r[0]+'</td><td class="mono">'+r[1]+'</td><td class="muted">'+r[2]+'</td></tr>').join("");
  const lvls=LEVELS.map((l,i)=>'<li class="'+(i===lv.idx?"cur":i<lv.idx?"past":"")+'"><span class="mono">'+l[0]+' XP</span> '+l[1]+'</li>').join("");
  const syncTxt=(document.getElementById("sync")||{}).textContent||"";
  const toc=[["rg-aff","Affichage"],["rg-voix","Voix"],["rg-nav","Barre du bas"],["rg-prog","Ma progression"],["rg-regles","Règles du jeu"]];
  const affA='<div class="rg-row"><div><b>Thème</b><p class="note">Clair, sombre, ou comme ton appareil.</p></div>'+seg("ui-theme",u.theme||"auto",[["auto","Auto"],["light","Clair"],["dark","Sombre"]])+'</div>'+
      '<div class="rg-row"><div><b>Grands caractères</b><p class="note">Tout le texte du site un cran plus grand.</p></div>'+seg("ui-big",u.big?"1":"0",[["0","Normal"],["1","Grand"]])+'</div>';
  const affB='<div class="rg-row"><div><b>Fond d’écran</b><p class="note">Une image d’un coup de cœur en filigrane, qui change chaque jour.</p></div>'+seg("bg-set",S.prefs.bgoff?"0":"1",[["1","Activé"],["0","Désactivé"]])+'</div>'+
      '<div class="rg-row"><div><b>Rappel de critique</b><p class="note">Quelques questions après un film noté sans critique.</p></div>'+seg("nudge-set",S.prefs.nudgeOff?"0":"1",[["1","Activé"],["0","Désactivé"]])+'</div>'+
      (typeof diagOn==="function"?'<div class="rg-row"><div><b>Diagnostic d’affichage</b><p class="note">Un petit compteur en bas à gauche de ce qui redessine la page, si une page tremble ou saute. Cet appareil seulement.</p></div>'+seg("diag-set",diagOn()?"1":"0",[["1","Activé"],["0","Désactivé"]])+'</div>':'');
  const progIn='<p>'+esc(syncTxt)+'</p>'+
      '<div class="rg-row"><div><b>Exporter</b><p class="note">Un fichier JSON avec ton XP, tes séances, tes cartes, ton journal et ton classement.</p></div><button class="btn primary" data-act="bk-export">Télécharger ma progression</button></div>'+
      '<div class="rg-row"><div><b>Importer</b><p class="note">Reprends une sauvegarde : elle se fusionne, rien n’est effacé.</p></div><label class="btn ghost bk-file">Choisir un fichier<input type="file" id="bk-in" accept=".json,application/json" hidden></label></div>'+
      '<div id="bk-out" aria-live="polite"></div>'+
      '<div class="rg-row rg-danger rg-danger-zone"><div><p class="eyebrow">Zone sensible</p><b>Recommencer</b><p class="note">Action définitive : remet séances, XP et cartes à zéro. Le journal est gardé.</p></div><div id="reset" class="row"></div></div>';
  const reglesIn='<div class="grid2" style="margin-top:12px"><div><div class="tablewrap"><table class="xpt"><thead><tr><th>Action</th><th>Gain</th><th>Condition</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<p class="note">Un booster de '+PACK_N+' cartes tous les '+PACK_XP+' XP (100 XP par jour comptent au maximum), et 1 booster contre '+PACK_DUPES+' doublons. '+(typeof PK_RATE_TXT!=="undefined"?PK_RATE_TXT:"")+'</p></div>'+
      '<div><ol class="levels">'+lvls+'</ol><p class="mono">'+S.xp+' XP · '+(lv.next?lv.toNext+' XP avant « '+esc(lv.next)+' »':'Grade maximal atteint')+'</p></div></div>';
  const head=pageHead("Compte","Réglages","Tout ce qui se règle sur le site, au même endroit.");
  if(ph){
    app().innerHTML=head+
      rgFold("rg-aff","Affichage",affA+rgFold("rg-aff-plus","Plus d’options",affB,false,"rg-sub"),true)+
      (typeof vxPanel==="function"?'<section class="rg-sec" id="rg-voix">'+vxPanel().replace('<details class="card vx">','<details class="card vx" id="rg-voix-d" data-rgk="rg-voix-d"'+(rgOpenGet("rg-voix-d",false)?" open":"")+'>')+'</section>':'')+
      rgFold("rg-nav","Niveau et barre du bas",typeof navSettings==="function"?navSettings():'',false)+
      rgFold("rg-prog","Ma progression",progIn,false)+
      rgFold("rg-regles","Règles du jeu",reglesIn,false);
  }else
  app().innerHTML=head+
    '<nav class="rg-toc" aria-label="Sommaire">'+toc.map(x=>'<a href="#reglages" data-act="rg-go" data-id="'+x[0]+'">'+x[1]+'</a>').join("")+'</nav>'+
    '<section class="card rg-sec" id="rg-aff"><p class="eyebrow">Affichage</p>'+affA+affB+'</section>'+
    '<section class="rg-sec" id="rg-voix">'+(typeof vxPanel==="function"?vxPanel().replace('<details class="card vx">','<details class="card vx" open>'):'')+'</section>'+
    '<section class="rg-sec" id="rg-nav">'+(typeof navSettings==="function"?navSettings():'')+'</section>'+
    '<section class="card rg-sec" id="rg-prog"><p class="eyebrow">Ma progression</p>'+progIn+'</section>'+
    '<details class="card rg-sec" id="rg-regles"><summary><span class="eyebrow">Règles du jeu</span> · barème d’XP et grades</summary>'+
      '<div class="grid2" style="margin-top:12px"><div><div class="tablewrap"><table class="xpt"><thead><tr><th>Action</th><th>Gain</th><th>Condition</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
      '<p class="note">Un booster de '+PACK_N+' cartes tous les '+PACK_XP+' XP (100 XP par jour comptent au maximum), et 1 booster contre '+PACK_DUPES+' doublons. '+(typeof PK_RATE_TXT!=="undefined"?PK_RATE_TXT:"")+'</p></div>'+
      '<div><ol class="levels">'+lvls+'</ol><p class="mono">'+S.xp+' XP · '+(lv.next?lv.toNext+' XP avant « '+esc(lv.next)+' »':'Grade maximal atteint')+'</p></div></div></details>';
  drawReset();
  if(typeof vxPanelFill==="function"){vxPanelFill();const on=(id,k)=>{const e=document.getElementById(id);if(e)e.addEventListener("change",()=>{S.prefs[k]=e.value;save();if(id==="vx-m")viewReglages();});};on("vx-m","voix");on("vx-n","voixNom");on("vx-v","voixVit");}
  const fi=document.getElementById("bk-in");if(fi)fi.addEventListener("change",()=>{bkPick(fi.files&&fi.files[0]);fi.value="";});
  if(G.rgGo){const e=document.getElementById(G.rgGo);G.rgGo=null;if(e){if(e.tagName==="DETAILS")e.open=true;setTimeout(()=>e.scrollIntoView({block:"start"}),30);}}
};
ROUTES.reglages=viewReglages;ROUTES.regles=viewReglages;
ACTS["rg-go"]=el=>{const e=document.getElementById(el.dataset.id);if(e){if(e.tagName==="DETAILS")e.open=true;e.scrollIntoView({behavior:"smooth",block:"start"});}};
ROUTES.exporter=()=>{G.rgGo="rg-prog";viewReglages();};

/* ---------- vitrine : 4 films favoris choisis par l'utilisateur ---------- */
const VIT_N=4;
function vitList(){const v=S.prefs&&S.prefs.vitrine;return v&&Array.isArray(v.l)?v.l.slice(0,VIT_N):[];}
function vitPoster(x){if(!x)return "";const f=x.fid?filmById(x.fid):findFilmByTitle(x.t,x.a);return f?poster(f):jPoster({slug:jslug(x.t,x.a),t:x.t,a:x.a});}
function vitSec(p,isMe){
  const L=isMe?vitList():(Array.isArray(p.vit)?p.vit.slice(0,VIT_N).map(x=>Array.isArray(x)?{t:String(x[0]||""),a:+x[1]||null}:null).filter(x=>x&&x.t):[]);
  if(!isMe&&!L.length)return "";
  const cells=[];
  for(let i=0;i<VIT_N;i++){const x=L[i];
    if(x)cells.push('<div class="vit-c">'+vitPoster(x)+(isMe?'<button class="vit-ed" data-act="vit-pick" data-i="'+i+'" aria-label="Changer le favori n°'+(i+1)+'">✎</button>':'')+'</div>');
    else if(isMe)cells.push('<button class="vit-empty" data-act="vit-pick" data-i="'+i+'" aria-label="Choisir le favori n°'+(i+1)+'"><span>+</span></button>');}
  return '<section class="lb-sec vit">'+lbHead(isMe?"Mes 4 films favoris":"Ses 4 films favoris")+'<div class="pf-four">'+cells.join("")+'</div>'+
    (isMe&&!L.length?'<p class="note">Les quatre films qui te ressemblent le plus. Tes amis les voient en haut de ton profil.</p>':'')+'</section>';
}
(function(){const pc=profileCard;profileCard=function(p,name,isMe,url){const h=pc.apply(this,arguments);try{return h.replace('<div class="pf-main">','<div class="pf-main">'+vitSec(p,isMe));}catch(e){return h;}};})();
(function(){const md=myProfileData;myProfileData=function(){const d=md.apply(this,arguments);try{d.vit=vitList().map(x=>[String(x.t).slice(0,150),x.a||null]);}catch(e){}try{if(typeof vcList==="function")d.vc=vcList().filter(vcOwned);}catch(e){}return d;};})();
const VIT={i:0,q:""};
function vitCands(){
  const seen=new Set(),out=[];
  const add=(t,a,fid)=>{const k=fid?"f"+fid:norm(t)+"|"+(a||"");if(!t||seen.has(k))return;seen.add(k);out.push({t,a,fid});};
  const E=typeof JOURNAL!=="undefined"?JOURNAL.entries:[];
  E.filter(e=>e.like).concat(E.filter(e=>(+e.r||0)>=4),E).forEach(e=>{const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);if(f)add(f.t,f.a,f.id);else add(e.t,e.a||null,null);});
  FILMS.forEach(f=>add(f.t,f.a,f.id));
  return out;
}
function vitDraw(){
  const box=document.getElementById("vit-res");if(!box)return;
  const q=norm(VIT.q||""),L=vitCands().filter(x=>!q||fuzzy(x.t+" "+(x.a||""),q)).slice(0,40);
  box.innerHTML=L.length?L.map((x,k)=>{const u=typeof jPosterUrl==="function"?jPosterUrl(x):(x.fid?posterImg(x.fid):"");
    return '<button class="vit-o" data-act="vit-set" data-k="'+k+'">'+(u?'<img loading="lazy" decoding="async" src="'+esc(u)+'" alt="" loading="lazy">':'<span class="vit-ph"></span>')+'<span><b>'+esc(x.t)+'</b>'+(x.a?' <span class="muted">'+x.a+'</span>':'')+'</span></button>';}).join(""):'<p class="muted">Aucun film trouvé. Note-le d’abord dans ton journal.</p>';
  VIT.L=L;
}
ACTS["vit-pick"]=el=>{
  ACTS["vit-close"]();VIT.i=+el.dataset.i||0;VIT.q="";
  const cur=vitList()[VIT.i];
  const z=document.createElement("div");z.id="vit-pop";z.className="vit-pop";z.setAttribute("role","dialog");z.setAttribute("aria-label","Choisir un film favori");
  z.innerHTML='<div class="vit-sheet"><div class="row" style="justify-content:space-between;align-items:center"><p class="eyebrow" style="margin:0">Favori n°'+(VIT.i+1)+'</p><button class="hb-x" data-act="vit-close" aria-label="Fermer">×</button></div>'+
    '<input id="vit-q" type="search" placeholder="Chercher un film (journal et films du site)…" autocomplete="off">'+
    (cur?'<button class="mini" data-act="vit-rm">Retirer « '+esc(cur.t)+' »</button>':'')+'<div id="vit-res" class="vit-res"></div></div>';
  document.body.appendChild(z);vitDraw();
  const q=document.getElementById("vit-q");q.focus();q.addEventListener("input",()=>{VIT.q=q.value;vitDraw();});
  z.addEventListener("click",e=>{if(e.target===z)ACTS["vit-close"]();});
};
ACTS["vit-close"]=()=>{document.querySelectorAll(".vit-pop").forEach(z=>z.remove());};
function vitStore(l){S.prefs.vitrine={l:l.slice(0,VIT_N),t:Date.now()};save();if(typeof syncProfile==="function")syncProfile();ACTS["vit-close"]();const y=scrollY;route();requestAnimationFrame(()=>scrollTo(0,y));}
ACTS["vit-set"]=el=>{
  const x=(VIT.L||[])[+el.dataset.k];if(!x)return;
  const l=vitList().filter(y=>!(norm(y.t)===norm(x.t)&&(y.a||null)===(x.a||null)));
  const o={t:x.t,a:x.a||null};if(x.fid)o.fid=x.fid;
  while(l.length<VIT.i)l.push(null);
  l[VIT.i]=o;vitStore(l.filter(Boolean));toast("« "+x.t+" » ajouté à ta vitrine");
};
ACTS["vit-rm"]=()=>{const l=vitList();l.splice(VIT.i,1);vitStore(l);};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("vit-pop"))ACTS["vit-close"]();});
