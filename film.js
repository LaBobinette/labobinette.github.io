"use strict";
/* ===================== Fiches films, fonds illustrés, animations, photogrammes ===================== */
const ART={
  "burning":"flammes","the-host":"pluie","decision-to-leave":"brume","ran":"flammes","contes-lune":"brume","hana-bi":"etincelles","your-name":"etoiles","tombeau-lucioles":"lucioles","happy-together":"vagues","printemps-ete":"neige","ballon-blanc":"bulles","yeelen":"sable","atlantique":"vagues","carnets-voyage":"poussiere","whiplash":"etincelles","perfect-days":"feuilles","robot-sauvage":"feuilles","dune-2":"sable","killers-flower-moon":"fumee","mademoiselle":"pluie","epouses-concubines":"neige","dernier-train-busan":"fumee","la-chimera":"poussiere","the-substance":"etincelles",
  "portrait-jeune-fille":"flammes","chantons":"pluie","dents-de-la-mer":"vagues","shining":"neige","star-wars":"etoiles","odyssee-espace":"etoiles",
  "interstellar":"poussiere","dune":"sable","in-the-mood":"pluie","totoro":"feuilles","chihiro":"lucioles","la-la-land":"etoiles","amelie":"coeurs",
  "matrix":"code","fury-road":"flammes","lawrence":"sable","oppenheimer":"flammes","godzilla":"vagues","seigneur-anneaux":"lucioles","apocalypse-now":"flammes",
  "parasite":"pluie","blade-runner":"pluie","metropolis":"etincelles","dolce-vita":"bulles","retour-vers-le-futur":"eclairs","psychose":"pluie","rashomon":"pluie",
  "sept-samourais":"pluie","nostalgie-lumiere":"etoiles","premier-contact":"brume","labyrinthe-de-pan":"lucioles","alien":"etoiles","eeaao":"confettis",
  "grand-budapest":"neige","drunk":"bulles","sans-filtre":"vagues","timbuktu":"sable","touki-bouki":"sable","lecon-de-piano":"vagues","no":"confettis",
  "cours-lola":"eclairs","fitzcarraldo":"feuilles","tigre-et-dragon":"feuilles","taxi-driver":"fumee","get-out":"brume","spider-verse":"confettis","rrr":"flammes",
  "sholay":"sable","stalker":"brume","cuirasse-potemkine":"fumee","anatomie-chute":"neige","moonlight":"vagues","mommy":"confettis","playtime":"pluie",
  "drive-my-car":"neige","septieme-sceau":"brume","casablanca":"fumee","vertigo":"brume","citizen-kane":"neige","voyage-tokyo":"feuilles","pather-panchali":"pluie",
  "enfants-du-ciel":"poussiere","une-separation":"poussiere","gout-cerise":"poussiere","festen":"bulles","vie-des-autres":"neige","trainspotting":"confettis",
  "sacre-graal":"brume","old-boy":"pluie","memories-of-murder":"pluie","adieu-ma-concubine":"etincelles","cite-de-dieu":"poussiere","roma":"vagues",
  "intouchables":"confettis","grande-vadrouille":"neige","quatre-cents-coups":"vagues","a-bout-de-souffle":"fumee","cleo":"etincelles","regle-du-jeu":"feuilles",
  "enfants-du-paradis":"etincelles","pulp-fiction":"confettis","persepolis":"brume","jeanne-dielman":"brume","femme-fantastique":"poussiere","dans-ses-yeux":"pluie"
};
const TITLE_ART={"barbie":"coeurs","titanic":"neige","reine des neiges":"neige","jurassic park":"feuilles","harry potter a l ecole des sorciers":"etincelles","roi lion":"sable",
  "avatar":"lucioles","gravity":"etoiles","dark knight":"pluie","inception":"poussiere","whiplash":"etincelles","her":"coeurs","ligne verte":"lucioles","joker":"confettis",
  "seven":"pluie","fight club":"fumee","mulholland drive":"brume","la haine":"fumee","le grand bleu":"vagues","jaws":"vagues","love actually":"neige","grease":"etincelles",
  "le mepris":"vagues","paris texas":"poussiere","pierrot le fou":"flammes","volver":"feuilles","ponyo sur la falaise":"vagues","princesse mononoke":"feuilles"};
const ART_LABEL={flammes:"Flammes",pluie:"Pluie",neige:"Neige",etoiles:"Étoiles",poussiere:"Poussière d’étoiles",sable:"Sable",lucioles:"Lucioles",coeurs:"Cœurs",
  confettis:"Confettis",code:"Code vert",vagues:"Vagues",bulles:"Bulles",feuilles:"Feuilles",etincelles:"Étincelles",eclairs:"Éclairs",brume:"Brume",fumee:"Fumée"};
Object.assign(TITLE_ART,{"star wars":"etoiles","l empire contre attaque":"etoiles","le retour du jedi":"etoiles","seigneur des anneaux":"lucioles","hobbit":"lucioles","harry potter":"etincelles",
  "monde de nemo":"bulles","petite sirene":"bulles","forme de l eau":"bulles","vie aquatique":"bulles","e t l extra terrestre":"etoiles","rencontres du troisieme type":"etoiles","alien":"etoiles",
  "revenant":"neige","fargo":"neige","edward aux mains d argent":"neige","jour d apres":"neige","reine des neiges":"neige","mon voisin totoro":"feuilles","into the wild":"feuilles",
  "dunkerque":"vagues","odyssee de pi":"vagues","moana":"vagues","vaiana":"vagues","mad max":"sable","dune":"sable","prince d egypte":"sable","blade runner":"pluie","singin in the rain":"pluie",
  "ghost":"coeurs","pretty woman":"coeurs","500 jours ensemble":"coeurs","coup de foudre a notting hill":"coeurs","la haut":"confettis","vice versa":"confettis","toy story":"confettis",
  "coco":"etincelles","fantasia":"etincelles","belle et la bete":"etincelles","cendrillon":"etincelles","ratatouille":"etincelles","retour vers le futur":"eclairs","frankenstein":"eclairs",
  "backdraft":"flammes","hunger games":"flammes","pierrot le fou":"flammes","matrix":"code","tron":"code","wall e":"poussiere","gravity":"etoiles","the dark knight":"pluie","batman":"pluie",
  "les oiseaux":"feuilles","le pianiste":"neige","la liste de schindler":"neige","shining":"neige","jurassic park":"feuilles","jurassic world":"feuilles","king kong":"feuilles","godzilla":"vagues"});
Object.keys(TITLE_ART).forEach(k=>{const n=norm(k);if(n&&n!==k){TITLE_ART[n]=TITLE_ART[k];delete TITLE_ART[k];}});
function artFor(fid,title){
  if(fid&&ART[fid])return ART[fid];
  const n=norm(title||"");if(!n)return null;
  if(TITLE_ART[n])return TITLE_ART[n];
  const k=Object.keys(TITLE_ART).filter(k=>n.startsWith(k+" ")||n===k).sort((a,b)=>b.length-a.length)[0];
  return k?TITLE_ART[k]:null;
}
const REDUCED=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- moteur de particules ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const FX={
  flammes:{rate:70,c:["#FFD27A","#FFB347","#FF7A2F","#E8452C"],spawn:(W,H)=>({x:rnd(0,W),y:H+10,vx:rnd(-15,15),vy:rnd(-160,-60),r:rnd(8,22),life:rnd(1,2.2)}),
    draw:(c,p,k)=>{const t=p.age/p.life,r=p.r*(1-t*.7);const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,k[Math.min(3,Math.floor(t*4))]);g.addColorStop(1,"rgba(255,90,30,0)");c.globalAlpha=(1-t)*.85;c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,r,0,7);c.fill();},comp:"lighter"},
  pluie:{rate:0,c:["200,215,240"],custom:(c,W,H,t,k,o)=>{
    /* pluie en profondeur : 4 plans (loin = fin, lent, pâle ; près = long, rapide, net), vent qui varie, brume au sol, ronds dans l’eau et éclaboussures */
    const dt=Math.min(.05,Math.max(0,t-(o.lt||0)));o.lt=t;
    const col=o.tint||k[0];
    if(!o.d||o.W!==W||o.H!==H){o.W=W;o.H=H;o.d=[];o.s=[];o.rp=[];}
    const want=Math.round(Math.min(1200,Math.min(700,W*H/1100)*(o.dens||1)));
    const mk=top=>{const z=Math.pow(Math.random(),1.5)*.95+.05;return {z:z,x:rnd(-W*.25,W*1.02),y:top?rnd(-H*.25,-10):rnd(-H*.2,H),v:520+z*1150,l:7+z*36,g:H*(.6+z*.4)+rnd(-10,10)};};
    while(o.d.length<want)o.d.push(mk(false));
    if(o.d.length>want)o.d.length=want;
    const wind=.13+.07*Math.sin(t*.35)+.03*Math.sin(t*1.7);
    const fg=c.createLinearGradient(0,H*.5,0,H);fg.addColorStop(0,"rgba("+col+",0)");fg.addColorStop(1,"rgba("+col+",.08)");c.fillStyle=fg;c.fillRect(0,H*.5,W,H*.5);
    const B=[[],[],[],[]];
    for(const d of o.d){
      d.y+=d.v*dt;d.x+=d.v*wind*dt;
      if(d.y>d.g){
        if(d.z>.4&&d.y<H+20){
          if(o.rp.length<140)o.rp.push({x:d.x,y:d.y,a:0,T:.35+d.z*.3,R:4+d.z*13,z:d.z});
          const n=d.z>.8?3:d.z>.6?2:1;
          for(let i=0;i<n&&o.s.length<240;i++)o.s.push({x:d.x,y:d.y-1,vx:rnd(-80,80)+d.v*wind*.15,vy:-rnd(90,230)*d.z,a:0,T:rnd(.16,.34),r:.5+d.z*.9});
        }
        Object.assign(d,mk(true));
      }
      B[Math.min(3,Math.floor(d.z*4))].push(d);
    }
    c.lineCap="round";
    B.forEach((b,i)=>{if(!b.length)return;const z=(i+.5)/4;c.strokeStyle="rgba("+col+","+(.09+z*.42).toFixed(3)+")";c.lineWidth=.45+z*1.35;c.beginPath();for(const d of b){c.moveTo(d.x-d.l*wind,d.y-d.l);c.lineTo(d.x,d.y);}c.stroke();});
    c.lineWidth=.8;
    for(let i=o.rp.length-1;i>=0;i--){const r=o.rp[i];r.a+=dt;const q=r.a/r.T;if(q>=1){o.rp.splice(i,1);continue;}const R=r.R*Math.sqrt(q)+1;c.strokeStyle="rgba("+col+","+(.4*(1-q)*r.z).toFixed(3)+")";c.beginPath();c.ellipse(r.x,r.y,R,R*.26,0,0,7);c.stroke();}
    for(let i=o.s.length-1;i>=0;i--){const s=o.s[i];s.a+=dt;if(s.a>s.T){o.s.splice(i,1);continue;}s.vy+=1100*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;c.fillStyle="rgba("+col+","+(.65*(1-s.a/s.T)).toFixed(3)+")";c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill();}
  }},
  neige:{rate:45,c:["rgba(255,255,255,.9)"],spawn:W=>({x:rnd(0,W),y:-10,vx:rnd(-20,20),vy:rnd(30,80),r:rnd(1.5,4.5),life:20,ph:rnd(0,6)}),
    upd:(p,dt)=>{p.x+=Math.sin(p.age*1.5+p.ph)*20*dt;},draw:(c,p,k)=>{c.fillStyle=k[0];c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}},
  etoiles:{rate:90,c:["#FFFFFF","#CFE3FF","#FFE9B8"],spawn:(W,H)=>{const a=rnd(0,6.28),s=rnd(40,120);return {x:W/2,y:H/2,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:rnd(.6,2),life:4,acc:1.9,col:pick([0,1,2])};},
    upd:(p,dt,o)=>{p.vx*=1+o.acc*dt;p.vy*=1+o.acc*dt;},draw:(c,p,k)=>{c.strokeStyle=k[p.col];c.globalAlpha=Math.min(1,p.age*1.5);c.lineWidth=p.r;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);c.stroke();}},
  poussiere:{rate:50,c:["#FFE7B0","#FFFFFF","#C9D8FF"],spawn:(W,H)=>({x:rnd(0,W),y:rnd(0,H),vx:rnd(-8,8),vy:rnd(-8,8),r:rnd(.6,2.2),life:rnd(2,5),col:pick([0,1,2])}),
    draw:(c,p,k)=>{const t=p.age/p.life;c.globalAlpha=Math.sin(t*3.14);c.fillStyle=k[p.col];c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();},comp:"lighter"},
  sable:{rate:120,c:["rgba(232,196,140,.7)","rgba(210,160,100,.6)"],spawn:(W,H)=>({x:-20,y:rnd(0,H),vx:rnd(250,450),vy:rnd(-20,40),r:rnd(.8,2.4),life:4,col:pick([0,1])}),
    draw:(c,p,k)=>{c.fillStyle=k[p.col];c.fillRect(p.x,p.y,p.r*3,p.r);}},
  lucioles:{rate:18,c:["#FFF3A8","#D9FF9C"],spawn:(W,H)=>({x:rnd(0,W),y:rnd(H*.2,H),vx:rnd(-20,20),vy:rnd(-25,5),r:rnd(1.5,3.5),life:rnd(3,6),col:pick([0,1]),ph:rnd(0,6)}),
    upd:(p,dt)=>{p.vx+=Math.sin(p.age*2+p.ph)*12*dt;},draw:(c,p,k)=>{const t=p.age/p.life;c.globalAlpha=Math.sin(t*3.14)*(.6+.4*Math.sin(p.age*6+p.ph));c.shadowBlur=14;c.shadowColor=k[p.col];c.fillStyle=k[p.col];c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();c.shadowBlur=0;},comp:"lighter"},
  coeurs:{rate:16,c:["#FF6B8B","#FFB3C6","#FF3D6E"],spawn:(W,H)=>({x:rnd(0,W),y:H+20,vx:rnd(-15,15),vy:rnd(-110,-60),r:rnd(14,30),life:rnd(3,5),col:pick([0,1,2]),ph:rnd(0,6)}),
    upd:(p,dt)=>{p.x+=Math.sin(p.age*2+p.ph)*25*dt;},draw:(c,p,k)=>{c.globalAlpha=1-p.age/p.life;c.fillStyle=k[p.col];c.font=p.r+"px serif";c.fillText("♥",p.x,p.y);}},
  confettis:{rate:60,c:["#F6C063","#FF6B8B","#5DC48B","#6AA9FF","#C78BFF"],spawn:W=>({x:rnd(0,W),y:-20,vx:rnd(-40,40),vy:rnd(80,200),r:rnd(5,10),life:8,col:Math.floor(rnd(0,5)),rot:rnd(0,6),vr:rnd(-6,6)}),
    upd:(p,dt)=>{p.rot+=p.vr*dt;},draw:(c,p,k)=>{c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle=k[p.col];c.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);c.restore();}},
  code:{rate:40,c:["#7CFF9B","#2FBF5B"],spawn:W=>({x:Math.floor(rnd(0,W)/16)*16,y:-20,vx:0,vy:rnd(120,260),r:16,life:6,ch:"01ｱｲｳｴｵｶｷｸ"[Math.floor(rnd(0,13))]}),
    draw:(c,p,k)=>{c.fillStyle=k[p.age%0.4<0.2?0:1];c.font="15px monospace";c.fillText(p.ch,p.x,p.y);},comp:"lighter"},
  bulles:{rate:22,c:["rgba(210,235,255,.7)"],spawn:(W,H)=>({x:rnd(0,W),y:H+10,vx:rnd(-10,10),vy:rnd(-90,-40),r:rnd(3,12),life:8,ph:rnd(0,6)}),
    upd:(p,dt)=>{p.x+=Math.sin(p.age*3+p.ph)*15*dt;},draw:(c,p,k)=>{c.strokeStyle=k[0];c.lineWidth=1.2;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.stroke();}},
  feuilles:{rate:14,c:["#E59A3C","#C9643A","#9DB65A","#E8C468"],spawn:W=>({x:rnd(0,W),y:-20,vx:rnd(-30,30),vy:rnd(40,90),r:rnd(6,11),life:12,col:Math.floor(rnd(0,4)),rot:rnd(0,6),vr:rnd(-2,2),ph:rnd(0,6)}),
    upd:(p,dt)=>{p.rot+=p.vr*dt;p.x+=Math.sin(p.age*1.6+p.ph)*40*dt;},draw:(c,p,k)=>{c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle=k[p.col];c.beginPath();c.ellipse(0,0,p.r,p.r/2.4,0,0,7);c.fill();c.restore();}},
  etincelles:{rate:55,c:["#FFE08A","#FFC24A","#FFFFFF"],spawn:(W,H)=>({x:rnd(W*.1,W*.9),y:H+5,vx:rnd(-90,90),vy:rnd(-380,-200),r:rnd(1,2.5),life:rnd(1,2),col:pick([0,1,2]),grav:260}),
    upd:(p,dt)=>{p.vy+=p.grav*dt;},draw:(c,p,k)=>{c.globalAlpha=1-p.age/p.life;c.strokeStyle=k[p.col];c.lineWidth=p.r;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);c.stroke();},comp:"lighter"},
  brume:{rate:3,c:["rgba(255,255,255,.07)"],spawn:(W,H)=>({x:rnd(-100,W),y:rnd(0,H),vx:rnd(8,25),vy:rnd(-4,4),r:rnd(90,200),life:rnd(8,14)}),
    draw:(c,p,k)=>{const t=p.age/p.life;c.globalAlpha=Math.sin(t*3.14);const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,k[0]);g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}},
  fumee:{rate:8,c:["rgba(210,210,220,.12)"],spawn:(W,H)=>({x:rnd(0,W),y:H+40,vx:rnd(-10,10),vy:rnd(-50,-20),r:rnd(40,90),life:rnd(5,9)}),
    upd:(p,dt)=>{p.r+=8*dt;},draw:(c,p,k)=>{c.globalAlpha=Math.sin(p.age/p.life*3.14);const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);g.addColorStop(0,k[0]);g.addColorStop(1,"rgba(200,200,210,0)");c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}},
  vagues:{rate:0,c:["rgba(120,190,230,.35)","rgba(70,140,200,.3)","rgba(180,225,245,.25)"],custom:(c,W,H,t,k,o)=>{
    for(let i=0;i<3;i++){c.fillStyle=k[i];c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12){c.lineTo(x,H*(.72+i*.08)+Math.sin(x/(70+i*30)+t*(1.2+i*.4))*(10+i*4));}c.lineTo(W,H);c.closePath();c.fill();}
    if(o.fin){const fx=((t*90)%(W+200))-100,fy=H*.7+Math.sin(t*1.2)*6;c.fillStyle="rgba(40,50,60,.85)";c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+26,fy-48);c.lineTo(fx+46,fy);c.closePath();c.fill();}}},
  eclairs:{rate:0,c:["rgba(200,220,255,.9)"],custom:(c,W,H,t,k,o)=>{
    if(!o.next||t>o.next){o.flash=1;o.next=t+rnd(.8,2);o.bolt=[];let x=rnd(W*.2,W*.8),y=0;while(y<H*.8){o.bolt.push([x,y]);x+=rnd(-40,40);y+=rnd(20,50);}}
    if(o.flash>0){c.fillStyle="rgba(220,230,255,"+(o.flash*.35)+")";c.fillRect(0,0,W,H);c.strokeStyle=k[0];c.lineWidth=3;c.globalAlpha=o.flash;c.beginPath();o.bolt.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.globalAlpha=1;o.flash-=.06;}}}
};
function startFx(cv,type,opt){
  const def=FX[type];if(!def||!cv)return ()=>{};
  opt=Object.assign({dens:1,dur:0},opt||{});
  const ctx=cv.getContext("2d"),dpr=Math.min(window.devicePixelRatio||1,2),parts=[],state={fin:opt.fin,dens:opt.dens,tint:opt.tint};
  let W=0,H=0,raf=0,last=performance.now(),t0=last,acc=0,alive=true;
  const resize=()=>{const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=Math.max(1,W*dpr);cv.height=Math.max(1,H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);};
  resize();window.addEventListener("resize",resize);
  const frame=now=>{
    if(!alive)return;
    const dt=Math.min(.05,(now-last)/1000);last=now;const el=(now-t0)/1000;
    let fade=1;
    if(opt.dur){const rest=opt.dur/1000-el;if(rest<=0){stop();return;}fade=Math.min(1,rest/.7,el/.25);}
    ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation=def.comp||"source-over";
    if(def.custom){ctx.globalAlpha=fade;def.custom(ctx,W,H,el,def.c,state);}
    else{
      acc+=def.rate*opt.dens*dt*(opt.dur?Math.max(0,1-el/(opt.dur/1000)*1.1):1);
      while(acc>=1&&parts.length<600){acc--;const p=def.spawn(W,H);p.age=0;parts.push(p);}
      for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(def.upd)def.upd(p,dt,p);
        if(p.age>p.life||p.y<-300||p.y>H+300||p.x<-300||p.x>W+300){parts.splice(i,1);continue;}
        ctx.save();ctx.globalAlpha=1;def.draw(ctx,p,def.c);ctx.restore();}
      if(fade<1){ctx.globalCompositeOperation="destination-in";ctx.fillStyle="rgba(0,0,0,"+fade+")";ctx.fillRect(0,0,W,H);}
    }
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
    raf=requestAnimationFrame(frame);
  };
  function stop(){alive=false;cancelAnimationFrame(raf);window.removeEventListener("resize",resize);if(opt.onEnd)opt.onEnd();}
  if(REDUCED&&!opt.force){frame(performance.now());alive=false;return ()=>{};}
  raf=requestAnimationFrame(frame);
  return stop;
}
/* animation propre au film, jouée à l’enregistrement */
function playFilmFx(fid,title,liked){
  const type=artFor(fid,title)||(liked?"coeurs":null);
  if(!type||REDUCED)return false;
  const wrap=document.createElement("div");wrap.className="fxwrap";
  wrap.innerHTML='<canvas></canvas><span class="fxcap">'+esc(plain(title))+'</span>';
  document.body.appendChild(wrap);
  startFx(wrap.querySelector("canvas"),type,{dens:1.7,dur:3600,fin:fid==="dents-de-la-mer",force:true,onEnd:()=>wrap.remove()});
  return true;
}

/* ---------- fond d’ambiance des fiches : image du film en fondu sur toute la page, couleurs et animation du film ---------- */
const FILM_THEME={
  "in-the-mood":{base:"#1E0508",glow:"rgba(255,170,90,.34)",tint:"rgba(150,18,34,.30)",accent:"#E8B54A",rain:"255,208,165",fx2:"fumee",dens:.75,gx:"82%"},
  "chungking-express":{base:"#071210",glow:"rgba(80,220,170,.20)",tint:"rgba(230,170,40,.10)"},
  "blade-runner":{base:"#050A12",glow:"rgba(0,200,230,.24)",tint:"rgba(210,40,150,.12)",rain:"170,222,255"},
  "parasite":{base:"#080C0A",glow:"rgba(140,170,130,.16)",rain:"190,205,195"},
  "chantons":{base:"#08101F",glow:"rgba(255,220,140,.22)",rain:"215,228,255"},
  "parapluies-cherbourg":{base:"#120A1E",glow:"rgba(255,120,170,.22)",tint:"rgba(60,110,220,.12)",rain:"220,215,255"},
  "la-la-land":{base:"#0C0A24",glow:"rgba(170,120,255,.26)",tint:"rgba(255,190,90,.06)"},
  "amelie":{base:"#130A05",glow:"rgba(255,180,70,.24)",tint:"rgba(40,100,40,.14)"},
  "dune":{base:"#1C1106",glow:"rgba(240,170,80,.28)"},
  "shining":{base:"#0A0E15",glow:"rgba(205,222,255,.18)",tint:"rgba(160,20,20,.08)"},
  "matrix":{base:"#020805",glow:"rgba(60,255,120,.14)"},
  "portrait-jeune-fille":{base:"#120806",glow:"rgba(255,150,70,.30)"}
};
const AMB_FX=["pluie","neige","lucioles","poussiere","brume","feuilles","fumee","sable","coeurs","bulles","flammes","code"];
function filmAmbience(key,img,art,cat){
  const th=FILM_THEME[key]||{},c=CATS[cat]||CATS.coulisses,b=document.body;
  const el=document.createElement("div");el.className="filmamb";el.setAttribute("aria-hidden","true");
  el.innerHTML=(img?'<img decoding="async" class="am-img" src="'+img+'" alt=""><img decoding="async" class="am-top" src="'+img+'" alt="">':'')+'<canvas class="am-fx"></canvas>'+(th.fx2?'<canvas class="am-fx am-fx2"></canvas>':'');
  const vars={"--amb-base":th.base||"color-mix(in srgb,"+c.c1+" 38%,#07080C)","--amb-glow":th.glow||"color-mix(in srgb,"+c.c2+" 40%,transparent)","--amb-tint":th.tint||"transparent","--amb-gx":th.gx||"75%"};
  if(th.accent)vars["--accent"]=th.accent;
  Object.keys(vars).forEach(k=>b.style.setProperty(k,vars[k]));
  b.classList.add("filmmode");b.appendChild(el);
  const stops=[];
  if(AMB_FX.includes(art))stops.push(startFx(el.querySelector(".am-fx"),art,{dens:th.dens||.5,tint:th.rain}));
  if(th.fx2)stops.push(startFx(el.querySelector(".am-fx2"),th.fx2,{dens:.7}));
  STOPPERS.push(()=>{stops.forEach(f=>{try{f();}catch(e){}});el.remove();b.classList.remove("filmmode");Object.keys(vars).forEach(k=>b.style.removeProperty(k));});
}

/* ---------- photogrammes du domaine public ---------- */
const PHOTOS=[
  {id:"voyage-lune",file:"img/voyage-lune.jpg",t:"Le Voyage dans la Lune",a:1902,r:"Georges Méliès",src:"https://commons.wikimedia.org/wiki/File:A_Trip_to_the_Moon_(Le_Voyage_dans_la_Lune).jpg"},
  {id:"nosferatu",file:"img/nosferatu.jpg",t:"Nosferatu le vampire",a:1922,r:"F. W. Murnau",src:"https://commons.wikimedia.org/wiki/File:Max_Schreck_as_Count_Orlok_in_Nosferatu_%E2%80%93_Eine_Symphonie_des_Grauens_(1922).jpg"},
  {id:"caligari",file:"img/caligari.jpg",t:"Le Cabinet du docteur Caligari",a:1920,r:"Robert Wiene",src:"https://commons.wikimedia.org/wiki/File:Publicity_still_for_The_Cabinet_of_Dr._Caligari_(1920)_03.jpg"},
  {id:"potemkine",file:"img/potemkine.jpg",t:"Le Cuirassé Potemkine",a:1925,r:"Sergueï Eisenstein",fid:"cuirasse-potemkine",src:"https://commons.wikimedia.org/wiki/File:Odessastepsbaby.jpg"},
  {id:"golem",file:"img/golem.jpg",t:"Le Golem",a:1920,r:"Paul Wegener et Carl Boese",src:"https://commons.wikimedia.org/wiki/File:The_Golem_(1920)_-_1.jpg"},
  {id:"intolerance",file:"img/intolerance.jpg",t:"Intolérance",a:1916,r:"D. W. Griffith",src:"https://commons.wikimedia.org/wiki/File:Intolerance_(1916)_-_Night_Battle_for_Babylon.jpg"},
  {id:"vol-grand-rapide",file:"img/vol-grand-rapide.jpg",t:"Le Vol du grand rapide",a:1903,r:"Edwin S. Porter",src:"https://commons.wikimedia.org/wiki/File:The-Great-Train-Robbery-1903.jpg"},
  {id:"fantomas",file:"img/fantomas.jpg",t:"Fantômas",a:1913,r:"Louis Feuillade",src:"https://commons.wikimedia.org/wiki/File:Fant%C3%B4mas_-_Louis_Feuillade_(1913).jpg"}
];
const SILENT_DECOYS=["Metropolis","Le Kid","Le Mécano de la General","La Passion de Jeanne d’Arc","L’Homme à la caméra","Les Vampires","L’Arroseur arrosé","Monte là-dessus !","Naissance d’une nation","Les Lumières de la ville"];
function photoFor(fid){return PHOTOS.find(p=>p.fid===fid)||null;}
const IMGS={};let ASSETS=null,imgConfirm=null;
function userImg(fid){const d=IMGS[fid];return d&&d.asset?blobUrl(d.asset):null;}
function imgFor(fid){const u=userImg(fid);if(u)return {file:u,own:true};const p=photoFor(fid);if(p)return {file:p.file,src:p.src};const t=TMDB[fid];return t&&t.b?{file:t.b,tmdb:t.id}:null;}
function posterImg(fid){const u=userImg(fid);if(u)return u;const t=TMDB[fid];if(t&&t.p)return t.p;const p=photoFor(fid);return p?p.file:null;}
function tmdbNote(id){return '<p class="note">Images : <a href="https://www.themoviedb.org/movie/'+id+'" target="_blank" rel="noopener">TMDB</a></p>';}
DBREADY.push(db=>{
  try{db.collection("images").onSnapshot(snap=>{
    Object.keys(IMGS).forEach(k=>delete IMGS[k]);
    snap.docs.forEach(d=>{IMGS[d.id]=d.data();});
    if(/^#(film-|films|jeu-photogramme)/.test(location.hash)&&!(G.ph&&!G.ph.over&&location.hash==="#jeu-photogramme"))softRoute();
  },e=>console.warn("Images",e));}catch(e){console.warn(e);}
});
async function connectAssets(){
  ASSETS=await BACKEND.cap("assets");
  if(ASSETS&&/^#film-/.test(location.hash))softRoute();
}
function shrinkImage(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{
      const max=1800,sc=Math.min(1,max/Math.max(im.width,im.height)),w=Math.round(im.width*sc),h=Math.round(im.height*sc);
      const cv=document.createElement("canvas");cv.width=w;cv.height=h;cv.getContext("2d").drawImage(im,0,0,w,h);
      URL.revokeObjectURL(url);
      cv.toBlob(b=>b?res({blob:b,w:w,h:h}):rej(new Error("conversion")),"image/jpeg",0.86);
    };
    im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("lecture"));};
    im.src=url;
  });
}
async function uploadFilmImage(fid,file){
  const msg=document.getElementById("img-msg");
  const say=t=>{if(msg)msg.textContent=t;};
  if(!ASSETS||!DB||!CANEDIT){say("L’ajout d’images n’est possible que sur claude.ai, pour la personne qui gère le site.");return;}
  if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)){say("Choisis une image JPEG, PNG, WebP ou GIF.");return;}
  let sm=null;
  try{sm=await cropImage(file,{title:"Recadrer l’image du film",ratios:[{l:"Paysage 16:9",r:16/9},{l:"Affiche 2:3",r:2/3},{l:"Carré",r:1},{l:"Image entière",r:0}],max:1800});}
  catch(e){say("Impossible de lire cette image.");return;}
  if(!sm){say("Ajout annulé.");return;}
  try{
    say("Envoi…");
    const up=await ASSETS.upload(sm.blob,{type:"image/jpeg"});
    const old=IMGS[fid]&&IMGS[fid].asset;
    await DB.doc("images/"+fid).set({asset:up.id,w:sm.w,h:sm.h,maj:todayStr()});
    IMGS[fid]={asset:up.id,w:sm.w,h:sm.h};
    if(old&&old!==up.id)ASSETS.delete(old).catch(()=>{});
    toast("Image ajoutée");route();
  }catch(e){
    console.warn(e);
    const c=e&&e.code;
    say(c==="too_large"?"Image trop lourde, même après réduction.":c==="quota_or_state"?"L’espace de stockage du site est plein.":c==="rate_limited"?"Trop d’envois d’un coup : réessaie dans un instant.":"L’envoi n’a pas abouti. Réessaie.");
  }
}
async function removeFilmImage(fid){
  const d=IMGS[fid];if(!d||!ASSETS||!DB)return;
  try{await DB.doc("images/"+fid).delete();delete IMGS[fid];await ASSETS.delete(d.asset).catch(()=>{});toast("Image retirée");}
  catch(e){toast("Impossible de retirer l’image pour l’instant.");}
  imgConfirm=null;route();
}
ACTS["img-pick"]=el=>{const inp=document.getElementById("img-file");if(inp){inp.value="";inp.click();}};
ACTS["img-del"]=el=>{const fid=el.dataset.id;if(imgConfirm!==fid){imgConfirm=fid;route();return;}removeFilmImage(fid);};
CHANGES.push(e=>{const inp=e.target.closest("#img-file");if(inp&&inp.files[0])uploadFilmImage(inp.dataset.id,inp.files[0]);});

/* ---------- affiche générée ---------- */
function poster(f,big){
  const im=posterImg(f.id),art=ART[f.id],real=!!(TMDB[f.id]&&TMDB[f.id].p&&!userImg(f.id))||!!(typeof apxImg==="function"&&apxImg(f.id,342));/* v115 */
  return '<a class="poster'+(big?" big":"")+(real?" real":"")+'" href="#film-'+f.id+'" style="'+grad(f.p)+'" aria-label="'+esc(f.t)+'">'+
    (im?'<img'+(big?'':' loading="lazy"')+' decoding="async" src="'+im+'" alt="">':'<span class="po-motif">'+(art?esc(ART_LABEL[art]):"")+'</span>')+
    '<span class="po-t">'+esc(f.t)+'</span><span class="po-y">'+f.a+'</span></a>';
}

/* ---------- fiche film ---------- */
function journalFor(f){if(!G.relinked&&typeof jRelink==="function"&&FILMS.length&&typeof JOURNAL!=="undefined"&&JOURNAL.entries.length){G.relinked=1;if(jRelink())saveJournal();}return (typeof JOURNAL!=="undefined"?JOURNAL.entries:[]).filter(e=>e.fid===f.id||(norm(e.t)===norm(f.t)&&(!e.a||e.a===f.a)));}
/* sf : une partie de la fiche qui plante ne doit pas empêcher d'afficher le reste (erreur gardée dans la console) */
function sf(fn,d){try{return fn();}catch(e){console.warn("Fiche film",e);return d;}}
function viewFilm(id){
  setTab("journal");
  const f=filmById(id);
  if(!f){location.hash="films";return;}
  const art=ART[f.id]||"brume",ph=imgFor(f.id),cin=CINEASTES.find(c=>norm(f.r).includes(norm(c.nom))),mine=sf(()=>journalFor(f),[]);
  const stories=COURTS.filter(s=>(s.voir&&norm(s.voir).includes(norm(f.t)))||s.slides.some(x=>norm(x).includes(norm(f.t))&&norm(f.t).length>5));
  const cycles=CYCLES.filter(c=>c.films.some(x=>norm(x.t)===norm(f.t)));
  const prog=PROG.find(d=>norm(d.film.titre).includes(norm(f.t)));
  const avg=mine.filter(e=>e.r).length?(mine.filter(e=>e.r).reduce((s,e)=>s+e.r,0)/mine.filter(e=>e.r).length):0;
  app().innerHTML=
    '<section class="filmhero" style="'+grad(f.p)+'">'+(ph?'<img decoding="async" fetchpriority="high" class="fh-img" src="'+ph.file+'" alt="">':'')+'<canvas class="fh-fx" aria-hidden="true"></canvas><div class="fh-shade"></div>'+
    '<div class="fh-in">'+poster(f,true)+'<div class="fh-txt"><span class="chip">'+esc(paysNom(f.p))+' · '+esc(f.g)+'</span><h1>'+esc(f.t)+'</h1>'+(f.vo&&f.vo!==f.t?'<p class="fh-vo">'+esc(f.vo)+'</p>':'')+
    '<p class="mono">'+f.a+' · '+(cin?'<a href="#cineaste-'+cin.id+'">'+esc(f.r)+'</a>':esc(f.r))+' · '+Math.floor(f.d/60)+' h '+pad(f.d%60)+'</p>'+
    (mine.length?'<p class="fh-mine">'+stars(avg)+' · vu '+mine.length+' fois'+(mine.some(e=>e.like)?' · <span class="heart">♥</span>':'')+'</p>':'')+
    '<div class="row"><button class="btn primary" data-act="film-log" data-id="'+f.id+'">'+(mine.length?"Noter à nouveau":"J’ai vu ce film")+'</button>'+watchBtn(f.t,f.a)+(DB?'<button class="mini light" data-act="film-share" data-id="'+f.id+'">Envoyer à un ami</button>':'')+(typeof apxBtn==="function"?apxBtn(f.id,{tm:TMDB[f.id]&&TMDB[f.id].id,t:f.t,a:f.a,has:!!posterImg(f.id)}):'')+/* v115 : Changer l’affiche */
    (ART[f.id]?'<button class="mini light" data-act="film-fx" data-id="'+f.id+'">Revoir l’animation · '+esc(ART_LABEL[art])+'</button>':'')+'</div></div></div></section>'+
    (ph&&ph.src?'<p class="note">Image : domaine public, <a href="'+ph.src+'" target="_blank" rel="noopener">Wikimedia Commons</a></p>':TMDB[f.id]&&!userImg(f.id)?tmdbNote(TMDB[f.id].id):'')+
    (ASSETS&&DB&&CANEDIT?'<section class="card imgcard"><div class="row" style="justify-content:space-between"><div><p class="eyebrow">Image du film</p><p class="muted" style="font-size:.92rem">'+(userImg(f.id)?"Tu as ajouté une image à ce film.":"Ajoute une image de ton choix : elle servira de fond, d’affiche et d’indice dans le photogramme.")+'</p></div>'+
      '<div class="row"><button class="btn" data-act="img-pick">'+(userImg(f.id)?"Changer l’image":"Ajouter une image")+'</button>'+(userImg(f.id)?'<button class="btn '+(imgConfirm===f.id?"danger":"ghost")+'" data-act="img-del" data-id="'+f.id+'">'+(imgConfirm===f.id?"Confirmer le retrait":"Retirer")+'</button>':'')+'</div></div>'+
      '<input id="img-file" data-id="'+f.id+'" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="sr" tabindex="-1"><p class="note" id="img-msg">Tu es responsable des droits des images que tu ajoutes. Elles sont visibles par les personnes qui ont accès à ton site.</p></section>':'')+
    (typeof dispoCard==="function"?sf(()=>dispoCard(dispoFilm(f),f.t),''):'')+(typeof critCard==="function"?sf(()=>critCard(f),''):'')+(typeof boCardHTML==="function"?sf(()=>boCardHTML(f.id),''):'')+'<div class="grid2"><section class="card"><p class="eyebrow">L’histoire</p><p>'+fmt(f.i[0])+'</p></section><section class="card ticket"><p class="eyebrow">Le savais-tu ?</p><p>'+fmt(f.i[1])+'</p></section></div>'+
    (mine.length?'<section class="card"><p class="eyebrow">Ton journal</p><ul class="clean">'+mine.map(e=>'<li>'+(e.date?frDate(e.date):"Date inconnue")+' · '+stars(e.r)+(e.like?' <span class="heart">♥</span>':'')+(e.c?'<br><span class="muted">'+esc(e.c)+'</span>':'')+'</li>').join("")+'</ul></section>':'')+
    ((prog||cin||cycles.length||stories.length)?'<section class="card"><p class="eyebrow">Dans le Ciné-club</p><div class="row">'+
      (prog?'<a class="btn" href="#jour-'+prog.j+'">Séance n°'+pad(prog.j)+'</a>':'')+(cin?'<a class="btn" href="#cineaste-'+cin.id+'">Fiche : '+esc(cin.nom)+'</a>':'')+
      cycles.map(c=>'<a class="btn" href="#cycle-'+c.id+'">Cycle : '+esc(c.titre)+'</a>').join("")+'</div>'+
      (stories.length?'<div class="shorts">'+stories.slice(0,4).map(shortCard).join("")+'</div>':'')+'</section>':'')+
    '<div class="row"><a class="back" href="#films">← Tous les films</a></div>';
  const th=FILM_THEME[f.id]||{};
  const stop=sf(()=>startFx(app().querySelector(".fh-fx"),art,{dens:ph?.5:.8,fin:f.id==="dents-de-la-mer",tint:th.rain}),null);
  if(stop)STOPPERS.push(stop);
  sf(()=>filmAmbience(f.id,ph&&ph.file,art,f.p));
}
ACTS["film-log"]=el=>{const f=filmById(el.dataset.id);if(!f)return;jPrefill={t:f.t,a:f.a};location.hash="journal";};
ACTS["film-fx"]=el=>{const f=filmById(el.dataset.id);if(f)playFilmFx(f.id,f.t);};

/* ---------- tous les films ---------- */
let filmsSort="titre",filmsQ="",filmsPays="",filmsVu="",filmsReal="",filmsDec="",filmsNote=0,filmsGenre="";
function wPoster(w){
  const u=typeof affP==="function"?affP(jslug(w.t,w.a)):null;
  return '<a class="poster'+(u?" real":"")+'" href="#journal-avoir" style="'+grad(hashKey(norm(w.t)||"film"))+'" aria-label="'+esc(w.t)+'">'+(u?'<img loading="lazy" decoding="async" src="'+u+'" alt="" loading="lazy">':'')+'<span class="po-motif">À voir</span><span class="po-t">'+esc(w.t)+'</span><span class="po-y">'+(w.a||"")+'</span></a>';
}
function genreOk(g,k){const x=GENRES.find(y=>y[0]===k);return !x||x[2](g);}
function filmItems(){
  const J=typeof JOURNAL!=="undefined"?JOURNAL:{entries:[],watch:[]};
  const wset=new Set(J.watch.map(w=>norm(w.t))),byF={},byT={};
  J.entries.forEach(e=>{if(e.fid)(byF[e.fid]=byF[e.fid]||[]).push(e);else{const k=norm(e.t);(byT[k]=byT[k]||[]).push(e);}});
  const info=es=>{const r=es.filter(e=>e.r);return {n:es.length,like:es.some(e=>e.like),r:r.length?r.reduce((x,e)=>x+e.r,0)/r.length:0,last:es.reduce((m,e)=>(e.date||"")>m?e.date:m,"")};};
  const items=FILMS.map(f=>Object.assign({fid:f.id,t:f.t,vo:f.vo||"",al:(f.al||[]).join(" "),a:f.a,real:f.r||"",p:f.p,g:f.g||"",html:poster(f),w:wset.has(norm(f.t))},
    info((byF[f.id]||[]).concat((byT[norm(f.t)]||[]).filter(e=>!e.a||e.a===f.a)))));
  const tset=new Set(items.map(i=>norm(i.t)));
  jFilmsHorsBase().forEach(x=>{if(findFilmByTitle(x.t,x.a))return;tset.add(norm(x.t));
    items.push(Object.assign({t:x.t,vo:"",a:x.a||0,real:"",p:"",html:jPoster(x),w:wset.has(norm(x.t))},info(jEntriesBySlug(x.slug))));});
  J.watch.forEach(w=>{const k=norm(w.t);if(tset.has(k))return;tset.add(k);items.push({t:w.t,vo:"",a:w.a||0,real:"",p:"",html:wPoster(w),w:true,n:0,like:false,r:0,last:""});});
  return items;
}
function filmCell(i){
  const meta=i.n?(i.r?stars(Math.round(i.r*2)/2):'')+(i.like?'<span class="heart" aria-label="Coup de cœur">♥</span>':''):i.w?'<span class="mono muted">à voir</span>':'';
  return '<div class="po-wrap'+(i.n?" seen":"")+'">'+i.html+(i.n?'<span class="po-seen">Vu</span>':'')+(meta?'<div class="po-meta">'+meta+'</div>':'')+'</div>';
}
function viewFilms(){
  setTab("journal");
  const all=filmItems(),q=norm(filmsQ);
  const cnt={tous:all.length,vus:all.filter(i=>i.n).length,coeurs:all.filter(i=>i.like).length,avoir:all.filter(i=>i.w).length};
  const list=all.filter(i=>(!q||fuzzy(i.t+" "+i.real+" "+i.vo+" "+(i.al||""),q))&&(!filmsPays||i.p===filmsPays)&&(!filmsReal||i.real===filmsReal)&&
    (!filmsDec||(i.a&&Math.floor(i.a/10)*10===+filmsDec))&&(!filmsGenre||(i.g&&genreOk(i.g,filmsGenre)))&&(!filmsNote||i.r>=filmsNote)&&
    (filmsVu==="vus"?i.n:filmsVu==="coeurs"?i.like:filmsVu==="avoir"?i.w:filmsVu==="nonvus"?!i.n:true));
  const by={titre:(a,b)=>a.t.localeCompare(b.t,"fr"),annee:(a,b)=>(a.a||9999)-(b.a||9999),recent:(a,b)=>(b.a||0)-(a.a||0),
    note:(a,b)=>b.r-a.r||a.t.localeCompare(b.t,"fr"),vu:(a,b)=>(b.last||"").localeCompare(a.last||"")||a.t.localeCompare(b.t,"fr")};
  list.sort(by[filmsSort]||by.titre);
  const chip=(v,l,n)=>'<button data-act="films-vu" data-v="'+v+'" aria-pressed="'+(filmsVu===v)+'">'+l+(n!=null?'<span>'+n+'</span>':'')+'</button>';
  const opt=(v,l,cur)=>'<option value="'+esc(String(v))+'"'+(String(cur)===String(v)?" selected":"")+'>'+esc(l)+'</option>';
  const reals=Array.from(new Set(FILMS.map(f=>f.r).filter(Boolean))).sort((a,b)=>a.localeCompare(b,"fr"));
  if(filmsReal&&!reals.includes(filmsReal))reals.unshift(filmsReal);
  const decs=Array.from(new Set(all.filter(i=>i.a).map(i=>Math.floor(i.a/10)*10))).sort((a,b)=>a-b);
  const pays=PAYS.filter(k=>FILMS.some(f=>f.p===k));
  const active=filmsVu||filmsReal||filmsDec||filmsNote||filmsPays||filmsQ||filmsGenre;
  const extra=all.length-FILMS.length;
  app().innerHTML=jTabs("f")+pageHead("Films","Tous les films",FILMS.length+" films du site avec fiche et anecdotes"+(extra>0?", plus "+extra+" de ton journal. Affiches ajoutées chaque jour (titres transmis au propriétaire).":"."))+
    '<div class="filters fl-vu" role="group" aria-label="Afficher">'+chip("","Tous",cnt.tous)+chip("vus","Vus",cnt.vus)+chip("coeurs","Coups de cœur",cnt.coeurs)+chip("avoir","À voir",cnt.avoir)+chip("nonvus","Pas encore vus")+'</div>'+
    '<div class="formgrid films-f"><div class="formrow wide"><label for="fq">Chercher</label><input id="fq" value="'+esc(filmsQ)+'" placeholder="Titre ou cinéaste…"></div>'+
    '<div class="formrow"><label for="fr">Cinéaste</label><select id="fr">'+opt("","Tous",filmsReal)+reals.map(r=>opt(r,r,filmsReal)).join("")+'</select></div>'+
    '<div class="formrow"><label for="fd">Décennie</label><select id="fd">'+opt("","Toutes",filmsDec)+decs.map(d=>opt(d,"Années "+d,filmsDec)).join("")+'</select></div>'+
    '<div class="formrow"><label for="fg">Genre</label><select id="fg">'+opt("","Tous",filmsGenre)+GENRES.map(g=>opt(g[0],g[1],filmsGenre)).join("")+'</select></div>'+
    '<div class="formrow"><label for="fp">Pays</label><select id="fp">'+opt("","Tous",filmsPays)+pays.map(k=>opt(k,paysNom(k),filmsPays)).join("")+'</select></div>'+
    '<div class="formrow"><label for="fn">Ma note</label><select id="fn">'+opt(0,"Toutes",filmsNote)+opt(5,"★★★★★",filmsNote)+opt(4,"4 ★ et plus",filmsNote)+opt(3,"3 ★ et plus",filmsNote)+opt(2,"2 ★ et plus",filmsNote)+'</select></div>'+
    '<div class="formrow"><label for="fs">Trier</label><select id="fs">'+opt("titre","Titre",filmsSort)+opt("annee","Plus anciens",filmsSort)+opt("recent","Plus récents",filmsSort)+opt("note","Ma note",filmsSort)+opt("vu","Vus récemment",filmsSort)+'</select></div></div>'+
    (filmsVu==="coeurs"&&typeof bibCoeursToggle==="function"?bibCoeursToggle():'')+
    '<div class="row fl-res"><span class="mono muted">'+list.length+' film'+(list.length>1?"s":"")+'</span>'+(active?'<button class="mini" data-act="films-reset">Effacer les filtres</button>':'')+'</div>'+
    (list.length&&filmsVu==="coeurs"&&typeof bibCoeursHTML==="function"&&bibCoeursView()==="etagere"?bibCoeursHTML(list):list.length?'<div class="posters" id="fl-grid">'+(typeof lotsHTML==="function"?lotsHTML(list,filmCell)+(list.length>LOTS_N?lotsSentinel(false):""):list.map(filmCell).join(""))+'</div>':'<div class="card"><p>Aucun film ne correspond à ces filtres.</p></div>');
  /* v113 : la suite de la liste arrive par paquets de 60 au défilement (lots.js) */
  {const g=document.getElementById("fl-grid");if(g&&typeof lotsAttach==="function")lotsAttach(g,list,filmCell,{done:LOTS_N});}
  const fq=document.getElementById("fq");
  fq.addEventListener("input",()=>{filmsQ=fq.value;clearTimeout(G.fqT);G.fqT=setTimeout(()=>{const pos=fq.selectionStart;viewFilms();const n=document.getElementById("fq");n.focus();n.setSelectionRange(pos,pos);},300);});
  const on=(id,fn)=>document.getElementById(id).addEventListener("change",e=>{fn(e.target.value);viewFilms();});
  on("fs",v=>{filmsSort=v;});on("fg",v=>{filmsGenre=v;});on("fp",v=>{filmsPays=v;});on("fr",v=>{filmsReal=v;});on("fd",v=>{filmsDec=v;});on("fn",v=>{filmsNote=+v;if(filmsNote&&filmsVu==="nonvus")filmsVu="";});
}
ACTS["films-vu"]=el=>{filmsVu=el.dataset.v;if(filmsVu==="nonvus")filmsNote=0;viewFilms();};
ACTS["films-reset"]=()=>{filmsGenre="";filmsVu="";filmsReal="";filmsDec="";filmsNote=0;filmsPays="";filmsQ="";viewFilms();};
ACTS["films-go"]=el=>{
  const d=el.dataset;filmsVu=d.vu||"";filmsReal=d.r||"";filmsDec=d.dec||"";filmsNote=+d.note||0;filmsPays=d.p||"";filmsGenre=d.g||"";filmsQ="";
  filmsSort=d.sort||(filmsVu==="vus"||filmsVu==="coeurs"?"vu":"titre");
  if(location.hash==="#films")viewFilms();else location.hash="films";
  window.scrollTo(0,0);
};

/* ---------- jeu : le photogramme ---------- */
/* v102 : 10 niveaux ; le 1er = l'ancien 2e (zoom 3,1, flou 6). Plus le zoom est fort, plus ça rapporte (points et XP). */
const PH_ZOOM=Array.from({length:10},(_,i)=>+Math.pow(3.1,1-i/9).toFixed(3)),PH_BLUR=Array.from({length:10},(_,i)=>+(6*(1-i/9)).toFixed(2)),
  PH_PTS=[100,90,80,70,60,50,40,30,20,10],PH_XP=[6,5,5,4,4,3,3,2,2,1],PH_OPTS=6,PH_MAX=PH_ZOOM.length-1;
let PHX=null;/* images supplémentaires par film : photos-extra.json = {idFilm:[url,…]} */
function loadPhx(){if(PHX)return Promise.resolve(PHX);return fetch("photos-extra.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{PHX=j||{};return PHX;});}
function photoPool(){
  const own=FILMS.filter(f=>userImg(f.id)).map(f=>({id:"u-"+f.id,file:userImg(f.id),t:f.t,a:f.a,r:f.r,fid:f.id}));
  if(typeof jFilmsHorsBase==="function")jFilmsHorsBase().forEach(x=>{const u=userImg("j-"+x.slug);if(u)own.push({id:"j-"+x.slug,file:u,t:x.t,a:x.a||2000,r:"",jslug:x.slug});});
  const tm=FILMS.filter(f=>!userImg(f.id)&&!photoFor(f.id)&&TMDB[f.id]&&TMDB[f.id].b).map(f=>({id:"t-"+f.id,file:TMDB[f.id].b,t:f.t,a:f.a,r:f.r,fid:f.id,tmdb:TMDB[f.id].id}));
  const ex=[];if(PHX)FILMS.forEach(f=>{(PHX[f.id]||[]).forEach((u,i)=>ex.push({id:"x"+(i+2)+"-"+f.id,file:u,t:f.t,a:f.a,r:f.r,fid:f.id,tmdb:TMDB[f.id]&&TMDB[f.id].id}));});
  return PHOTOS.filter(p=>!(p.fid&&userImg(p.fid))).concat(tm,ex,own);
}
function viewPhotogramme(){
  setTab("jouer");
  app().innerHTML=gameHead("Le photogramme","Une image floue, une seule réponse. Tu peux dézoomer, mais chaque palier rapporte moins. "+photoPool().length+" images, dont "+PHOTOS.length+" du cinéma muet.")+(typeof phModes==="function"?phModes("photogramme"):"")+'<div id="ph"></div>';
  G.ph={score:0,n:0,recent:[]};loadPhx().then(()=>{if(G.ph&&location.hash==="#jeu-photogramme")nextPhoto();});
}
function nextPhoto(){
  /* pas de répétition rapprochée : ni la même image (mémoire de 120 images, gardée d'une partie à l'autre), ni le même film dans les 25 derniers tirages */
  const g=G.ph,ALL=photoPool(),st=gst("photogramme"),seen=st.rec=Array.isArray(st.rec)?st.rec:[];
  const keyF=p=>p.fid||p.jslug||p.t,recF=seen.slice(-Math.min(25,Math.floor(ALL.length/3))).map(id=>{const x=ALL.find(p=>p.id===id);return x?keyF(x):id;});
  let pool=ALL.filter(p=>!seen.includes(p.id)&&!recF.includes(keyF(p)));
  if(!pool.length)pool=ALL.filter(p=>!seen.slice(-Math.floor(ALL.length/2)).includes(p.id));
  g.p=pick(pool.length?pool:ALL);seen.push(g.p.id);while(seen.length>Math.min(120,Math.max(1,ALL.length-5)))seen.shift();g.recent=seen;
  /* v109 : leurres de la même époque (±10 ans), du même pays et du même genre quand c’est possible (au lieu de titres tirés dans toutes les époques) ; jamais le même titre ni la même série */
  const sameEra=FILMS.filter(x=>x.t!==g.p.t&&Math.abs(x.a-g.p.a)<=25).map(x=>x.t);
  const fp=(g.p.fid&&filmById(g.p.fid))||{},me={t:g.p.t,a:g.p.a,p:fp.p,g:fp.g};
  const cd=ALL.filter(x=>x.t!==g.p.t).map(x=>{const ff=x.fid&&filmById(x.fid);return {t:x.t,a:x.a,p:ff&&ff.p,g:ff&&ff.g};});
  if(g.p.a<1935)SILENT_DECOYS.forEach(t=>cd.push({t:t,a:1925}));
  let decoys=typeof qzProche==="function"?qzProche(me,cd,PH_OPTS-1).map(x=>x.t):[];
  if(decoys.length<PH_OPTS-1)decoys=decoys.concat(shuffle(Array.from(new Set(ALL.filter(x=>x!==g.p).map(x=>x.t).concat(g.p.a<1935?SILENT_DECOYS:[],sameEra))).filter(t=>t!==g.p.t&&!decoys.includes(t))).slice(0,PH_OPTS-1-decoys.length));
  g.opts=shuffle([g.p.t].concat(decoys));g.lvl=0;g.pickI=null;g.over=false;g.ox=rnd(25,75);g.oy=rnd(25,75);
  drawPhoto();
}
function drawPhoto(){
  const g=G.ph,box=document.getElementById("ph");if(!box)return;
  const z=g.over?1:PH_ZOOM[g.lvl],b=g.over?0:PH_BLUR[g.lvl];
  box.innerHTML='<section class="card"><div class="row" style="justify-content:space-between"><span class="mono">Score : '+g.score+' · '+g.n+' image'+(g.n>1?"s":"")+'</span><span class="mono muted">'+(g.over?"":"Zoom "+(g.lvl+1)+" / "+PH_ZOOM.length+" · "+PH_PTS[g.lvl]+" pts · "+PH_XP[g.lvl]+" XP")+'</span></div>'+
    '<div class="phframe"><img loading="lazy" decoding="async" src="'+g.p.file+'" alt="Photogramme à deviner" style="transform-origin:'+g.ox+'% '+g.oy+'%;transform:scale('+z+');filter:blur('+b+'px)'+(g.p.tmdb?'':' grayscale(1)')+'"></div>'+
    (!g.over?'<div class="opts ph-opts">'+g.opts.map((o,i)=>'<button class="opt" data-act="ph-ans" data-i="'+i+'"><span class="k">'+"ABCDEF"[i]+'</span><span>'+esc(o)+'</span></button>').join("")+'</div>'+
      '<div class="row ph-act"><button class="btn ghost" data-act="ph-more"'+(g.lvl>=PH_MAX?" disabled":"")+'>'+(g.lvl>=PH_MAX?"Zoom minimum atteint":"Dézoomer · "+PH_PTS[g.lvl+1]+" pts, "+PH_XP[g.lvl+1]+" XP")+'</button><span class="note">Une seule réponse possible.</span></div>'
    :'<div class="reveal '+(g.won?"ok":"ko")+'"><p class="eyebrow">'+(g.won?"Bravo ! +"+g.pts+" pts":(g.pickI!=null?"Raté : ce n’était pas « "+esc(g.opts[g.pickI])+" ». C’était…":"C’était…"))+'</p><h2>'+esc(g.p.t)+'</h2><p class="mono">'+g.p.a+' · '+esc(g.p.r)+'</p>'+(g.xp?'<span class="pill gold">+'+g.xp+' XP</span>':'')+
      (g.p.src?'<p class="note">Image : domaine public, <a href="'+g.p.src+'" target="_blank" rel="noopener">Wikimedia Commons</a></p>':g.p.tmdb?tmdbNote(g.p.tmdb):'<p class="note">Image ajoutée par toi.</p>')+'<div class="row"><button class="btn primary" data-act="ph-next">Image suivante</button>'+(DB?'<button class="btn ghost" data-act="ph-share">Envoyer à un ami</button>':'')+(g.p.fid?'<a class="btn ghost" href="#film-'+g.p.fid+'">Fiche du film</a>':g.p.jslug?'<a class="btn ghost" href="#jfilm-'+g.p.jslug+'">Fiche du film</a>':'')+'</div>'+filmMore(g.p.t,g.p.a,!!(g.p.fid||g.p.jslug))+'</div>')+'</section>';
}
ACTS["ph-ans"]=el=>{
  const g=G.ph;if(g.over)return;const i=+el.dataset.i;
  if(g.opts[i]===g.p.t){g.won=true;g.pts=PH_PTS[g.lvl];}else{g.won=false;g.pts=0;g.pickI=i;}
  endPhoto();
};
ACTS["ph-more"]=()=>{const g=G.ph;if(!g||g.over||g.lvl>=PH_MAX)return;g.lvl++;drawPhoto();};
function endPhoto(){
  const g=G.ph;g.over=true;g.n++;g.score+=g.pts;
  const st=gst("photogramme");st.played=(st.played||0)+1;st.best=Math.max(st.best||0,g.score);
  g.xp=g.won?gameGain(PH_XP[g.lvl]):0;save();drawPhoto();
}
ACTS["ph-next"]=nextPhoto;

ROUTES.films=viewFilms;ROUTES["jeu-photogramme"]=viewPhotogramme;
PATTERNS.push({re:/^film-([a-z0-9-]+)$/,fn:m=>viewFilm(m[1])});

/* ---------- fiches des films du journal hors base ---------- */
function jslug(t,a){return (norm(t).replace(/ +/g,"-").slice(0,120)||"film")+(a?"-"+a:"");}
function jEntriesBySlug(slug){return (typeof JOURNAL!=="undefined"?JOURNAL.entries:[]).filter(e=>!e.fid&&jslug(e.t,e.a)===slug);}
function jFilmsHorsBase(){
  const m=new Map();
  (typeof JOURNAL!=="undefined"?JOURNAL.entries:[]).forEach(e=>{if(e.fid)return;const s=jslug(e.t,e.a);if(!m.has(s))m.set(s,{slug:s,t:e.t,a:e.a,n:0,like:false});const x=m.get(s);x.n++;if(e.like)x.like=true;});
  return Array.from(m.values()).sort((a,b)=>a.t.localeCompare(b.t,"fr"));
}
function hashKey(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;const keys=Object.keys(CATS);return keys[Math.abs(h)%keys.length];}
function jPoster(x,big){
  const u=userImg("j-"+x.slug)||(typeof affP==="function"?affP(x.slug):null),art=artFor(null,x.t);
  return '<a class="poster'+(big?" big":"")+(u?" real":"")+'" href="#jfilm-'+x.slug+'" style="'+grad(hashKey(x.slug))+'" aria-label="'+esc(x.t)+'">'+
    (u?'<img loading="lazy" decoding="async" src="'+u+'" alt="" loading="lazy">':'<span class="po-motif">'+(art?esc(ART_LABEL[art]):"Ton journal")+'</span>')+
    '<span class="po-t">'+esc(x.t)+'</span><span class="po-y">'+(x.a||"")+'</span></a>';
}
function imgCardHTML(key,hasImg){
  if(!(ASSETS&&DB&&CANEDIT))return "";
  return '<section class="card imgcard"><div class="row" style="justify-content:space-between"><div><p class="eyebrow">Image du film</p><p class="muted" style="font-size:.92rem">'+(hasImg?"Tu as ajouté une image à ce film.":"Ajoute une image de ton choix : elle servira de fond, d’affiche et d’indice dans le photogramme.")+'</p></div>'+
    '<div class="row"><button class="btn" data-act="img-pick">'+(hasImg?"Changer l’image":"Ajouter une image")+'</button>'+(hasImg?'<button class="btn '+(imgConfirm===key?"danger":"ghost")+'" data-act="img-del" data-id="'+key+'">'+(imgConfirm===key?"Confirmer le retrait":"Retirer")+'</button>':'')+'</div></div>'+
    '<input id="img-file" data-id="'+key+'" type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="sr" tabindex="-1"><p class="note" id="img-msg">Tu es responsable des droits des images que tu ajoutes. Elles sont visibles par les personnes qui ont accès à ton site.</p></section>';
}
function viewJFilm(slug){
  setTab("journal");
  const es=jEntriesBySlug(slug);
  if(!es.length){app().innerHTML=jTabs("f")+'<div class="card"><p>Ce film n’est plus dans ton journal.</p><a class="btn" href="#films">Tous les films</a></div>';return;}
  const x={slug:slug,t:es[0].t,a:es[0].a},key="j-"+slug,u=userImg(key)||(typeof affB==="function"?affB(slug):null),art=artFor(null,x.t)||"brume";
  const rated=es.filter(e=>e.r),avg=rated.length?rated.reduce((s,e)=>s+e.r,0)/rated.length:0;
  const cin=CINEASTES.find(c=>es.some(e=>e.c&&norm(e.c).includes(norm(c.nom))));
  app().innerHTML=
    '<section class="filmhero" style="'+grad(hashKey(slug))+'">'+(u?'<img decoding="async" fetchpriority="high" class="fh-img" src="'+u+'" alt="">':'')+'<canvas class="fh-fx" aria-hidden="true"></canvas><div class="fh-shade"></div>'+
    '<div class="fh-in">'+jPoster(x,true)+'<div class="fh-txt"><span class="chip">Dans ton journal</span><h1>'+esc(x.t)+'</h1>'+(x.a?'<p class="mono">'+x.a+'</p>':'')+
    '<p class="fh-mine">'+stars(avg)+' · vu '+es.length+' fois'+(es.some(e=>e.like)?' · <span class="heart">♥</span>':'')+(es.some(e=>e.salle)?' · en salle':'')+'</p>'+
    '<div class="row"><button class="btn primary" data-act="jfilm-log" data-t="'+esc(x.t)+'" data-a="'+(x.a||"")+'">Noter à nouveau</button>'+watchBtn(x.t,x.a)+(DB?'<button class="mini light" data-act="jfilm-share" data-t="'+esc(x.t)+'" data-a="'+(x.a||"")+'">Envoyer à un ami</button>':'')+(typeof apxBtn==="function"?apxBtn(slug,{t:x.t,a:x.a,has:!!u||!!(typeof affP==="function"&&affP(slug))}):'')+/* v115 : Changer l’affiche */
    (artFor(null,x.t)?'<button class="mini light" data-act="jfilm-fx" data-t="'+esc(x.t)+'">Revoir l’animation · '+esc(ART_LABEL[art])+'</button>':'')+'</div></div></div></section>'+
    imgCardHTML(key,!!u)+
    '<section class="card"><p class="eyebrow">Ton journal</p><ul class="clean">'+es.map(e=>'<li>'+(e.date?frDate(e.date):"Date inconnue")+' · '+stars(e.r)+(e.like?' <span class="heart">♥</span>':'')+(e.rw?' <span class="mono muted">revu</span>':'')+(e.c?'<br><span class="muted">'+esc(e.c)+'</span>':'')+'</li>').join("")+'</ul></section>'+
    '<section class="card"><p class="eyebrow">En savoir plus</p><p class="muted">Ce film n’est pas encore dans la base du site. Le projectionniste peut te raconter son histoire et ses anecdotes.</p><div class="row"><a class="btn" href="#projectionniste" data-act="jfilm-ask" data-t="'+esc(x.t)+'" data-a="'+(x.a||"")+'">Demander au projectionniste</a>'+
    '<a class="mini" href="https://www.justwatch.com/fr/recherche?q='+encodeURIComponent(x.t)+'" target="_blank" rel="noopener">Où le voir</a></div></section>'+
    (typeof dispoCard==="function"?dispoCard(dispoSlug(slug),x.t):'')+
    '<div class="row"><a class="back" href="#films">← Tous les films</a></div>';
  STOPPERS.push(startFx(app().querySelector(".fh-fx"),art,{dens:u?.5:.8}));
  filmAmbience(key,u,art,hashKey(slug));
}
ACTS["jfilm-log"]=el=>{jPrefill={t:el.dataset.t,a:+el.dataset.a||null};location.hash="journal";};
ACTS["jfilm-fx"]=el=>playFilmFx(null,el.dataset.t);
ACTS["jfilm-ask"]=el=>{location.hash="projectionniste";setTimeout(()=>{if(typeof askProj==="function"&&typeof SAMPLE!=="undefined"&&SAMPLE)askProj("Raconte-moi l’histoire et deux ou trois anecdotes de tournage du film « "+el.dataset.t+" »"+(el.dataset.a?" ("+el.dataset.a+")":"")+", sans spoiler.");},300);};
PATTERNS.push({re:/^jfilm-([a-z0-9-]+)$/,fn:m=>viewJFilm(m[1])});
