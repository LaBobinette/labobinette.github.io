"use strict";
/* ===================== Partage par lien, carte « Mon année », recommandations (v110) =====================
   S5 : shareEnc / shareDec (lien #partage=<données>, sans serveur), viewPartage (lecture seule), boutons « Partager par lien ».
   S6 : monAnneeCanvas(annee) : image PNG 1080 x 1350 du bilan de l'année.
   S7 : recoJournal(n) : recommandations locales d'après le journal (sans IA).
   Préfixe des noms internes : pt / pt-. Données reçues par l'adresse : jamais d'HTML, validation stricte, titres lus dans nos propres bases. */
const PT={tmIx:null,tmSrc:null,soirIx:null,soirSrc:null,plusIx:null,plusSrc:null,view:null,waited:"",cv:null,cy:""};
const PT_MAX=1800,PT_TOKEN_KEY=/^[a-z0-9][a-z0-9-]{0,118}$/,PT_TOKEN_TM=/^_[0-9a-z]{1,7}$/;

/* ---------- encodage compact ---------- */
function ptB64(s){
  const b=new TextEncoder().encode(s);let bin="";
  for(let i=0;i<b.length;i+=4096)bin+=String.fromCharCode.apply(null,b.subarray(i,i+4096));
  return btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function ptUnB64(s){
  if(!/^[A-Za-z0-9_-]{1,4000}$/.test(s))return null;
  try{
    let t=s.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";
    const bin=atob(t),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    return new TextDecoder("utf-8",{fatal:true}).decode(u);
  }catch(e){return null;}
}
/* o={n:titre, i:[id TMDB (nombre) | clé de fiche (texte)], r:[notes sur 5] facultatif} → chaîne ; shareEnc.last={kept,total} */
function shareEnc(o){
  const title=String((o&&o.n)||"").replace(/[|\u0000-\u001f]/g," ").trim().slice(0,60);
  const ids=((o&&o.i)||[]).slice(0,200),notes=o&&Array.isArray(o.r)?o.r:null;
  const toks=ids.map(x=>typeof x==="number"?"_"+Math.round(x).toString(36):String(x));
  const nt=notes?ids.map((x,i)=>Math.max(0,Math.min(500,Math.round((+notes[i]||0)*100))).toString(36)):null;
  const build=k=>ptB64("1|"+title+"|"+toks.slice(0,k).join(",")+"|"+(nt?nt.slice(0,k).join(","):"")+"|"+ids.length);
  let k=toks.length,s=build(k);
  while(k>0&&s.length>PT_MAX){k=s.length>PT_MAX*1.5?Math.floor(k*0.7):k-1;s=build(k);}
  shareEnc.last={kept:k,total:ids.length};
  return s;
}
/* chaîne → {n,items:[{tm|k,r}],total} ou null (validation stricte) */
function shareDec(s){
  const t=ptUnB64(String(s||""));if(!t)return null;
  const p=t.split("|");if(p.length<3||p[0]!=="1")return null;
  const n=p[1].replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,80);
  const toks=p[2]?p[2].split(","):[],nt=p[3]?p[3].split(","):[];
  if(toks.length>200)return null;
  const items=[];
  toks.forEach((x,i)=>{
    const o={};
    if(PT_TOKEN_TM.test(x)){const v=parseInt(x.slice(1),36);if(!(v>0&&v<=9999999))return;o.tm=v;}
    else if(PT_TOKEN_KEY.test(x)){if(typeof filmById!=="function"||!filmById(x))return;o.k=x;}
    else return;
    if(/^[0-9a-z]{1,3}$/.test(nt[i]||"")){const v=parseInt(nt[i],36);if(v>=0&&v<=500)o.r=v/100;}
    items.push(o);
  });
  const total=Math.max(items.length,Math.min(2000,parseInt(p[4],10)||0));
  return {n:n||"Liste partagée",items:items,total:total};
}

/* ---------- retrouver un film à partir d'un identifiant ---------- */
function ptTmIx(){
  if(PT.tmIx&&PT.tmSrc===TMDB)return PT.tmIx;
  const m={};Object.keys(TMDB||{}).forEach(k=>{const t=TMDB[k];if(t&&+t.id>0&&!m[+t.id])m[+t.id]=k;});
  PT.tmIx=m;PT.tmSrc=TMDB;return m;
}
function ptSoirIx(){
  if(typeof SOIR==="undefined"||!SOIR||!Array.isArray(SOIR.f))return {};
  if(PT.soirIx&&PT.soirSrc===SOIR)return PT.soirIx;
  const m={};SOIR.f.forEach(f=>{if(f&&+f.tm>0)m[+f.tm]=f;});PT.soirIx=m;PT.soirSrc=SOIR;return m;
}
function ptPlusIx(){
  if(typeof PLUS==="undefined"||!PLUS||!Array.isArray(PLUS.f))return {};
  if(PT.plusIx&&PT.plusSrc===PLUS)return PT.plusIx;
  const m={};PLUS.f.forEach(x=>{if(x&&+x[0]>0)m[+x[0]]=x;});PT.plusIx=m;PT.plusSrc=PLUS;return m;
}
function ptRes(it){
  let f=null;const tm=it.tm||0;
  if(it.k)f=filmById(it.k);
  if(!f&&tm){const fid=ptTmIx()[tm];if(fid)f=filmById(fid);}
  if(f){const T=TMDB[f.id];return {t:f.t,a:f.a,fid:f.id,tm:(T&&T.id)||tm,img:posterImg(f.id),r:it.r};}
  const s=tm?ptSoirIx()[tm]:null;
  if(s)return {t:s.t,a:+s.a||0,tm:tm,img:ptAffTm(tm),r:it.r};
  const x=tm?ptPlusIx()[tm]:null;
  if(x)return {t:String(x[1]||""),a:+x[4]||0,tm:tm,img:ptAffTm(tm),r:it.r};
  return {t:"",a:0,tm:tm,img:ptAffTm(tm),r:it.r};
}
function ptAffTm(tm){try{return tm&&typeof rkAffTm==="function"?rkAffTm(tm):null;}catch(e){return null;}}
/* identifiant partageable d'un film local : id TMDB (nombre) si connu, sinon clé de fiche, sinon null */
function ptId(x){
  let f=x.fid?filmById(x.fid):null;
  if(!f&&x.t)f=findFilmByTitle(x.t,x.a);
  if(f){const T=TMDB[f.id];if(T&&+T.id>0)return +T.id;return PT_TOKEN_KEY.test(f.id)?f.id:null;}
  if(+x.tm>0)return +x.tm;
  try{const s=typeof jSoirFind==="function"?jSoirFind(x.t,x.a):null;if(s&&+s.tm>0)return +s.tm;}catch(e){}
  try{const r=typeof rkFind==="function"?rkFind(x.t,x.a):null;if(r&&+r.tm>0)return +r.tm;}catch(e){}
  return null;
}

/* ---------- adresse de partage ---------- */
function ptLocal(){return /^(localhost|127\.|\[::1\])/.test(location.hostname);}
function ptPrivate(){
  if(window.BOBINE_PUBLIC||ptLocal())return false;
  return true;
}
function ptBase(){
  let top=true;try{top=window===window.top;}catch(e){top=false;}
  if(!window.BOBINE_PUBLIC&&!ptLocal()&&!top)return "https://claude.ai/artifact/JWEsGxk5M3BQvzUUHeU3rd";
  return location.origin+location.pathname;
}
function ptLinkFor(title,items,withNotes){
  const ids=[],notes=[];let skipped=0;
  items.forEach(x=>{const id=ptId(x);if(id==null){skipped++;return;}ids.push(id);notes.push(x.n);});
  const s=shareEnc({n:title,i:ids,r:withNotes?notes:null}),last=shareEnc.last;
  return {url:ptBase()+"#partage="+s,kept:last.kept,total:ids.length,skipped:skipped};
}
function ptPanel(el,res,label){
  const host=(el&&(el.closest(".rk-share")||el.closest(".row")))||(el&&el.parentNode);if(!host||!host.parentNode)return;
  const old=host.parentNode.querySelector(".pt-pane");if(old)old.remove();
  const p=document.createElement("div");p.className="pt-pane";p.setAttribute("role","status");
  const msg=[];
  if(res.kept<res.total)msg.push("Le lien contient les "+res.kept+" premiers films sur "+res.total+" (l’adresse a une longueur limitée).");
  if(res.skipped)msg.push(res.skipped+" film"+(res.skipped>1?"s":"")+" sans identifiant connu "+(res.skipped>1?"ne sont":"n’est")+" pas inclus.");
  if(ptPrivate())msg.push("Le lien ne s’ouvre que pour les personnes qui ont accès au site.");
  p.innerHTML='<label class="note" for="pt-url">'+esc(label||"Lien de partage")+'</label><input id="pt-url" class="pt-url" readonly value="'+esc(res.url)+'">'+(msg.length?'<p class="note">'+msg.map(esc).join(" ")+'</p>':"");
  host.parentNode.insertBefore(p,host.nextSibling);
  const inp=p.querySelector("input");
  const sel=()=>{try{inp.focus();inp.select();}catch(e){}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(res.url).then(()=>toast("Lien copié"),()=>{sel();toast("Lien sélectionné : copie-le");});
  else{sel();toast("Lien sélectionné : copie-le");}
}
ACTS["pt-lst"]=el=>{
  const l=jLists().find(x=>x.id===el.dataset.id);if(!l)return;
  if(!l.items.length){toast("La liste est vide");return;}
  ptPanel(el,ptLinkFor(l.nom,l.items.map(x=>({t:x.t,a:x.a})),false),"Lien de cette liste");
};
ACTS["pt-rk"]=el=>{
  if(!RK.items.length){toast("Ton classement est vide");return;}
  const top=RK.items.slice(0,50);
  const res=ptLinkFor(RK.title||"Mes films préférés",top.map(x=>({t:x.t,a:x.a,fid:x.fid,tm:x.tm,n:x.n})),true);
  if(RK.items.length>50)res.cutTop=true;
  ptPanel(el,res,"Lien de ton top "+Math.min(50,RK.items.length));
};

/* ---------- page « liste reçue » ---------- */
function ptWhen(hash){
  if(PT.waited===hash)return;PT.waited=hash;
  const need=()=>(typeof SOIR!=="undefined"&&!SOIR)||(typeof PLUS!=="undefined"&&!PLUS);
  if(!need())return;
  try{if(typeof loadSoir==="function")loadSoir();if(typeof rkLoadPlus==="function")rkLoadPlus();}catch(e){}
  let n=0;const iv=setInterval(()=>{n++;if(!need()||n>40){clearInterval(iv);if(location.hash===hash&&typeof softRoute==="function")softRoute();}},300);
}
function ptPoster(r){
  if(r.fid){const f=filmById(r.fid);if(f)return poster(f);}
  const href=r.tm?"https://www.themoviedb.org/movie/"+(+r.tm):"#listes",ext=r.tm?' target="_blank" rel="noopener"':"";
  return '<a class="poster'+(r.img?" real":"")+'" href="'+href+'"'+ext+' style="'+grad("")+'" aria-label="'+esc(r.t||"Film")+'">'+(r.img?'<img loading="lazy" decoding="async" src="'+esc(r.img)+'" alt="" loading="lazy">':"")+'<span class="po-t">'+esc(r.t||"Film")+'</span><span class="po-y">'+(r.a||"")+'</span></a>';
}
function viewPartage(raw){
  setTab("journal");
  const d=shareDec(raw);
  if(!d){app().innerHTML=jTabs("l")+back("#listes","Mes listes")+'<div class="card"><p>Ce lien de partage est illisible ou incomplet. Demande-en un nouveau à la personne qui te l’a envoyé.</p></div>';return;}
  const rs=d.items.map(ptRes);
  if(rs.some(r=>!r.t))ptWhen(location.hash);
  PT.view={n:d.n,items:rs};
  const cut=d.total>d.items.length?" La liste a été raccourcie : "+d.items.length+" films sur "+d.total+".":"";
  app().innerHTML=jTabs("l")+back("#listes","Mes listes")+
    '<div class="section-h"><p class="eyebrow">Liste reçue par lien</p><h1>'+esc(d.n)+'</h1><p class="lede">'+rs.length+' film'+(rs.length>1?"s":"")+' · lecture seule.'+esc(cut)+'</p></div>'+
    (rs.length?'<div class="row pt-top"><button class="btn primary" data-act="pt-copy">Copier dans mes listes</button></div>':"")+
    (rs.length?'<ol class="lst-items pt-items">'+rs.map((r,i)=>'<li>'+ptPoster(r)+'<div class="li-tx"><span class="mono muted">'+(i+1)+'</span>'+
      (r.fid?'<a href="#film-'+esc(r.fid)+'"><em>'+esc(r.t)+'</em></a>':r.t?'<em>'+esc(r.t)+'</em>':'<a href="https://www.themoviedb.org/movie/'+(+r.tm)+'" target="_blank" rel="noopener">Film TMDB n° '+(+r.tm)+'</a>')+
      (r.a?' <span class="muted">'+(+r.a)+'</span>':'')+(r.r!=null?' <span class="mono muted">'+(+r.r).toFixed(2).replace(".",",")+'/5</span>':'')+'</div>'+
      '<div class="jb">'+(r.t?'<button class="mini" data-act="watch" data-t="'+esc(r.t)+'" data-a="'+(r.a||"")+'">Ajouter à mes À voir</button>':"")+'</div></li>').join("")+'</ol>':'<div class="card"><p>Cette liste ne contient aucun film reconnu.</p></div>');
}
ACTS["pt-copy"]=()=>{
  const v=PT.view;if(!v)return;
  const items=v.items.filter(r=>r.t).slice(0,200).map(r=>({t:r.t,a:r.a||null}));
  if(!items.length){toast("Aucun film reconnu à copier");return;}
  const l={id:jid(),nom:String(v.n).slice(0,80),desc:"Reçue par lien de partage",items:items,pub:false,maj:new Date().toISOString()};
  jLists().unshift(l);saveJournal();if(typeof syncProfile==="function")syncProfile();
  toast("Liste copiée dans tes listes");location.hash="liste-"+l.id;
};
PATTERNS.push({re:/^partage[=\/]([A-Za-z0-9_-]{1,4000})$/,fn:m=>viewPartage(m[1])});

/* ---------- S7 : recommandations d'après le journal ---------- */
function ptFilmOf(e){try{return (e.fid?filmById(e.fid):null)||findFilmByTitle(e.t,e.a)||null;}catch(_){return null;}}
function recoJournal(n){
  n=n||12;
  const E=(JOURNAL.entries||[]).filter(e=>e&&typeof e==="object"),liked=[],seenF=new Set(),seenT=new Set();
  E.forEach(e=>{
    const f=ptFilmOf(e);if(f)seenF.add(f.id);seenT.add(norm(e.t));
    if(f&&(+e.r>=4||e.like))liked.push({f:f,w:e.like?1.5:1});
  });
  if(!liked.length)return [];
  (JOURNAL.watch||[]).forEach(w=>{if(w&&w.t)seenT.add(norm(w.t));});
  const P={g:{},p:{},d:{},r:{}};let W=0;
  liked.forEach(o=>{const f=o.f;W+=o.w;
    if(f.g)P.g[f.g]=(P.g[f.g]||0)+o.w;if(f.p)P.p[f.p]=(P.p[f.p]||0)+o.w;
    if(f.a)P.d[Math.floor(f.a/10)]=(P.d[Math.floor(f.a/10)]||0)+o.w;if(f.r)P.r[f.r]=(P.r[f.r]||0)+o.w;});
  const sim=(a,b)=>(a.r&&a.r===b.r?3:0)+(a.g&&a.g===b.g?2:0)+(a.p&&a.p===b.p?1:0)+(a.a&&b.a&&Math.floor(a.a/10)===Math.floor(b.a/10)?1:0);
  const cands=[];
  FILMS.forEach(c=>{
    if(seenF.has(c.id)||seenT.has(norm(c.t)))return;
    const sc=2*(P.g[c.g]||0)/W+(P.p[c.p]||0)/W+(c.a?(P.d[Math.floor(c.a/10)]||0)/W:0)+3*Math.min(1,(P.r[c.r]||0)/2)+(c.leg?0.15:0);
    if(sc<=0)return;
    const top=liked.map(o=>({o:o,s:sim(c,o.f)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||b.o.w-a.o.w).slice(0,2).map(x=>x.o.f.t);
    cands.push({f:c,score:sc,why:top.length?"parce que tu as aimé "+top.map(t=>"« "+t+" »").join(" et "):"proche de tes goûts"});
  });
  cands.sort((a,b)=>b.score-a.score||(a.f.t<b.f.t?-1:1));
  const cnt={},out=[];
  for(const c of cands){const k=c.f.r||c.f.id;if((cnt[k]||0)>=2)continue;cnt[k]=(cnt[k]||0)+1;out.push(c);if(out.length>=n)break;}
  return out;
}
function ptRecoRow(){
  try{
    if((JOURNAL.entries||[]).filter(e=>e&&+e.r>0).length<5)return "";
    const L=recoJournal(12);if(L.length<3)return "";
    return '<section class="pt-reco" aria-label="Pour toi, d’après ton journal"><p class="eyebrow">Pour toi, d’après ton journal</p><div class="pt-reco-row" role="list">'+
      L.map(o=>'<div class="pt-rc" role="listitem">'+poster(o.f)+'<a class="pt-rt" href="#film-'+esc(o.f.id)+'">'+esc(o.f.t)+'</a><small>'+esc(o.why)+'</small><button class="mini" data-act="watch" data-t="'+esc(o.f.t)+'" data-a="'+(o.f.a||"")+'">+ À voir</button></div>').join("")+'</div></section>';
  }catch(e){console.warn("Pour toi",e);return "";}
}

/* ---------- S6 : carte « Mon année » ---------- */
function ptImg(u){
  return new Promise(res=>{
    if(!u)return res(null);
    const im=new Image();
    try{if(/^(https?:)?\/\//i.test(u)&&new URL(u,location.href).origin!==location.origin)im.crossOrigin="anonymous";}catch(e){}
    im.onload=()=>{try{const t=document.createElement("canvas");t.width=t.height=1;const x=t.getContext("2d");x.drawImage(im,0,0,1,1);x.getImageData(0,0,1,1);res(im);}catch(e){res(null);}};
    im.onerror=()=>res(null);
    setTimeout(()=>res(null),8000);
    im.src=u;
  });
}
function ptWrap(ctx,text,maxW,maxLines){
  const w=String(text).split(/\s+/),lines=[];let cur="";
  w.forEach(x=>{const t=cur?cur+" "+x:x;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=x;}else cur=t;});
  if(cur)lines.push(cur);
  if(maxLines&&lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].replace(/.{0,2}$/,"…");}
  return lines;
}
async function monAnneeCanvas(annee){
  const y=String(annee),E=(JOURNAL.entries||[]).filter(e=>e&&typeof e.date==="string"&&e.date.slice(0,4)===y);
  if(!E.length)return null;
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;}catch(e){}
  const cs=getComputedStyle(document.body),col=(n,d)=>(cs.getPropertyValue(n)||"").trim()||d;
  const C={bg:col("--bg","#0E1118"),surface:col("--surface","#161A23"),ink:col("--ink","#E8EAF0"),muted:col("--muted","#9AA2B3"),accent:col("--accent","#F0A73C"),on:col("--on-accent","#1C1204"),line:col("--line","#2A303E")};
  const ff=cs.fontFamily||"sans-serif";
  let min=0,sum=0,rated=0,like=0;
  E.forEach(e=>{
    if(typeof stDur==="function"){const d=stDur(e,typeof stFilm==="function"?stFilm(e):null);if(d>0)min+=d;}
    if(+e.r>0){rated++;sum+=+e.r;}if(e.like)like++;
  });
  const avg=rated?sum/rated:null,fav=typeof stYear==="function"?stYear(E,y).star:null;
  const seen=new Set(),top=E.slice().sort((a,b)=>(+b.r||0)-(+a.r||0)||(b.like?1:0)-(a.like?1:0)||(a.date<b.date?1:-1)).filter(e=>{const k=norm(e.t);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,9);
  const imgs=await Promise.all(top.map(e=>{let u=null;try{u=typeof jPosterUrl==="function"?jPosterUrl(e):null;}catch(_){}return ptImg(u);}));
  const W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;
  const x=c.getContext("2d");
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);
  x.fillStyle=C.accent;x.fillRect(0,0,W,16);
  x.textBaseline="alphabetic";x.textAlign="left";
  x.fillStyle=C.accent;x.font="700 26px "+ff;x.fillText("LA BOBINE DU JOUR",60,84);
  x.fillStyle=C.ink;x.font="700 64px "+ff;
  ptWrap(x,"Mon année "+y+" au cinéma",960,2).forEach((l,i)=>x.fillText(l,60,160+i*74));
  const cw=210,ch=315,gap=14,mx=60,my=310;
  for(let i=0;i<9;i++){
    const cx=mx+(i%3)*(cw+gap),cy=my+Math.floor(i/3)*(ch+gap),e=top[i],im=imgs[i];
    if(!e){x.fillStyle=C.surface;x.fillRect(cx,cy,cw,ch);continue;}
    if(im){
      const s=Math.max(cw/im.naturalWidth,ch/im.naturalHeight),dw=im.naturalWidth*s,dh=im.naturalHeight*s;
      x.save();x.beginPath();x.rect(cx,cy,cw,ch);x.clip();x.drawImage(im,cx+(cw-dw)/2,cy+(ch-dh)/2,dw,dh);x.restore();
    }else{
      x.fillStyle=C.surface;x.fillRect(cx,cy,cw,ch);x.strokeStyle=C.line;x.lineWidth=2;x.strokeRect(cx+1,cy+1,cw-2,ch-2);
      x.fillStyle=C.ink;x.font="700 24px "+ff;
      ptWrap(x,e.t,cw-30,5).forEach((l,j)=>x.fillText(l,cx+15,cy+50+j*30));
      if(e.a){x.fillStyle=C.muted;x.font="20px "+ff;x.fillText(String(e.a),cx+15,cy+ch-18);}
    }
  }
  const rx=758,rw=262;
  const stat=(yy,big,lab)=>{x.fillStyle=C.accent;x.font="700 72px "+ff;x.fillText(big,rx,yy);x.fillStyle=C.muted;x.font="24px "+ff;x.fillText(lab,rx,yy+34);};
  stat(380,String(E.length),E.length>1?"films vus":"film vu");
  stat(530,min>0?String(Math.round(min/60))+" h":"–",min>0?"de cinéma":"durée inconnue");
  stat(680,avg==null?"–":avg.toFixed(1).replace(".",","),"note moyenne");
  x.fillStyle=C.muted;x.font="24px "+ff;x.fillText("film préféré",rx,800);
  x.fillStyle=C.ink;x.font="700 34px "+ff;
  const fl=fav?ptWrap(x,fav.t,rw,4):["–"];fl.forEach((l,i)=>x.fillText(l,rx,846+i*42));
  if(fav){x.fillStyle=C.accent;x.font="700 28px "+ff;x.fillText(String(+fav.r).replace(".",",")+" / 5"+(fav.like?"  ♥":""),rx,846+fl.length*42+6);}
  x.fillStyle=C.muted;x.font="22px "+ff;x.fillText("Mes 9 films les mieux notés",60,H-62);
  x.textAlign="right";x.fillText("La Bobine du jour",W-60,H-62);
  return c;
}
function ptYearCard(E){
  const ys=typeof stYears==="function"?stYears(E):[];
  if(!ys.length)return "";
  const cur=ys.includes(G.ptY)?G.ptY:(ys.includes(G.stYear)?G.stYear:ys[0]);
  return '<section class="card pt-year" id="pt-year"><p class="eyebrow">Carte « Mon année »</p><p>Une image à partager avec ton bilan : films vus, heures, note moyenne, film préféré et tes 9 films les mieux notés.</p>'+
    '<div class="row"><label for="pt-ysel" class="sr">Année</label><select id="pt-ysel">'+ys.map(y=>'<option value="'+esc(y)+'"'+(y===cur?" selected":"")+'>'+esc(y)+'</option>').join("")+'</select><button class="btn primary" data-act="pt-year">Créer la carte</button></div><div id="pt-yout" aria-live="polite"></div></section>';
}
document.addEventListener("change",e=>{if(e.target&&e.target.id==="pt-ysel")G.ptY=e.target.value;});
ACTS["pt-year"]=async()=>{
  const s=document.getElementById("pt-ysel"),out=document.getElementById("pt-yout");if(!s||!out)return;
  const y=s.value;G.ptY=y;out.innerHTML='<p class="note">Création de la carte…</p>';
  try{
    const c=await monAnneeCanvas(y);
    if(!c){out.innerHTML='<p class="note">Aucun film dans le journal pour '+esc(y)+'.</p>';return;}
    PT.cv=c;PT.cy=y;c.className="pt-ycv";c.setAttribute("role","img");c.setAttribute("aria-label","Carte Mon année "+y+" au cinéma");
    out.innerHTML='<div class="row"><button class="btn" data-act="pt-ydl">Télécharger l’image (PNG)</button></div>';out.appendChild(c);
  }catch(e){console.warn("Carte année",e);out.innerHTML='<p class="note">Impossible de créer la carte ici.</p>';}
};
ACTS["pt-ydl"]=()=>{
  const c=PT.cv;if(!c)return;
  try{
    c.toBlob(b=>{
      if(!b){toast("Téléchargement impossible : fais un appui long sur l’image pour l’enregistrer");return;}
      const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="mon-annee-"+PT.cy+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);
    },"image/png");
  }catch(e){toast("Téléchargement impossible : fais un appui long sur l’image pour l’enregistrer");}
};
