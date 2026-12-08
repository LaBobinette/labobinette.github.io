"use strict";
/* ===================== La Bobine du jour — cœur ===================== */

const MODULES=[
  {n:1,titre:"Les pionniers",periode:"1895 – 1929"},
  {n:2,titre:"L’âge d’or hollywoodien",periode:"1914 – 1948"},
  {n:3,titre:"La grammaire du cinéma",periode:"Plans, montage, lumière, son"},
  {n:4,titre:"Maîtres et révolutions",periode:"1934 – 1979"},
  {n:5,titre:"Cinémas du monde",periode:"Asie, Inde, Suds, Iran"},
  {n:6,titre:"Le cinéma moderne",periode:"1967 – aujourd’hui"}
];
const LEVELS=[[0,"Spectateur"],[150,"Habitué des salles"],[400,"Ciné-clubiste"],[800,"Critique en herbe"],[1400,"Programmateur"],[2200,"Cinéphile"],[3200,"Cinémathécaire"],[4500,"Légende du 7e art"]];
const PASS=3, LS_KEY="bobine-progress-v1", ROMAN=["","I","II","III","IV","V","VI"];
const GAME_CAP=40, PACK_XP=30,PACK_N=5, JOURNAL_CAP=15, PACK_DAY=100, PACK_DUPES=10, PACK_OLD_XP=20, FA_CHANCE=1/25; // v107 : 10 doublons = 1 booster ; FA_CHANCE n'est plus utilisé (taux par booster : PK_RATES, moncine.js)
const XP_RULES=[
  ["Valider une séance du programme","30 XP + 10 par bonne réponse, +10 si 5/5","Le plus difficile : une séance par jour"],
  ["Voir un film du programme","20 XP","Il faut le regarder en entier"],
  ["Terminer un cycle thématique","40 XP","6 à 8 films à voir"],
  ["Rappel quotidien","5 XP par bonne réponse","Une fois par jour"],
  ["Journée complète","15 XP","Séance, rappel, film mystère et histoire du jour"],
  ["Film mystère du jour","Jusqu’à 10 XP","Une seule tentative par jour"],
  ["Test d’une fiche cinéaste ou technique","5 XP","Une fois par fiche"],
  ["Nouveau tampon de passeport","5 XP","Un par pays"],
  ["Noter un film dans ton journal","3 XP","15 XP maximum par jour"],
  ["Histoire courte vue en entier","2 XP","Une fois par histoire"],
  ["Jeux sans fin","1 à 5 XP par partie","40 XP maximum par jour, tous jeux confondus"]
];

const CATS={
  asiese:{l:"Asie du Sud-Est",c1:"#0B3A33",c2:"#2E8B72"},
  esteurope:{l:"Europe de l’Est",c1:"#241C46",c2:"#5B5FA8"},
  moyenorient:{l:"Moyen-Orient",c1:"#3B2312",c2:"#A9793A"},
  amlatine:{l:"Amérique latine (autres)",c1:"#3A1530",c2:"#C0642A"},
  auteur:{l:"Cinéma d’auteur",c1:"#2E2350",c2:"#7A3E7C"},
  coreen:{l:"Coréen",c1:"#0F2F4A",c2:"#2F6E8E"},
  japonais:{l:"Japonais",c1:"#4A1016",c2:"#A8342C"},
  chinois:{l:"Chinois",c1:"#3D1A08",c2:"#A04C1A"},
  chilien:{l:"Chilien",c1:"#10243F",c2:"#862833"},
  francais:{l:"Français",c1:"#1B2647",c2:"#4B5C8C"},
  hollywood:{l:"Hollywood",c1:"#2A1E05",c2:"#8E6714"},
  italien:{l:"Italien",c1:"#103325",c2:"#3A7350"},
  iranien:{l:"Iranien",c1:"#0E3434",c2:"#2A7670"},
  indien:{l:"Indien",c1:"#4A1238",c2:"#B04354"},
  animation:{l:"Animation",c1:"#123A4A",c2:"#37808F"},
  coulisses:{l:"Coulisses",c1:"#1E1E24",c2:"#524D5B"},
  recents:{l:"Films récents",c1:"#3A0F2E",c2:"#C2410C"},
  realisateurs:{l:"Cinéastes",c1:"#22252E",c2:"#7A6A45"},
  mexicain:{l:"Mexicain",c1:"#0F3A2A",c2:"#9E2B3A"},
  argentin:{l:"Argentin",c1:"#12304F",c2:"#4F86B0"},
  bresilien:{l:"Brésilien",c1:"#0E3A1E",c2:"#A08A12"},
  espagnol:{l:"Espagnol",c1:"#4A0F12",c2:"#B07A14"},
  allemand:{l:"Allemand",c1:"#1A1A1A",c2:"#8A2420"},
  scandinave:{l:"Scandinave",c1:"#14304A",c2:"#6E8FA8"},
  britannique:{l:"Britannique",c1:"#151E3D",c2:"#7A2638"},
  russe:{l:"Russe et soviétique",c1:"#3A0E0E",c2:"#6E5A3A"},
  africain:{l:"Africain",c1:"#3A2108",c2:"#2E7A4A"},
  oceanie:{l:"Australie et Nouvelle-Zélande",c1:"#0E2A3A",c2:"#B0642A"},
  canadien:{l:"Canadien",c1:"#3A0E12",c2:"#8E3A3A"},
  belge:{l:"Belge",c1:"#2A2410",c2:"#8E7A1E"}
};
const THEMES=["recents","realisateurs","auteur","coulisses","animation"];
const PAYS=["francais","belge","hollywood","canadien","mexicain","argentin","bresilien","chilien","amlatine","britannique","espagnol","italien","allemand","scandinave","russe","esteurope","iranien","moyenorient","indien","chinois","japonais","coreen","asiese","africain","oceanie"];
const PAYS_NOM={francais:"France",belge:"Belgique",hollywood:"États-Unis",canadien:"Canada",mexicain:"Mexique",argentin:"Argentine",bresilien:"Brésil",chilien:"Chili",britannique:"Royaume-Uni",espagnol:"Espagne",italien:"Italie",allemand:"Allemagne",scandinave:"Scandinavie",russe:"Russie et URSS",iranien:"Iran",indien:"Inde",chinois:"Chine, Hong Kong, Taïwan",japonais:"Japon",asiese:"Asie du Sud-Est",esteurope:"Europe de l’Est",moyenorient:"Moyen-Orient",amlatine:"Amérique latine (autres)",coreen:"Corée du Sud",africain:"Afrique",oceanie:"Australie et Nouvelle-Zélande"};

let PROG=[],COURTS=[],FILMS=[],CINEASTES=[],TECHS=[],CYCLES=[];
let S=defaultState();
let DB=null,UID=null,USER=null,dbRef=null,writeChain=Promise.resolve();
let quizRun=null,carnetFilter="tous",confirmReset=false;
const ROUTES={},PATTERNS=[],ACTS={},CHANGES=[],KEYS=[],STOPPERS=[],DBREADY=[];

/* ---------- utilitaires ---------- */
function todayStr(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function addDays(s,n){const p=s.split("-").map(Number);return todayStr(new Date(p[0],p[1]-1,p[2]+n));}
function dayNum(s){const p=(s||todayStr()).split("-").map(Number);return Math.floor(Date.UTC(p[0],p[1]-1,p[2])/86400000);}
function pad(n){return String(n).padStart(2,"0");}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function fmt(s){return esc(s).replace(/\*([^*]+)\*/g,"<em>$1</em>");}
function plain(s){return String(s==null?"":s).replace(/\*/g,"");}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function frDate(s){const p=s.split("-").map(Number);return new Date(p[0],p[1]-1,p[2]).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});}
function norm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[’'`]/g," ").replace(/[^a-z0-9]+/g," ").replace(/^(le|la|les|l|the|un|une)\s+/,"").trim();}
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let prev=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}return prev[n];}
function catLabel(k){return CATS[k]?CATS[k].l:k;}
function paysNom(k){return PAYS_NOM[k]||catLabel(k);}
function grad(k){const c=CATS[k]||CATS.coulisses;return "--c1:"+c.c1+";--c2:"+c.c2;}
function filmById(id){return FILMS.find(f=>f.id===id);}
/* recherche tolérante : chaque mot tapé doit ressembler (à une faute près, deux si le mot est long) à un début de mot du texte */
function fuzzy(hay,q){
  hay=norm(hay);q=norm(q);if(!q)return true;if(hay.includes(q))return true;
  const hw=hay.split(" ");
  return q.split(" ").every(w=>hw.some(x=>x.startsWith(w)||(w.length>=4&&lev(x.slice(0,w.length+1),w)<=(w.length>=7?2:1))));
}
function findFilmByTitle(t,a){const n=norm(t);return FILMS.find(f=>(norm(f.t)===n||(f.vo&&norm(f.vo)===n)||(f.al&&f.al.some(x=>norm(x)===n)))&&(!a||!f.a||Math.abs(+a-f.a)<=1))||null;}

/* ---------- état ---------- */
function defaultState(){return {v:2,done:{},lastNewDate:null,lastNewDay:null,active:[],xp:0,wrong:[],seen:{},courts:{},reviewDate:null,started:todayStr(),
  games:{},gx:{date:null,xp:0},jx:{date:null,xp:0},read:{},quizOk:{},cycles:{},cyclesDone:{},stamps:{},cards:{},badges:{},packsOpened:0,bonusPacks:0,prefs:{services:[],public:true},dayBonus:null,biblio:{v:1,d:{}},wish:{v:1,d:{},fav:{}}};}
const OBJ_KEYS=["done","seen","courts","games","read","quizOk","cycles","cyclesDone","stamps","cards","badges","prefs"];
function normalize(s){
  const d=defaultState();
  if(!s||typeof s!=="object")return d;
  const out=Object.assign(d,s);
  OBJ_KEYS.forEach(k=>{out[k]=Object.assign({},defaultState()[k],(s[k]&&typeof s[k]==="object"&&!Array.isArray(s[k]))?s[k]:{});});
  ["gx","jx"].forEach(k=>{out[k]=(s[k]&&typeof s[k]==="object")?{date:s[k].date||null,xp:+s[k].xp||0}:{date:null,xp:0};});
  out.active=Array.isArray(s.active)?s.active.slice(-500):[];
  out.wrong=Array.isArray(s.wrong)?s.wrong.slice(0,300):[];
  if(!Array.isArray(out.prefs.services))out.prefs.services=[];
  if(!out.biblio||typeof out.biblio!=="object"||!out.biblio.d||typeof out.biblio.d!=="object"||Array.isArray(out.biblio.d))out.biblio={v:1,d:{}};
  /* v112 : souhaits de cartes et classeurs favoris : {d:{idCarte:{on:0|1,u:horodatage}}, fav:{idClasseur:{on,u}}} ; date d'obtention : cdate */
  {const w=s.wish&&typeof s.wish==="object"&&!Array.isArray(s.wish)?s.wish:{},ok=o=>o&&typeof o==="object"&&!Array.isArray(o)?o:{};out.wish={v:1,d:ok(w.d),fav:ok(w.fav)};}
  if(out.cdate&&(typeof out.cdate!=="object"||Array.isArray(out.cdate)))delete out.cdate;
  out.xp=+out.xp||0;out.packsOpened=+out.packsOpened||0;out.bonusPacks=+out.bonusPacks||0;
  return out;
}
function merge(a,b){
  const m=normalize(a);b=normalize(b);
  Object.keys(b.done).forEach(k=>{if(!m.done[k]||b.done[k].best>m.done[k].best)m.done[k]=b.done[k];});
  ["seen","courts","read","quizOk","cyclesDone","stamps","badges"].forEach(key=>Object.keys(b[key]).forEach(k=>{if(b[key][k])m[key][k]=b[key][k];}));
  Object.keys(b.cards).forEach(k=>{m.cards[k]=Math.max(m.cards[k]||0,b.cards[k]||0);});
  Object.keys(b.cycles).forEach(k=>{m.cycles[k]=Array.from(new Set((m.cycles[k]||[]).concat(b.cycles[k]||[])));});
  Object.keys(b.games).forEach(k=>{const x=m.games[k],y=b.games[k];if(!x||((y&&y.played)||0)>=((x&&x.played)||0))m.games[k]=y;});
  m.active=Array.from(new Set(m.active.concat(b.active))).sort().slice(-500);
  m.xp=Math.max(m.xp,b.xp);m.packsOpened=Math.max(m.packsOpened,b.packsOpened);m.bonusPacks=Math.max(m.bonusPacks,b.bonusPacks);
  if(b.bpBase!=null&&(m.bpBase==null||b.bpBase>m.bpBase))m.bpBase=b.bpBase;
  if((+b.bpEarned||0)>(+m.bpEarned||0)){m.bpEarned=+b.bpEarned;m.bp=b.bp;}
  if(b.fa){m.fa=m.fa||{};Object.keys(b.fa).forEach(k=>{m.fa[k]=Math.max(m.fa[k]||0,+b.fa[k]||0);});}
  ["lastNewDate","reviewDate","dayBonus"].forEach(k=>{if((b[k]||"")>(m[k]||""))m[k]=b[k];});
  {const k=x=>x&&typeof x==="object"?(x.d||"")+(x.lu?"1":"0"):"";if(k(b.storyDay)>k(m.storyDay))m.storyDay=b.storyDay;} /* v115 : histoire du jour */
  if((b.lastNewDate||"")>=(m.lastNewDate||""))m.lastNewDay=b.lastNewDay||m.lastNewDay;
  ["gx","jx"].forEach(k=>{if(b[k].date&&(b[k].date>(m[k].date||"")||(b[k].date===m[k].date&&b[k].xp>m[k].xp)))m[k]=b[k];});
  if(b.prefs.services.length)m.prefs=Object.assign({},m.prefs,b.prefs);
  {const x=normalize(a).prefs.banner,y=b.prefs.banner,w=(y&&(!x||(y.t||0)>=(x.t||0)))?y:x;if(w)m.prefs.banner=w;else delete m.prefs.banner;}
  {const x=normalize(a).prefs.avatar,y=b.prefs.avatar,w=(y&&(!x||(y.t||0)>=(x.t||0)))?y:x;if(w)m.prefs.avatar=w;}
  if(normalize(a).prefs.bienv||b.prefs.bienv)m.prefs.bienv=1; /* v123 : bienvenue déjà vue */
  {const x=normalize(a).prefs.surn||{},y=b.prefs.surn||{},o=Object.assign({},x);Object.keys(y).forEach(k=>{const p=o[k],q=y[k];if(q&&typeof q==="object"&&(!p||(+q.t||0)>=(+p.t||0)))o[k]=q;});if(Object.keys(o).length)m.prefs.surn=o;} /* v122 : surnoms des amis */
  {const x=normalize(a).prefs.aff,y=b.prefs.aff;if(x||y)m.prefs.aff=Object.assign({},x||{},y||{});} /* v115 : affiches choisies (affperso.js), union */
  if(b.xp>=a.xp)m.wrong=b.wrong.slice();
  if((b.started||"9")<(m.started||"9"))m.started=b.started;
  if(b.amis&&typeof b.amis==="object"){m.amis=Object.assign({},m.amis||{});Object.keys(b.amis).forEach(u=>{const x=m.amis[u],y=b.amis[u];if(y&&(!x||(+y.at||0)>(+x.at||0)))m.amis[u]=y;});}
  {const d={},x=(m.biblio&&m.biblio.d)||{},y=(b.biblio&&b.biblio.d)||{};Object.keys(x).forEach(k=>{d[k]=x[k];});Object.keys(y).forEach(k=>{const p=d[k],q=y[k];if(q&&typeof q==="object"&&(!p||(+q.u||0)>(+p.u||0)))d[k]=q;});m.biblio={v:1,d:d};}
  if(b.trades&&typeof b.trades==="object"){m.trades=Object.assign({},m.trades||{});Object.keys(b.trades).forEach(k=>{const x=m.trades[k],y=b.trades[k];if(y&&(!x||(x.st==="wait"&&y.st!=="wait")))m.trades[k]=y;});}
  /* v112 : souhaits et favoris = union ; pour chaque clé, l'entrée la plus récente gagne (un retrait {on:0} se propage comme une suppression) */
  {const w={v:1,d:{},fav:{}},A=normalize(a).wish,B=b.wish;["d","fav"].forEach(k=>{const o=w[k];Object.keys(A[k]).forEach(i=>{o[i]=A[k][i];});Object.keys(B[k]).forEach(i=>{const p=o[i],q=B[k][i];if(q&&typeof q==="object"&&(!p||(+q.u||0)>(+p.u||0)))o[i]=q;});});m.wish=w;}
  if(b.cdate||(a&&a.cdate)){const c=Object.assign({},(a&&a.cdate)||{});Object.keys(b.cdate||{}).forEach(k=>{const v=b.cdate[k];if(typeof v!=="string")return;if(!(k in c))c[k]=v;else if(v&&(!c[k]||v<c[k]))c[k]=v;});m.cdate=c;}
  return m;
}

/* ---------- sauvegarde ---------- */
function save(){
  if(typeof syncProfile==="function")syncProfile();
  try{localStorage.setItem(LS_KEY,JSON.stringify(S));}catch(e){}
  if(dbRef){
    const body=JSON.parse(JSON.stringify(S));
    writeChain=writeChain.then(()=>dbRef.set(body)).catch(err=>{
      console.warn("Sauvegarde impossible",err);
      if(err&&err.code==="invalid_argument"){dbRef=null;setSync("local");}
    });
  }
}
let SYNC="local";
function setSync(mode){
  SYNC=mode;
  const el=document.getElementById("sync");
  if(el)el.textContent=mode==="db"?"Progression enregistrée sur ton compte : tu la retrouves sur tous tes appareils."
    :mode==="slow"?"Connexion au compte lente : ta progression est gardée dans ce navigateur en attendant."
    :"Progression enregistrée dans ce navigateur.";
}
async function connectDb(){
  if(typeof BACKEND==="undefined"){setSync("local");return;}
  try{
    const cx=await BACKEND.connect();
    const db=cx.db,user=cx.user;
    USER=user;
    if(!db||!user){setSync("local");return;}
    const uid=await user.id();
    if(!uid){setSync("local");return;}
    DB=db;UID=uid;
    const ref=db.doc("data/users/"+uid+"/progress");
    const timer=setTimeout(()=>setSync("slow"),10000);
    const snap=await ref.get();
    clearTimeout(timer);
    const before=JSON.stringify(S);
    if(snap.exists)S=merge(normalize(snap.data()),S);
    dbRef=ref;
    if(!snap.exists||JSON.stringify(S)!==JSON.stringify(normalize(snap.data())))save();
    else{try{localStorage.setItem(LS_KEY,JSON.stringify(S));}catch(e){}}
    setSync("db");
    DBREADY.forEach(fn=>{try{fn(db,uid);}catch(e){console.warn(e);}});
    if(JSON.stringify(S)!==before&&!quizRun&&!(typeof P!=="undefined"&&P.el))softRoute();
    else renderStats();
  }catch(e){console.warn(e);setSync("local");}
}

/* ---------- XP et progression ---------- */
function xpLvl(xp){let L=1,base=0,need=50;xp=Math.max(0,+xp||0);while(xp>=base+need&&L<999){base+=need;L++;need=50+25*(L-1);}return {L:L,base:base,need:need,cur:xp-base,pct:Math.round((xp-base)/need*100)};}
function level(xp){
  let i=0;for(let k=0;k<LEVELS.length;k++){if(xp>=LEVELS[k][0])i=k;}
  const cur=LEVELS[i],nxt=LEVELS[i+1];
  return {name:cur[1],idx:i,next:nxt?nxt[1]:null,pct:nxt?Math.round((xp-cur[0])/(nxt[0]-cur[0])*100):100,toNext:nxt?nxt[0]-xp:0};
}
/* v102 : un booster tous les 30 XP, mais seuls 100 XP par jour comptent pour les boosters.
   Migration : bpBase garde exactement les pochettes gagnées avec l'ancienne règle (1 + XP/20) au moment du passage. */
function bpInit(){if(S.bpBase==null){S.bpBase=1+Math.floor(Math.max(0,S.xp)/PACK_OLD_XP);S.bpEarned=0;S.bp={pts:0,d:"",day:0};}if(!S.bp)S.bp={pts:0,d:"",day:0};}
function bpAdd(n){bpInit();const t=todayStr();if(S.bp.d!==t){S.bp.d=t;S.bp.day=0;}
  const g=Math.max(0,Math.min(Math.floor(n),PACK_DAY-S.bp.day));S.bp.day+=g;S.bp.pts+=g;
  const k=Math.floor(S.bp.pts/PACK_XP);if(k){S.bpEarned=(S.bpEarned||0)+k;S.bp.pts-=k*PACK_XP;}return k;}
function bpLeftToday(){bpInit();return S.bp.d===todayStr()?Math.max(0,PACK_DAY-S.bp.day):PACK_DAY;}
function packsEarned(){bpInit();return S.bpBase+(S.bpEarned||0)+(S.bonusPacks||0);}
function packsAvailable(){return Math.max(0,packsEarned()-S.packsOpened);}
function gain(n){
  if(!n)return 0;
  const lv=level(S.xp).idx;bpInit();
  S.xp=Math.max(0,S.xp+n);
  if(n>0&&bpAdd(n))setTimeout(()=>toast("Nouveau booster de cartes à ouvrir dans ta Collection"),900);
  if(level(S.xp).idx>lv){const nm=level(S.xp).name;if(typeof rewardPop==="function")rewardPop({t:3,kind:"Nouveau grade",title:nm,sub:"Tu passes au grade suivant. Continue comme ça !",ic:"♛"});else setTimeout(()=>toast("Nouveau grade : "+nm),1700);}
  renderStats();
  return n;
}
function gameXpLeft(){return S.gx.date===todayStr()?Math.max(0,GAME_CAP-S.gx.xp):GAME_CAP;}
function gameGain(n){
  const t=todayStr();
  if(S.gx.date!==t)S.gx={date:t,xp:0};
  const g=Math.max(0,Math.min(Math.floor(n),GAME_CAP-S.gx.xp));
  S.gx.xp+=g;gain(g);
  return g;
}
function doneCount(){return Object.keys(S.done).length;}
function nextDay(){for(let d=1;d<=PROG.length;d++){if(!S.done[d])return d;}return null;}
function lockedToday(){return S.lastNewDate===todayStr();}
function canOpen(n){return !!S.done[n]||(n===nextDay()&&!lockedToday());}
function markActive(){const t=todayStr();if(!S.active.includes(t))S.active.push(t);}
function streak(){
  const set=new Set(S.active);const t=todayStr();
  let cur=set.has(t)?t:addDays(t,-1),n=0;
  while(set.has(cur)){n++;cur=addDays(cur,-1);}
  return n;
}
function getQ(id){const p=id.split("-");const d=PROG[+p[0]-1];if(!d)return null;const q=d.quiz[+p[1]];return q?{id:id,day:+p[0],q:q.q,o:q.o}:null;}
function dayQs(n){return PROG[n-1].quiz.map((q,i)=>({id:n+"-"+i,day:n,q:q.q,o:q.o}));}
function addWrong(id){if(!S.wrong.includes(id))S.wrong.push(id);}
function removeWrong(id){S.wrong=S.wrong.filter(x=>x!==id);}

function dayTasks(){
  const t=todayStr(),nd=nextDay(),sd=typeof storyOfDay==="function"?storyOfDay():null,dv=S.games.devine||{};
  return [
    {k:"seance",l:"La séance du jour",done:S.lastNewDate===t||nd===null,href:nd?"#jour-"+nd:"#parcours",sub:nd===null?"Programme terminé":(lockedToday()?"Validée":fmt(PROG[nd-1].titre))},
    {k:"rappel",l:"Le rappel",done:S.reviewDate===t,href:"#revisions",sub:doneCount()?"5 questions des séances passées":"S’ouvre après ta première séance",off:doneCount()===0},
    {k:"mystere",l:"Le film mystère",done:dv.dailyDate===t,href:"#jeu-devine-jour",sub:dv.dailyDate===t?(dv.dailyWon?"Trouvé":"Raté, retente demain"):"Devine-le en cinq indices"},
    {k:"histoire",l:"L’histoire du jour",done:sd?(typeof storyDayRead==="function"?storyDayRead():!!S.courts[sd.id]):true,href:sd?"#court-"+sd.id:"#courts",sub:sd?fmt(sd.titre):""}
  ];
}
function checkDayBonus(){
  const t=todayStr();
  if(S.dayBonus===t)return;
  const tasks=dayTasks().filter(x=>!x.off);
  if(tasks.every(x=>x.done)){S.dayBonus=t;gain(15);save();setTimeout(()=>toast("Journée complète : +15 XP"),400);}
}

/* ---------- interface commune ---------- */
function renderStats(){
  const lv=level(S.xp),st=streak(),el=document.getElementById("stats");
  try{renderNavBar();}catch(e){}
  if(!el)return;
  const X=xpLvl(S.xp),C=2*Math.PI*16;
  if(S.lvlSeen==null)S.lvlSeen=X.L;else if(X.L>S.lvlSeen){S.lvlSeen=X.L;G.lvlUp=Date.now();setTimeout(()=>toast("Niveau "+X.L+" atteint !"),300);}
  const tip="Niveau "+X.L+" · "+lv.name+" · "+S.xp.toLocaleString("fr-FR")+" XP au total · encore "+(X.need-X.cur)+" XP pour le niveau "+(X.L+1)+(lv.next?" · "+lv.toNext+" XP avant le grade "+lv.next:"");
  el.innerHTML='<span class="stat st-ser" title="'+st+' jour'+(st>1?"s":"")+' de série"><b>'+st+'</b>j</span>'+
    '<a class="xpring'+(G.lvlUp&&Date.now()-G.lvlUp<4000?" up":"")+'" href="#reglages" title="'+esc(tip)+'" aria-label="'+esc(tip)+'"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="xr-bg" cx="20" cy="20" r="16"/><circle class="xr-fg" cx="20" cy="20" r="16" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-X.pct/100)).toFixed(1)+'"/></svg><span class="xr-n"><small>niv.</small>'+X.L+'</span></a>'+
    '<span class="xr-t"><b>'+esc(lv.name)+'</b><small>'+X.cur+' / '+X.need+' XP</small></span>'+
    (typeof msgChip==="function"?msgChip():"")+(typeof avChip==="function"?avChip():"");
}
function setTab(t){t=({accueil:"cineclub",apprendre:"cineclub",courts:"cineclub",moncine:"journal"})[t]||t;document.querySelectorAll(".tabs a").forEach(a=>{if(a.dataset.tab===t)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});}
const NAV_ITEMS={
  accueil:{l:"Accueil",h:"#",re:/^#?$/,i:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'},
  journal:{l:"Journal",h:"#journal",re:/^#(journal|listes?|liste-|pour-toi|jfilm|mon-classement)/,i:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>'},
  films:{l:"Films",h:"#films",re:/^#(films|film-)/,i:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M16 3v18M4 8h4M4 16h4M16 8h4M16 16h4"/>'},
  seances:{l:"Séances",h:"#cinemas",re:/^#(cinemas|sorties|bandes-annonces)/,i:'<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M10 6v12" stroke-dasharray="2 2"/>'},
  critique:{l:"Critique",h:"#critique",re:/^#critique/,i:'<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'},
  jouer:{l:"Jouer",h:"#jouer",re:/^#(jouer|jeu-)/,i:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2"/><circle cx="15" cy="15" r="1.2"/><circle cx="15" cy="9" r="1.2"/><circle cx="9" cy="15" r="1.2"/>'},
  cineclub:{l:"Ciné-club",h:"#cineclub",re:/^#(cineclub|aujourdhui|seance|histoire|cineaste|technique|cycle|carte|passeport|revision|programme|parcours|carnet)/,i:'<path d="M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 10l1-5 15 3-1 2"/><path d="M9 6l-1 4M14 7l-1 3"/>'},
  soir:{l:"Ce soir",h:"#filmdusoir",re:/^#filmdusoir/,i:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>'},
  collection:{l:"Cartes",h:"#collection",re:/^#collection/,i:'<rect x="3" y="7" width="12" height="14" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v12"/>'},
  messages:{l:"Messages",h:"#messages",re:/^#messages/,i:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'},
  profil:{l:"Profil",h:"#profil",re:/^#(profil|classement|amis|reglages)/,i:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'}
};
const NAV_DEF=["accueil","journal","seances","jouer","cineclub"];
function navKeys(){const k=(S.prefs&&Array.isArray(S.prefs.navbar)?S.prefs.navbar:NAV_DEF).filter(x=>NAV_ITEMS[x]).slice(0,5);return k.length>=3?k:NAV_DEF;}
function renderNavBar(){
  let n=document.getElementById("bnav");
  if(!n){n=document.createElement("nav");n.id="bnav";n.className="bnav";n.setAttribute("aria-label","Navigation principale");document.body.appendChild(n);}
  const h=location.hash||"#",ks=navKeys();
  n.style.setProperty("--n",ks.length);
  n.innerHTML=ks.map(k=>{const it=NAV_ITEMS[k],on=it.re.test(h);return '<a href="'+it.h+'"'+(on?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" aria-hidden="true">'+it.i+'</svg><span>'+it.l+'</span></a>';}).join("");
}
window.addEventListener("hashchange",()=>{try{renderNavBar();}catch(e){}});
ACTS["nav-pick"]=el=>{let k=navKeys().slice();const v=el.dataset.v;if(k.includes(v)){if(k.length<=3){toast("Garde au moins 3 rubriques");return;}k=k.filter(x=>x!==v);}else{if(k.length>=5){toast("5 rubriques au maximum (le bouton Menu prend la 6e place) : retires-en une d’abord");return;}k.push(v);}S.prefs.navbar=k;save();renderNavBar();viewReglages();};
ACTS["nav-move"]=el=>{const k=navKeys().slice(),i=k.indexOf(el.dataset.v),j=i+(+el.dataset.d);if(i<0||j<0||j>=k.length)return;[k[i],k[j]]=[k[j],k[i]];S.prefs.navbar=k;save();renderNavBar();viewReglages();};
ACTS["nav-reset"]=()=>{S.prefs.navbar=null;save();renderNavBar();viewReglages();};
function navSettings(){
  const ks=navKeys(),X=xpLvl(S.xp);
  return '<section class="card" id="niveau" style="margin-top:16px"><p class="eyebrow">Ton niveau</p><div class="lvl-big"><span class="xpring big"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="xr-bg" cx="20" cy="20" r="16"/><circle class="xr-fg" cx="20" cy="20" r="16" stroke-dasharray="100.5" stroke-dashoffset="'+(100.5*(1-X.pct/100)).toFixed(1)+'"/></svg><span class="xr-n"><small>niv.</small>'+X.L+'</span></span><div><p><b>Niveau '+X.L+'</b> · '+X.cur+' / '+X.need+' XP (encore '+(X.need-X.cur)+' XP)</p><p class="muted">Chaque niveau demande 25 XP de plus que le précédent. Les grades (Spectateur → Légende du 7e art) restent tes titres ; les niveaux mesurent ta progression au jour le jour.</p></div></div></section>'+
    '<section class="card" style="margin-top:16px"><p class="eyebrow">Barre du bas (téléphone)</p><p>Choisis de 3 à 5 rubriques pour la barre de navigation du bas, et leur ordre. Le bouton « Menu », tout à droite, donne accès à tout le reste.</p>'+
    '<ol class="nav-ord">'+ks.map((k,i)=>'<li><svg viewBox="0 0 24 24" aria-hidden="true">'+NAV_ITEMS[k].i+'</svg><b>'+NAV_ITEMS[k].l+'</b><button class="mini" data-act="nav-move" data-v="'+k+'" data-d="-1"'+(i?"":" disabled")+' aria-label="Monter">↑</button><button class="mini" data-act="nav-move" data-v="'+k+'" data-d="1"'+(i<ks.length-1?"":" disabled")+' aria-label="Descendre">↓</button></li>').join("")+'</ol>'+
    '<div class="filters">'+Object.keys(NAV_ITEMS).map(k=>'<button data-act="nav-pick" data-v="'+k+'" aria-pressed="'+ks.includes(k)+'">'+NAV_ITEMS[k].l+'</button>').join("")+'</div>'+
    '<button class="mini" data-act="nav-reset">Revenir au choix par défaut</button></section>';
}
function toast(msg){
  let box=document.getElementById("toasts");
  if(!box){box=document.createElement("div");box.id="toasts";box.setAttribute("role","status");document.body.appendChild(box);}
  const t=document.createElement("div");t.className="toast";t.textContent=msg;box.appendChild(t);
  setTimeout(()=>t.remove(),3200);
}
const app=()=>document.getElementById("app");
function back(href,label){return '<a class="back" href="'+href+'">← '+esc(label)+'</a>';}
function pageHead(eyebrow,title,lede){return '<div class="section-h"><p class="eyebrow">'+eyebrow+'</p><h1>'+title+'</h1>'+(lede?'<p class="lede">'+lede+'</p>':'')+'</div>';}
function tile(href,eyebrow,title,desc,stat,style){
  return '<a class="tile" href="'+href+'"'+(style?' style="'+style+'"':'')+'><span class="eyebrow">'+eyebrow+'</span><span class="t-t">'+title+'</span><span class="t-d">'+desc+'</span>'+(stat?'<span class="t-s">'+stat+'</span>':'')+'</a>';
}
function filmMore(t,a,noFiche){
  if(!t)return "";
  const f=noFiche?null:findFilmByTitle(plain(t),a),q=encodeURIComponent(plain(t)+(a?" "+a:"")+" film");
  return '<div class="fmore"><span>Aller plus loin</span>'+(noFiche?'':f?'<a class="mini" href="#film-'+f.id+'">Fiche du film</a>':'<a class="mini" href="#projectionniste" data-act="jfilm-ask" data-t="'+esc(plain(t))+'" data-a="'+(a||"")+'">Demander au projectionniste</a>')+
    '<a class="mini" href="https://fr.wikipedia.org/w/index.php?search='+q+'" target="_blank" rel="noopener">Wikipédia</a><a class="mini" href="https://www.themoviedb.org/search?query='+encodeURIComponent(plain(t))+'" target="_blank" rel="noopener">TMDB</a></div>';
}
function watchBtn(t,a){return '<button class="mini" data-act="watch" data-t="'+esc(plain(t))+'" data-a="'+(a||"")+'">+ À voir</button>';}

/* ---------- pellicule ---------- */
function reelHTML(){
  const nd=nextDay();
  let frames="";
  PROG.forEach(d=>{
    const done=!!S.done[d.j],now=d.j===nd&&!lockedToday();
    const cls="frame"+(done?" done":"")+(now?" now":"")+(d.j>1&&(d.j-1)%5===0?" mod":"");
    const label="Séance "+d.j+" : "+plain(d.titre)+(done?" (validée)":now?" (disponible)":"");
    const inner=pad(d.j)+(done?'<span class="tick">✓</span>':"");
    frames+=(done||now)?'<a class="'+cls+'" href="#jour-'+d.j+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+inner+'</a>':'<span class="'+cls+'" title="'+esc(label)+'">'+inner+'</span>';
  });
  return '<section class="reel" aria-label="Ta pellicule"><div class="reel-head"><h3>Ta pellicule</h3><span class="mono muted">'+doneCount()+' / '+PROG.length+' photogrammes exposés</span></div>'+
    '<div class="strip-scroll"><div class="strip">'+frames+'</div></div><div class="note" style="margin-top:6px">BOBINE 01 ▸ 35 MM ▸ 24 IMAGES/S ▸ UNE SÉANCE PAR JOUR</div></section>';
}

/* ---------- accueil ---------- */
function countdownText(){
  const now=new Date(),mid=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  const mins=Math.max(1,Math.ceil((mid-now)/60000)),h=Math.floor(mins/60),m=mins%60;
  return "Ouverture dans "+(h?h+" h ":"")+pad(m)+" min";
}
const CCI={"#parcours":"2dd75975520f980453024a9fd86a81a2","#courts":"b64c1e3c5fdd288675d421f06bb11f9c","#cineastes":"7baacd4557d41bb1969a63fe5e7c81b2","#techniques":"9f42ae3996250142e9d228ffd0244f51","#cycles":"4628bb841dbb322a751704b2b9112ae8","#carte":"2ce06745c18e9a53f67663c468f3d7dd","#revisions":"d60582f044e40d56a3cf4a917e9340cc","#carnet":"d7e98cce0746287fd9a0054b4313cd37"};
const CCG={"#parcours":"auteur","#courts":"recents","#cineastes":"francais","#techniques":"japonais","#cycles":"chinois","#carte":"asiese","#revisions":"coreen","#carnet":"chilien"};
function viewAccueil(){
  setTab("accueil");
  const nd=nextDay();
  let hero;
  if(nd===null){hero=diplomaHTML();}
  else{
    const d=PROG[nd-1],m=MODULES[d.module-1];
    if(!lockedToday()){
      hero='<section class="hero"><p class="eyebrow">Séance n°'+pad(nd)+' · Module '+ROMAN[m.n]+' — '+esc(m.titre)+'</p>'+
        '<h1>'+fmt(d.titre)+'</h1><p class="lede">'+fmt(d.accroche)+'</p>'+
        '<div class="hero-meta"><span>Leçon · 3 min</span><span>Quiz · 5 questions</span><span>Un film à voir</span></div>'+
        '<div class="row"><a class="btn primary" href="#jour-'+nd+'">Entrer dans la salle</a></div></section>';
    }else{
      hero='<section class="hero"><p class="eyebrow">Séance du jour validée</p><h1>Rideau. À demain.</h1>'+
        '<p class="lede">La prochaine séance, <em>'+fmt(d.titre)+'</em>, ouvre à minuit. D’ici là, la salle de jeux est ouverte.</p>'+
        '<div class="countdown" id="countdown">'+countdownText()+'</div>'+
        '<div class="row"><a class="btn primary" href="#jouer">Aller jouer</a><a class="btn ghost" href="#courts">Regarder des histoires</a></div></section>';
    }
  }
  const tasks=dayTasks(),nDone=tasks.filter(x=>x.done).length;
  const tlist=tasks.map(x=>'<a class="task'+(x.done?" ok":"")+(x.off?" off":"")+'" href="'+x.href+'"><span class="tk">'+(x.done?"✓":"")+'</span><span class="tx"><b>'+x.l+'</b><small>'+x.sub+'</small></span><span class="go">→</span></a>').join("");
  const day='<section class="card dayc"><div class="row" style="justify-content:space-between"><p class="eyebrow">Ta journée</p><span class="mono">'+nDone+' / 4</span></div><div class="tasks">'+tlist+'</div>'+
    '<p class="note">'+(S.dayBonus===todayStr()?"Journée complète, bonus encaissé.":"Les quatre faits : +15 XP de bonus.")+'</p></section>';
  const dv=S.games.devine||{},pk=packsAvailable(),nJ=(typeof JOURNAL!=="undefined")?JOURNAL.entries.length:0,stamps=Object.keys(S.stamps).length;
  const read=CINEASTES.filter(x=>S.read["c-"+x.id]).length,cyd=Object.keys(S.cyclesDone).length,seenS=COURTS.filter(s=>S.courts[s.id]).length;
  const hub=(href,ic,t,d,st,pc)=>'<a class="cc-c" href="'+href+'"><span class="cc-i" style="'+grad(CCG[href]||"coulisses")+'">'+(CCI[href]?'<img loading="lazy" decoding="async" src="'+blobUrl(CCI[href])+'" alt="" loading="lazy">':ic)+'</span><span class="cc-x"><b>'+t+'</b><small>'+d+'</small><span class="cc-bar"><i style="width:'+Math.round(Math.min(1,pc)*100)+'%"></i></span><em>'+st+'</em></span></a>';
  const hubs='<section class="lb-sec cc-sec">'+lbHead("CINÉ-CLUB · APPRENDRE ET EXPLORER")+'<div class="cc-grid">'+
    hub("#parcours","🎓","Programme","Une séance par jour, de 1895 à aujourd’hui.",doneCount()+" / 30 validées",doneCount()/30)+
    hub("#courts","📱","Histoires","Anecdotes et coulisses en vertical.",seenS+" / "+COURTS.length+" vues",seenS/Math.max(1,COURTS.length))+
    hub("#cineastes","🎬","Cinéastes","Parcours, idées, style, par où commencer.",read+" / "+CINEASTES.length+" lus",read/Math.max(1,CINEASTES.length))+
    hub("#techniques","🎞️","Comment c’est fait ?","Perspective forcée, bruitage, bullet time…",TECHS.filter(t=>S.read["t-"+t.id]).length+" / "+TECHS.length,TECHS.filter(t=>S.read["t-"+t.id]).length/Math.max(1,TECHS.length))+
    hub("#cycles","🗂️","Cycles","Sélections autour d’un pays ou d’un thème.",cyd+" / "+CYCLES.length+" terminés",cyd/Math.max(1,CYCLES.length))+
    hub("#carte","🌍","Carte du monde","Ton passeport, pays par pays.",stamps+" / "+PAYS.length+" tampons",stamps/Math.max(1,PAYS.length))+
    hub("#revisions","🔁","Révisions","Les questions passées et tes erreurs.",S.wrong.length+" à revoir",S.wrong.length?0.15:1)+
    hub("#carnet","📓","Films du programme","Un film par séance, à cocher.",Object.keys(S.seen).length+" / 30 vus",Object.keys(S.seen).length/30)+
    (()=>{const nd=FILMS.filter(f=>/documentaire/i.test(f.g||"")),sv=typeof docSeenCount==="function"?docSeenCount():0;return hub("#documentaires","🎥","Documentaires","Auteurs, histoire, nature, musique, enquêtes.",typeof docSeenCount==="function"?sv+" / "+nd.length+" vus":nd.length+" films",nd.length?sv/nd.length:0);})()+
    '</div></section>';
  app().innerHTML='<div class="home">'+hero+day+'</div>'+hubs;
}
function diplomaHTML(){
  const films=Object.keys(S.seen).length;
  return '<section class="hero"><div class="diploma"><span class="seal">BOBINE COMPLÈTE</span>'+
    '<p class="eyebrow">Certificat de culture cinématographique</p><h1>Les 30 séances sont validées</h1>'+
    '<p class="lede">Commencé le '+frDate(S.started)+'. '+S.xp+' XP, '+films+' film'+(films>1?"s":"")+' du programme vu'+(films>1?"s":"")+', grade : '+esc(level(S.xp).name)+'.</p>'+
    '<div class="row" style="justify-content:center"><a class="btn primary" href="#revisions">Rappel du jour</a><a class="btn" href="#cycles">Les cycles</a></div></div></section>';
}

/* ---------- séances ---------- */
function viewJour(n){
  setTab("apprendre");
  const d=PROG[n-1];
  if(!d){app().innerHTML='<section class="hero"><h1>Séance introuvable</h1><a class="btn" href="#cineclub">Retour au Ciné-club</a></section>';return;}
  if(!canOpen(n)){
    const nd=nextDay();
    app().innerHTML='<section class="hero"><p class="eyebrow">Séance n°'+pad(n)+'</p><h1>Pas encore à l’affiche</h1>'+
      '<p class="lede">'+(n===nd?'Tu as déjà validé une séance aujourd’hui. Celle-ci, <em>'+fmt(d.titre)+'</em>, ouvre à minuit.':'Les séances s’ouvrent dans l’ordre, une par jour. Valide d’abord la séance n°'+pad(nd)+'.')+'</p>'+
      '<a class="btn primary" href="#cineclub">Retour au Ciné-club</a></section>';
    return;
  }
  const m=MODULES[d.module-1],dn=S.done[n];
  const prose=d.texte.map(p=>"<p>"+fmt(p)+"</p>").join("");
  const ret=d.retenir.map(r=>"<li>"+fmt(r)+"</li>").join("");
  app().innerHTML=
    '<div class="lesson-head">'+back("#parcours","Programme")+
    '<p class="eyebrow">Séance n°'+pad(n)+' · Module '+ROMAN[m.n]+' — '+esc(m.titre)+' · '+esc(d.repere)+'</p>'+
    '<h1>'+fmt(d.titre)+'</h1><p class="lede">'+fmt(d.accroche)+'</p>'+
    (dn?'<p><span class="pill ok">Validée · meilleur score '+dn.best+'/5</span></p>':'')+'</div>'+
    '<div class="lesson"><div><article class="prose">'+prose+'</article>'+
    '<section class="card retenir inline"><p class="eyebrow">À retenir</p><ul>'+ret+'</ul></section>'+
    '<section class="quiz" id="quiz"></section></div>'+
    '<aside class="aside">'+
    '<details class="card mot" open><summary><span class="eyebrow">Le mot du jour</span></summary><dl style="margin:0"><dt>'+fmt(d.mot.terme)+'</dt><dd>'+fmt(d.mot.def)+'</dd></dl></details>'+
    '<details class="card ticket" open><summary><span class="eyebrow">Le film de la séance</span></summary><p class="t-title">'+fmt(d.film.titre)+'</p>'+
    '<p class="mono muted">'+d.film.annee+' · '+esc(d.film.real)+'</p><p>'+fmt(d.film.pourquoi)+'</p>'+
    '<div class="oeil"><b>L’exercice du regard</b>'+fmt(d.film.oeil)+'</div>'+
    '<label class="seen"><input type="checkbox" data-seen="'+n+'"'+(S.seen[n]?" checked":"")+'> Je l’ai vu (+20 XP)</label></details></aside></div>';
  quizIntro(n);
}
function quizIntro(n){
  const box=document.getElementById("quiz"),dn=S.done[n];
  box.innerHTML='<div class="section-h"><p class="eyebrow">Le quiz de la séance</p><h2>5 questions'+(dn?'':' pour valider')+'</h2>'+
    '<p class="muted" style="margin:0">'+(dn?'Refais-le pour battre ton record : +10 XP par bonne réponse au-delà.':'Au moins '+PASS+' bonnes réponses pour valider. 30 XP de validation, +10 par bonne réponse, +10 si tu fais un sans-faute.')+'</p></div>'+
    '<div class="row"><button class="btn primary" data-act="start-quiz" data-day="'+n+'">'+(dn?'Refaire le quiz':'Commencer le quiz')+'</button></div>';
}

/* ---------- moteur de quiz ---------- */
function runQuiz(box,items,onDone,quiet){
  const run={items:items.map(it=>Object.assign({},it,{opts:shuffle(it.o.slice()),correct:it.o[0]})),i:0,res:[]};
  quizRun=run;
  let firstDraw=true;
  function draw(){
    const calm=quiet&&firstDraw;firstDraw=false;
    const it=run.items[run.i];
    let prog="";
    run.items.forEach((_,k)=>{prog+='<i class="'+(k<run.res.length?(run.res[k].ok?"ok":"ko"):k===run.i?"cur":"")+'"></i>';});
    box.innerHTML='<div class="qbox"><span class="mono muted">Question '+(run.i+1)+' / '+run.items.length+(it.tag?' · '+esc(it.tag):'')+'</span>'+
      '<div class="qprog">'+prog+'</div><p class="qtext">'+fmt(it.q)+'</p><div class="opts" role="group" aria-label="Réponses">'+
      it.opts.map((o,k)=>'<button class="opt" data-k="'+k+'"><span class="k">'+"ABCD"[k]+'</span><span>'+fmt(o)+'</span></button>').join("")+
      '</div><div id="qfoot"></div></div>';
    box.querySelectorAll(".opt").forEach(b=>b.addEventListener("click",()=>answer(+b.dataset.k)));
    if(calm)return;
    const first=box.querySelector(".opt");if(first)first.focus({preventScroll:true});
    box.scrollIntoView({block:"nearest",behavior:"smooth"});
  }
  function answer(k){
    const it=run.items[run.i];if(run.res.length>run.i)return;
    const ok=it.opts[k]===it.correct;
    run.res.push({id:it.id,ok:ok,q:it.q,correct:it.correct});
    box.querySelectorAll(".opt").forEach((b,j)=>{b.disabled=true;if(it.opts[j]===it.correct)b.classList.add("right");else if(j===k)b.classList.add("wrong");});
    const last=run.i===run.items.length-1;
    box.querySelector("#qfoot").innerHTML='<div class="row" style="justify-content:space-between"><p class="fb '+(ok?"ok":"ko")+'">'+(ok?"✓ Exact.":"✗ Raté. La bonne réponse : "+fmt(it.correct))+'</p>'+
      '<button class="btn primary" id="qnext">'+(last?"Voir le résultat":"Question suivante")+'</button></div>';
    const nx=box.querySelector("#qnext");nx.focus({preventScroll:true});
    nx.addEventListener("click",()=>{if(last){quizRun=null;onDone(run.res);}else{run.i++;draw();}});
  }
  draw();
}
function recapHTML(res){
  return '<details class="recapd"><summary>Voir le détail des réponses</summary><ul class="recap">'+res.map(r=>'<li><span class="m '+(r.ok?"ok":"ko")+'">'+(r.ok?"✓":"✗")+'</span><span>'+fmt(r.q)+(r.ok?'':'<br><span class="muted">Réponse : '+fmt(r.correct)+'</span>')+'</span></li>').join("")+'</ul></details>';
}
function finishDay(n,res){
  const score=res.filter(r=>r.ok).length,prev=S.done[n],t=todayStr();
  let gained=0,validated=false;
  res.forEach(r=>{if(r.ok)removeWrong(r.id);else addWrong(r.id);});
  if(score>=PASS){
    if(!prev){gained=30+10*score+(score===5?10:0);S.done[n]={best:score,date:t};S.lastNewDate=t;S.lastNewDay=n;validated=true;markActive();}
    else if(score>prev.best){gained=10*(score-prev.best);prev.best=score;}
  }
  gain(gained);save();checkDayBonus();
  const box=document.getElementById("quiz"),nd=nextDay();
  let msg;
  if(validated)msg='<p class="eyebrow">Séance validée</p><h2>Photogramme exposé</h2><p>'+(nd?'La séance n°'+pad(nd)+', <em>'+fmt(PROG[nd-1].titre)+'</em>, ouvre demain. En attendant, va jouer ou regarder une histoire.':'C’était la dernière séance. Ta bobine est complète.')+'</p>';
  else if(score>=PASS)msg='<p class="eyebrow">Quiz refait</p><h2>'+(gained?'Nouveau record':'Bien joué')+'</h2>';
  else msg='<p class="eyebrow">Pas encore validée</p><h2>Encore un effort</h2><p>Il faut '+PASS+' bonnes réponses sur 5. Relis la leçon et retente ta chance.</p>';
  box.innerHTML='<div class="qbox"><div class="row" style="justify-content:space-between;align-items:flex-end"><div class="score">'+score+'<small>/5</small></div>'+
    (gained?'<span class="pill gold">+'+gained+' XP</span>':'')+'</div>'+msg+recapHTML(res)+
    '<div class="row">'+(score>=PASS?'<a class="btn primary" href="#cineclub">Retour au Ciné-club</a><button class="btn ghost" data-act="start-quiz" data-day="'+n+'">Refaire le quiz</button>':'<button class="btn primary" data-act="start-quiz" data-day="'+n+'">Réessayer</button>')+'</div></div>';
  box.scrollIntoView({block:"nearest",behavior:"smooth"});
}

/* ---------- révisions ---------- */
function viewRevisions(){
  setTab("apprendre");
  const dc=doneCount(),t=todayStr(),validWrong=S.wrong.filter(getQ);
  let body;
  if(dc===0)body=emptyBlock("revisions");
  else body='<div class="grid2">'+
    '<section class="card"><p class="eyebrow">Rappel du jour</p><h3>5 questions mélangées</h3><p>Tirées de tes '+dc+' séance'+(dc>1?"s":"")+' validée'+(dc>1?"s":"")+', en priorité celles que tu as ratées.</p>'+
    '<p class="mono muted">'+(S.reviewDate===t?'Déjà fait aujourd’hui, sans XP cette fois':'+5 XP par bonne réponse · compte pour ta série')+'</p>'+
    '<button class="btn primary" data-act="review">Lancer le rappel</button></section>'+
    '<section class="card"><p class="eyebrow">Mes erreurs</p><h3>'+validWrong.length+' question'+(validWrong.length>1?"s":"")+' à revoir</h3>'+
    '<p>Une question ratée reste ici jusqu’à ce que tu y répondes juste.</p>'+
    '<button class="btn" data-act="review-wrong"'+(validWrong.length?'':' disabled')+'>Réviser mes erreurs</button></section></div>';
  app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Révisions","La mémoire du cinéphile","On retient mieux ce qu’on revoit. Quelques minutes par jour suffisent.")+body+'<section class="quiz" id="quiz" style="border:0;padding-top:12px"></section>';
}
function startReview(onlyWrong){
  const done=Object.keys(S.done).map(Number),wrong=shuffle(S.wrong.filter(getQ));
  let ids;
  if(onlyWrong)ids=wrong.slice(0,10);
  else{
    const picks=wrong.slice(0,3),pool=[];
    done.forEach(d=>dayQs(d).forEach(q=>{if(!picks.includes(q.id))pool.push(q.id);}));
    ids=picks.concat(shuffle(pool)).slice(0,5);
  }
  const items=ids.map(getQ).filter(Boolean).map(q=>Object.assign(q,{tag:"Séance "+pad(q.day)}));
  if(!items.length)return;
  runQuiz(document.getElementById("quiz"),items,res=>finishReview(res,onlyWrong));
}
function finishReview(res,onlyWrong){
  const t=todayStr(),score=res.filter(r=>r.ok).length;
  let gained=0;
  res.forEach(r=>{if(r.ok)removeWrong(r.id);else addWrong(r.id);});
  if(!onlyWrong&&S.reviewDate!==t){gained=5*score;S.reviewDate=t;}
  markActive();gain(gained);save();checkDayBonus();
  viewRevisions();
  const box=document.getElementById("quiz");
  box.innerHTML='<div class="qbox"><div class="row" style="justify-content:space-between;align-items:flex-end"><div class="score">'+score+'<small>/'+res.length+'</small></div>'+
    (gained?'<span class="pill gold">+'+gained+' XP</span>':'')+'</div><p class="eyebrow">'+(onlyWrong?'Révision des erreurs':'Rappel terminé')+'</p>'+
    '<p>'+(score===res.length?'Sans faute. Ces souvenirs sont bien ancrés.':'Les questions ratées restent dans « Mes erreurs » pour la prochaine fois.')+'</p>'+recapHTML(res)+
    '<div class="row"><a class="btn primary" href="#cineclub">Retour au Ciné-club</a></div></div>';
  box.scrollIntoView({block:"nearest",behavior:"smooth"});
}

/* ---------- programme ---------- */
function viewParcours(){
  setTab("apprendre");
  const nd=nextDay(),lk=lockedToday();
  let html=back("#cineclub","Ciné-club")+pageHead("Le programme","Trente séances, six modules","De la première projection de 1895 aux films d’aujourd’hui. Une séance s’ouvre chaque jour.")+reelHTML()+'<div class="modules">';
  MODULES.forEach(m=>{
    const days=PROG.filter(d=>d.module===m.n),nDone=days.filter(d=>S.done[d.j]).length;
    html+='<details class="module"'+(days.some(d=>d.j===nd)||(!nd&&m.n===6)?' open':'')+'><summary class="module-h"><div style="display:flex;align-items:center"><span class="n">'+ROMAN[m.n]+'</span><div><h3>'+esc(m.titre)+'</h3><span class="mono muted">'+esc(m.periode)+'</span></div></div>'+
      (nDone===days.length?'<span class="pill gold">Module terminé</span>':'<span class="pill">'+nDone+' / '+days.length+'</span>')+'</summary><ul class="days">';
    days.forEach(d=>{
      const dn=S.done[d.j],open=canOpen(d.j);
      let st;
      if(dn)st='<span class="pill ok">'+dn.best+'/5</span>';
      else if(d.j===nd)st=lk?'<span class="pill">Demain</span>':'<span class="pill now">Aujourd’hui</span>';
      else st='<span class="pill">À venir</span>';
      const inner='<span class="num">'+pad(d.j)+'</span><span><span class="tt">'+fmt(d.titre)+'</span><br><span class="rp">'+esc(d.repere)+'</span></span>'+st;
      html+='<li>'+(open?'<a class="day'+(dn?" is-done":"")+'" href="#jour-'+d.j+'">'+inner+'</a>':'<div class="day is-locked">'+inner+'</div>')+'</li>';
    });
    html+='</ul></details>';
  });
  html+='</div><div class="row" style="margin-top:20px"><a class="btn" href="#carnet">Les 30 films du programme</a><a class="btn ghost" href="#revisions">Révisions</a></div>';
  app().innerHTML=html;
}
function viewCarnet(){
  setTab("cineclub");
  const nd=nextDay(),seen=Object.keys(S.seen).length;
  let cards="";
  PROG.forEach(d=>{
    const open=!!S.done[d.j]||d.j===nd,f=d.film,isSeen=!!S.seen[d.j];
    if(carnetFilter==="vus"&&!isSeen)return;
    if(carnetFilter==="avoir"&&(isSeen||!open))return;
    if(!open){cards+='<div class="film locked"><span class="mono">Séance '+pad(d.j)+'</span><span>Se dévoile avec la séance n°'+pad(d.j)+'.</span></div>';return;}
    cards+='<div class="film'+(isSeen?" is-seen":"")+'"><div class="row" style="justify-content:space-between"><span class="yr">'+f.annee+'</span><a class="mono muted" href="#jour-'+d.j+'">Séance '+pad(d.j)+'</a></div>'+
      '<span class="ft">'+fmt(f.titre)+'</span><span class="mono muted">'+esc(f.real)+'</span><span style="font-size:.95rem">'+fmt(f.pourquoi)+'</span>'+
      '<label class="seen"><input type="checkbox" data-seen="'+d.j+'"'+(isSeen?" checked":"")+'> Vu (+20 XP)</label></div>';
  });
  if(!cards)cards='<p class="muted">Aucun film dans cette catégorie pour l’instant.</p>';
  const f=(k,l)=>'<button data-act="carnet-filter" data-v="'+k+'" aria-pressed="'+(carnetFilter===k)+'">'+l+'</button>';
  app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Films du programme","Les 30 films des séances","Un film par séance, choisi pour illustrer la leçon.")+
    '<p class="mono">'+seen+' / 30 vus</p><div class="filters">'+f("tous","Tous")+f("avoir","À voir")+f("vus","Vus")+'</div><div class="films">'+cards+'</div>';
}

/* ---------- réglages et règles ---------- */
function viewReglages(){
  setTab("moncine");
  const lv=level(S.xp);
  const rows=XP_RULES.map(r=>'<tr><td>'+r[0]+'</td><td class="mono">'+r[1]+'</td><td class="muted">'+r[2]+'</td></tr>').join("");
  const lvls=LEVELS.map((l,i)=>'<li class="'+(i===lv.idx?"cur":i<lv.idx?"past":"")+'"><span class="mono">'+l[0]+' XP</span> '+l[1]+'</li>').join("");
  app().innerHTML=jTabs("r")+pageHead("Règles et réglages","Comment gagner de l’XP","Plus c’est exigeant, plus ça rapporte. Les jeux sont plafonnés, la culture reste la récompense.")+
    '<div class="grid2"><section class="card"><p class="eyebrow">Barème</p><div class="tablewrap"><table class="xpt"><thead><tr><th>Action</th><th>Gain</th><th>Condition</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    '<p class="note">Un booster de '+PACK_N+' cartes tous les '+PACK_XP+' XP (100 XP par jour comptent au maximum), 2 boosters offerts chaque jour, et 1 booster contre '+PACK_DUPES+' doublons. '+(typeof PK_RATE_TXT!=="undefined"?PK_RATE_TXT:"")+'</p></section>'+
    '<section class="card"><p class="eyebrow">Grades</p><ol class="levels">'+lvls+'</ol><p class="mono">'+S.xp+' XP · '+(lv.next?lv.toNext+' XP avant « '+esc(lv.next)+' »':'Grade maximal atteint')+'</p></section></div>'+
    navSettings()+
    '<section class="card" style="margin-top:16px"><p class="eyebrow">Fond d’écran</p><p>Une image d’un de tes coups de cœur apparaît en filigrane derrière chaque page. Elle change selon la page et chaque jour.</p><div class="row"><button class="mini'+(S.prefs.bgoff?"":" on")+'" data-act="bg-set" data-v="1">Activé</button><button class="mini'+(S.prefs.bgoff?" on":"")+'" data-act="bg-set" data-v="0">Désactivé</button></div></section>'+
    '<section class="card" style="margin-top:16px"><p class="eyebrow">Rappel de critique</p><p>Après un film noté sans critique, une petite carte te propose quelques questions courtes (scène retenue, avec qui, personnage marquant) pour garder un souvenir. Les réponses s’ajoutent à ta critique.</p><div class="row"><button class="mini'+(S.prefs.nudgeOff?"":" on")+'" data-act="nudge-set" data-v="1">Activé</button><button class="mini'+(S.prefs.nudgeOff?" on":"")+'" data-act="nudge-set" data-v="0">Désactivé</button></div></section>'+
    '<section class="card" style="margin-top:16px"><p class="eyebrow">Sauvegarde</p><p>'+esc(document.getElementById("sync").textContent)+'</p><div id="reset" class="row"></div></section>';
  drawReset();
}
function drawReset(){
  const el=document.getElementById("reset");if(!el)return;
  if(!confirmReset)el.innerHTML='<button class="btn danger" data-act="reset-ask">Recommencer à zéro</button>';
  else el.innerHTML='<div class="confirm"><p style="margin:0">Tout effacer ? Séances, XP, série, cartes et scores seront perdus. Ton journal de films est conservé. Cette action est définitive.</p><div class="row"><button class="btn danger" data-act="reset-yes">Oui, tout effacer</button><button class="btn" data-act="reset-no">Annuler</button></div></div>';
}

/* ---------- routeur ---------- */
function route(){
  if(!PROG.length)return;
  confirmReset=false;quizRun=null;
  STOPPERS.splice(0).forEach(fn=>{try{fn();}catch(e){}});
  const h=location.hash.replace(/^#/,"");
  if(typeof closePlayer==="function"&&!/^court-/.test(h))closePlayer(true);
  if(ROUTES[h])ROUTES[h]();
  else{
    const p=PATTERNS.find(x=>x.re.test(h));
    if(p)p.fn(h.match(p.re));else viewAccueil();
  }
  renderStats();
  if(typeof bgFilm==="function")bgFilm(h);
  window.scrollTo(0,0);
}
/* v106 : rafraîchissement en arrière-plan (base, affiches, compte…) : même page, même position de défilement.
   route() remet en haut ; ici on revient où l'on était, avant l'affichage (et après pour les pages qui se dessinent en différé). */
/* v106b : les rafraîchissements arrivent parfois en rafale (affiches de la base) : on les regroupe en un seul affichage,
   on attend que la personne ait fini de défiler, et on ne la ramène jamais en arrière si elle a défilé entre-temps. */
let SR_T=0,SR_H="",SR_SCROLL=0;
addEventListener("scroll",()=>{SR_SCROLL=Date.now();},{passive:true});
function softRoute(){
  if(SR_T&&SR_H!==location.hash){clearTimeout(SR_T);SR_T=0;}
  SR_H=location.hash;clearTimeout(SR_T);SR_T=setTimeout(softRouteNow,300);
}
function softRouteNow(){
  SR_T=0;
  if(location.hash!==SR_H)return;
  if(typeof quizRun!=="undefined"&&quizRun)return;
  if(Date.now()-SR_SCROLL<900){SR_T=setTimeout(softRouteNow,500);return;}
  const h=location.hash,y=window.scrollY;route();
  if(y<=0||location.hash!==h)return;
  window.scrollTo(0,y);
  // pages dessinées en différé (profil…) : seulement si la page est restée en haut, donc sans geste de la personne
  const back=()=>{if(location.hash===h&&window.scrollY<5)window.scrollTo(0,y);};
  requestAnimationFrame(back);setTimeout(back,400);
}
/* v106c : diagnostic d'affichage (Réglages, cet appareil seulement) : compte les rafraîchissements, la barre du haut,
   les retours de défilement par le code, les changements de la page, les décalages de mise en page et les images/s. */
const DIAG={n:{route:0,stats:0,scroll:0,mut:0,resize:0},cls:0,fps:0,box:null,w:false};
function diagOn(){try{return localStorage.getItem("bobine-diag")==="1";}catch(e){return false;}}
function diagStart(){
  if(DIAG.box||!diagOn()||!document.body)return;
  const b=DIAG.box=document.createElement("div");b.className="diag";b.setAttribute("aria-hidden","true");document.body.appendChild(b);
  if(!DIAG.w){
    DIAG.w=true;const r0=route,s0=renderStats,t0=window.scrollTo.bind(window);
    route=function(){DIAG.n.route++;return r0.apply(this,arguments);};
    renderStats=function(){DIAG.n.stats++;return s0.apply(this,arguments);};
    window.scrollTo=function(){DIAG.n.scroll++;return t0.apply(null,arguments);};
    addEventListener("resize",()=>{DIAG.n.resize++;},{passive:true});
    try{new MutationObserver(l=>{DIAG.n.mut+=l.length;}).observe(app(),{childList:true,subtree:true});}catch(e){}
    try{new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)DIAG.cls+=e.value;})).observe({type:"layout-shift"});}catch(e){}
  }
  let fr=0,t=performance.now();
  const tick=now=>{if(!DIAG.box)return;fr++;if(now-t>=1000){DIAG.fps=Math.round(fr*1000/(now-t));fr=0;t=now;diagDraw();}requestAnimationFrame(tick);};
  requestAnimationFrame(tick);diagDraw();
}
function diagDraw(){const b=DIAG.box,n=DIAG.n;if(!b)return;b.textContent="Rafraîchissements "+n.route+" · barre "+n.stats+" · retours "+n.scroll+" · changements "+n.mut+" · décalages "+DIAG.cls.toFixed(3)+" · taille "+n.resize+" · "+DIAG.fps+" i/s · "+innerWidth+"×"+innerHeight;}
ACTS["diag-set"]=el=>{const on=el.dataset.v==="1";try{localStorage.setItem("bobine-diag",on?"1":"0");}catch(e){}if(on)diagStart();else if(DIAG.box){DIAG.box.remove();DIAG.box=null;}const y=scrollY;viewReglages();scrollTo(0,y);};
if(document.readyState==="complete")setTimeout(diagStart,0);else addEventListener("load",diagStart);
ROUTES.aujourdhui=viewAccueil;ROUTES.cineclub=viewAccueil;ROUTES.parcours=viewParcours;ROUTES.revisions=viewRevisions;ROUTES.carnet=viewCarnet;ROUTES.reglages=viewReglages;
PATTERNS.push({re:/^jour-(\d+)$/,fn:m=>viewJour(+m[1])});

ACTS["start-quiz"]=el=>{const n=+el.dataset.day;runQuiz(document.getElementById("quiz"),dayQs(n),res=>finishDay(n,res));};
ACTS.review=()=>startReview(false);
ACTS["review-wrong"]=()=>startReview(true);
ACTS["reset-ask"]=()=>{confirmReset=true;drawReset();};
ACTS["reset-no"]=()=>{confirmReset=false;drawReset();};
ACTS["reset-yes"]=()=>{S=defaultState();confirmReset=false;save();toast("Progression remise à zéro");location.hash="aujourdhui";route();};
ACTS["carnet-filter"]=el=>{carnetFilter=el.dataset.v;viewCarnet();};

window.addEventListener("hashchange",route);
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b)return;
  const fn=ACTS[b.dataset.act];if(fn){e.preventDefault();fn(b,e);}
});
document.addEventListener("change",e=>{
  const cb=e.target.closest("input[data-seen]");
  if(cb){
    const n=cb.dataset.seen;
    if(cb.checked&&!S.seen[n]){S.seen[n]=true;gain(20);toast("Film coché · +20 XP");}
    else if(!cb.checked&&S.seen[n]){delete S.seen[n];gain(-20);}
    save();
    document.querySelectorAll('input[data-seen="'+n+'"]').forEach(x=>{x.checked=!!S.seen[n];});
    if(location.hash==="#carnet")viewCarnet();
    return;
  }
  CHANGES.forEach(fn=>fn(e));
});
document.addEventListener("keydown",e=>{
  for(const fn of KEYS){if(fn(e))return;}
  if(!quizRun||e.target.closest("input,textarea,select"))return;
  const idx="1234".indexOf(e.key)>=0?"1234".indexOf(e.key):"abcd".indexOf(e.key.toLowerCase());
  if(idx>=0){const b=document.querySelectorAll(".opt")[idx];if(b&&!b.disabled)b.click();}
});
let lastDay=todayStr();
setInterval(()=>{
  if(todayStr()!==lastDay){lastDay=todayStr();if(!quizRun&&!(typeof P!=="undefined"&&P.el))route();return;}
  const c=document.getElementById("countdown");if(c)c.textContent=countdownText();
},30000);

/* ---------- démarrage ---------- */
let TMDB={};
function boot(){
  try{const raw=localStorage.getItem(LS_KEY);if(raw)S=normalize(JSON.parse(raw));}catch(e){}
  renderStats();
  const getJson=(u,opt)=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+" "+r.status);return r.json();}).catch(e=>{if(opt){console.warn(e);return [];}throw e;});
  Promise.all([getJson("programme.json"),getJson("courts.json",1),getJson("films.json",1),getJson("cineastes.json",1),getJson("techniques.json",1),getJson("cycles.json",1),getJson("jeux2.json",1),getJson("tmdb.json",1)]).then(res=>{
    [PROG,COURTS,FILMS,CINEASTES,TECHS,CYCLES]=res;
    if(res[6]&&typeof J2!=="undefined"&&!Array.isArray(res[6]))J2=res[6];
    if(res[7]&&!Array.isArray(res[7]))TMDB=res[7];
    const dl=document.getElementById("films-dl");
    if(dl)dl.innerHTML=FILMS.map(f=>'<option value="'+esc(f.t)+'"></option>').join("");
    document.getElementById("foot-count").textContent=PROG.length+" séances · "+COURTS.length+" histoires · "+FILMS.length+" films · "+CINEASTES.length+" cinéastes";
    if(typeof loadJournalLocal==="function")loadJournalLocal();
    route();connectDb();
    if(typeof connectTts==="function")connectTts();
    if(typeof connectSample==="function")connectSample();
    if(typeof connectRoom==="function")connectRoom();
    if(typeof connectAssets==="function")connectAssets();
  }).catch(err=>{
    console.error(err);
    app().innerHTML='<section class="hero"><p class="eyebrow">Projection interrompue</p><h1>Le programme n’a pas pu être chargé</h1><p class="lede">Recharge la page. Si le problème persiste, la bobine est peut-être en cours de mise à jour.</p></section>';
  });
}
