"use strict";
/* ===================== Apprendre et explorer ===================== */
const PAYS_INFO={
  francais:"Le pays des frères Lumière, de la Nouvelle Vague et de la cinéphilie, où le cinéma est défendu comme un art.",
  belge:"Petit pays, grands auteurs : de Chantal Akerman aux frères Dardenne.",
  hollywood:"L’usine à rêves, des studios de l’âge d’or aux blockbusters d’aujourd’hui.",
  canadien:"Un cinéma entre deux langues, révélé au monde par Denis Villeneuve et Xavier Dolan.",
  mexicain:"Un âge d’or dans les années 1940, puis trois cinéastes majeurs à Hollywood.",
  argentin:"Des polars brillants et un cinéma d’auteur né de la crise.",
  bresilien:"Du Cinema Novo aux favelas de La Cité de Dieu.",
  chilien:"Un cinéma marqué par la dictature de Pinochet, la mémoire et l’exil.",
  britannique:"Hitchcock, David Lean, les Monty Python et une tradition réaliste.",
  espagnol:"De Buñuel à Almodóvar, un cinéma qui aime provoquer.",
  italien:"Le néoréalisme, Fellini, Cinecittà et les westerns spaghetti.",
  allemand:"L’expressionnisme, puis le nouveau cinéma allemand de Herzog et Fassbinder.",
  scandinave:"Bergman, le Dogme 95 et des satires grinçantes.",
  russe:"Le berceau du montage, d’Eisenstein à Tarkovski.",
  iranien:"Un cinéma inventif qui contourne la censure par la poésie et le dispositif.",
  indien:"Le premier producteur de films au monde, dans plus de vingt langues.",
  chinois:"Opéra de Pékin, arts martiaux de Hong Kong et poésie de Wong Kar-wai.",
  japonais:"Kurosawa, Ozu, Mizoguchi, Miyazaki : l’un des plus grands cinémas du monde.",
  coreen:"Une renaissance spectaculaire, jusqu’à la Palme d’or et l’Oscar de Parasite.",
  africain:"De Sembène au FESPACO, jusqu’à la vague Nollywood.",
  asiese:"Thaïlande, Vietnam, Philippines, Indonésie : une nouvelle vague qui gagne les festivals, d’Apichatpong à Lav Diaz.",
  oceanie:"Des paysages immenses, de Mad Max au Seigneur des anneaux et à Jane Campion.",
  esteurope:"Pologne, Tchéquie, Hongrie, Roumanie, Balkans, pays baltes, Ukraine : de Wajda et Kieślowski à la Nouvelle Vague tchèque, de Béla Tarr au cinéma roumain primé à Cannes. L’URSS et la Russie ont leur propre page.",
  moyenorient:"Liban, Israël, Palestine, Turquie, Syrie, Irak, pays du Golfe : un cinéma souvent tourné au cœur des conflits et de l’exil, de Nuri Bilge Ceylan à Nadine Labaki et Elia Suleiman. L’Iran a sa propre page.",
  amlatine:"Cuba, Colombie, Pérou, Uruguay, Bolivie, Venezuela : des cinémas portés par les luttes sociales et les coproductions, de Tomás Gutiérrez Alea à Ciro Guerra. Le Mexique, l’Argentine, le Brésil et le Chili ont leur page."
};
const MAP_POS={canadien:[2,1],hollywood:[2,2],mexicain:[2,3],bresilien:[4,4],chilien:[3,5],argentin:[4,5],britannique:[6,1],scandinave:[7,1],russe:[9,1],belge:[7,2],allemand:[8,2],espagnol:[6,3],francais:[7,3],italien:[8,3],africain:[7,5],iranien:[10,3],indien:[11,4],chinois:[12,3],coreen:[13,2],japonais:[14,2],asiese:[13,4],oceanie:[14,6],esteurope:[9,2],moyenorient:[9,4],amlatine:[3,4]};

/* ---------- hub ---------- */
function viewApprendre(){
  setTab("apprendre");
  const read=CINEASTES.filter(c=>S.read["c-"+c.id]).length,tr=TECHS.filter(t=>S.read["t-"+t.id]).length,cy=Object.keys(S.cyclesDone).length,st=Object.keys(S.stamps).length;
  app().innerHTML=pageHead("Apprendre","Explorer le cinéma","Le programme quotidien, et tout le reste à explorer à ton rythme.")+
    '<div class="tiles3">'+
    tile("#parcours","Programme","Les 30 séances","Une séance par jour, de 1895 à aujourd’hui.",doneCount()+" / 30 validées")+
    tile("#revisions","Révisions","Le rappel du jour","Les questions des séances passées, et tes erreurs.",S.wrong.length+" question"+(S.wrong.length>1?"s":"")+" à revoir")+
    tile("#cineastes","Cinéastes","Portraits de cinéastes","Leur parcours, leurs idées, leur style et par quel film commencer.",read+" / "+CINEASTES.length+" lus")+
    tile("#techniques","Comment c’est fait ?","Les secrets de fabrication","Perspective forcée, bruitage, stop-motion, faux plans-séquences…",tr+" / "+TECHS.length+" découvertes")+
    tile("#cycles","Cycles","Parcours à la carte","De petits cycles de films autour d’un pays ou d’un thème.",cy+" / "+CYCLES.length+" terminés")+
    tile("#carte","Carte du monde","Ton passeport","Un tour du monde du cinéma, pays par pays, avec des tampons à collectionner.",st+" / "+PAYS.length+" pays tamponnés")+
    '</div>';
}

/* ---------- cinéastes ---------- */
function viewCineastes(){
  setTab("apprendre");
  const cards=CINEASTES.map(c=>'<a class="pcard" href="#cineaste-'+c.id+'" style="'+grad(c.p)+'"><span class="chip">'+esc(paysNom(c.p))+'</span><span class="pc-n">'+esc(c.nom)+'</span><span class="pc-v">'+esc(c.vie)+'</span><span class="pc-a">'+fmt(c.accroche)+'</span>'+(S.read["c-"+c.id]?'<span class="sh-seen">Lu ✓</span>':'')+'</a>').join("");
  app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Cinéastes","Portraits de cinéastes","Leurs vies, leurs idées, comment reconnaître leurs films, par où commencer. Une question à 5 XP.")+'<div class="pcards">'+cards+'</div>';
}
function cineasteQuestion(c){
  const good=c.commencer[0].t;
  const bad=shuffle(CINEASTES.filter(x=>x!==c).flatMap(x=>x.commencer.map(y=>y.t))).filter(t=>t!==good).slice(0,3);
  return {q:"Lequel de ces films a été réalisé par "+c.nom+" ?",o:[good].concat(bad)};
}
function viewCineaste(id){
  setTab("apprendre");
  const c=CINEASTES.find(x=>x.id===id);
  if(!c){location.hash="cineastes";return;}
  if(!S.read["c-"+c.id]){S.read["c-"+c.id]=true;checkStamps();save();}
  const films=FILMS.filter(f=>norm(f.r).includes(norm(c.nom)));
  const stories=COURTS.filter(s=>s.slides.some(t=>t.includes(c.nom))||s.titre.includes(c.nom.split(" ").pop()));
  app().innerHTML=back("#cineastes","Cinéastes")+
    '<header class="fiche-h" style="'+grad(c.p)+'"><span class="chip">'+esc(paysNom(c.p))+'</span><h1>'+esc(c.nom)+'</h1><p class="mono">'+esc(c.vie)+'</p><p class="lede">'+fmt(c.accroche)+'</p></header>'+
    '<div class="fiche"><div class="prose">'+c.bio.map(p=>"<p>"+fmt(p)+"</p>").join("")+'</div>'+
    '<div class="grid2"><section class="card"><p class="eyebrow">Ses idées sur le cinéma</p><ul class="clean">'+c.idees.map(x=>"<li>"+fmt(x)+"</li>").join("")+'</ul></section>'+
    '<section class="card"><p class="eyebrow">À quoi on reconnaît ses films</p><ul class="clean">'+c.style.map(x=>"<li>"+fmt(x)+"</li>").join("")+'</ul></section></div>'+
    '<section class="card"><p class="eyebrow">Par où commencer</p><ol class="starts">'+c.commencer.map(f=>'<li><div><b><em>'+esc(f.t)+'</em></b> <span class="muted">('+f.a+')</span><br><span>'+fmt(f.pourquoi)+'</span></div>'+watchBtn(f.t,f.a)+'</li>').join("")+'</ol></section>'+
    '<section class="card ticket"><p class="eyebrow">Le savais-tu ?</p><p>'+fmt(c.anecdote)+'</p></section>'+
    (stories.length?'<section><p class="eyebrow">Histoires courtes liées</p><div class="shorts">'+stories.slice(0,4).map(shortCard).join("")+'</div></section>':'')+
    (films.length?'<p class="note">Dans la salle de jeux : '+films.map(f=>esc(f.t)).join(", ")+'.</p>':'')+
    '<section class="quiz" id="fq"></section></div>';
  drawFicheQuiz("c-"+c.id,cineasteQuestion(c));
}
function drawFicheQuiz(key,q){
  const box=document.getElementById("fq");if(!box)return;
  if(S.quizOk[key]){box.innerHTML='<div class="qbox"><p class="eyebrow">Le test de la fiche</p><p><span class="pill ok">Réussi</span> Tu as déjà empoché les 5 XP de cette fiche.</p></div>';return;}
  box.innerHTML='<div class="qbox"><p class="eyebrow">Le test de la fiche · 5 XP</p><p class="muted" style="margin:0">Une question pour vérifier ce que tu viens de lire.</p><div id="fq-q"></div></div>';
  runQuiz(box.querySelector("#fq-q"),[Object.assign({id:key},q)],res=>{
    quizRun=null;
    if(res[0].ok){S.quizOk[key]=true;gain(5);save();box.innerHTML='<div class="qbox"><p class="fb ok">✓ Exact ! +5 XP</p></div>';}
    else box.innerHTML='<div class="qbox"><p class="fb ko">✗ Raté. La bonne réponse : '+fmt(res[0].correct)+'</p><button class="btn" data-act="fq-retry" data-k="'+key+'">Réessayer</button></div>';
  },true);
  quizRun=null;
}
ACTS["fq-retry"]=el=>{const k=el.dataset.k;if(k.startsWith("c-")){const c=CINEASTES.find(x=>"c-"+x.id===k);drawFicheQuiz(k,cineasteQuestion(c));}else{const t=TECHS.find(x=>"t-"+x.id===k);drawFicheQuiz(k,t.q);}};

/* ---------- techniques ---------- */
function viewTechniques(){
  setTab("apprendre");
  const cards=TECHS.map(t=>'<a class="tcard" href="#technique-'+t.id+'"><span class="t-t">'+esc(t.titre)+'</span><span class="t-d">'+fmt(t.accroche)+'</span>'+(S.read["t-"+t.id]?'<span class="pill ok">Lu</span>':'')+'</a>').join("");
  app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Comment c’est fait ?","Les secrets de fabrication","Les trucs et astuces des tournages, expliqués simplement, avec des exemples célèbres.")+'<div class="tcards">'+cards+'</div>';
}
function viewTechnique(id){
  setTab("apprendre");
  const t=TECHS.find(x=>x.id===id);
  if(!t){location.hash="techniques";return;}
  if(!S.read["t-"+t.id]){S.read["t-"+t.id]=true;save();}
  const i=TECHS.indexOf(t),nx=TECHS[(i+1)%TECHS.length];
  app().innerHTML=back("#techniques","Comment c’est fait ?")+pageHead("Technique de tournage",esc(t.titre),fmt(t.accroche))+
    '<div class="fiche"><div class="prose">'+t.texte.map(p=>"<p>"+fmt(p)+"</p>").join("")+'</div>'+
    '<section class="card"><p class="eyebrow">Où l’observer</p><ul class="examples">'+t.exemples.map(x=>'<li><b><em>'+esc(x.t)+'</em></b> <span class="muted">('+x.a+')</span><br>'+fmt(x.d)+'</li>').join("")+'</ul></section>'+
    '<section class="quiz" id="fq"></section>'+
    '<a class="btn ghost" href="#technique-'+nx.id+'">Technique suivante : '+esc(nx.titre)+' →</a></div>';
  drawFicheQuiz("t-"+t.id,t.q);
}

/* ---------- cycles ---------- */
/* v115 : un film du cycle compte comme vu s'il est coché OU déjà dans le journal (même règle que la carte « Cycle du mois ») */
function cyFilm(f){return typeof findFilmByTitle==="function"?findFilmByTitle(f.t,f.a):null;}
function cyVu(c,i,fi){if((S.cycles[c.id]||[]).includes(i))return true;return !!(fi&&typeof JOURNAL!=="undefined"&&JOURNAL.entries&&JOURNAL.entries.some(e=>e.fid===fi.id));}
function cycleProgress(c){return c.films.filter((f,i)=>cyVu(c,i,cyFilm(f))).length;}
function cyCheckDone(c){if(cycleProgress(c)===c.films.length&&!S.cyclesDone[c.id]){S.cyclesDone[c.id]=true;gain(40);toast("Cycle terminé : +40 XP");save();}}
function viewCycles(){
  setTab("apprendre");
  const cards=CYCLES.map(c=>{const n=cycleProgress(c),tot=c.films.length;return '<a class="tcard" href="#cycle-'+c.id+'"><span class="t-t">'+esc(c.titre)+'</span><span class="t-d">'+fmt(c.accroche)+'</span><span class="bar"><i style="width:'+Math.round(n/tot*100)+'%"></i></span><span class="mono muted">'+n+' / '+tot+' vus'+(S.cyclesDone[c.id]?" · terminé":"")+'</span></a>';}).join("");
  app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Cycles","Parcours à la carte","De petites sélections de films autour d’un pays ou d’un thème. Termine un cycle pour gagner 40 XP.")+'<div class="tcards">'+cards+'</div>';
}
function viewCycle(id){
  setTab("apprendre");
  const c=CYCLES.find(x=>x.id===id);
  if(!c){location.hash="cycles";return;}
  cyCheckDone(c);
  /* v115 : affiche + lien vers la fiche quand le film est au catalogue ; « Noter » pour l'ajouter au journal (il se coche tout seul) */
  const rows=c.films.map((f,i)=>{const fi=cyFilm(f),vu=cyVu(c,i,fi);
    return '<li class="cy-it'+(vu?" ok":"")+(fi?" cy-has":"")+'"><label class="seen"><input type="checkbox" data-cycle="'+c.id+'" data-i="'+i+'"'+(vu?" checked":"")+'><span class="sr">Vu</span></label>'+(fi?'<span class="cy-po">'+poster(fi)+'</span>':'')+
    '<div><b><em>'+(fi?'<a href="#film-'+fi.id+'">'+esc(f.t)+'</a>':esc(f.t))+'</em></b> <span class="muted">('+f.a+') · '+esc(f.r)+'</span><br><span>'+fmt(f.pourquoi)+'</span>'+
    (fi&&!vu?'<div class="row cy-act"><button class="mini light" data-act="film-log" data-id="'+fi.id+'">Noter</button></div>':'')+'</div>'+watchBtn(f.t,f.a)+'</li>';}).join("");
  app().innerHTML=back("#cycles","Cycles")+pageHead("Cycle"+(c.p?" · "+esc(paysNom(c.p)):""),esc(c.titre),fmt(c.accroche))+
    '<p class="mono">'+cycleProgress(c)+' / '+c.films.length+' vus'+(S.cyclesDone[c.id]?' · cycle terminé, 40 XP encaissés':' · 40 XP à la clé')+'</p>'+
    '<p class="note">Coche un film quand tu l’as vu, ou note-le : les films déjà dans ton journal se cochent tout seuls. Tous vus = cycle terminé.</p>'+
    '<ol class="cycle">'+rows+'</ol>';
}
CHANGES.push(e=>{
  const cb=e.target.closest("input[data-cycle]");if(!cb)return;
  const id=cb.dataset.cycle,i=+cb.dataset.i,c=CYCLES.find(x=>x.id===id);
  let arr=S.cycles[id]||[];
  if(cb.checked&&!arr.includes(i))arr.push(i);
  if(!cb.checked)arr=arr.filter(x=>x!==i);
  S.cycles[id]=arr;
  save();viewCycle(id); /* v115 : la fin du cycle est vérifiée dans viewCycle (cyCheckDone) */
});

/* ---------- passeport et carte ---------- */
function countryActivity(){
  const act={};
  COURTS.forEach(s=>{if(S.courts[s.id])s.cats.forEach(k=>{if(PAYS.includes(k))act[k]=(act[k]||0)+1;});});
  CINEASTES.forEach(c=>{if(S.read["c-"+c.id])act[c.p]=(act[c.p]||0)+1;});
  if(typeof JOURNAL!=="undefined")JOURNAL.entries.forEach(e=>{const f=e.fid?filmById(e.fid):findFilmByTitle(e.t,e.a);if(f)act[f.p]=(act[f.p]||0)+1;});
  return act;
}
function checkStamps(){
  const act=countryActivity();let n=0;
  Object.keys(act).forEach(k=>{if(PAYS.includes(k)&&!S.stamps[k]){S.stamps[k]=todayStr();n++;}});
  if(n){gain(5*n);toast(n>1?n+" nouveaux tampons de passeport : +"+(5*n)+" XP":"Nouveau tampon de passeport : +5 XP");}
  return n;
}
/* nombre de films connus par pays (site + grande base si chargée) */
function paysCount(k){
  let n=FILMS.filter(f=>f.p===k).length;
  if(typeof SOIR!=="undefined"&&SOIR)n+=SOIR.f.filter(f=>f.p===k).length;
  if(typeof fdsPlus==="function")n+=fdsPlus().filter(f=>f.p===k).length;
  return n;
}
function paysLoadBase(redraw){
  if(typeof loadSoir==="function")loadSoir();
  if(typeof rkLoadPlus==="function")rkLoadPlus();
  let t=0;const iv=setInterval(()=>{t++;const ok=typeof SOIR!=="undefined"&&SOIR&&typeof PLUS!=="undefined"&&PLUS;
    if(ok||t>40){clearInterval(iv);if(ok)redraw();}},300);
}
function viewCarte(){
  setTab("apprendre");
  if(checkStamps())save();
  const act=countryActivity(),PV=PAYS.filter(k=>paysCount(k)>0); /* v110 : pays sans film masqués */
  const tiles=PV.map(k=>{const p=MAP_POS[k]||[1,1],st=S.stamps[k];
    return '<a class="mtile'+(st?" st":"")+'" href="#pays-'+k+'" style="grid-column:'+p[0]+';grid-row:'+p[1]+';'+grad(k)+'" title="'+esc(paysNom(k))+'"><span class="mt-n">'+esc(paysNom(k).split(",")[0].replace(" et soviétique","").replace("Australie et Nouvelle-Zélande","Océanie").replace("Russie et URSS","Russie").replace("Asie du Sud-Est","Asie du S.-E.").replace("Amérique latine (autres)","Amérique latine"))+'</span><span class="mt-c">'+paysCount(k)+' films</span>'+(st?'<span class="mt-s">✓</span>':'')+'</a>';}).join("");
  const n=Object.keys(S.stamps).length;
  app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Carte du monde","Ton passeport de cinéphile","Un tampon par pays quand tu vois une histoire, lis un cinéaste ou notes un film. +5 XP par tampon.")+
    '<p class="mono">'+n+' / '+PV.length+' pays tamponnés</p><div class="mapwrap"><div class="map" role="list">'+tiles+'</div></div>'+
    '<div class="plist">'+PV.map(k=>'<a href="#pays-'+k+'" class="'+(S.stamps[k]?"st":"")+'"><span>'+esc(paysNom(k))+'<br><span class="mono muted">'+paysCount(k)+' films</span></span><span class="mono muted">'+(S.stamps[k]?"tamponné":(act[k]?"en cours":"à découvrir"))+'</span></a>').join("")+'</div>';
  if(location.hash==="#carte")paysLoadBase(()=>{if(location.hash==="#carte")viewCarte();});
}
function viewPays(k){
  setTab("apprendre");
  if(!PAYS.includes(k)){location.hash="carte";return;}
  const stories=COURTS.filter(s=>s.cats.includes(k)),cins=CINEASTES.filter(c=>c.p===k),films=FILMS.filter(f=>f.p===k),cycles=CYCLES.filter(c=>c.p===k);
  app().innerHTML=back("#carte","Carte du monde")+
    '<header class="fiche-h" style="'+grad(k)+'"><span class="chip">'+(S.stamps[k]?"Tamponné le "+frDate(S.stamps[k]):"Pas encore tamponné")+'</span><h1>'+esc(paysNom(k))+'</h1><p class="lede">'+esc(PAYS_INFO[k]||"")+'</p></header>'+
    (cins.length?'<section><p class="eyebrow">Cinéastes</p><div class="pcards">'+cins.map(c=>'<a class="pcard" href="#cineaste-'+c.id+'" style="'+grad(c.p)+'"><span class="pc-n">'+esc(c.nom)+'</span><span class="pc-v">'+esc(c.vie)+'</span><span class="pc-a">'+fmt(c.accroche)+'</span></a>').join("")+'</div></section>':'')+
    (stories.length?'<section><p class="eyebrow">Histoires courtes</p><div class="shorts">'+stories.map(shortCard).join("")+'</div></section>':'')+
    (films.length?'<section class="card"><p class="eyebrow">Films à connaître</p><ul class="flist">'+films.map(f=>'<li><div><a href="#film-'+f.id+'">'+filmLine(f)+'</a><br><span class="muted">'+esc(f.r)+'</span></div>'+watchBtn(f.t,f.a)+'</li>').join("")+'</ul></section>':'')+
    (cycles.length?'<div class="row">'+cycles.map(c=>'<a class="btn" href="#cycle-'+c.id+'">Cycle : '+esc(c.titre)+'</a>').join("")+'</div>':'')+
    '<section id="pays-plus"></section>';
  paysPlus(k);
  if(!(typeof SOIR!=="undefined"&&SOIR&&typeof PLUS!=="undefined"&&PLUS))paysLoadBase(()=>{if(location.hash==="#pays-"+k)paysPlus(k);});
}
/* grande base : les films les plus connus du pays au-delà des fiches du site */
function paysPlus(k){
  const el=document.getElementById("pays-plus");if(!el)return;
  if(!(typeof SOIR!=="undefined"&&SOIR)||!(typeof PLUS!=="undefined"&&PLUS)){el.innerHTML='<p class="muted mono">Chargement de la grande base…</p>';return;}
  const all=SOIR.f.filter(f=>f.p===k).concat(fdsPlus().filter(f=>f.p===k)).sort((a,b)=>(b.nv||0)-(a.nv||0));
  const byDir={};all.forEach(f=>{if(f.r)byDir[f.r]=(byDir[f.r]||0)+1;});
  const dirs=Object.keys(byDir).sort((a,b)=>byDir[b]-byDir[a]).slice(0,12);
  const dec={};all.forEach(f=>{const d=Math.floor(f.a/10)*10;dec[d]=(dec[d]||0)+1;});
  const decs=Object.keys(dec).sort();
  const top=all.slice(0,40);
  el.innerHTML='<p class="eyebrow">Pour aller plus loin · '+all.length.toLocaleString("fr-FR")+' films de plus</p>'+
    (decs.length?'<div class="pp-decs">'+decs.map(d=>'<span class="pp-dec"><b>'+d+'s</b><i style="height:'+Math.max(4,Math.round(40*dec[d]/Math.max.apply(null,decs.map(x=>dec[x]))))+'px"></i><em>'+dec[d]+'</em></span>').join("")+'</div>':'')+
    (dirs.length?'<p class="muted pp-dirs">Cinéastes les plus présents : '+dirs.map(d=>esc(d)+' ('+byDir[d]+')').join(" · ")+'</p>':'')+
    '<div class="pp-grid">'+top.map(f=>'<div class="pp-film"><div><b>'+esc(f.t)+'</b> <span class="muted">('+f.a+')</span><br><span class="muted">'+esc(f.r||"")+(f.g?" · "+esc(f.g):"")+'</span></div>'+watchBtn(f.t,f.a)+'</div>').join("")+'</div>';
}

ROUTES.apprendre=viewAccueil;ROUTES.cineastes=viewCineastes;ROUTES.techniques=viewTechniques;ROUTES.cycles=viewCycles;ROUTES.carte=viewCarte;
PATTERNS.push({re:/^cineaste-([a-z0-9-]+)$/,fn:m=>viewCineaste(m[1])});
PATTERNS.push({re:/^technique-([a-z0-9-]+)$/,fn:m=>viewTechnique(m[1])});
PATTERNS.push({re:/^cycle-([a-z0-9-]+)$/,fn:m=>viewCycle(m[1])});
PATTERNS.push({re:/^pays-([a-z]+)$/,fn:m=>viewPays(m[1])});
