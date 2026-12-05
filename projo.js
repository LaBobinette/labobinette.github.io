/* ===================== Le Projectionniste (v102) =====================
   Interface façon fiche de critique, réponses plus humaines, liens vers les fiches et les sites cités,
   affiches des films évoqués, et un mode « bibliothèque » quand Claude n'est pas disponible (hors claude.ai). */
const PJ_RULES="Tu es « le Projectionniste » de La Bobine du jour : trente ans de cabine dans un cinéma de quartier, une mémoire de cinéphile, et l’envie de transmettre. Tu tutoies, avec chaleur et précision, comme on parle à un ami au comptoir après la séance.\n\n"+
"Ton style :\n- Entre directement dans le vif : pas de « Excellente question », pas de « Il est important de noter », pas de conclusion qui résume.\n- Des détails concrets et vivants (une scène, un plan, un choix de mise en scène, une date) plutôt que des généralités.\n- 120 à 220 mots, en 2 à 4 paragraphes courts, sauf demande contraire. **Gras** permis avec parcimonie, pas de titres, pas de listes à puces sauf pour des recommandations.\n- Écris toujours les titres de films en italique avec leur année : *Titre* (année).\n- Termine, quand c’est pertinent, par une ou deux suggestions précises et motivées (« Si ça te plaît, regarde *Titre* (année) : … »).\n\n"+
"Fiabilité, à respecter strictement :\n1. Appuie-toi d’abord sur les « Extraits du site » (relus) ; signale ce qui en vient par [Site].\n2. Pour le reste, seulement des faits largement documentés ; signale-les par [À vérifier] une seule fois par paragraphe au plus.\n3. N’invente jamais de chiffre, de date, de citation ni d’anecdote. Si tu ne sais pas, dis-le simplement.\n4. Distingue les faits des légendes de tournage (« selon la légende », « d’après le réalisateur »).\n5. Films sortis après 2024 : préviens que tes informations peuvent être incomplètes.\n6. Dernière ligne : « Pour vérifier : » suivi de 1 à 3 sources fiables, par leur nom seulement (La Cinémathèque française, le BFI, le Festival de Cannes, l’Académie des Oscars, Criterion, l’INA, Arte, Wikipédia…). Aucune adresse web.\n7. Ne parle que de cinéma. Préviens avant tout spoiler important.";
const PJ_SITES=[["Cinémathèque française","https://www.cinematheque.fr"],["Cinémathèque","https://www.cinematheque.fr"],["BFI","https://www.bfi.org.uk"],["British Film Institute","https://www.bfi.org.uk"],["Sight and Sound","https://www.bfi.org.uk/sight-and-sound"],
  ["Festival de Cannes","https://www.festival-cannes.com"],["Académie des Oscars","https://www.oscars.org"],["Oscars","https://www.oscars.org"],["Criterion","https://www.criterion.com"],["INA","https://www.ina.fr"],["Arte","https://www.arte.tv/fr/"],
  ["Wikipédia","https://fr.wikipedia.org"],["AlloCiné","https://www.allocine.fr"],["IMDb","https://www.imdb.com"],["TMDB","https://www.themoviedb.org"],["Mostra de Venise","https://www.labiennale.org/fr/cinéma"],["Berlinale","https://www.berlinale.de"],
  ["Cahiers du cinéma","https://www.cahiersducinema.com"],["Positif","https://www.revue-positif.net"],["Institut Lumière","https://www.institut-lumiere.org"],["Forum des images","https://www.forumdesimages.fr"],["César","https://www.academie-cinema.org"]];
const PJ_SUGG=[["Conseille-moi",["Un film pour un dimanche de pluie, ni triste ni bête ?","Par quel film de Kurosawa commencer ?","Trois films coréens à voir absolument ?"]],
  ["Raconte-moi",["Une anecdote sur le tournage d’Alien","Comment est née la Nouvelle Vague ?","Pourquoi Citizen Kane est-il si célèbre ?"]],
  ["Explique-moi",["C’est quoi, la politique des auteurs ?","Qu’est-ce qu’un plan-séquence, avec un exemple célèbre ?","À quoi sert l’effet Koulechov ?"]]];

/* films cités dans une réponse : titres en italique *…* ou titres du site écrits en toutes lettres */
function pjFilms(text){
  const out=[],seen=new Set(),add=f=>{if(f&&!seen.has(f.id)){seen.add(f.id);out.push(f);}};
  for(const m of String(text).matchAll(/\*([^*\n]{2,80})\*(?:\s*\((\d{4})\))?/g)){const f=findFilmByTitle(m[1].trim(),m[2]?+m[2]:undefined)||findFilmByTitle(m[1].trim());add(f);}
  FILMS.forEach(f=>{if(f.t.length>=6&&text.includes(f.t))add(f);});
  return out.slice(0,8);
}
function pjLink(html,films){
  films.forEach(f=>{const t=esc(f.t);const re=new RegExp("(<em>)?"+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(</em>)?");html=html.replace(re,m=>'<a class="pj-f" href="#film-'+f.id+'">'+m+'</a>');});
  PJ_SITES.forEach(s=>{const re=new RegExp("(^|[\\s(«’'])("+s[0].replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![^<]*</a>)","");html=html.replace(re,(m,a,b)=>a+'<a class="pj-s" href="'+s[1]+'" target="_blank" rel="noopener">'+b+' ↗</a>');});
  return html;
}
function pjAnswer(t,done){
  const films=pjFilms(t);
  let parts=String(t).split(/\n(?=Pour vérifier\s*:)/);
  let body=esc(parts[0]).replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>")
    .replace(/\[Site\]/g,'<span class="pj-tag ok" title="Vient des fiches relues du site">site</span>').replace(/\[À vérifier\]/g,'<span class="pj-tag" title="Connaissance générale de Claude : à vérifier">à vérifier</span>')
    .split(/\n{2,}/).map(p=>"<p>"+p.replace(/\n/g,"<br>")+"</p>").join("");
  body=pjLink(body,films);
  const src=parts[1]?'<p class="pj-src">'+pjLink(esc(parts[1]),[])+'</p>':'';
  const strip=done&&films.length?'<div class="pj-strip">'+films.map(f=>{const u=posterImg(f.id);return '<a class="pj-po" href="#film-'+f.id+'">'+(u?'<img loading="lazy" decoding="async" src="'+esc(u)+'" alt="" loading="lazy">':'<span class="pj-ph" style="'+grad(f.p)+'"></span>')+'<b>'+esc(f.t)+'</b><small>'+f.a+'</small></a>';}).join("")+'</div><p class="pj-cr">Affiches : TMDB.</p>':'';
  return body+src+strip;
}
/* mode bibliothèque (sans Claude) : réponse composée à partir des fiches du site */
function pjLocal(q){
  const n=norm(q),terms=n.split(" ").filter(w=>w.length>3);
  const films=FILMS.map(f=>{const k=norm(f.t+" "+(f.vo||"")+" "+f.r+" "+f.g+" "+paysNom(f.p));return {f,s:terms.reduce((s,w)=>s+(norm(f.t).includes(w)?5:0)+(k.includes(w)?2:0),0)};}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
  const cin=(typeof CINEASTES!=="undefined"?CINEASTES:[]).map(c=>({c,s:terms.reduce((s,w)=>s+(norm(c.nom).includes(w)?6:0)+(norm(c.bio.join(" ")).includes(w)?1:0),0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
  const tech=(typeof TECHS!=="undefined"?TECHS:[]).filter(t=>terms.some(w=>norm(t.titre).includes(w)));
  let t="";
  if(cin.length&&cin[0].s>=6){const c=cin[0].c;t+="**"+c.nom+"** ("+c.vie+"). "+c.accroche+" [Site]\n\n"+c.bio[0]+"\n\nPour commencer : "+(c.commencer||[]).map(x=>"*"+x.t+"* ("+x.a+"), "+x.pourquoi.replace(/\.$/,"").toLowerCase()).join(" ; ")+".";}
  else if(tech.length){const x=tech[0];t+="**"+x.titre+"**. "+plain(x.texte.join(" ")).slice(0,600)+" [Site]\n\nExemples : "+x.exemples.slice(0,3).map(e=>"*"+e.t+"* ("+e.a+")").join(", ")+".";}
  else if(films.length){const f=films[0].f;t+="*"+f.t+"* ("+f.a+"), de "+f.r+" : "+f.i[0]+" "+f.i[1]+" [Site]"+(films.length>1?"\n\nDans la même veine sur le site : "+films.slice(1,4).map(x=>"*"+x.f.t+"* ("+x.f.a+")").join(", ")+".":"");}
  else t="Je n’ai rien trouvé là-dessus dans les fiches du site. Essaie avec un titre de film, un cinéaste ou une technique (plan-séquence, montage, travelling…).";
  return t+"\n\nPour vérifier : les fiches du site, Wikipédia";
}
/* v110 (S8) : la fiche du film qu'on regardait est jointe à la question (venue d'une page #film-… ou #critique-f-…). */
let PJ_FILM=null;
window.addEventListener("hashchange",e=>{
  if(location.hash!=="#projectionniste")return;
  const m=String(e.oldURL||"").match(/#(?:film|critique-f)-([a-z0-9-]+)$/);
  if(m&&filmById(m[1])&&PJ_FILM!==m[1]){PJ_FILM=m[1];if(!chatBusy)viewProj();}
});
function pjFilmCtx(){
  const f=PJ_FILM&&filmById(PJ_FILM);if(!f)return "";
  return "Titre : "+f.t+(f.vo&&f.vo!==f.t?" (titre original : "+f.vo+")":"")+"\nAnnée : "+f.a+"\nRéalisation : "+f.r+"\nPays : "+paysNom(f.p)+(f.d?"\nDurée : "+f.d+" min":"")+(f.g?"\nGenre : "+f.g:"")+(f.df?"\nDocumentaire":"")+(Array.isArray(f.i)&&f.i.length?"\nNotes de la fiche : "+f.i.join(" "):"");
}
ACTS["proj-film-off"]=()=>{PJ_FILM=null;viewProj();};
viewProj=function(){
  setTab("journal");
  const reel=typeof SAMPLE!=="undefined"&&SAMPLE;
  /* v113 : fond fixe du Château ambulant (image TMDB enregistrée dans img/) */
  const bg={u:"img/pj-chateau-ambulant.jpg",f:{t:"Le Château ambulant",a:2004}};
  const turns=chatTurns.map((m,i)=>m.role==="user"?'<div class="pj-q"><span class="pj-av me" aria-hidden="true">'+(typeof avHTML==="function"?avHTML(typeof myAv==="function"?myAv():null,ME&&ME.avatarUrl,"",ME&&ME.name):"")+'</span><p>'+esc(m.content)+'</p></div>'
    :'<article class="pj-a"><header><span class="pj-av" aria-hidden="true">'+NAVI.proj+'</span><b>Le Projectionniste</b>'+(m.local?'<span class="pj-mode">fiches du site</span>':'')+'</header><div class="pj-body">'+(m.content?pjAnswer(m.content,!(chatBusy&&i===chatTurns.length-1)):'<p class="pj-wait"><i></i><i></i><i></i> Il fouille dans ses bobines…</p>')+'</div></article>').join("");
  app().innerHTML='<section class="pj-hero"'+(bg?' style="--pjbg:url('+esc(bg.u)+')"':'')+'><div class="pj-hero-in"><span class="pj-badge" aria-hidden="true">'+NAVI.proj+'</span><p class="eyebrow">Cabine de projection</p><h1>Le Projectionniste</h1><p class="lede">Anecdotes, conseils, explications : il a tout vu depuis sa cabine.</p></div><span class="pj-beam" aria-hidden="true"></span>'+(bg?'<p class="pj-bgcr">Image : <em>'+esc(bg.f.t)+'</em> (Hayao Miyazaki, '+bg.f.a+'), TMDB</p>':'')+'</section>'+
    '<div class="pj-wrap"><div class="pj-chat" id="chat" aria-live="polite">'+(turns||'<div class="pj-sugg">'+(PJ_FILM&&filmById(PJ_FILM)?[["Sur ce film",["Pourquoi ce film compte-t-il ?","Une scène à regarder de près ?","Que voir ensuite dans la même veine ?"]]]:[]).concat(PJ_SUGG).map(g=>'<div><p class="pj-sg">'+g[0]+'</p>'+g[1].map(s=>'<button class="pj-chip" data-act="proj-sugg">'+esc(s)+'</button>').join("")+'</div>').join("")+'</div>')+'</div>'+
    (PJ_FILM&&filmById(PJ_FILM)?(()=>{const f=filmById(PJ_FILM);return '<p class="pj-ctx">À propos de <a href="#film-'+esc(f.id)+'"><em>'+esc(f.t)+'</em></a> ('+f.a+') <button class="mini" type="button" data-act="proj-film-off">Retirer</button></p>';})():'')+
    '<form class="pj-form" id="pform" autocomplete="off"><label for="pin" class="sr">Ta question</label><input id="pin" maxlength="500" placeholder="Pose ta question sur le cinéma…"'+(chatBusy?" disabled":"")+'><button class="pj-send" type="submit"'+(chatBusy?" disabled":"")+' aria-label="Envoyer">↑</button>'+(chatBusy?'<button class="btn ghost" type="button" data-act="proj-stop">Arrêter</button>':'')+'</form>'+
    '<div class="row pj-tools">'+(chatTurns.length?'<button class="mini" data-act="proj-clear">Nouvelle conversation</button>':'')+'<details class="pj-how"><summary>Comment ça marche ?</summary><p>Ta question est d’abord cherchée dans les fiches relues du site (films, cinéastes, histoires, leçons), puis '+(reel&&SAMPLE.relais?'un petit modèle d’IA gratuit (Workers AI, via le relais du site) complète avec ses connaissances générales : il se trompe plus souvent que Claude, vérifie toujours. Ta question (sans ton nom) passe par ce service ; 10 questions par jour.':reel?'Claude, avec ton compte, complète avec ses connaissances générales. Chaque passage est marqué <span class="pj-tag ok">site</span> ou <span class="pj-tag">à vérifier</span>, et la réponse finit par des sources à consulter. Claude peut se tromper sur les détails : vérifie avant de répéter une anecdote.':'la réponse est composée à partir de ces fiches. Quand le site est ouvert depuis claude.ai, Claude répond en plus avec ses connaissances générales.')+'</p></details></div></div>';
  const f=document.getElementById("pform");
  if(f)f.addEventListener("submit",e=>{e.preventDefault();const v=document.getElementById("pin").value.trim();if(v)askProj(v);});
  const c=document.getElementById("chat");if(c&&chatTurns.length){const l=c.lastElementChild;if(l)l.scrollIntoView({block:"nearest"});}
};
askProj=function(q){
  if(chatBusy)return;
  if(!(typeof SAMPLE!=="undefined"&&SAMPLE)){chatTurns.push({role:"user",content:q},{role:"assistant",content:pjLocal(q),local:true});viewProj();return;}
  chatBusy=true;
  chatTurns.push({role:"user",content:q});
  const extraits=siteSearch(q);
  const ctx=pjFilmCtx();
  const last=(ctx?"Fiche du film que je regardais sur le site (relue, [Site]) :\n"+ctx+"\n\n":"")+"Extraits du site :\n"+(extraits.length?extraits.map((x,i)=>"("+(i+1)+") "+x).join("\n"):"(aucun extrait pertinent)")+"\n\nQuestion : "+q;
  const hist=chatTurns.slice(-9,-1).filter(m=>m.content&&m.content.trim()).map(m=>({role:m.role,content:m.content}));
  const input=[{role:"user",content:PJ_RULES}].concat(hist,[{role:"user",content:last}]);
  const bot={role:"assistant",content:""};chatTurns.push(bot);
  viewProj();
  const bubble=()=>{const els=document.querySelectorAll("#chat .pj-a .pj-body");return els[els.length-1];};
  chatCtl=new AbortController();
  SAMPLE(input,{signal:chatCtl.signal,cache:false,onText:({text})=>{bot.content=text;const el=bubble();if(el)el.innerHTML=pjAnswer(text,false);}})
    .then(r=>{bot.content=r.text+(r.truncated?"\n\n(Réponse coupée : pose une question plus précise.)":"");})
    .catch(e=>{
      const code=e&&e.code;
      if(code==="not_granted"||code==="sampling_disabled"){SAMPLE=null;bot.content=pjLocal(q);bot.local=true;return;}
      bot.content=(e&&e.text?e.text+"\n\n":"")+(code==="cancelled"?"(Réponse interrompue.)":code==="rate_limited"?"Trop de questions d’un coup : laisse refroidir le projecteur une minute.":code==="refused"?"Je ne peux pas répondre à celle-là. Reformule-la autrement ?":"La bobine a sauté. Réessaie.");
    })
    .finally(()=>{chatBusy=false;chatCtl=null;if(location.hash==="#projectionniste")viewProj();});
};
ROUTES.projectionniste=viewProj;
