"use strict";
/* ===================== v104 : La Carte du cinéma, suite =====================
   Chargé en dernier (après compte.js). Ajoute : une carte par pays (niveaux générés depuis les fiches du site),
   un boss voilé (image floue qui se précise à chaque coup porté), le mode « sans erreur » (étoile d'or),
   l'affiche finale à télécharger et le classement des étoiles entre amis.
   Données : S.games.aventure.lv["pays-<k>"], .pseed (graine par pays), .or (étoiles d'or : date ou true), .veil (bonus déjà gagnés). */
const AVP_MIN=5;
const AVP_IC={francais:"🗼",belge:"🍟",hollywood:"🗽",canadien:"🍁",mexicain:"🌵",argentin:"🧉",bresilien:"🦜",chilien:"🏔️",britannique:"☂️",espagnol:"💃",italien:"🛵",allemand:"🏰",scandinave:"❄️",russe:"🪆",iranien:"🕌",indien:"🪷",chinois:"🐉",japonais:"⛩️",coreen:"🏙️",asiese:"🌏",africain:"🌍",oceanie:"🦘",esteurope:"🌲",moyenorient:"🏺",amlatine:"🌴"};
const AV_ROMAN=["I","II","III","IV","V","VI","VII"];
function avpFilms(k){return FILMS.filter(f=>f.p===k);}
function avpPlayable(k){return avpFilms(k).length>=AVP_MIN;}
function avpShort(k){return paysNom(k).split(",")[0].replace(" et soviétique","").replace("Australie et Nouvelle-Zélande","Océanie").replace("Russie et URSS","Russie").replace("Asie du Sud-Est","Asie du S.-E.").replace("Amérique latine (autres)","Amérique latine");}
function avpHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function avpRng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
function avpClean(s){return String(s||"").replace(/\*/g,"");}

/* ---------- génération d'une carte de pays (graine stable jusqu'à la fin de la partie) ---------- */
const AVP_CACHE={};
function avpLv(id){
  const m=/^pays-([a-z]+)$/.exec(id||"");if(!m)return null;
  const k=m[1];if(!PAYS.includes(k)||!FILMS.length||!avpPlayable(k))return null;
  const st=avSt();st.pseed=st.pseed||{};
  const seed=(avpHash(k)+(+st.pseed[id]||0)*7919)>>>0,ck=id+":"+seed;
  if(AVP_CACHE[ck])return AVP_CACHE[ck];
  /* v105 : France, Japon, États-Unis ont une carte écrite à la main (aventure-pays.js), jouée une partie sur deux */
  if(typeof AVP_MAIN!=="undefined"&&AVP_MAIN[k]&&!((+st.pseed[id]||0)%2)){
    const M=AVP_MAIN[k],cc=(typeof CATS!=="undefined"&&CATS[k])||{c1:"#1D2B4F",c2:"#5A3E8C"},nm=paysNom(k);
    const msc=M.sc.map(s=>{if(s.k!=="rencontre"||s.pic)return s;const ci=CINEASTES.find(x=>x.nom===s.who);return Object.assign({},s,{pic:ci&&ci.ph||null});});
    const ml={id:id,pays:k,nom:nm,ep:"Carte du pays",lieu:M.lieu||(avpFilms(k).length+" films à connaître"),ic:AVP_IC[k]||"🌍",c1:cc.c1,c2:cc.c2,frag:"Tampon « "+nm+" »",
      intro:M.intro,fin:M.fin+" La prochaine partie sera tirée au sort parmi les films du pays, puis l’histoire reviendra.",sc:msc,veilId:M.veilId,boss:Object.assign({},M.boss,{q:M.boss.q.slice(0,6)}),main:true};
    AVP_CACHE[ck]=ml;return ml;
  }
  const r=avpRng(seed),rp=a=>a[Math.floor(r()*a.length)],rs=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;};
  const nom=paysNom(k),fs=rs(avpFilms(k)),others=rs(FILMS.filter(f=>f.p!==k));
  const uniq=(arr,n,bad)=>{const out=[];arr.forEach(x=>{if(out.length<n&&x&&!out.includes(x)&&!(bad||[]).includes(x))out.push(x);});return out;};
  const decT=(good,n)=>uniq(fs.concat(others).map(f=>f.t),n,[good.t]);
  const dirs=uniq(fs.map(f=>f.r).concat(others.map(f=>f.r)),40,[]);
  const wrongT=t=>{const x=FILMS.find(y=>y.t===t);return x?"Non : "+t+" est de "+x.r+" ("+x.a+").":"Ce n’est pas ce film.";};
  const fact=f=>{const c=CINEASTES.find(x=>x.nom===f.r);if(c&&c.anecdote&&r()<0.5)return "À propos de "+c.nom+" : "+avpClean(c.anecdote);return avpClean((f.i&&(f.i[1]||f.i[0]))||(f.t+" ("+f.a+"), de "+f.r+"."));};
  const f1=fs[0],f2=fs[1%fs.length];
  const sc=[];
  sc.push({k:"image",t:"L’image mystère",txt:"Dans les archives d’une cinémathèque de "+nom+", Bobinette déplie une photo de tournage sans légende.",img:f1.id,q:"De quel film vient cette image ?",
    o:[[f1.t,1,"Exact : "+f1.t+" ("+f1.a+"), de "+f1.r+"."]].concat(decT(f1,3).map(t=>[t,0,wrongT(t)])),fact:fact(f1)});
  sc.push({k:"choix",t:"Le carton du générique",txt:"Le carton du générique s’est effacé : il ne reste que le titre et l’année. Qui a signé la mise en scène ?",q:"Qui a réalisé « "+f2.t+" » ("+f2.a+") ?",
    o:[[f2.r,1,"Oui : "+f2.r+" signe ce film en "+f2.a+"."]].concat(uniq(dirs,3,[f2.r]).map(d=>[d,0,"Non, "+d+" n’a pas réalisé ce film."])),fact:fact(f2)});
  const byY={};rs(fs).forEach(f=>{if(!byY[f.a])byY[f.a]=f;});
  const ord=Object.keys(byY).map(y=>byY[y]).slice(0,Math.min(5,Object.keys(byY).length));
  if(ord.length>=3)sc.push({k:"ordre",t:"Les bobines mélangées",txt:"Le projectionniste a fait tomber ses bobines. Remets ces films dans l’ordre de sortie, du plus ancien au plus récent.",
    items:ord.map(f=>[f.t,f.a]),fact:"Dans l’ordre : "+ord.slice().sort((a,b)=>a.a-b.a).map(f=>f.t+" ("+f.a+")").join(", ")+"."});
  const pd=[],seenD={};fs.forEach(f=>{if(pd.length<4&&!seenD[f.r]){seenD[f.r]=1;pd.push(f);}});
  if(pd.length>=3)sc.push({k:"paires",t:"Le plan de table du festival",txt:"Au dîner du festival, les cartons ont été mélangés. Remets chaque cinéaste face à son film.",p:pd.map(f=>[f.r,f.t]),fact:fact(rp(pd))});
  else{const py=ord.slice(0,4);if(py.length>=3)sc.push({k:"paires",t:"Les dates du festival",txt:"Le programme du festival a perdu ses dates. Remets chaque film face à son année.",p:py.map(f=>[f.t,String(f.a)]),fact:fact(rp(py))});}
  const cins=rs(CINEASTES.filter(c=>c.p===k&&fs.some(f=>f.r===c.nom)));
  if(cins.length){
    const c=cins[0],his=fs.filter(f=>f.r===c.nom),good=his.find(f=>f!==f1&&f!==f2)||his[0];
    const dec=uniq(fs.filter(f=>f.r!==c.nom).concat(others).map(f=>f.t),3,[good.t]);
    sc.push({k:"rencontre",t:"Rencontre avec "+c.nom,txt:"Dans le hall de la cinémathèque, "+c.nom+" ("+c.vie+") t’attend : « Réponds juste, et je te confie mon carnet de notes. »",who:c.nom,pic:c.ph||null,q:"Lequel de ces films a été réalisé par "+c.nom+" ?",
      o:[[good.t,1,"« Bien vu : "+good.t+", "+good.a+". »"]].concat(dec.map(t=>[t,0,"« Celui-là n’est pas de moi. »"])),fact:avpClean(c.anecdote||c.accroche||fact(good)),
      obj:{id:"carnet-"+k,ic:"📓",nom:"Le carnet de "+c.nom,txt:"Au duel : écarte deux mauvaises réponses, une fois."}});
  }else{
    const f=fs.find(x=>x!==f1&&x!==f2&&x.i&&x.i[0])||f1;
    sc.push({k:"rencontre",t:"Rencontre avec la projectionniste",txt:"La projectionniste de la cinémathèque te lit une fiche : « "+dvMask(f.i&&f.i[0],f)+" »",who:"La projectionniste",pic:null,q:"De quel film parle la fiche ?",
      o:[[f.t,1,"« C’est bien lui : "+f.t+", "+f.a+". »"]].concat(decT(f,3).map(t=>[t,0,"« Non, ce n’est pas celui-là. »"])),fact:fact(f),
      obj:{id:"carnet-"+k,ic:"📓",nom:"Le carnet de la projectionniste",txt:"Au duel : écarte deux mauvaises réponses, une fois."}});
  }
  /* boss : 6 questions générées, la bonne réponse en premier */
  const bq=[],pickF=i=>fs[i%fs.length];
  const yearQ=f=>{const off=rs([-12,-8,-5,-3,3,5,8,12]).slice(0,3);return {q:"En quelle année sort « "+f.t+" » ?",o:[String(f.a)].concat(off.map(o=>String(f.a+o)))};};
  bq.push(yearQ(pickF(2)));
  {const f=pickF(3);bq.push({q:"Qui a réalisé « "+f.t+" » ?",o:[f.r].concat(uniq(dirs,3,[f.r]))});}
  {const f=fs.find((x,i)=>i>=4&&x.i&&x.i[0])||fs.find(x=>x.i&&x.i[0]&&x!==f1);if(f)bq.push({q:"« "+dvMask(f.i[0],f)+" » De quel film parle-t-on ?",o:[f.t].concat(decT(f,3))});}
  if(ord.length>=4){const four=rs(ord).slice(0,4),old=four.slice().sort((a,b)=>a.a-b.a)[0];bq.push({q:"Lequel de ces films est sorti le premier ?",o:[old.t].concat(four.filter(f=>f!==old).map(f=>f.t))});}
  const veilF=fs.find(f=>f.leg&&f!==f1&&TMDB[f.id]&&TMDB[f.id].b)||fs.find(f=>f!==f1&&f!==f2&&TMDB[f.id]&&TMDB[f.id].b)||f2;
  {const f=fs.find(x=>x!==f1&&x!==veilF&&TMDB[x.id]&&TMDB[x.id].b);if(f)bq.push({img:f.id,q:"De quel film vient cette image ?",o:[f.t].concat(decT(f,3))});}
  {const f=fs.find((x,i)=>i>=5&&x.i&&x.i[2]);if(f)bq.push({q:"« "+dvMask(f.i[2],f)+" » De quel film parle-t-on ?",o:[f.t].concat(decT(f,3))});}
  for(let i=6;bq.length<6&&i<6+fs.length;i++)bq.push(yearQ(pickF(i)));
  const c=(typeof CATS!=="undefined"&&CATS[k])||{c1:"#1D2B4F",c2:"#5A3E8C"};
  const l={id:id,pays:k,nom:nom,ep:"Carte du pays",lieu:fs.length+" films à connaître",ic:AVP_IC[k]||"🌍",c1:c.c1,c2:c.c2,frag:"Tampon « "+nom+" »",
    intro:(typeof PAYS_INFO!=="undefined"&&PAYS_INFO[k])||("Un voyage dans le cinéma : "+nom+"."),
    fin:"Le tampon « "+nom+" » rejoint ton passeport. Chaque nouvelle partie tire d’autres questions parmi les films du pays.",
    sc:sc,veilId:veilF.id,
    boss:{nom:"Le Gardien de la cinémathèque",ic:AVP_IC[k]||"🌍",txt:"Le gardien de la cinémathèque de "+nom+" garde la dernière bobine du pays. Réponds à ses questions avant que sa lanterne ne s’éteigne.",q:bq.filter(q=>q.o.length===4&&new Set(q.o).size===4).slice(0,6)}};
  if(l.boss.q.length<3)l.boss.q=bq.slice(0,6);
  AVP_CACHE[ck]=l;return l;
}
const _avLv=avLv;avLv=function(id){return _avLv(id)||avpLv(id);};
const _avUnlocked=avUnlocked;avUnlocked=function(l){return l&&l.pays?avpPlayable(l.pays):_avUnlocked(l);};
/* les portraits de cinéastes (assets /_blob/) peuvent servir d'image de rencontre */
const _avPoster=avPoster;avPoster=function(x){return x&&String(x).indexOf("/_blob/")===0?x:_avPoster(x);};
PATTERNS.push({re:/^jeu-aventure-(pays-[a-z]+)$/,fn:m=>avOpen(m[1])});

/* ---------- boss voilé : une image floue qui se précise à chaque coup porté ---------- */
const AV_VEIL={
  /* copies des images du domaine public en assets : le nom du fichier ne trahit pas la réponse */
  pionniers:{u:"img/voyage-lune.jpg",t:"Le Voyage dans la Lune",a:1902,src:"https://commons.wikimedia.org/wiki/File:A_Trip_to_the_Moon_(Le_Voyage_dans_la_Lune).jpg"},
  muet:{u:"img/golem.jpg",t:"Le Golem",a:1920,src:"https://commons.wikimedia.org/wiki/File:The_Golem_(1920)_-_1.jpg"},
  agedor:{id:"boulevard-crepuscule"},nv:{id:"quatre-cents-coups"},nh:{id:"parrain"},blockbuster:{id:"retour-vers-le-futur"},auj:{id:"dune-2"}
};
function avVeil(l){
  if(!l)return null;
  const d=l.pays?{id:l.veilId}:AV_VEIL[l.id];if(!d)return null;
  if(d.u)return {u:d.u,t:d.t,a:d.a,cr:'Image : domaine public, <a href="'+d.src+'" target="_blank" rel="noopener">Wikimedia Commons ↗</a>'};
  const f=filmById(d.id),t=TMDB[d.id];if(!f||!t||!t.b)return null;
  return {u:t.b,t:f.t,a:f.a,fid:f.id,cr:'Image : <a href="https://www.themoviedb.org/movie/'+t.id+'" target="_blank" rel="noopener">TMDB ↗</a>'};
}
function avVeilOpts(l,v){
  const near=FILMS.filter(f=>f.t!==v.t&&(l.pays?f.p===l.pays:Math.abs(f.a-v.a)<=15));
  const far=FILMS.filter(f=>f.t!==v.t&&!near.includes(f));
  const dec=shuffle(near).slice(0,3).map(f=>f.t);
  shuffle(far).forEach(f=>{if(dec.length<3&&!dec.includes(f.t))dec.push(f.t);});
  return shuffle([v.t].concat(dec));
}
const _avBossDraw=avBossDraw;
avBossDraw=function(){
  _avBossDraw();
  const g=G.av;if(!g||!g.boss)return;
  const B=g.boss,l=g.l,v=avVeil(l),head=document.querySelector(".av-boss");
  if(head&&l.pays){const e=head.querySelector(".eyebrow");if(e)e.textContent="Le gardien du pays";}
  if(!v||!head)return;
  const max=l.boss.q.length||1,blur=(18*Math.max(0,B.hp)/max).toFixed(1);
  head.insertAdjacentHTML("beforeend",'<div class="av-veil" title="Le film caché du gardien"><img loading="lazy" decoding="async" src="'+esc(v.u)+'" alt="Image floue d’un film caché" style="filter:blur('+blur+'px)"></div>');
  if(!B.started)return;
  const st=avSt2();st.veil=st.veil||{};
  let bar;
  if(B.veilRes)bar='<p class="fb '+(B.veilRes.ok?"ok":"ko")+'">'+(B.veilRes.ok?"🖼️ Bien vu, c’est "+esc(v.t)+(B.veilRes.bonus?" · +"+B.veilRes.bonus+" bobine"+(B.veilRes.bonus>1?"s":"")+" de pellicule":"")+" !":"🖼️ Raté : l’image se dévoilera à la victoire.")+'</p>';
  else if(B.veilOpen)bar='<p><b>Quel est le film caché derrière le gardien ?</b> <span class="muted">Le chrono est en pause.</span></p><div class="opts">'+B.veilOpts.map((o,i)=>'<button class="opt" data-act="avv-a" data-i="'+i+'"><span class="k">'+"ABCD"[i]+'</span><span>'+esc(o)+'</span></button>').join("")+'</div><div class="row"><button class="btn ghost" data-act="avv-x">Revenir au duel</button></div>';
  else bar='<div class="row" style="justify-content:space-between"><span class="muted">🖼️ Une image se cache derrière le gardien : elle se précise à chaque coup porté.</span>'+(B.fb||B.lock?'':'<button class="btn ghost" data-act="avv-open">Deviner le film caché'+(st.veil[l.id]?'':' · bonus '+(1+B.hp)+' 🎞️')+'</button>')+'</div>';
  const card=document.querySelector(".av-play .av-card");
  if(card)card.insertAdjacentHTML("afterend",'<div class="av-veilbar">'+bar+'</div>');
};
ACTS["avv-open"]=()=>{const g=G.av,B=g&&g.boss;if(!B||B.lock||B.veilRes||!avVeil(g.l))return;clearTimeout(B.tid);B.lock=true;B.veilOpen=true;B.veilOpts=B.veilOpts||avVeilOpts(g.l,avVeil(g.l));avBossDraw();};
ACTS["avv-x"]=()=>{const g=G.av,B=g&&g.boss;if(!B||!B.veilOpen)return;B.veilOpen=false;B.lock=false;avBossDraw();};
ACTS["avv-a"]=el=>{
  const g=G.av,B=g&&g.boss;if(!B||!B.veilOpen)return;
  const v=avVeil(g.l),ok=B.veilOpts[+el.dataset.i]===v.t,st=avSt2();st.veil=st.veil||{};
  let bonus=0;if(ok&&!st.veil[g.l.id]){bonus=1+B.hp;st.film+=bonus;st.veil[g.l.id]=todayStr();save();}
  B.veilRes={ok:ok,bonus:bonus};B.veilOpen=false;B.lock=false;avBossDraw();
};

/* ---------- mode « sans erreur » : une seule bobine, une étoile d'or ---------- */
const _avStart=avStart;
avStart=function(id,resume,sans){_avStart(id,sans?false:resume);if(sans&&G.av){G.av.sans=true;G.av.lives=1;avScene();}};
ACTS["avn-start"]=el=>{avStart(el.dataset.v,el.dataset.r==="1",el.dataset.s==="1");};
const _avTop=avTop;
avTop=function(){const h=_avTop(),g=G.av;return g&&g.sans?h.replace(/<\/div>$/,'<span class="av-sans" title="Mode sans erreur : une seule erreur et l’étoile d’or s’envole">⭐ Sans erreur</span></div>'):h;};
const _avLose=avLose;
avLose=function(boss){const g=G.av;if(g&&g.sans)return avSansFail(boss?"boss":"scene");return _avLose(boss);};
function avSansFail(where){
  const g=G.av;if(!g)return viewAventure();g.sansFail=where;
  app().innerHTML=avTop()+'<section class="card av-burn"><p class="av-big">⭐</p><h2>Une erreur : l’étoile d’or s’envole</h2><p>Le mode sans erreur ne pardonne rien. Recommence depuis le début, ou termine en mode normal avec trois bobines (sans étoile d’or).</p><div class="row"><button class="btn primary" data-act="avs-again">Recommencer sans erreur</button><button class="btn ghost" data-act="avs-normal">Continuer en mode normal</button><a class="btn ghost" href="#jeu-aventure">Retour à la carte</a></div></section>';
}
ACTS["avs-again"]=()=>{const g=G.av;if(!g)return viewAventure();avStart(g.l.id,false,true);};
ACTS["avs-normal"]=()=>{const g=G.av;if(!g)return viewAventure();const w=g.sansFail;g.sans=false;g.lives=3;g.lost=false;g.fb=null;g.ok=false;if(w==="duel"){avDuelStart();return;}avScene();};

/* ---------- fin d'une carte de pays ---------- */
function avpFinish(){
  const g=G.av,l=g.l,st=avSt2(),prev=st.lv[l.id],stars=avStarsFor(g.err),first=!prev;
  let xp=0,stamp=false;
  if(first){avFilm(3);xp=gain(20+10*stars);}else if(stars>prev.stars)xp=gain(10*(stars-prev.stars));else xp=gameGain(3);
  st.lv[l.id]={stars:Math.max(stars,prev?prev.stars:0),done:prev?prev.done:todayStr()};
  if(st.cur&&st.cur.id===l.id)delete st.cur;
  st.pseed=st.pseed||{};st.pseed[l.id]=(+st.pseed[l.id]||0)+1;
  if(!S.stamps[l.pays]){S.stamps[l.pays]=todayStr();stamp=true;xp+=gain(5);}
  st.played=(st.played||0)+1;markActive();save();
  app().innerHTML='<div class="av-win" style="--c1:'+l.c1+';--c2:'+l.c2+'"><div class="av-stamp"><span>'+l.ic+'</span><b>'+esc(l.nom)+'</b><small>Carte du pays</small></div>'+
    '<h1>Carte terminée !</h1>'+avStars(stars)+'<p>'+esc(l.fin)+'</p>'+
    '<div class="row" style="justify-content:center">'+(xp?'<span class="pill gold">+'+xp+' XP</span>':'')+(first?'<span class="pill gold">+3 bobines de pellicule</span>':'')+(stamp?'<span class="pill gold">Tampon ajouté au passeport</span>':'')+'<span class="pill">'+g.err+' bobine'+(g.err>1?"s":"")+' perdue'+(g.err>1?"s":"")+'</span></div>'+
    '<div class="row" style="justify-content:center;margin-top:18px"><a class="btn primary" href="#jeu-aventure-'+l.id+'">Rejouer (nouvelles questions)</a><a class="btn ghost" href="#jeu-aventure">Retour à la carte</a><a class="btn ghost" href="#pays-'+l.pays+'">Page du pays</a></div><p class="note">Images : TMDB.</p></div>';
  G.av=null;
}
const _avFinish=avFinish;
avFinish=function(){
  const g=G.av;if(!g)return;
  const l=g.l,st=avSt2(),gold=!!g.sans&&g.err===0,v=avVeil(l);
  let goldNew=false;
  if(gold){st.or=st.or||{};if(!st.or[l.id]){goldNew=true;st.or[l.id]=todayStr();}}
  if(l.pays)avpFinish();else _avFinish();
  const xp=goldNew?gain(20):0;save();
  const w=document.querySelector(".av-win");
  if(w){
    let h="";
    if(gold)h+='<p class="av-gold">⭐ Étoile d’or : parcours bouclé sans la moindre erreur'+(xp?' · +'+xp+' XP':'')+'</p>';
    if(v)h+='<figure class="av-veilwin"><img loading="lazy" decoding="async" src="'+esc(v.u)+'" alt="'+esc(v.t)+'" loading="lazy"><figcaption>Le film caché du gardien : <b>'+esc(v.t)+'</b> ('+v.a+')'+(v.fid?' · <a href="#film-'+v.fid+'">fiche</a>':'')+'<br><span class="note">'+v.cr+'</span></figcaption></figure>';
    const rows=w.querySelectorAll(".row");if(rows.length)rows[rows.length-1].insertAdjacentHTML("beforebegin",h);else w.insertAdjacentHTML("beforeend",h);
  }
  if(typeof syncProfile==="function")syncProfile();
};

/* ---------- score public : total d'étoiles, étoiles d'or ---------- */
function avScore(){
  const st=avSt2();let s=0,n=0,o=0;
  Object.keys(st.lv).forEach(k=>{const r=st.lv[k];if(r){n++;s+=(+r.stars||0);}});
  Object.keys(st.or||{}).forEach(k=>{if(st.or[k])o++;});
  return {s:s,o:o,n:n};
}
(function(){const md=myProfileData;myProfileData=function(){const d=md.apply(this,arguments);try{d.carte=avScore();}catch(e){}return d;};})();
function avRankScore(p){
  const c=p&&(p.carte||p.etoiles);
  if(typeof c==="number")return {s:c,o:0,n:0};
  return c&&typeof c==="object"?{s:+c.s||+c.total||+c.etoiles||0,o:+c.o||+c.or||0,n:+c.n||0}:{s:0,o:0,n:0};
}
async function avRankLoad(){
  const box=document.getElementById("av-rank");if(!box)return;
  if(!DB||!UID){box.innerHTML='<p class="muted">'+(noAccMsg("Le classement arrivera avec les comptes, bientôt.","Le classement apparaît quand tu utilises le site partagé (connecté à claude.ai)."))+'</p>';return;}
  if(typeof syncProfile==="function")syncProfile();
  const A=typeof amis==="function"?amis():{},fr=Object.keys(A).filter(id=>A[id]&&A[id].st==="ok"&&okId(id));
  let rows=[];
  try{
    if(fr.length){
      const got=await Promise.all(fr.slice(0,40).map(id=>DB.doc("profils/"+id).get().then(s=>s.exists?Object.assign({id:id},s.data()):null).catch(()=>null)));
      rows=got.filter(Boolean);
    }else{
      const snap=await DB.collection("profils").orderBy("xp","desc").limit(50).get();
      rows=snap.docs.map(d=>Object.assign({id:d.id},d.data())).filter(r=>r.id!==UID);
    }
  }catch(e){console.warn("Classement des étoiles",e);}
  rows=rows.map(r=>Object.assign(r,{sc:avRankScore(r)})).filter(r=>r.sc.s>0);
  rows.push({id:UID,me:true,sc:avScore(),av:typeof avPublic==="function"?avPublic():null});
  rows.sort((a,b)=>b.sc.s-a.sc.s||b.sc.o-a.sc.o);
  const names={},urls={};
  if(USER){try{const ps=await USER.profiles(rows.map(r=>r.id));rows.forEach(r=>{names[r.id]=(ps[r.id]&&ps[r.id].name)||"";urls[r.id]=ps[r.id]&&ps[r.id].avatarUrl;});}catch(e){}}
  const b=document.getElementById("av-rank");if(!b)return;
  b.innerHTML='<ol class="avr">'+rows.slice(0,20).map((r,i)=>{const nm=r.me?"Toi":(names[r.id]||"Un cinéphile");
    return '<li class="'+(r.me?"me":"")+'"><span class="avr-n">'+(i+1)+'</span>'+avHTML(r.av,urls[r.id],"av-s",nm)+'<b>'+esc(nm)+'</b><span class="avr-s">'+r.sc.s+' ★'+(r.sc.o?' · '+r.sc.o+' ⭐':'')+'</span></li>';}).join("")+'</ol>'+
    '<p class="note">'+(fr.length?"Toi et tes amis, selon le total d’étoiles (époques et pays), puis les étoiles d’or.":"Tu n’as pas encore d’amis sur le site : voici tous les profils visibles. Ajoute des amis pour un classement entre vous.")+' <a href="#classement-etoiles">Classement complet</a></p>';
}

/* ---------- affiche finale : 7 bandes, une par époque ---------- */
function avfStrip(st){
  return '<div class="avf-p" aria-hidden="true">'+AV_LV.map((l,i)=>{const u=avPoster(AV_POST[l.id]),ok=!!st.lv[l.id];return '<span class="avf-s'+(ok?" on":"")+'" style="--c1:'+l.c1+';--c2:'+l.c2+'">'+(ok&&u?'<img loading="lazy" decoding="async" src="'+esc(u)+'" alt="" loading="lazy">':'<i>'+(ok?l.ic:"?")+'</i>')+'<small>'+AV_ROMAN[i]+'</small></span>';}).join("")+'</div>';
}
function avfImg(u){return new Promise(res=>{if(!u)return res(null);const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=u;});}
async function avfBlob(){
  const W=1200,H=1800,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;}catch(e){}
  const st=avSt2(),sc=avScore(),F="'EB Garamond', Georgia, serif",n=AV_LV.length,L=60,R=W-60,top=270,bot=1460,sw=(R-L)/n;
  x.fillStyle="#0E1118";x.fillRect(0,0,W,H);
  x.textAlign="center";x.fillStyle="#F0A73C";x.font="600 30px "+F;x.fillText("LA BOBINE DU JOUR",W/2,96);
  x.fillStyle="#E8EAF0";x.font="700 96px "+F;x.fillText("La Carte du cinéma",W/2,190,W-120);
  x.fillStyle="#9AA2B3";x.font="italic 34px "+F;x.fillText("Les sept fragments de pellicule, de 1895 à aujourd’hui",W/2,238,W-120);
  const ims=await Promise.all(AV_LV.map(l=>avfImg(avPoster(AV_POST[l.id]))));
  ims.forEach((im,i)=>{
    const l=AV_LV[i],x0=Math.round(L+i*sw),w=Math.round(L+(i+1)*sw)-x0,h=bot-top;
    const gr=x.createLinearGradient(0,top,0,bot);gr.addColorStop(0,l.c1);gr.addColorStop(1,l.c2);x.fillStyle=gr;x.fillRect(x0,top,w,h);
    if(im){const s=Math.max(w/im.width,h/im.height),iw=im.width*s,ih=im.height*s;x.save();x.beginPath();x.rect(x0,top,w,h);x.clip();x.drawImage(im,x0+(w-iw)/2,top+(h-ih)/2,iw,ih);x.restore();}
    x.fillStyle="rgba(6,7,11,.72)";x.fillRect(x0,bot-104,w,104);
    x.fillStyle="#E8B54A";x.font="700 40px "+F;x.fillText(AV_ROMAN[i],x0+w/2,bot-58);
    x.fillStyle="#E8EAF0";x.font="19px "+F;x.fillText(String(l.ep).replace(/\s+/g," "),x0+w/2,bot-24,w-10);
  });
  x.fillStyle="#E8B54A";for(let i=1;i<n;i++)x.fillRect(Math.round(L+i*sw)-2,top,4,bot-top);
  x.strokeStyle="#E8B54A";x.lineWidth=6;x.strokeRect(L-3,top-3,R-L+6,bot-top+6);
  const who=(typeof ME!=="undefined"&&ME&&ME.name)||"Cinéphile";
  x.fillStyle="#E8EAF0";x.font="600 54px "+F;x.fillText(who,W/2,1560,W-120);
  x.fillStyle="#F0A73C";x.font="36px "+F;x.fillText(sc.s+" étoiles · "+sc.o+" étoile"+(sc.o>1?"s":"")+" d’or · "+new Date().toLocaleDateString("fr-FR"),W/2,1620,W-120);
  x.fillStyle="#9AA2B3";x.font="22px "+F;x.fillText("Affiches : TMDB (themoviedb.org) · Le Voyage dans la Lune, Caligari : domaine public (Wikimedia Commons)",W/2,1730,W-80);
  return await new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(new Error("toBlob")),"image/png"));
}
ACTS["avf-dl"]=async el=>{
  const old=el.textContent;el.disabled=true;el.textContent="Préparation de l’affiche…";
  try{const b=await avfBlob(),r=await dlSave("affiche-la-carte-du-cinema.png",b,"image/png");if(r==="fail")toast("Téléchargement impossible ici.");}
  catch(e){console.warn(e);toast("Impossible de créer l’affiche.");}
  el.disabled=false;el.textContent=old;
};

/* ---------- page de la Carte : sections ajoutées ---------- */
const _viewAventure=viewAventure;
viewAventure=function(){
  _viewAventure();
  const root=app(),st=avSt2();st.or=st.or||{};
  const nOr=AV_LV.filter(l=>st.or[l.id]).length+PAYS.filter(k=>st.or["pays-"+k]).length;
  const hero=root.querySelector(".avm-hero .row");if(hero&&nOr)hero.insertAdjacentHTML("beforeend",'<span class="pill gold">⭐ '+nOr+' étoile'+(nOr>1?"s":"")+' d’or</span>');
  AV_LV.forEach(l=>{if(!st.or[l.id])return;const t=root.querySelector('.avm-c[data-v="'+l.id+'"] .avm-t');if(t)t.insertAdjacentHTML("beforeend",'<span class="avm-or">⭐ Étoile d’or</span>');});
  const got=AV_LV.filter(l=>st.lv[l.id]).length;
  const poster='<section class="lb-sec">'+lbHead("L’AFFICHE FINALE")+'<div class="avf">'+avfStrip(st)+'<div class="avf-t"><b>'+got+' / 7 bandes</b><p class="muted">'+(got>=7?"Ton affiche est complète : télécharge-la en haute définition (PNG, 1200 × 1800).":"Chaque époque terminée colore une bande de l’affiche. À 7 / 7, tu pourras la télécharger.")+'</p>'+(got>=7?'<button class="btn primary" data-act="avf-dl">⬇ Télécharger l’affiche</button>':'')+'<p class="muted">Rejoue une époque terminée en mode « sans erreur » pour gagner son étoile d’or.</p></div></div></section>';
  const strip=root.querySelector(".avm-strip"),stripSec=strip&&strip.closest(".lb-sec");
  if(stripSec)stripSec.insertAdjacentHTML("afterend",poster);
  const nP=PAYS.filter(avpPlayable).length;
  const tiles=PAYS.map(k=>{const p=MAP_POS[k]||[1,1],ok=avpPlayable(k),res=st.lv["pays-"+k],style='grid-column:'+p[0]+';grid-row:'+p[1]+';'+grad(k);
    const inner='<span class="mt-n">'+esc(avpShort(k))+'</span><span class="mt-c">'+(ok?(res?res.stars+" ★"+(st.or["pays-"+k]?" ⭐":""):"▶ Jouer"):"🔒 Bientôt")+'</span>';
    return ok?'<a class="mtile avp-t'+(res?" st":"")+'" href="#jeu-aventure-pays-'+k+'" style="'+style+'" title="'+esc(paysNom(k))+'">'+inner+'</a>':'<span class="mtile avp-lock" style="'+style+'" title="'+esc(paysNom(k))+' : pas encore assez de films (au moins '+AVP_MIN+')">'+inner+'</span>';}).join("");
  const world='<section class="lb-sec">'+lbHead("LA CARTE DU MONDE")+'<p class="muted">Une carte par pays : cinq scènes et un gardien, tirées des films du site. '+nP+' pays jouables (au moins '+AVP_MIN+' films) ; les autres s’ouvriront quand la base grandira. Chaque carte terminée tamponne ton passeport de la <a href="#carte">Carte du monde</a>.</p><div class="mapwrap"><div class="map" role="list">'+tiles+'</div></div></section>';
  const grid=root.querySelector(".avm-grid"),gridSec=grid&&grid.closest(".lb-sec");
  if(gridSec)gridSec.insertAdjacentHTML("afterend",world);
  root.insertAdjacentHTML("beforeend",'<section class="lb-sec">'+lbHead("CLASSEMENT DES ÉTOILES")+'<div id="av-rank"><p class="muted">Chargement…</p></div></section>');
  avRankLoad();
};
ROUTES["jeu-aventure"]=viewAventure;

/* fiche d'époque ou de pays : bouton « sans erreur » une fois terminée */
const _avOpen=avOpen;
avOpen=function(id){
  _avOpen(id);
  const l=avLv(id);if(!l||!avUnlocked(l))return;
  const st=avSt2(),res=st.lv[l.id],last=app().lastElementChild;
  if(l.pays){
    const ep=app().querySelector(".av-ep .eyebrow");if(ep)ep.textContent="Carte du pays · "+l.lieu;
    app().querySelectorAll(".av-steps li.boss,[data-act=\"avn-start\"]").forEach(el=>{el.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent=n.textContent.replace("Le gardien de l’époque","Le gardien du pays").replace("l’époque","la carte");});});
  }
  if(!res||!last)return;
  const or=st.or&&st.or[l.id];
  last.insertAdjacentHTML("beforeend",'<button class="btn ghost" data-act="avn-start" data-v="'+l.id+'" data-s="1">⭐ Mode sans erreur</button>');
  last.insertAdjacentHTML("afterend",'<p class="muted">'+(or?'⭐ Étoile d’or déjà gagnée'+(typeof or==="string"?" le "+frDate(or):"")+'.':'Mode sans erreur : une seule bobine, aucune faute permise, et une étoile d’or à la clé (+20 XP).')+'</p>');
};

/* page d'un pays : lien vers sa carte ; Carte du monde : étoiles gagnées */
const _viewPays=viewPays;
viewPays=function(k){
  _viewPays(k);
  if(!PAYS.includes(k))return;
  const h=app().querySelector(".fiche-h");if(!h)return;
  const ok=avpPlayable(k),res=avSt().lv["pays-"+k];
  h.insertAdjacentHTML("afterend",'<a class="card avp-card" href="'+(ok?"#jeu-aventure-pays-"+k:"#jeu-aventure")+'"><span class="avp-ic" aria-hidden="true">'+(AVP_IC[k]||"🌍")+'</span><span><b>'+(ok?"Jouer la carte de ce pays":"La Carte du cinéma")+'</b><small>'+(ok?(res?"Ton meilleur score : "+res.stars+" ★. Rejoue pour de nouvelles questions.":"Cinq scènes et un gardien, tirés des films du pays."):"Pas encore assez de films de ce pays pour une carte (au moins "+AVP_MIN+").")+'</small></span></a>');
};
const _viewCarte=viewCarte;
viewCarte=function(){
  _viewCarte();
  const lv=avSt().lv;let any=false;
  PAYS.forEach(k=>{const r=lv["pays-"+k];if(!r)return;const a=app().querySelector('.mtile[href="#pays-'+k+'"]');if(a){any=true;a.insertAdjacentHTML("beforeend",'<span class="mt-av" title="Carte du cinéma : '+r.stars+' étoile'+(r.stars>1?"s":"")+'">'+r.stars+'★</span>');}});
  const m=app().querySelector(".mapwrap");
  if(m)m.insertAdjacentHTML("afterend",'<p class="note">'+(any?"★ : étoiles gagnées sur la carte du pays dans ":"Chaque pays a aussi sa carte de jeu dans ")+'<a href="#jeu-aventure">La Carte du cinéma</a>.</p>');
};
ROUTES.carte=viewCarte;
