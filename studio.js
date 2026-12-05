"use strict";
/* ===================== Idle Miner Ciné (ex-Le Studio) : jeu idle façon Idle Miner (bêta) =====================
   v61 : passifs des cinéastes (Perfectionniste, Économe, Infatigable), contrat de distribution (plafond hors ligne +4 h, 5 niveaux),
   coffre du jour, panneau « Crédits passifs » (billets par heure d'absence).
   Plateaux (puits) → navette du montage (ascenseur) → distribution vers les cinémas (entrepôt).
   Cinéastes = managers (automatisent, pouvoir actif ×3). Gains hors ligne plafonnés à 8 h. Ères = prestige (×3 la valeur).
   Liens avec le site : cartes possédées (+1 % par carte, +50 % pour un cinéaste dont on a la carte), grade (+5 % par grade),
   bonus culture (question → ×2 billets 3 min), XP plafonnée des jeux.
   État : S.games.studio (gst). Runtime non sauvegardé : SDR. */
const SD_FL=[
  {nom:"Plateau des courts métrages",ic:"🎬",base:1,cost:10,unlock:0,mgr:100},
  {nom:"Studio des films de genre",ic:"🧟",base:6,cost:90,unlock:400,mgr:1500},
  {nom:"Plateau du drame",ic:"🎭",base:40,cost:900,unlock:6000,mgr:20000},
  {nom:"Studio de la comédie musicale",ic:"💃",base:250,cost:9000,unlock:90000,mgr:250000},
  {nom:"La superproduction",ic:"🚀",base:1600,cost:100000,unlock:300000,mgr:3500000},
  {nom:"La chambre 21 · Old Boy",ic:"🔨",base:50000,cost:1500000,unlock:250000000,mgr:60000000,hard:1}
];
const SD_ERAS=[
  {nom:"Le Muet",ic:"🎩",c1:"#3A3226",c2:"#8C7A5B"},{nom:"Le Parlant",ic:"🎙️",c1:"#1E1E28",c2:"#9C7B2E"},
  {nom:"Le Technicolor",ic:"🌈",c1:"#7A1F3D",c2:"#D9822B"},{nom:"La Nouvelle Vague",ic:"🚬",c1:"#1F3B4D",c2:"#5C8FA8"},
  {nom:"Le Blockbuster",ic:"🦈",c1:"#2B1846",c2:"#C2408A"},{nom:"Le Numérique",ic:"💾",c1:"#123A35",c2:"#2E9C8A"}
];
const SD_CYCLE=3,SD_OFF=3*3600,SD_OC_MAX=5,SD_POW=60,SD_POW_CD=15*60,SD_QCD=10*60,SD_QDUR=180;
let SDR=null;
/* ---------- étoiles de prestige (v65) : gagnées à chaque changement d'ère ou rétrospective, gardées pour toujours ---------- */
const SD_STARS=[
  {k:"her",nom:"Héritage",d:"+4 % de billets par niveau",max:60,c:l=>Math.round((1+1*l)*Math.pow(1.06,l))},
  {k:"dep",nom:"Départ lancé",d:"Chaque ère commence avec un plateau de plus déjà construit, le plateau 1 au niveau 10 de plus, la navette et la distribution 5 niveaux plus haut",max:8,c:l=>[3,5,8,12,18,26,38,55][l]},
  {k:"vit",nom:"Prises rapides",d:"−6 % sur la durée d’une prise",max:8,c:l=>Math.round((2+2*l)*Math.pow(1.12,l))},
  {k:"mem",nom:"Mémoire du studio",d:"+1 h de travail hors ligne",max:15,c:l=>Math.round((2+2*l)*Math.pow(1.1,l))},
  {k:"gen",nom:"Génie durable",d:"+15 s à chaque coup de génie",max:12,c:l=>Math.round((2+2*l)*Math.pow(1.12,l))},
  {k:"cap",nom:"Mécène",d:"Chaque ère commence avec 3 fois plus de billets",max:5,c:l=>[2,4,7,12,20][l]},
  /* v78 : étoiles de haut niveau, pour dépenser le surplus (valables dans les deux studios) */
  {k:"her2",nom:"Héritage doré",d:"+1,5 % de billets par niveau, en plus d’Héritage",max:200,c:l=>Math.round((8+2*l)*Math.pow(1.025,l))},
  {k:"cap2",nom:"Mécène d’or",d:"Chaque ère commence avec encore 3 fois plus de billets",max:3,c:l=>[20,40,70][l]},
  {k:"vit2",nom:"Cadence du maître",d:"−3 % sur la durée d’une prise, en plus de Prises rapides",max:20,c:l=>Math.round((10+5*l)*Math.pow(1.1,l))},
  {k:"rente",nom:"Rente du studio",d:"+5 % de billets gagnés hors ligne",max:40,c:l=>Math.round((12+4*l)*Math.pow(1.06,l))},
  {k:"mem2",nom:"Archives infinies",d:"+1 h de travail hors ligne",max:15,c:l=>Math.round((10+5*l)*Math.pow(1.08,l))},
  {k:"remise",nom:"Remise du distributeur",d:"−3 % sur le prix de toutes les améliorations du studio",max:20,c:l=>Math.round((5+3*l)*Math.pow(1.1,l))},
  {k:"coffre",nom:"Grand coffre",d:"+25 % de billets dans le coffre du jour",max:15,c:l=>Math.round((4+2*l)*Math.pow(1.1,l))}
];

function sdSL(s,k){return (s.su&&s.su[k])||0;}
function sdStarInit(s){if(s.pst==null){s.pst=5*(s.era||0);s.ps=s.pst;}if(!s.su)s.su={};}
/* v81 : grand équilibrage. Le bonus des étoiles gagnées croît en racine (au lieu de +2 % linéaire), les achats d’Héritage pèsent moins,
   et l’objectif d’ère grandit avec les étoiles gagnées (pas avec les achats) : les étoiles aident, mais ne font plus finir une ère en une minute. */
function sdStarBase(s){return 1+0.15*Math.sqrt(s.pst||0);}
function sdStarMult(s){return sdStarBase(s)*(1+0.04*sdSL(s,"her")+0.015*sdSL(s,"her2"));}
function sdStarsGain(s){return Math.max(0,Math.floor((1+(s.mj||0))*(3+s.era)*Math.sqrt(Math.min(9,s.earned/sdNeed(s)))));}
function sdCyc(s){return SD_CYCLE*(1-0.06*sdSL(s,"vit"))*Math.pow(0.97,sdSL(s,"vit2"));}
function sdPowDur(s){return SD_POW+15*sdSL(s,"gen");}
function sdLast(s){return s.era>=SD_ERAS.length-1;}

/* v78 : deux studios en parallèle, une seule monnaie d’étoiles. « Tournage » (facile, gains seulement en ligne) est le studio d’origine ;
   « Grand studio » (difficile, très lent, travaille aussi hors ligne) est rangé dans studio.h. Étoiles et améliorations d’étoiles sont partagées. */
function sdFix(s){
  if(!s.v)Object.assign(s,{v:1,cash:50,earned:0,total:0,era:0,fl:[1,0,0,0,0],stock:[0,0,0,0,0],mont:0,nav:1,dist:1,mg:{},pw:{},quiz:0,qb:0,t:Date.now(),day:null});
  sdStarInit(s);
  while(s.fl.length<SD_FL.length)s.fl.push(0);while(s.stock.length<SD_FL.length)s.stock.push(0);
  return s;
}
/* v84 : remise à zéro unique de la progression (équilibrage refait) ; l’ancienne partie reste dans m.bak (texte JSON) au cas où */
const SD_RV=84;
function sdMain(){const m=gst("studio");if(m.rv!==SD_RV){const bak=m.v?JSON.stringify(m):null;Object.keys(m).forEach(k=>{delete m[k];});m.rv=SD_RV;if(bak)m.bak=bak;S.prefs.sdMap=0;}return sdFix(m);}
/* v83 : plusieurs salles (cartes), une seule monnaie d’étoiles. La salle 1 est le studio d’origine ; chaque salle suivante s’ouvre quand la précédente
   a été terminée (rétrospective), rejoue toutes les ères en plus difficile, et peut recevoir des billets d’une salle plus avancée (virement avec frais). */
const SD_MAPS=[
  {nom:"Studio de Paris",pays:"fr",ic:"🗼",d:"La salle d’origine."},
  {nom:"Hollywood",pays:"us",ic:"🌴",d:"Tout repart de l’ère du Muet, mais les billets valent 3,3 fois moins."},
  {nom:"Cinecittà",pays:"it",ic:"🏛️",d:"Encore plus dur : les billets valent 11 fois moins."},
  {nom:"Bollywood",pays:"in",ic:"🪘",d:"La salle finale : les billets valent 37 fois moins."}
];
function sdMapOf(j){
  const m=sdMain();if(!j)return m;
  if(!m.mp)m.mp={};const h=m.mp[j]||(m.mp[j]={});h.mj=j;
  ["ps","pst","su"].forEach(k=>{Object.defineProperty(h,k,{get(){return m[k];},set(v){m[k]=v;},enumerable:false,configurable:true});});
  return sdFix(h);
}
function sdMapOk(j){if(!j)return true;const m=sdMain(),p=j===1?m:(m.mp||{})[j-1];return !!p&&(p.retro||0)>=1;}
function sdMapIdx(){const j=+S.prefs.sdMap||0;return j>0&&j<SD_MAPS.length&&sdMapOk(j)?j:0;}
function sdMapV(s){return Math.pow(0.3,s.mj||0);}
function sdMapN(s){return Math.pow(0.6,s.mj||0);}
function sdSt(){return sdMapOf(sdMapIdx());}
function sdMapBar(){
  const cur=sdMapIdx();
  const b=SD_MAPS.map((M,j)=>{const ok=sdMapOk(j),x=ok?sdMapOf(j):null;
    return '<button class="sd-mode" data-act="sdn-map" data-v="'+j+'" aria-pressed="'+(cur===j)+'"'+(ok?'':' disabled')+'><b>'+sdFlag(M.pays,20)+M.ic+' '+esc(M.nom)+'</b><small>'+(ok?'Ère '+(x.era+1)+' · '+sdN(x.cash)+' billets'+((x.retro||0)?' · terminée '+x.retro+' fois':''):'Termine la rétrospective de « '+esc(SD_MAPS[j-1].nom)+' » pour l’ouvrir')+'</small></button>';}).join("");
  const opened=SD_MAPS.map((_,j)=>j).filter(sdMapOk);
  let tr="";
  if(opened.length>1){
    const s=sdSt();
    tr='<div class="sd-xfer"><b>Virements</b><small>Envoie la moitié de tes billets vers une autre salle : elle en reçoit le quart (frais de change), sans dépasser deux fois son objectif d’ère. Utile pour lancer vite une salle plus simple avec la fortune d’une salle plus avancée.</small><div class="row">'+
      opened.filter(j=>j!==cur).map(j=>'<button class="btn ghost" data-act="sdn-send" data-v="'+j+'"'+(s.cash<10?' disabled':'')+'>Vers '+sdFlag(SD_MAPS[j].pays,14)+esc(SD_MAPS[j].nom)+'</button>').join("")+'</div></div>';
  }
  return '<div class="sd-modes" role="group" aria-label="Choisir la salle">'+b+'</div>'+tr;
}
ACTS["sdn-map"]=el=>{const j=+el.dataset.v;if(!sdMapOk(j)||j===sdMapIdx())return;sdSave();S.prefs.sdMap=j;save();SDR=null;route();};
ACTS["sdn-send"]=el=>{
  const j=+el.dataset.v;if(!sdMapOk(j)||j===sdMapIdx())return;
  const a=sdSt(),b=sdMapOf(j);
  const room=Math.max(0,2*sdNeed(b)-b.cash),recv=Math.min(a.cash*0.5*0.25,room);
  if(recv<1){toast("La salle d’arrivée est déjà bien remplie.");return;}
  a.cash-=recv/0.25;b.cash+=recv;sdSnd("caisse");sdSave();sdDraw();toast("Virement : "+sdN(recv)+" billets envoyés vers "+SD_MAPS[j].nom+".");
};
function sdN(n){
  n=Math.max(0,n||0);
  if(n<1000)return String(Math.floor(n));
  const u=["k","M","Md","T","Qa","Qi","Sx"];let i=-1;
  while(n>=1000&&i<u.length-1){n/=1000;i++;}
  return (n<10?n.toFixed(2):n<100?n.toFixed(1):String(Math.floor(n))).replace(".",",")+" "+u[i];
}
function sdDur(sec){sec=Math.round(sec);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?h+" h "+pad(m)+" min":m?m+" min":sec+" s";}
/* ---------- bonus venus du site ---------- */
function sdSite(){
  let cards=0;try{cards=typeof cardPool==="function"?cardPool().filter(c=>S.cards[c.id]).length:Object.keys(S.cards).length;}catch(e){}
  const grade=level(S.xp).idx;
  return {cards:cards,grade:grade,m:1+cards*0.01+grade*0.05};
}
function sdCin(id){return CINEASTES.find(c=>c.id===id);}
/* passifs : toujours actifs tant que le cinéaste est engagé (comme les capacités passives des super managers d'Idle Miner) */
const SD_PASS={perf:["Perfectionniste","+20 % de rendement à son poste"],eco:["Économe","−10 % sur les améliorations de son poste"],inf:["Infatigable","+1 h de travail hors ligne"]};
function sdPassive(id){return ["perf","eco","inf"][cHash(String(id))%3];}
function sdOffCap(s){return Math.min(12*3600,SD_OFF+sdSL(s,"mem2")*3600+sdSL(s,"mem")*3600+(s.oc||0)*2*3600+3600*Object.values(s.mg).filter(id=>sdPassive(id)==="inf").length);}
function sdOcCost(s){return 2e4*Math.pow(6,s.oc||0)*Math.pow(3,s.era);}
function sdChest(s){return Math.max(100*Math.pow(3,s.era),sdRates(s).r*1800)*(1+0.25*sdSL(s,"coffre"));}
function sdMgrMult(s,slot){const id=s.mg[slot];if(!id)return 1;return 1.1+(S.cards["c-"+id]?0.5:0)+(sdPassive(id)==="perf"?0.2:0);}
function sdPowOn(s,slot,live){return live!==false&&!!s.pw[slot]&&Date.now()-s.pw[slot]<sdPowDur(s)*1000;}
function sdOpen(s){return s.fl.filter(x=>x>0).length;}
function sdProd(s,i,live){const L=s.fl[i];if(!L)return 0;return SD_FL[i].base*L*Math.pow(2,Math.floor(L/25))*sdMgrMult(s,"f"+i)*(sdPowOn(s,"f"+i,live)?3:1);}
function sdNavCap(s){return 20*Math.pow(1.22,s.nav-1)*sdMgrMult(s,"nav");}
function sdNavT(s,live){return (1+0.8*sdOpen(s))/(sdPowOn(s,"nav",live)?3:1);}
function sdDistCap(s){return 25*Math.pow(1.22,s.dist-1)*sdMgrMult(s,"dist");}
function sdDistT(s,live){return 4/(sdPowOn(s,"dist",live)?3:1);}
function sdValue(s,live){return sdMapV(s)*Math.pow(3,s.era)*sdSite().m*sdStarMult(s)*(live!==false&&Date.now()<s.qb?2:1);}
function sdUpF(i,L){return SD_FL[i].cost*Math.pow(1.14,L-1);}
function sdUpNav(l){return 40*Math.pow(1.3,l-1);}
function sdUpDist(l){return 50*Math.pow(1.3,l-1);}
function sdMgrCost(slot){return slot==="nav"?300:slot==="dist"?500:SD_FL[+slot.slice(1)].mgr;}
/* niveau maximum (v66) : la croissance s’arrête, il faut changer d’ère (ou lancer une rétrospective) pour aller plus loin */
function sdMaxL(s,v){return v==="nav"||v==="dist"?80+20*s.era:100+25*s.era;}
function sdAllMax(s){return s.fl.every((L,i)=>(i>4&&!L)||L>=sdMaxL(s,"f"+i))&&s.nav>=sdMaxL(s,"nav")&&s.dist>=sdMaxL(s,"dist");}
const SD_OFFE=0.35;/* v82 : le travail hors ligne ne rend que 35 % du rythme en ligne */
const SD_NEED0=[3.8e7,3.8e9,2.8e10,1.7e11,1.1e12,5.4e12],SD_NEED1=[3.6e9,4.6e10,2.7e11,1.7e12,8.1e12,4.9e13],SD_QREF=3.5;
/* indice de puissance des étoiles : plus il est haut, plus l’objectif d’ère monte (de SD_NEED0, sans étoile, vers SD_NEED1, joueur bien équipé, et au-delà) */
function sdStarQ(s){return Math.log(sdStarMult(s))+0.12*(sdSL(s,"dep")+sdSL(s,"vit")+sdSL(s,"vit2")+0.6*sdSL(s,"remise")+0.5*sdSL(s,"cap")+0.5*sdSL(s,"cap2"));}
function sdNeed(s){const e=Math.min(s.era,SD_NEED0.length-1),a=SD_NEED0[e],b=SD_NEED1[e];return a*Math.pow(b/a,Math.min(1.8,sdStarQ(s)/SD_QREF))*sdMapN(s);}
function sdCanPrestige(s){return s.fl.slice(0,5).every(x=>x>0)&&s.earned>=sdNeed(s);}
function sdRates(s){
  const prod=s.fl.reduce((t,L,i)=>t+(L?sdProd(s,i)/sdCyc(s):0),0),nav=sdNavCap(s)/sdNavT(s),dist=sdDistCap(s)/sdDistT(s);
  const r=Math.min(prod,nav,dist),neck=r===prod?"les plateaux":r===nav?"la navette":"la distribution";
  return {r:r*sdValue(s),neck:neck};
}
/* ---------- gains hors ligne (seuls les postes tenus par un cinéaste travaillent) ---------- */
function sdOffline(s,el,hold){
  el=Math.min(sdOffCap(s),Math.max(0,el));if(el<1)return {el:0,gain:0};const full=el;el=el*SD_OFFE;
  const prod=s.fl.map((L,i)=>L&&s.mg["f"+i]?sdProd(s,i,false)/sdCyc(s)*el:0);
  const before=s.stock.map((x,i)=>x+prod[i]),tot=before.reduce((a,b)=>a+b,0);
  const moved=s.mg.nav?Math.min(sdNavCap(s)/sdNavT(s,false)*el,tot):0;
  const sold=s.mg.dist?Math.min(sdDistCap(s)/sdDistT(s,false)*el,s.mont+moved):0;
  const rest=tot-moved;
  s.stock=before.map(x=>tot>0?x*rest/tot:0);
  s.mont=Math.max(0,s.mont+moved-sold);
  const gain=sold*sdValue(s,false)*(1+0.05*sdSL(s,"rente"));
  if(!hold)sdAdd(s,gain);
  return {el:full,gain:gain,made:prod,moved:moved,sold:sold};
}
/* ---------- simulation en direct ---------- */
function sdTick(dt){
  const s=sdSt(),R=SDR;
  for(let i=0;i<SD_FL.length;i++){
    if(!s.fl[i])continue;const f=R.f[i];
    if(f.p<0&&s.mg["f"+i])f.p=0;
    if(f.p>=0){f.p+=dt/sdCyc(s);if(f.p>=1){s.stock[i]+=sdProd(s,i);f.p=s.mg["f"+i]?Math.min(f.p-1,0.99):-1;}}
  }
  const n=R.nav,stockTot=s.stock.reduce((a,b)=>a+b,0);
  if(n.t<0&&s.mg.nav&&stockTot>=0.5){n.t=0;n.got=false;n.load=0;}
  if(n.t>=0){
    n.t+=dt;const T=sdNavT(s);
    if(!n.got&&n.t>=T/2){let cap=sdNavCap(s);for(let i=0;i<SD_FL.length&&cap>0;i++){const k=Math.min(s.stock[i],cap);s.stock[i]-=k;cap-=k;n.load+=k;}n.got=true;}
    if(n.t>=T){s.mont+=n.load;n.load=0;n.t=-1;if(n.man){n.man=false;sdSnd("ding");}}
  }
  const d=R.dist;
  if(d.t<0&&s.mg.dist&&s.mont>=0.5){d.t=0;d.load=Math.min(s.mont,sdDistCap(s));s.mont-=d.load;}
  if(d.t>=0){d.t+=dt;if(d.t>=sdDistT(s)){const g=d.load*sdValue(s);s.cash+=g;s.earned+=g;s.total+=g;d.last=g;d.load=0;d.t=-1;R.flash=1;}}
}
function sdAdd(s,g){s.cash+=g;s.earned+=g;s.total+=g;}
function sdSave(){const s=sdSt();s.t=Date.now();s.played=(s.played||0)+1;save();}
function sdLoop(){
  const now=Date.now();let dt=(now-SDR.last)/1000;SDR.last=now;
  if(!document.getElementById("sd-cash"))return;
  if(dt>3){const r=sdOffline(sdSt(),dt);if(r.gain>0)toast("Pendant ta pause : +"+sdN(r.gain)+" billets");}
  else sdTick(dt);
  sdUpdate();
  if(now-SDR.saved>20000){SDR.saved=now;sdSave();}
}
/* ---------- affichage ---------- */
/* Fonds tirés de Ran (Akira Kurosawa, 1985), images TMDB placées dans les assets. En local : dossier tmdb/. */
const SD_IMG={paysage:"tmdb/ran-paysage.jpg",ciel:"tmdb/ran-ciel.jpg",couchant:"tmdb/ran-couchant.jpg",rouge:"tmdb/ran-rouge.jpg"};
function sdImg(k){return /^(localhost|127\.)/.test(location.hostname)?"tmdb/ran-"+k+".jpg":SD_IMG[k];}
/* un décor par ère : la plaine, puis le coucher de soleil, puis le ciel rouge de la bataille */
const SD_BG=["paysage","couchant","rouge"];
function sdBg(era){return SD_BG[era%SD_BG.length];}
/* ---------- objets dessinés (SVG) : clap, boutons de laiton, cabine, camion, bâtiments ---------- */
const SD_DEFS='<svg class="sd-defs" width="0" height="0" aria-hidden="true"><defs>'+
  '<linearGradient id="sdg-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D48C"/><stop offset=".45" stop-color="#B98A3E"/><stop offset=".55" stop-color="#9C702C"/><stop offset="1" stop-color="#D6AE62"/></linearGradient>'+
  '<radialGradient id="sdg-ivory" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFF9EA"/><stop offset=".65" stop-color="#E4D3AC"/><stop offset="1" stop-color="#A8936A"/></radialGradient>'+
  '<radialGradient id="sdg-red" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#E4675A"/><stop offset=".65" stop-color="#A5261D"/><stop offset="1" stop-color="#5A110C"/></radialGradient>'+
  '<linearGradient id="sdg-slate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2E2C"/><stop offset="1" stop-color="#141413"/></linearGradient>'+
  '</defs></svg>';
const SD_STRIPES=y=>'<path d="M8 '+y+'h7l-5 8H3zM22 '+y+'h7l-5 8h-7zM36 '+y+'h7l-5 8h-7zM50 '+y+'h7l-5 8h-7z" fill="#161616"/>';
function sdClap(sc,pr){
  return '<svg class="sd-clap" viewBox="0 0 64 54" aria-hidden="true">'+
    '<rect x="3" y="18" width="58" height="34" rx="3" fill="url(#sdg-slate)" stroke="#000"/>'+
    '<rect x="3" y="18" width="58" height="8" fill="#ECE5D3"/>'+SD_STRIPES(18)+
    '<path d="M7 38h50M32 29v20" stroke="#ECE5D3" stroke-opacity=".45"/>'+
    '<text x="9" y="34" class="sd-chalk-s">SCÈNE</text><text x="36" y="34" class="sd-chalk-s">PRISE</text>'+
    '<text x="17" y="48" class="sd-chalk">'+sc+'</text><text x="44" y="48" class="sd-chalk">'+pr+'</text>'+
    '<g class="stick"><rect x="3" y="9" width="58" height="8" rx="1" fill="#ECE5D3" stroke="#000" stroke-width=".6"/>'+SD_STRIPES(9)+'</g>'+
    '<circle cx="5" cy="17.5" r="2.2" fill="#9A9A96" stroke="#000" stroke-width=".5"/></svg>';
}
function sdPush(kind){
  const cap=kind==="dist"?"url(#sdg-red)":"url(#sdg-ivory)",ink=kind==="dist"?"#FBEFE0":"#4E3818";
  const sym=kind==="dist"?'<path d="M27 25l9 7-9 7zM33 25l9 7-9 7z" fill="'+ink+'"/>':'<path d="M32 23l8 10h-5v7h-6v-7h-5z" fill="'+ink+'"/>';
  const screw=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="2.2" fill="#8E6526" stroke="#5E4318" stroke-width=".5"/><path d="M'+(x-1.5)+' '+(y-1)+'l3 2" stroke="#4A3210" stroke-width=".7"/>';
  return '<svg class="sd-push" viewBox="0 0 64 64" aria-hidden="true">'+
    '<rect x="2" y="2" width="60" height="60" rx="8" fill="url(#sdg-brass)" stroke="#5E4318"/>'+
    '<rect x="5" y="5" width="54" height="54" rx="6" fill="none" stroke="#FFF1C4" stroke-opacity=".45"/>'+
    screw(9,9)+screw(55,9)+screw(9,55)+screw(55,55)+
    '<circle class="lamp" cx="32" cy="9.5" r="3"/>'+
    '<circle cx="32" cy="33" r="19" fill="#2E200C"/><circle cx="32" cy="33" r="17" fill="url(#sdg-brass)" stroke="#5E4318" stroke-width=".6"/>'+
    '<g class="cap"><circle cx="32" cy="33" r="13" fill="'+cap+'" stroke="rgba(0,0,0,.45)"/>'+sym+'</g></svg>';
}
const SD_CAR_OLD='<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M17 0v7" stroke="#CFC3A8" stroke-width="1.2"/><rect x="2" y="7" width="30" height="31" rx="2" fill="#20170D" stroke="url(#sdg-brass)" stroke-width="2.4"/>'+
  '<circle cx="12" cy="31" r="4.5" fill="#6E6A60" stroke="#2A2620"/><circle cx="22" cy="31" r="4.5" fill="#6E6A60" stroke="#2A2620"/><circle cx="17" cy="23.5" r="4.5" fill="#7C776B" stroke="#2A2620"/>'+
  '<path d="M7 10v26M12 10v26M17 10v26M22 10v26M27 10v26" stroke="#C9A25A" stroke-width=".9" opacity=".9"/><path d="M5 12l24 10M5 22l24-10M5 22l24 10M5 32l24-10" stroke="#C9A25A" stroke-width=".7" opacity=".7"/></svg>';
const SD_TRUCK_OLD='<svg viewBox="0 0 66 36" aria-hidden="true"><rect x="2" y="5" width="38" height="22" rx="2.5" fill="#6E2A1F" stroke="#2A0F0A"/><rect x="4" y="7" width="34" height="2" fill="#8E3A2B"/>'+
  '<circle cx="21" cy="16" r="6.5" fill="none" stroke="#EAD39E" stroke-width="1.4"/><circle cx="21" cy="16" r="1.6" fill="#EAD39E"/><circle cx="21" cy="12.2" r="1.3" fill="#EAD39E"/><circle cx="24.4" cy="18" r="1.3" fill="#EAD39E"/><circle cx="17.6" cy="18" r="1.3" fill="#EAD39E"/>'+
  '<path d="M40 11h11.5c1.5 0 2.4.6 3.2 1.6L60 20v7H40z" fill="#34342F" stroke="#111"/><path d="M43 13.5h8.2l4 5.5H43z" fill="#B8CCD2" opacity=".85"/>'+
  '<circle cx="58.5" cy="21" r="1.8" fill="#F1D48C"/><rect x="57" y="25" width="7" height="2.2" rx="1" fill="#A9A49A"/><rect x="0" y="25" width="5" height="2.2" rx="1" fill="#A9A49A"/>'+
  '<circle cx="13" cy="28" r="5.5" fill="#151515"/><circle cx="13" cy="28" r="2.2" fill="#B9B3A6"/><circle cx="50" cy="28" r="5.5" fill="#151515"/><circle cx="50" cy="28" r="2.2" fill="#B9B3A6"/></svg>';
/* Drapeaux dessinés pour la Bobine (formes géométriques simplifiées) ; drapeaux nationaux = domaine public. */
/* Pas d’émojis drapeaux (Windows ne les affiche pas) : SVG inline 3:2 ; sdFlag(code,largeur,attributs) renvoie le SVG redimensionné. */
const SD_FLAGS={
  fr:'<svg viewBox="0 0 30 20" role="img" aria-label="Drapeau de la France"><rect width="10" height="20" fill="#2152A8"/><rect x="10" width="10" height="20" fill="#FFF"/><rect x="20" width="10" height="20" fill="#E1283C"/></svg>',
  us:'<svg viewBox="0 0 30 20" role="img" aria-label="Drapeau des États-Unis"><rect width="30" height="20" fill="#FFF"/>'+[0,2,4,6,8,10,12].map(i=>'<rect y="'+(i*20/13).toFixed(2)+'" width="30" height="'+(20/13).toFixed(2)+'" fill="#B8243A"/>').join("")+'<rect width="13" height="10.77" fill="#2B3A82"/>'+[[2.5,2.2],[6.5,2.2],[10.5,2.2],[4.5,5.4],[8.5,5.4],[2.5,8.6],[6.5,8.6],[10.5,8.6]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r=".7" fill="#FFF"/>').join("")+'</svg>',
  it:'<svg viewBox="0 0 30 20" role="img" aria-label="Drapeau de l’Italie"><rect width="10" height="20" fill="#1E8F4E"/><rect x="10" width="10" height="20" fill="#FFF"/><rect x="20" width="10" height="20" fill="#CE2B37"/></svg>',
  in:'<svg viewBox="0 0 30 20" role="img" aria-label="Drapeau de l’Inde"><rect width="30" height="20" fill="#FFF"/><rect width="30" height="6.67" fill="#F28C28"/><rect y="13.33" width="30" height="6.67" fill="#1F8A3C"/><circle cx="15" cy="10" r="2.6" fill="none" stroke="#1B2F8C" stroke-width="1"/></svg>',
  jp:'<svg viewBox="0 0 30 20" role="img" aria-label="Drapeau du Japon"><rect width="30" height="20" fill="#FFF"/><circle cx="15" cy="10" r="6" fill="#BC002D"/></svg>',
  hk:'<svg viewBox="0 0 30 20" role="img" aria-label="Drapeau de Hong Kong"><rect width="30" height="20" fill="#DE2910"/><g fill="#FFF">'+[0,72,144,216,288].map(a=>'<ellipse cx="15" cy="6.4" rx="1.9" ry="3.4" transform="rotate('+a+' 15 10)"/>').join("")+'</g></svg>',
  gb:'<svg viewBox="0 0 30 20" role="img" aria-label="Drapeau du Royaume-Uni"><rect width="30" height="20" fill="#1D2F78"/><path d="M0 0L30 20M30 0L0 20" stroke="#FFF" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.4"/><path d="M15 0v20M0 10h30" stroke="#FFF" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="3.4"/></svg>'
};
function sdFlag(code,w,attrs){
  const f=SD_FLAGS[code];if(!f)return "";
  w=w||18;
  return f.replace("<svg ",'<svg class="sd-flag" width="'+w+'" height="'+(w*2/3).toFixed(1)+'" '+(attrs||'style="vertical-align:-2px;margin-right:5px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.4)" ')+'focusable="false" ');
}
/* ---------- Ran (Akira Kurosawa, 1985) : cavalier, nacelle du château, personnages (v66) ---------- */
/* cavalier du clan Ichimonji (bannière jaune de Taro) qui porte le coffre de billets ; les jambes galopent quand il roule (.run) */
const SD_TRUCK='<svg class="sd-horse" viewBox="0 -16 70 56" aria-hidden="true">'+
  '<g class="flag"><path d="M27 -15v30" stroke="#2A1E12" stroke-width="1.4"/>'+sdFlag("jp",12,'x="27.6" y="-15" ')+'</g>'+
  '<path d="M16 21c-4 1-6 6-8 12" stroke="#1A120C" stroke-width="3" fill="none" stroke-linecap="round"/>'+
  '<g class="legs"><path class="lg l1" d="M20 25l-1 12" /><path class="lg l2" d="M24 25l1 12"/><path class="lg l3" d="M42 25l-1 12"/><path class="lg l4" d="M46 24l1 12"/></g>'+
  '<ellipse cx="32" cy="21" rx="16" ry="7.2" fill="#4A3022"/><path d="M43 18l6-11 6 1 1 4-5 2-4 9z" fill="#4A3022"/><path d="M49 7l9 3.5-1.4 3.6-8-2z" fill="#3B2619"/><circle cx="54.5" cy="9.6" r=".8" fill="#000"/><path d="M48 6.5l-4 9" stroke="#1A120C" stroke-width="2.2"/>'+
  '<path d="M23 15h13l-1 6H24z" fill="#9C2A20"/><rect x="17" y="12" width="7" height="5" rx="1" fill="url(#sdg-brass)" stroke="#5E4318" stroke-width=".5"/>'+
  '<path d="M29 16l-2 8" stroke="#2B2B2B" stroke-width="2.4" stroke-linecap="round"/>'+
  '<path d="M26 4h8l1 12h-10z" fill="#2B2B30"/><path d="M26.5 7h8M26.3 10h8.4M26.1 13h8.8" stroke="#C9822B" stroke-width=".8"/><path d="M24 5l3-1v5l-4 2zM36 5l-3-1v5l4 2z" fill="#2B2B30"/>'+
  '<circle cx="30" cy="1.6" r="2.4" fill="#E2C9A6"/><path d="M26.4 1.2q3.6-5 7.2 0z" fill="#1F1F24"/><path d="M27.5 -2.4l-2-3M32.5 -2.4l2-3" stroke="#E0B23E" stroke-width="1.1" stroke-linecap="round"/>'+
  '<path d="M34 6l12-9" stroke="#3A2A18" stroke-width="1"/><path d="M45.5 -3.5l2-1.5" stroke="#BFC3C7" stroke-width="1.4"/></svg>';
/* nacelle du château : toit à pignon courbe, bois, papier de riz, lanterne rouge ; elle se balance au bout de sa corde */
const SD_CAR='<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 0v9" stroke="#CFC3A8" stroke-width="1.1"/>'+
  '<path d="M2 15q15-9 30 0l-3 1.5q-12-6.5-24 0z" fill="#26262E" stroke="#0E0E12" stroke-width=".6"/><path d="M1 15.5l3-1M33 15.5l-3-1" stroke="#E0B23E" stroke-width="1.4" stroke-linecap="round"/><path d="M11 9.5h12l3 3H8z" fill="#33333C"/>'+
  '<rect x="5" y="16" width="24" height="22" fill="#6B4A2B" stroke="#2E1D0E"/><rect x="7.5" y="18.5" width="19" height="17" fill="#EDE3C8"/>'+
  '<path d="M12.2 18.5v17M17 18.5v17M21.8 18.5v17M7.5 24h19M7.5 29.5h19" stroke="#6B4A2B" stroke-width=".8"/>'+
  '<circle cx="12.5" cy="32" r="3.2" fill="#6E6A60" stroke="#2A2620" stroke-width=".6"/><circle cx="20" cy="32" r="3.2" fill="#6E6A60" stroke="#2A2620" stroke-width=".6"/>'+
  '<path d="M3 38h28" stroke="#2E1D0E" stroke-width="2"/><g class="lantern"><path d="M30 18v3" stroke="#2E1D0E" stroke-width=".6"/><ellipse cx="30" cy="24" rx="2.6" ry="3.4" fill="#C8322A"/><path d="M27.6 24h4.8" stroke="#7A1810" stroke-width=".4"/></g></svg>';
/* personnages : Hidetora (le vieux seigneur en blanc), Kaede, Kyoami le fou, Taro (armure jaune), Jiro (armure rouge) */
const SD_FIGS=[
  ['hidetora','Hidetora, le vieux seigneur','<path d="M11 14q-6 8-7 30h24q-1-22-7-30z" fill="#F1EDE4" stroke="#9C968A" stroke-width=".6"/><path d="M9 22l6 4 6-4" stroke="#C9C2B4" fill="none"/><circle cx="16" cy="9" r="4.4" fill="#E2C9A6"/><path d="M11.6 8q0-6 4.4-6t4.4 6q-1-3-4.4-3t-4.4 3z" fill="#F4F4F4"/><path d="M13 12q3 9 6 0" fill="#F4F4F4"/><path d="M11.6 8l-2 9M20.4 8l2 9" stroke="#EDEDED" stroke-width="1.4"/>'],
  ['kaede','Dame Kaede','<path d="M10 14q-5 10-6 30h24q-1-20-6-30z" fill="#E9DFC4" stroke="#8C7A50" stroke-width=".6"/><path d="M8 25h16v4H8z" fill="#B8862E"/><path d="M11 15l5 8 5-8" stroke="#8C2A22" fill="none" stroke-width="1.2"/><circle cx="16" cy="9" r="4.2" fill="#F6E9DA"/><path d="M11.5 9q0-7 4.5-7t4.5 7v12q-1-8-4.5-10-3.5 2-4.5 10z" fill="#141414"/><path d="M14.4 11h1.2M17 11h1.2" stroke="#7A1C1C" stroke-width=".7"/>'],
  ['kyoami','Kyoami, le fou','<path d="M10 15q-4 10-5 29h22q-1-19-5-29z" fill="#3E5C8C"/><path d="M10 15l12 29M22 15L10 44" stroke="#E8C23A" stroke-width="1.6"/><circle cx="16" cy="10" r="4.2" fill="#E2C9A6"/><path d="M11 8q5-10 10 0z" fill="#7A3A8C"/><circle cx="21.5" cy="4.5" r="1.4" fill="#E8C23A"/><path d="M13.6 12q2.4 1.6 4.8 0" stroke="#5A2A1A" fill="none" stroke-width=".7"/>'],
  ['taro','Taro, l’aîné (armure jaune)','<path d="M10 15h12l2 17H8z" fill="#C9A227" stroke="#5E4A10" stroke-width=".6"/><path d="M9 19h14M8.7 23h14.6M8.4 27h15.2" stroke="#5E4A10" stroke-width=".7"/><path d="M10 32h5v12h-5zM17 32h5v12h-5z" fill="#2B2B2B"/><circle cx="16" cy="10" r="4" fill="#E2C9A6"/><path d="M11 9q5-8 10 0z" fill="#2B2B30"/><path d="M12.5 4l-2-3.5M19.5 4l2-3.5" stroke="#E0B23E" stroke-width="1.2" stroke-linecap="round"/>'],
  ['jiro','Jiro, le cadet (armure rouge)','<path d="M10 15h12l2 17H8z" fill="#A5261D" stroke="#4A0E0A" stroke-width=".6"/><path d="M9 19h14M8.7 23h14.6M8.4 27h15.2" stroke="#4A0E0A" stroke-width=".7"/><path d="M10 32h5v12h-5zM17 32h5v12h-5z" fill="#2B2B2B"/><circle cx="16" cy="10" r="4" fill="#E2C9A6"/><path d="M11 9q5-8 10 0z" fill="#2B2B30"/><path d="M16 4v-4M14 1h4" stroke="#E0B23E" stroke-width="1.1"/><path d="M13.5 12.5h5" stroke="#3A1A10" stroke-width=".7"/>']
];
function sdFig(i,era){const F=sdArt(era).figs,f=F[i%F.length];return '<span class="sd-fig sd-fig-'+f[0]+'" title="'+esc(f[1])+'" aria-hidden="true"><svg viewBox="0 0 32 44">'+f[2]+'</svg></span>';}
/* Hidetora sur la colline, devant le soleil couchant */
const SD_HIDE='<svg viewBox="0 0 60 50" aria-hidden="true"><circle cx="40" cy="22" r="13" fill="#F2A04A" opacity=".85"/><path d="M0 50q18-18 36-14t24 4v10z" fill="#1A140E"/><g transform="translate(18 2) scale(.85)">'+SD_FIGS[0][2]+'</g></svg>';
/* une scène de Ran derrière chaque plateau */
const SD_SCENE=["couchant","paysage","rouge","ciel","couchant"];
const SD_MONT='<svg viewBox="0 0 84 54" aria-hidden="true"><path d="M4 52V24Q42 2 80 24v28z" fill="#5B4834" stroke="#241A10"/><path d="M14 52V19M28 52V12M42 52V9M56 52V12M70 52V19" stroke="#46372A" stroke-width="1.5"/>'+
  '<rect x="20" y="22" width="44" height="9" fill="#ECE5D3" stroke="#241A10" stroke-width=".6"/><text x="42" y="29" text-anchor="middle" class="sd-sign">MONTAGE</text>'+
  '<rect x="32" y="35" width="20" height="17" fill="#241A10"/><path d="M32 39h20M32 43h20M32 47h20" stroke="#3A2C1C"/><rect x="10" y="36" width="12" height="7" fill="#E7C36F" opacity=".75"/><rect x="62" y="36" width="12" height="7" fill="#E7C36F" opacity=".75"/></svg>';
const SD_CINE='<svg viewBox="0 0 84 54" aria-hidden="true"><path d="M8 14L42 3l34 11z" fill="#5A1C15" stroke="#2A0C08"/><rect x="8" y="14" width="68" height="38" fill="#7C2E23" stroke="#2A0C08"/>'+
  '<rect x="3" y="19" width="78" height="11" rx="1" fill="#F1D48C" stroke="#5A1C15"/><text x="42" y="27.5" text-anchor="middle" class="sd-sign cine">CINÉMA</text>'+
  [7,13,19,25,31,37,43,49,55,61,67,73,79].map(x=>'<circle cx="'+x+'" cy="31.5" r="1" fill="#FFF3C9"/>').join("")+
  '<rect x="14" y="36" width="10" height="14" fill="#D9C08A" stroke="#2A0C08" stroke-width=".6"/><rect x="60" y="36" width="10" height="14" fill="#D9C08A" stroke="#2A0C08" stroke-width=".6"/><rect x="31" y="36" width="22" height="16" fill="#2A0C08"/><path d="M42 36v16" stroke="#5A1C15"/></svg>';
const SD_LOCK='<svg class="sd-lock" viewBox="0 0 40 46" aria-hidden="true"><path d="M11 20v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#9A958A" stroke-width="4"/><rect x="5" y="20" width="30" height="24" rx="3" fill="url(#sdg-brass)" stroke="#5E4318"/><circle cx="20" cy="30" r="3" fill="#3A2810"/><path d="M20 31v7" stroke="#3A2810" stroke-width="2.4"/></svg>';
const SD_ICO={
  ticket:'<svg class="sd-i" viewBox="0 0 20 14" aria-hidden="true"><path d="M1 2h18v3.2a1.8 1.8 0 0 0 0 3.6V12H1V8.8a1.8 1.8 0 0 0 0-3.6z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M13 2.5v9" stroke="currentColor" stroke-dasharray="1.3 1.3"/></svg>',
  reel:'<svg class="sd-i" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="4.2" r="1.6" fill="currentColor"/><circle cx="11.3" cy="10" r="1.6" fill="currentColor"/><circle cx="4.7" cy="10" r="1.6" fill="currentColor"/></svg>',
  book:'<svg class="sd-i" viewBox="0 0 18 14" aria-hidden="true"><path d="M9 3C7 1.6 4 1.4 1 2v10c3-.6 6-.4 8 1 2-1.4 5-1.6 8-1V2c-3-.6-6-.4-8 1zm0 0v10" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
};
function sdStockTot(s){return s.stock.reduce((a,b)=>a+b,0)+s.mont;}
function viewStudio(){
  setTab("jouer");
  const s=sdSt();
  const now=Date.now();let away;
  if(!SDR){
    away=sdOffline(s,(now-(s.t||now))/1000,true);
    SDR={f:SD_FL.map(()=>({p:-1})),nav:{t:-1,load:0,got:false},dist:{t:-1,load:0},last:now,saved:now};
  }else away=sdOffline(s,(now-SDR.last)/1000,true);
  if(away.el>=60&&(away.gain>0||away.made.some(x=>x>0))){
    s.pend=(s.pend||0)+away.gain;SDR.away=away;
    if(away.gain>0&&s.day!==todayStr()){s.day=todayStr();away.xp=gameGain(2);}
  }else if(away.gain>0)sdAdd(s,away.gain);
  SDR.last=now;sdSave();
  sdDraw();
  const iv=setInterval(sdLoop,100);
  STOPPERS.push(()=>{clearInterval(iv);sdSave();});
}
ROUTES["jeu-studio"]=viewStudio;
/* objet à toucher (clap ou bouton de laiton), étiquette Dymo et bande de film qui se remplit (--p de 0 à 1) */
function sdTap(id,act,v,obj,label,auto){
  return '<button class="sd-tap'+(auto?" auto":"")+'" id="'+id+'" data-act="'+act+'"'+(v!=null?' data-v="'+v+'"':'')+' aria-label="'+esc(label)+'">'+obj+'<span class="sd-strip"><i></i></span><span class="sd-tl">'+(auto?"Auto":esc(label))+'</span></button>';
}
function sdMgrChip(s,slot){
  const id=s.mg[slot],c=id&&sdCin(id);
  if(!c)return '<button class="sd-hire" data-act="sdn-hire" data-v="'+slot+'" data-cost="'+sdMgrCost(slot)+'"><span class="sd-av empty">+</span><span class="sd-mn"><b>Engager un cinéaste</b><small>'+sdN(sdMgrCost(slot))+' billets · travaille à ta place</small></span></button>';
  const im=typeof cImg==="function"?cImg(c):null;
  return '<button class="sd-mgr" data-act="sdn-pow" data-v="'+slot+'" title="Activer son coup de génie"><span class="sd-av"'+(im?' style="background-image:url('+esc(im)+')"':'')+'>'+(im?'':esc(c.nom.split(" ").map(w=>w[0]).join("").slice(0,2)))+'</span><span class="sd-mn"><b>'+esc(c.nom)+(S.cards["c-"+c.id]?' ★':'')+'</b><small id="sd-pw-'+slot+'">'+sdPowTxt(s,slot)+'</small><small class="sd-pass" title="'+esc(SD_PASS[sdPassive(c.id)][1])+'">◆ '+esc(SD_PASS[sdPassive(c.id)][0])+'</small></span></button>';
}
function sdPowTxt(s,slot){
  const t=s.pw[slot]?(Date.now()-s.pw[slot])/1000:1e9;
  const pd=sdPowDur(s);if(t<pd)return "⚡ Coup de génie ×3 · "+Math.ceil(pd-t)+" s";
  if(t<SD_POW_CD)return "Recharge · "+sdDur(SD_POW_CD-t);
  return "⚡ Toucher : coup de génie";
}
function sdUpBtn(v,s){const [t,c,b]=sdUpLbl(s,v);return '<button class="btn primary sd-up" id="sd-up-'+v+'" data-act="sdn-up" data-v="'+v+'" data-cost="'+b.cost+'"><span>'+t+'</span><b>'+c+'</b></button>';}
/* v108 : état des sections repliées (téléphone), mémorisé pour la session */
const sdMob=()=>matchMedia("(max-width:640px)").matches;
const SDO=(()=>{try{return JSON.parse(sessionStorage.getItem("bobine-sdo")||"{}")||{};}catch(e){return {};}})();
document.addEventListener("toggle",e=>{const d=e.target;if(!d||!d.matches||!d.matches("details.sd-det"))return;SDO[d.dataset.sd]=d.open;try{sessionStorage.setItem("bobine-sdo",JSON.stringify(SDO));}catch(x){}},true);
function sdDraw(){
  const s=sdSt(),E=SD_ERAS[s.era],site=sdSite(),nx=SD_FL.findIndex((f,i)=>!s.fl[i]);
  const rows=SD_FL.map((F,i)=>{
    const L=s.fl[i];
    if(!L){
      if(i!==nx)return '<div class="sd-floor lock"><span class="sd-lockic">'+SD_LOCK+'</span><div class="sd-fbody"><b>Plateau n° '+(i+1)+'</b><small>Construis d’abord le plateau précédent</small></div></div>';
      return '<div class="sd-floor next"><span class="sd-lockic">'+sdClap(i+1,"–")+'</span><div class="sd-fbody"><b>'+esc(F.nom)+'</b><small>Nouveau plateau : '+sdN(F.base)+' bobine'+(F.base>1?"s":"")+' par prise dès le niveau 1'+(F.hard?' · le poste le plus dur du studio, pour les plus patients':'')+'</small></div><button class="btn primary sd-up" data-act="sdn-build" data-v="'+i+'" data-cost="'+F.unlock+'"><span>Construire</span><b>'+sdN(F.unlock)+'</b></button></div>';
    }
    const m=!!s.mg["f"+i];
    return '<div class="sd-floor sd-scene" style="--k:'+i+';background-image:linear-gradient(90deg,rgba(14,11,8,.93) 30%,rgba(14,11,8,.62)),url('+(i===5?sdOldBoyImg():sdEraImg(s.era,"f"+i))+')">'+sdTap("sd-tap-f"+i,"sdn-shoot",i,sdClap(i+1,L),"Moteur !",m)+
      '<div class="sd-fbody"><div class="sd-ft"><span class="sd-fn">'+(i+1)+'</span><b>'+esc(F.nom)+'</b><span class="sd-lv">Niv. '+L+'</span></div>'+
      '<small>'+sdN(sdProd(s,i,false))+' bobines par prise'+(L>=25?' · palme ×'+Math.pow(2,Math.floor(L/25)):'')+(L>=sdMaxL(s,"f"+i)?' · niveau max de l’ère':' · prochaine palme au niv. '+Math.min(sdMaxL(s,"f"+i),(Math.floor(L/25)+1)*25)+' · max '+sdMaxL(s,"f"+i))+'</small></div>'+sdFig(i,s.era)+
      '<div class="sd-pile" title="Bobines qui attendent la navette"><b id="sd-fs-'+i+'">'+sdN(s.stock[i])+'</b><small>en attente</small></div>'+sdPoster(i)+
      '<div class="sd-acts">'+sdUpBtn("f"+i,s)+sdMgrChip(s,"f"+i)+'</div></div>';
  }).join("");
  const away=sdAwayHTML(s);if(SDR)SDR.qk=null;
  const pres=!sdCanPrestige(s)?'':sdLast(s)?'<section class="card sd-pres" style="background-image:linear-gradient(90deg,rgba(10,8,6,.88),rgba(10,8,6,.45)),url('+sdEraImg(s.era,"w")+')"><p class="eyebrow">Rétrospective disponible</p><h2>Rejouer « '+esc(SD_ERAS[s.era].nom)+' »</h2><p>C’est la dernière ère. Tu peux repartir de zéro dans la même ère pour gagner <b id="sd-ps-gain2">'+sdStarsGain(s)+'</b> étoiles de prestige. Plus tu attends, plus tu en gagnes.</p><button class="btn primary" data-act="sdn-pres">Lancer une rétrospective</button></section>':'<section class="card sd-pres" style="background-image:linear-gradient(90deg,rgba(10,8,6,.88),rgba(10,8,6,.45)),url('+sdEraImg(s.era+1,"w")+')"><p class="eyebrow">Nouvelle ère disponible</p><h2>'+esc(SD_ERAS[s.era+1].nom)+'</h2><p>Ton studio repart de zéro, mais chaque billet vaudra trois fois plus et tu gagnes <b id="sd-ps-gain2">'+sdStarsGain(s)+'</b> étoiles de prestige (plus tu attends, plus tu en gagnes). Tes cinéastes te suivent, et Idle Miner Ciné t’offre une carte '+SD_RAR[sdEraRar(s.era+1)]+' pour ta collection.</p><button class="btn primary" data-act="sdn-pres">Passer à l’ère suivante</button></section>';
  const maxed=sdAllMax(s)?'<section class="card sd-maxed"><p class="eyebrow">Studio au maximum</p><p>Tous tes postes ont atteint le niveau maximum de l’ère « '+esc(E.nom)+' ». '+(sdCanPrestige(s)?'Passe à l’ère suivante pour continuer à grandir.':'Encaisse encore '+sdN(Math.max(0,sdNeed(s)-s.earned))+' billets pour débloquer '+(sdLast(s)?'la rétrospective':'l’ère suivante')+'.')+'</p></section>':'';
  const goal=1?'<div class="sd-goal"><span class="sd-next" style="background-image:url('+sdEraImg(s.era+1,"w")+')" title="Le décor de la prochaine salle"><small>Prochaine salle</small></span><span>Objectif : '+(sdLast(s)?'rétrospective':'ère « '+esc(SD_ERAS[s.era+1].nom)+' »')+'</span><div class="sd-gbar"><i id="sd-goal" style="width:'+Math.min(100,s.earned/sdNeed(s)*100)+'%"></i></div><small id="sd-goal-t">'+sdN(s.earned)+' / '+sdN(sdNeed(s))+' billets gagnés · '+s.fl.filter(x=>x>0).length+' / 5 plateaux</small></div>':'';
  const v=sdValue(s,false);
  /* v108 : sur téléphone (≤ 640 px) l'ordre change (HUD, objectif, quête, MOTEUR !, puis sections repliées) ; le bureau reste identique */
  const mob=sdMob(),lb=t=>mob?'<span class="sd-lbl">'+t+'</span>':t;
  let headM="",tail="";
  if(mob){
    const cm=sdMapIdx(),M=SD_MAPS[cm];
    const hs='--c1:'+E.c1+';--c2:'+E.c2+';background-image:linear-gradient(90deg,rgba(10,8,6,.82),rgba(10,8,6,.35) 70%,rgba(10,8,6,.1)),url('+sdEraImg(s.era,"h")+')';
    headM='<div class="sd-head sd-head-m" style="'+hs+'"><h1>Idle Miner Ciné</h1><span class="sd-room">'+sdFlag(M.pays,16)+esc(M.nom)+' · ère '+(s.era+1)+'</span><button class="sd-era sd-snd" data-act="sdn-snd" aria-pressed="'+(!s.mute)+'" aria-label="'+(s.mute?"Son coupé : toucher pour l’activer":"Son activé : toucher pour le couper")+'">'+(s.mute?"🔇":"🔊")+'</button></div>';
    const chips='<div class="sd-chips"><span class="sd-era">'+sdFlag(sdArt(s.era).pays,16)+'Ère '+(s.era+1)+' : '+esc(E.nom)+' · 1 bobine = '+(v<100?v.toFixed(2).replace(".",","):sdN(v))+' billet'+(v>=2?"s":"")+'</span><a class="sd-era sd-site" href="#collection" title="+1 % par carte de ta collection, +5 % par grade">★ Bonus du site +'+Math.round((site.m-1)*100)+' % · '+site.cards+' carte'+(site.cards>1?"s":"")+' · grade '+(site.grade+1)+'</a></div>';
    const det=(id,sum,body)=>'<details class="sd-det" data-sd="'+id+'"'+(SDO[id]?' open':'')+'><summary>'+sum+'</summary><div class="sd-det-b">'+body+'</div></details>';
    tail=det("stars",SD_STAR+' Étoiles de prestige <b>'+(s.ps||0)+' à dépenser</b>',sdStarsHTML(s))+det("pass","Crédits passifs",chips+sdPassifHTML(s))+det("rooms","Salles <b>"+sdFlag(M.pays,16)+esc(M.nom)+"</b>",sdMapBar());
  }
  app().innerHTML=back("#jouer","Jouer")+(mob?headM:'<div class="sd-head" style="--c1:'+E.c1+';--c2:'+E.c2+';background-image:linear-gradient(90deg,rgba(10,8,6,.82),rgba(10,8,6,.35) 70%,rgba(10,8,6,.1)),url('+sdEraImg(s.era,"h")+')"><p class="eyebrow">Jeu idle · bêta</p><h1>Idle Miner Ciné</h1><p>Tourne, monte, distribue. Engage de grands cinéastes pour automatiser ton studio : ils continuent un peu à travailler quand tu n’es pas là.</p><div class="sd-chips"><span class="sd-era">'+sdFlag(sdArt(s.era).pays,16)+'Ère '+(s.era+1)+' : '+esc(E.nom)+' · 1 bobine = '+(v<100?v.toFixed(2).replace(".",","):sdN(v))+' billet'+(v>=2?"s":"")+'</span><a class="sd-era sd-site" href="#collection" title="+1 % par carte de ta collection, +5 % par grade">★ Bonus du site +'+Math.round((site.m-1)*100)+' % · '+site.cards+' carte'+(site.cards>1?"s":"")+' · grade '+(site.grade+1)+'</a><button class="sd-era sd-snd" data-act="sdn-snd" aria-pressed="'+(!s.mute)+'">'+(s.mute?"Son coupé":"Son activé")+'</button></div></div>')+
    (mob?'':sdMapBar())+away+
    '<div class="sd-frame">'+
    '<div class="sd-hud">'+
      '<div class="sd-h cash"><span>'+SD_ICO.ticket+lb("Billets")+'</span><b id="sd-cash">'+sdN(s.cash)+'</b><small id="sd-rate"></small></div>'+
      '<div class="sd-h stock"><span>'+SD_ICO.reel+lb("Bobines en stock")+'</span><b id="sd-stock">'+sdN(sdStockTot(s))+'</b><small id="sd-stock-d"></small></div>'+
      '<button class="sd-h quiz" data-act="sdn-quiz" id="sd-qbtn"><span>'+SD_ICO.book+lb("Bonus culture")+'</span><b id="sd-qtxt">…</b><small>Bonne réponse : billets ×2 pendant 3 min</small></button>'+
      
    '</div>'+
    '<p class="sd-neck" id="sd-neck"></p>'+
    '<div id="sd-modal"></div>'+maxed+pres+goal+(mob?'':sdStarsHTML(s)+sdPassifHTML(s))+'<div id="sd-quest"></div>'+
    '<div class="sd-world" style="background-image:linear-gradient(180deg,rgba(0,0,0,0) 0,rgba(0,0,0,.05) 180px,rgba(12,10,8,.55) 300px,rgba(12,10,8,.82) 100%),url('+sdEraImg(s.era,"w")+')">'+SD_DEFS+''+
      '<ol class="sd-guide"><li id="sd-g1"><b>1</b>Tourne sur un plateau</li><li id="sd-g2"><b>2</b>Envoie la navette</li><li id="sd-g3"><b>3</b>Livre les cinémas</li><li id="sd-g4"><b>4</b>Engage des cinéastes</li></ol>'+
      '<div class="sd-buy" role="group" aria-label="Quantité de niveaux à acheter"><span>Acheter</span>'+[[1,"×1"],[10,"×10"],["max","Max"]].map(([k,l])=>'<button data-act="sdn-bx" data-v="'+k+'" aria-pressed="'+((s.bx||1)===k)+'">'+l+'</button>').join("")+'<small>★ = l’amélioration la plus rentable</small></div>'+
      '<div class="sd-surface"><span class="sd-hide" title="'+esc(sdArt(s.era).hideT)+'">'+sdArt(s.era).hide+'</span><div class="sd-bld"><span class="sd-bic">'+SD_MONT+'</span><span>Salle de montage</span><b id="sd-mont">'+sdN(s.mont)+'</b></div><div class="sd-road"><span class="sd-truck" id="sd-truck">'+sdArt(s.era).truck+'</span></div><div class="sd-bld cine"><span class="sd-bic">'+SD_CINE+'</span><span>'+sdFlag(SD_MAPS[sdMapIdx()].pays,14)+'Cinémas</span><b id="sd-gain">+0</b></div></div>'+
      '<div class="sd-panel sd-station"><span class="sd-step">3</span>'+sdTap("sd-tap-dist","sdn-dist",null,sdPush("dist"),"Livrer",!!s.mg.dist)+'<div class="sd-fbody"><div class="sd-ft"><b>Distribution</b><span class="sd-lv">Niv. '+s.dist+'</span></div><small>Livre '+sdN(sdDistCap(s))+' bobines en '+sdDistT(s,false)+' s</small></div><div class="sd-acts">'+sdUpBtn("dist",s)+sdMgrChip(s,"dist")+'</div></div>'+
      '<div class="sd-panel sd-station"><span class="sd-step">2</span>'+sdTap("sd-tap-nav","sdn-nav",null,sdPush("nav"),"Envoyer",!!s.mg.nav)+'<div class="sd-fbody"><div class="sd-ft"><b>Navette du montage</b><span class="sd-lv">Niv. '+s.nav+'</span></div><small>Charge '+sdN(sdNavCap(s))+' bobines · aller-retour '+sdNavT(s,false).toFixed(1).replace(".",",")+' s</small></div><div class="sd-acts">'+sdUpBtn("nav",s)+sdMgrChip(s,"nav")+'</div></div>'+
      '<div class="sd-body"><div class="sd-shaft"><span class="sd-car" id="sd-car">'+sdArt(s.era).car+'</span></div><div class="sd-floors"><p class="sd-zone"><span class="sd-step">1</span>Les plateaux de tournage</p>'+rows+'</div></div>'+
    '</div>'+tail+'</div>'+
    '<p class="muted" style="margin-top:14px">Astuce : chaque carte de ta collection ajoute 1 % aux billets, et un cinéaste dont tu possèdes la carte (★) travaille 50 % plus vite. Tous les 25 niveaux, un plateau reçoit une palme qui double sa production. Les affiches viennent de ta collection (en gris : une carte à gagner). Fond : <em>'+esc(sdArt(s.era).film.t)+'</em> de '+esc(sdArt(s.era).film.r)+' ('+sdArt(s.era).film.a+'), image TMDB.</p>';
  const top=document.querySelector(".top");document.documentElement.style.setProperty("--sdtop",((top?top.offsetHeight:0)+6)+"px");
  sdUpdate();
}
/* ---------- crédits passifs : estimation par heure d'absence, contrat de distribution, coffre du jour ---------- */
function sdPassifRate(s){const c=Object.assign(Object.create(s),{stock:s.stock.map(()=>0),mont:0});return sdOffline(c,3600,true).gain;}
function sdPassifHTML(s){
  const h=sdPassifRate(s),cap=sdOffCap(s),oc=s.oc||0,max=oc>=SD_OC_MAX,cost=sdOcCost(s),chest=s.chest!==todayStr();
  return '<section class="card sd-pass-card"><p class="eyebrow">Crédits passifs</p>'+
    '<div class="sd-pgrid"><div><b>'+sdN(h)+'</b><small>billets par heure d’absence</small></div><div><b>'+sdDur(cap)+'</b><small>de travail hors ligne · jusqu’à '+sdN(h*cap/3600)+' billets</small></div></div>'+
    (h<=0?'<p class="muted">Engage un cinéaste à chaque poste (plateau, navette, distribution) : sans lui, rien ne tourne quand tu n’es pas là.</p>':'')+
    '<div class="row"><button class="btn primary sd-up" data-act="sdn-oc"'+(max?' disabled':' data-cost="'+cost+'"')+'><span>'+(max?'Contrat au maximum':'Contrat de distribution · +2 h hors ligne')+'</span>'+(max?'':'<b>'+sdN(cost)+'</b>')+'</button>'+
    '<button class="btn '+(chest?'primary':'ghost')+'" data-act="sdn-chest"'+(chest?'':' disabled')+'>'+(chest?'Coffre du jour · '+sdN(sdChest(s))+' billets':'Coffre du jour ouvert · reviens demain')+'</button></div></section>';
}
ACTS["sdn-oc"]=()=>{const s=sdSt();if((s.oc||0)>=SD_OC_MAX)return;if(!sdPay(sdOcCost(s)))return;s.oc=(s.oc||0)+1;sdSnd("up");sdSave();sdDraw();toast("Contrat signé : "+sdDur(sdOffCap(s))+" de travail hors ligne.");};
ACTS["sdn-chest"]=()=>{const s=sdSt();if(s.chest===todayStr())return;const g=sdChest(s);s.chest=todayStr();sdAdd(s,g);sdSnd("caisse");sdSave();sdDraw();toast("Coffre du jour : +"+sdN(g)+" billets");};
function sdUpdate(){
  const s=sdSt(),R=SDR;if(!R)return;
  const set=(id,v)=>{const e=document.getElementById(id);if(e&&e.textContent!==v)e.textContent=v;};
  const ring=(id,p)=>{const e=document.getElementById(id);if(e)e.style.setProperty("--p",Math.max(0,Math.min(1,p)).toFixed(3));return e;};
  set("sd-cash",sdN(s.cash));
  const rr=sdRates(s);set("sd-rate","+"+sdN(rr.r)+(sdMob()?" /s":" par seconde"));
  const fst=s.stock.reduce((a,b)=>a+b,0);
  set("sd-stock",sdN(fst+s.mont));set("sd-stock-d",sdN(fst)+" sur les plateaux · "+sdN(s.mont)+" au montage");
  set("sd-neck",rr.r>0?"⚠ Ce qui te ralentit : "+rr.neck+". Améliore-"+(rr.neck==="les plateaux"?"les":"la")+" en priorité.":"");
  set("sd-mont",sdN(s.mont));
  for(let i=0;i<SD_FL.length;i++){
    const f=R.f[i],t=ring("sd-tap-f"+i,f.p<0?0:f.p);
    if(t){t.classList.toggle("run",f.p>=0);if(!s.mg["f"+i])t.disabled=f.p>=0;}
    set("sd-fs-"+i,sdN(s.stock[i]));
  }
  const n=R.nav,Tn=sdNavT(s),fn=n.t<0?0:(n.t<Tn/2?n.t/(Tn/2):Math.max(0,1-(n.t-Tn/2)/(Tn/2)));
  const tn=ring("sd-tap-nav",n.t<0?0:n.t/Tn);if(tn){tn.classList.toggle("run",n.t>=0);if(!s.mg.nav)tn.disabled=n.t>=0;}
  const car=document.getElementById("sd-car");if(car){car.style.top=(fn*90)+"%";car.classList.toggle("run",n.t>=0);}
  const d=R.dist,Td=sdDistT(s),fd=d.t<0?0:(d.t<Td/2?d.t/(Td/2):Math.max(0,1-(d.t-Td/2)/(Td/2)));
  const td=ring("sd-tap-dist",d.t<0?0:d.t/Td);if(td){td.classList.toggle("run",d.t>=0);if(!s.mg.dist)td.disabled=d.t>=0;}
  const tr=document.getElementById("sd-truck");if(tr){tr.style.left=(fd*84)+"%";tr.classList.toggle("back",d.t>=Td/2);tr.classList.toggle("run",d.t>=0);}
  if(R.flash){R.flash=0;const g=document.getElementById("sd-gain");if(g){g.textContent="+"+sdN(d.last||0);g.classList.remove("pop");void g.offsetWidth;g.classList.add("pop");}}
  document.querySelectorAll("#app .sd-up[data-act=sdn-up]").forEach(e=>{const [t,c,b]=sdUpLbl(s,e.dataset.v);e.dataset.cost=b.cost;if(e.firstChild.textContent!==t)e.firstChild.textContent=t;if(e.lastChild.textContent!==c)e.lastChild.textContent=c;});
  if(!R.bt||Date.now()-R.bt>500){R.bt=Date.now();const best=sdBest(s);document.querySelectorAll("#app .sd-up[data-act=sdn-up]").forEach(e=>e.classList.toggle("best",e.dataset.v===best));}
  document.querySelectorAll("#app [data-cost]").forEach(b=>{b.disabled=s.cash<+b.dataset.cost;});
  const qd=document.getElementById("sd-quest");
  if(qd){const q=sdQuest(s),[qc,qt]=q.p(s),k=(s.qi||0)+":"+(qc>=qt);if(R.qk!==k){R.qk=k;qd.innerHTML=sdQuestHTML(s);}else{set("sd-qp",sdQP(qc,qt));set("sd-qr",sdN(sdQReward(s)));}}
  Object.keys(s.mg).forEach(slot=>set("sd-pw-"+slot,sdPowTxt(s,slot)));
  /* guide : met en avant la prochaine action utile tant que les postes ne sont pas automatisés */
  let hint=null;
  if(fst<0.5&&s.mont<0.5&&R.f.every(f=>f.p<0)&&!s.mg.f0)hint="f0";
  else if(fst>=0.5&&n.t<0&&!s.mg.nav)hint="nav";
  else if(s.mont>=0.5&&d.t<0&&!s.mg.dist)hint="dist";
  [["sd-tap-f0","f0"],["sd-tap-nav","nav"],["sd-tap-dist","dist"]].forEach(([id,k])=>{const e=document.getElementById(id);if(e)e.classList.toggle("hint",hint===k);});
  const gi={f0:1,nav:2,dist:3}[hint]||(!s.mg.f0&&s.cash>=sdMgrCost("f0")?4:0);
  for(let k=1;k<=4;k++){const e=document.getElementById("sd-g"+k);if(e)e.classList.toggle("on",gi===k);}
  set("sd-ps-gain",String(sdStarsGain(s)));set("sd-ps-gain2",String(sdStarsGain(s)));{const g=document.getElementById("sd-goal");if(g)g.style.width=Math.min(100,s.earned/sdNeed(s)*100)+"%";set("sd-goal-t",sdN(s.earned)+" / "+sdN(sdNeed(s))+" billets gagnés · "+s.fl.filter(x=>x>0).length+" / 5 plateaux");}
  const q=document.getElementById("sd-qbtn");
  if(q){const ql=Math.max(0,SD_QCD-(Date.now()-s.quiz)/1000),on=Date.now()<s.qb;set("sd-qtxt",on?"×2 actif · "+sdDur((s.qb-Date.now())/1000):ql?"dans "+sdDur(ql):"Prêt !");q.disabled=on||ql>0;q.classList.toggle("ready",!on&&!ql);q.classList.toggle("on",on);}
}
/* ---------- actions ---------- */
function sdPay(c){const s=sdSt();if(s.cash<c){toast("Pas assez de billets.");return false;}s.cash-=c;return true;}
ACTS["sdn-shoot"]=el=>{const f=SDR&&SDR.f[+el.dataset.v];if(f&&f.p<0){f.p=0;sdSnd("clap");sdUpdate();}};
ACTS["sdn-nav"]=()=>{const n=SDR&&SDR.nav;if(n&&n.t<0){n.t=0;n.got=false;n.load=0;n.man=true;sdSnd("up");}};
ACTS["sdn-dist"]=()=>{const s=sdSt(),d=SDR&&SDR.dist;if(!d||d.t>=0)return;if(s.mont<0.5){toast("La salle de montage est vide : envoie d’abord la navette.");return;}d.t=0;d.load=Math.min(s.mont,sdDistCap(s));s.mont-=d.load;sdSnd("horn");};
ACTS["sdn-up"]=el=>{
  const s=sdSt(),v=el.dataset.v,b=sdBulk(s,v);if(!b.n){toast("Niveau maximum de cette ère : passe à l’ère suivante pour aller plus loin.");return;}if(!sdPay(b.cost))return;
  if(v==="nav")s.nav+=b.n;
  else if(v==="dist")s.dist+=b.n;
  else{const i=+v.slice(1),a=s.fl[i];s.fl[i]+=b.n;if(Math.floor(s.fl[i]/25)>Math.floor(a/25))toast("Palme ! La production de ce plateau double.");}
  sdSnd("up");sdDraw();
};
ACTS["sdn-build"]=el=>{const s=sdSt(),i=+el.dataset.v;if(s.fl[i])return;if(!sdPay(SD_FL[i].unlock))return;s.fl[i]=1;sdSnd("up");const xp=gameGain(2);sdSave();sdDraw();toast("Nouveau plateau : "+SD_FL[i].nom+(xp?" · +"+xp+" XP":""));};
ACTS["sdn-hire"]=el=>{
  const s=sdSt(),slot=el.dataset.v,used=Object.values(s.mg);
  const pool=CINEASTES.filter(c=>!used.includes(c.id));
  const owned=shuffle(pool.filter(c=>S.cards["c-"+c.id])),rest=shuffle(pool.filter(c=>!S.cards["c-"+c.id]));
  const cand=owned.slice(0,1).concat(rest).concat(owned.slice(1)).slice(0,3);
  const lab=slot==="nav"?"la navette":slot==="dist"?"la distribution":SD_FL[+slot.slice(1)].nom.toLowerCase();
  document.getElementById("sd-modal").innerHTML='<section class="card sd-pick"><p class="eyebrow">Engager un cinéaste pour '+esc(lab)+' · '+sdN(sdMgrCost(slot))+' billets</p><p>Il fera tourner ce poste tout seul, même quand tu n’es pas là, et pourra déclencher un coup de génie (×3 pendant 60 s).</p><div class="sd-cands">'+
    cand.map(c=>{const im=typeof cImg==="function"?cImg(c):null,own=!!S.cards["c-"+c.id];return '<button class="sd-cand" data-act="sdn-take" data-v="'+slot+'" data-c="'+c.id+'"><span class="sd-av big"'+(im?' style="background-image:url('+esc(im)+')"':'')+'></span><b>'+esc(c.nom)+'</b><small>'+(own?"★ Tu as sa carte : +60 %":"+10 % · obtiens sa carte pour +50 %")+'</small><small class="sd-pass">◆ '+esc(SD_PASS[sdPassive(c.id)][0])+' : '+esc(SD_PASS[sdPassive(c.id)][1])+'</small></button>';}).join("")+
    '</div><button class="btn ghost" data-act="sdn-close">Annuler</button></section>';
  document.getElementById("sd-modal").scrollIntoView({behavior:"smooth",block:"nearest"});
};
ACTS["sdn-close"]=()=>{const m=document.getElementById("sd-modal");if(m)m.innerHTML="";};
ACTS["sdn-take"]=el=>{const s=sdSt(),slot=el.dataset.v;if(s.mg[slot])return;if(!sdPay(sdMgrCost(slot)))return;s.mg[slot]=el.dataset.c;sdSave();sdDraw();toast(sdCin(el.dataset.c).nom+" rejoint ton studio !");};
ACTS["sdn-pow"]=el=>{const s=sdSt(),slot=el.dataset.v,t=s.pw[slot]?(Date.now()-s.pw[slot])/1000:1e9;if(t<SD_POW_CD){toast("Son coup de génie se recharge encore.");return;}s.pw[slot]=Date.now();s.pwc=(s.pwc||0)+1;sdUpdate();toast("Coup de génie ! ×3 pendant 60 secondes");};
ACTS["sdn-quiz"]=()=>{
  const s=sdSt();if((Date.now()-s.quiz)/1000<SD_QCD||Date.now()<s.qb)return;
  let q;try{q=typeof duelQ==="function"?duelQ():genQuestion("films");}catch(e){q=genQuestion("films");}
  SDR.q={q:q.q,good:String(q.o[0]),opts:shuffle(q.o.map(String))};
  document.getElementById("sd-modal").innerHTML='<section class="card sd-pick"><p class="eyebrow">Bonus culture · bonne réponse = billets ×2 pendant 3 min</p><p class="qtext">'+fmt(SDR.q.q)+'</p><div class="opts">'+SDR.q.opts.map((o,k)=>'<button class="opt" data-act="sdn-qa" data-k="'+k+'"><span class="k">'+"ABCD"[k]+'</span><span>'+fmt(o)+'</span></button>').join("")+'</div></section>';
};
ACTS["sdn-qa"]=el=>{
  const s=sdSt(),Q=SDR&&SDR.q;if(!Q)return;SDR.q=null;
  const ok=Q.opts[+el.dataset.k]===Q.good;s.quiz=Date.now();
  if(ok){s.qb=Date.now()+SD_QDUR*1000;s.qok=(s.qok||0)+1;gameGain(1);}
  document.getElementById("sd-modal").innerHTML='<section class="card sd-pick"><p class="fb '+(ok?"ok":"ko")+'">'+(ok?"✓ Bravo ! Tes billets valent double pendant 3 minutes.":"✗ Raté. La bonne réponse était : "+fmt(Q.good)+". Nouvelle question dans 10 minutes.")+'</p><button class="btn ghost" data-act="sdn-close">Fermer</button></section>';
  sdSave();sdUpdate();
};
ACTS["sdn-pres"]=()=>{
  const s=sdSt();if(!sdCanPrestige(s))return;
  const ng=sdStarsGain(s);document.getElementById("sd-modal").innerHTML='<section class="card sd-pick"><p class="eyebrow">Confirmer</p><p>Tes plateaux, ta navette, ta distribution et tes billets repartent de zéro. En échange, tu gagnes '+ng+' étoile'+(ng>1?"s":"")+' de prestige'+(sdLast(s)?'':' et chaque billet vaudra ×3 dans l’ère « '+esc(SD_ERAS[s.era+1].nom)+' »')+'. Tes cinéastes et tes étoiles restent avec toi. Rien ne presse : plus tu restes dans cette ère, plus tu gagnes d’étoiles.</p><div class="row"><button class="btn primary" data-act="sdn-pres-ok">'+(sdLast(s)?'Lancer la rétrospective':'Changer d’ère')+'</button><button class="btn ghost" data-act="sdn-close">Pas encore</button></div></section>';
};
ACTS["sdn-pres-ok"]=()=>{
  const s=sdSt();if(!sdCanPrestige(s))return;
  const ng=sdStarsGain(s),retro=sdLast(s);s.pst=(s.pst||0)+ng;s.ps=(s.ps||0)+ng;if(retro)s.retro=(s.retro||0)+1;
  if(!retro)s.era++;sdReset(s);
  SDR.f.forEach(f=>{f.p=-1;});SDR.nav={t:-1,load:0,got:false};SDR.dist={t:-1,load:0};
  const card=retro?null:sdEraCard(s.era),xp=gain(retro?15:30);sdSnd("caisse");sdSave();sdDraw();
  if(retro){toast("Rétrospective : +"+ng+" étoiles de prestige"+(xp?" · +"+xp+" XP":""));return;}
  if(typeof rewardPop==="function"){
    rewardPop({t:3,kind:"Nouvelle ère",title:SD_ERAS[s.era].nom,sub:"Ton studio entre dans une nouvelle époque : chaque billet vaut désormais ×"+Math.pow(3,s.era)+", et tu gagnes "+ng+" étoiles de prestige.",ic:"◎",xp:xp});
    if(card)rewardPop({t:card.rar>=4?3:card.rar>=3?2:1,kind:"Carte "+SD_RAR[card.rar]+" offerte",title:card.title,sub:"Idle Miner Ciné t’offre cette carte pour fêter la nouvelle ère. Elle rejoint ta collection.",ic:"❖"});
  }
};

/* ---------- achats groupés (×1, ×10, Max) et meilleure amélioration ---------- */
function sdUpSpec(s,v){const e=(s.mg[v]&&sdPassive(s.mg[v])==="eco"?0.9:1)*Math.pow(0.97,sdSL(s,"remise"));if(v==="nav")return [40*e,1.3,s.nav];if(v==="dist")return [50*e,1.3,s.dist];const i=+v.slice(1);return [SD_FL[i].cost*e,1.14,s.fl[i]];}
function sdBulk(s,v){
  const [c,r,L]=sdUpSpec(s,v),first=c*Math.pow(r,L-1),sum=n=>first*(Math.pow(r,n)-1)/(r-1),m=s.bx||1,rem=sdMaxL(s,v)-L;
  if(rem<=0)return {n:0,cost:Infinity};
  if(m===10){const n=Math.min(10,rem);return {n:n,cost:sum(n)};}
  if(m==="max"){let n=Math.min(rem,Math.max(1,Math.floor(Math.log(s.cash*(r-1)/first+1)/Math.log(r))));while(n>1&&sum(n)>s.cash)n--;return {n:n,cost:sum(n)};}
  return {n:1,cost:first};
}
function sdUpLbl(s,v){const b=sdBulk(s,v),L=sdUpSpec(s,v)[2];if(!b.n)return ["Niveau max de l’ère","—",b];return [b.n===1?"Passer niv. "+(L+1):"+"+b.n+" niv. → "+(L+b.n),sdN(b.cost),b];}
/* le meilleur rapport (billets par seconde gagnés / prix d'un niveau) */
function sdBest(s){
  const base=sdRates(s).r;let best=null,sc=0;
  ["f0","f1","f2","f3","f4","nav","dist"].forEach(v=>{
    if(v[0]==="f"&&!s.fl[+v.slice(1)])return;if(sdUpSpec(s,v)[2]>=sdMaxL(s,v))return;
    const c=Object.assign(Object.create(s),{fl:s.fl.slice()});
    if(v==="nav")c.nav++;else if(v==="dist")c.dist++;else c.fl[+v.slice(1)]++;
    const [k,r,L]=sdUpSpec(s,v),x=(sdRates(c).r-base)/(k*Math.pow(r,L-1));
    if(x>sc*1.0001){sc=x;best=v;}
  });
  return best;
}
ACTS["sdn-bx"]=el=>{const s=sdSt(),v=el.dataset.v;s.bx=v==="max"?"max":+v;sdDraw();};

/* ---------- objectifs courts récompensés ---------- */
const SD_Q=[
  {l:"Passe le plateau 1 au niveau 5",p:s=>[s.fl[0],5]},
  {l:"Améliore la navette au niveau 3",p:s=>[s.nav,3]},
  {l:"Engage ton premier cinéaste",p:s=>[Object.keys(s.mg).length,1]},
  {l:"Construis le plateau 2",p:s=>[s.fl[1]?1:0,1],pack:1},
  {l:"Passe la distribution au niveau 5",p:s=>[s.dist,5]},
  {l:"Réussis un bonus culture",p:s=>[s.qok||0,1]},
  {l:"Déclenche un coup de génie (touche un cinéaste)",p:s=>[s.pwc||0,1]},
  {l:"Passe le plateau 1 au niveau 25 : première palme",p:s=>[s.fl[0],25],pack:1},
  {l:"Automatise la navette et la distribution",p:s=>[(s.mg.nav?1:0)+(s.mg.dist?1:0),2]},
  {l:"Construis le plateau 3",p:s=>[s.fl[2]?1:0,1]},
  {l:"Gagne 100 k billets au total",p:s=>[s.total,1e5]},
  {l:"Passe le plateau 2 au niveau 25",p:s=>[s.fl[1],25],pack:1},
  {l:"Construis le plateau 4",p:s=>[s.fl[3]?1:0,1]},
  {l:"Engage cinq cinéastes",p:s=>[Object.keys(s.mg).length,5]},
  {l:"Construis le plateau 5",p:s=>[s.fl[4]?1:0,1],pack:1},
  {l:"Passe à l’ère suivante",p:s=>[s.era,1],pack:1}
];
function sdQuest(s){
  const k=s.qi||0;if(k<SD_Q.length)return SD_Q[k];
  const m=k-SD_Q.length,tgt=1e7*Math.pow(5,m);
  return {l:"Gagne "+sdN(tgt)+" billets au total",p:s=>[s.total,tgt],pack:m%2===1};
}
function sdQP(c,t){c=Math.min(c,t);return t>=1000?sdN(c)+" / "+sdN(t):Math.floor(c)+" / "+t;}
function sdQReward(s){return Math.max(50*Math.pow(3,s.era),sdRates(s).r*120);}
function sdQuestHTML(s){
  const q=sdQuest(s),[c,t]=q.p(s),done=c>=t;
  return '<div class="sd-quest'+(done?' done':'')+'"><span class="sd-qn">Objectif '+((s.qi||0)+1)+'</span><div class="sd-qb"><b>'+esc(q.l)+'</b><small><span id="sd-qp">'+sdQP(c,t)+'</span> · récompense : <span id="sd-qr">'+sdN(sdQReward(s))+'</span> billets'+(q.pack?' + 1 pochette de cartes':'')+'</small></div>'+(done?'<button class="btn primary" data-act="sdn-qclaim">Récupérer</button>':'')+'</div>';
}
ACTS["sdn-qclaim"]=()=>{
  const s=sdSt(),q=sdQuest(s),[c,t]=q.p(s);if(c<t)return;
  const g=sdQReward(s);sdAdd(s,g);s.qi=(s.qi||0)+1;
  if(q.pack)S.bonusPacks=(S.bonusPacks||0)+1;
  sdSnd("caisse");sdSave();sdUpdate();
  toast("Objectif atteint : +"+sdN(g)+" billets"+(q.pack?" et une pochette de cartes":""));
};

/* ---------- bilan d'absence ---------- */
function sdAwayHTML(s){
  const A=SDR&&SDR.away,pend=s.pend||0;if(!A&&!pend)return "";
  let li="";
  if(A){
    const nm=slot=>{const c=sdCin(s.mg[slot]);return c?esc(c.nom):"Ton équipe";};
    li=A.made.map((x,i)=>x>0?'<li><b>'+nm("f"+i)+'</b> a tourné '+sdN(x)+' bobines ('+esc(SD_FL[i].nom.toLowerCase())+')</li>':'').join("")+
      (A.moved>0?'<li><b>'+nm("nav")+'</b> a monté '+sdN(A.moved)+' bobines avec la navette</li>':'')+
      (A.sold>0?'<li><b>'+nm("dist")+'</b> a livré '+sdN(A.sold)+' bobines aux cinémas</li>':'');
    if(!s.mg.nav&&A.made.some(x=>x>0))li+='<li class="sd-warn">Personne à la navette : les bobines t’attendent sur les plateaux.</li>';
    else if(!s.mg.dist&&A.moved>0)li+='<li class="sd-warn">Personne à la distribution : les bobines t’attendent au montage.</li>';
  }
  return '<section class="card sd-away"><p class="eyebrow">'+(A?'Pendant ton absence ('+sdDur(A.el)+')':'Recette à encaisser')+'</p>'+(li?'<ul class="sd-alist">'+li+'</ul>':'')+
    '<div class="row">'+(pend>0?'<button class="btn primary" data-act="sdn-cash">Encaisser '+sdN(pend)+' billets</button>':'<button class="btn ghost" data-act="sdn-awayx">Fermer</button>')+(A&&A.xp?'<span class="pill gold">+'+A.xp+' XP</span>':'')+'</div>'+
    (A&&A.el>=sdOffCap(s)?'<p class="muted">Au-delà de '+sdDur(sdOffCap(s))+', le studio se met en pause : reviens plus souvent, ou signe un contrat de distribution pour allonger la durée.</p>':'')+'</section>';
}
ACTS["sdn-cash"]=()=>{const s=sdSt(),g=s.pend||0;if(g<=0)return;sdAdd(s,g);s.pend=0;SDR.away=null;sdSnd("caisse");sdSave();sdDraw();toast("+"+sdN(g)+" billets encaissés");};
ACTS["sdn-awayx"]=()=>{if(SDR)SDR.away=null;sdDraw();};

/* ---------- affiches : un film du genre du plateau, pris dans la collection ---------- */
const SD_GENRE=[
  f=>f.a<1940||/Animation/.test(f.g),
  f=>/Horreur|Science-fiction|Fantastique|Monstres|Thriller|Policier|Western|Fantasy|Arts martiaux/.test(f.g),
  f=>/Drame/.test(f.g)&&!/musical/.test(f.g),
  f=>/musical|Comédie/.test(f.g),
  f=>/Aventure|Épopée|Guerre|Action|historique/.test(f.g),
  f=>f.id==="old-boy"
];
function sdPoster(i){
  if(typeof posterImg!=="function")return "";
  const all=FILMS.filter(f=>SD_GENRE[i](f)&&posterImg(f.id));if(!all.length)return "";
  const own=all.filter(f=>S.cards["f-"+f.id]),L=own.length?own:all;
  const f=L[cHash(todayStr()+i)%L.length];
  return '<a class="sd-poster'+(own.length?'':' miss')+'" href="#film-'+f.id+'" title="'+esc(f.t)+(own.length?' · de ta collection':' · gagne sa carte pour l’afficher en couleur')+'"><img loading="lazy" decoding="async" src="'+esc(posterImg(f.id))+'" alt="Affiche : '+esc(f.t)+'" loading="lazy"></a>';
}

/* ---------- cartes offertes à chaque nouvelle ère ---------- */
const SD_RAR=["","commune","rare","épique","légendaire"];
function sdEraRar(era){return era>=3?4:era>=2?3:2;}
function sdEraCard(era){
  if(typeof cardPool!=="function")return null;
  const want=sdEraRar(era),pool=cardPool();
  let c=pool.filter(x=>x.rar===want&&!S.cards[x.id]);
  if(!c.length)c=pool.filter(x=>x.rar>=want&&!S.cards[x.id]);
  if(!c.length)c=pool.filter(x=>x.rar===want);
  if(!c.length)return null;
  const k=pick(c);S.cards[k.id]=(S.cards[k.id]||0)+1;return k;
}

/* ---------- sons discrets (synthétisés, aucun fichier), coupables dans l'en-tête ---------- */
let SDA=null;
function sdSnd(k){
  if(sdSt().mute)return;
  try{
    if(!SDA){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;SDA=new C();}
    const a=SDA;if(a.state==="suspended")a.resume();
    const t=a.currentTime,out=a.createGain();out.gain.value=0.6;out.connect(a.destination);
    const tone=(f,type,st,dur,vol)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0.0001,t+st);g.gain.exponentialRampToValueAtTime(vol,t+st+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+st+dur);o.connect(g);g.connect(out);o.start(t+st);o.stop(t+st+dur+0.05);};
    const noise=(st,dur,vol,hp)=>{const n=a.createBufferSource(),b=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);n.buffer=b;const f=a.createBiquadFilter();f.type="highpass";f.frequency.value=hp;const g=a.createGain();g.gain.value=vol;n.connect(f);f.connect(g);g.connect(out);n.start(t+st);};
    if(k==="clap"){noise(0,0.07,0.55,1200);tone(170,"triangle",0,0.05,0.12);}
    else if(k==="ding"){tone(1318.5,"sine",0,0.9,0.1);tone(2637,"sine",0,0.35,0.025);}
    else if(k==="horn"){const lp=a.createBiquadFilter();lp.type="lowpass";lp.frequency.value=900;lp.connect(out);
      [[0,0.12],[0.17,0.16]].forEach(([st,du])=>[311,370].forEach(f=>{const o=a.createOscillator(),g=a.createGain();o.type="sawtooth";o.frequency.value=f;g.gain.setValueAtTime(0.0001,t+st);g.gain.exponentialRampToValueAtTime(0.05,t+st+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+st+du);o.connect(g);g.connect(lp);o.start(t+st);o.stop(t+st+du+0.05);}));}
    else if(k==="caisse"){noise(0,0.04,0.3,3000);tone(2093,"sine",0.03,0.6,0.07);tone(2637,"sine",0.03,0.5,0.045);}
    else if(k==="up"){tone(660,"triangle",0,0.06,0.05);tone(990,"triangle",0.04,0.08,0.035);}
  }catch(e){}
}
ACTS["sdn-snd"]=()=>{const s=sdSt();s.mute=!s.mute;sdSave();sdDraw();if(!s.mute)sdSnd("up");};

/* ---------- remise à zéro d'une ère, avec les bonus des étoiles ---------- */
function sdReset(s){
  const d=sdSL(s,"dep"),fl=SD_FL.map(()=>0);fl[0]=1;
  if(d){fl[0]=1+10*d;for(let i=1;i<=Math.min(d,4);i++)fl[i]=1;}
  Object.assign(s,{cash:50*Math.pow(3,sdSL(s,"cap")+sdSL(s,"cap2")),earned:0,fl:fl,stock:SD_FL.map(()=>0),mont:0,nav:1+5*d,dist:1+5*d,pw:{}});
}
/* ---------- salle des étoiles ---------- */
const SD_STAR='<svg class="sd-i" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L1.3 7.8l6.1-.7z" fill="currentColor"/></svg>';
function sdStarsHTML(s){
  const tot=s.pst||0,m=Math.round((sdStarMult(s)-1)*100);
  return '<section class="card sd-stars"><div class="sd-st-h"><div><p class="eyebrow">Étoiles de prestige</p><h3>'+SD_STAR+' <b>'+(s.ps||0)+'</b> à dépenser</h3><small>'+tot+' gagnée'+(tot>1?"s":"")+' en tout : chaque étoile gagnée augmente tes billets pour toujours (de moins en moins vite) et relève un peu l’objectif d’ère · bonus des étoiles +'+m+' %</small></div>'+
    '<div class="sd-st-next"><small>'+(sdLast(s)?'À la prochaine rétrospective':'Au prochain changement d’ère')+'</small><b>+<span id="sd-ps-gain">'+sdStarsGain(s)+'</span> '+SD_STAR+'</b><small>Plus tu restes, plus tu en gagnes (jusqu’à ×3 l’objectif)</small></div></div>'+
    '<div class="sd-st-grid">'+SD_STARS.map(u=>{const l=sdSL(s,u.k),mx=l>=u.max,c=mx?0:u.c(l),ok=!mx&&(s.ps||0)>=c;
      return '<button class="sd-st-up'+(mx?' max':'')+'" data-act="sdn-star" data-v="'+u.k+'"'+(ok?'':' disabled')+'><span class="sd-st-n"><b>'+esc(u.nom)+'</b><small>'+esc(u.d)+'</small></span><span class="sd-st-pips">'+(u.max>20?'<b class="sd-st-lv">Niveau '+l+' / '+u.max+'</b>':Array.from({length:u.max},(_,i)=>'<i'+(i<l?' class="on"':'')+'></i>').join(""))+'</span><span class="sd-st-c">'+(mx?'Maximum':c+' '+SD_STAR)+'</span></button>';}).join("")+'</div></section>';
}
ACTS["sdn-star"]=el=>{
  const s=sdSt(),u=SD_STARS.find(x=>x.k===el.dataset.v);if(!u)return;
  const l=sdSL(s,u.k);if(l>=u.max)return;const c=u.c(l);if((s.ps||0)<c){toast("Pas assez d’étoiles.");return;}
  s.ps-=c;s.su[u.k]=l+1;sdSnd("up");sdSave();sdDraw();toast(u.nom+" : niveau "+(l+1));
};
