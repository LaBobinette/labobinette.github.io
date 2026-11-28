"use strict";
/* v105 : cartes de pays écrites à la main (France, Japon, États-Unis). Lues par avpLv dans aventure2.js. */
const AVP_MAIN={
  francais:{
    intro:"Bobinette pousse la porte de la Cinémathèque française, rue de Bercy, à Paris : ici dorment des milliers de bobines, et l’une d’elles manque à l’appel. Suis sa lanterne dans les salles obscures, de Jean Vigo à Justine Triet.",
    fin:"La dernière bobine est sauvée, et le Gardien te remet le tampon « France » pour ton passeport. Bobinette sourit : le cinéma français n’a plus de secrets pour toi, ou presque.",
    lieu:"Paris, rue de Bercy",
    sc:[
      {k:"image",t:"La photo sans légende",txt:"Dans la salle des archives, Bobinette déplie un tirage noir et blanc sans légende. Il vient d’un film parisien du début des années 1960.",img:"cleo",q:"De quel film vient cette image ?",
        o:[["Cléo de 5 à 7",1,"Exact : Cléo de 5 à 7 (1962), d’Agnès Varda."],["Jules et Jim",0,"Non : Jules et Jim est de François Truffaut (1962)."],["L’Atalante",0,"Non : L’Atalante est de Jean Vigo (1934)."],["Le Mépris",0,"Non : Le Mépris est de Jean-Luc Godard (1963)."]],
        fact:"Le film suit une chanteuse dans Paris, entre 17 h et 18 h 30, en temps quasi réel."},
      {k:"choix",t:"Le carton du générique",txt:"Dans la salle de projection, le générique d’un grand classique s’est effacé : il ne reste que le titre. Qui l’a mis en scène ?",q:"Qui a réalisé « Les Enfants du paradis » (1945) ?",
        o:[["Marcel Carné",1,"Oui : Marcel Carné signe ce film en 1945."],["Jean Renoir",0,"Non : Jean Renoir a réalisé La Règle du jeu (1939)."],["Jacques Demy",0,"Non : Jacques Demy a réalisé Les Parapluies de Cherbourg (1964)."],["Claude Berri",0,"Non : Claude Berri a réalisé Jean de Florette (1986)."]],
        fact:"Tourné pendant l’Occupation, le film sort à Paris en 1945 et dure plus de trois heures."},
      {k:"ordre",t:"Les bobines du couloir",txt:"Cinq boîtes de films traînent dans le couloir des archives. Remets-les dans l’ordre de sortie, du plus ancien au plus récent.",
        items:[["L’Atalante",1934],["La Règle du jeu",1939],["Les Quatre Cents Coups",1959],["Le Fabuleux Destin d’Amélie Poulain",2001],["Anatomie d’une chute",2023]],
        fact:"Près de quatre-vingt-dix ans séparent le premier et le dernier de ces films : Anatomie d’une chute a obtenu la Palme d’or à Cannes en 2023."},
      {k:"paires",t:"Le plan de table de la salle Henri Langlois",txt:"Au dîner de la Cinémathèque, les cartons de table ont été mélangés. Remets chaque cinéaste face à son film.",
        p:[["Jean Renoir","La Grande Illusion"],["Jacques Tati","Playtime"],["Jacques Demy","Les Parapluies de Cherbourg"],["Jean-Luc Godard","Le Mépris"]],
        fact:"Les Parapluies de Cherbourg, de Jacques Demy, est entièrement chanté et a obtenu la Palme d’or à Cannes en 1964."},
      {k:"rencontre",t:"Rencontre avec François Truffaut",txt:"Sous la grande verrière, François Truffaut, ancien critique devenu cinéaste, t’attend : « Réponds juste, et je te confie mon carnet de notes. »",who:"François Truffaut",pic:null,q:"Lequel de ces films a été réalisé par François Truffaut ?",
        o:[["Jules et Jim",1,"« Bien vu : Jules et Jim, 1962. »"],["L’Atalante",0,"« Celui-là est de Jean Vigo, pas de moi. »"],["Le Fabuleux Destin d’Amélie Poulain",0,"« Celui-là est de Jean-Pierre Jeunet, bien plus tard. »"],["Les Tontons flingueurs",0,"« Celui-là est de Georges Lautner. »"]],
        fact:"Avant de passer derrière la caméra, François Truffaut était critique aux Cahiers du cinéma, où il défendait un cinéma d’auteur.",
        obj:{id:"carnet-francais",ic:"📓",nom:"Le carnet de François Truffaut",txt:"Au duel : écarte deux mauvaises réponses, une fois."}}
    ],
    veilId:"quatre-cents-coups",
    boss:{nom:"Le Gardien de la Cinémathèque",ic:"🎩",txt:"Le Gardien veille sur la dernière bobine de France, celle qui manque à la collection. Répondre juste, c’est la faire sortir de l’ombre, et lui rappeler pourquoi il sauve des films depuis toujours.",
      q:[
        {q:"En quelle année sort « À bout de souffle », de Jean-Luc Godard ?",o:["1960","1955","1964","1968"]},
        {q:"Qui a réalisé « Le Salaire de la peur » ?",o:["Henri-Georges Clouzot","Jean-Pierre Melville","Claude Berri","Georges Lautner"]},
        {img:"amelie",q:"De quel film vient cette image ?",o:["Le Fabuleux Destin d’Amélie Poulain","Léon","Intouchables","Les Choristes"]},
        {q:"Quel mouvement renouvelle le cinéma français à la fin des années 1950, avec Truffaut, Godard et Varda ?",o:["La Nouvelle Vague","L’âge d’or des studios","Le néoréalisme","Le Free Cinema"]},
        {q:"Lequel de ces films est sorti le premier ?",o:["La Règle du jeu","Le Samouraï","La Haine","Titane"]},
        {q:"Quel film français a reçu la Palme d’or à Cannes en 2021 ?",o:["Titane","Anatomie d’une chute","Portrait de la jeune fille en feu","Un prophète"]}
      ]}
  },
  japonais:{
    intro:"Bobinette descend du train à Tokyo, une lanterne en papier à la main : un vieux projectionniste l’attend à Kyoto, dans un cinéma sur le point de fermer. Entre studios, temples et salles de quartier, le cinéma japonais va se dévoiler.",
    fin:"Le benshi ferme son pupitre, la salle applaudit, et le tampon « Japon » prend place dans ton passeport. Bobinette te souffle que de Kurosawa à Miyazaki, le voyage ne fait que commencer.",
    lieu:"Tokyo et Kyoto",
    sc:[
      {k:"image",t:"La photo du cinéma de Kyoto",txt:"Dans la cabine du vieux cinéma, Bobinette retrouve un tirage jauni. Il vient d’un film en noir et blanc des années 1950 où une même histoire est racontée par plusieurs témoins.",img:"rashomon",q:"De quel film vient cette image ?",
        o:[["Rashōmon",1,"Exact : Rashōmon (1950), d’Akira Kurosawa."],["Hara-kiri",0,"Non : Hara-kiri est de Masaki Kobayashi (1962)."],["Hana-bi",0,"Non : Hana-bi est de Takeshi Kitano (1997)."],["Les Contes de la lune vague après la pluie",0,"Non : ce film est de Kenji Mizoguchi (1953)."]],
        fact:"Rashōmon a remporté le Lion d’or à la Mostra de Venise en 1951 et a révélé le cinéma japonais à beaucoup de spectateurs occidentaux."},
      {k:"choix",t:"Le pupitre du benshi",txt:"Sur le pupitre du benshi, le narrateur qui commentait autrefois les films muets, une fiche porte seulement un titre. Qui a mis en scène ce chef-d’œuvre de 1953 ?",q:"Qui a réalisé « Voyage à Tokyo » (1953) ?",
        o:[["Yasujirō Ozu",1,"Oui : Voyage à Tokyo est de Yasujirō Ozu."],["Akira Kurosawa",0,"Non : Akira Kurosawa a réalisé Les Sept Samouraïs (1954)."],["Kenji Mizoguchi",0,"Non : Kenji Mizoguchi a réalisé Les Contes de la lune vague après la pluie (1953)."],["Hayao Miyazaki",0,"Non : Hayao Miyazaki a réalisé Mon voisin Totoro (1988)."]],
        fact:"Yasujirō Ozu filme souvent à très faible hauteur, presque à hauteur de tatami : c’est l’une de ses signatures."},
      {k:"ordre",t:"Les rouleaux du studio",txt:"Cinq affiches sont enroulées dans un tube du studio. Remets les films dans l’ordre de sortie, du plus ancien au plus récent.",
        items:[["Rashōmon",1950],["Vivre",1952],["Godzilla",1954],["Akira",1988],["Le Voyage de Chihiro",2001]],
        fact:"Le Voyage de Chihiro a reçu l’Oscar du meilleur film d’animation en 2003."},
      {k:"paires",t:"Le plan de table du festival de Tokyo",txt:"Au dîner du festival, les cartons ont été mélangés. Remets chaque cinéaste face à son film.",
        p:[["Akira Kurosawa","Ran"],["Hayao Miyazaki","Mon voisin Totoro"],["Isao Takahata","Le Tombeau des lucioles"],["Hirokazu Kore-eda","Une affaire de famille"]],
        fact:"Une affaire de famille, de Hirokazu Kore-eda, a obtenu la Palme d’or à Cannes en 2018."},
      {k:"rencontre",t:"Rencontre avec Hayao Miyazaki",txt:"Dans un jardin du studio, Hayao Miyazaki, maître de l’animation japonaise, t’attend : « Réponds juste, et je te confie mon carnet de croquis. »",who:"Hayao Miyazaki",pic:null,q:"Lequel de ces films a été réalisé par Hayao Miyazaki ?",
        o:[["Princesse Mononoké",1,"« Bien vu : Princesse Mononoké, 1997. »"],["Akira",0,"« Celui-là est de Katsuhiro Ōtomo. »"],["Your Name",0,"« Celui-là est de Makoto Shinkai. »"],["Le Tombeau des lucioles",0,"« Celui-là est de mon ami Isao Takahata. »"]],
        fact:"Le Studio Ghibli est fondé en 1985, notamment par Hayao Miyazaki et Isao Takahata.",
        obj:{id:"carnet-japonais",ic:"📓",nom:"Le carnet de croquis de Hayao Miyazaki",txt:"Au duel : écarte deux mauvaises réponses, une fois."}}
    ],
    veilId:"sept-samourais",
    boss:{nom:"Le Benshi de la dernière séance",ic:"🎭",txt:"À l’époque du muet, les benshi racontaient les films en direct, devant l’écran. Le dernier d’entre eux garde la bobine de la dernière séance : il ne la rendra qu’à celui qui connaît vraiment le cinéma japonais.",
      q:[
        {q:"En quelle année sort « Mon voisin Totoro » ?",o:["1988","1984","1992","2001"]},
        {q:"Qui a réalisé « Hana-bi » ?",o:["Takeshi Kitano","Shōhei Imamura","Hirokazu Kore-eda","Ryūsuke Hamaguchi"]},
        {img:"your-name",q:"De quel film vient cette image ?",o:["Your Name","Le Voyage de Chihiro","Akira","Mon voisin Totoro"]},
        {q:"Quel studio d’animation a produit « Le Voyage de Chihiro » et « Mon voisin Totoro » ?",o:["Le Studio Ghibli","Toei Animation","Madhouse","Studio Pierrot"]},
        {q:"Qui a réalisé « Les Contes de la lune vague après la pluie » ?",o:["Kenji Mizoguchi","Yasujirō Ozu","Akira Kurosawa","Masaki Kobayashi"]},
        {q:"Quel film japonais a reçu l’Oscar du meilleur film international en 2022 ?",o:["Drive My Car","Une affaire de famille","Perfect Days","Nobody Knows"]}
      ]}
  },
  hollywood:{
    intro:"Bobinette atterrit à Los Angeles, sous les grandes lettres blanches de la colline : les studios ouvrent leurs portes, mais une bobine a disparu du coffre-fort. Entre décors, plateaux et salles de projection, l’enquête passe par un siècle de cinéma américain.",
    fin:"Le Grand Patron te rend la bobine, les lumières du plateau s’éteignent, et le tampon « États-Unis » s’ajoute à ton passeport. Bobinette applaudit : tu connais désormais les coulisses de Hollywood.",
    lieu:"Los Angeles, Hollywood",
    sc:[
      {k:"image",t:"La photo du plateau",txt:"Dans la salle des accessoires d’un grand studio, Bobinette retrouve une photo de tournage. Elle vient d’une comédie musicale en Technicolor des années 1950.",img:"chantons",q:"De quel film vient cette image ?",
        o:[["Chantons sous la pluie",1,"Exact : Chantons sous la pluie (1952), de Stanley Donen et Gene Kelly."],["West Side Story",0,"Non : West Side Story est de Robert Wise et Jerome Robbins (1961)."],["La La Land",0,"Non : La La Land est de Damien Chazelle (2016)."],["Le Magicien d’Oz",0,"Non : Le Magicien d’Oz est de Victor Fleming (1939)."]],
        fact:"Le film raconte le passage du cinéma muet au parlant à Hollywood, à la fin des années 1920."},
      {k:"choix",t:"Le scénario du bureau voisin",txt:"Un scénario porte seulement un titre, griffonné par un producteur pressé. Qui en a signé la mise en scène ?",q:"Qui a réalisé « Boulevard du crépuscule » (1950) ?",
        o:[["Billy Wilder",1,"Oui : Billy Wilder signe ce film en 1950."],["Alfred Hitchcock",0,"Non : Alfred Hitchcock a réalisé Fenêtre sur cour (1954)."],["John Ford",0,"Non : John Ford a réalisé La Prisonnière du désert (1956)."],["Frank Capra",0,"Non : Frank Capra a réalisé La vie est belle (1946)."]],
        fact:"Le film met en scène une ancienne star du muet oubliée, et Gloria Swanson, ancienne star du muet elle-même, y tient le rôle principal."},
      {k:"ordre",t:"Les bobines du coffre-fort",txt:"Cinq boîtes de films sont rangées en désordre dans le coffre-fort du studio. Remets-les dans l’ordre de sortie, du plus ancien au plus récent.",
        items:[["Le Mécano de la General",1926],["Casablanca",1942],["Psychose",1960],["Star Wars",1977],["Jurassic Park",1993]],
        fact:"Jurassic Park (1993) a marqué un tournant du cinéma avec ses dinosaures en images de synthèse."},
      {k:"paires",t:"Le plan de table de la soirée des Oscars",txt:"À la soirée des Oscars, les cartons de table ont été mélangés. Remets chaque cinéaste face à son film.",
        p:[["Alfred Hitchcock","Fenêtre sur cour"],["Stanley Kubrick","Shining"],["Steven Spielberg","Les Dents de la mer"],["Martin Scorsese","Taxi Driver"]],
        fact:"Les Dents de la mer (1975) est souvent considéré comme le premier grand blockbuster de l’été."},
      {k:"rencontre",t:"Rencontre avec Charlie Chaplin",txt:"Devant les anciens plateaux, Charlie Chaplin, silhouette de vagabond, t’attend : « Réponds juste, et je te confie ma canne et mon carnet. »",who:"Charlie Chaplin",pic:null,q:"Lequel de ces films a été réalisé par Charlie Chaplin ?",
        o:[["Les Temps modernes",1,"« Bien vu : Les Temps modernes, 1936. »"],["Le Mécano de la General",0,"« Celui-là est de mon confrère Buster Keaton. »"],["La vie est belle",0,"« Celui-là est de Frank Capra. »"],["Le Magicien d’Oz",0,"« Celui-là est de Victor Fleming. »"]],
        fact:"En 1919, Charlie Chaplin fonde la société United Artists avec Mary Pickford, Douglas Fairbanks et D. W. Griffith.",
        obj:{id:"carnet-hollywood",ic:"📓",nom:"Le carnet de Charlie Chaplin",txt:"Au duel : écarte deux mauvaises réponses, une fois."}}
    ],
    veilId:"citizen-kane",
    boss:{nom:"Le Grand Patron des studios",ic:"🎬",txt:"Dans son bureau tout en haut du studio, le Grand Patron, un producteur comme on en croisait à l’âge d’or d’Hollywood, garde la bobine perdue. Il ne la rendra qu’à qui sait distinguer un vrai classique d’un simple succès.",
      q:[
        {q:"En quelle année sort « Star Wars » ?",o:["1977","1975","1980","1983"]},
        {q:"Qui a réalisé « Le Parrain » ?",o:["Francis Ford Coppola","Martin Scorsese","Sidney Lumet","Steven Spielberg"]},
        {img:"retour-vers-le-futur",q:"De quel film vient cette image ?",o:["Retour vers le futur","E.T. l’extra-terrestre","Les Aventuriers de l’arche perdue","Jurassic Park"]},
        {q:"Comment appelle-t-on la période où quelques grands studios dominent Hollywood, des années 1930 aux années 1940 ?",o:["L’âge d’or des studios","La Nouvelle Vague","Le néoréalisme","Le cinéma muet"]},
        {q:"Lequel de ces films est sorti le premier ?",o:["Casablanca","Le Parrain","Alien, le huitième passager","Matrix"]},
        {q:"Quel film a remporté l’Oscar du meilleur film lors de la cérémonie de mars 2024 ?",o:["Oppenheimer","Killers of the Flower Moon","Past Lives","Anatomie d’une chute"]}
      ]}
  }
};
