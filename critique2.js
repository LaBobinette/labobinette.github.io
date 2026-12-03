"use strict";
/* ===================== Critique v2 : une fiche unique par film (presse · voix · vidéos) =====================
   Remplace viewCritFilm (#critique-f-<id>) par une fiche en 3 blocs avec sommaire d’ancres et compteurs.
   Ancre de bloc : #critique-f-<id>?b=presse|voix|videos (défilement après rendu).
   Réutilise les aides de critique.js (cNote, cStars, cVids, vItem, cChannels, ESSAIS, cLinksSec…). Jamais le texte des critiques. */
function c2Href(key,b){return "#critique-f-"+encodeURIComponent(key)+(b?"?b="+b:"");}
function c2Scroll(b,smooth){
  if(!b)return;
  setTimeout(()=>{const el=document.getElementById("c2-"+b);if(el)el.scrollIntoView({behavior:smooth?"smooth":"auto",block:"start"});},80);
}
function c2Voix(F){
  const f=F.f,x=F.x||{},ess=(f&&ESSAIS[f.id])||[];
  const G2={t:cTitle(F),vo:x.vo||(f&&f.vo),en:f&&f.al,a:cYear(F),r:cDir(F),g:f?f.g:x.g,p:f?f.p:"",fid:f?f.id:null,aid:x.a,nv:cVids(F).length};
  const n=cChannels(G2).length+ess.length;
  let html=cLinksSec(G2).replace('<p class="eyebrow">Comprendre le film</p>','');
  html=html.replace('<section class="card clinks">','<div class="clinks c2-in">').replace(/<\/section>$/,'</div>');
  return {n:n,html:html};
}
function c2Presse(F,o,me,bob){
  const x=F.x||{},more=G.cAll===F.key,show=more?o:o.slice(0,14);
  let h='';
  if(me)h+='<p class="cme">Toi et la presse : tu lui as mis '+(me.r?stars(me.r):"un cœur sans note")+(me.like?' <span class="heart">♥</span>':'')+(me.r&&x.m!=null?' : '+cVerdict(me.r,x.m):'')+'</p>';
  if(x.n&&x.m!=null)h+='<p class="c2-moy"><span class="mono muted">Moyenne presse</span> '+cStars(Math.round(x.m*2)/2)+' <b>'+String(Math.round(x.m*10)/10).replace(".",",")+' sur 5</b> <span class="muted">· '+x.n+' critique'+(x.n>1?"s":"")+'</span></p>';
  if(bob)h+='<div class="ticket c2-bob"><p class="eyebrow">L’avis de la Bobine</p><p>'+esc(bob)+'</p></div>';
  else if(x.ov)h+='<div class="c2-bob"><p class="eyebrow">L’histoire</p><p>'+esc(x.ov)+'</p><p class="note">Résumé : TMDB.</p></div>';
  if(o.length){
    const hi=o[0],lo=o.filter(r=>r[1]!=null).slice(-1)[0];
    h+=(hi&&lo&&hi[1]-lo[1]>=2?'<p class="cdiv">Ça divise : de '+cStars(hi[1])+' pour '+esc(jrnInfo(hi[0]).n)+' à '+cStars(lo[1])+' pour '+esc(jrnInfo(lo[0]).n)+'.</p>':'')+
      '<ul class="cpress">'+show.map(r=>{const J=jrnInfo(r[0]);return '<li><div class="cp-h"><a href="#critique-journal-'+J.slug+'" class="cp-j">'+esc(J.n)+'</a>'+cStars(r[1])+'</div>'+
        (r[4]?'<p class="cp-v">'+esc(r[4])+'</p>':'')+'<p class="cp-m mono muted">'+(r[2]?esc(r[2]):'')+(r[3]?(r[2]?' · ':'')+'<a href="'+esc(r[3])+'" target="_blank" rel="noopener">Lire la critique ↗</a>':'')+'</p></li>';}).join("")+'</ul>'+
      (o.length>show.length?'<button class="btn" data-act="c-all" data-k="'+esc(F.key)+'">Voir les '+o.length+' critiques</button>':'');
  }else h+='<p class="muted c2-vide">'+(F.sortie?"Les journaux publient leurs critiques le mercredi de la sortie : reviens à ce moment-là.":"Pas de revue de presse relevée pour ce film.")+'</p>';
  return h;
}
function c2Videos(F){
  const L=cVids(F);
  if(!L.length)return {n:0,html:'<p class="muted c2-vide">Pas encore de vidéo repérée pour ce film. Les recherches dans les chaînes du bloc Voix peuvent en trouver.</p>'};
  return {n:L.length,html:'<ul class="cvidl">'+L.map(x=>vItem(x)).join("")+'</ul>'+cPlFilm(F)+'<p class="note">Critiques et analyses choisies dans des chaînes reconnues, via l’API officielle de YouTube (titre, chaîne, durée, vues, date). Le lecteur ne se charge que si tu cliques.</p>'};
}
function viewCritFilm2(m){
  if(!CRIT.d)return cWait("critique","La critique");
  setTab("critique");vidsLoad();
  const raw=String(m[1]),qi=raw.indexOf("?"),qs=qi<0?"":raw.slice(qi+1),bm=/(?:^|&)b=(presse|voix|videos)(?:&|$)/.exec(qs);
  let key;try{key=decodeURIComponent(qi<0?raw:raw.slice(0,qi));}catch(e){key=raw;}
  const F=critFilm(key);if(!F){location.hash="critique";return;}
  const x=F.x||{o:[]},f=F.f,M=cMine(),me=cSeen(M,F),bob=CRIT.d.b[f?f.id:""];
  const o=(x.o||[]).slice().sort((a,b)=>(b[1]==null?-1:b[1])-(a[1]==null?-1:a[1]));
  const bg=x.b||(f&&TMDB[f.id]&&TMDB[f.id].b)||"";
  const t=cTitle(F),y=cYear(F);
  const want=bm?bm[1]:(G.c2Stay||"");G.c2Stay="";
  let h='<section class="chero"'+(bg?' style="--cbg:url(\''+esc(bg)+'\')"':'')+'><div class="chero-in">'+cPoster(F)+'<div class="chero-tx"><p class="eyebrow">'+(F.sortie?(x.rep?"Reprise · ":"")+"Sortie du "+frDate(F.w):"Film culte")+'</p><h1>'+esc(t)+'</h1>'+(x.vo||f&&f.vo&&f.vo!==f.t?'<p class="fh-vo">'+esc(x.vo||f.vo)+'</p>':'')+
    '<p class="mono">'+[y,cDir(F),f?f.g:x.g,x.d?Math.floor(x.d/60)+" h "+pad(x.d%60):(f?Math.floor(f.d/60)+" h "+pad(f.d%60):"")].filter(Boolean).map(esc).join(" · ")+'</p>'+
    '<div class="chero-n">'+cNote(x.m,x.n,1)+(x.n?'<div class="chero-d">'+cDist(o)+'</div>':'')+(typeof spBlock==="function"?spBlock(x.a):"")+'</div>'+
    '<div class="row">'+(f?'<a class="btn" href="#film-'+f.id+'">La fiche du film</a>':'')+watchBtn(t,y)+(F.sortie&&!x.rep&&typeof baLink==="function"?baLink({t:t}):'')+(F.sortie?'<a class="mini light" href="#cinemas">Séances</a>':'')+(x.a&&x.n?'<a class="mini light" href="https://www.allocine.fr/film/fichefilm-'+(+x.a)+'/critiques/presse/" target="_blank" rel="noopener">AlloCiné ↗</a>':'')+'</div></div></div></section>';
  const V=c2Voix(F),VD=c2Videos(F);
  const cnt={presse:o.length?o.length+" titre"+(o.length>1?"s":""):(bob?"avis Bobine":"–"),voix:V.n+" voix",videos:VD.n?VD.n+" vidéo"+(VD.n>1?"s":""):"0 vidéo"};
  h+='<nav class="c2-som" aria-label="Sur cette fiche">'+[["presse","Presse"],["voix","Voix"],["videos","Vidéos"]].map(b=>'<button type="button" data-act="c2-go" data-b="'+b[0]+'">'+b[1]+' <small class="mono">'+esc(cnt[b[0]])+'</small></button>').join("")+'</nav>';
  h+='<section class="card c2-sec" id="c2-presse"><div class="ch-h"><p class="eyebrow">Presse</p><span class="muted mono">'+esc(cnt.presse)+'</span></div>'+c2Presse(F,o,me,bob)+'</section>';
  h+='<section class="card c2-sec" id="c2-voix"><div class="ch-h"><p class="eyebrow">Voix indépendantes</p><span class="muted mono">'+esc(cnt.voix)+'</span></div>'+V.html+'</section>';
  h+='<section class="card c2-sec cvids" id="c2-videos"><div class="ch-h"><p class="eyebrow">Les vidéos</p><span class="muted mono">'+esc(cnt.videos)+'</span></div>'+VD.html+'</section>';
  h+='<div class="row"><a class="back" href="#'+(F.sortie?"critique-sorties-"+F.w:"critique-pour-toi")+'">← '+(F.sortie?"Les sorties":"Pour toi")+'</a></div>';
  app().innerHTML=h+cSrc();
  c2Scroll(want,false);
}
ACTS["c2-go"]=el=>{c2Scroll(el.dataset.b,true);};
(()=>{const old=ACTS["c-all"];ACTS["c-all"]=el=>{G.c2Stay="presse";old(el);};})();

/* ---------- carte sur la fiche film : liens vers les blocs de la fiche unique ---------- */
const critCardV1=critCard;
critCard=function(f){
  const h=critCardV1(f);if(!h)return h;
  const c=critOf(f),nv=cVids({f:f}).length;
  const a=(b,l)=>'<a class="mini" href="'+c2Href(f.id,b)+'">'+l+'</a>';
  return h.replace(/<div class="row">(?:(?!<div class="row">).)*<\/div><\/section>$/,'<div class="row"><a class="btn" href="'+c2Href(f.id)+'">La fiche critique complète</a>'+(c&&c.n?a("presse","Presse ("+c.n+")"):"")+a("voix","Voix")+a("videos","Vidéos"+(nv?" ("+nv+")":""))+'</div></section>');
};

/* ---------- liste Vidéos et analyses : lien vers le bloc le plus utile ---------- */
const viewCritVideosV1=viewCritVideos;
viewCritVideos=function(){
  viewCritVideosV1.apply(this,arguments);
  document.querySelectorAll("a.cvl").forEach(a=>{const k=decodeURIComponent((a.getAttribute("href")||"").replace(/^#critique-f-/,"").split("?")[0]);const f=filmById(k);if(!f)return;a.href=c2Href(k,cVids({f:f}).length?"videos":"voix");});
};
ROUTES["critique-videos"]=()=>viewCritVideos();

/* ---------- pattern de la fiche ---------- */
const c2P=PATTERNS.find(p=>String(p.re)===String(/^critique-f-(.+)$/));
if(c2P)c2P.fn=viewCritFilm2;else PATTERNS.push({re:/^critique-f-(.+)$/,fn:viewCritFilm2});
viewCritFilm=viewCritFilm2;
