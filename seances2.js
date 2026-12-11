"use strict";
/* ===================== Séances : « Mon cinéma » + ajout à l’agenda (.ics) =====================
   Enveloppe autour de viewCinemas (cinema.js). À charger APRÈS cinema.js.
   Ajoute : window.SX (fonctions), ACTS["sx-moi"], ACTS["sx-proche"], ACTS["sx-ics"]. */
(function(){
  /* Coordonnées GPS APPROXIMATIVES (centre-ville / quartier, pas l’adresse exacte) */
  const SX_GPS={
    "lille-ugc":[50.6370,3.0640],"lille-majestic":[50.6366,3.0645],"lille-metropole":[50.6350,3.0630],
    "lille-univers":[50.6300,3.0640],"lomme-kinepolis":[50.6470,2.9930],"vda-melies":[50.6230,3.1440],
    "aix-renoir":[43.5290,5.4470],"aix-mazarin":[43.5276,5.4505],"aix-institut":[43.5232,5.4470]
  };
  const SX_MAXKM=80;
  function sxKm(a,b){const R=6371,r=x=>x*Math.PI/180,dLa=r(b[0]-a[0]),dLo=r(b[1]-a[1]);
    const h=Math.sin(dLa/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(h));}
  function sxNearest(pos){let best=null;Object.keys(SX_GPS).forEach(id=>{const d=sxKm(pos,SX_GPS[id]);if(!best||d<best.km)best={id:id,km:d};});return best;}

  /* ---------- .ics ---------- */
  const p2=n=>String(n).padStart(2,"0");
  function icsEsc(s){return String(s==null?"":s).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");}
  function icsFold(line){ /* 75 octets maximum par ligne, suite = CRLF + espace, sans couper un caractère */
    const enc=new TextEncoder();if(enc.encode(line).length<=75)return line;
    const out=[];let cur="",len=0,lim=75;
    for(const ch of line){const b=enc.encode(ch).length;if(len+b>lim){out.push(cur);cur="";len=1;lim=74;}cur+=ch;len+=b;}
    out.push(cur);return out.join("\r\n ");
  }
  function icsStamp(d){return d.getUTCFullYear()+p2(d.getUTCMonth()+1)+p2(d.getUTCDate())+"T"+p2(d.getUTCHours())+p2(d.getUTCMinutes())+p2(d.getUTCSeconds())+"Z";}
  /* o = {titre, lieu, y, m (1..12), d, H, M, duree (minutes), vo (bool), uid?, now?} */
  function sxIcs(o){
    const duree=o.duree>0?o.duree:120,start=Date.UTC(o.y,o.m-1,o.d,o.H,o.M),e=new Date(start+duree*6e4);
    const loc=(y,mo,d,H,M)=>y+p2(mo)+p2(d)+"T"+p2(H)+p2(M)+"00";
    const ds=loc(o.y,o.m,o.d,o.H,o.M),de=loc(e.getUTCFullYear(),e.getUTCMonth()+1,e.getUTCDate(),e.getUTCHours(),e.getUTCMinutes());
    const uid=o.uid||(ds+"-"+Math.random().toString(36).slice(2,10)+"@bobine-du-jour");
    const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//La Bobine du jour//Seances//FR","CALSCALE:GREGORIAN","METHOD:PUBLISH",
      "BEGIN:VTIMEZONE","TZID:Europe/Paris",
      "BEGIN:DAYLIGHT","TZOFFSETFROM:+0100","TZOFFSETTO:+0200","TZNAME:CEST","DTSTART:19700329T020000","RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU","END:DAYLIGHT",
      "BEGIN:STANDARD","TZOFFSETFROM:+0200","TZOFFSETTO:+0100","TZNAME:CET","DTSTART:19701025T030000","RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU","END:STANDARD",
      "END:VTIMEZONE","BEGIN:VEVENT","UID:"+uid,"DTSTAMP:"+icsStamp(o.now||new Date()),
      "DTSTART;TZID=Europe/Paris:"+ds,"DTEND;TZID=Europe/Paris:"+de,"SUMMARY:"+icsEsc(o.titre)];
    if(o.lieu)L.push("LOCATION:"+icsEsc(o.lieu));
    L.push("DESCRIPTION:"+icsEsc((o.fr?"Film français":"Séance en "+(o.vo?"version originale (VO)":"version française (VF)"))+". Vérifie l’horaire sur le site du cinéma."));
    L.push("END:VEVENT","END:VCALENDAR");
    return L.map(icsFold).join("\r\n")+"\r\n";
  }
  /* jour « lun. 30 » + date du relevé « 2026-11-25 » → {y,m,d} (jour inférieur à celui du relevé = mois suivant) */
  function sxDate(jour,maj){
    const n=String(jour).match(/(\d{1,2})\s*$/),b=String(maj||"").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if(!n||!b)return null;const d=+n[1];let y=+b[1],m=+b[2];if(d<+b[3]){m++;if(m>12){m=1;y++;}}
    const t=new Date(Date.UTC(y,m-1,d));return t.getUTCMonth()===m-1&&t.getUTCDate()===d?{y:y,m:m,d:d}:null;
  }
  function sxDuree(info){const m=String(info||"").match(/(\d+)\s*h\s*(\d{0,2})/i);if(m){const t=+m[1]*60+(+m[2]||0);if(t>=20&&t<=480)return t;}return 120;}
  function sxHeure(tok){const m=String(tok).match(/(\d{1,2})\s*h\s*(\d{2})/i);return m&&+m[1]<24&&+m[2]<60?{H:+m[1],M:+m[2],vo:/\bVO\b/i.test(tok)}:null;}
  function sxSlug(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"seance";}

  async function sxSave(nom,txt){
    if(typeof window.dlSave==="function"){await window.dlSave(nom,txt,"text/calendar");return;}
    try{const dl=await BACKEND.cap("downloads");if(dl){await dl.save({filename:nom,data:txt});return;}}catch(e){}
    const u=URL.createObjectURL(new Blob([txt],{type:"text/calendar;charset=utf-8"})),a=document.createElement("a");
    a.href=u;a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
  }
  window.SX={ics:sxIcs,date:sxDate,duree:sxDuree,heure:sxHeure,km:sxKm,nearest:sxNearest,gps:SX_GPS};

  /* ---------- Mon cinéma ---------- */
  const cineById=id=>CINEMAS.find(c=>c.id===id);
  const moi=()=>{const m=S.prefs&&S.prefs.cineMoi;return m&&cineById(m.id)?m.id:null;};
  function setMoi(id){
    if(id){S.prefs.cineMoi={id:id,t:Date.now()};const z=cineById(id).zone;cineZone=z;S.prefs.cineZone=z;}
    else delete S.prefs.cineMoi;
    save();viewCinemas();
  }
  ACTS["sx-moi"]=el=>{const id=el.dataset.c;if(typeof cineToggle==="function"){cineToggle(id);return;}if(moi()===id){setMoi(null);toast("Cinéma favori retiré");}else{setMoi(id);toast("« "+cineById(id).nom+" » est ton cinéma");}};
  ACTS["sx-proche"]=el=>{
    if(!navigator.geolocation){toast("Localisation indisponible ici : choisis ton cinéma avec l’étoile.");return;}
    el.disabled=true;
    navigator.geolocation.getCurrentPosition(p=>{
      el.disabled=false;const b=sxNearest([p.coords.latitude,p.coords.longitude]);
      if(!b||b.km>SX_MAXKM){toast("Aucun cinéma suivi à moins de "+SX_MAXKM+" km : choisis-en un avec l’étoile, ou utilise « Une autre ville ».");return;}
      setMoi(b.id);toast("Le plus proche : "+cineById(b.id).nom+" (environ "+Math.round(b.km)+" km à vol d’oiseau)");
    },err=>{el.disabled=false;toast(err&&err.code===1?"Localisation refusée : choisis ton cinéma avec l’étoile.":"Position introuvable : choisis ton cinéma avec l’étoile.");},{timeout:10000,maximumAge:600000});
  };

  /* ---------- Agenda ---------- */
  ACTS["sx-ics"]=async el=>{
    const c=cineById(el.dataset.c),d=c&&CINE.docs[c.id],f=d&&(d.films||[])[+el.dataset.fi];
    if(!f){toast("Séance introuvable");return;}
    const dt=sxDate(el.dataset.j,d.maj),h=sxHeure(el.dataset.h||"");
    if(!dt||!h){toast("Date ou heure inconnue : impossible de créer l’événement.");return;}
    const txt=sxIcs({titre:f.t,lieu:c.nom+", "+c.ville,y:dt.y,m:dt.m,d:dt.d,H:h.H,M:h.M,duree:sxDuree(f.info),vo:h.vo&&!f.fr,fr:!!f.fr});
    try{await sxSave("seance-"+sxSlug(f.t)+"-"+dt.y+p2(dt.m)+p2(dt.d)+"-"+p2(h.H)+p2(h.M)+".ics",txt);toast("Séance prête pour ton agenda");}
    catch(e){toast("Le fichier n’a pas pu être créé.");}
  };

  const ICON='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>';
  const attr=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
  const dayNum=s=>(String(s).match(/(\d{1,2})\s*$/)||[])[1];

  const v0=viewCinemas;
  viewCinemas=function(){
    const mine=moi();
    if(mine&&!cineZone&&!S.prefs.cineZone&&typeof cineMine!=="function")cineZone=cineById(mine).zone;
    v0.apply(this,arguments);
    try{sxEnhance(mine);}catch(e){console.warn("seances2",e);}
  };
  ROUTES.cinemas=viewCinemas;

  function sxEnhance(mine){
    const root=app();if(!root)return;
    const fl=root.querySelector(".filters");
    if(fl&&!fl.querySelector('[data-act="sx-proche"]')){const b=document.createElement("button");b.type="button";b.className="sx-near";b.dataset.act="sx-proche";b.textContent="Le plus proche de moi";
      let ph=false;try{ph=matchMedia("(max-width:640px)").matches;}catch(e){}
      const gs=ph&&root.querySelector(".guess");
      if(gs){b.classList.add("sx-near-ph");b.setAttribute("aria-label","Le plus proche de moi");b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg><span>Près de moi</span>';gs.appendChild(b);}
      else fl.appendChild(b);}
    const box=root.querySelector(".cines");if(!box)return;
    box.querySelectorAll(":scope > section.cine").forEach(sec=>{
      const h3=sec.querySelector("h3"),c=h3&&CINEMAS.find(x=>x.nom===h3.textContent);if(!c)return;
      const d=CINE.docs[c.id]||{},isMine=(typeof cineMine==="function"?cineMine():[mine]).includes(c.id);
      sec.dataset.cid=c.id;
      if(isMine){sec.classList.add("sx-mine");h3.insertAdjacentHTML("afterend",'<span class="sx-badge">Dans mes cinémas</span>');}
      const row=sec.querySelector(":scope > .row");
      if(row){const b=document.createElement("button");b.type="button";b.className="sx-star";b.dataset.act="sx-moi";b.dataset.c=c.id;
        b.setAttribute("aria-pressed",String(isMine));b.setAttribute("aria-label",(isMine?"Retirer de mes cinémas : ":"Ajouter à mes cinémas : ")+c.nom);b.title=isMine?"Dans mes cinémas (cliquer pour retirer)":"Ajouter à mes cinémas";
        b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="'+(isMine?"currentColor":"none")+'"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
        row.appendChild(b);}
      const films=d.films||[];
      sec.querySelectorAll("li > details").forEach(det=>{
        const em=det.querySelector("summary em"),fi=em?films.findIndex(f=>f.t===em.textContent):-1;if(fi<0)return;
        const f=films[fi],jk=Object.keys(f.jours||{});
        det.querySelectorAll("ul.hor > li").forEach(li=>{
          const sp=li.querySelector(".mono");if(!sp)return;
          const k=jk.find(j=>sxDate(j,d.maj)&&dayNum(j)===dayNum(sp.textContent));if(!k)return;
          const toks=String(f.jours[k]).split(/\s*·\s*/).filter(Boolean);
          if(!toks.length||!toks.every(t=>sxHeure(t)))return;
          li.innerHTML="";li.appendChild(sp);
          toks.forEach(t=>{const w=document.createElement("span");w.className="sx-h";
            w.innerHTML=" "+esc(t)+'<button type="button" class="sx-cal" data-act="sx-ics" data-c="'+c.id+'" data-fi="'+fi+'" data-j="'+attr(k)+'" data-h="'+attr(t)+'" aria-label="Ajouter à mon agenda : '+attr(f.t+", "+sp.textContent+" à "+t)+'" title="Ajouter à mon agenda">'+ICON+'</button>';
            li.appendChild(w);});
        });
      });
    });
    if(mine){const first=box.querySelector('section.cine[data-cid="'+mine+'"]');if(first&&first!==box.firstElementChild)box.insertBefore(first,box.firstElementChild);}
  }
})();
