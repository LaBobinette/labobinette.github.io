"use strict";
/* ===================== Jeux sans fin ===================== */
const G={};
/* affiches des jeux : { "jeu-xxx": "/_blob/<id>" } (images envoyées par l’utilisateur ou TMDB), affiches de l’utilisateur (Ran pour Idle Miner : affiche TMDB) */
/* images entières (non recadrées) : affichées en entier sur un fond flou */
const GAME_FIT={"jeu-plusmoins":1};
const GAME_TXT={"jeu-photogramme":"Devine le film depuis une image floue.","jeu-devine":"Des indices de moins en moins vagues.","jeu-plusmoins":"Quel film est le plus ancien, le plus long ?","jeu-frise":"Classe cinq films par date de sortie.","jeu-emojis":"Retrouve le film derrière les émojis.","jeu-vraifaux":"Anecdote vraie, ou intox ?","jeu-repliques":"De quel film vient cette réplique ?","jeu-casting":"Relie les acteurs à leurs films.","jeu-anagramme":"Remets les lettres du titre dans l’ordre.","jeu-duel":"Affronte un ami, en direct."};
function gImg(k){const u=GAME_IMG[k];if(!u)return '<i>'+(GAME_THEME[k]?GAME_THEME[k][2]:"🎬")+'</i>';return GAME_FIT[k]?'<img loading="lazy" decoding="async" class="lbg-bg" src="'+u+'" alt="" loading="lazy"><img loading="lazy" decoding="async" class="lbg-fg" src="'+u+'" alt="" loading="lazy">':'<img loading="lazy" decoding="async" src="'+u+'" alt="" loading="lazy">';}
const GAME_IMG={"jeu-anagramme":"img/jeux/e5c8d9cb34482c1fa89c7d450d0d110d.jpg","jeu-aventure":"img/jeux/03e546debef28df2e5c5be71bfe2ec2b.jpg","jeu-casting":"img/jeux/05a35d26a2daa57fb6056f33f492c588.jpg","jeu-devine-jour":"img/jeux/c39a9979d635c6ccbf718fe94c8322a8.jpg","jeu-devine":"img/jeux/dbbe1f158f8dcb0dfc44b5cd5dca2bba.jpg","jeu-duel":"img/jeux/63f467566d15612e7f4fc0c3548a3c99.jpg","jeu-emojis":"img/jeux/429223b1452f1f61a0a801e7018dcb64.jpg","jeu-frise":"img/jeux/da8c818d87a6aa209e13ae3e8725dee4.jpg","jeu-photogramme":"img/jeux/30bbcefbb32be1d3dfb0058efc62b5f0.jpg","jeu-plusmoins":"img/jeux/e625a948062032876f9da1cf9acf0986.jpg","jeu-repliques":"img/jeux/a0812b2ea6cd732b0b78ab82fbe5e19e.jpg","jeu-vraifaux":"img/jeux/6725382dd288cb72697143af8799cc2e.jpg","jeu-studio":"tmdb/ran-p.jpg"};
const DV_PTS=[100,80,60,40,20];
function gst(k){if(!S.games[k])S.games[k]={played:0};return S.games[k];}
function xpLine(){const l=gameXpLeft();return '<span class="pill'+(l?"":" now")+'">XP jeux restant aujourd’hui : '+l+' / '+GAME_CAP+'</span>';}
const GAME_THEME={"jeu-devine-jour":["#3B1E5A","#A23E6B","🔍"],"jeu-devine":["#3B1E5A","#A23E6B","🔍"],"jeu-photogramme":["#15171F","#4B5163","🎞️"],"jeu-plusmoins":["#0E3F4C","#2A8383","⚖️"],
  "jeu-frise":["#4A2E12","#A8742A","📅"],"jeu-marathon":["#6E1A1A","#C9502A","⏱️"],"jeu-emojis":["#7A3E0E","#B97A12","😀"],"jeu-vraifaux":["#173F31","#3F8A5C","❓"],
  "jeu-repliques":["#22306E","#4E6CC4","💬"],"jeu-casting":["#58224B","#B04D83","🎭"],"jeu-anagramme":["#253F1B","#5F7F2A","🔤"],"jeu-duel":["#7A1828","#2B4A86","⚔️"],"jeu-studio":["#17120D","#8A6424","🎬"],"jeu-aventure":["#183A52","#8A4E1E","🗺️"]};
function gameStyle(k){
  const t=GAME_THEME[k];if(!t)return "";
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><text x="14" y="46" font-size="28" opacity=".2">'+t[2]+'</text><text x="70" y="104" font-size="28" opacity=".2">'+t[2]+'</text></svg>';
  return "--g1:"+t[0]+";--g2:"+t[1]+";--gp:url('data:image/svg+xml,"+encodeURIComponent(svg)+"')";
}
/* v102 : chaque cadre d'explication porte une image de film en paysage ; un clic ouvre l'affiche du jeu */
const GAME_FILM={"jeu-devine-jour":"citizen-kane","jeu-devine":"vertigo","jeu-photogramme":"in-the-mood","jeu-plusmoins":"bon-brute-truand","jeu-frise":"odyssee-espace","jeu-marathon":"cours-lola","jeu-emojis":"amelie","jeu-vraifaux":"truman-show","jeu-repliques":"casablanca","jeu-casting":"huit-et-demi","jeu-anagramme":"playtime","jeu-duel":"il-etait-ouest","jeu-studio":"ran","jeu-aventure":"metropolis"};
function gameBg(k){const id=GAME_FILM[k],t=id&&TMDB[id];return t&&t.b?{u:t.b,f:filmById(id)}:null;}
ACTS["game-pic"]=el=>{const k=el.dataset.k,u=GAME_IMG[k]||(gameBg(k)||{}).u;if(!u)return;
  const d=document.createElement("div");d.className="lbx";d.setAttribute("role","dialog");d.setAttribute("aria-label","Image du jeu");
  d.innerHTML='<img loading="lazy" decoding="async" src="'+esc(u)+'" alt=""><button class="lbx-x" aria-label="Fermer">×</button>';d.addEventListener("click",()=>d.remove());document.body.appendChild(d);d.querySelector("button").focus();};
function gameHead(title,sub){
  const k=location.hash.slice(1),t=GAME_THEME[k],bg=t?gameBg(k):null;
  return back("#jouer","Jouer")+'<div class="section-h'+(t?" game-h":"")+(bg?" has-bg":"")+'"'+(t?' style="'+gameStyle(k)+(bg?';--gbg:url('+bg.u+')':'')+'" data-m="'+t[2]+'"':'')+'>'+
    (t&&(GAME_IMG[k]||bg)?'<button class="game-pic" data-act="game-pic" data-k="'+k+'" aria-label="Voir l’image du jeu">'+(GAME_IMG[k]?'<img loading="lazy" decoding="async" src="'+GAME_IMG[k]+'" alt="" loading="lazy">':'<span>⤢</span>')+'</button>':'')+
    (bg?'<span class="game-cr">Image : <em>'+esc(bg.f.t)+'</em> ('+bg.f.a+'), TMDB</span>':'')+'<p class="eyebrow">Jeu sans fin</p><h1>'+title+'</h1>'+(sub?'<p class="lede">'+sub+'</p>':'')+'</div><div class="row" style="margin:14px 0">'+xpLine()+'</div>';
}
function decorateGameTiles(){
  document.querySelectorAll('#app a.tile[href^="#jeu-"]').forEach(a=>{const k=a.getAttribute("href").slice(1);if(!GAME_THEME[k])return;a.classList.add("gtile");a.setAttribute("style",gameStyle(k));a.dataset.m=GAME_THEME[k][2];});
}
function decade(a){return Math.floor(a/10)*10;}
/* Grande base : les 240 fiches du site + la base du Film du soir (chargée en arrière-plan). 60 % des tirages viennent de la grande base quand elle est prête. */
function gPool(filter){
  if(typeof loadSoir==="function")loadSoir();
  /* v109 : la grande base ne garde que les films assez connus (au moins 1 000 votes TMDB) et au titre en alphabet latin */
  const base=FILMS.filter(filter),big=qzBig().filter(filter);
  return big.length&&(!base.length||Math.random()<0.6)?big:base;
}
/* v109 (quiz) : outils partagés de leurres et d’anti-répétition, préfixe qz */
function qzLatin(t){return !/[^\p{Script=Latin}\p{N}\p{P}\p{S}\p{Z}]/u.test(String(t||""));}
/* grande base filtrée (connus, alphabet latin), calculée une fois par chargement de la base */
function qzBig(){
  const S0=typeof SOIR!=="undefined"&&SOIR&&SOIR.f?SOIR.f:[];
  if(!G.qzB||G.qzB.n!==S0.length)G.qzB={n:S0.length,l:S0.filter(f=>f.nv>=1000&&qzLatin(f.t))};
  return G.qzB.l;
}
function qzMot(t){const n=norm(t);return (n.split(" ")[0]||n);}
function qzGen(g){return String(g||"").toLowerCase().split(/[\s,]+/).filter(w=>w.length>=4);}
/* n films proches de f (époque ±10 ans, même pays, même genre), tirés au hasard parmi les meilleurs ; jamais le même titre, ni la même série (premier mot du titre), ni un titre qui commence par l’autre */
function qzProche(f,cands,n,o){
  o=o||{};const nf=norm(f.t),mf=qzMot(f.t),gf=qzGen(f.g),seen=new Set([nf]),rows=[];
  for(const c of cands){
    if(!c||!c.t||c===f)continue;
    const gap=(c.a&&f.a)?Math.abs(c.a-f.a):0;
    let s=Math.max(0,gap-10)/10+gap/60;
    if(f.p&&c.p&&f.p!==c.p)s+=1.2;
    if(gf.length&&c.g&&!qzGen(c.g).some(x=>gf.includes(x)))s+=0.6;
    rows.push({c:c,s:s+Math.random()*1.5});
  }
  rows.sort((a,b)=>a.s-b.s);
  const out=[];
  for(const r of rows){const nc=norm(r.c.t);if(!nc||seen.has(nc)||nc.indexOf(nf)===0||nf.indexOf(nc)===0||qzMot(r.c.t)===mf)continue;seen.add(nc);out.push(r.c);if(out.length>=n)break;}
  return out;
}
/* ensemble des titres connus (fiches + grande base), pour distinguer « un autre film » d’une faute de frappe */
function qzTitres(){
  const big=typeof SOIR!=="undefined"&&SOIR&&SOIR.f?SOIR.f:[],k=FILMS.length+"|"+big.length;
  if(!G.qzT||G.qzT.k!==k){const m=new Set();FILMS.concat(big).forEach(x=>{const n=norm(x.t);if(n)m.add(n);});G.qzT={k:k,m:m};}
  return G.qzT.m;
}
/* mémoire des dernières questions d’un jeu (en mémoire, par session) */
function qzVu(jeu,cle,max){
  const m=G.qzRec=G.qzRec||{},l=m[jeu]=m[jeu]||[],vu=l.includes(cle);
  if(!vu){l.push(cle);while(l.length>(max||30))l.shift();}
  return vu;
}
function qzVuTest(jeu,cle){return ((G.qzRec||{})[jeu]||[]).includes(cle);}
function gShort(t,n){t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1).replace(/\s+\S*$/,"")+"…":t;}
function filmInfo(f){
  const dur=f.d?Math.floor(f.d/60)+" h "+pad(f.d%60):"";
  const sum=f.ov?gShort(f.ov,170):(f.i&&f.i[1]?f.i[1]:"");
  return '<span class="finfo"><b>'+esc(f.t)+'</b>'+(f.vo&&f.vo!==f.t?' <span class="muted">('+esc(f.vo)+')</span>':'')+' · '+(f.r?'de '+esc(f.r)+', ':'')+f.a+(f.p?', '+esc(paysNom(f.p)):'')+(dur?', '+dur:'')+(f.g?', '+esc(f.g):'')+'.'+(sum?' <span class="muted">'+esc(sum)+'</span>':'')+'</span>';
}
function filmLine(f){return '<em>'+esc(f.t)+'</em> <span class="muted">('+f.a+')</span>';}

/* ---------- Hub ---------- */
/* v105 : familles de jeux (filtre mémorisé pour la session) */
const JG={fam:(()=>{try{return localStorage.getItem("bobine-jfam")||"tous";}catch(e){return "tous";}})(),op:(()=>{try{return JSON.parse(sessionStorage.getItem("bobine-jop")||"{}")||{};}catch(e){return {};}})(),build:{}};
/* v108 (téléphone) : familles repliables, état mémorisé ; la grille n’est construite qu’à l’ouverture */
document.addEventListener("toggle",e=>{const d=e.target;if(!d||!d.matches||!d.matches("details.lbg-det"))return;const f=d.dataset.jf;JG.op[f]=d.open;try{sessionStorage.setItem("bobine-jop",JSON.stringify(JG.op));}catch(x){}if(d.open){const g=d.querySelector(".lbg");if(g&&!g.firstChild&&JG.build[f])g.innerHTML=JG.build[f]();}},true);
ACTS.jfam=el=>{JG.fam=el.dataset.f;try{localStorage.setItem("bobine-jfam",JG.fam);}catch(e){}const y=scrollY;viewJouer();scrollTo(0,y);};
function viewJouer(){
  setTab("jouer");
  const dv=gst("devine"),pm=gst("plusmoins"),fr=gst("frise"),em=gst("emojis"),t=todayStr();
  const dailyDone=dv.dailyDate===t;
  const av=Object.keys((gst("aventure").lv)||{}).filter(k=>!/^pays-/.test(k)).length,sd=S.games.studio&&S.games.studio.v;
  const feat=[
    ["jeu-devine-jour","Film mystère du jour",dailyDone?(dv.dailyWon?"Trouvé en "+dv.dailyClue+" indice"+(dv.dailyClue>1?"s":""):"Pas trouvé aujourd’hui"):"Cinq indices, une seule chance","Le même film pour tout le monde, jusqu’à 10 XP. Série : "+(dv.dailyStreak||0)+" j"],
    ["jeu-studio","Idle Miner Ciné",sd?"Ère « "+(typeof SD_ERAS!=="undefined"?SD_ERAS[S.games.studio.era||0].nom:"")+" » · "+(typeof sdN==="function"?sdN(S.games.studio.cash):"")+" billets":"Jeu idle (bêta)","Bâtis un empire du cinéma ; tes cartes boostent ton studio."],
    ["jeu-aventure","La Carte du cinéma",av?av+" / 7 époques":"Aventure (bêta)","De 1895 à aujourd’hui : énigmes, choix et un boss par époque."]
  ];
  const games=[
    ["jeu-photogramme","Photogramme et Affiche floue","Deux modes en images",gst("photogramme").best||gst("affiche").best?"Records "+(gst("photogramme").best||0)+" / "+(gst("affiche").best||0)+" pts":"—"],
    ["jeu-sixdegres","Six degrés",gst("sixdegres").daily&&gst("sixdegres").daily.d===todayStr()&&gst("sixdegres").daily.done?"Défi du jour fait ✓":"Défi du jour + partie libre",gst("sixdegres").won?gst("sixdegres").won+" chaîne"+(gst("sixdegres").won>1?"s":"")+" · record "+gst("sixdegres").best+" films":"—"],
    ["jeu-boxoffice","Box-office","Duel ou estimation",gst("boxoffice").best||gst("boxoffice2").best?"Records "+(gst("boxoffice").best||0)+" / "+(gst("boxoffice2").best||0):"—"],
    ["jeu-quiadit","Qui a dit ?","Citations de cinéastes",gst("quiadit").best?"Record "+gst("quiadit").best:"—"],
    ["jeu-devine","Devine le film","Partie libre",dv.bestSession?"Record "+dv.bestSession+" pts":"—"],
    ["jeu-plusmoins","Plus ou moins","Avant ou après ?",pm.best?"Record "+pm.best+" pts":"—"],
    ["jeu-frise","La frise","Remets dans l’ordre",fr.perfect?fr.perfect+" parfaite"+(fr.perfect>1?"s":""):"—"],
    ["jeu-repliques","La réplique culte","Qui a dit ça ?",gst("repliques").best?"Record "+gst("repliques").best:"—"],
    ["jeu-casting","Le casting","Qui joue dans quoi ?",gst("casting").best?"Record "+gst("casting").best:"—"],
    ["jeu-duel","Duel","À deux, en direct",gst("duel").played?(gst("duel").won||0)+" / "+gst("duel").played+" victoires":"—"]
  ];
  const FAM={"jeu-photogramme":"img","jeu-devine":"img","jeu-sixdegres":"gens","jeu-casting":"gens","jeu-quiadit":"gens","jeu-repliques":"gens","jeu-boxoffice":"dates","jeu-plusmoins":"dates","jeu-frise":"dates","jeu-duel":"deux"};
  const fams=[["img","Images","Reconnaître un film à l’œil"],["gens","Gens du cinéma","Acteurs, cinéastes, répliques"],["dates","Dates et chiffres","Années, chronologie, entrées"],["deux","À deux","En direct avec un ami"]];
  const cur=fams.some(f=>f[0]===JG.fam)?JG.fam:"tous";
  const card=g=>'<a class="lbg-c" href="#'+g[0]+'" title="'+esc(g[1])+'"><span class="lbg-p" style="'+gameStyle(g[0])+'"'+(GAME_IMG[g[0]]?' data-img="1"':'')+'>'+gImg(g[0])+(GAME_TXT[g[0]]?'<span class="lbg-x">'+GAME_TXT[g[0]]+'</span>':'')+'</span><b>'+g[1]+'</b><small>'+g[2]+'</small><em>'+g[3]+'</em></a>';
  const mob=matchMedia("(max-width:640px)").matches;
  const grid=f=>games.filter(g=>(FAM[g[0]]||"gens")===f[0]).map(card).join("");
  const shown=fams.filter(f=>cur==="tous"||f[0]===cur);
  JG.build={};
  const famHTML=mob?shown.map((f,i)=>{const op=JG.op[f[0]]===undefined?i===0:!!JG.op[f[0]];JG.build[f[0]]=()=>grid(f);return '<details class="lbg-grp lbg-det" data-jf="'+f[0]+'"'+(op?' open':'')+'><summary class="lbg-h">'+f[1]+' <small>'+games.filter(g=>(FAM[g[0]]||"gens")===f[0]).length+' jeux</small></summary><div class="lbg" data-jf="'+f[0]+'">'+(op?grid(f):'')+'</div></details>';}).join(""):shown.map(f=>'<div class="lbg-grp"><h3 class="lbg-h">'+f[1]+' <small>'+f[2]+'</small></h3><div class="lbg">'+grid(f)+'</div></div>').join("");
  app().innerHTML='<div class="lb-hello"><p class="eyebrow">Jouer</p><h1>La salle de <span>jeux</span></h1><p class="lede">Des parties sans fin pour enrichir ta culture. L’XP des jeux est plafonnée à '+GAME_CAP+' par jour.</p><div class="row">'+xpLine()+'</div></div>'+
    '<section class="lb-sec">'+lbHead("À LA UNE")+'<div class="lbg-feat">'+feat.map(g=>'<a class="lbg-f" href="#'+g[0]+'"><span class="lbg-p" style="'+gameStyle(g[0])+'"'+(GAME_IMG[g[0]]?' data-img="1"':'')+'>'+gImg(g[0])+'</span><span class="lbg-t"><small>'+g[2]+'</small><b>'+g[1]+'</b><span>'+g[3]+'</span></span></a>').join("")+'</div></section>'+
    '<section class="lb-sec">'+lbHead("PARTIES À VOLONTÉ")+'<nav class="lbg-fam" aria-label="Familles de jeux">'+[["tous","Tous les jeux"]].concat(fams).map(f=>'<button data-act="jfam" data-f="'+f[0]+'"'+(f[0]===cur?' aria-pressed="true"':' aria-pressed="false"')+'>'+f[1]+'</button>').join("")+'</nav>'+
      famHTML+'<p class="note">Affiches de Six degrés, Box-office, Qui a dit ? et L’Affiche floue : <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB ↗</a></p></section>';
}

/* ---------- Devine le film ---------- */
/* v110 : film du jour indépendant de l’ordre et de la taille de films.json : candidats = fictions triées par id, choix par FNV-1a de la date ; mémorisé dans gst("devine").dh {date:id}, borné à 60 jours */
function dvFnv(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
function dailyFilm(){
  if(!FILMS.length)return null;
  const t=todayStr(),dv=gst("devine");
  if(dv.dh&&dv.dh[t]){const m=filmById(dv.dh[t]);if(m)return m;}
  let c=FILMS.filter(x=>!x.df);if(!c.length)c=FILMS;
  c=c.slice().sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0);
  const f=c[dvFnv("bobine-devine|"+t)%c.length];
  dv.dh=dv.dh&&typeof dv.dh==="object"?dv.dh:{};dv.dh[t]=f.id;
  const ks=Object.keys(dv.dh).sort();while(ks.length>60)delete dv.dh[ks.shift()];
  try{save();}catch(e){}
  return f;
}
function dvMask(txt,f){
  let s=String(txt||"");
  const words=(f.t+" "+(f.vo||"")).split(/[\s,:;!?’'«»"().-]+/).filter(w=>w.length>=4);
  words.forEach(w=>{s=s.replace(new RegExp("(^|[^\\p{L}])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?=[^\\p{L}]|$)","giu"),"$1…");});
  return s;
}
function dvBig(f){return f.x&&f.ov&&f.c&&f.c.length>=2&&f.nv>=3000&&qzLatin(f.t);}
/* Aléa à graine (xmur3 + mulberry32) : même graine = mêmes indices. Partie libre : graine aléatoire ; film du jour : date + id du film. */
function dvRng(seed){
  const s=String(seed);let h=1779033703^s.length;
  for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=(h<<13)|(h>>>19);}
  let a=Math.imul(h^(h>>>16),2246822507)^Math.imul(h^(h>>>13),3266489909);a>>>=0;
  return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
}
/* 5 indices : 4 indices variés du moins au plus précis (tirés selon la graine), puis le synopsis masqué en dernier.
   Le genre n’est jamais seul (toujours avec décennie ou pays). « stable » = film du jour : on ignore les données chargées en différé (note, casting des fiches du site) pour que l’ordre soit identique chez tout le monde. */
function cluesFor(f,seed,stable){
  const rnd=dvRng(seed==null?Math.random():seed),M=s=>dvMask(s,f);
  const dec=decade(f.a),pays=paysNom(f.p),g=String(f.g||"").trim(),du=f.d>0?Math.floor(f.d/60)+" h "+pad(f.d%60):"";
  const late=stable&&!f.x,cast=!late&&Array.isArray(f.c)?f.c.filter(Boolean):[];
  const tt=String(f.t||""),nw=tt.split(/\s+/).filter(Boolean).length,nl=tt.replace(/[^\p{L}\p{N}]/gu,"").length;
  const L1=(tt.replace(/^[^\p{L}\p{N}]+/u,"")[0]||"").toUpperCase();
  const ini=String(f.r||"").split(/\s+/).filter(w=>/^\p{Lu}/u.test(w)).map(w=>w.split("-").map(x=>x[0]).join("-")+".").join(" ");
  const cands=[],add=(id,tier,atoms,txt)=>{if(txt)cands.push({id:id,tier:tier,atoms:atoms,txt:txt});};
  add("gD",1,"GD",g&&"Années "+dec+" · "+g);
  add("gP",1,"GP",g&&pays&&pays+" · "+g);
  add("dD",1,"UD",du&&"Années "+dec+" · durée : "+du);
  add("dP",1,"UP",du&&pays&&"Durée : "+du+" · "+pays);
  add("tm",1,"T",nw&&"Le titre compte "+nw+" mot"+(nw>1?"s":"")+" ("+nl+" lettres)");
  add("nt",2,"N",!late&&f.n>0&&f.nv>=300&&"Note moyenne des spectateurs (TMDB) : "+f.n.toFixed(1).replace(".",",")+" / 10");
  add("dP2",2,"DP","Années "+dec+" · "+pays);
  add("gDP",2,"GDP",g&&"Années "+dec+" · "+pays+" · "+g);
  add("i1",2.5,"h",f.i&&f.i[1]&&M(f.i[1]));
  add("i2",3,"H",f.i&&f.i[2]&&M(f.i[2]));
  add("yr",3,"Y","Sorti en "+f.a);
  add("iR",3,"R",ini&&"Le réalisateur a pour initiales "+ini);
  add("tI",3,"T",L1&&"Le titre commence par la lettre « "+L1+" »");
  add("c1",3.2,"C",cast.length>=1&&"Au casting, entre autres : "+cast[0]);
  add("c3",3.8,"C",cast.length>=2&&"Avec "+cast.slice(0,3).join(", "));
  add("dir",4,"R",f.r&&"Réalisé par "+f.r);
  add("dirY",4,"RY",f.r&&"Réalisé par "+f.r+", sorti en "+f.a);
  const ov=f.x?String(f.ov||""):String((f.i&&f.i[0])||"");
  const syn=ov.length>=25?"L’histoire : "+M(ov):"";
  const n=syn?4:5,T=syn?[1,2,3,4]:[1,1.75,2.5,3.25,4],ch=[],used=new Set();
  for(let s=0;s<n;s++){
    const av=cands.filter(c=>ch.indexOf(c)<0),fr=av.filter(c=>![...c.atoms].some(a=>used.has(a))),pool=fr.length?fr:av;
    const best=Math.min(...pool.map(c=>Math.abs(c.tier-T[s]))),near=pool.filter(c=>Math.abs(c.tier-T[s])<=best+0.6);
    const c=near[Math.floor(rnd()*near.length)];
    ch.push(c);[...c.atoms].forEach(a=>used.add(a));
  }
  const ord=ch.map(c=>({c:c,k:c.tier+rnd()*1.1})).sort((x,y)=>x.k-y.k).map(o=>o.c);
  if(ord[0].tier>2.5){const j=ord.indexOf(ch.slice().sort((x,y)=>x.tier-y.tier)[0]);const t=ord[0];ord[0]=ord[j];ord[j]=t;}
  return ord.map(c=>c.txt).concat(syn?[syn]:[]);
}
function guessOk(f,g){
  const n=norm(String(g).replace(/\(\d{4}\)\s*$/,""));
  if(!n)return false;
  /* le titre court (avant « : » ou « - ») suffit : « Le Hobbit » pour « Le Hobbit : un voyage inattendu » */
  const main=t=>{const m=String(t||"").split(/\s*[:：]\s*|\s+[-–—]\s+/)[0];return m&&m.length>=3?norm(m):"";};
  const cands=[norm(f.t),main(f.t)];if(f.vo)cands.push(norm(f.vo),main(f.vo));(f.al||[]).forEach(x=>cands.push(norm(x)));
  /* v109 : titre complet (ou titre original, ou alias) exact = juste ; si ce qui est tapé est exactement le titre d’un AUTRE film connu, pas de tolérance (suite, remake, « Toy Story » pour « Tokyo Story ») */
  const full=[norm(f.t)];if(f.vo)full.push(norm(f.vo));(f.al||[]).forEach(x=>full.push(norm(x)));
  if(full.includes(n))return true;
  if(qzTitres().has(n))return false;
  return cands.filter(Boolean).some(c=>c===n||(c.length>6&&lev(c,n)<=2)||(c.length>=4&&c.length<=6&&lev(c,n)<=1)||(n.length>=8&&c.startsWith(n)&&n.length>=c.length*0.6));
}
function startDevine(mode){
  const dv=gst("devine");
  let f;
  if(mode==="jour")f=dailyFilm();
  else{
    G.devRecent=G.devRecent||[];
    const big=(typeof SOIR!=="undefined"&&SOIR&&SOIR.f?SOIR.f:[]).filter(x=>dvBig(x)&&!G.devRecent.includes(x.id));
    const pool=FILMS.filter(x=>!G.devRecent.includes(x.id)&&x.id!==(dailyFilm()||{}).id);
    f=big.length&&Math.random()<0.5?pick(big):pick(pool.length?pool:FILMS);
    G.devRecent.push(f.id);if(G.devRecent.length>40)G.devRecent.shift();
  }
  const seed=mode==="jour"?todayStr()+"|"+f.id:Math.random().toString(36).slice(2)+Date.now().toString(36);
  G.dev={mode:mode,f:f,cl:cluesFor(f,seed,mode==="jour"),clue:0,guesses:[],over:false,won:false,pts:0,session:(G.dev&&G.dev.mode==="libre"&&mode==="libre")?G.dev.session:0,n:(G.dev&&G.dev.mode==="libre"&&mode==="libre")?G.dev.n:0};
  drawDevine();
}
function viewDevine(mode){
  setTab("jouer");
  const dv=gst("devine"),t=todayStr();
  if(mode==="jour"&&dv.dailyDate===t){
    const f=filmById(dv.dailyId)||dailyFilm();
    app().innerHTML=gameHead("Le film mystère du jour","Un film, cinq indices, une seule chance par jour.")+
      '<section class="card"><p class="eyebrow">'+(dv.dailyWon?"Bravo":"Raté pour aujourd’hui")+'</p><h2>'+esc(f.t)+'</h2><p class="mono muted">'+f.a+' · '+esc(f.r)+' · '+esc(paysNom(f.p))+'</p>'+
      '<p>'+(dv.dailyWon?"Trouvé avec "+dv.dailyClue+" indice"+(dv.dailyClue>1?"s":"")+", "+dv.dailyPts+" points.":"Le film t’a échappé. La série repart demain.")+'</p>'+
      '<p class="mono">Série de jours gagnés : '+(dv.dailyStreak||0)+'</p><p class="countdown" id="countdown">'+countdownText().replace("Ouverture","Nouveau film")+'</p>'+
      '<div class="row"><a class="btn primary" href="#jeu-devine">Jouer en partie libre</a>'+watchBtn(f.t,f.a)+'</div>'+filmMore(f.t,f.a)+'</section>';
    return;
  }
  if(mode!=="jour"&&typeof loadSoir==="function")loadSoir();
  app().innerHTML=gameHead(mode==="jour"?"Le film mystère du jour":"Devine le film",mode==="jour"?"Le même film pour tout le monde, une seule tentative par jour.":"Des milliers de films. Chaque mauvaise réponse dévoile un nouvel indice.")+'<div id="devine"></div>';
  startDevine(mode);
}
function drawDevine(){
  const g=G.dev,box=document.getElementById("devine");if(!box)return;
  const cl=g.cl||cluesFor(g.f,"x|"+g.f.id,true);
  let list="";
  for(let k=0;k<5;k++){
    const shown=k<=g.clue||g.over;
    list+='<li class="clue'+(shown?"":" hidden-clue")+(k===g.clue&&!g.over?" cur":"")+'"><span class="cn">'+(k+1)+'</span><span>'+(shown?fmt(cl[k]):"Indice caché")+'</span><span class="cp mono">'+DV_PTS[k]+' pts</span></li>';
  }
  const guesses=g.guesses.length?'<p class="mono muted">Déjà proposé : '+g.guesses.map(esc).join(" · ")+'</p>':"";
  let foot;
  if(!g.over){
    foot='<form class="guess" id="dvform" autocomplete="off"><label for="dvin" class="sr">Ta réponse</label><input id="dvin" list="films-dl" placeholder="Tape le titre du film…" autocomplete="off"><button class="btn primary" type="submit">Proposer</button></form>'+
      '<div class="row"><button class="btn ghost" data-act="dv-skip">'+(g.clue<4?"Indice suivant":"Abandonner")+'</button>'+(g.mode==="libre"?'<span class="mono muted">Partie : '+g.session+' pts · '+g.n+' film'+(g.n>1?"s":"")+'</span>':'')+'</div>';
  }else{
    const f=g.f,cin=CINEASTES.find(c=>norm(c.nom)===norm(f.r));
    if(f.x){foot='<div class="reveal '+(g.won?"ok":"ko")+'"><p class="eyebrow">'+(g.won?"Trouvé ! +"+g.pts+" pts":"C’était…")+'</p><h2>'+esc(f.t)+'</h2><p>'+filmInfo(f)+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+'<div class="row"><button class="btn primary" data-act="dv-next">Film suivant</button>'+watchBtn(f.t,f.a)+'</div>'+filmMore(f.t,f.a)+'<p class="muted" style="font-size:.8rem">Résumé : TMDB.</p></div>';}
    else
    {foot='<div class="reveal '+(g.won?"ok":"ko")+'"><p class="eyebrow">'+(g.won?"Trouvé ! +"+g.pts+" pts":"C’était…")+'</p><h2>'+esc(f.t)+'</h2><p class="mono">'+f.a+' · '+esc(f.r)+' · '+esc(paysNom(f.p))+' · '+f.d+' min</p>'+
      (g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':(g.mode==="libre"&&g.won&&!gameXpLeft()?'<span class="pill">Plafond d’XP des jeux atteint</span>':''))+
      '<div class="row">'+(g.mode==="libre"?'<button class="btn primary" data-act="dv-next">Film suivant</button>':'<a class="btn primary" href="#jeu-devine">Continuer en partie libre</a>')+watchBtn(f.t,f.a)+'<a class="btn ghost" href="#film-'+f.id+'">Fiche du film</a>'+(cin?'<a class="btn ghost" href="#cineaste-'+cin.id+'">Fiche du cinéaste</a>':'')+'</div>'+filmMore(f.t,f.a,1)+'</div>';}
  }
  box.innerHTML='<section class="card devine"><ol class="clues">'+list+'</ol>'+guesses+foot+'</section>';
  const f=document.getElementById("dvform");
  if(f){f.addEventListener("submit",e=>{e.preventDefault();const v=document.getElementById("dvin").value.trim();if(v)devineGuess(v);});document.getElementById("dvin").focus({preventScroll:true});}
}
function devineGuess(v){
  const g=G.dev;if(g.over)return;
  if(guessOk(g.f,v)){g.won=true;g.pts=DV_PTS[g.clue];endDevine();}
  else{g.guesses.push(v);devineNext();}
}
function devineNext(){const g=G.dev;if(g.clue>=4){g.won=false;g.pts=0;endDevine();}else{g.clue++;drawDevine();}}
function endDevine(){
  const g=G.dev,dv=gst("devine"),t=todayStr();
  g.over=true;dv.played=(dv.played||0)+1;
  if(g.won)dv.won=(dv.won||0)+1;
  if(g.won&&g.clue===0)dv.oneClue=(dv.oneClue||0)+1;
  if(g.mode==="jour"){
    const wasYesterday=dv.dailyDate===addDays(t,-1)&&dv.dailyWon;
    dv.dailyDate=t;dv.dailyId=g.f.id;dv.dailyWon=g.won;dv.dailyPts=g.pts;dv.dailyClue=g.clue+1;
    dv.dailyStreak=g.won?(wasYesterday?(dv.dailyStreak||0)+1:1):0;
    g.xp=g.won?gain(Math.round(g.pts/10)):0;
    markActive();
  }else{
    g.session+=g.pts;g.n++;
    dv.bestSession=Math.max(dv.bestSession||0,g.session);
    g.xp=g.won?gameGain(g.pts/20):0;
  }
  save();checkDayBonus();drawDevine();
}
ACTS["dv-skip"]=()=>devineNext();
ACTS["dv-next"]=()=>startDevine("libre");
ROUTES["jeu-devine"]=()=>viewDevine("libre");
ROUTES["jeu-devine-jour"]=()=>viewDevine("jour");

/* ---------- Plus ou moins ---------- */
function pmOk(f,mode){return f.a&&f.d>0&&f.r&&(mode!=="note"||(f.n>0&&f.nv>=300));}
function pmPick(mode,a){
  /* v109 : pas de film vu dans les 20 dernières manches (mémoire de session) */
  const ok=f=>f!==a&&pmOk(f,mode)&&(mode==="annee"?f.a!==a.a:mode==="note"?Math.abs(f.n-a.n)>=0.3:Math.abs(f.d-a.d)>=10)&&qzPmTitre(f)!==qzPmTitre(a);
  let b=pick(gPool(f=>ok(f)&&!qzVuTest("pm",f.id)))||pick(gPool(ok));
  if(b){qzVu("pm",b.id,20);qzVu("pm",a.id,20);}
  return b;
}
function qzPmTitre(f){return norm(f.t);}
const PM_MODES={annee:"Année de sortie",duree:"Durée",note:"Note du public"};
function viewPlusMoins(){
  setTab("jouer");pmStop();
  const st=gst("plusmoins"),md=G.pmMode||"annee";
  app().innerHTML=gameHead("Plus ou moins","Avant ou après, plus long ou plus court, mieux noté ? +10 par réussite, −5 par erreur, trois vies.")+
    '<div class="filters" style="margin-bottom:6px">'+Object.keys(PM_MODES).map(k=>'<button data-act="pm-mode" data-v="'+k+'" aria-pressed="'+(md===k)+'">'+PM_MODES[k]+'</button>').join("")+'</div>'+
    '<div class="filters" role="group" aria-label="Question suivante" style="margin-bottom:6px">'+[["1","Défilement automatique"],["0","Passage manuel"]].map(m=>'<button data-act="pm-auto" data-v="'+m[0]+'" aria-pressed="'+((m[0]==="1")===!!st.auto)+'">'+m[1]+'</button>').join("")+'</div>'+
    '<p class="mono muted" style="margin:0 0 14px">'+(md==="note"?"Note moyenne des spectateurs sur TMDB, sur 10. ":"")+'Record dans ce mode : '+((st.bm&&st.bm[md])||0)+' pts · meilleure série : '+(st.bestStreak||0)+'</p><div id="pm"></div>';
  if(md==="note"&&!(typeof SOIR!=="undefined"&&SOIR&&SOIR.f)){if(typeof loadSoir==="function")loadSoir();document.getElementById("pm").innerHTML='<div class="card"><p>Chargement des notes…</p></div>';const tid=setTimeout(()=>{if(location.hash==="#jeu-plusmoins")viewPlusMoins();},900);STOPPERS.push(()=>clearTimeout(tid));return;}
  startPM(md);
}
function startPM(mode){
  pmStop();G.pmMode=mode;
  const a=pick(gPool(f=>pmOk(f,mode)));
  G.pm={mode:mode,a:a,b:pmPick(mode,a),score:0,lives:3,streak:0,maxStreak:0,over:false,lock:false,n:0,hist:[]};
  drawPM();
}
/* Défilement automatique (S.games.plusmoins.auto) : un seul minuteur, G.pmTid, toujours annulé avant d’en armer un autre. */
function pmAuto(){return !!gst("plusmoins").auto;}
function pmStop(){if(G.pmTid){clearTimeout(G.pmTid);G.pmTid=0;}}
function pmSchedule(ms){
  pmStop();const g=G.pm;if(!g||g.over||!g.lock)return;
  G.pmTid=setTimeout(()=>{G.pmTid=0;if(G.pm===g&&g.lock&&!g.over&&location.hash==="#jeu-plusmoins")pmAdvance();},ms);
  STOPPERS.push(pmStop);
}
function pmNum(f,mode){return mode==="annee"?f.a:mode==="note"?f.n:f.d;}
function pmVal(f,mode){return mode==="annee"?String(f.a):mode==="note"?f.n.toFixed(1).replace(".",",")+" / 10":Math.floor(f.d/60)+" h "+pad(f.d%60);}
/* Récapitulatif de la partie (G.pm.hist, jamais sauvegardé) : les deux films de chaque manche, leur valeur comparée, juste ou faux. */
function pmRecap(g){
  const h=g.hist||[];if(!h.length)return "";
  const one=f=>'<b>'+esc(f.t)+'</b>'+(g.mode==="annee"?'':' ('+f.a+')')+' : '+pmVal(f,g.mode);
  return '<details class="recapd" open><summary>Récapitulatif de la partie · '+h.length+' manche'+(h.length>1?'s':'')+'</summary><ol class="recap">'+
    h.map(r=>'<li><span class="m '+(r.ok?"ok":"ko")+'" aria-hidden="true">'+(r.ok?"✓":"✗")+'</span><span>'+one(r.a)+' <span class="muted">contre</span> '+one(r.b)+' · <span class="fb '+(r.ok?"ok":"ko")+'">'+(r.ok?"Juste":"Faux")+'</span></span></li>').join("")+'</ol></details>';
}
function drawPM(res){
  const g=G.pm,box=document.getElementById("pm");if(!box)return;
  const hearts='<span class="hearts" aria-label="'+g.lives+' vies">'+"♥".repeat(g.lives)+'<span class="lost">'+"♥".repeat(3-g.lives)+'</span></span>';
  if(g.over){
    const st=gst("plusmoins");
    box.innerHTML='<section class="card"><p class="eyebrow">Partie terminée</p><div class="score">'+g.score+'<small> pts</small></div><p>'+g.n+' réponse'+(g.n>1?"s":"")+' · meilleure série de la partie : '+g.maxStreak+'</p><p class="mono muted">Record '+PM_MODES[g.mode].toLowerCase()+' : '+((st.bm&&st.bm[g.mode])||0)+' pts · meilleure série : '+(st.bestStreak||0)+(g.rec?' · nouveau record !':'')+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+pmRecap(g)+'<div class="row"><button class="btn primary" data-act="pm-restart">Rejouer</button></div></section>';
    return;
  }
  const lab=g.mode==="annee"?["Avant","Après"]:g.mode==="note"?["Moins bien noté","Mieux noté"]:["Plus court","Plus long"];
  const bVal=res?'<span class="pmv '+(res.ok?"ok":"ko")+'">'+pmVal(g.b,g.mode)+'</span>':'<span class="pmv q">?</span>';
  box.innerHTML='<div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="mono">Score : <b>'+g.score+'</b> · série : '+g.streak+'</span>'+hearts+'</div>'+
    '<div class="pmgrid"><div class="pmcard" style="'+grad(g.a.p)+'"><span class="chip">'+esc(paysNom(g.a.p))+'</span><span class="pmt">'+esc(g.a.t)+'</span><span class="pmr">'+esc(g.a.r)+'</span><span class="pmv">'+pmVal(g.a,g.mode)+'</span></div>'+
    '<div class="pmvs">'+(g.mode==="annee"?"sorti":g.mode==="note"?"noté":"dure")+'</div>'+
    '<div class="pmcard" style="'+grad(g.b.p)+'"><span class="chip">'+esc(paysNom(g.b.p))+'</span><span class="pmt">'+esc(g.b.t)+'</span><span class="pmr">'+esc(g.b.r)+'</span>'+bVal+'</div></div>'+
    '<div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" data-act="pm-ans" data-v="-1"'+(g.lock?" disabled":"")+'>'+lab[0]+'</button><button class="btn primary" data-act="pm-ans" data-v="1"'+(g.lock?" disabled":"")+'>'+lab[1]+'</button></div>'+
    (res?'<p class="fb '+(res.ok?"ok":"ko")+'" style="text-align:center">'+(res.ok?"✓ Exact"+(res.bonus?" · bonus de série +10":""):"✗ Raté · −5 points")+'</p>':'')+(res?(res.ok?'':'<div class="card finfo-box"><p>'+filmInfo(g.b)+'</p><p class="muted">Le film d’avant : '+filmInfo(g.a)+'</p></div>')+filmMore(g.b.t,g.b.a)+'<div class="row" style="justify-content:center"><button class="btn primary" data-act="pm-cont">Continuer</button></div>':'')+
    '<div class="row" style="justify-content:center;margin-top:8px"><button class="btn ghost" data-act="pm-restart">Recommencer</button></div>';
}
function pmAnswer(dir){
  const g=G.pm;if(g.lock||g.over)return;
  const va=pmNum(g.a,g.mode),vb=pmNum(g.b,g.mode);
  const ok=dir>0?vb>va:vb<va;
  g.lock=true;g.n++;
  let bonus=false;
  if(ok){g.score+=10;g.streak++;g.maxStreak=Math.max(g.maxStreak,g.streak);if(g.streak%5===0){g.score+=10;bonus=true;}}
  else{g.score=Math.max(0,g.score-5);g.streak=0;g.lives--;}
  (g.hist=g.hist||[]).push({a:g.a,b:g.b,ok:ok});
  drawPM({ok:ok,bonus:bonus});
  if(pmAuto())pmSchedule(ok?1600:2800);
}
function pmAdvance(){
  pmStop();const g=G.pm;if(!g||!document.getElementById("pm"))return;
  if(g.lives<=0){g.over=true;const st=gst("plusmoins");st.played=(st.played||0)+1;st.best=Math.max(st.best||0,g.score);st.bm=st.bm||{};g.rec=g.score>(st.bm[g.mode]||0);st.bm[g.mode]=Math.max(st.bm[g.mode]||0,g.score);st.bestStreak=Math.max(st.bestStreak||0,g.maxStreak);g.xp=gameGain(g.score/40);save();}
  else{g.a=g.b;g.b=pmPick(g.mode,g.a);g.lock=false;}
  drawPM();
}
ACTS["pm-cont"]=pmAdvance;
ACTS["pm-ans"]=el=>pmAnswer(+el.dataset.v);
ACTS["pm-restart"]=()=>startPM(G.pmMode||"annee");
ACTS["pm-mode"]=el=>{pmStop();G.pmMode=el.dataset.v;viewPlusMoins();};
ACTS["pm-auto"]=el=>{
  const st=gst("plusmoins");st.auto=el.dataset.v==="1";save();
  document.querySelectorAll('[data-act="pm-auto"]').forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.v==="1")===st.auto)));
  pmStop();if(st.auto)pmSchedule(1600);
};
ROUTES["jeu-plusmoins"]=viewPlusMoins;

/* ---------- La frise ---------- */
function viewFrise(){
  setTab("jouer");
  const md=G.frMode||"facile";
  app().innerHTML=gameHead("La frise",md==="duree"?"Du plus court au plus long : 20 points par film bien placé, +20 si tout est juste.":"Du plus ancien au plus récent : 20 points par film bien placé, +20 si tout est juste.")+
    '<div class="filters" style="margin-bottom:14px">'+[["facile","Facile : décennies différentes"],["difficile","Difficile : années proches"],["sept","Sept films"],["duree","Durée"]].map(m=>'<button data-act="fr-mode" data-v="'+m[0]+'" aria-pressed="'+(md===m[0])+'">'+m[1]+'</button>').join("")+'</div><div id="frise"></div>';
  startFrise();
}
function frKey(f){return (G.fr&&G.fr.key==="d")?f.d:f.a;}
function startFrise(){
  const mode=G.frMode||"facile",N=mode==="sept"?7:5,key=mode==="duree"?"d":"a";
  let set=[];
  for(let tries=0;tries<60&&set.length<N;tries++){
    set=[];
    const raw=gPool(f=>f.a&&f.r&&(key!=="d"||f.d>0)).slice(),fresh=raw.filter(f=>!qzVuTest("fr",f.id)),pool=shuffle(fresh.length>=40?fresh:raw);
    if(mode==="facile"){
      const dec=new Set();
      for(const f of pool){if(!dec.has(decade(f.a))){dec.add(decade(f.a));set.push(f);}if(set.length===N)break;}
    }else if(mode==="duree"){
      for(const f of pool){if(set.every(x=>Math.abs(x.d-f.d)>=8))set.push(f);if(set.length===N)break;}
    }else if(mode==="sept"){
      for(const f of pool){if(set.every(x=>Math.abs(x.a-f.a)>=3))set.push(f);if(set.length===N)break;}
    }else{
      const c=pick(pool).a,yrs=new Set();
      for(const f of pool){if(Math.abs(f.a-c)<=15&&!yrs.has(f.a)){yrs.add(f.a);set.push(f);}if(set.length===N)break;}
    }
  }
  if(set.length<N){const yrs=new Set();set=[];for(const f of shuffle(gPool(f=>f.a&&f.r&&f.d>0).slice())){const k=key==="d"?f.d:f.a;if(!yrs.has(k)){yrs.add(k);set.push(f);}if(set.length===N)break;}}
  set.forEach(f=>qzVu("fr",f.id,30));
  G.fr={items:shuffle(set),done:false,key:key,n:N};
  drawFrise();
}
function drawFrise(){
  const g=G.fr,box=document.getElementById("frise");if(!box)return;
  const N=g.n,dur=f=>Math.floor(f.d/60)+" h "+pad(f.d%60),sorted=g.items.slice().sort((x,y)=>frKey(x)-frKey(y));
  const rows=g.items.map((f,i)=>{
    const ok=g.done&&sorted[i]===f;
    return '<li class="fr-it'+(g.done?(ok?" ok":" ko"):"")+'"><span class="fr-n">'+(i+1)+'</span><span class="fr-t"><b>'+esc(f.t)+'</b><small>'+esc(f.r)+'</small></span>'+
      (g.done?'<span class="fr-y">'+(g.key==="d"?dur(f):f.a)+'</span>':'<span class="fr-b"><button class="mini" data-act="fr-up" data-i="'+i+'" aria-label="Monter"'+(i===0?" disabled":"")+'>↑</button><button class="mini" data-act="fr-down" data-i="'+i+'" aria-label="Descendre"'+(i===N-1?" disabled":"")+'>↓</button></span>')+'</li>';
  }).join("");
  let foot;
  if(!g.done)foot='<div class="row"><button class="btn primary" data-act="fr-check">Valider ma frise</button><button class="btn ghost" data-act="fr-new">Autres films</button></div>';
  else{
    foot='<p class="fb '+(g.correct===N?"ok":"ko")+'">'+g.correct+' / '+N+' bien placés · '+g.pts+' pts'+(g.correct===N?" · frise parfaite !":"")+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+
      (g.correct<N?'<p class="muted">Le bon ordre : '+sorted.map(f=>esc(f.t)+' ('+(g.key==="d"?dur(f):f.a)+')').join(" → ")+'</p><ul class="clean finfo-list">'+g.items.filter((f,i)=>sorted[i]!==f).map(f=>'<li>'+filmInfo(f)+'</li>').join("")+'</ul>':'')+
      '<div class="fmore"><span>Aller plus loin</span>'+sorted.map(f=>{const k=findFilmByTitle(f.t,f.a);return k?'<a class="mini" href="#film-'+k.id+'">'+esc(f.t)+'</a>':'<a class="mini" href="https://fr.wikipedia.org/w/index.php?search='+encodeURIComponent(plain(f.t)+" "+f.a+" film")+'" target="_blank" rel="noopener">'+esc(f.t)+' ↗</a>';}).join("")+'</div><div class="row"><button class="btn primary" data-act="fr-new">Nouvelle frise</button></div>';
  }
  box.innerHTML='<section class="card"><div class="fr-axis"><span>'+(g.key==="d"?"Plus court":"Plus ancien")+'</span><span>'+(g.key==="d"?"Plus long":"Plus récent")+'</span></div><ol class="frise">'+rows+'</ol>'+foot+'</section>';
}
function friseMove(i,d){const it=G.fr.items,j=i+d;if(j<0||j>=it.length)return;[it[i],it[j]]=[it[j],it[i]];drawFrise();}
function friseCheck(){
  const g=G.fr;if(g.done)return;
  const N=g.n,sorted=g.items.slice().sort((x,y)=>frKey(x)-frKey(y));
  g.correct=g.items.filter((f,i)=>sorted[i]===f).length;
  g.pts=20*g.correct+(g.correct===N?20:0);g.done=true;
  const st=gst("frise");st.played=(st.played||0)+1;if(g.correct===N)st.perfect=(st.perfect||0)+1;
  g.xp=gameGain(g.correct===N?(N>5?5:3):g.correct>=3?1:0);
  save();drawFrise();
}
ACTS["fr-up"]=el=>friseMove(+el.dataset.i,-1);
ACTS["fr-down"]=el=>friseMove(+el.dataset.i,1);
ACTS["fr-check"]=friseCheck;
ACTS["fr-new"]=startFrise;
ACTS["fr-mode"]=el=>{G.frMode=el.dataset.v;viewFrise();};
ROUTES["jeu-frise"]=viewFrise;

/* ---------- Marathon ---------- */
function mqPool(dom){
  if(dom&&dom.startsWith("pays:")){const k=dom.slice(5);return {films:FILMS.filter(f=>f.p===k),cin:CINEASTES.filter(c=>c.p===k),seances:false};}
  return {films:dom==="seances"||dom==="cineastes"?[]:FILMS,cin:dom==="seances"||dom==="films"?[]:CINEASTES,seances:dom==="tout"||dom==="seances"};
}
function others(arr,n,exclude){return shuffle(Array.from(new Set(arr.filter(x=>x&&x!==exclude)))).slice(0,n);}
function genQuestion(dom){
  const pool=mqPool(dom),kinds=[];
  if(pool.seances)kinds.push("seance","seance");
  if(pool.films.length)kinds.push("real","annee","pays");
  if(pool.cin.length)kinds.push("filmde");
  const k=pick(kinds.length?kinds:["real"]);
  if(k==="seance"){const d=pick(PROG),q=pick(d.quiz);return {q:q.q,o:q.o,tag:"Séance "+pad(d.j),ex:"Réponse : "+q.o[0]+" (séance "+pad(d.j)+(d.titre?", « "+plain(d.titre)+" »":"")+")."};}
  if(k==="filmde"){
    /* v109 : leurres = films d’autres cinéastes, de la même époque (±10 ans) et du même pays quand c’est possible ; jamais un film aussi réalisé par ce cinéaste */
    const c=pick(pool.cin),gi=pick(c.commencer),good=gi.t,mine=new Set(c.commencer.map(y=>norm(y.t)));
    if(!G.qzFd||G.qzFd.n!==CINEASTES.length){const l=[];CINEASTES.forEach(x=>x.commencer.forEach(y=>{if(!y.t)return;const fi=findFilmByTitle(y.t,y.a);l.push({t:y.t,a:y.a,p:x.p,c:x,nt:norm(y.t),re:fi&&fi.r?norm(fi.r):""});}));G.qzFd={n:CINEASTES.length,l:l};}
    const nc=norm(c.nom),cands=G.qzFd.l.filter(y=>y.c!==c&&!mine.has(y.nt)&&!(y.re&&y.re.includes(nc)));
    let bad=qzProche({t:good,a:gi.a,p:c.p},cands,3).map(x=>x.t);
    if(bad.length<3)bad=bad.concat(others(cands.map(x=>x.t),3-bad.length,good)).slice(0,3);
    return {q:"Quel film a été réalisé par "+c.nom+" ?",o:[good].concat(bad),tag:"Cinéastes",ex:"Réponse : "+good+" ("+gi.a+", "+c.nom+")."};
  }
  const f=pick(pool.films.length?pool.films:FILMS),fiche=" (« "+f.t+" », "+f.a+", "+f.r+")";
  if(k==="real"){
    /* v109 : leurres = réalisateurs de films de la même époque et du même pays quand c’est possible ; pas de nom qui recoupe celui de la bonne réponse (co-réalisateurs) */
    const mots=s=>norm(s).split(" ").filter(w=>w.length>=4),mf=mots(f.r);
    const cands=FILMS.filter(x=>x.r&&x.r!==f.r&&!mots(x.r).some(w=>mf.includes(w)));
    let bad=Array.from(new Set(qzProche(f,cands,8).map(x=>x.r))).slice(0,3);
    if(bad.length<3)bad=bad.concat(others(cands.map(x=>x.r),3-bad.length,f.r)).slice(0,3);
    return {q:"Qui a réalisé « "+f.t+" » ?",o:[f.r].concat(bad),tag:"Films",ex:"Réponse : "+f.r+" (« "+f.t+" », "+f.a+")."};
  }
  if(k==="annee"){
    /* v109 : années de ±3 à ±10 ans (jamais à un an près : sortie en festival ou en salle), entre 1895 et 2026, espacées d’au moins 2 ans */
    const ys=[f.a];
    for(let t=0;t<80&&ys.length<4;t++){const d=(Math.floor(Math.random()*8)+3)*(Math.random()<.5?-1:1),y=f.a+d;if(y>=1895&&y<=2026&&ys.every(z=>Math.abs(z-y)>=2))ys.push(y);}
    for(let d=3;ys.length<4;d++){const y=f.a+d;if(y<=2026&&!ys.includes(y))ys.push(y);else if(f.a-d>=1895&&!ys.includes(f.a-d))ys.push(f.a-d);}
    return {q:"En quelle année est sorti « "+f.t+" » ?",o:ys.map(String),tag:"Films",ex:"Réponse : "+f.a+" (« "+f.t+" », de "+f.r+")."};
  }
  /* pays : leurres parmi les pays qui tournaient à la même époque, hors pays souvent coproducteurs du pays de la bonne réponse */
  const GR=[["hollywood","britannique","canadien","oceanie"],["francais","belge","canadien"],["espagnol","mexicain","argentin","chilien","amlatine"],["allemand","russe","esteurope"],["iranien","moyenorient"]],conf=new Set();
  GR.forEach(g=>{if(g.includes(f.p))g.forEach(x=>conf.add(x));});conf.add(f.p);
  let near=Array.from(new Set(FILMS.filter(x=>x.p&&!conf.has(x.p)&&Math.abs(x.a-f.a)<=15).map(x=>x.p)));
  if(near.length<3)near=near.concat(PAYS.filter(x=>!conf.has(x)&&!near.includes(x)));
  const bad=others(near.map(paysNom),3,paysNom(f.p));
  return {q:"De quel pays vient « "+f.t+" » ?",o:[paysNom(f.p)].concat(bad),tag:"Films",ex:"Réponse : "+paysNom(f.p)+fiche+"."};
}
function viewMarathon(){
  setTab("jouer");
  const dom=G.maDom||"tout",mode=G.maMode||"chrono";
  const paysOpts=PAYS.filter(k=>FILMS.some(f=>f.p===k)).map(k=>'<option value="pays:'+k+'"'+(dom==="pays:"+k?" selected":"")+'>'+esc(paysNom(k))+'</option>').join("");
  app().innerHTML=gameHead("Marathon","Des questions sans fin. Chrono : le maximum en 60 secondes. Survie : jusqu’à trois erreurs.")+
    '<section class="card"><div class="formrow"><label for="ma-mode">Mode</label><select id="ma-mode"><option value="chrono"'+(mode==="chrono"?" selected":"")+'>Chrono, 60 secondes</option><option value="survie"'+(mode==="survie"?" selected":"")+'>Survie, trois vies</option></select></div>'+
    '<div class="formrow"><label for="ma-dom">Thème</label><select id="ma-dom"><option value="tout">Tout mélanger</option><option value="seances"'+(dom==="seances"?" selected":"")+'>Histoire du cinéma (séances)</option><option value="films"'+(dom==="films"?" selected":"")+'>Films</option><option value="cineastes"'+(dom==="cineastes"?" selected":"")+'>Cinéastes</option><optgroup label="Par pays">'+paysOpts+'</optgroup></select></div>'+
    '<button class="btn primary" data-act="ma-start">Lancer le marathon</button></section><div id="ma"></div>';
}
function startMarathon(){
  G.maMode=document.getElementById("ma-mode").value;G.maDom=document.getElementById("ma-dom").value;
  G.ma={mode:G.maMode,dom:G.maDom,ok:0,n:0,lives:3,end:G.maMode==="chrono"?Date.now()+60000:0,over:false,lock:false};
  document.querySelector("#app .card").hidden=true;
  if(G.ma.mode==="chrono"){
    const iv=setInterval(()=>{
      const el=document.getElementById("ma-time");if(!el||!G.ma||G.ma.over){clearInterval(iv);return;}
      const left=Math.max(0,Math.ceil((G.ma.end-Date.now())/1000));el.textContent=left+" s";
      if(left<=0){clearInterval(iv);endMarathon();}
    },250);
    STOPPERS.push(()=>clearInterval(iv));
  }
  nextMaQ();
}
function nextMaQ(){
  const g=G.ma;if(!g||g.over)return;
  /* v109 : pas de question déjà posée parmi les 60 dernières (mémoire de session) */
  let q=genQuestion(g.dom);for(let t=0;t<12&&qzVuTest("ma",q.q);t++)q=genQuestion(g.dom);qzVu("ma",q.q,60);
  g.q=q;g.opts=shuffle(g.q.o.slice());g.lock=false;
  drawMa();
}
function drawMa(fb){
  const g=G.ma,box=document.getElementById("ma");if(!box)return;
  if(g.over){
    const st=gst("marathon");
    box.innerHTML='<section class="card"><p class="eyebrow">Marathon terminé</p><div class="score">'+g.ok+'<small> bonne'+(g.ok>1?"s":"")+' réponse'+(g.ok>1?"s":"")+'</small></div><p>sur '+g.n+' question'+(g.n>1?"s":"")+' · record : '+(st.best||0)+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+
      '<div class="row"><button class="btn primary" data-act="ma-again">Rejouer</button><button class="btn ghost" data-act="ma-settings">Changer de réglages</button></div></section>';
    return;
  }
  const status=g.mode==="chrono"?'<span class="mono">Temps : <b id="ma-time">'+Math.max(0,Math.ceil((g.end-Date.now())/1000))+' s</b></span>':'<span class="hearts">'+"♥".repeat(g.lives)+'<span class="lost">'+"♥".repeat(3-g.lives)+'</span></span>';
  box.innerHTML='<div class="qbox"><div class="row" style="justify-content:space-between"><span class="mono">'+g.ok+' bonne'+(g.ok>1?"s":"")+' réponse'+(g.ok>1?"s":"")+' · '+esc(g.q.tag)+'</span>'+status+'</div>'+
    '<p class="qtext">'+fmt(g.q.q)+'</p><div class="opts">'+g.opts.map((o,k)=>'<button class="opt'+(fb&&o===g.q.o[0]?" right":"")+(fb&&fb.k===k&&!fb.ok?" wrong":"")+'" data-act="ma-ans" data-k="'+k+'"'+(g.lock?" disabled":"")+'><span class="k">'+"ABCD"[k]+'</span><span>'+fmt(o)+'</span></button>').join("")+'</div>'+(fb&&g.q.ex?'<p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ ":"✗ ")+esc(g.q.ex)+'</p>':'')+'</div>';
}
function maAnswer(k){
  const g=G.ma;if(!g||g.lock||g.over)return;
  const ok=g.opts[k]===g.q.o[0];
  g.lock=true;g.n++;if(ok)g.ok++;else if(g.mode==="survie")g.lives--;
  drawMa({k:k,ok:ok});
  /* v109 : un peu plus de temps pour lire la ligne « Réponse : … » (2 400 ms si raté en survie, 1 500 en chrono) */
  const tid=setTimeout(()=>{if(g.mode==="survie"&&g.lives<=0)endMarathon();else nextMaQ();},g.mode==="survie"?(ok?1000:2400):(ok?600:1500));
  STOPPERS.push(()=>clearTimeout(tid));
}
function endMarathon(){
  const g=G.ma;if(!g||g.over)return;
  g.over=true;
  const st=gst("marathon");st.played=(st.played||0)+1;st.best=Math.max(st.best||0,g.ok);
  g.xp=gameGain(g.ok/3);save();drawMa();
}
ACTS["ma-start"]=startMarathon;
ACTS["ma-ans"]=el=>maAnswer(+el.dataset.k);
ACTS["ma-again"]=()=>{viewMarathon();startMarathon();};
ACTS["ma-settings"]=viewMarathon;

/* ---------- Émojis ---------- */
function viewEmojis(){
  setTab("jouer");
  app().innerHTML=gameHead("Les émojis","Retrouve le film derrière les émojis. Trois vies, une série à faire grimper.")+'<div id="em"></div>';
  startEmojis();
}
function startEmojis(){G.em={ok:0,lives:3,over:false,lock:false,recent:[]};nextEmoji();}
function nextEmoji(){
  const g=G.em,pool=FILMS.filter(f=>f.e&&!g.recent.includes(f.id));
  g.f=pick(pool.length?pool:FILMS.filter(f=>f.e));
  g.recent.push(g.f.id);if(g.recent.length>25)g.recent.shift();
  /* v109 : leurres de la même époque (±10 ans), du même pays et du même genre quand c’est possible, jamais de la même série */
  let bad=qzProche(g.f,FILMS.filter(f=>f!==g.f),3).map(f=>f.t);
  if(bad.length<3)bad=bad.concat(others(FILMS.filter(f=>f!==g.f).map(f=>f.t),3-bad.length,g.f.t)).slice(0,3);
  g.opts=shuffle([g.f.t].concat(bad));g.lock=false;
  drawEmoji();
}
function drawEmoji(fb){
  const g=G.em,box=document.getElementById("em");if(!box)return;
  if(g.over){
    const st=gst("emojis");
    box.innerHTML='<section class="card"><p class="eyebrow">Partie terminée</p><div class="score">'+g.ok+'<small> trouvé'+(g.ok>1?"s":"")+'</small></div><p>Record : '+(st.best||0)+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+'<div class="row"><button class="btn primary" data-act="em-again">Rejouer</button></div></section>';
    return;
  }
  box.innerHTML='<div class="qbox"><div class="row" style="justify-content:space-between"><span class="mono">'+g.ok+' trouvé'+(g.ok>1?"s":"")+'</span><span class="hearts">'+"♥".repeat(g.lives)+'<span class="lost">'+"♥".repeat(3-g.lives)+'</span></span></div>'+
    '<p class="emoji" aria-label="Émojis">'+g.f.e+'</p><div class="opts">'+g.opts.map((o,k)=>'<button class="opt'+(fb&&o===g.f.t?" right":"")+(fb&&fb.k===k&&!fb.ok?" wrong":"")+'" data-act="em-ans" data-k="'+k+'"'+(g.lock?" disabled":"")+'><span class="k">'+"ABCD"[k]+'</span><span>'+esc(o)+'</span></button>').join("")+'</div>'+
    (fb?'<p class="fb '+(fb.ok?"ok":"ko")+'">'+(fb.ok?"✓ Bravo":"✗ C’était "+esc(g.f.t))+' · '+g.f.a+', '+esc(g.f.r)+'</p>'+filmMore(g.f.t,g.f.a)+'<div class="row"><button class="btn primary" data-act="em-next">'+(g.lives<=0?'Voir mon score':'Suivant')+'</button></div>':'')+'</div>';
}
function emAnswer(k){
  const g=G.em;if(g.lock||g.over)return;
  const ok=g.opts[k]===g.f.t;g.lock=true;
  if(ok)g.ok++;else g.lives--;
  drawEmoji({k:k,ok:ok});
}
ACTS["em-next"]=()=>{
  const g=G.em;if(!g||!g.lock||g.over)return;
  if(g.lives<=0){g.over=true;const st=gst("emojis");st.played=(st.played||0)+1;st.best=Math.max(st.best||0,g.ok);g.xp=gameGain(g.ok/3);save();drawEmoji();}
  else nextEmoji();
};
ACTS["em-ans"]=el=>emAnswer(+el.dataset.k);
ACTS["em-again"]=startEmojis;
ROUTES["jeu-emojis"]=viewEmojis;
ROUTES.jouer=viewJouer;
