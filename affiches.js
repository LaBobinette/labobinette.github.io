/* ---------- Affiches TMDB des films des journaux absents de la base ----------
   1. La page envoie la liste des films du journal et de la liste À voir absents de la base dans demandes/<uid> ({f:[[slug,titre,année]], maj}).
   2. Une tâche quotidienne de Claude lit les demandes, cherche chaque film sur TMDB, téléverse affiche et fond dans les assets
      et écrit affiches/<slug> = {p:<asset id>, b:<asset id>, tm:<id TMDB>, t} (ou {none:true} si introuvable).
   3. La page affiche ces images sur les affiches, les fiches et la liste À voir.
   v68 : t3 = [[slug,titre,année,tm]] les 3 premiers films de Mon classement ; la tâche ajoute pp/bb (plusieurs affiches et fonds) dans affiches/<slug>. */
const AFF={};
const affOk=id=>typeof id==="string"&&/^[A-Za-z0-9_-]{8,64}$/.test(id);
function affP(slug){const a=AFF[slug];return a&&affOk(a.p)?blobUrl(a.p):affCat(slug,185);} /* v113 : vignette w185 (les grandes images passent par affB) */
function affPP(slug){const a=AFF[slug];return a&&Array.isArray(a.pp)?a.pp.filter(affOk).slice(0,6).map(x=>blobUrl(x)):[];}
function affBB(slug){const a=AFF[slug];return a&&Array.isArray(a.bb)?a.bb.filter(affOk).slice(0,6).map(x=>blobUrl(x)):[];}
function affB(slug){const a=AFF[slug];return a&&affOk(a.b)?blobUrl(a.b):(a&&affOk(a.p)?blobUrl(a.p):affCat(slug,500));}
DBREADY.push(db=>{
  let affSig="";
  try{db.collection("affiches").onSnapshot(snap=>{
    Object.keys(AFF).forEach(k=>delete AFF[k]);
    snap.docs.forEach(d=>{const x=d.data();if(x&&!x.none)AFF[d.id]=x;});
    // v106 : on ne redessine que si les affiches ont changé, et sans revenir en haut de la page
    const sig=JSON.stringify(AFF);if(sig===affSig)return;affSig=sig;
    if(/^#(films|jfilm-|journal-avoir|profil)/.test(location.hash))softRoute();
    else if(document.getElementById("hm-r-act")&&typeof hmActFill==="function")hmActFill(); /* v116b : affiches de « Ton activité récente » */
  },e=>console.warn("Affiches",e));}catch(e){console.warn(e);}
  setTimeout(affSync,8000);
});
let affT=0;
function affSyncSoon(){clearTimeout(affT);affT=setTimeout(affSync,5000);}
async function affSync(){
  if(!DB||!UID||typeof JOURNAL==="undefined")return;
  const m=new Map();
  const add=(t,a,tm,sl)=>{if(!t||findFilmByTitle(t,a))return;const s=sl||jslug(t,a);if(s.length<=190&&/^[a-z0-9-]+$/.test(s)&&!m.has(s))m.set(s,tm?[s,String(t).slice(0,150),+a||0,+tm]:[s,String(t).slice(0,150),+a||0]);};
  JOURNAL.entries.forEach(e=>{if(!e.fid)add(e.t,e.a);});
  JOURNAL.watch.forEach(w=>{if(w)add(w.t,w.a);});
  if(typeof rkAffWanted==="function")rkAffWanted().forEach(x=>{if(!AFF[x[0]])add(x[1],x[2],x[3],x[0]);});
  const f=Array.from(m.values()).slice(0,2000);
  const t3=typeof RK!=="undefined"?RK.items.slice(0,3).filter(x=>!(AFF[x.k]&&Array.isArray(AFF[x.k].pp))).map(x=>{const fi=x.fid&&typeof filmById==="function"?filmById(x.fid):null,tm=x.tm||(fi&&TMDB[fi.id]&&TMDB[fi.id].id)||0;return [x.k,String(x.t).slice(0,150),+x.a||0,+tm||0];}).filter(x=>/^[a-z0-9-]{1,190}$/.test(x[0])):[];
  const sig=t3.map(x=>x[0]).join("|")+":"+f.length+":"+f.map(x=>x[0]).join("|").length+":"+f.map(x=>x[0]).sort().join("|").split("").reduce((h,c)=>(h*31+c.charCodeAt(0))|0,0);
  const k="bobine-aff-"+UID;
  try{if(localStorage.getItem(k)===sig)return;}catch(e){}
  try{await DB.doc("demandes/"+UID).set({f:f,t3:t3,maj:new Date().toISOString()});try{localStorage.setItem(k,sig);}catch(e){}}catch(e){console.warn("Demandes d’affiches",e);}
}

/* v112b : sans affiche de la tâche quotidienne (copie GitHub), affiche TMDB du catalogue retrouvée par titre et année */
let AFFCAT_ASK=false;
function affCat(slug,taille){
  if(typeof catByTitle!=="function"||typeof JOURNAL==="undefined")return null;
  /* v113 : le grand catalogue (plusieurs Mo) ne se charge pas à l'ouverture de l'accueil : seulement sur les autres pages */
  if(typeof CAT!=="undefined"&&!CAT.ti){if(!AFFCAT_ASK&&!/^#?(accueil|\?.*)?$/.test(location.hash)){AFFCAT_ASK=true;catLoad(()=>{if(typeof softRoute==="function")softRoute();});}return null;}
  const e=(JOURNAL.entries||[]).find(x=>!x.fid&&typeof jslug==="function"&&jslug(x.t,x.a)===slug);if(!e)return null;
  const o=catByTitle(e.t,e.a);return o&&o.pp?catImg(o.pp,taille):null;
}
