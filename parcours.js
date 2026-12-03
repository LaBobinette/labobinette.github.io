/* Parcours guidés du Ciné-club : 5 parcours qui enchaînent des contenus existants.
   Charger après explorer.js, moncine.js et accueil.js (avant nav.js). Route : #parcours-<id> (#parcours = programme, inchangé).
   Types d'étapes : court (histoire vue), cineaste (fiche lue), technique (fiche lue), film (dans le journal), jeu (déjà joué). */
const PARCOURS=[
{id:"debuts",titre:"Les débuts du cinéma",accroche:"De Méliès au parlant : les inventeurs, le burlesque, la révolution du son.",steps:[
 {k:"court",id:"melies-lune",t:"Le Voyage dans la Lune",why:"Un film de 1902, colorié à la main, parmi les premiers de science-fiction."},
 {k:"film",id:"nosferatu",t:"Nosferatu",why:"1922 : le vampire de l’expressionnisme allemand, tourné sans le son."},
 {k:"court",id:"koulechov",t:"Le visage qui ne bouge pas",why:"Vers 1920, un gros plan neutre prouve la force du montage."},
 {k:"cineaste",id:"chaplin",t:"Charlie Chaplin",why:"Le vagabond créé en 1914 devient en quelques années l’un des plus célèbres."},
 {k:"court",id:"mecano-general-pont",t:"La locomotive tombée dans la rivière",why:"Buster Keaton, le « visage de pierre », et sa locomotive volée."},
 {k:"film",id:"mecano-general",t:"Le Mécano de la General",why:"Le film de Keaton (1926) que tu viens de découvrir en coulisses."},
 {k:"court",id:"chanteur-de-jazz",t:"Le jour où le cinéma a pris la parole",why:"6 octobre 1927 : pourquoi « premier film parlant » est inexact."},
 {k:"jeu",id:"frise",t:"La frise",why:"Classe cinq films par date : teste ta chronologie."}]},
{id:"nouvelle-vague",titre:"La Nouvelle Vague",accroche:"Truffaut, Godard, Varda : trois façons de casser les règles en 1959-1962.",steps:[
 {k:"court",id:"bout-de-souffle-coupes",t:"Les faux raccords de Godard",why:"Premier long métrage de Godard, tourné à l’été 1959, sur une idée de Truffaut."},
 {k:"cineaste",id:"truffaut",t:"François Truffaut",why:"Le critique enragé devenu le plus tendre des cinéastes."},
 {k:"film",id:"quatre-cents-coups",t:"Les Quatre Cents Coups",why:"1959, Truffaut : le film qui ouvre la Nouvelle Vague."},
 {k:"cineaste",id:"godard",t:"Jean-Luc Godard",why:"Celui qui a cassé toutes les règles, puis recommencé à chaque film."},
 {k:"film",id:"a-bout-de-souffle",t:"À bout de souffle",why:"1960 : le film dont tu viens de lire les coulisses."},
 {k:"court",id:"varda-patate",t:"Agnès Varda en pomme de terre",why:"Une photographe devenue cinéaste, en marge du groupe."},
 {k:"cineaste",id:"varda",t:"Agnès Varda",why:"Photographe, glaneuse et artiste, la grande dame de la Nouvelle Vague."},
 {k:"film",id:"cleo",t:"Cléo de 5 à 7",why:"1962 : Varda suit une femme pendant deux heures d’attente."}]},
{id:"suspense",titre:"Le suspense",accroche:"Hitchcock, ses coulisses et ses vertiges.",steps:[
 {k:"cineaste",id:"hitchcock",t:"Alfred Hitchcock",why:"Le maître du suspense, qui jouait avec les nerfs du public."},
 {k:"court",id:"hitchcock-cameo",t:"Où est Hitchcock ?",why:"Il apparaît furtivement dans la plupart de ses films."},
 {k:"court",id:"psychose-livres",t:"Hitchcock a racheté les livres",why:"En 1959, il acquiert anonymement les droits du roman Psychose."},
 {k:"film",id:"psychose",t:"Psychose",why:"1960, en noir et blanc : le film dont il avait racheté le roman."},
 {k:"technique",id:"effet-vertigo",t:"L’effet Vertigo",why:"Le décor se dilate, le personnage ne bouge pas."},
 {k:"film",id:"vertigo",t:"Sueurs froides (Vertigo)",why:"1958 : le film qui a donné son nom à cet effet de caméra."},
 {k:"film",id:"fenetre-cour",t:"Fenêtre sur cour",why:"1954 : un autre Hitchcock, à noter dans ton journal."},
 {k:"jeu",id:"devine",t:"Devine le film",why:"Des indices de moins en moins vagues : à toi de jouer."}]},
{id:"japon",titre:"Le cinéma japonais",accroche:"Godzilla, Kurosawa, Ozu, Miyazaki : quatre portes d’entrée.",steps:[
 {k:"court",id:"godzilla",t:"Godzilla est né d’une vraie catastrophe",why:"Mars 1954 : un bateau de pêche contaminé par un essai de bombe H."},
 {k:"cineaste",id:"kurosawa",t:"Akira Kurosawa",why:"« L’Empereur », qui a fait découvrir le cinéma japonais au monde."},
 {k:"court",id:"rashomon-soleil",t:"Rashōmon, le soleil dans l’objectif",why:"Quatre témoignages contradictoires pour un seul crime."},
 {k:"film",id:"rashomon",t:"Rashōmon",why:"1950, Kurosawa : à voir après ses coulisses."},
 {k:"cineaste",id:"ozu",t:"Yasujirō Ozu",why:"Le cinéaste de la famille, de la caméra basse et du temps qui passe."},
 {k:"film",id:"voyage-tokyo",t:"Voyage à Tokyo",why:"1953 : le film d’Ozu pour sentir son style."},
 {k:"cineaste",id:"miyazaki",t:"Hayao Miyazaki",why:"Le maître de l’animation, des forêts et des machines volantes."},
 {k:"film",id:"chihiro",t:"Le Voyage de Chihiro",why:"2001 : le film de Miyazaki, plus grand succès du box-office japonais."}]},
{id:"couleur-lumiere",titre:"La couleur et la lumière",accroche:"Du rouge du Technicolor au noir et blanc d’aujourd’hui.",steps:[
 {k:"court",id:"oz-rubis",t:"Les chaussures devenues rubis",why:"En Technicolor, le rouge éclate mieux : les souliers changent de couleur."},
 {k:"film",id:"magicien-oz",t:"Le Magicien d’Oz",why:"1939 : le film en Technicolor des souliers rouges."},
 {k:"technique",id:"nuit-americaine",t:"La nuit américaine",why:"Filmer la nuit… en plein jour."},
 {k:"court",id:"rashomon-soleil",t:"Le soleil dans l’objectif",why:"Des miroirs renvoient la lumière sur les visages de Rashōmon."},
 {k:"court",id:"age-or-mexicain",t:"L’âge d’or du cinéma mexicain",why:"Gabriel Figueroa : ciels immenses et paysages sculptés par la lumière."},
 {k:"court",id:"roma-cuaron",t:"Roma, le réalisateur derrière la caméra",why:"Cuarón signe lui-même l’image, en noir et blanc numérique."},
 {k:"film",id:"roma",t:"Roma",why:"2018 : à voir pour juger son noir et blanc."},
 {k:"jeu",id:"photogramme",t:"Le photogramme",why:"Devine le film depuis une image floue : l’œil avant tout."}]},
{id:"documentaire",titre:"Le documentaire, l’autre cinéma",accroche:"De Nanouk à Visages Villages : cent ans de films qui filment le réel.",steps:[
 {k:"film",id:"nanouk-l-esquimau",t:"Nanouk l’Esquimau",why:"1922 : Robert Flaherty filme la vie d’une famille inuit, une des œuvres fondatrices du documentaire."},
 {k:"film",id:"l-homme-a-la-camera",t:"L’Homme à la caméra",why:"1929 : Dziga Vertov montre la ville et le cinéma en train de se faire."},
 {k:"technique",id:"cinema-direct",t:"Le cinéma direct",why:"Vers 1960, caméra légère et son synchrone permettent de filmer la vie sur le vif."},
 {k:"film",id:"chronique-d-un-ete-paris-1960",t:"Chronique d’un été",why:"1961 : Jean Rouch et Edgar Morin interrogent des Parisiens et les font réagir au film."},
 {k:"film",id:"nuit-et-brouillard",t:"Nuit et Brouillard",why:"1956 : Alain Resnais évoque les camps nazis en mêlant archives et images du présent."},
 {k:"film",id:"les-glaneurs-et-la-glaneuse",t:"Les Glaneurs et la Glaneuse",why:"2000 : Agnès Varda filme ceux qui récupèrent ce que les autres jettent, et se filme elle-même."},
 {k:"film",id:"etre-et-avoir",t:"Être et avoir",why:"2002 : Nicolas Philibert passe une année dans une classe unique de village."},
 {k:"film",id:"grizzly-man",t:"Grizzly Man",why:"2005 : Werner Herzog reconstitue le parcours de Timothy Treadwell à partir de ses propres images."},
 {k:"film",id:"visages-villages",t:"Visages Villages",why:"2017 : Agnès Varda et le photographe JR parcourent la France et collent des portraits sur les murs."}]}
];
const PARCOURS_JEU={frise:"jeu-frise",devine:"jeu-devine",photogramme:"jeu-photogramme",plusmoins:"jeu-plusmoins",emojis:"jeu-emojis"};

(function(){
  function st(id){if(!S.pcours)S.pcours={};if(!S.pcours[id])S.pcours[id]={};return S.pcours[id];}
  function nrm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
  function inJournal(fid){
    const f=FILMS.find(x=>x.id===fid);
    return !!(typeof JOURNAL!=="undefined"&&JOURNAL.entries.some(e=>e.fid===fid||(f&&nrm(e.t)===nrm(f.t)&&(!e.a||!f.a||Math.abs(e.a-f.a)<=1))));
  }
  function done(s){
    switch(s.k){
      case "court":return !!(S.courts&&S.courts[s.id]);
      case "cineaste":return !!(S.read&&S.read["c-"+s.id]);
      case "technique":return !!(S.read&&S.read["t-"+s.id]);
      case "film":return inJournal(s.id);
      case "jeu":return !!(S.games&&S.games[s.id]&&(S.games[s.id].played>0||S.games[s.id].best>0));
    }
    return false;
  }
  function href(s){
    return s.k==="court"?"#court-"+s.id:s.k==="cineaste"?"#cineaste-"+s.id:s.k==="technique"?"#technique-"+s.id:s.k==="film"?"#film-"+s.id:"#"+(PARCOURS_JEU[s.id]||"jouer");
  }
  const KIND={court:"Histoire",cineaste:"Cinéaste",technique:"Technique",film:"Film à noter",jeu:"Jeu"};
  const ACT={court:"Lire l’histoire",cineaste:"Lire la fiche",technique:"Lire la fiche",film:"Voir la fiche",jeu:"Jouer"};
  function prog(p){const f=p.steps.map(done),n=f.filter(Boolean).length,next=f.indexOf(false);return {f:f,n:n,next:next,tot:p.steps.length};}
  function checkFin(p,pr){
    const s=st(p.id);
    if(pr.n===pr.tot&&!s.fin){s.fin=todayStr();gain(40);save();toast("Parcours « "+p.titre+" » terminé : +40 XP");}
  }
  function card(p){
    const pr=prog(p),pc=Math.round(pr.n/pr.tot*100),fin=pr.n===pr.tot;
    return '<div class="pc-card'+(fin?" fin":"")+'"><a class="pc-t" href="#parcours-'+p.id+'">'+esc(p.titre)+'</a><p class="pc-a">'+esc(p.accroche)+'</p>'+
      '<span class="pc-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+pr.tot+'" aria-valuenow="'+pr.n+'"><i style="width:'+pc+'%"></i></span>'+
      '<div class="pc-f"><span class="pc-n">'+pr.n+' / '+pr.tot+' étapes</span>'+
      (fin?'<a class="pc-go" href="#parcours-'+p.id+'">Terminé ✓</a>':'<a class="pc-go" href="'+(pr.n?href(p.steps[pr.next]):"#parcours-"+p.id)+'">'+(pr.n?"Continuer":"Commencer")+' →</a>')+'</div></div>';
  }
  function section(){
    PARCOURS.forEach(p=>{checkFin(p,prog(p));});
    return '<section class="lb-sec pc-sec">'+lbHead("PARCOURS GUIDÉS")+'<div class="pc-grid">'+PARCOURS.map(card).join("")+'</div></section>';
  }
  function viewParcoursGuide(id){
    const p=PARCOURS.find(x=>x.id===id);
    if(!p){location.hash="cineclub";return;}
    setTab("cineclub");
    const pr=prog(p);checkFin(p,pr);
    const pc=Math.round(pr.n/pr.tot*100),fin=pr.n===pr.tot,fd=st(p.id).fin;
    const rows=p.steps.map((s,i)=>{
      const d=pr.f[i],cur=i===pr.next;
      return '<li class="pc-st'+(d?" ok":cur?" cur":"")+'"><span class="pc-k">'+(d?"✓":i+1)+'</span><div class="pc-x"><span class="pc-ty">'+KIND[s.k]+'</span><b>'+esc(s.t)+'</b><span class="pc-w">'+esc(s.why)+'</span></div>'+
        '<a class="btn'+(cur?" primary":" ghost")+'" href="'+href(s)+'">'+(d?"Revoir":cur?"J’y vais":ACT[s.k])+'</a></li>';
    }).join("");
    app().innerHTML=back("#cineclub","Ciné-club")+pageHead("Parcours guidé · "+p.steps.length+" étapes",esc(p.titre),esc(p.accroche))+
      '<div class="pc-top"><span class="pc-bar big" role="progressbar" aria-valuemin="0" aria-valuemax="'+pr.tot+'" aria-valuenow="'+pr.n+'"><i style="width:'+pc+'%"></i></span>'+
      '<span class="mono">'+pr.n+' / '+pr.tot+(fin?" · terminé"+(fd?" le "+frDate(fd):"")+" · +40 XP":" · +40 XP à la fin")+'</span></div>'+
      '<ol class="pc-list">'+rows+'</ol>'+
      (pr.next>=0?'<div class="row"><a class="btn primary" href="'+href(p.steps[pr.next])+'">Continuer : '+esc(p.steps[pr.next].t)+'</a></div>':'<div class="row"><a class="btn primary" href="#cineclub">Choisir un autre parcours</a></div>');
  }
  PATTERNS.push({re:/^parcours-([a-z0-9-]+)$/,fn:m=>viewParcoursGuide(m[1])});

  const v=viewAccueil;
  viewAccueil=function(){
    v.apply(this,arguments);
    try{app().insertAdjacentHTML("beforeend",section());}catch(e){}
  };
  ROUTES.cineclub=viewAccueil;ROUTES.aujourdhui=viewAccueil;ROUTES.apprendre=viewAccueil;

  /* fusion entre appareils : union de S.pcours, date de fin la plus ancienne */
  const m0=merge;
  merge=function(a,b){
    const r=m0(a,b),out={};
    [a&&a.pcours,b&&b.pcours,r&&r.pcours].forEach(src=>{
      if(!src||typeof src!=="object")return;
      Object.keys(src).forEach(k=>{
        const y=src[k];if(!y||typeof y!=="object")return;
        const x=out[k]||{};
        const o=Object.assign({},x,y);
        if(x.fin&&y.fin)o.fin=x.fin<y.fin?x.fin:y.fin;
        out[k]=o;
      });
    });
    if(r&&Object.keys(out).length)r.pcours=out;
    return r;
  };
})();
