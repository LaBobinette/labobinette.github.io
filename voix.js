/* ===================== Voix des histoires (v102) =====================
   Un seul objet « TTS » pour le lecteur d'histoires, qui choisit la meilleure source disponible :
   1. un fichier MP3 hébergé sur le site (audio/histoires/<id>.mp3, déclaré dans audio/histoires/index.json) :
      voix neuronale générée à l'avance ou « ma propre voix » ;
   2. la voix de claude.ai (capacité tts), quand le site est ouvert depuis claude.ai ;
   3. la meilleure voix française du navigateur (voix « Natural » / « Online » d'Edge, Google, Apple « Premium »…).
   Rien n'est envoyé ailleurs, aucune clé n'est nécessaire. */
const VX={claude:null,audio:null,man:null,lineCbs:[],stateCbs:[],eng:null,rej:null,cur:null};
fetch("audio/histoires/index.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{VX.man=j||{};});
function vxVoices(){
  if(!("speechSynthesis" in window))return [];
  const all=speechSynthesis.getVoices().filter(v=>/^fr(-|_|$)/i.test(v.lang));
  /* v124 : voix neuronales d'abord (Edge « Natural », Apple « Premium/amélioré », Google), voix de synthèse anciennes en dernier */
  const sc=v=>(/natural|neural/i.test(v.name)?60:/online/i.test(v.name)?45:0)+(/premium/i.test(v.name)?48:/enhanced|amélioré|améliorée/i.test(v.name)?38:0)+(/google/i.test(v.name)?30:0)+
    (/vivienne|denise|eloise|remy|henri/i.test(v.name)?6:0)+(/multilingual/i.test(v.name)?2:0)+(/fr-FR/i.test(v.lang)?6:0)+(v.localService?0:3)+(/audrey|aurélie|amélie|thomas|marie/i.test(v.name)?4:0)-
    (/hortense|julie|paul|desktop|espeak|compact|grandma|grandpa|grand-mère|grand-père|eddy|flo|reed|rocko|sandy|shelley/i.test(v.name)?40:0);
  return all.sort((a,b)=>sc(b)-sc(a));
}
function vxPick(){const L=vxVoices(),w=S.prefs&&S.prefs.voixNom;return (w&&L.find(v=>v.name===w))||L[0]||null;}
if("speechSynthesis" in window){speechSynthesis.getVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener("voiceschanged",()=>{if(location.hash==="#courts"&&typeof vxPanelFill==="function")vxPanelFill();});}
function vxEmitLine(id){VX.lineCbs.forEach(f=>{try{f({id:String(id)});}catch(e){}});}
function vxMode(){return (S.prefs&&S.prefs.voix)||"auto";}
const VOIXH={
  onLine(f){VX.lineCbs.push(f);},
  onState(f){VX.stateCbs.push(f);},
  speak(lines,opts){
    VOIXH.stopQuiet();
    const id=P&&P.story&&P.story.id,m=vxMode(),file=VX.man&&id&&VX.man[id];
    if(file&&(m==="auto"||m==="mavoix"))return vxMp3(lines,file);
    if(VX.claude&&(m==="auto"||m==="claude")){VX.eng="claude";return VX.claude.speak(lines,opts).catch(e=>{const c=e&&e.code;if(c==="stopped")throw e;if(c==="not_granted"||c==="unavailable")VX.claude=null;return vxBrowser(lines);});}
    return vxBrowser(lines);
  },
  stopQuiet(){if(VX.audio){VX.audio.pause();VX.audio=null;}if("speechSynthesis" in window)speechSynthesis.cancel();},
  stop(){const r=VX.rej;VX.rej=null;VOIXH.stopQuiet();if(VX.eng==="claude"&&VX.claude)VX.claude.stop().catch(()=>{});if(r)r({code:"stopped"});return Promise.resolve();},
  pause(){if(VX.audio)VX.audio.pause();else if("speechSynthesis" in window&&speechSynthesis.speaking)speechSynthesis.pause();if(VX.claude)VX.claude.pause().catch(()=>{});return Promise.resolve();},
  resume(){if(VX.audio)VX.audio.play().catch(()=>{});else if("speechSynthesis" in window)speechSynthesis.resume();if(VX.claude)VX.claude.resume().catch(()=>{});return Promise.resolve();}
};
/* v124 : texte préparé pour l'oral : « Old Boy (2003) » → « Old Boy, sorti en 2003, », parenthèses en incises, symboles en toutes lettres */
function vxSay(t){
  return String(t||"").replace(/\*/g,"").replace(/\s*\((\d{4})\)/g,", sorti en $1,").replace(/\s*\(([^()]{1,80})\)/g,", $1,")
    .replace(/\s+[–—]\s+/g,", ").replace(/\s*&\s*/g," et ").replace(/\bn°\s*/gi,"numéro ").replace(/\s*%/g," pour cent")
    .replace(/,\s*([.!?;:…])/g,"$1").replace(/,\s*,/g,",").replace(/\s+,/g,",").replace(/\s{2,}/g," ").trim();
}
/* phrases courtes : pauses naturelles entre les phrases, et plus de coupure des voix Google après une quinzaine de secondes */
function vxSentences(t){const s=vxSay(t);const L=s.match(/[^.!?…]+(?:[.!?…]+[»”"']?|$)/g)||[s];return L.map(x=>x.trim()).filter(Boolean);}
function vxBrowser(lines){
  VX.eng="nav";
  if(!("speechSynthesis" in window))return Promise.reject({code:"unavailable"});
  return new Promise((res,rej)=>{
    VX.rej=rej;const v=vxPick(),nat=v&&/natural|neural|online|premium|enhanced|amélior|google/i.test(v.name);
    const rate=(S.prefs&&+S.prefs.voixVit)||(nat?1:0.95);
    const parts=[];lines.forEach(l=>{const L=vxSentences(l.id==="0"?String(l.text).replace(/[.!?…]*$/,".")+"":l.text);(L.length?L:[l.text]).forEach((x,j)=>parts.push({text:x,id:l.id,first:j===0}));});
    parts.forEach((p,k)=>{
      const u=new SpeechSynthesisUtterance(p.text);u.lang=v?v.lang:"fr-FR";if(v)u.voice=v;u.rate=rate;u.pitch=1;
      if(p.first)u.onstart=()=>vxEmitLine(p.id);
      u.onend=()=>{if(k===parts.length-1&&VX.rej===rej){VX.rej=null;res();}};
      u.onerror=e=>{if(e.error==="interrupted"||e.error==="canceled")return;if(VX.rej===rej){VX.rej=null;rej({code:"unavailable"});}};
      speechSynthesis.speak(u);
    });
  });
}
function vxMp3(lines,file){
  VX.eng="mp3";
  return new Promise((res,rej)=>{
    VX.rej=rej;const a=new Audio(file.f);VX.audio=a;a.preload="auto";
    const first=+lines[0].id;let marks=null,last=-1;
    a.addEventListener("loadedmetadata",()=>{
      if(Array.isArray(file.t)&&file.t.length)marks=file.t.slice(first);
      else{const w=lines.map(l=>Math.max(3,l.text.split(/\s+/).length)),tot=w.reduce((s,x)=>s+x,0);let acc=0;marks=w.map(x=>{const m=acc/tot*a.duration;acc+=x;return m;});}
      if(Array.isArray(file.t)&&file.t[first])a.currentTime=file.t[first];
    });
    a.addEventListener("timeupdate",()=>{if(!marks)return;const t=a.currentTime;let i=0;for(let k=0;k<marks.length&&k<lines.length;k++)if(t>=marks[k])i=k;if(i!==last){last=i;vxEmitLine(lines[i].id);}});
    a.addEventListener("ended",()=>{if(VX.rej===rej){VX.rej=null;VX.audio=null;res();}});
    a.addEventListener("error",()=>{if(VX.rej===rej){VX.rej=null;VX.audio=null;vxBrowser(lines).then(res,rej);}});
    a.play().catch(e=>{if(VX.rej===rej){VX.rej=null;rej({code:e&&e.name==="NotAllowedError"?"no_gesture":"unavailable"});}});
  });
}
/* la voix claude.ai devient une source parmi d'autres */
connectTts=async function(){
  TTS=VOIXH;
  if(BACKEND.mode!=="claude")return;
  try{
    const t=await window.claude.use("tts");if(!t)return;VX.claude=t;
    t.onState(e=>{if(VX.eng!=="claude")return;VX.stateCbs.forEach(f=>{try{f(e);}catch(x){}});});
    t.onLine(e=>{if(VX.eng==="claude"&&e.id!=null)vxEmitLine(e.id);});
  }catch(e){VX.claude=null;}
};
TTS=VOIXH;
/* réglage de la voix, sur la page des histoires */
function vxPanel(){
  const m=vxMode(),nm=Object.keys(VX.man||{}).length;
  return '<details class="card vx"><summary>Voix de lecture : '+({auto:"automatique",nav:"voix du navigateur",claude:"voix de claude.ai",mavoix:"voix enregistrée"}[m]||"automatique")+'</summary>'+
    '<div class="vx-g"><label>Source<select id="vx-m"><option value="auto"'+(m==="auto"?" selected":"")+'>Automatique (la meilleure disponible)</option><option value="nav"'+(m==="nav"?" selected":"")+'>Voix du navigateur</option><option value="claude"'+(m==="claude"?" selected":"")+'>Voix de claude.ai</option><option value="mavoix"'+(m==="mavoix"?" selected":"")+'>Voix enregistrée (fichiers audio)</option></select></label>'+
    '<label>Voix du navigateur<select id="vx-n"></select></label><label>Vitesse<select id="vx-v">'+[["0.85","Lente"],["","Normale"],["1.1","Rapide"]].map(o=>'<option value="'+o[0]+'"'+(String((S.prefs&&S.prefs.voixVit)||"").replace("0.97","")===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select></label>'+
    '<button class="btn ghost" type="button" data-act="vx-test">Écouter un essai</button></div>'+
    '<p class="note">Les voix les plus humaines : « Natural » dans le navigateur Edge (ordinateur et Android), « Google français » dans Chrome, et sur iPhone une voix « Premium » ou « améliorée » à télécharger dans Réglages → Accessibilité → Contenu énoncé → Voix → Français. '+(nm?nm+' histoire'+(nm>1?"s ont":" a")+' une voix enregistrée, générée par intelligence artificielle (Google Gemini) : elle est choisie automatiquement.':'« Ma propre voix » : dépose tes enregistrements dans le dossier audio/histoires (un fichier MP3 par histoire, voir MIGRATION.md).')+'</p></details>';
}
function vxPanelFill(){
  const s=document.getElementById("vx-n");if(!s)return;const L=vxVoices(),cur=vxPick();
  s.innerHTML=L.length?L.map(v=>'<option value="'+esc(v.name)+'"'+(cur&&cur.name===v.name?" selected":"")+'>'+esc(v.name.replace(/^Microsoft /,"").replace(/ - French.*$/,""))+'</option>').join(""):'<option>Aucune voix française trouvée</option>';
}
ACTS["vx-test"]=()=>{VOIXH.stopQuiet();const v=vxPick();if(!v&&!("speechSynthesis" in window)){toast("Pas de voix disponible dans ce navigateur");return;}const u=new SpeechSynthesisUtterance("Bonsoir, et bienvenue dans la salle. La séance va commencer.");u.lang=v?v.lang:"fr-FR";if(v)u.voice=v;u.rate=(S.prefs&&+S.prefs.voixVit)||(v&&/natural|neural|online|premium|enhanced|amélior|google/i.test(v.name)?1:0.95);speechSynthesis.speak(u);};
(function(){const vc=viewCourts;viewCourts=function(){vc.apply(this,arguments);const h=document.querySelector("#app .cgroups-d");if(h){h.insertAdjacentHTML("beforebegin",vxPanel());vxPanelFill();
  const on=(id,k)=>{const e=document.getElementById(id);if(e)e.addEventListener("change",()=>{S.prefs[k]=e.value;save();if(id==="vx-m")viewCourts();});};on("vx-m","voix");on("vx-n","voixNom");on("vx-v","voixVit");}};ROUTES.courts=viewCourts;})();
/* synchronisation des écrans avec la voix (remplace celle de connectTts) */
VOIXH.onLine(e=>{if(!P.el||!P.voice||e.id==null)return;const i=+e.id;if(i!==P.i){P.i=i;drawSlide();}});
VOIXH.onState(e=>{if(e.state!=="idle"||!P.voice)return;if(e.reason&&e.reason!=="completed"&&e.reason!=="replaced"&&e.reason!=="stopped"){P.voice=false;P.gen++;P.paused=true;P.elapsed=0;drawSlide();}});
/* ===================== Une image par histoire, avec crédit ===================== */
let HIMG={};
fetch("histoires-images.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{HIMG=j||{};if(/^#courts?/.test(location.hash)&&!P.el)viewCourts();});
function histImg(id){
  const h=HIMG[id];if(!h)return null;
  if(h.f){const t=TMDB[h.f],f=(FILMS||[]).find(x=>x.id===h.f);if(!t||!t.b)return null;return {u:t.b,cr:(f?plain(f.t)+(f.a?" ("+f.a+")":""):t.t||"")+" · image TMDB"};}
  if(h.file)return {u:h.file,cr:h.t+(h.a?" ("+h.a+")":"")+" · image TMDB"};
  return null;
}
(function(){
  const sc=shortCard;shortCard=function(s){const h=sc(s),im=histImg(s.id);if(!im)return h;return h.replace('">','"><img loading="lazy" decoding="async" class="sh-img" src="'+esc(im.u)+'" alt="" loading="lazy" decoding="async">');};
  const op=openPlayer;openPlayer=function(id){op(id);const im=histImg(id),st=P.el&&P.el.querySelector(".story");if(!im||!st)return;
    st.classList.add("has-img");st.insertAdjacentHTML("afterbegin",'<img loading="lazy" decoding="async" class="s-img" src="'+esc(im.u)+'" alt="" decoding="async">');
    const bar=st.querySelector(".s-bar");if(bar)bar.insertAdjacentHTML("beforebegin",'<p class="s-cr">'+esc(im.cr)+'</p>');};
})();
