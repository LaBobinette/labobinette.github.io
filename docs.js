/* Rubrique « Documentaires » (v109) : route #documentaires. Chargé après film.js ; FILMS, poster(), journalFor() servent seulement au rendu. */
const DOC_FAM=[["palmares","Palmarès : Oscars, Palmes, Ours"],["auteurs","Grands auteurs"],["histoire","Histoire et société"],["nature","Nature et planète"],
  ["musique","Musique et arts"],["sport","Sport"],["cinema","Le cinéma sur le cinéma"],["portraits","Portraits et vies ordinaires"],["enquetes","Enquêtes"]];
function docIsDoc(f){return !!f&&/documentaire/i.test(f.g||"");}
function docFamOf(f){const k=f.df;return DOC_FAM.some(x=>x[0]===k)?k:"auteurs";}
/* regroupe les documentaires par famille, triés par année puis titre ; une famille vide n'apparaît pas */
function docGroups(list){
  const by={};DOC_FAM.forEach(x=>{by[x[0]]=[];});
  (list||[]).filter(docIsDoc).forEach(f=>by[docFamOf(f)].push(f));
  return DOC_FAM.map(x=>({k:x[0],t:x[1],films:by[x[0]].sort((a,b)=>(a.a||0)-(b.a||0)||String(a.t).localeCompare(String(b.t),"fr"))})).filter(g=>g.films.length);
}
function docSeen(f){try{return !!(typeof journalFor==="function"&&journalFor(f).length);}catch(e){return false;}}
function docSeenCount(){return FILMS.filter(f=>docIsDoc(f)&&docSeen(f)).length;}
function docIntro(f){const i=Array.isArray(f.i)?f.i[0]:f.i;return i?String(i):"";}
function docMobile(){return !!(window.matchMedia&&matchMedia("(max-width:640px)").matches);}
function docStore(k,v){try{if(v===undefined)return sessionStorage.getItem("docs-"+k);sessionStorage.setItem("docs-"+k,v);}catch(e){}return null;}
function docCard(f){
  const seen=docSeen(f),intro=docIntro(f);
  return '<div class="docs-card"><div class="po-wrap'+(seen?" seen":"")+'">'+poster(f)+(seen?'<span class="po-seen">Vu</span>':'')+'</div>'+
    '<b class="docs-t">'+esc(f.t)+'</b><small class="docs-y">'+(f.r?esc(f.r)+' · ':'')+(f.a||'')+'</small>'+
    (intro?'<p class="docs-i">'+esc(intro)+'</p>':'')+'</div>';
}
function viewDocs(){
  setTab("cineclub");
  const gs=docGroups(FILMS),mob=docMobile(),n=gs.reduce((s,g)=>s+g.films.length,0);
  const chips=gs.map(g=>'<button type="button" class="docs-chip" data-act="docs-go" data-fam="'+g.k+'">'+esc(g.t)+' <span class="docs-n">'+g.films.length+'</span></button>').join("");
  const secs=gs.map((g,ix)=>{
    const row='<div class="docs-row">'+g.films.map(docCard).join("")+'</div>';
    if(!mob)return '<section class="docs-fam" id="docs-'+g.k+'"><h2 class="docs-h">'+esc(g.t)+' <span class="docs-n">'+g.films.length+'</span></h2>'+row+'</section>';
    const st=docStore("open-"+g.k),open=st===null?ix===0:st==="1";
    return '<details class="docs-fam" id="docs-'+g.k+'" data-fam="'+g.k+'"'+(open?" open":"")+'><summary class="docs-h">'+esc(g.t)+' <span class="docs-n">'+g.films.length+'</span></summary>'+row+'</details>';
  }).join("");
  app().innerHTML='<div class="docs"><div class="row"><a class="back" href="#cineclub">← Ciné-club</a></div>'+
    '<header class="docs-head"><h1>Documentaires</h1><p class="lede">Le réel comme matière de cinéma : grands auteurs, histoire, nature, musique, portraits et enquêtes.<br>Choisis une famille, ou parcours les palmarès et les films les plus récompensés.</p>'+
    (n?'<p class="docs-all"><a href="#?g=doc">Tous les documentaires dans la liste filtrée →</a></p>':'')+'</header>'+
    (n?'<nav class="docs-nav" aria-label="Familles de documentaires">'+chips+'</nav>'+secs:'<p class="note">Aucun documentaire n’est encore dans la base.</p>')+'</div>';
}
ROUTES.documentaires=viewDocs;
ACTS["docs-go"]=el=>{
  const k=el.dataset.fam,t=document.getElementById("docs-"+k);if(!t)return;
  if(t.tagName==="DETAILS"){t.open=true;docStore("open-"+k,"1");}
  t.scrollIntoView({behavior:"smooth",block:"start"});
};
/* l'état ouvert/fermé des familles (téléphone) survit aux redessins */
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.classList&&d.classList.contains("docs-fam")&&d.dataset.fam)docStore("open-"+d.dataset.fam,d.open?"1":"0");},true);
/* passage téléphone <-> bureau : on redessine la page si elle est affichée */
if(window.matchMedia)try{matchMedia("(max-width:640px)").addEventListener("change",()=>{if(location.hash==="#documentaires")viewDocs();});}catch(e){}
