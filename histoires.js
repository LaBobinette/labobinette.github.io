"use strict";
/* ===================== Histoires courtes ===================== */
let courtsFilter="tous";
let TTS=null;
const P={el:null,story:null,i:0,elapsed:0,start:0,raf:0,paused:false,voice:false,gen:0,list:[]};

function catOf(s){return CATS[s.cats[0]]||CATS.coulisses;}
function words(s){return plain(s).split(/\s+/).length;}
function slideMs(s,i){return i===0?3800:Math.min(12000,Math.max(5000,words(s.slides[i-1])*330));}
function storySecs(s){let t=0;for(let i=0;i<=s.slides.length;i++)t+=slideMs(s,i);return Math.round(t/5000)*5;}
function ytUrl(s){return "https://www.youtube.com/results?search_query="+encodeURIComponent(s.q);}
/* v115 : l'histoire du jour est choisie parmi celles pas encore vues et gardée pour la journée (S.storyDay = {d, id, lu}) ;
   la tâche « L'histoire du jour » n'est cochée que si elle a été ouverte AUJOURD'HUI (avant : cochée dès qu'elle avait été vue un jour). */
function storyOfDay(){
  if(!COURTS.length)return null;
  const t=todayStr(),sd=S.storyDay;
  if(sd&&sd.d===t){const c=COURTS.find(x=>x.id===sd.id);if(c)return c;}
  const un=COURTS.filter(s=>!S.courts[s.id]),L=un.length?un:COURTS,c=L[(dayNum()*7+3)%L.length];
  S.storyDay={d:t,id:c.id};return c;
}
function storyDayRead(){const sd=S.storyDay;return !!(sd&&sd.d===todayStr()&&sd.lu===sd.d);}
function filteredCourts(){
  if(courtsFilter==="tous")return COURTS;
  if(courtsFilter==="nonvues")return COURTS.filter(s=>!S.courts[s.id]);
  return COURTS.filter(s=>s.cats.includes(courtsFilter));
}
function shortCard(s){
  const c=catOf(s);
  return '<a class="short" href="#court-'+s.id+'" style="--c1:'+c.c1+';--c2:'+c.c2+'">'+
    '<span class="chips">'+s.cats.slice(0,2).map(k=>'<span class="chip">'+esc(catLabel(k))+'</span>').join("")+'</span>'+
    '<span style="display:grid;gap:8px">'+(S.courts[s.id]?'<span class="sh-seen">Vue ✓</span>':'')+'<span class="sh-t">'+fmt(s.titre)+'</span>'+
    '<span class="sh-m">'+(s.slides.length+1)+' écrans · ≈ '+storySecs(s)+' s</span></span></a>';
}
function viewCourts(){
  setTab("courts");
  const seen=COURTS.filter(s=>S.courts[s.id]).length,counts={};
  COURTS.forEach(s=>s.cats.forEach(c=>{counts[c]=(counts[c]||0)+1;}));
  const chip=(k,l,n)=>'<button data-act="cfilter" data-v="'+k+'" aria-pressed="'+(courtsFilter===k)+'">'+esc(l)+'<span>'+n+'</span></button>';
  const grp=(label,keys)=>'<div class="cgroup"><span class="note">'+label+'</span><div class="filters">'+keys.filter(c=>counts[c]).map(c=>chip(c,catLabel(c),counts[c])).join("")+'</div></div>';
  const chips='<div class="cgroup"><span class="note">Sélection</span><div class="filters">'+chip("tous","Toutes",COURTS.length)+chip("nonvues","Pas encore vues",COURTS.length-seen)+'</div></div>'+grp("Thèmes",THEMES)+grp("Pays",PAYS);
  const cards=filteredCourts().map(shortCard).join("")||'<p class="muted">Tu as tout vu dans cette catégorie. Bravo !</p>';
  app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Histoires courtes","Le cinéma en une minute","Anecdotes de tournage et faits étonnants, au format vertical, à faire défiler ou à écouter.")+
    '<p class="mono">'+seen+' / '+COURTS.length+' histoires vues · +2 XP par histoire vue jusqu’au bout</p>'+
    '<details class="cgroups-d"'+(courtsFilter!=="tous"?" open":"")+'><summary>Filtrer par thème ou par pays</summary><div class="cgroups" role="group" aria-label="Catégories">'+chips+'</div></details><div class="shorts">'+cards+'</div>';
}

function openPlayer(id){
  const s=COURTS.find(x=>x.id===id);
  if(!s){location.hash="courts";return;}
  closePlayer(true);
  const fl=filteredCourts();
  P.story=s;P.list=fl.includes(s)?fl.slice():COURTS.slice();P.i=0;P.paused=false;P.voice=false;
  const c=catOf(s),N=s.slides.length;
  let segs="";for(let k=0;k<=N;k++)segs+="<i><b></b></i>";
  const el=document.createElement("div");
  el.className="player";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",plain(s.titre));
  el.innerHTML='<div class="story" style="--c1:'+c.c1+';--c2:'+c.c2+'"><div class="segs">'+segs+'</div>'+
    '<div class="s-top"><span class="chips">'+s.cats.map(k=>'<span class="chip">'+esc(catLabel(k))+'</span>').join("")+'</span>'+
    '<button class="s-x" data-p="close" aria-label="Fermer">✕</button></div>'+
    '<div class="s-body" aria-live="polite"></div>'+
    '<button class="tap tprev" data-p="prev" aria-label="Écran précédent"></button><button class="tap tnext" data-p="next" aria-label="Écran suivant"></button>'+
    '<div class="s-bar"><button class="s-btn" data-p="pause">Pause</button>'+
    '<button class="s-btn" data-p="voice"'+(TTS?'':' hidden')+'>Écouter</button>'+
    '<a class="s-btn" href="'+ytUrl(s)+'" target="_blank" rel="noopener">Vidéos</a></div></div>';
  document.body.appendChild(el);
  P.el=el;document.body.style.overflow="hidden";
  el.addEventListener("click",onPlayerClick);
  drawSlide();startTimer();
  el.querySelector(".s-x").focus({preventScroll:true});
}
function closePlayer(silent){
  if(!P.el)return;
  P.gen++;
  if(P.voice&&TTS)TTS.stop().catch(()=>{});
  P.voice=false;
  cancelAnimationFrame(P.raf);
  P.el.remove();P.el=null;document.body.style.overflow="";
  if(!silent&&/^#court-/.test(location.hash))location.hash="courts";
}
function drawSlide(){
  const s=P.story,N=s.slides.length,i=P.i,body=P.el.querySelector(".s-body");
  P.el.querySelectorAll(".segs i").forEach((seg,k)=>{
    seg.classList.toggle("talk",P.voice&&k===i);
    seg.querySelector("b").style.width=k<i||i>N?"100%":"0";
  });
  const end=i>N;
  P.el.querySelectorAll(".tap").forEach(t=>{t.hidden=end;});
  if(i===0){
    body.innerHTML='<p class="step">HISTOIRE COURTE</p><h2 class="big">'+fmt(s.titre)+'</h2><p class="meta">'+(N+1)+' écrans · ≈ '+storySecs(s)+' s · touche à droite pour avancer</p>';
  }else if(!end){
    body.innerHTML='<p class="q">“</p><p class="txt">'+fmt(s.slides[i-1])+'</p><p class="step">'+pad(i)+' / '+pad(N)+'</p>';
  }else{
    const gained=markStorySeen(s),nx=nextStory();
    body.innerHTML='<p class="step">FIN</p><h2 class="big" style="font-size:clamp(1.8rem,7vw,2.6rem)">'+fmt(s.titre)+'</h2>'+
      '<p class="txt" style="font-size:1.1rem">À voir : '+fmt(s.voir)+'</p>'+
      (gained?'<p><span class="s-btn on" style="display:inline-block">+2 XP</span></p>':'')+
      '<div class="end-a">'+(nx?'<button class="s-btn main" data-p="nextstory" data-id="'+nx.id+'">Histoire suivante</button>':'')+
      '<button class="s-btn" data-p="replay">Revoir</button>'+
      '<a class="s-btn" href="'+ytUrl(s)+'" target="_blank" rel="noopener">Chercher des vidéos sur YouTube</a></div>';
  }
  P.el.querySelector('[data-p="pause"]').hidden=end;
  updateBar();
}
function updateBar(){
  if(!P.el)return;
  const pb=P.el.querySelector('[data-p="pause"]'),vb=P.el.querySelector('[data-p="voice"]');
  pb.textContent=P.paused?"Lecture":"Pause";
  vb.hidden=!TTS||P.i>P.story.slides.length;
  vb.textContent=P.voice?"Voix activée":"Écouter";
  vb.classList.toggle("on",P.voice);
}
function markStorySeen(s){
  const sd=S.storyDay;if(sd&&sd.id===s.id&&sd.d===todayStr()&&sd.lu!==sd.d){sd.lu=sd.d;if(S.courts[s.id]){save();checkDayBonus();}}
  if(S.courts[s.id])return false;
  S.courts[s.id]=true;gain(2);
  if(typeof checkStamps==="function")checkStamps();
  save();checkDayBonus();
  return true;
}
function nextStory(){
  const L=P.list,idx=L.indexOf(P.story);
  for(let k=1;k<L.length;k++){const c=L[(idx+k)%L.length];if(!S.courts[c.id])return c;}
  return L.length>1?L[(idx+1)%L.length]:null;
}
function startTimer(){
  cancelAnimationFrame(P.raf);
  P.elapsed=0;P.start=performance.now();
  if(P.i>P.story.slides.length)return;
  P.raf=requestAnimationFrame(tick);
}
function tick(now){
  if(!P.el||P.voice||P.paused)return;
  const dur=slideMs(P.story,P.i),prog=(P.elapsed+(now-P.start))/dur;
  const seg=P.el.querySelectorAll(".segs b")[P.i];
  if(seg)seg.style.width=Math.min(100,prog*100)+"%";
  if(prog>=1){goTo(P.i+1);return;}
  P.raf=requestAnimationFrame(tick);
}
function goTo(i){
  const N=P.story.slides.length;
  P.i=Math.max(0,Math.min(N+1,i));
  drawSlide();
  if(!P.voice&&!P.paused)startTimer();
}
function togglePause(){
  if(P.i>P.story.slides.length)return;
  P.paused=!P.paused;
  if(P.voice&&TTS){(P.paused?TTS.pause():TTS.resume()).catch(()=>{});}
  else if(P.paused){P.elapsed+=performance.now()-P.start;cancelAnimationFrame(P.raf);}
  else{P.start=performance.now();P.raf=requestAnimationFrame(tick);}
  updateBar();
}
function speakFrom(i){
  const s=P.story,N=s.slides.length,lines=[];
  for(let k=i;k<=N;k++)lines.push({text:k===0?plain(s.titre):plain(s.slides[k-1]),id:String(k)});
  if(!lines.length)return;
  const g=++P.gen;
  TTS.speak(lines,{language:"fr"}).then(()=>{
    if(g===P.gen&&P.el&&P.voice)goTo(N+1);
  }).catch(err=>{
    if(g!==P.gen)return;
    const code=err&&err.code;
    if(code==="stopped")return;
    if(code==="not_granted"||code==="unavailable")TTS=null;
    setVoice(false);
    toast(code==="no_gesture"?"Touche « Écouter » pour lancer la voix.":"La lecture à voix haute n’est pas disponible pour l’instant.");
  });
}
function setVoice(on){
  if(!P.el)return;
  if(on&&!TTS)return;
  P.voice=on;P.paused=false;
  cancelAnimationFrame(P.raf);
  if(on)speakFrom(P.i);
  else{P.gen++;if(TTS)TTS.stop().catch(()=>{});startTimer();}
  drawSlide();
}
function playerNav(ni){
  const N=P.story.slides.length;
  if(P.paused){P.paused=false;if(P.voice&&TTS)TTS.resume().catch(()=>{});}
  goTo(ni);
  if(P.voice&&TTS&&ni<=N)speakFrom(ni);
}
function onPlayerClick(e){
  const b=e.target.closest("[data-p]");
  if(!b){if(e.target===P.el)closePlayer(false);return;}
  const a=b.dataset.p;
  if(a==="close")closePlayer(false);
  else if(a==="next")playerNav(P.i+1);
  else if(a==="prev")playerNav(Math.max(0,P.i-1));
  else if(a==="pause")togglePause();
  else if(a==="voice")setVoice(!P.voice);
  else if(a==="replay"){P.paused=false;goTo(0);if(P.voice&&TTS)speakFrom(0);}
  else if(a==="nextstory")location.hash="court-"+b.dataset.id;
}
async function connectTts(){
  if(BACKEND.mode!=="claude")return;
  try{
    const t=await window.claude.use("tts");
    if(!t)return;
    TTS=t;
    t.onState(e=>{
      if(e.state!=="idle"||!P.voice)return;
      if(e.reason==="not_granted"||e.reason==="unavailable")TTS=null;
      if(e.reason&&e.reason!=="completed"&&e.reason!=="replaced"&&e.reason!=="stopped"){P.voice=false;P.gen++;P.paused=true;P.elapsed=0;drawSlide();}
    });
    t.onLine(e=>{
      if(!P.el||!P.voice||e.id==null)return;
      const i=+e.id;
      if(i!==P.i){P.i=i;drawSlide();}
    });
    updateBar();
  }catch(e){TTS=null;}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&P.el&&!P.paused&&!P.voice)togglePause();});

ROUTES.courts=viewCourts;
PATTERNS.push({re:/^court-([a-z0-9-]+)$/,fn:m=>{viewCourts();openPlayer(m[1]);}});
ACTS.cfilter=el=>{courtsFilter=el.dataset.v;viewCourts();const d=document.querySelector(".cgroups-d");if(d)d.open=true;};
KEYS.push(e=>{
  if(!P.el)return false;
  if(e.key==="Escape"){closePlayer(false);return true;}
  if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();playerNav(e.key==="ArrowRight"?P.i+1:Math.max(0,P.i-1));return true;}
  if(e.key===" "&&!e.target.closest("button,a")){e.preventDefault();togglePause();return true;}
  return true;
});
