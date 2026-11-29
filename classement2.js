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
    const pl=rkPileHTML();if(main&&pl)main.insertAdjacentHTML("afterbegin",pl);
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
/* v107 : section « À placer » en haut de Mon classement (la pile RK.sv.pile, dernier film vu en premier) */
function rkPileHTML(){
  const P=RK.sv.pile.filter(x=>rkHas(x)<0&&!rkSkipHas(x)),Z=rkSkipHTML();if(!P.length)return Z;
  return '<section class="rk-pile" id="rk-pile" aria-label="Films à placer"><div class="rk-pile-h"><h2>À placer <b>'+P.length+'</b></h2><button class="btn primary" data-act="sv-pile">Placer maintenant</button></div>'+
    '<ul class="rk-pile-l">'+P.slice(0,8).map(x=>'<li><span>'+esc(x.t)+(x.a?' <small>'+x.a+'</small>':'')+'</span><button class="mini" data-act="rk-pile-one" data-k="'+esc(x.k)+'">Placer</button><button class="mini" data-act="rk-pile-skip" data-k="'+esc(x.k)+'" title="Vu, mais je ne veux pas le classer">Ne pas classer</button></li>').join("")+'</ul>'+
    (P.length>8?'<p class="note">… et '+(P.length-8)+' autre'+(P.length-8>1?'s':'')+' dans la pile.</p>':'')+Z+'</section>';
}
/* v108 : films « vus, sans classer » (RK.sv.skip), ligne discrète sous « À placer » ; « Revoir » déplie la liste */
function rkSkipHTML(){
  const Z=RK.sv.skip.filter(x=>rkHas(x)<0);if(!Z.length)return "";const open=!!RKG.skipOpen;
  return '<div class="rk-skip" id="rk-skip"><p class="note"><span>'+Z.length+' vu'+(Z.length>1?'s':'')+' sans classement</span> <button class="mini" data-act="rk-skip-t" aria-expanded="'+open+'">'+(open?'Masquer':'Revoir')+'</button></p>'+
    (open?'<ul class="rk-pile-l">'+Z.map(x=>'<li><span>'+esc(x.t)+(x.a?' <small>'+x.a+'</small>':'')+'</span><button class="mini" data-act="rk-skip-back" data-k="'+esc(x.k)+'">Remettre à placer</button></li>').join("")+'</ul>':'')+'</div>';
}
ACTS["rk-pile-skip"]=el=>{
  const P=RK.sv.pile,i=P.findIndex(p=>p.k===el.dataset.k);if(i<0)return;
  rkSkipAdd(P[i]);rkSvSave();toast("Vu, pas classé");viewRank();
};
ACTS["rk-skip-t"]=()=>{RKG.skipOpen=!RKG.skipOpen;viewRank();};
ACTS["rk-skip-back"]=el=>{
  const x=rkSkipDel(el.dataset.k);if(!x)return;
  if(!RK.sv.pile.some(p=>p.k===x.k))RK.sv.pile.unshift(x);
  rkSvSave();toast("« "+x.t+" » est remis dans ta pile");viewRank();
};
ACTS["rk-pile-one"]=el=>{
  const P=RK.sv.pile,i=P.findIndex(p=>p.k===el.dataset.k);if(i<0)return;
  const x=P.splice(i,1)[0];rkSvSave();rkSvStartIns(x,"pile");
};
(function(){
  const close0=rkClose;
  rkClose=function(){
    const was=RKG.modal==="seen";
    close0.apply(this,arguments);
    if(was&&!RKG.modal&&location.hash.startsWith("#mon-classement"))viewRank();
  };
})();
ACTS["rk-sv-pre"]=el=>{
  if(!RKG.sv)RKG.sv=rkSvNew();const G=RKG.sv,k=el.dataset.k,v=el.dataset.v;
  G.f.dec="";G.f.p="";G.f.g="";if(k==="m")G.f.m=v;else{G.f[k]=v;if(G.f.m==="cin")G.f.m="toi";}
  ACTS["rk-sv"]();
};
