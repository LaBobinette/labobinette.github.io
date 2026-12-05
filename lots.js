/* ---------- lots.js (v113) : affichage des grandes listes par paquets ----------
   À charger TÔT : juste après core.js (avant les écrans qui s'en servent : moncine.js, collection2.js, biblio.js, bo.js…).
   N'utilise que des API du navigateur ; aucun CSS nécessaire (le sentinelle est invisible, 1 px, style en ligne).

   Signatures
   - LOTS_N : taille d'un paquet (60).
   - lotsSentinel(horizontal,tag) : chaîne HTML du sentinelle (<span class="lots-s">, ou <li> si tag="li" pour une liste ul) à placer EN DERNIER dans le conteneur.
       horizontal=true pour une étagère qui défile à l'horizontale (flex), false pour une grille ou une liste verticale.
   - lotsAttach(host, items, render, opts) : branche le chargement progressif sur un conteneur DÉJÀ rempli
       host   : élément qui contient déjà les `opts.done` (défaut LOTS_N) premiers éléments rendus + le sentinelle en dernier
                (ajoute-le avec lotsSentinel() ; s'il manque, il est créé).
       items  : tableau complet ; render(item,index) -> chaîne HTML d'un élément.
       opts   : {n:60 (taille d'un paquet), done:60 (déjà rendus), root:null (conteneur qui défile ; null = la page),
                 horizontal:false, tag:"span" ("li" dans un ul), margin:"600px" (anticipation), onMore(from,to) (après chaque ajout)}
       Retourne un contrôleur (aussi dans host._lots) :
         .more()      ajoute un paquet tout de suite (retourne true s'il en restait)
         .upTo(i)     s'assure que l'élément d'index i est rendu (clic sur une décennie, saut)
         .all()       rend tout ce qui reste (touche Fin)
         .count()     nombre d'éléments déjà rendus ; .total() ; .done() vrai quand tout est rendu
         .destroy()   arrête l'observation
       Sans IntersectionObserver, tout est rendu d'un coup. L'observation s'arrête seule si host quitte la page.
   - lotsRender(host, items, render, opts) : commodité : vide host, rend le 1er paquet + sentinelle, branche, retourne le contrôleur.
   - lotsHTML(items, render, n) : chaîne du 1er paquet (sans sentinelle) pour construire un gabarit en texte ; ajoute ensuite
       lotsSentinel() si items.length>n, insère dans la page, puis appelle lotsAttach() sur le conteneur.
   Les compteurs (« 312 disques ») doivent rester calculés sur items.length, pas sur le nombre rendu. */
const LOTS_N=60;
function lotsSentinel(horizontal,tag){
  tag=tag||"span";
  return '<'+tag+' class="lots-s" aria-hidden="true" style="'+(horizontal?'display:block;flex:none;width:1px;height:1px;align-self:center':'display:block;grid-column:1/-1;width:100%;height:1px')+'"></'+tag+'>';
}
function lotsHTML(items,render,n){n=n||LOTS_N;let h="";const m=Math.min(n,items.length);for(let i=0;i<m;i++)h+=render(items[i],i);return h;}
function lotsAttach(host,items,render,opts){
  opts=opts||{};
  if(host._lots)host._lots.destroy();
  const N=opts.n||LOTS_N;let i=Math.min(items.length,opts.done!=null?opts.done:N),io=null,dead=false;
  let s=host.querySelector(":scope>.lots-s");
  const mkS=()=>{host.insertAdjacentHTML("beforeend",lotsSentinel(!!opts.horizontal,opts.tag));return host.querySelector(":scope>.lots-s");};
  const stop=()=>{dead=true;if(io){io.disconnect();io=null;}};
  const finish=()=>{if(s&&s.parentNode)s.remove();stop();};
  const more=()=>{
    if(i>=items.length)return false;
    if(!s||!s.parentNode)s=mkS();
    const from=i,to=Math.min(items.length,i+N);let h="";
    for(let k=from;k<to;k++)h+=render(items[k],k);
    s.insertAdjacentHTML("beforebegin",h);i=to;
    if(i>=items.length)finish();
    else if(io&&s){io.unobserve(s);io.observe(s);} /* re-test : si le sentinelle est encore visible, la suite arrive */
    if(opts.onMore){try{opts.onMore(from,to);}catch(e){}}
    return true;
  };
  const ctl={
    more:more,
    upTo:k=>{while(i<=k&&i<items.length)more();},
    all:()=>{while(i<items.length)more();},
    count:()=>i,total:()=>items.length,done:()=>i>=items.length,destroy:stop
  };
  host._lots=ctl;
  if(i>=items.length){if(s)s.remove();return ctl;}
  if(typeof IntersectionObserver==="undefined"){ctl.all();return ctl;}
  if(!s)s=mkS();
  io=new IntersectionObserver(es=>{
    if(dead)return;
    if(!host.isConnected){stop();return;}
    if(es.some(e=>e.isIntersecting))more();
  },{root:opts.root||null,rootMargin:opts.horizontal?"0px "+(opts.margin||"600px")+" 0px 0px":"0px 0px "+(opts.margin||"600px")+" 0px"});
  io.observe(s);
  return ctl;
}
function lotsRender(host,items,render,opts){
  opts=opts||{};const N=opts.n||LOTS_N;
  host.innerHTML=lotsHTML(items,render,N)+(items.length>N?lotsSentinel(!!opts.horizontal,opts.tag):"");
  return lotsAttach(host,items,render,Object.assign({},opts,{done:Math.min(N,items.length)}));
}
