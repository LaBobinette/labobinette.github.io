/* ===================== Bienvenue (v123) =====================
   Fenêtre qui présente le site en quelques lignes, pour qu'on comprenne tout de suite à quoi il sert.
   - S'ouvre une seule fois par compte, juste après la première connexion (CX_JUST posé par connexion.js) ;
     S.prefs.bienv=1 suit le compte (fusion dans core.js), donc elle ne revient pas sur un autre appareil.
   - Toujours accessible par #bienvenue (lien « Découvrir le site » de l'accueil). */
const BV_IC={
  journal:'<path d="M6 3h11a2 2 0 0 1 2 2v16l-4-2-4 2-4-2-3 2V5a2 2 0 0 1 2-2Z"/><path d="M8 8h8M8 12h6"/>',
  soir:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  seances:'<path d="M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z"/><path d="M14 7v12" stroke-dasharray="2 2.5"/>',
  jeux:'<rect x="3" y="7" width="18" height="11" rx="4"/><path d="M8 11v3M6.5 12.5h3M15.5 12h.01M18 13.5h.01"/>',
  club:'<path d="M3 20V8l9-5 9 5v12"/><path d="M8 20v-6h8v6"/>',
  amis:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3 3 0 0 1 0 6M18 14c2 .7 3 2.8 3 6"/>'
};
const BV_LIST=[
  ["journal","Ton journal de films","Note ce que tu regardes, garde tes coups de cœur et ta liste de films à voir.","#journal"],
  ["soir","Que regarder ce soir ?","Dis ton humeur, ton temps et tes plateformes : on te propose un film.","#filmdusoir"],
  ["seances","Les séances près de chez toi","Les programmes des cinémas de Lille et d’Aix, relevés chaque matin.","#cinemas"],
  ["jeux","Des jeux de cinéma","Le film mystère du jour, vrai ou faux, répliques, et des cartes de films à collectionner.","#jouer"],
  ["club","Le Ciné-club","Une petite séance par jour pour découvrir l’histoire du cinéma, de 1895 à aujourd’hui.","#cineclub"],
  ["amis","Avec tes amis","Vois ce qu’ils ont aimé, écris-leur et échangez vos cartes.","#amis"]
];
function bvIcon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+BV_IC[k]+'</svg>';}
function bvClose(){
  const m=document.getElementById("bv-modal");if(!m)return;
  m.remove();document.body.classList.remove("bv-on");
  document.removeEventListener("keydown",bvKey);
  if(BV_PREV&&BV_PREV.focus)try{BV_PREV.focus({preventScroll:true});}catch(e){}
  if(location.hash==="#bienvenue")location.hash="";
}
let BV_PREV=null;
function bvKey(e){if(e.key==="Escape")bvClose();}
function bvOpen(){
  if(document.getElementById("bv-modal"))return;
  if(typeof S!=="undefined"&&S&&S.prefs&&!S.prefs.bienv){S.prefs.bienv=1;try{save();}catch(e){}}
  BV_PREV=document.activeElement;
  const first=typeof ME!=="undefined"&&ME&&ME.name?String(ME.name).split(/\s+/)[0]:"";
  const m=document.createElement("div");m.id="bv-modal";m.className="bv-wrap";
  m.innerHTML='<div class="bv-back" data-act="bv-close"></div>'+
    '<div class="bv-box" role="dialog" aria-modal="true" aria-labelledby="bv-t">'+
      '<div class="bv-hero"><button type="button" class="bv-x" data-act="bv-close" aria-label="Fermer">✕</button>'+
        '<p class="bv-eye">Bienvenue dans la salle</p><h2 id="bv-t">'+(first?esc(first)+", voici":"Voici")+' la Bobine du jour</h2>'+
        '<p class="bv-lede">Un carnet pour tes films, des idées pour ce soir et des jeux de cinéma, au même endroit.</p></div>'+
      '<ul class="bv-list">'+BV_LIST.map(x=>'<li><a href="'+x[3]+'" data-act="bv-go"><span class="bv-ic">'+bvIcon(x[0])+'</span><span><b>'+x[1]+'</b><small>'+x[2]+'</small></span></a></li>').join("")+'</ul>'+
      '<p class="bv-note">Tu utilises Letterboxd ? Tu pourras y relier ton compte plus tard. Ce n’est pas obligatoire : tout marche sans.</p>'+
      '<div class="bv-btns"><button type="button" class="btn primary" data-act="bv-log">Noter mon premier film</button><button type="button" class="btn ghost" data-act="bv-close">Visiter le site</button></div>'+
    '</div>';
  document.body.appendChild(m);document.body.classList.add("bv-on");
  document.addEventListener("keydown",bvKey);
  setTimeout(()=>{const b=m.querySelector(".bv-btns .primary");if(b)b.focus({preventScroll:true});},50);
}
ACTS["bv-close"]=()=>bvClose();
ACTS["bv-go"]=(el,ev)=>{const h=el.getAttribute("href");if(ev&&ev.preventDefault)ev.preventDefault();const m=document.getElementById("bv-modal");if(m){m.remove();document.body.classList.remove("bv-on");document.removeEventListener("keydown",bvKey);}location.hash=h.slice(1);};
ACTS["bv-log"]=()=>{const m=document.getElementById("bv-modal");if(m){m.remove();document.body.classList.remove("bv-on");document.removeEventListener("keydown",bvKey);}if(ACTS["lb-log"])ACTS["lb-log"]();};
ROUTES.bienvenue=()=>{if(ROUTES[""])ROUTES[""]();bvOpen();};
/* juste après la première connexion : on attend que le compte soit chargé (S.prefs.bienv d'un autre appareil) */
function bvAfterSignIn(n){
  n=n||0;
  if(typeof dbRef!=="undefined"&&!dbRef&&n<30){setTimeout(()=>bvAfterSignIn(n+1),400);return;}
  if(S.prefs&&S.prefs.bienv)return;
  if(document.getElementById("cx-sheet")||document.body.classList.contains("mnav-on")){if(n<60){setTimeout(()=>bvAfterSignIn(n+1),800);}return;}
  bvOpen();
}
