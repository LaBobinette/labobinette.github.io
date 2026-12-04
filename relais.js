/* v111 (F) : relais Cloudflare (cloudflare/), copie publique seulement.
   - Projectionniste : sans Claude, SAMPLE devient un appel au relais (Workers AI) ; s'il ne répond pas,
     on retombe sur pjLocal (fiches du site), comme avant.
   - Letterboxd : inscription / désinscription du pseudo depuis le site (S25) ; le relais quotidien de bobine-releve lit la liste.
   Sur claude.ai : rien ne change. */
const RELAIS_ACTIF=false; /* passer à true une fois le Worker déployé (npx wrangler deploy dans cloudflare/) */
const RELAIS_URL=RELAIS_ACTIF&&typeof PUBLIC_COPY!=="undefined"&&PUBLIC_COPY?"https://bobine.labobinette.workers.dev":null;
/* le relais n'est utilisé que s'il répond (déployé) : sinon le site garde son comportement d'avant */
let RELAIS_OK=null;
function relaisSonde(){if(!RELAIS_URL)return Promise.resolve(false);if(RELAIS_OK)return RELAIS_OK;RELAIS_OK=fetch(RELAIS_URL+"/sante",{cache:"no-store"}).then(r=>r.ok).catch(()=>false).then(ok=>{RELAIS_OK=Promise.resolve(ok);RELAIS_PRET=ok;if(ok&&typeof softRoute==="function"&&/journal-lb/.test(location.hash))softRoute();return ok;});return RELAIS_OK;}
let RELAIS_PRET=false;
async function relaisPost(chemin,corps,signal){
  const r=await fetch(RELAIS_URL+chemin,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(corps),signal});
  let j={};try{j=await r.json();}catch(e){}
  if(!r.ok)throw Object.assign(new Error(j.erreur||("HTTP "+r.status)),{statut:r.status,code:j.code});
  return j;
}
/* même interface que claude.use("sample") : SAMPLE(input,{signal,onText}) → {text,truncated} */
async function relaisSample(input,opt){
  opt=opt||{};
  const last=input[input.length-1]||{},txt=String(last.content||"");
  const m=txt.match(/\n\nQuestion : ([\s\S]*)$/);
  const q=(m?m[1]:txt).slice(0,500),ctx=(m?txt.slice(0,m.index):"").slice(0,4000);
  const hist=input.slice(1,-1).filter(x=>x&&x.content).slice(-4).map(x=>({role:x.role,content:String(x.content).slice(0,1200)}));
  try{
    const j=await relaisPost("/ia",{q,ctx,hist},opt.signal);
    const text=String(j.text||"").trim();
    if(opt.onText)opt.onText({text});
    return {text,truncated:false};
  }catch(e){
    if(e&&e.name==="AbortError")throw {code:"cancelled"};
    if(e&&e.statut===429)throw {code:"rate_limited",text:"Le projecteur a beaucoup tourné aujourd’hui : reviens demain, ou pose ta question aux fiches du site."};
    throw {code:"not_granted"}; /* relais muet : repli sur les fiches du site (projo.js) */
  }
}
relaisSample.relais=true;
if(RELAIS_URL&&typeof connectSample==="function"){
  const _cs=connectSample;
  connectSample=async function(){
    try{await _cs();}catch(e){}
    if(!SAMPLE&&await relaisSonde()){SAMPLE=relaisSample;const fab=document.getElementById("fab");if(fab)fab.hidden=false;}
  };
}
/* Letterboxd : inscription du pseudo (le pseudo et les ~50 dernières entrées du flux public deviennent visibles dans seances/lbx.json) */
const LBX_TOK="bobine-lbx-relais";
function lbxRelaisEtat(){try{return JSON.parse(localStorage.getItem(LBX_TOK)||"null");}catch(e){return null;}}
function lbxRelaisHTML(){
  if(!RELAIS_URL)return "";
  if(!RELAIS_PRET){relaisSonde();return "";}
  const e=lbxRelaisEtat();
  return '<div class="lbx-relais"><p class="note"><strong>Inscription au relais quotidien</strong> : '+(e&&e.p?'ton pseudo <b>'+esc(e.p)+'</b> est inscrit depuis le '+esc(frDate(e.d))+'. Le prochain passage du matin lira ton flux. <button class="mini" data-act="lbx-desinscrire">Me désinscrire</button>':'inscris ton pseudo pour que le relais lise ton flux public chaque matin. En t’inscrivant, ton pseudo et tes ~50 dernières entrées publiques (titre, année, date, note, cœur) seront visibles dans un fichier public. <button class="mini" data-act="lbx-inscrire">M’inscrire au relais</button>')+'</p></div>';
}
ACTS["lbx-inscrire"]=async el=>{
  const inp=document.getElementById("lbx-in"),p=String(inp&&inp.value||S.prefs.lbx||"").trim().toLowerCase();
  if(!/^[a-z0-9_]{2,40}$/.test(p)){toast("Indique d’abord ton pseudo Letterboxd (lettres, chiffres, _).");return;}
  if(!confirm("Inscrire « "+p+" » ? Ton pseudo et tes dernières entrées publiques Letterboxd seront visibles dans un fichier public."))return;
  el.disabled=true;
  try{const j=await relaisPost("/lbx",{pseudo:p});localStorage.setItem(LBX_TOK,JSON.stringify({p:j.pseudo,t:j.token,d:new Date().toISOString().slice(0,10)}));toast("Inscrit : le relais lira ton flux demain matin.");}
  catch(e){toast(e.statut===409?"Ce pseudo est déjà inscrit.":e.statut===404?"Pseudo introuvable sur Letterboxd.":e.statut===429?"Trop d’essais aujourd’hui : réessaie demain.":"Le relais ne répond pas : réessaie plus tard.");}
  softRouteNow();
};
ACTS["lbx-desinscrire"]=async el=>{
  const e=lbxRelaisEtat();if(!e||!e.p)return;
  if(!confirm("Retirer « "+e.p+" » de la liste du relais ?"))return;
  el.disabled=true;
  try{await relaisPost("/lbx/retirer",{pseudo:e.p,token:e.t});localStorage.removeItem(LBX_TOK);toast("Désinscrit. Le fichier public sera mis à jour au prochain passage.");}
  catch(x){toast(x.statut===403?"Cette inscription a été faite depuis un autre appareil.":"Le relais ne répond pas : réessaie plus tard.");}
  softRouteNow();
};
