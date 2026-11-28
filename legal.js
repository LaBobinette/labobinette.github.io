"use strict";
/* ===================== Mentions légales, confidentialité, crédits =====================
   Pour changer d'hébergeur : modifier seulement l'objet LEGAL ci-dessous.
   Les champs vides ("") s'affichent en orange « à compléter » : à remplir avant la mise en ligne publique. */
const LEGAL={
  editeur:"",            // nom et prénom de l'éditeur (un particulier peut rester anonyme : voir hébergeur)
  contact:"",            // adresse e-mail de contact (obligatoire pour les droits RGPD)
  directeur:"",          // directeur de la publication (souvent la même personne)
  majLe:"25 novembre 2026",
  heberg:{nom:"Anthropic, PBC (claude.ai)",adresse:"548 Market St, San Francisco, CA 94104, États-Unis",site:"https://claude.ai"}
  /* Après migration, par exemple :
  heberg:{nom:"Cloudflare, Inc. (Cloudflare Pages)",adresse:"101 Townsend St, San Francisco, CA 94107, États-Unis",site:"https://www.cloudflare.com"} */
};
/* Copie publique (outils-github.js) : LEGAL_OVR et PUBLIC_COPY sont définis dans blobs.js */
if(typeof LEGAL_OVR!=="undefined")Object.assign(LEGAL,LEGAL_OVR);
const LG_PUB=typeof PUBLIC_COPY!=="undefined"&&PUBLIC_COPY;
function lg(v,txt){return v?esc(v):'<span class="tag spe">'+esc(txt||"à compléter")+'</span>';}
function viewLegal(){
  const H=LEGAL.heberg||{};
  app().innerHTML=pageHead("Informations","Mentions légales et confidentialité","Mis à jour le "+esc(LEGAL.majLe)+".")+
  '<section class="card"><h3>Éditeur du site</h3>'+
    '<p>La Bobine du jour est un site personnel, gratuit, sans publicité ni but commercial, édité par '+lg(LEGAL.editeur,"nom de l’éditeur")+'.</p>'+
    '<p>Directeur de la publication : '+lg(LEGAL.directeur||LEGAL.editeur,"à compléter")+'.</p>'+
    '<p>Contact : '+(LEGAL.contact?'<a href="mailto:'+esc(LEGAL.contact)+'">'+esc(LEGAL.contact)+'</a>':lg("","adresse e-mail à compléter"))+'.</p></section>'+
  '<section class="card"><h3>Hébergeur</h3><p>'+(H.nom?esc(H.nom)+(H.adresse?', '+esc(H.adresse):'')+(H.site?' · <a href="'+esc(H.site)+'" target="_blank" rel="noopener">'+esc(H.site)+'</a>':''):lg("","hébergeur à compléter"))+'.</p></section>'+
  '<section class="card"><h3>Crédits et sources</h3><ul class="clean">'+
    '<li><b>Affiches, images et données de films :</b> <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB</a>. Ce site utilise l’API TMDB sans être approuvé ni certifié par TMDB.</li>'+
    '<li><b>Disponibilité en streaming :</b> données <a href="https://www.justwatch.com/fr" target="_blank" rel="noopener">JustWatch</a>, fournies par TMDB.</li>'+
    '<li><b>Presse :</b> notes et liens vers les critiques d’<a href="https://www.allocine.fr/" target="_blank" rel="noopener">AlloCiné</a> ; les textes des critiques ne sont jamais reproduits. Les avis écrits sont ceux de la Bobine.</li>'+
    '<li><b>Vidéos :</b> lecteur intégré de YouTube ; les vidéos restent la propriété de leurs auteurs et chaînes.</li>'+
    '<li><b>Séances :</b> programmes relevés sur les sites des cinémas ; vérifiez les horaires auprès du cinéma.</li>'+
    '<li><b>Letterboxd :</b> import des données de votre propre compte ; site non affilié à Letterboxd.</li>'+
    '<li><b>Dessins et jeux :</b> créations originales de la Bobine. Les titres, noms et œuvres cités appartiennent à leurs ayants droit.</li></ul>'+
    '<p class="note">Un contenu vous semble mal crédité ou doit être retiré ? Écrivez à l’adresse de contact : il sera corrigé ou retiré rapidement.</p></section>'+
  '<section class="card"><h3>Données personnelles (RGPD)</h3>'+
    (LG_PUB?'<p><b>Ce qui est enregistré :</b> votre progression, votre journal de films, vos préférences et vos scores sont gardés uniquement dans votre navigateur (stockage local), sur votre appareil. Le site n’a ni compte, ni base de données : l’éditeur ne reçoit aucune de ces informations. Les fichiers que vous importez (export Letterboxd) sont lus dans votre navigateur et ne sont envoyés nulle part.</p>'+
    '<p><b>Pourquoi :</b> faire fonctionner le site. Aucune donnée n’est vendue, ni utilisée pour de la publicité ou du suivi. L’hébergeur peut enregistrer des journaux techniques (adresse IP) pour la sécurité du service.</p>'+
    '<p><b>Services tiers :</b> les vidéos YouTube ne se chargent que si vous les lancez (youtube-nocookie.com) ; l’import d’un fichier Letterboxd charge un outil de décompression depuis cdnjs.cloudflare.com.</p>'
    :'<p><b>Ce qui est enregistré :</b> votre progression, votre journal de films, vos préférences et vos scores sont gardés dans votre navigateur (stockage local) et, si vous êtes connecté, dans la base du site, sous votre compte. Si vous rendez votre profil visible : votre nom, votre photo de profil, votre niveau et votre classement apparaissent aux autres. Les messages envoyés à un ami sont stockés pour le destinataire.</p>'+
    '<p><b>Pourquoi :</b> faire fonctionner le site (sauvegarde entre appareils, classement, messages). Aucune donnée n’est vendue, ni utilisée pour de la publicité ou du suivi.</p>')+
    '<p><b>Cookies :</b> le site n’utilise aucun cookie de mesure d’audience ni de publicité, seulement le stockage local nécessaire à son fonctionnement (pas de consentement requis). Les vidéos YouTube intégrées peuvent déposer leurs propres cookies lorsque vous les lancez.</p>'+
    '<p><b>Vos droits :</b> accès, rectification, effacement, limitation, opposition et portabilité de vos données, en écrivant à '+(LEGAL.contact?esc(LEGAL.contact):lg("","adresse de contact à compléter"))+'. Vous pouvez aussi effacer vos données locales depuis les Réglages (« Tout effacer »)'+(LG_PUB?'':', et masquer votre profil')+'. En cas de désaccord, vous pouvez saisir la CNIL (<a href="https://www.cnil.fr/" target="_blank" rel="noopener">cnil.fr</a>).</p>'+
    '<p><b>Durée de conservation :</b> '+(LG_PUB?'tant que vous ne les effacez pas de votre navigateur.':'tant que votre compte existe ; suppression sur simple demande.')+'</p>'+
    '<p><b>Mineurs :</b> le site s’adresse à un public général ; ne communiquez pas d’informations sensibles dans les messages.</p></section>'+
  '<section class="card"><h3>Propriété intellectuelle</h3><p>Le code, les textes et les dessins originaux du site sont la propriété de l’éditeur. Les affiches, extraits et marques cités appartiennent à leurs titulaires et ne sont affichés que pour informer sur les films.</p></section>';
}
ROUTES.legal=viewLegal;
ROUTES["mentions-legales"]=viewLegal;
