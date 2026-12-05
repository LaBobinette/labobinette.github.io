/* ===================== Fiches des cinéastes enrichies (v102) =====================
   Portrait avec crédit, citation sourcée, vidéo YouTube chargée seulement au clic (youtube-nocookie),
   filmographie reliée aux fiches du site. Les données viennent de cineastes.json (filmo, citation, video). */
function cnFilmo(c){
  if(!c.filmo||!c.filmo.length)return "";
  const li=c.filmo.map(f=>{const fi=findFilmByTitle(f.t,f.a);
    return '<li>'+(fi?'<a href="#film-'+fi.id+'"><em>'+esc(f.t)+'</em></a>':'<em>'+esc(f.t)+'</em>')+' <span class="muted">'+(f.a||"")+'</span></li>';}).join("");
  return '<section class="card cn-filmo"><p class="eyebrow">Filmographie choisie</p><ol class="cn-fl">'+li+'</ol><p class="note">Les titres soulignés ont une fiche sur le site.</p></section>';
}
function cnVideo(c){
  const v=c.video;if(!v||!/^[\w-]{6,20}$/.test(v.id))return "";
  return '<section class="card cn-vid"><p class="eyebrow">En vidéo</p>'+
    '<button class="cn-play" data-act="cn-play" data-v="'+v.id+'" aria-label="Lire la vidéo : '+esc(v.titre)+'"><span class="cn-pl-i" aria-hidden="true">▶</span><span><b>'+esc(v.titre)+'</b><br><span class="muted">'+esc(v.chaine||"YouTube")+(v.duree?' · '+esc(v.duree):'')+'</span></span></button>'+
    '<p class="note">La vidéo est chargée depuis YouTube seulement quand tu cliques. <a href="https://www.youtube.com/watch?v='+v.id+'" target="_blank" rel="noopener">Ouvrir sur YouTube ↗</a></p></section>';
}
ACTS["cn-play"]=el=>{
  const id=el.dataset.v;if(!/^[\w-]{6,20}$/.test(id))return;
  const w=document.createElement("div");w.className="cn-frame";
  w.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0" title="Vidéo YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
  el.replaceWith(w);
};
(function(){
  const v0=viewCineaste;
  viewCineaste=function(id){
    v0.apply(this,arguments);
    const c=CINEASTES.find(x=>x.id===id);if(!c)return;
    const h=document.querySelector("#app .fiche-h");
    if(h&&c.ph){h.classList.add("cn-h");h.insertAdjacentHTML("afterbegin",'<figure class="cn-ph"><img loading="lazy" decoding="async" src="'+esc(c.ph)+'" alt="Portrait de '+esc(c.nom)+'" loading="lazy" decoding="async"><figcaption>Photo : '+esc(c.phc||"TMDB")+'</figcaption></figure>');}
    const pr=document.querySelector("#app .fiche .prose");
    if(pr&&c.citation&&c.citation.txt)pr.insertAdjacentHTML("beforebegin",'<blockquote class="cn-q"><p>« '+fmt(c.citation.txt)+' »</p>'+(c.citation.src?'<cite>'+fmt(c.citation.src)+'</cite>':'')+'</blockquote>');
    const st=document.querySelector("#app .fiche ol.starts");
    const sec=st&&st.closest("section");
    if(sec)sec.insertAdjacentHTML("afterend",cnVideo(c)+cnFilmo(c));
  };
  /* la liste des cinéastes montre aussi les portraits */
  const l0=viewCineastes;
  viewCineastes=function(){
    l0.apply(this,arguments);
    document.querySelectorAll("#app .pcards .pcard").forEach(a=>{const id=(a.getAttribute("href")||"").replace("#cineaste-",""),c=CINEASTES.find(x=>x.id===id);
      if(c&&c.ph&&!a.querySelector(".pc-ph")){a.classList.add("has-ph");a.insertAdjacentHTML("afterbegin",'<img loading="lazy" decoding="async" class="pc-ph" src="'+esc(c.ph)+'" alt="" loading="lazy" decoding="async">');}});
  };
  ROUTES.cineastes=viewCineastes;
})();
