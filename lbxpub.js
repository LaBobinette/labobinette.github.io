/* v110 : Letterboxd automatique sur la copie publique (sans Firebase).
   Le relais GitHub (bobine-releve, lbx.yml) lit chaque jour le flux RSS public des pseudos inscrits
   et publie /seances/lbx.json = {maj,u:{pseudo:[{g,t,a,d,r,like}]}} (même forme que cine/lbx sur claude.ai).
   Ici : chargé au démarrage, rangé dans CINE.docs.lbx s'il n'y a rien d'autre, puis lbxSync (moncine.js) ajoute
   au journal les entrées absentes (dédoublonnage S.prefs.lbxg + jKey). Sur claude.ai : rien (la tâche du matin écrit cine/lbx). */
const LBXPUB_URL=typeof PUBLIC_COPY!=="undefined"&&PUBLIC_COPY?"/seances/lbx.json":null;
async function lbxPubLoad(){
  if(!LBXPUB_URL||typeof CINE==="undefined")return;
  try{
    const r=await fetch(LBXPUB_URL,{cache:"no-cache"});if(!r.ok)return;
    const j=await r.json();
    if(!j||typeof j!=="object"||!j.u||typeof j.u!=="object")return;
    const u={};
    Object.keys(j.u).slice(0,500).forEach(k=>{
      if(!/^[a-z0-9_]{1,40}$/.test(k)||!Array.isArray(j.u[k]))return;
      u[k]=j.u[k].slice(0,200).filter(x=>x&&typeof x==="object"&&typeof x.t==="string"&&x.g!=null)
        .map(x=>({g:String(x.g).slice(0,40),t:x.t.slice(0,200),a:+x.a||0,d:String(x.d||"").slice(0,10),r:+x.r||0,like:!!x.like}));
    });
    if(!CINE.docs.lbx||!CINE.docs.lbx.u)CINE.docs.lbx={maj:String(j.maj||"").slice(0,10),u};
    if(typeof lbxSync==="function")lbxSync();
  }catch(e){console.warn("Letterboxd public",e);}
}
if(LBXPUB_URL)setTimeout(lbxPubLoad,0);
