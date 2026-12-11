"use strict";
/* ===================== Nouveaux jeux : vrai ou faux, répliques, casting, titres mélangés, duel ===================== */
let J2={vraifaux:[],repliques:[],casting:[]};
let ROOM=null;

function streakGame(key,title,sub,make,render){
  /* moteur commun : questions à choix, 3 vies, série */
  G[key]={ok:0,lives:3,over:false,lock:false,recent:[]};
  app().innerHTML=gameHead(title,sub)+'<div id="g-'+key+'"></div>';
  const next=()=>{const g=G[key];g.item=make(g);g.lock=false;draw();};
  const draw=fb=>{
    const g=G[key],box=document.getElementById("g-"+key);if(!box)return;
    if(g.over){
      const st=gst(key);
      box.innerHTML='<section class="card"><p class="eyebrow">Partie terminée</p><div class="score">'+g.ok+'<small> bonne'+(g.ok>1?"s":"")+' réponse'+(g.ok>1?"s":"")+'</small></div><p>Record : '+(st.best||0)+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+'<div class="row"><button class="btn primary" data-act="sg-again" data-k="'+key+'">Rejouer</button></div></section>';
      return;
    }
    box.innerHTML='<div class="qbox"><div class="row" style="justify-content:space-between"><span class="mono">'+g.ok+' d’affilée</span><span class="hearts">'+"♥".repeat(g.lives)+'<span class="lost">'+"♥".repeat(3-g.lives)+'</span></span></div>'+render(g.item,fb,g.lock)+(fb?'<div class="row"><button class="btn primary" data-act="sg-next" data-k="'+key+'">'+(g.lives<=0?'Voir mon score':'Question suivante')+'</button></div>':'')+'</div>';
  };
  G[key].answer=(ok,i)=>{
    const g=G[key];if(g.lock||g.over)return;
    g.lock=true;if(ok)g.ok++;else g.lives--;
    draw({ok:ok,i:i});
  };
  G[key].advance=()=>{
    const g=G[key];if(!g.lock||g.over)return;
    if(g.lives<=0){g.over=true;const st=gst(key);st.played=(st.played||0)+1;st.best=Math.max(st.best||0,g.ok);g.xp=gameGain(g.ok/3);save();draw();}
    else next();
  };
  next();
}
function freshPick(g,arr,keyFn){
  const pool=arr.filter(x=>!g.recent.includes(keyFn(x)));
  const it=pick(pool.length?pool:arr);
  g.recent.push(keyFn(it));if(g.recent.length>Math.min(30,Math.floor(arr.length*0.7)))g.recent.shift();
  return it;
}
ACTS["sg-next"]=el=>{const g=G[el.dataset.k];if(g&&g.advance)g.advance();};
ACTS["sg-again"]=el=>{const k=el.dataset.k;({vraifaux:viewVraiFaux,repliques:viewRepliques,casting:viewCasting})[k]();};
ACTS["sg-ans"]=el=>{const k=el.dataset.k,g=G[k];if(!g||!g.item)return;const i=el.dataset.i!=null?+el.dataset.i:null;g.answer(el.dataset.v==="1"?g.item.v===true:(g.item.opts?g.item.opts[i]===g.item.good:false),i);};
function optButtons(key,it,fb,lock){
  return '<div class="opts">'+it.opts.map((o,i)=>'<button class="opt'+(fb&&o===it.good?" right":"")+(fb&&!fb.ok&&fb.i===i?" wrong":"")+'" data-act="sg-ans" data-k="'+key+'" data-i="'+i+'"'+(lock?" disabled":"")+'><span class="k">'+"ABCD"[i]+'</span><span>'+esc(o)+'</span></button>').join("")+'</div>';
}

/* ---------- Vrai ou faux ---------- */
/* v110 : tirage équilibré : on choisit d’abord vrai ou faux, avec une correction selon les 6 dernières réponses attendues (plus on a eu de vrais, plus faux est probable), puis freshPick dans le sous-ensemble */
function vfPick(g){
  const h=g.vfH=g.vfH||[],nV=h.filter(x=>x).length,nF=h.length-nV;
  const pV=Math.min(0.8,Math.max(0.2,0.5+(nF-nV)*0.08));
  let want=Math.random()<pV;
  let sub=J2.vraifaux.filter(x=>!!x.v===want);
  if(!sub.length){want=!want;sub=J2.vraifaux.filter(x=>!!x.v===want);}
  const it=freshPick(g,sub.length?sub:J2.vraifaux,x=>x.s);
  h.push(!!it.v);while(h.length>6)h.shift();
  return it;
}
function viewVraiFaux(){
  setTab("jouer");
  streakGame("vraifaux","Vrai ou faux","Anecdote réelle ou fausse piste ? Trois vies, et une explication à chaque réponse.",
    g=>vfPick(g),
    (it,fb,lock)=>'<p class="qtext">'+esc(it.s)+'</p><div class="row" style="justify-content:center"><button class="btn primary vf" data-act="sg-ans" data-k="vraifaux" data-v="1"'+(lock?" disabled":"")+'>Vrai</button><button class="btn primary vf" data-act="vf-faux"'+(lock?" disabled":"")+'>Faux</button></div>'+
      (fb?'<div class="reveal '+(fb.ok?"ok":"ko")+'"><p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ Bien vu":"✗ Raté")+' : c’est '+(it.v?"vrai":"faux")+'.</p><p>'+esc(it.e)+'</p>'+(it.src?'<p class="muted"><small>Source : '+esc(it.src)+'</small></p>':'')+'</div>':''));
}
ACTS["vf-faux"]=()=>{const g=G.vraifaux;if(g&&g.item)g.answer(g.item.v===false);};
ROUTES["jeu-vraifaux"]=viewVraiFaux;

/* ---------- Répliques cultes ---------- */
function viewRepliques(){
  setTab("jouer");
  streakGame("repliques","La réplique culte","De quel film vient cette réplique ? Trois vies, une série à faire grimper.",
    g=>{const r=freshPick(g,J2.repliques,x=>x.r);return {r:r,good:r.t,opts:shuffle([r.t].concat(qzRepLeurres(r))),shown:qzRepMasque(r)};},
    (it,fb,lock)=>'<p class="replique">« '+esc(it.shown)+' »</p>'+optButtons("repliques",it,fb,lock)+(fb?'<p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ Exact":"✗ C’était "+esc(it.good))+' ('+it.r.a+qzRepReal(it.r)+')</p>'+(it.shown!==it.r.r?'<p class="muted">La réplique en entier : « '+esc(it.r.r)+' »</p>':'')+filmMore(it.good,it.r.a):''));
}
/* v109 : leurres de la même époque (±10 ans) et du même pays quand c’est possible, jamais le même titre ni la même série ; mots du titre masqués dans la réplique */
function qzRepFiche(r){const f=findFilmByTitle(r.t,r.a);return {t:r.t,a:r.a,p:f&&f.p,g:f&&f.g,r:f&&f.r};}
function qzRepLeurres(r){
  if(!G.qzRepC||G.qzRepC.n!==J2.repliques.length){const seen=new Set();G.qzRepC={n:J2.repliques.length,l:J2.repliques.filter(x=>{const k=norm(x.t)+"|"+x.a;if(seen.has(k))return false;seen.add(k);return true;}).map(qzRepFiche)};}
  let bad=qzProche(qzRepFiche(r),G.qzRepC.l,3).map(x=>x.t);
  if(bad.length<3)bad=bad.concat(shuffle(Array.from(new Set(J2.repliques.filter(x=>x.t!==r.t&&!bad.includes(x.t)).map(x=>x.t)))).slice(0,3-bad.length));
  return bad;
}
function qzRepReal(r){const f=findFilmByTitle(r.t,r.a);return f&&f.r?", "+f.r:"";}
function qzRepMasque(r){
  let s=String(r.r);const mots=r.t.split(/[\s’'«»"().,:;!?-]+/).filter(w=>w.length>=4);
  mots.forEach(w=>{s=s.replace(new RegExp("(^|[^\\p{L}])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=[^\\p{L}]|$)","giu"),"$1…");});
  return s;
}
ROUTES["jeu-repliques"]=viewRepliques;

/* ---------- Casting ---------- */
let CAST_CACHE=null;
/* v110 : distributions complètes (casting.json : 8 premiers rôles TMDB, films du site et hors site) pour valider les leurres */
let CASTFULL=null,CASTFULL_P=null;
function castFullLoad(){
  if(CASTFULL)return Promise.resolve(CASTFULL);
  if(CASTFULL_P)return CASTFULL_P;
  CASTFULL_P=fetch("casting.json").then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{
    const id={},tt={},X=(j&&j.x)||{},F=(j&&j.f)||{};
    Object.keys(F).forEach(k=>{
      const set=new Set(F[k].map(p=>norm(p[1]))),f=filmById(k),x=X[k];
      id[k]=set;
      const t=f?f.t:x&&x[0],a=f?f.a:x&&x[1];
      if(t&&a){tt[norm(t)+"|"+a]=set;if(f&&f.vo)tt[norm(f.vo)+"|"+a]=set;}
    });
    CASTFULL={id:id,tt:tt};return CASTFULL;
  });
  return CASTFULL_P;
}
/* distribution complète connue d’un film {id?,t,a}, ou null */
function castFullOf(f){
  if(!CASTFULL||!f)return null;
  if(f.id&&CASTFULL.id[f.id])return CASTFULL.id[f.id];
  return CASTFULL.tt[norm(f.t)+"|"+f.a]||null;
}
function castHas(f,a){const s=castFullOf(f);return !!(s&&s.has(norm(a)));}
function castPool(){
  const big=(typeof SOIR!=="undefined"&&SOIR&&SOIR.f?SOIR.f:[]).filter(f=>f.c&&f.c.length>=2&&f.nv>=2500).concat(FILMS.filter(f=>f.c&&f.nv>=1500));
  const key=J2.casting.length+"|"+big.length;
  if(CAST_CACHE&&CAST_CACHE.key===key)return CAST_CACHE;
  const seen=new Set(),all=[];
  J2.casting.concat(big.map(f=>({id:f.id,t:f.t,a:f.a,c:f.c.slice(0,3)}))).forEach(f=>{const k=norm(f.t)+"|"+f.a;if(!seen.has(k)){seen.add(k);all.push(f);}});
  const actorFilms={};
  all.forEach(f=>f.c.forEach(a=>{(actorFilms[a]=actorFilms[a]||[]).push(f);}));
  CAST_CACHE={key:key,all:all,cur:J2.casting,actorFilms:actorFilms};
  return CAST_CACHE;
}
function castingQ(g){
  if(typeof loadSoir==="function")loadSoir();
  if(!CASTFULL)castFullLoad();
  const P=castPool(),actorFilms=P.actorFilms,rec=g&&g.recent?g.recent:(G.qzCaRec=G.qzCaRec||[]);
  /* moitié des questions sur la liste choisie, moitié sur la grande base ; acteurs connus (au moins 2 films) de préférence */
  const src=Math.random()<0.5||P.all.length===P.cur.length?P.cur:P.all;
  let f=pick(src),good=pick(f.c);
  /* v109 : pas de film posé dans les 25 dernières questions (mémoire de la partie, ou de la session pour le duel) */
  for(let k=0;k<14&&((actorFilms[good]||[]).length<2||rec.includes(f.t+"|"+f.a));k++){f=pick(src);good=pick(f.c);}
  rec.push(f.t+"|"+f.a);while(rec.length>25)rec.shift();
  /* v109 : distracteurs = acteurs absents de ce film, sans film connu à moins de 4 ans de lui, et dont la carrière est la plus proche de son époque (au lieu de 15 ans et plus d’écart) */
  const med=a=>{const y=actorFilms[a].map(x=>x.a).sort((p,q)=>p-q);return y[Math.floor(y.length/2)];};
  const cands=Object.keys(actorFilms).filter(a=>actorFilms[a].length>=2&&!f.c.includes(a)&&!castHas(f,a)&&actorFilms[a].every(x=>Math.abs(x.a-f.a)>=4)).map(a=>({a:a,s:Math.abs(med(a)-f.a)+Math.random()*10}));
  cands.sort((x,y)=>x.s-y.s);
  const bad=cands.slice(0,3).map(x=>x.a);
  if(Math.random()<0.5||bad.length<3){
    const film=actorFilms[good].length>1?pick(actorFilms[good]):f;
    let fbad=qzProche(film,(src===P.cur?P.cur:P.all).filter(x=>!x.c.includes(good)&&!castHas(x,good)),3).map(x=>x.t);
    if(fbad.length<3)fbad=Array.from(new Set(shuffle((src===P.cur?P.cur:P.all).filter(x=>!x.c.includes(good)&&!castHas(x,good)&&Math.abs(x.a-film.a)>=15)).slice(0,6).map(x=>x.t))).slice(0,3);
    return {q:"Dans lequel de ces films joue "+good+" ?",good:film.t,film:film,opts:shuffle([film.t].concat(fbad.filter(t=>t!==film.t))),info:good+" joue dans "+film.t+" ("+film.a+")."};
  }
  return {q:"Qui joue dans « "+f.t+" » ("+f.a+") ?",good:good,film:f,opts:shuffle([good].concat(bad)),info:"Distribution principale : "+f.c.join(", ")+"."};
}
function viewCasting(){
  setTab("jouer");
  if(!CASTFULL&&!G.castWait){G.castWait=1;castFullLoad().then(()=>{G.castWait=0;if(location.hash==="#jeu-casting")viewCasting();});return;}
  streakGame("casting","Le casting","Relie les actrices et les acteurs à leurs films, parmi des milliers de distributions. Trois vies.",
    g=>castingQ(g),
    (it,fb,lock)=>'<p class="qtext">'+esc(it.q)+'</p>'+optButtons("casting",it,fb,lock)+(fb?'<p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ Exact. ":"✗ Raté. ")+esc(it.info)+'</p>'+(it.film?filmMore(it.film.t,it.film.a):''):''));
}
ROUTES["jeu-casting"]=viewCasting;

/* ---------- Titres mélangés ---------- */
function scramble(word){
  if(word.length<3)return word;
  let s=word;for(let k=0;k<8&&s===word;k++)s=shuffle(word.split("")).join("");
  return s;
}
function anaPool(){return gPool(f=>f.a&&f.t.length<=26&&/^[A-Za-zÀ-ÿ’' ,:!-]+$/.test(f.t));}
function viewAnagramme(){
  setTab("jouer");
  app().innerHTML=gameHead("Titres mélangés","Les lettres de chaque mot ont été mélangées. Retrouve le titre du film. Un indice coûte un point.")+'<div id="ana"></div>';
  G.ana={score:0,n:0,recent:[]};nextAna();
}
function nextAna(){
  const g=G.ana,pool=anaPool().filter(f=>!g.recent.includes(f.id));
  g.alt="";g.f=pick(pool.length?pool:anaPool());g.recent.push(g.f.id);if(g.recent.length>30)g.recent.shift();
  g.mix=g.f.t.split(" ").map(w=>scramble(w.toUpperCase())).join("  ");g.hint=0;g.over=false;g.won=false;drawAna();
}
function drawAna(){
  const g=G.ana,box=document.getElementById("ana");if(!box)return;
  const hints=["Sorti en "+g.f.a+", "+paysNom(g.f.p),"Réalisé par "+g.f.r,"Commence par « "+g.f.t.split(" ")[0]+" »"];
  box.innerHTML='<section class="card"><div class="row" style="justify-content:space-between"><span class="mono">Score : '+g.score+' · '+g.n+' titre'+(g.n>1?"s":"")+'</span></div>'+
    '<p class="anagram">'+esc(g.mix)+'</p>'+
    (g.hint?'<ul class="clean">'+hints.slice(0,g.hint).map(h=>'<li>'+esc(h)+'</li>').join("")+'</ul>':'')+
    (!g.over?'<form class="guess" id="anaform" autocomplete="off"><label for="anain" class="sr">Ta réponse</label><input id="anain" list="films-dl" placeholder="Le titre du film…"><button class="btn primary" type="submit">Valider</button></form>'+
      '<div class="row"><button class="btn ghost" data-act="ana-hint"'+(g.hint>=3?" disabled":"")+'>Un indice (−1)</button><button class="btn ghost" data-act="ana-give">Je donne ma langue au chat</button></div>'
    :'<div class="reveal '+(g.won?"ok":"ko")+'"><p class="eyebrow">'+(g.won?"Trouvé ! +"+g.pts+" pts":"C’était…")+'</p><h2>'+esc(g.f.t)+'</h2><p class="mono">'+g.f.a+' · '+esc(g.f.r)+'</p>'+(g.won?(g.alt?'<p class="muted">Ta réponse « '+esc(g.alt)+' » utilise exactement les mêmes lettres : elle est acceptée.</p>':''):'<p>'+filmInfo(g.f)+'</p>')+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+'<div class="row"><button class="btn primary" data-act="ana-next">Titre suivant</button>'+watchBtn(g.f.t,g.f.a)+'</div>'+filmMore(g.f.t,g.f.a)+'</div>')+'</section>';
  const f=document.getElementById("anaform");
  if(f){f.addEventListener("submit",e=>{e.preventDefault();const v=document.getElementById("anain").value.trim();if(!v)return;if(guessOk(g.f,v)||qzAnaAutre(g.f,v)){g.won=true;g.alt=guessOk(g.f,v)?"":v;g.pts=Math.max(1,4-g.hint);endAna();}else{toast("Ce n’est pas ça. Réessaie !");}});document.getElementById("anain").focus({preventScroll:true});}
}
/* v109 : un autre film connu dont le titre a exactement les mêmes lettres est une réponse juste */
function qzAnaAutre(f,v){const L=s=>norm(s).replace(/ /g,"").split("").sort().join(""),n=norm(String(v).replace(/\(\d{4}\)\s*$/,""));return !!n&&qzTitres().has(n)&&L(n)===L(f.t);}
function endAna(){
  const g=G.ana;g.over=true;g.n++;g.score+=g.won?g.pts:0;
  const st=gst("anagramme");st.played=(st.played||0)+1;if(g.won)st.won=(st.won||0)+1;st.best=Math.max(st.best||0,g.score);
  g.xp=g.won?gameGain(g.pts>=3?1:0):0;save();drawAna();
}
ACTS["ana-hint"]=()=>{const g=G.ana;if(g.hint<3){g.hint++;drawAna();}};
ACTS["ana-give"]=()=>{G.ana.won=false;endAna();};
ACTS["ana-next"]=nextAna;
ROUTES["jeu-anagramme"]=viewAnagramme;

/* ---------- Duel en direct ---------- */
const DUEL={room:null,code:null,host:false,qs:null,epoch:0,i:0,score:0,done:false,unsub:null,lock:false,names:{}};
async function connectRoom(){
  ROOM=await BACKEND.cap("room");
  if(!ROOM&&BACKEND.mode==="firebase")ROOM=fsRoom();
}
/* v124 : salle de duel Firestore, même interface que la salle de claude.ai.
   duels/{code} = {h: uid de l'hôte, s: identifiant de la partie, t} ; duels/{code}/j/{uid} = état de chaque joueur (score, n, done, epoch, qs). */
function fsRoom(){
  return {fs:true,async join(name,host){
    if(!DB||!UID)throw {code:"auth"};
    const code=String(name).replace(/^duel-/,""),ref=DB.collection("duels").doc(code);let sid;
    if(host){sid=Math.random().toString(36).slice(2,10);await ref.set({h:UID,s:sid,t:Date.now()});}
    else{const d=await ref.get();if(!d.exists)throw {code:"absent"};const x=d.data()||{};if(Date.now()-(+x.t||0)>12*3600e3)throw {code:"absent"};sid=x.s;}
    const me=ref.collection("j").doc(UID),cbs=[];let cache=[];
    const off=ref.collection("j").onSnapshot(snap=>{
      cache=snap.docs.filter(d=>(d.data()||{}).s===sid).map(d=>({isMe:d.id===UID,kind:"viewer",by:d.id,presence:d.data()||{}}));
      cbs.slice().forEach(f=>{try{f();}catch(e){console.warn(e);}});
    },e=>console.warn("Duel",e));
    return {
      presence:o=>me.set(Object.assign({},o,{s:sid,t:Date.now()}),{merge:true}),
      peers:()=>cache,
      onPeers(f){cbs.push(f);return ()=>{const i=cbs.indexOf(f);if(i>=0)cbs.splice(i,1);};},
      leave(){off();return me.delete();}
    };
  }};
}
function viewDuel(){
  setTab("jouer");
  if(DUEL.room){drawDuel();return;}
  const needIn=ROOM&&ROOM.fs&&!(DB&&UID);
  app().innerHTML=gameHead("Duel","Affronte un ami en direct : les mêmes dix questions, en même temps."+(ROOM&&ROOM.fs?" Chacun joue sur son téléphone ou son ordinateur, avec son compte.":" Il doit avoir accès au site (Partager, Contributeur)."))+
    (needIn?'<div class="card"><p>Connecte-toi pour jouer en duel : ton adversaire doit aussi avoir un compte (c’est gratuit, une adresse e-mail suffit).</p><button class="btn primary" data-act="be-signin">Se connecter</button></div>':ROOM?'<div class="grid2"><section class="card"><p class="eyebrow">Créer un duel</p><p>Tu reçois un code à quatre lettres à transmettre à ton adversaire.</p><button class="btn primary" data-act="duel-create">Créer un duel</button></section>'+
      '<section class="card"><p class="eyebrow">Rejoindre un duel</p><form class="guess" id="duelform" autocomplete="off"><label for="duelcode" class="sr">Code du duel</label><input id="duelcode" maxlength="4" placeholder="Code, ex. KMRT" style="text-transform:uppercase"><button class="btn primary" type="submit">Rejoindre</button></form></section></div>'
    :'<div class="card"><p>'+(window.BOBINE_PUBLIC?"Le duel en direct arrivera avec les comptes, bientôt. En attendant, joue au défi du jour et compare ton score avec tes amis par le bouton Partager.":"Le duel en direct n’est pas disponible ici. Il fonctionne quand le site est ouvert depuis claude.ai, par deux personnes qui y ont accès.")+'</p></div>');
  const f=document.getElementById("duelform");
  if(f)f.addEventListener("submit",e=>{e.preventDefault();const c=document.getElementById("duelcode").value.trim().toUpperCase().replace(/[^A-Z]/g,"");if(c.length===4)joinDuel(c,false);else toast("Le code fait quatre lettres.");});
}
async function joinDuel(code,host){
  try{
    const r=await ROOM.join("duel-"+code.toLowerCase(),host);
    Object.assign(DUEL,{room:r,code:code,host:host,qs:null,epoch:0,i:0,score:0,done:false,lock:false,counted:false,xp:0});
    await r.presence({role:host?"host":"guest",score:0,n:0,done:false,epoch:0});
    DUEL.unsub=r.onPeers(onDuelPeers);
    if(location.hash!=="#jeu-duel")location.hash="jeu-duel";
    drawDuel();onDuelPeers();
    return true;
  }catch(e){
    if(host&&e&&e.code==="permission-denied")return false;
    console.warn("Duel",e);
    toast(e&&e.code==="auth"?"Connecte-toi pour jouer en duel.":e&&e.code==="absent"?"Aucun duel avec ce code : vérifie les quatre lettres.":"Impossible de rejoindre ce duel pour l’instant.");
    return true;
  }
}
function leaveDuel(){
  if(DUEL.unsub)DUEL.unsub();
  if(DUEL.room)DUEL.room.leave().catch(()=>{});
  Object.assign(DUEL,{room:null,code:null,qs:null,unsub:null});
}
function duelOpp(){return DUEL.room?DUEL.room.peers().find(p=>!p.isMe&&p.kind==="viewer"):null;}
function onDuelPeers(){
  const opp=duelOpp();
  if(opp&&opp.by&&!DUEL.names[opp.by]&&typeof USER!=="undefined"&&USER)USER.profiles([opp.by]).then(ps=>{DUEL.names[opp.by]=(ps[opp.by]&&ps[opp.by].name)||"Ton adversaire";drawDuel();});
  if(!DUEL.host&&opp&&opp.presence.qs&&opp.presence.epoch!==DUEL.epoch){
    DUEL.qs=opp.presence.qs;DUEL.epoch=opp.presence.epoch;DUEL.i=0;DUEL.score=0;DUEL.done=false;DUEL.lock=false;
    DUEL.room.presence({score:0,n:0,done:false,epoch:DUEL.epoch}).catch(()=>{});
  }
  if(DUEL.host&&opp&&!DUEL.qs)startDuelRound();
  if(location.hash==="#jeu-duel")drawDuel();
}
function duelQ(){
  const k=pick(["base","base","casting","casting","replique","vraifaux","avant","note","technique"]);
  try{
    if(k==="casting"){const q=castingQ();return {q:q.q,o:[q.good].concat(q.opts.filter(o=>o!==q.good))};}
    if(k==="replique"&&J2.repliques.length>4){const r=pick(J2.repliques);return {q:"De quel film vient cette réplique : « "+qzRepMasque(r)+" » ?",o:[r.t].concat(qzRepLeurres(r))};}
    if(k==="vraifaux"&&J2.vraifaux.length){const v=pick(J2.vraifaux);return {q:"Vrai ou faux : "+v.s,o:v.v?["Vrai","Faux"]:["Faux","Vrai"]};}
    if(k==="avant"){const fs=[];for(const f of shuffle(gPool(f=>f.a&&f.r).slice())){if(fs.every(x=>Math.abs(x.a-f.a)>=4))fs.push(f);if(fs.length===4)break;}if(fs.length===4){fs.sort((x,y)=>x.a-y.a);return {q:"Lequel de ces films est sorti en premier ?",o:fs.map(f=>f.t+" ("+f.r+")")};}}
    if(k==="note"){const fs=[];for(const f of shuffle(gPool(f=>f.n>0&&f.nv>=1000).slice())){if(fs.every(x=>Math.abs(x.n-f.n)>=0.4))fs.push(f);if(fs.length===4)break;}if(fs.length===4){fs.sort((x,y)=>y.n-x.n);return {q:"Lequel de ces films est le mieux noté par le public (TMDB) ?",o:fs.map(f=>f.t+" ("+f.a+")")};}}
    if(k==="technique"&&typeof TECHS!=="undefined"&&TECHS.length){const t=pick(TECHS),q=Array.isArray(t.q)?pick(t.q):t.q;if(q&&q.o)return {q:q.q,o:q.o.slice()};}
  }catch(e){}
  const q=genQuestion(pick(["films","cineastes"]));return {q:q.q,o:q.o.map(String)};
}
function startDuelRound(){
  if(typeof loadSoir==="function")loadSoir();
  const qs=[],seen=new Set();for(let k=0;k<30&&qs.length<10;k++){const q=duelQ();if(!q||!q.o||q.o.length<2||seen.has(q.q))continue;seen.add(q.q);qs.push({q:q.q,o:q.o.map(String)});}
  while(qs.length>5&&JSON.stringify(qs).length>3300)qs.pop();
  DUEL.qs=qs;DUEL.epoch=Date.now();DUEL.i=0;DUEL.score=0;DUEL.done=false;DUEL.lock=false;
  DUEL.room.presence({qs:qs,epoch:DUEL.epoch,score:0,n:0,done:false}).catch(()=>{toast("Les questions n’ont pas pu être envoyées.");});
  drawDuel();
}
function drawDuel(){
  const box=app();if(!DUEL.room)return viewDuel();
  const opp=duelOpp(),on=opp?(DUEL.names[opp.by]||"Ton adversaire"):null;
  const head=back("#jouer","Jouer")+'<div class="section-h"><p class="eyebrow">Duel · code '+esc(DUEL.code)+'</p><h1>'+(opp?"Toi contre "+esc(on):"En attente…")+'</h1></div>';
  if(!opp){box.innerHTML=head+'<section class="card"><p>Donne ce code à ton adversaire : <span class="code">'+esc(DUEL.code)+'</span></p><p class="muted">Il ouvre Jouer → Duel → Rejoindre. La partie démarre dès qu’il arrive.</p><div class="row"><button class="btn primary" data-act="duel-share">Envoyer le code</button><button class="btn ghost" data-act="duel-leave">Quitter</button></div></section>';return;}
  const op=opp.presence||{},NQ=DUEL.qs?DUEL.qs.length:10;
  const sc='<div class="duelsc"><div><span class="mono">Toi</span><b>'+DUEL.score+'</b><span class="mono muted">'+Math.min(DUEL.i,NQ)+' / '+NQ+'</span></div><div><span class="mono">'+esc(on)+'</span><b>'+(op.epoch===DUEL.epoch?(op.score||0):0)+'</b><span class="mono muted">'+(op.epoch===DUEL.epoch?(op.n||0):0)+' / '+NQ+'</span></div></div>';
  if(!DUEL.qs){box.innerHTML=head+sc+'<section class="card"><p>Préparation des questions…</p></section>';return;}
  if(DUEL.done){
    const oppDone=op.done&&op.epoch===DUEL.epoch,os=op.score||0;
    let res='<p>En attente de la fin de partie de '+esc(on)+'…</p>';
    if(oppDone){
      const win=DUEL.score>os,draw=DUEL.score===os;
      res='<h2>'+(win?"Victoire !":draw?"Égalité":"Défaite")+'</h2><p>'+DUEL.score+' à '+os+'.</p>';
      if(!DUEL.counted){DUEL.counted=true;const st=gst("duel");st.played=(st.played||0)+1;if(win)st.won=(st.won||0)+1;DUEL.xp=gameGain(DUEL.score/3);save();}
      if(DUEL.xp)res+='<span class="pill gold">+'+DUEL.xp+' XP</span>';
    }
    box.innerHTML=head+sc+'<section class="card">'+res+'<div class="row">'+(DUEL.host&&oppDone?'<button class="btn primary" data-act="duel-again">Revanche</button>':'')+(!DUEL.host&&oppDone?'<p class="muted">L’hôte peut lancer une revanche.</p>':'')+'<button class="btn ghost" data-act="duel-leave">Quitter</button></div></section>';
    return;
  }
  const q=DUEL.qs[DUEL.i];
  if(!DUEL.opts||DUEL.optsFor!==DUEL.epoch+"-"+DUEL.i){DUEL.opts=shuffle(q.o.slice());DUEL.optsFor=DUEL.epoch+"-"+DUEL.i;}
  box.innerHTML=head+sc+'<div class="qbox"><span class="mono muted">Question '+(DUEL.i+1)+' / '+NQ+'</span><p class="qtext">'+fmt(q.q)+'</p><div class="opts">'+DUEL.opts.map((o,k)=>'<button class="opt'+(DUEL.fb&&o===q.o[0]?" right":"")+(DUEL.fb&&DUEL.fb.k===k&&!DUEL.fb.ok?" wrong":"")+'" data-act="duel-ans" data-k="'+k+'"'+(DUEL.lock?" disabled":"")+'><span class="k">'+"ABCD"[k]+'</span><span>'+fmt(o)+'</span></button>').join("")+'</div></div>';
}
ACTS["duel-create"]=async el=>{
  const L="ABCDEFGHJKLMNPQRSTUVWXYZ";if(el)el.disabled=true;
  for(let n=0;n<4;n++){let c="";for(let k=0;k<4;k++)c+=L[Math.floor(Math.random()*L.length)];if(await joinDuel(c,true))return;}
  if(el)el.disabled=false;toast("Impossible de créer un duel pour l’instant.");
};
ACTS["duel-share"]=async()=>{
  const c=DUEL.code;if(!c)return;const u=location.origin+location.pathname+"#jeu-duel";
  const txt="Duel de cinéma sur La Bobine du jour : ouvre Jouer → Duel → Rejoindre et tape le code "+c+".";
  try{if(navigator.share){await navigator.share({title:"Duel de cinéma",text:txt,url:u});return;}}catch(e){if(e&&e.name==="AbortError")return;}
  try{await navigator.clipboard.writeText(txt+" "+u);toast("Invitation copiée : colle-la dans un message.");}catch(e){toast("Code du duel : "+c);}
};
ACTS["duel-leave"]=()=>{leaveDuel();viewDuel();};
ACTS["duel-again"]=()=>{DUEL.counted=false;DUEL.xp=0;startDuelRound();};
ACTS["duel-ans"]=el=>{
  if(DUEL.lock||DUEL.done)return;
  const k=+el.dataset.k,q=DUEL.qs[DUEL.i],ok=DUEL.opts[k]===q.o[0];
  DUEL.lock=true;DUEL.fb={k:k,ok:ok};if(ok)DUEL.score++;
  drawDuel();
  setTimeout(()=>{
    DUEL.fb=null;DUEL.i++;DUEL.lock=false;
    if(DUEL.i>=DUEL.qs.length){DUEL.done=true;DUEL.counted=false;}
    if(DUEL.room)DUEL.room.presence({score:DUEL.score,n:DUEL.i,done:DUEL.done,epoch:DUEL.epoch}).catch(()=>{});
    if(location.hash==="#jeu-duel")drawDuel();
  },700);
};
ROUTES["jeu-duel"]=viewDuel;
