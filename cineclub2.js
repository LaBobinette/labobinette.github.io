/* ===================== Ciné-club, suite (v110) =====================
   S12 leçon du jour · S15 quiz de séance · S16 cycle du mois.
   Chargé APRÈS parcours.js : il enveloppe viewAccueil, viewJour et viewTechnique sans toucher à core.js.
   État dans S.read (clés : l-AAAA-MM-JJ, sq-N-AAAA-MM-JJ, sqx-N) : déjà fusionné entre appareils. */
function cc2Hash(s){let h=5381;s=String(s);for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h;}

/* ---------- S12 : leçon du jour ---------- */
function leconJour(){
  if(typeof TECHS==="undefined"||!TECHS.length)return null;
  return TECHS[cc2Hash("lecon|"+todayStr())%TECHS.length];
}
function cc2Phrases(t,n){
  const txt=(t.texte||[]).join(" "),m=txt.match(/[^.!?…]+[.!?…]+(\s|$)/g)||[txt];
  return m.slice(0,n).join("").trim();
}
function cc2LeconLue(){
  const k="l-"+todayStr();
  if(S.read[k])return false;
  S.read[k]=true;gain(3);save();
  if(typeof toast==="function")toast("Leçon du jour lue : +3 XP");
  return true;
}
function cc2LeconHTML(){
  const t=leconJour();if(!t)return "";
  const lue=!!S.read["l-"+todayStr()];
  let ex=null,fi=null;
  (t.exemples||[]).some(e=>{const f=findFilmByTitle(e.t,e.a);if(f){ex=e;fi=f;return true;}return false;});
  if(!ex&&t.exemples&&t.exemples[0])ex=t.exemples[0];
  return '<section class="card cc2-card cc2-lecon" aria-label="Leçon du jour"><div class="cc2-top"><p class="eyebrow">Leçon du jour · comment c’est fait</p>'+
    (lue?'<span class="pill ok">Lue ✓</span>':'')+'</div>'+
    '<h2 class="cc2-t">'+esc(t.titre)+'</h2><p>'+fmt(cc2Phrases(t,4))+'</p>'+
    (ex?'<p class="cc2-ex"><span class="muted">À voir : </span>'+(fi?'<a href="#film-'+fi.id+'"><em>'+esc(ex.t)+'</em></a>':'<em>'+esc(ex.t)+'</em>')+' <span class="muted">('+ex.a+')</span> · '+fmt(ex.d)+'</p>':'')+
    '<div class="row"><a class="btn primary" href="#technique-'+t.id+'">'+(lue?'Revoir la leçon':'Lire la leçon (+3 XP)')+'</a></div></section>'; /* v115 : plus de « Marquer comme lue » : ouvrir la leçon la marque lue (viewTechnique ci-dessous) */
}
ACTS["cc2-lue"]=()=>{cc2LeconLue();const c=document.querySelector("#app .cc2-lecon");if(c)c.outerHTML=cc2LeconHTML();};
(function(){
  const v0=viewTechnique;
  viewTechnique=function(id){
    v0.apply(this,arguments);
    try{const t=leconJour();if(t&&t.id===id)cc2LeconLue();}catch(e){}
  };
})();

/* ---------- S16 : cycle du mois ---------- */
function cycleMois(){
  if(typeof CYCLES==="undefined"||!CYCLES.length)return null;
  return CYCLES[cc2Hash("cycle|"+todayStr().slice(0,7))%CYCLES.length];
}
const MOIS_FR=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function cc2FilmVu(f,fi,i,c){
  if((S.cycles[c.id]||[]).includes(i))return true;
  if(fi&&typeof JOURNAL!=="undefined"&&JOURNAL.entries&&JOURNAL.entries.some(e=>e.fid===fi.id))return true;
  return false;
}
function cc2CycleHTML(){
  const c=cycleMois();if(!c)return "";
  const rows=c.films.map((f,i)=>{const fi=findFilmByTitle(f.t,f.a);return {f:f,fi:fi,vu:cc2FilmVu(f,fi,i,c)};});
  const n=rows.filter(r=>r.vu).length,tot=rows.length,m=+todayStr().slice(5,7)-1;
  const pos=rows.filter(r=>r.fi).slice(0,6).map(r=>poster(r.fi)).join("");
  return '<section class="card cc2-card cc2-cycle" aria-label="Cycle du mois"><div class="cc2-top"><p class="eyebrow">Cycle du mois · '+MOIS_FR[m]+'</p><span class="mono muted">'+n+' / '+tot+' vus</span></div>'+
    '<h2 class="cc2-t">'+esc(c.titre)+'</h2><p>'+fmt(c.accroche)+'</p>'+
    (pos?'<div class="cc2-posters">'+pos+'</div>':'')+
    '<span class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+tot+'" aria-valuenow="'+n+'"><i style="width:'+Math.round(n/Math.max(1,tot)*100)+'%"></i></span>'+
    '<div class="row"><a class="btn primary" href="#cycle-'+c.id+'">'+(n?'Continuer le cycle':'Ouvrir le cycle')+'</a></div></section>';
}

/* enveloppe du hub : cycle du mois en haut, puis leçon du jour, avant les cartes de rubriques */
(function(){
  const v=viewAccueil;
  viewAccueil=function(){
    v.apply(this,arguments);
    try{
      const html='<div class="cc2-wrap">'+cc2CycleHTML()+cc2LeconHTML()+'</div>',sec=document.querySelector("#app .cc-sec");
      if(sec)sec.insertAdjacentHTML("beforebegin",html);else app().insertAdjacentHTML("beforeend",html);
    }catch(e){console.warn("Ciné-club",e);}
  };
  ROUTES.cineclub=viewAccueil;ROUTES.aujourdhui=viewAccueil;ROUTES.apprendre=viewAccueil;
})();

/* ---------- S15 : quiz de séance (3 questions tirées des données) ---------- */
let SQ={n:0,qs:[],i:0,ok:0,done:false};
function cc2UniqPush(arr,v,seen){const k=norm(String(v));if(!k||seen.has(k))return;seen.add(k);arr.push(v);}
function cc2SqBuild(n){
  const d=PROG[n-1];if(!d||!d.film)return [];
  const fd=d.film,f0=findFilmByTitle(fd.titre,fd.annee)||null;
  const ref={t:fd.titre,a:+fd.annee,p:f0&&f0.p,g:f0&&f0.g};
  const prox=qzProche(ref,FILMS,14);
  const qs=[];
  /* 1. année de sortie */
  {const seen=new Set([String(fd.annee)]),dec=[];
   prox.forEach(c=>cc2UniqPush(dec,c.a,seen));
   [-3,3,-6,6,-9].forEach(k=>{if(dec.length<3)cc2UniqPush(dec,fd.annee+k,seen);});
   qs.push({q:"En quelle année est sorti *"+plain(fd.titre)+"* ?",o:[String(fd.annee)].concat(dec.slice(0,3).map(String)),
     why:"« "+plain(fd.titre)+" » est sorti en "+fd.annee+", réalisé par "+fd.real+"."});}
  /* 2. réalisateur */
  {const seen=new Set([norm(fd.real)]),dec=[];
   prox.forEach(c=>cc2UniqPush(dec,c.r,seen));
   shuffle(FILMS.filter(c=>c.r)).slice(0,30).forEach(c=>{if(dec.length<3)cc2UniqPush(dec,c.r,seen);});
   qs.push({q:"Qui a réalisé *"+plain(fd.titre)+"* ?",o:[fd.real].concat(dec.slice(0,3)),
     why:"« "+plain(fd.titre)+" » ("+fd.annee+") est réalisé par "+fd.real+". "+plain(fd.pourquoi||"").split(/(?<=[.!?])\s/)[0]});}
  /* 3. notion de la séance : le mot du jour */
  if(d.mot&&d.mot.terme){
    const seen=new Set([norm(plain(d.mot.terme))]),dec=[];
    const autres=PROG.filter(x=>x!==d&&x.mot&&x.mot.terme);
    shuffle(autres.filter(x=>x.module===d.module)).concat(shuffle(autres.filter(x=>x.module!==d.module))).forEach(x=>{if(dec.length<3)cc2UniqPush(dec,plain(x.mot.terme),seen);});
    const def=plain(d.mot.def||""),direct=norm(def).includes(norm(plain(d.mot.terme)));
    qs.push({q:direct?"Quel est le mot du jour de la séance *"+plain(d.titre)+"* ?":"Quel terme se définit ainsi : « "+def+" » ?",
      o:[plain(d.mot.terme)].concat(dec.slice(0,3)),why:"C’est le mot du jour de la séance « "+plain(d.titre)+" »."});
  }
  return qs.filter(q=>q.o.length===4).slice(0,3);
}
function cc2SqKey(n){return "sq-"+n+"-"+todayStr();}
function cc2SqDraw(){
  const box=document.getElementById("sq-box");if(!box)return;
  const n=SQ.n,prev=S.read[cc2SqKey(n)];
  if(SQ.done||(prev&&!SQ.qs.length)){
    const sc=SQ.done?SQ.ok+"/"+SQ.qs.length:String(prev);
    box.innerHTML='<p class="eyebrow">Quiz de séance</p><h2 class="cc2-t">Score du jour : '+esc(sc)+'</h2><p class="muted" style="margin:0">Mémorisé pour aujourd’hui. Les questions viennent de la fiche de la séance.</p>'+
      '<div class="row"><button class="btn ghost" data-act="sq-redo">Refaire le quiz</button></div>';
    return;
  }
  if(!SQ.qs.length){box.innerHTML='<p class="eyebrow">Quiz de séance</p><p class="muted" style="margin:0">Pas assez de données pour ce quiz.</p>';return;}
  const q=SQ.qs[SQ.i],ans=q.picked!=null;
  box.innerHTML='<p class="eyebrow">Quiz de séance · question '+(SQ.i+1)+' / '+SQ.qs.length+'</p><p class="qtext">'+fmt(q.q)+'</p>'+
    '<div class="opts" role="group" aria-label="Réponses">'+q.opts.map((o,k)=>'<button class="opt'+(ans?(o===q.o[0]?" right":(k===q.picked?" wrong":"")):"")+'" data-act="sq-pick" data-k="'+k+'"'+(ans?" disabled":"")+'><span class="k">'+"ABCD"[k]+'</span><span>'+fmt(o)+'</span></button>').join("")+'</div>'+
    (ans?'<p class="fb '+(q.opts[q.picked]===q.o[0]?"ok":"ko")+'"><b>Réponse : '+fmt(q.o[0])+'.</b> '+fmt(q.why)+'</p><div class="row"><button class="btn primary" data-act="sq-next">'+(SQ.i===SQ.qs.length-1?"Voir mon score":"Question suivante")+'</button></div>':'');
}
function cc2SqStart(n){
  SQ={n:n,qs:cc2SqBuild(n).map(q=>Object.assign({},q,{opts:shuffle(q.o.slice()),picked:null})),i:0,ok:0,done:false};
  cc2SqDraw();
}
ACTS["sq-redo"]=()=>{cc2SqStart(SQ.n);};
ACTS["sq-pick"]=el=>{const q=SQ.qs[SQ.i];if(!q||q.picked!=null)return;q.picked=+el.dataset.k;if(q.opts[q.picked]===q.o[0])SQ.ok++;cc2SqDraw();};
ACTS["sq-next"]=()=>{
  if(SQ.i<SQ.qs.length-1){SQ.i++;cc2SqDraw();return;}
  SQ.done=true;S.read[cc2SqKey(SQ.n)]=SQ.ok+"/"+SQ.qs.length;
  if(!S.read["sqx-"+SQ.n]&&SQ.ok){S.read["sqx-"+SQ.n]=true;gain(SQ.ok*2);}
  save();cc2SqDraw();
};
(function(){
  const v=viewJour;
  viewJour=function(n){
    v.apply(this,arguments);
    try{
      const q=document.getElementById("quiz");if(!q||!PROG[n-1])return;
      q.insertAdjacentHTML("afterend",'<section class="card cc2-card cc2-sq" id="sq-box" aria-live="polite"></section>');
      SQ={n:n,qs:[],i:0,ok:0,done:false};
      if(S.read[cc2SqKey(n)])cc2SqDraw();else cc2SqStart(n);
    }catch(e){console.warn("Quiz de séance",e);}
  };
})();
