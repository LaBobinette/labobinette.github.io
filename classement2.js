/* ===================== Mon classement : confort (v102) =====================
   Pour classer les films de toute une vie sans rien importer : exploration par époque, genre et pays,
   grands caractères, annulation de la dernière action, sauvegarde automatique visible. */
const RKU={stack:[],last:null,t:null};
(function(){
  const save0=rkSave;
  rkSave=function(){
    const cur=JSON.stringify(RK.items);
    if(RKU.last!==null&&RKU.last!==cur&&!RKU.undoing){RKU.stack.push(RKU.last);if(RKU.stack.length>30)RKU.stack.shift();}
    RKU.last=cur;RKU.undoing=false;
    save0.apply(this,arguments);
    rkSavedShow();
  };
  const view0=viewRank;
  viewRank=function(){
    if(RKU.last===null)RKU.last=JSON.stringify(RK.items);
    document.body.classList.toggle("rk-big",!!(S.prefs&&S.prefs.rkBig));
    view0.apply(this,arguments);
    const main=document.querySelector(".rk-main"),add=document.querySelector(".rk-cat");
    if(main&&add)add.insertAdjacentHTML("afterend",rkExploreHTML());
    const hero=document.querySelector(".rk-hero-in");
    if(hero)hero.insertAdjacentHTML("beforeend",'<div class="rk-comfort"><button class="mini rk-bigb" data-act="rk-big" aria-pressed="'+!!(S.prefs&&S.prefs.rkBig)+'">'+(S.prefs&&S.prefs.rkBig?"Taille normale":"Aa  Grands caractères")+'</button>'+
      '<button class="mini" data-act="rk-undo" id="rk-undo"'+(RKU.stack.length?'':' hidden')+'>↶ Annuler la dernière action</button><span class="rk-saved" id="rk-saved" aria-live="polite">'+(RK.maj?"Enregistré automatiquement":"")+'</span></div>');
  };
  ROUTES["mon-classement"]=()=>{RKG.bgi=RKG.bgi==null?Math.floor(Math.random()*60):RKG.bgi+1;viewRank();};
})();
window.addEventListener("hashchange",()=>{if(!location.hash.startsWith("#mon-classement"))document.body.classList.remove("rk-big");});
function rkSavedShow(){
  const e=document.getElementById("rk-saved");if(e){const d=new Date();e.textContent="Enregistré automatiquement à "+d.getHours()+" h "+String(d.getMinutes()).padStart(2,"0")+" ✓";e.classList.add("on");clearTimeout(RKU.t);RKU.t=setTimeout(()=>e.classList.remove("on"),2500);}
  const u=document.getElementById("rk-undo");if(u)u.hidden=!RKU.stack.length;
}
ACTS["rk-undo"]=()=>{
  if(!RKU.stack.length){toast("Rien à annuler");return;}
  const prev=RKU.stack.pop();
  try{RK.items=JSON.parse(prev);}catch(e){return;}
  RKU.undoing=true;RKU.last=null;rkSave();RKU.last=prev;
  toast("Dernière action annulée");if(location.hash==="#mon-classement")viewRank();
};
ACTS["rk-big"]=()=>{S.prefs.rkBig=!S.prefs.rkBig;save();viewRank();};
function rkExploreHTML(){
  const Y=new Date().getFullYear(),decs=[];for(let d=1920;d<=Y;d+=10)decs.push(d);
  const pays=["francais","hollywood","italien","japonais","britannique","allemand","espagnol","coreen","indien","scandinave","russe","africain","iranien","chinois","mexicain","bresilien","argentin"].filter(p=>PAYS_NOM[p]);
  const gen=(typeof RK_GENRES!=="undefined"?RK_GENRES:[]).slice(0,12);
  const ch=(k,v,l)=>'<button class="rk-ex-c" data-act="rk-sv-pre" data-k="'+k+'" data-v="'+esc(String(v))+'">'+esc(l)+'</button>';
  return '<section class="rk-ex"><h2>Retrouver les films de ta vie</h2><p>Choisis une époque, un genre ou un pays : les films défilent un par un, tu réponds « vu », « pas vu » ou « à voir ». Rien n’est perdu, et tu peux toujours annuler.</p>'+
    '<p class="rk-ex-l">Par époque</p><div class="rk-ex-g">'+decs.map(d=>ch("dec",d,"Années "+d)).join("")+'</div>'+
    (gen.length?'<p class="rk-ex-l">Par genre</p><div class="rk-ex-g">'+gen.map(g=>ch("g",g,g)).join("")+'</div>':'')+
    '<p class="rk-ex-l">Par pays</p><div class="rk-ex-g">'+pays.map(p=>ch("p",p,PAYS_NOM[p])).join("")+'</div>'+
    '<div class="row"><button class="btn primary" data-act="rk-sv-pre" data-k="m" data-v="pop">Les films les plus célèbres</button><button class="btn" data-act="rk-focus">Chercher un titre</button></div></section>';
}
ACTS["rk-sv-pre"]=el=>{
  if(!RKG.sv)RKG.sv=rkSvNew();const G=RKG.sv,k=el.dataset.k,v=el.dataset.v;
  G.f.dec="";G.f.p="";G.f.g="";if(k==="m")G.f.m=v;else{G.f[k]=v;if(G.f.m==="cin")G.f.m="toi";}
  ACTS["rk-sv"]();
};
