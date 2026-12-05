"use strict";
/* ===================== La Carte du cinéma : jeu d'aventure par époques (bêta) =====================
   Une époque = 5 scènes (choix, image, ordre, paires, séance) + un boss (duel chronométré).
   Progression dans S.games.aventure : {played, lv:{id:{stars,done}}, cur:{id,i,err}}. */
const AV_TIME=20;
const AV_LV=[
{id:"pionniers",nom:"Les Pionniers",ep:"1895 – 1910",lieu:"Paris, Lyon, Montreuil",ic:"🎩",c1:"#6B4A1F",c2:"#B8873A",frag:"Fragment I : la lumière",
 intro:"28 décembre 1895, boulevard des Capucines. Dans une salle en sous-sol, une trentaine de curieux attendent devant un drap blanc. Ils ont payé un franc pour voir une machine dont tout Paris parle.",
 fin:"Tu as vu naître le cinéma, puis la magie de Méliès. Le premier fragment de pellicule brille entre tes mains.",
 sc:[
 {k:"choix",t:"La machine des Lumière",txt:"L’opérateur te tend l’appareil, un petit coffre en bois avec une manivelle : « Tiens, tu tourneras pour moi. Tu sais au moins comment s’appelle cette merveille ? »",q:"Comment s’appelle l’appareil des frères Lumière ?",
  o:[["Le Cinématographe",1,"« Exactement. Il filme, il projette, et il tire même les copies ! »"],["Le Kinétoscope",0,"« Ça, c’est la boîte d’Edison : on y regarde seul, l’œil collé à un œilleton. »"],["Le Praxinoscope",0,"« C’est le jouet optique d’Émile Reynaud. Joli, mais ce n’est pas ça. »"],["La Lanterne magique",0,"« Elle projette des images fixes depuis des siècles. Nous, nos images bougent ! »"]],
  fact:"Le Cinématographe ne pèse que cinq kilos environ : les opérateurs Lumière partiront avec lui filmer le monde entier, de Moscou à Mexico."},
 {k:"image",t:"Le studio de verre",txt:"À Montreuil, un ancien illusionniste a construit un studio tout en verre pour capter la lumière du jour. Il te montre fièrement une image de son nouveau film.",img:"img/voyage-lune.jpg",q:"Quel est ce film ?",
  o:[["Le Voyage dans la Lune",1,"« Un obus dans l’œil de la Lune ! Le public en redemande. »"],["Le Vol du grand rapide",0,"« Non, ça c’est un film américain, avec un train et des bandits. »"],["L’Arroseur arrosé",0,"« C’est une farce des Lumière. Ici, on part dans l’espace ! »"],["La Fée aux choux",0,"« Le film d’Alice Guy, chez Gaumont. Ce n’est pas le mien. »"]],
  fact:"Georges Méliès (1902) a tourné plus de 500 films. Il dirigeait le théâtre Robert-Houdin et a transporté ses tours de magie à l’écran."},
 {k:"choix",t:"Le secret du magicien",txt:"Méliès baisse la voix : « Un jour, place de l’Opéra, ma caméra s’est bloquée une minute. À la projection, un omnibus s’est changé en corbillard ! J’ai compris le truc… »",q:"Quel trucage Méliès a-t-il découvert ce jour-là ?",
  o:[["L’arrêt de caméra (substitution)",1,"« Voilà ! J’arrête de tourner, je change ce qui est devant l’objectif, et je reprends. Abracadabra ! »"],["Le fond vert",0,"« Le fond vert ? Il faudra attendre bien des décennies ! »"],["Le ralenti",0,"« Non, rien n’allait plus lentement : l’image a sauté d’un coup. »"],["Le travelling",0,"« Le travelling, c’est quand la caméra se déplace. Elle était bloquée ! »"]],
  fact:"Avec l’arrêt de caméra, Méliès fait apparaître et disparaître des personnages, et transforme des danseuses en squelettes."},
 {k:"paires",t:"Le salon des inventeurs",txt:"Une réception rassemble les pionniers. Le maître d’hôtel a mélangé les cartons du plan de table. Aide-le à remettre chacun face à son œuvre.",
  p:[["Les frères Lumière","Le Cinématographe"],["Thomas Edison","Le Kinétoscope"],["Georges Méliès","Le théâtre Robert-Houdin"],["Alice Guy","La Fée aux choux"],["Émile Reynaud","Le Théâtre optique"]],
  fact:"Dès 1892, Émile Reynaud projetait au musée Grévin des « pantomimes lumineuses » dessinées à la main : les ancêtres du dessin animé."},
 {k:"ordre",t:"La frise du gardien",txt:"Le gardien du musée a laissé tomber ses affiches. Remets les événements dans l’ordre, du plus ancien au plus récent.",
  items:[["Le Kinétoscope d’Edison arrive dans les salons de New York",1894],["Première séance publique du Cinématographe Lumière",1895],["Alice Guy tourne La Fée aux choux",1896],["Méliès envoie ses savants sur la Lune",1902],["Edwin S. Porter tourne Le Vol du grand rapide",1903]],
  fact:"En moins de dix ans, le cinéma passe d’une attraction de foire à un art qui raconte des histoires."}
 ],
 boss:{nom:"Le Bonimenteur",ic:"📣",txt:"Dans les foires, le bonimenteur commente les films à voix haute. Il se moque de toi : « Le cinéma ? Une mode qui passera ! » Prouve-lui qu’il a tort avant que sa baraque ne ferme.",
  q:[
  {q:"Quel film ouvre le programme de la séance du 28 décembre 1895 ?",o:["La Sortie de l’usine Lumière à Lyon","L’Arrivée d’un train en gare de La Ciotat","Le Voyage dans la Lune","Le Repas de bébé"]},
  {q:"Combien coûtait la place à cette première séance ?",o:["Un franc","Un centime","Dix francs","Elle était gratuite"]},
  {q:"Dans quelle salle a lieu cette séance ?",o:["Le Salon indien du Grand Café","Le théâtre Robert-Houdin","L’Olympia","Le musée Grévin"]},
  {img:"img/vol-grand-rapide.jpg",q:"Ce bandit vise le public dans le dernier plan d’un film américain de 1903. Lequel ?",o:["Le Vol du grand rapide","Naissance d’une nation","Le Kid","Intolérance"]},
  {q:"Quel métier Georges Méliès exerçait-il avant le cinéma ?",o:["Illusionniste","Photographe","Boulanger","Peintre de décors"]},
  {q:"Qui a réalisé La Fée aux choux, l’un des premiers films de fiction ?",o:["Alice Guy","Georges Méliès","Louis Lumière","Charles Pathé"]}
  ]}},
{id:"muet",nom:"Le Muet",ep:"1910 – 1929",lieu:"Berlin, Hollywood, Moscou",ic:"🎭",c1:"#2E2A3A",c2:"#6E5A8A",frag:"Fragment II : le geste",
 intro:"Le cinéma ne parle pas encore, mais il a appris à tout dire : la peur à Berlin, le rire à Hollywood, la révolution à Moscou. Un orchestre joue dans la fosse, la salle retient son souffle.",
 fin:"Ombres, rires et montage : le muet avait déjà tout inventé. Le deuxième fragment rejoint ta collection.",
 sc:[
 {k:"image",t:"Le décor tordu",txt:"Berlin, 1920. Dans un studio, les murs sont peints de travers et les ombres dessinées à même le décor. Un somnambule se réveille dans une boîte.",img:"img/caligari.jpg",q:"Dans quel film es-tu entré ?",
  o:[["Le Cabinet du docteur Caligari",1,"Bravo : le film-manifeste de l’expressionnisme allemand."],["Metropolis",0,"Metropolis, c’est une ville géante du futur. Ici, tout est petit et tordu."],["Nosferatu",0,"Pas de vampire ici, mais un somnambule."],["Le Golem",0,"Le Golem est une créature d’argile. Ce n’est pas lui."]],
  fact:"Les décors de Caligari sont des toiles peintes : même la lumière et les ombres sont dessinées. Le style traduit la folie du narrateur."},
 {k:"choix",t:"Dans la loge de Charlot",txt:"Hollywood. Un petit homme cherche son costume avant de tourner. « Il me manque quelque chose… ou alors on m’a glissé un intrus ! »",q:"Lequel de ces accessoires ne fait PAS partie de la panoplie de Charlot ?",
  o:[["Un monocle",1,"« Un monocle ? Je suis un vagabond, pas un baron ! »"],["Un chapeau melon",0,"« Mon melon ! Je ne sors jamais sans. »"],["Une canne en bambou",0,"« Ma canne, je la fais tournoyer à chaque scène. »"],["Des chaussures trop grandes",0,"« Elles me donnent ma démarche de canard ! »"]],
  fact:"Chaplin a composé Charlot en 1914 : pantalon trop large, veste trop étroite, chaussures trop grandes, petit chapeau et moustache."},
 {k:"image",t:"Les marches",txt:"Moscou, 1925. Le jeune Sergueï Eisenstein montre une scène où des soldats descendent en rythme un escalier immense. Une poussette dévale les marches.",img:"img/potemkine.jpg",q:"Où se déroule cette scène célèbre du Cuirassé Potemkine ?",
  o:[["L’escalier d’Odessa",1,"Exact : une des scènes les plus imitées de l’histoire du cinéma."],["La place Rouge",0,"Non, la scène se passe au bord de la mer Noire."],["Les marches de Montmartre",0,"On est loin de Paris !"],["Le pont de Brooklyn",0,"Ce n’est pas New York, mais un port de la mer Noire."]],
  fact:"Eisenstein construit la peur par le montage : des plans très courts, des visages, des pieds, la poussette… Brian De Palma la refait dans Les Incorruptibles."},
 {k:"paires",t:"Le grand banquet du muet",txt:"Les maîtres du muet sont réunis. Remets chaque cinéaste face au film qui l’a rendu célèbre.",
  p:[["Sergueï Eisenstein","Le Cuirassé Potemkine"],["F. W. Murnau","Nosferatu"],["Fritz Lang","Metropolis"],["Buster Keaton","Le Mécano de la « General »"],["D. W. Griffith","Intolérance"]],
  fact:"Keaton réalisait et jouait lui-même ses cascades : dans Le Mécano de la « General », il pilote une vraie locomotive."},
 {k:"seance",t:"La séance du ciné-club",txt:"Le ciné-club du quartier te confie sa soirée « Expressionnisme allemand ». Choisis les trois films à projeter.",need:3,
  o:[["Le Cabinet du docteur Caligari",1,"Le film fondateur (1920)."],["Nosferatu",1,"Murnau, 1922 : l’ombre du vampire dans l’escalier."],["Metropolis",1,"Fritz Lang, 1927 : la ville-machine."],["Le Kid",0,"Une comédie américaine de Chaplin, pas un film allemand."],["Le Cuirassé Potemkine",0,"Un film soviétique : c’est le montage russe, pas l’expressionnisme."],["Le Mécano de la « General »",0,"Un burlesque américain de Buster Keaton."]],
  fact:"Beaucoup de cinéastes allemands de cette époque, comme Lang ou Murnau, partiront ensuite à Hollywood, où leurs ombres inspireront le film noir."}
 ],
 boss:{nom:"Le Parlant",ic:"📢",txt:"1927. Une voix sort de l’écran : « Attendez, vous n’avez encore rien entendu ! » Le Parlant veut balayer les stars du muet. Montre-lui tout ce que le muet savait déjà faire.",
  q:[
  {img:"img/nosferatu.jpg",q:"Comment s’appelle ce vampire ?",o:["Le comte Orlok","Le comte Dracula","Le docteur Caligari","Le docteur Mabuse"]},
  {img:"img/intolerance.jpg",q:"Ces décors babyloniens géants viennent d’un film de D. W. Griffith (1916). Lequel ?",o:["Intolérance","Naissance d’une nation","Ben-Hur","Cabiria"]},
  {q:"Que montre l’effet Koulechov ?",o:["Le sens d’un plan dépend du plan qui l’entoure","Un acteur doit cligner des yeux","La couleur change les émotions","La musique est indispensable au film"]},
  {q:"Quel acteur était surnommé « l’homme qui ne rit jamais » ?",o:["Buster Keaton","Charlie Chaplin","Harold Lloyd","Max Linder"]},
  {img:"img/fantomas.jpg",q:"Ce génie du crime terrorise Paris dans les films de Louis Feuillade (1913). Qui est-ce ?",o:["Fantômas","Arsène Lupin","Judex","Le Fantôme de l’Opéra"]},
  {q:"En quelle année sort Le Chanteur de jazz, souvent présenté comme le premier film parlant ?",o:["1927","1919","1933","1939"]},
  {q:"Que mange Charlot dans La Ruée vers l’or pour tromper la faim ?",o:["Sa chaussure","Sa canne","Son chapeau","Une bougie"]}
  ]}},
{id:"agedor",nom:"L’Âge d’or d’Hollywood",ep:"1930 – 1959",lieu:"Hollywood, Californie",ic:"⭐",c1:"#5A1E1E",c2:"#C9973A",frag:"Fragment III : le rêve",
 intro:"Les grands studios règnent sur Hollywood. Les stars sont sous contrat, le Technicolor éclabousse les écrans et chaque semaine, des millions de spectateurs viennent rêver dans des palais du cinéma.",
 fin:"L’usine à rêves n’a plus de secret pour toi. Le troisième fragment scintille comme une étoile sur Hollywood Boulevard.",
 sc:[
 {k:"choix",t:"Le contrat",txt:"Un grand patron de studio te reçoit derrière un bureau immense : « Chez nous, on fait tout : on écrit, on tourne, on distribue, et on possède même les salles. Tu signes pour sept ans ? »",q:"Comment s’appelle ce système qui domine Hollywood ?",
  o:[["Le studio system",1,"« Bien vu, petit. La MGM, la Paramount, la Warner, la Fox et la RKO : les cinq grands. »"],["La Nouvelle Vague",0,"« La quoi ? Ça ne me dit rien. Revenez dans vingt ans. »"],["Le Dogme 95",0,"« Jamais entendu parler. Et ça sonne danois ! »"],["Le cinéma direct",0,"« Le cinéma direct, c’est le documentaire caméra à l’épaule. Pas chez moi ! »"]],
  fact:"En 1948, la Cour suprême américaine oblige les studios à vendre leurs salles (arrêt Paramount) : c’est le début de la fin du studio system."},
 {k:"image",t:"Le café de Rick",txt:"Un café au Maroc pendant la guerre, un pianiste nommé Sam, un patron désabusé et une femme qui revient de son passé…",img:"casablanca",q:"Dans quel film as-tu poussé la porte ?",
  o:[["Casablanca",1,"Exact : Michael Curtiz, 1942, avec Humphrey Bogart et Ingrid Bergman."],["Le Faucon maltais",0,"Bogart, oui, mais ici on est au Maroc, pas à San Francisco."],["Le Port de l’angoisse",0,"Bogart encore, mais celui-ci se passe en Martinique."],["Le Grand Sommeil",0,"Bogart joue un détective à Los Angeles dans celui-là."]],
  fact:"Casablanca a été tourné entièrement dans les studios Warner, en Californie. Personne ne savait comment le film finirait pendant le tournage."},
 {k:"ordre",t:"Les bobines du projectionniste",txt:"Le projectionniste du palais du cinéma a mélangé ses bobines. Remets ces films dans l’ordre de sortie.",
  items:[["Le Chanteur de jazz",1927],["Blanche-Neige et les Sept Nains",1937],["Le Magicien d’Oz",1939],["Citizen Kane",1941],["Chantons sous la pluie",1952]],
  fact:"En vingt-cinq ans, Hollywood passe du premier film parlant au Technicolor et au CinémaScope."},
 {k:"paires",t:"La soirée des Oscars",txt:"Les enveloppes se sont mélangées ! Remets chaque cinéaste face à son film.",
  p:[["Orson Welles","Citizen Kane"],["Billy Wilder","Certains l’aiment chaud"],["Alfred Hitchcock","Fenêtre sur cour"],["John Ford","La Prisonnière du désert"],["Victor Fleming","Autant en emporte le vent"]],
  fact:"Hitchcock n’a jamais remporté l’Oscar de la mise en scène, malgré cinq nominations."},
 {k:"seance",t:"La nuit du film noir",txt:"Le ciné-club organise une « Nuit du film noir » : détectives, femmes fatales, ombres et pluie. Choisis les trois films.",need:3,
  o:[["Le Faucon maltais",1,"John Huston, 1941 : Bogart en détective privé."],["Assurance sur la mort",1,"Billy Wilder, 1944 : un crime parfait… presque."],["Le Grand Sommeil",1,"Howard Hawks, 1946 : Bogart et Lauren Bacall."],["Chantons sous la pluie",0,"Il pleut, mais c’est une comédie musicale joyeuse !"],["Le Magicien d’Oz",0,"Un conte en Technicolor, pas un film noir."],["Blanche-Neige et les Sept Nains",0,"Le premier long métrage de Disney."]],
  fact:"L’expression « film noir » a été inventée par des critiques français, qui découvrent ces films américains d’un coup à la Libération."}
 ],
 boss:{nom:"Le Nabab",ic:"🎩",txt:"Le patron du studio veut couper ton film au montage : « Trop long, trop intelligent ! » Gagne son respect en répondant plus vite que ses assistants.",
  q:[
  {img:"vertigo",q:"James Stewart, San Francisco, une femme qui ressemble trop à une autre… Quel film d’Hitchcock (1958) ?",o:["Sueurs froides","Fenêtre sur cour","La Mort aux trousses","Les Oiseaux"]},
  {q:"Qu’est-ce que le code Hays ?",o:["Des règles de censure morale imposées aux films","Une technique d’enregistrement du son","Un syndicat d’acteurs","Une prime pour les succès"]},
  {q:"Quel est le dernier mot de Charles Foster Kane dans Citizen Kane ?",o:["Rosebud","Xanadu","Susan","Inquirer"]},
  {q:"Quel film de 1959 remporte onze Oscars, un record ?",o:["Ben-Hur","Les Dix Commandements","Autant en emporte le vent","Spartacus"]},
  {q:"Quel est le premier long métrage d’animation de Disney ?",o:["Blanche-Neige et les Sept Nains","Pinocchio","Fantasia","Bambi"]},
  {q:"Pourquoi Hollywood lance-t-il le CinémaScope en 1953 ?",o:["Pour concurrencer la télévision","Pour économiser la pellicule","Pour les films muets","Pour filmer en 3D sans lunettes"]},
  {q:"Qui danse sous la pluie dans Chantons sous la pluie ?",o:["Gene Kelly","Fred Astaire","Frank Sinatra","Dean Martin"]}
  ]}},
{id:"nv",nom:"La Nouvelle Vague",ep:"1959 – 1970",ic:"🎬",c1:"#1F3B4D",c2:"#5C8FA8",soon:1},
{id:"nh",nom:"Le Nouvel Hollywood",ep:"1967 – 1980",ic:"🚬",c1:"#4A2A12",c2:"#C26A2E",soon:1},
{id:"blockbuster",nom:"Les Années vidéo",ep:"1980 – 1999",ic:"📼",c1:"#2B1846",c2:"#C2408A",soon:1},
{id:"auj",nom:"Le Cinéma d’aujourd’hui",ep:"2000 – aujourd’hui",ic:"🌍",c1:"#123A35",c2:"#2E9C8A",soon:1}
];
function avSt(){const st=gst("aventure");st.lv=st.lv||{};return st;}
function avLv(id){return AV_LV.find(l=>l.id===id);}
function avUnlocked(l){const i=AV_LV.indexOf(l);return !l.soon&&(i===0||!!avSt().lv[AV_LV[i-1].id]);}
function avImg(x){if(!x)return null;if(x.indexOf("img/")===0)return x;const t=typeof TMDB!=="undefined"&&TMDB[x];return t&&(t.b||t.p)||null;}
function avStars(n){return '<span class="av-stars" aria-label="'+n+' étoile'+(n>1?"s":"")+' sur 3">'+"★".repeat(n)+'<span class="off">'+"★".repeat(3-n)+'</span></span>';}
function avStarsFor(err){return err<=1?3:err<=4?2:1;}

/* ---------- la carte ---------- */
/* ===== v92 : carte en affiches, rencontres, objets, pellicule, défi du jour, duel de répliques ===== */
const AV_POST={pionniers:"img/voyage-lune.jpg",muet:"img/caligari.jpg",agedor:"casablanca",nv:"a-bout-de-souffle",nh:"taxi-driver",blockbuster:"star-wars",auj:"parasite"};
const AV_COST=12;
function avPoster(x){if(!x)return null;if(x.indexOf("img/")===0)return x;const t=typeof TMDB!=="undefined"&&TMDB[x];return t&&(t.p||t.b)||null;}
function avPoT(title){const f=findFilmByTitle(String(title).replace(/\s*\(\d{4}\)\s*$/,""));const u=f&&avPoster(f.id);return u?'<img loading="lazy" decoding="async" class="av-fp" src="'+esc(u)+'" alt="" loading="lazy">':"";}
function avMeet(s){const u=avPoster(s.pic);return '<div class="av-meet">'+(u?'<img loading="lazy" decoding="async" src="'+esc(u)+'" alt="">':'')+'<div><small>Rencontre</small><b>'+esc(s.who)+'</b><span>'+s.obj.ic+' en jeu : '+esc(s.obj.nom)+'</span></div></div>';}
/* données ajoutées : une rencontre par époque jouable, en dernière scène */
[["pionniers",{k:"rencontre",t:"Rencontre avec Méliès",txt:"Le maître du studio de verre t’attend, cape de magicien sur les épaules : « Tu as vu tous mes tours. Une dernière question, et je te confie ma clé ! »",who:"Georges Méliès",pic:"img/voyage-lune.jpg",q:"Pour Le Voyage dans la Lune, Méliès s’est inspiré de Jules Verne et de quel autre écrivain ?",
 o:[["H. G. Wells",1,"« Les Premiers Hommes dans la Lune : bien vu ! »"],["Mary Shelley",0,"« Frankenstein, c’est une tout autre histoire ! »"],["Edgar Poe",0,"« Poe écrit des contes macabres, pas des voyages en obus. »"],["Lewis Carroll",0,"« Alice tombe dans un terrier, pas sur la Lune. »"]],
 fact:"Le Voyage dans la Lune (1902) mêle De la Terre à la Lune de Jules Verne et Les Premiers Hommes dans la Lune de H. G. Wells.",obj:{id:"cle-verre",ic:"🗝️",nom:"La clé du studio de verre",txt:"Au duel : écarte deux mauvaises réponses, une fois."}}],
 ["muet",{k:"rencontre",t:"Rencontre avec Murnau",txt:"Dans l’ombre d’un studio berlinois, F. W. Murnau règle un éclairage : « Les ombres racontent mieux que les mots. Réponds juste et je te prête ma lanterne. »",who:"F. W. Murnau",pic:"img/nosferatu.jpg",q:"En 1922, Murnau adapte Dracula sans en avoir les droits. Quel est le titre de son film ?",
 o:[["Nosferatu",1,"« Le comte Orlok, l’ombre sur l’escalier : un classique ! »"],["Le Cabinet du docteur Caligari",0,"« Caligari est de Robert Wiene, et ce n’est pas un vampire. »"],["Le Golem",0,"« Le Golem vient d’une légende pragoise, pas de Transylvanie. »"],["Metropolis",0,"« Metropolis, c’est Fritz Lang, et de la science-fiction. »"]],
 fact:"La veuve de Bram Stoker a gagné son procès : les copies de Nosferatu devaient être détruites. Heureusement, certaines ont survécu.",obj:{id:"lanterne",ic:"🏮",nom:"La lanterne expressionniste",txt:"Au duel : écarte deux mauvaises réponses, une fois."}}],
 ["agedor",{k:"rencontre",t:"Rencontre avec Hitchcock",txt:"Un homme corpulent, silhouette en ombre chinoise, t’attend près d’un champ de maïs : « Bonsoir. Une seule question, et vous aurez mon profil. »",who:"Alfred Hitchcock",pic:"mort-aux-trousses",q:"Dans quel film d’Hitchcock Cary Grant est-il poursuivi par un avion dans un champ de maïs ?",
 o:[["La Mort aux trousses",1,"« Un champ désert, un avion qui arrive… Exactement. »"],["Psychose",0,"« Dans Psychose, personne ne fuit un avion. »"],["Les Oiseaux",0,"« Des oiseaux, oui, mais pas d’avion ! »"],["Fenêtre sur cour",0,"« Là, c’est un voisin qu’on observe depuis un fauteuil. »"]],
 fact:"La scène de l’avion épandeur de La Mort aux trousses (1959) se déroule en plein jour, en pleine campagne : tout le contraire du suspense classique.",obj:{id:"silhouette",ic:"🎩",nom:"La silhouette du maître",txt:"Au duel : écarte deux mauvaises réponses, une fois."}}]
].forEach(x=>{const l=AV_LV.find(y=>y.id===x[0]);if(l&&l.sc&&!l.sc.some(y=>y.k==="rencontre"))l.sc.push(x[1]);});

function avSt2(){const st=avSt();st.obj=st.obj||{};st.sd=st.sd||{};st.film=+st.film||0;return st;}
function avFilm(n){const st=avSt2();st.film+=n;}
function avWinReward(){
  const g=G.av,st=avSt2(),s=g.l.sc[g.i],key=g.l.id+":"+g.i;
  if(!st.sd[key]){st.sd[key]=1;st.film++;}
  if(s.obj)st.obj[g.l.id]=s.obj.id;
  save();
}
function avObjOf(l){const st=avSt2(),id=st.obj[l.id];const r=(l.sc||[]).find(x=>x.obj&&x.obj.id===id);return r?r.obj:null;}
function avObjBtn(B){
  const o=avObjOf(G.av.l);if(!o)return "";
  return B.used?'<p class="av-objuse used">'+o.ic+' '+esc(o.nom)+' · utilisé</p>':(B.fb||B.lock?'':'<button class="av-objuse" data-act="avn-obj">'+o.ic+' Utiliser « '+esc(o.nom)+' » <small>(une fois)</small></button>');
}
ACTS["avn-obj"]=()=>{
  const g=G.av,B=g&&g.boss;if(!B||B.used||B.lock)return;const q=B.qs[B.j];
  const wr=[];B.opts.forEach((o,k)=>{if(o!==q.o[0])wr.push(k);});
  B.hide=shuffle(wr).slice(0,2);B.used=true;clearTimeout(B.tid);avBossDraw();
};
function avAfterBoss(){const g=G.av;if(avDuelReady(g.l))avDuelStart();else avFinish();}

/* ----- duel final de répliques (époques parlantes) ----- */
const AV_DUEL_T=10;
function avYears(l){const m=String(l.ep).match(/(\d{4})\D+(\d{4})/);return m?[+m[1],+m[2]]:null;}
function avDuelPool(l){const y=avYears(l);if(!y||typeof J2==="undefined"||!J2.repliques)return [];return J2.repliques.filter(r=>r.a>=y[0]&&r.a<=y[1]);}
function avDuelReady(l){return avDuelPool(l).length>=8;}
function avDuelStart(){
  const g=G.av,pool=avDuelPool(g.l),all=Array.from(new Set(J2.repliques.map(r=>r.t)));
  const qs=shuffle(pool.slice()).slice(0,5).map(r=>({r:r.r,good:r.t,a:r.a,opts:shuffle([r.t].concat(shuffle(all.filter(t=>t!==r.t)).slice(0,3)))}));
  g.duel={qs:qs,j:0,lives:3,ok:0,fb:null,lock:false,started:false};avDuelDraw();
}
function avDuelDraw(){
  const g=G.av,D=g.duel,l=g.l,n=D.qs.length;
  const head='<div class="av-boss" style="--c1:'+l.c1+';--c2:'+l.c2+'"><span class="av-bic">🎬</span><div><p class="eyebrow">Duel final</p><h2>Qui a dit ça ?</h2><div class="av-hp">'+D.qs.map((x,i)=>'<i class="'+(i<D.ok?"off":"")+'"></i>').join("")+'</div><p class="av-dl">'+"🎞️".repeat(D.lives)+'<span class="lost">'+"🎞️".repeat(3-D.lives)+'</span></p></div></div>';
  if(!D.started){app().innerHTML=avTop()+'<div class="av-play">'+head+'<div class="av-bubble"><span class="av-guide">🎞️</span><p><b>Bobinette</b>Le gardien est à terre, mais le Grand Projecteur exige un dernier duel : '+n+' répliques de l’époque, '+AV_DUEL_T+' secondes chacune, trois bobines. Retrouve le film de chaque réplique !</p></div><section class="card"><button class="btn primary" data-act="avd2-go">Lancer le duel final</button></section></div>';return;}
  const q=D.qs[D.j];
  app().innerHTML=avTop()+'<div class="av-play">'+head+'<section class="card av-card">'+(D.fb?'':'<div class="av-timer"><i style="animation-duration:'+AV_DUEL_T+'s"></i></div>')+'<p class="replique">« '+esc(q.r)+' »</p><div class="opts">'+q.opts.map((o,k)=>{const po=avPoT(o);return '<button class="opt'+(D.fb&&o===q.good?" right":"")+(D.fb&&D.fb.k===k&&!D.fb.ok?" wrong":"")+'" data-act="avd2-a" data-k="'+k+'"'+(D.lock?" disabled":"")+'><span class="k">'+"ABCD"[k]+'</span>'+(po?po:'')+'<span>'+esc(o)+'</span></button>';}).join("")+'</div>'+(D.fb?'<p class="fb '+(D.fb.ok?"ok":"ko")+'">'+(D.fb.ok?"💥 Touché ! ("+q.a+")":D.fb.k<0?"⏱ Trop tard ! C’était "+esc(q.good):"✗ Raté ! C’était "+esc(q.good))+'</p>':'')+'</section></div>';
  if(!D.lock){clearTimeout(D.tid);D.tid=setTimeout(()=>avDuelAns(-1),AV_DUEL_T*1000);STOPPERS.push(()=>clearTimeout(D.tid));}
}
ACTS["avd2-go"]=()=>{G.av.duel.started=true;avDuelDraw();};
ACTS["avd2-a"]=el=>avDuelAns(+el.dataset.k);
function avDuelAns(k){
  const g=G.av;if(!g||!g.duel)return;const D=g.duel;if(D.lock||!document.querySelector(".av-boss"))return;
  clearTimeout(D.tid);D.lock=true;const q=D.qs[D.j],ok=k>=0&&q.opts[k]===q.good;D.fb={k:k,ok:ok};
  if(ok)D.ok++;else{D.lives=g.sans?0:D.lives-1;g.err++;}
  avDuelDraw();
  const tid=setTimeout(()=>{
    D.fb=null;D.lock=false;
    if(D.lives<=0&&g.sans&&typeof avSansFail==="function"){avSansFail("duel");return;}
    if(D.lives<=0){app().innerHTML=avTop()+'<section class="card av-burn"><p class="av-big">🔥</p><h2>Le duel s’enflamme !</h2><p>Tu as perdu tes trois bobines. Le gardien reste à terre : tu rejoues seulement le duel final.</p><div class="row"><button class="btn primary" data-act="avd2-retry">Rejouer le duel</button><a class="btn ghost" href="#jeu-aventure">Retour à la carte</a></div></section>';return;}
    if(D.ok>=D.qs.length){avFilm(5);avFinish();return;}
    D.j++;
    if(D.j>=D.qs.length){avDuelStart();g.duel.started=true;avDuelDraw();return;}
    avDuelDraw();
  },ok?900:1900);
  STOPPERS.push(()=>clearTimeout(tid));
}
ACTS["avd2-retry"]=()=>{avDuelStart();};

/* ----- défi du jour : 3 questions, une époque différente chaque jour ----- */
const AV_DQ=3,AV_DT=15;
function avDailyLv(){const l=AV_LV.filter(x=>!x.soon&&avUnlocked(x)&&x.boss);return l.length?l[dayNum()%l.length]:null;}
function avDailyQs(l){const n=l.boss.q.length,d=dayNum(),idx=[];for(let i=0;idx.length<Math.min(AV_DQ,n)&&i<50;i++){const k=(d*5+i*Math.max(2,Math.floor(n/3)))%n;if(!idx.includes(k))idx.push(k);}return idx.map(k=>l.boss.q[k]);}
ACTS["avn-daily"]=()=>{
  const st=avSt2();if(st.dDay===todayStr())return;const l=avDailyLv();if(!l)return;
  G.avd={l:l,qs:avDailyQs(l).map(q=>Object.assign({},q,{opts:shuffle(q.o.slice())})),j:0,ok:0,fb:null,lock:false};avdDraw();
};
function avdDraw(){
  const D=G.avd,l=D.l,q=D.qs[D.j],u=avPoster(AV_POST[l.id]);
  app().innerHTML=back("#jeu-aventure","La carte")+'<div class="av-play"><div class="av-boss" style="--c1:'+l.c1+';--c2:'+l.c2+'">'+(u?'<img loading="lazy" decoding="async" class="av-bimg" src="'+esc(u)+'" alt="">':'<span class="av-bic">'+l.ic+'</span>')+'<div><p class="eyebrow">Défi du jour · '+esc(l.ep)+'</p><h2>'+esc(l.nom)+'</h2><p class="av-dl">Question '+(D.j+1)+' / '+D.qs.length+' · '+D.ok+' juste'+(D.ok>1?'s':'')+'</p></div></div>'+
    '<section class="card av-card">'+(D.fb?'':'<div class="av-timer"><i style="animation-duration:'+AV_DT+'s"></i></div>')+(q.img&&avImg(q.img)?'<div class="av-img small"><img loading="lazy" decoding="async" src="'+esc(avImg(q.img))+'" alt=""></div>':'')+'<p class="qtext">'+esc(q.q)+'</p><div class="opts">'+q.opts.map((o,k)=>'<button class="opt'+(D.fb&&o===q.o[0]?" right":"")+(D.fb&&D.fb.k===k&&!D.fb.ok?" wrong":"")+'" data-act="avd-a" data-k="'+k+'"'+(D.lock?" disabled":"")+'><span class="k">'+"ABCD"[k]+'</span><span>'+esc(o)+'</span></button>').join("")+'</div>'+(D.fb?'<p class="fb '+(D.fb.ok?"ok":"ko")+'">'+(D.fb.ok?"✓ Exact !":D.fb.k<0?"⏱ Trop tard ! C’était : "+esc(q.o[0]):"✗ C’était : "+esc(q.o[0]))+'</p>':'')+'</section></div>';
  if(!D.lock){clearTimeout(D.tid);D.tid=setTimeout(()=>avdAns(-1),AV_DT*1000);STOPPERS.push(()=>clearTimeout(D.tid));}
}
ACTS["avd-a"]=el=>avdAns(+el.dataset.k);
function avdAns(k){
  const D=G.avd;if(!D||D.lock||!document.querySelector(".av-play"))return;clearTimeout(D.tid);D.lock=true;
  const q=D.qs[D.j],ok=k>=0&&q.opts[k]===q.o[0];D.fb={k:k,ok:ok};if(ok)D.ok++;avdDraw();
  const tid=setTimeout(()=>{
    D.fb=null;D.lock=false;D.j++;
    if(D.j<D.qs.length){avdDraw();return;}
    const st=avSt2(),yest=dayNum()-1;
    st.dStreak=(st.dLast===yest?(st.dStreak||0):0)+1;st.dLast=dayNum();st.dDay=todayStr();st.dOk=D.ok;
    const bob=D.ok+(D.ok===D.qs.length?2:0),xp=gameGain(D.ok*3);st.film+=bob;markActive();save();
    app().innerHTML=back("#jeu-aventure","La carte")+'<div class="av-win" style="--c1:'+D.l.c1+';--c2:'+D.l.c2+'"><div class="av-stamp"><span>'+D.l.ic+'</span><b>Défi du jour</b><small>'+esc(D.l.nom)+'</small></div><h1>'+D.ok+' / '+D.qs.length+'</h1><p>'+(D.ok===D.qs.length?"Sans faute ! Bobinette est bluffée.":D.ok?"Pas mal ! Reviens demain, une autre époque t’attend.":"Dur, dur… Reviens demain pour te rattraper.")+'</p><div class="row" style="justify-content:center"><span class="pill gold">+'+bob+' bobine'+(bob>1?'s':'')+' de pellicule</span>'+(xp?'<span class="pill gold">+'+xp+' XP</span>':'')+'<span class="pill">Série : '+st.dStreak+' jour'+(st.dStreak>1?'s':'')+'</span></div><div class="row" style="justify-content:center;margin-top:16px"><a class="btn primary" href="#jeu-aventure">Retour à la carte</a></div></div>';
    G.avd=null;
  },ok?800:1700);
  STOPPERS.push(()=>clearTimeout(tid));
}
ACTS["avn-trade"]=()=>{
  const st=avSt2();if(st.film<AV_COST){toast("Il te faut "+AV_COST+" bobines de pellicule.");return;}
  st.film-=AV_COST;S.bonusPacks=(S.bonusPacks||0)+1;save();toast("Une pochette de cartes en échange de "+AV_COST+" bobines !");viewAventure();
};

/* ----- la carte : affiches, pellicule, objets ----- */
function viewAventure(){
  setTab("jouer");
  const st=avSt2(),done=AV_LV.filter(l=>st.lv[l.id]).length,stars=AV_LV.reduce((s,l)=>s+((st.lv[l.id]&&st.lv[l.id].stars)||0),0);
  const dl=avDailyLv(),dd=st.dDay===todayStr();
  const posters=AV_LV.map(l=>avPoster(AV_POST[l.id])).filter(Boolean);
  const strip='<div class="avm-strip" aria-label="Ma pellicule : '+done+' fragments sur 7">'+AV_LV.map((l,i)=>{const got=!!st.lv[l.id],u=avPoster(AV_POST[l.id]);return '<div class="avm-fr'+(got?" got":"")+'" title="'+esc(got?l.frag:"Fragment "+(i+1))+'" style="--c1:'+l.c1+';--c2:'+l.c2+'">'+(got&&u?'<img loading="lazy" decoding="async" src="'+esc(u)+'" alt="">':'<span>'+(got?l.ic:"?")+'</span>')+'<small>'+(i+1)+'</small></div>';}).join("")+'</div>';
  const objs=AV_LV.map(l=>({l:l,o:avObjOf(l)})).filter(x=>x.o);
  const inv='<div class="avm-inv">'+(objs.length?objs.map(x=>'<span class="avm-ob" title="'+esc(x.o.txt)+'">'+x.o.ic+' <b>'+esc(x.o.nom)+'</b></span>').join(""):'<span class="muted">Aucun objet : chaque époque cache une rencontre avec un cinéaste, qui te confie un objet utile contre le gardien.</span>')+'</div>';
  const cards=AV_LV.map((l,i)=>{
    const res=st.lv[l.id],open=avUnlocked(l),cur=open&&!res,u=avPoster(AV_POST[l.id]);
    const state=res?avStars(res.stars):l.soon?'<small class="av-soon">Bientôt</small>':!open?'<small>🔒 Termine l’époque précédente</small>':'<small class="av-go">▶ À toi de jouer</small>';
    const inner='<span class="avm-p" style="--c1:'+l.c1+';--c2:'+l.c2+'">'+(u?'<img loading="lazy" decoding="async" src="'+esc(u)+'" alt="" loading="lazy">':'<i>'+l.ic+'</i>')+'<em>'+(i+1)+'</em>'+(res?'<b class="avm-ok">✓</b>':'')+'</span><span class="avm-t"><small>'+esc(l.ep)+'</small><b>'+esc(l.nom)+'</b><span>'+esc(l.lieu)+'</span>'+state+(res&&avObjOf(l)?'<span class="avm-got">'+avObjOf(l).ic+' '+esc(avObjOf(l).nom)+'</span>':'')+'</span>';
    return open?'<button class="avm-c'+(cur?" cur":"")+(res?" done":"")+'" data-act="avn-open" data-v="'+l.id+'">'+inner+'</button>':'<div class="avm-c lock">'+inner+'</div>';
  }).join("");
  app().innerHTML=back("#jouer","Jouer")+
    '<section class="avm-hero">'+(posters.length?'<div class="avm-collage">'+posters.concat(posters).slice(0,7).map(p=>'<img loading="lazy" decoding="async" src="'+esc(p)+'" alt="" loading="lazy">').join("")+'</div>':'')+'<div class="avm-ht"><p class="eyebrow">Aventure · version bêta</p><h1>La Carte du cinéma</h1><p class="lede">Sept fragments de pellicule se sont perdus dans l’histoire. Pars les retrouver avec Bobinette.</p>'+
    '<div class="row"><span class="pill">'+done+' / 7 fragments</span><span class="pill">'+stars+' ★</span><span class="pill gold">🎞️ '+st.film+' bobine'+(st.film>1?'s':'')+' de pellicule</span></div></div></section>'+
    '<section class="lb-sec">'+lbHead("MA PELLICULE")+strip+'</section>'+
    (dl?'<section class="lb-sec">'+lbHead("DÉFI DU JOUR")+'<div class="avm-daily"><span class="avm-dp">'+(avPoster(AV_POST[dl.id])?'<img loading="lazy" decoding="async" src="'+esc(avPoster(AV_POST[dl.id]))+'" alt="">':'<i>'+dl.ic+'</i>')+'</span><div><b>'+esc(dl.nom)+' · '+esc(dl.ep)+'</b><span class="muted">'+(dd?"Fait aujourd’hui : "+st.dOk+" / "+AV_DQ+". Série en cours : "+(st.dStreak||0)+" jour"+((st.dStreak||0)>1?"s":"")+". Reviens demain pour une autre époque.":AV_DQ+" questions chronométrées ("+AV_DT+" s), une époque différente chaque jour. Jusqu’à "+(AV_DQ+2)+" bobines de pellicule.")+'</span></div>'+(dd?'':'<button class="btn primary" data-act="avn-daily">Relever le défi</button>')+'</div></section>':'')+
    '<section class="lb-sec">'+lbHead("LES ÉPOQUES")+'<div class="avm-grid">'+cards+'</div></section>'+
    '<section class="lb-sec">'+lbHead("MES OBJETS")+inv+'</section>'+
    '<section class="lb-sec">'+lbHead("ÉCHANGER")+'<div class="avm-daily"><span class="avm-dp"><i>🎴</i></span><div><b>'+AV_COST+' bobines de pellicule = 1 pochette de cartes</b><span class="muted">Tu en gagnes à chaque scène réussie (une fois), contre les gardiens, aux duels finaux et au défi du jour.</span></div><button class="btn'+(st.film>=AV_COST?" primary":"")+'" data-act="avn-trade"'+(st.film>=AV_COST?"":" disabled")+'>Échanger ('+st.film+' / '+AV_COST+')</button></div></section>';
}
ROUTES["jeu-aventure"]=viewAventure;

/* ---------- fiche d'époque ---------- */
function avOpen(id){
  const l=avLv(id);if(!l||!avUnlocked(l))return viewAventure();
  const st=avSt(),res=st.lv[l.id],cur=st.cur&&st.cur.id===l.id?st.cur:null;
  const steps=l.sc.map((s,i)=>'<li class="'+(res||(cur&&cur.i>i)?"ok":cur&&cur.i===i?"now":"")+'"><span>'+(i+1)+'</span>'+(res||(cur&&cur.i>i)?esc(s.t):"Scène mystère")+'</li>').join("")+'<li class="boss'+(res?" ok":"")+'"><span>'+l.boss.ic+'</span>'+(res?esc(l.boss.nom):"Le gardien de l’époque")+'</li>';
  app().innerHTML=back("#jeu-aventure","La carte")+
    '<section class="av-ep" style="--c1:'+l.c1+';--c2:'+l.c2+'"><span class="av-ep-ic">'+l.ic+'</span><p class="eyebrow">'+esc(l.ep)+' · '+esc(l.lieu)+'</p><h1>'+esc(l.nom)+'</h1><p>'+esc(l.intro)+'</p>'+(res?'<p>'+avStars(res.stars)+' · '+esc(l.frag)+'</p>':'')+'</section>'+
    '<div class="av-bubble"><span class="av-guide">🎞️</span><p><b>Bobinette</b>'+(res?"On repart ? Fais mieux pour gagner plus d’étoiles !":cur?"On reprend là où on s’était arrêtés. Courage !":"Trois bobines de pellicule, "+l.sc.length+" scènes (dont une rencontre qui te donne un objet), et un gardien à battre. Si tu perds tes trois bobines, on recommence la scène. Prêt ?")+'</p></div>'+
    '<ol class="av-steps">'+steps+'</ol>'+
    '<div class="row" style="margin-top:16px">'+(cur&&!res?'<button class="btn primary" data-act="avn-start" data-v="'+l.id+'" data-r="1">Reprendre (scène '+(cur.i+1)+')</button><button class="btn ghost" data-act="avn-start" data-v="'+l.id+'">Recommencer l’époque</button>':'<button class="btn primary" data-act="avn-start" data-v="'+l.id+'">'+(res?"Rejouer l’époque":"Partir à l’aventure")+'</button>')+'</div>';
}
ACTS["avn-open"]=el=>{location.hash="jeu-aventure-"+el.dataset.v;};
PATTERNS.push({re:/^jeu-aventure-([a-z]+)$/,fn:m=>avOpen(m[1])});

/* ---------- partie ---------- */
function avStart(id,resume){
  const l=avLv(id),st=avSt(),cur=resume&&st.cur&&st.cur.id===id?st.cur:null;
  G.av={l:l,i:cur?cur.i:0,err:cur?cur.err||0:0,lives:3,fb:null,ok:false};
  avScene();
}
function avSave(){const g=G.av,st=avSt();st.cur={id:g.l.id,i:g.i,err:g.err};st.played=(st.played||0)+1;save();}
function avTop(){
  const g=G.av,l=g.l,n=l.sc.length;
  const dots=l.sc.map((s,i)=>'<i class="'+(i<g.i?"ok":i===g.i?"now":"")+'"></i>').join("")+'<i class="boss'+(g.i>=n?" now":"")+'">'+l.boss.ic+'</i>';
  return '<div class="av-top" style="--c1:'+l.c1+';--c2:'+l.c2+'"><a class="back" href="#jeu-aventure-'+l.id+'">← '+esc(l.nom)+'</a><span class="av-dots">'+dots+'</span><span class="av-lives" aria-label="'+g.lives+' bobines">'+"🎞️".repeat(g.lives)+'<span class="lost">'+"🎞️".repeat(3-g.lives)+'</span></span></div>';
}
function avHurt(){
  const g=G.av;g.err++;g.lives--;
  const b=document.querySelector(".av-play");if(b){b.classList.remove("shake");void b.offsetWidth;b.classList.add("shake");}
  return g.lives<=0;
}
function avLose(boss){
  const g=G.av;g.lost=true;
  app().innerHTML=avTop()+'<section class="card av-burn"><p class="av-big">🔥</p><h2>La pellicule a pris feu !</h2><p>Tu as perdu tes trois bobines'+(boss?" face à "+esc(g.l.boss.nom):"")+'. Bobinette a sauvé ta progression : tu reprends '+(boss?"le duel":"cette scène")+' avec trois bobines neuves.</p><div class="row"><button class="btn primary" data-act="avn-retry">Réessayer</button><a class="btn ghost" href="#jeu-aventure">Retour à la carte</a></div></section>';
}
ACTS["avn-retry"]=()=>{const g=G.av;if(!g)return viewAventure();g.lives=3;g.lost=false;g.fb=null;g.ok=false;avScene();};
function avScene(){
  const g=G.av,l=g.l;
  if(g.i>=l.sc.length)return avBoss();
  const s=l.sc[g.i];
  if(!g.state||g.state.for!==g.i){
    g.state={for:g.i};
    if(s.k==="ordre")g.state.items=shuffleNot(s.items.slice(),s.items);
    if(s.k==="paires"){g.state.right=shuffleNot(s.p.map(x=>x[1]),s.p.map(x=>x[1]));g.state.done={};g.state.sel=null;}
    if(s.k==="seance")g.state.pick={};
    if(s.k==="choix"||s.k==="image"||s.k==="rencontre"){g.state.opts=shuffle(s.o.slice());g.state.wrong={};}
    if(s.k==="seance")g.state.opts=shuffle(s.o.slice());
  }
  avDraw();
}
function shuffleNot(a,ref){for(let k=0;k<8;k++){const b=shuffle(a.slice());if(JSON.stringify(b)!==JSON.stringify(ref))return b;}return a;}
function avDraw(){
  const g=G.av,l=g.l,s=l.sc[g.i],S2=g.state;let body="";
  const bubble=(s.k==="rencontre"?avMeet(s):"")+'<div class="av-bubble"><span class="av-guide">🎞️</span><p><b>'+esc(s.t)+'</b>'+esc(s.txt)+'</p></div>';
  if(s.k==="choix"||s.k==="image"||s.k==="rencontre"){
    const im=s.k==="image"?avImg(s.img):null;
    body=(im?'<div class="av-img"><img loading="lazy" decoding="async" src="'+esc(im)+'" alt="Image mystère" loading="eager"></div>':'')+'<p class="qtext">'+esc(s.q)+'</p><div class="opts">'+S2.opts.map((o,i)=>{const w=S2.wrong[i],r=g.ok&&o[1];return '<button class="opt'+(r?" right":"")+(w?" wrong":"")+'" data-act="avn-pick" data-i="'+i+'"'+(g.ok||w?" disabled":"")+'><span class="k">'+"ABCD"[i]+'</span><span>'+esc(o[0])+(w?'<small class="av-r">'+esc(o[2])+'</small>':'')+(r?'<small class="av-r">'+esc(o[2])+'</small>':'')+'</span></button>';}).join("")+'</div>';
  }else if(s.k==="ordre"){
    const sorted=S2.items.slice().sort((a,b)=>a[1]-b[1]),N=S2.items.length;
    body='<div class="fr-axis"><span>Plus ancien</span><span>Plus récent</span></div><ol class="frise">'+S2.items.map((it,i)=>{const ok=g.ok||(S2.checked&&sorted[i]===it);return '<li class="fr-it'+(S2.checked||g.ok?(ok?" ok":" ko"):"")+'"><span class="fr-n">'+(i+1)+'</span><span class="fr-t"><b>'+esc(it[0])+'</b></span>'+(g.ok?'<span class="fr-y">'+it[1]+'</span>':'<span class="fr-b"><button class="mini" data-act="avn-mv" data-i="'+i+'" data-d="-1" aria-label="Monter"'+(i===0?" disabled":"")+'>↑</button><button class="mini" data-act="avn-mv" data-i="'+i+'" data-d="1" aria-label="Descendre"'+(i===N-1?" disabled":"")+'>↓</button></span>')+'</li>';}).join("")+'</ol>'+
      (g.ok?'':'<div class="row">'+(S2.checked?'<span class="fb ko">'+S2.good+' / '+N+' bien placés. Une bobine perdue, réessaie !</span>':'')+'<button class="btn primary" data-act="avn-ord">Valider l’ordre</button></div>');
  }else if(s.k==="paires"){
    const left=s.p.map(x=>x[0]);
    body='<p class="muted">Touche un nom à gauche, puis son œuvre à droite.</p><div class="av-pairs"><div>'+left.map((x,i)=>'<button class="opt'+(S2.done[x]?" right":"")+(S2.sel===i?" sel":"")+'" data-act="avn-pl" data-i="'+i+'"'+(S2.done[x]?" disabled":"")+'>'+esc(x)+'</button>').join("")+'</div><div>'+S2.right.map((x,i)=>{const used=Object.values(S2.done).includes(x);return '<button class="opt'+(used?" right":"")+(S2.bad===i?" wrong":"")+'" data-act="avn-pr" data-i="'+i+'"'+(used?" disabled":"")+'>'+esc(x)+'</button>';}).join("")+'</div></div>';
  }else if(s.k==="seance"){
    const n=Object.keys(S2.pick).filter(k=>S2.pick[k]).length;
    body='<p class="qtext">Programme : '+n+' / '+s.need+' films choisis</p><div class="av-seance">'+S2.opts.map((o,i)=>{const on=S2.pick[i],bad=S2.bad&&S2.bad[i],r=g.ok&&o[1];return '<button class="av-film'+(on?" on":"")+(bad?" ko":"")+(r?" ok":"")+'" data-act="avn-sp" data-i="'+i+'"'+(g.ok?" disabled":"")+'>'+(avPoT(o[0])||'<span class="av-tk">🎟️</span>')+'<b>'+esc(o[0])+'</b>'+(bad||r?'<small>'+esc(o[2])+'</small>':'')+'</button>';}).join("")+'</div>'+
      (g.ok?'':'<div class="row"><button class="btn primary" data-act="avn-sv"'+(n!==s.need?" disabled":"")+'>Projeter la séance</button></div>');
  }
  const after=g.ok?'<div class="av-fact"><p class="eyebrow">Dans les coulisses</p><p>'+esc(s.fact)+'</p>'+(s.obj?'<p class="av-obj"><span>'+s.obj.ic+'</span><b>Objet obtenu : '+esc(s.obj.nom)+'</b><small>'+esc(s.obj.txt)+'</small></p>':'')+'<div class="row"><button class="btn primary" data-act="avn-next">'+(g.i+1>=l.sc.length?"Affronter "+esc(l.boss.nom)+" "+l.boss.ic:"Scène suivante →")+'</button></div></div>':'';
  app().innerHTML=avTop()+'<div class="av-play">'+bubble+'<section class="card av-card">'+body+after+'</section></div>';
}
function avWin(){avWinReward();G.av.ok=true;avDraw();const f=document.querySelector(".av-fact");if(f)f.scrollIntoView({behavior:"smooth",block:"nearest"});}
ACTS["avn-start"]=el=>{avStart(el.dataset.v,el.dataset.r==="1");};
ACTS["avn-pick"]=el=>{
  const g=G.av,S2=g.state,o=S2.opts[+el.dataset.i];if(g.ok||!o)return;
  if(o[1]){avWin();return;}
  S2.wrong[+el.dataset.i]=1;avDraw();if(avHurt())avLater(()=>avLose(false),900);else avTopRefresh();
};
function avLater(fn,ms){const tid=setTimeout(()=>{if(document.querySelector(".av-play"))fn();},ms);STOPPERS.push(()=>clearTimeout(tid));}
function avTopRefresh(){const t=document.querySelector(".av-top");if(t)t.outerHTML=avTop();}
ACTS["avn-mv"]=el=>{const it=G.av.state.items,i=+el.dataset.i,j=i+(+el.dataset.d);if(j<0||j>=it.length)return;[it[i],it[j]]=[it[j],it[i]];G.av.state.checked=false;avDraw();};
ACTS["avn-ord"]=()=>{
  const g=G.av,S2=g.state,sorted=S2.items.slice().sort((a,b)=>a[1]-b[1]);
  S2.good=S2.items.filter((x,i)=>sorted[i]===x).length;
  if(S2.good===S2.items.length){avWin();return;}
  S2.checked=true;avDraw();if(avHurt())avLater(()=>avLose(false),900);else avTopRefresh();
};
ACTS["avn-pl"]=el=>{const S2=G.av.state;S2.sel=+el.dataset.i;S2.bad=null;avDraw();};
ACTS["avn-pr"]=el=>{
  const g=G.av,s=g.l.sc[g.i],S2=g.state;if(S2.sel==null){toast("Choisis d’abord un nom à gauche.");return;}
  const L=s.p[S2.sel],R=S2.right[+el.dataset.i];
  if(L[1]===R){S2.done[L[0]]=R;S2.sel=null;S2.bad=null;if(Object.keys(S2.done).length===s.p.length)avWin();else avDraw();return;}
  S2.bad=+el.dataset.i;avDraw();if(avHurt())avLater(()=>avLose(false),900);else avTopRefresh();
};
ACTS["avn-sp"]=el=>{const g=G.av,s=g.l.sc[g.i],S2=g.state,i=+el.dataset.i;const n=Object.keys(S2.pick).filter(k=>S2.pick[k]).length;if(!S2.pick[i]&&n>=s.need){toast("Ta séance est complète : retire un film d’abord.");return;}S2.pick[i]=!S2.pick[i];S2.bad=null;avDraw();};
ACTS["avn-sv"]=()=>{
  const g=G.av,S2=g.state,bad={};let nb=0;
  Object.keys(S2.pick).forEach(k=>{if(S2.pick[k]&&!S2.opts[k][1]){bad[k]=1;nb++;S2.pick[k]=false;}});
  if(!nb){avWin();return;}
  S2.bad=bad;avDraw();if(avHurt())avLater(()=>avLose(false),900);else avTopRefresh();
};
ACTS["avn-next"]=()=>{const g=G.av;g.i++;g.ok=false;g.state=null;avSave();avScene();window.scrollTo({top:0,behavior:"smooth"});};

/* ---------- le boss ---------- */
function avBoss(){
  const g=G.av,b=g.l.boss;
  if(!g.boss||g.boss.reset){g.boss={qs:shuffle(b.q.slice()),j:0,hp:b.q.length,fb:null,lock:false,started:!!(g.boss&&g.boss.reset)};}
  avBossDraw();
}
function avBossDraw(){
  const g=G.av,b=g.l.boss,B=g.boss,max=b.q.length;
  const hp='<div class="av-hp" aria-label="Points de vie du boss : '+B.hp+' sur '+max+'">'+Array.from({length:max},(x,i)=>'<i class="'+(i<B.hp?"":"off")+'"></i>').join("")+'</div>';
  const head='<div class="av-boss'+(B.hit?" hit":"")+'" style="--c1:'+g.l.c1+';--c2:'+g.l.c2+'"><span class="av-bic">'+b.ic+'</span><div><p class="eyebrow">Le gardien de l’époque</p><h2>'+esc(b.nom)+'</h2>'+hp+'</div></div>';
  if(!B.started){
    app().innerHTML=avTop()+'<div class="av-play">'+head+'<div class="av-bubble"><span class="av-guide">🎞️</span><p><b>'+esc(b.nom)+'</b>'+esc(b.txt)+'</p></div><section class="card"><p>Chaque bonne réponse lui fait perdre un point de vie. Une erreur, ou plus de '+AV_TIME+' secondes, et c’est toi qui perds une bobine.</p><button class="btn primary" data-act="avn-fight">Commencer le duel</button></section></div>';
    return;
  }
  const q=B.qs[B.j];
  if(!B.opts||B.optsFor!==B.j){B.opts=shuffle(q.o.slice());B.optsFor=B.j;B.hide=null;}
  const im=q.img?avImg(q.img):null;
  app().innerHTML=avTop()+'<div class="av-play">'+head+'<section class="card av-card">'+(B.fb?'':'<div class="av-timer"><i style="animation-duration:'+AV_TIME+'s"></i></div>')+(im?'<div class="av-img small"><img loading="lazy" decoding="async" src="'+esc(im)+'" alt="Image du duel"></div>':'')+'<p class="qtext">'+esc(q.q)+'</p>'+avObjBtn(B)+'<div class="opts">'+B.opts.map((o,k)=>'<button class="opt'+(B.hide&&B.hide.indexOf(k)>=0?" gone":"")+(B.fb&&o===q.o[0]?" right":"")+(B.fb&&B.fb.k===k&&!B.fb.ok?" wrong":"")+'" data-act="avn-ba" data-k="'+k+'"'+(B.lock||(B.hide&&B.hide.indexOf(k)>=0)?" disabled":"")+'><span class="k">'+"ABCD"[k]+'</span><span>'+esc(o)+'</span></button>').join("")+'</div>'+(B.fb?'<p class="fb '+(B.fb.ok?"ok":"ko")+'">'+(B.fb.ok?"💥 Touché !":B.fb.k<0?"⏱ Trop tard ! C’était : "+esc(q.o[0]):"✗ Raté ! C’était : "+esc(q.o[0]))+'</p>':'')+'</section></div>';
  if(!B.lock){clearTimeout(B.tid);B.tid=setTimeout(()=>avBossAnswer(-1),AV_TIME*1000);STOPPERS.push(()=>clearTimeout(B.tid));}
}
ACTS["avn-fight"]=()=>{G.av.boss.started=true;avBossDraw();};
ACTS["avn-ba"]=el=>avBossAnswer(+el.dataset.k);
function avBossAnswer(k){
  const g=G.av;if(!g||!g.boss)return;const B=g.boss;if(B.lock||!document.querySelector(".av-boss"))return;
  clearTimeout(B.tid);B.lock=true;
  const q=B.qs[B.j],ok=k>=0&&B.opts[k]===q.o[0];
  B.fb={k:k,ok:ok};let dead=false;
  if(ok){B.hp--;B.hit=true;}else{g.err++;g.lives--;dead=g.lives<=0;}
  avBossDraw();
  if(!ok){const p=document.querySelector(".av-play");if(p)p.classList.add("shake");}
  const tid=setTimeout(()=>{
    B.hit=false;B.fb=null;B.lock=false;
    if(dead){B.reset=true;avLose(true);return;}
    if(B.hp<=0){avAfterBoss();return;}
    B.j++;if(B.j>=B.qs.length){B.qs=B.qs.concat(shuffle(g.l.boss.q.slice()));}
    avBossDraw();
  },ok?900:2000);
  STOPPERS.push(()=>clearTimeout(tid));
}

/* ---------- victoire ---------- */
function avFinish(){
  const g=G.av,l=g.l,st=avSt(),prev=st.lv[l.id],stars=avStarsFor(g.err);
  let xp=0,pack=false,first=!prev;
  if(first)avFilm(5);
  if(first){xp=gain(40+10*stars);S.bonusPacks=(S.bonusPacks||0)+1;pack=true;}
  else if(stars>prev.stars){xp=gain(10*(stars-prev.stars));}
  else xp=gameGain(3);
  st.lv[l.id]={stars:Math.max(stars,prev?prev.stars:0),done:prev?prev.done:todayStr()};
  if(st.cur&&st.cur.id===l.id)delete st.cur;
  st.played=(st.played||0)+1;markActive();save();
  const i=AV_LV.indexOf(l),nx=AV_LV[i+1];
  app().innerHTML='<div class="av-win" style="--c1:'+l.c1+';--c2:'+l.c2+'"><div class="av-stamp"><span>'+l.ic+'</span><b>'+esc(l.nom)+'</b><small>'+esc(l.ep)+'</small></div>'+
    '<h1>Époque terminée !</h1>'+avStars(stars)+'<p>'+esc(l.fin)+'</p><p class="av-frag">🎞️ '+esc(l.frag)+'</p>'+
    '<div class="row" style="justify-content:center">'+(xp?'<span class="pill gold">+'+xp+' XP</span>':'')+(pack?'<span class="pill gold">+1 pochette de cartes</span>':'')+'<span class="pill">'+g.err+' bobine'+(g.err>1?"s":"")+' perdue'+(g.err>1?"s":"")+'</span></div>'+
    '<div class="row" style="justify-content:center;margin-top:18px">'+(nx&&!nx.soon?'<a class="btn primary" href="#jeu-aventure-'+nx.id+'">Époque suivante : '+esc(nx.nom)+'</a>':'')+'<a class="btn'+(nx&&!nx.soon?" ghost":" primary")+'" href="#jeu-aventure">Retour à la carte</a>'+(pack?'<a class="btn ghost" href="#collection">Ouvrir ma pochette</a>':'')+'</div>'+
    (nx&&nx.soon?'<p class="muted">La suite de la carte (Nouvelle Vague, Nouvel Hollywood, années vidéo, aujourd’hui) arrive bientôt.</p>':'')+'</div>';
  if(first&&typeof rewardPop==="function")rewardPop({t:3,kind:"Fragment retrouvé",title:l.frag,sub:"Tampon « "+l.nom+" » ajouté à ta carte, et une pochette de cartes en cadeau.",ic:l.ic,xp:xp});
  G.av=null;
}
