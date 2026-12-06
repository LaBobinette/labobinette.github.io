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
const LG_FB=typeof BACKEND!=="undefined"&&BACKEND.mode==="firebase"; /* v112 : copie publique avec comptes Google (Firebase) */
const LG_PUB=typeof PUBLIC_COPY!=="undefined"&&PUBLIC_COPY&&!LG_FB;
/* v112 : services tiers (copie publique) */
const LG_TIERS='<p><b>Services tiers :</b> les vidéos YouTube ne se chargent que si vous les lancez (youtube-nocookie.com) ; les extraits musicaux des bandes originales viennent de Deezer et ne se chargent que si vous les écoutez ; certaines affiches viennent directement des serveurs d’images de TMDB ; l’import d’un fichier Letterboxd charge un outil de décompression depuis cdnjs.cloudflare.com. '+
  'Le relais du site, hébergé par Cloudflare (Workers), transmet vos questions au Projectionniste à un modèle d’IA (Cloudflare Workers AI ou Google Gemini), sans votre nom ni votre compte ; il compte les questions du jour avec votre adresse IP hachée, effacée sous deux jours. N’y écrivez rien de personnel. '+
  'Si vous inscrivez votre pseudo Letterboxd au relais quotidien, ce pseudo et vos dernières entrées publiques deviennent visibles dans un fichier public ; vous pouvez vous désinscrire à tout moment.</p>';
function lg(v,txt){return v?esc(v):'<span class="tag spe">'+esc(txt||"à compléter")+'</span>';}
function viewLegal(){
  const H=LEGAL.heberg||{};
  app().innerHTML=pageHead("Informations","Mentions légales et confidentialité","Mis à jour le "+esc(LEGAL.majLe)+".")+
  '<section class="card lg-doc"><h3>Éditeur du site</h3>'+
    '<p>La Bobine du jour est un site personnel, gratuit, sans publicité ni but commercial, édité par '+lg(LEGAL.editeur,"nom de l’éditeur")+'.</p>'+
    '<p>Directeur de la publication : '+lg(LEGAL.directeur||LEGAL.editeur,"à compléter")+'.</p>'+
    '<p>Contact : '+(LEGAL.contact?'<a href="mailto:'+esc(LEGAL.contact)+'">'+esc(LEGAL.contact)+'</a>':lg("","adresse e-mail à compléter"))+'.</p></section>'+
  '<section class="card lg-doc"><h3>Hébergeur</h3><p>'+(H.nom?esc(H.nom)+(H.adresse?', '+esc(H.adresse):'')+(H.site?' · <a href="'+esc(H.site)+'" target="_blank" rel="noopener">'+esc(H.site)+'</a>':''):lg("","hébergeur à compléter"))+'.</p></section>'+
  '<section class="card lg-doc"><h3>Crédits et sources</h3><ul class="clean">'+
    '<li><b>Affiches, images et données de films :</b> <a href="https://www.themoviedb.org/" target="_blank" rel="noopener">TMDB</a>. Ce site utilise l’API TMDB sans être approuvé ni certifié par TMDB.</li>'+
    '<li><b>Disponibilité en streaming :</b> données <a href="https://www.justwatch.com/fr" target="_blank" rel="noopener">JustWatch</a>, fournies par TMDB.</li>'+
    '<li><b>Presse :</b> notes et liens vers les critiques d’<a href="https://www.allocine.fr/" target="_blank" rel="noopener">AlloCiné</a> ; les textes des critiques ne sont jamais reproduits. Les avis écrits sont ceux de la Bobine.</li>'+
    '<li><b>Vidéos :</b> lecteur intégré de YouTube ; les vidéos restent la propriété de leurs auteurs et chaînes.</li>'+
    '<li><b>Séances :</b> programmes relevés sur les sites des cinémas ; vérifiez les horaires auprès du cinéma.</li>'+
    '<li><b>Bandes originales :</b> pochettes, listes de pistes et extraits de 30 secondes fournis par l’API publique de <a href="https://www.deezer.com/" target="_blank" rel="noopener">Deezer</a>.</li>'+
    '<li><b>Letterboxd :</b> import des données de votre propre compte ; site non affilié à Letterboxd.</li>'+
    '<li><b>Dessins et jeux :</b> créations originales de la Bobine. Les titres, noms et œuvres cités appartiennent à leurs ayants droit.</li></ul>'+
    '<p class="note">Un contenu vous semble mal crédité ou doit être retiré ? Écrivez à l’adresse de contact : il sera corrigé ou retiré rapidement.</p></section>'+
  '<section class="card lg-doc"><h3>Données personnelles (RGPD)</h3>'+
    (LG_PUB?'<p><b>Ce qui est enregistré :</b> votre progression, votre journal de films, vos préférences et vos scores sont gardés uniquement dans votre navigateur (stockage local), sur votre appareil. Le site n’a ni compte, ni base de données : l’éditeur ne reçoit aucune de ces informations. Les fichiers que vous importez (export Letterboxd) sont lus dans votre navigateur et ne sont envoyés nulle part.</p>'+
    '<p><b>Pourquoi :</b> faire fonctionner le site. Aucune donnée n’est vendue, ni utilisée pour de la publicité ou du suivi. L’hébergeur peut enregistrer des journaux techniques (adresse IP) pour la sécurité du service.</p>'+
    LG_TIERS
    :'<p><b>Ce qui est enregistré :</b> votre progression, votre journal de films, vos préférences et vos scores sont gardés dans votre navigateur (stockage local) et, si vous êtes connecté, dans la base du site, sous votre compte. Les photos de jaquettes que vous ajoutez à « Ma bibliothèque » restent sur votre appareil et ne sont jamais envoyées.</p>'+
    '<p><b>Profil :</b> quand vous êtes connecté, votre profil est visible par défaut par toutes les personnes connectées au site, pas seulement par vos amis. Vous pouvez le masquer à tout moment dans Réglages (case « Rendre mon profil visible ») : il est alors supprimé de la base. Il montre votre pseudo (choisi, sinon votre pseudo Letterboxd), votre nom et votre photo de profil, votre bandeau (y compris une photo que vous y mettez), votre niveau, votre XP et votre série, vos compteurs (films, cette année, À voir, cartes, séances, pays), vos coups de cœur, vos 8 derniers films du journal avec leur note et leur date, la répartition de vos notes, vos cinéastes les plus vus, les listes et le classement que vous publiez, et les cartes que vous possédez ou avez en double (pour les échanges).</p>'+
    '<p><b>Messages et amis :</b> les messages, films partagés, « J’aime », demandes d’ami et échanges de cartes envoyés à un ami sont stockés pour le destinataire, qui seul peut les lire. Quand vous ouvrez une conversation, votre ami voit que vous avez lu ses messages (mention « Vu » et heure de lecture). Si votre ami a activé les notifications, le début de votre message (ou le titre du film partagé) s’affiche dans la notification, y compris sur l’écran verrouillé de son appareil. Un code d’invitation que vous créez est lisible par qui le connaît, expire au bout de 14 jours et peut être supprimé par vous.</p>'+
    '<p><b>Affiches manquantes :</b> quand vous êtes connecté, le titre et l’année des films de votre journal et de votre liste À voir qui n’ont pas encore d’affiche sur le site sont transmis à l’éditeur, qui s’en sert uniquement pour ajouter ces affiches.</p>'+
    (LG_FB?'<p><b>Compte :</b> la connexion est facultative et passe par votre compte Google, par un code à 6 chiffres envoyé à votre adresse e-mail ou par un lien de connexion envoyé à votre adresse e-mail (Firebase Authentication, Google). Le site reçoit votre identifiant technique et votre adresse e-mail, ainsi que votre nom et votre photo de profil si vous passez par Google ; jamais de mot de passe. Votre adresse e-mail n’est visible que par vous (Réglages, « Mon compte ») et n’est montrée à personne d’autre ; avec le lien par e-mail, elle est gardée dans votre navigateur seulement le temps de terminer la connexion. Pour le code, votre adresse passe par le relais du site (Cloudflare), qui garde une empreinte du code (pas le code lui-même) 10 minutes au plus, et l’e-mail est envoyé par Brevo (Sendinblue SAS, France) ; votre adresse n’est utilisée pour rien d’autre. Notifications (facultatives) : si vous les activez, l’adresse de notification de votre appareil (fournie par Apple, Google, Mozilla ou Microsoft) est gardée par le relais avec votre identifiant de compte, 90 jours au plus après votre dernière visite ; quand un ami vous écrit, le relais vérifie que le message existe et vous envoie une notification avec son nom et le début de son message (ou le titre du film partagé), qui peut s’afficher sur l’écran verrouillé ; le texte n’est pas gardé par le relais. Vous pouvez les couper à tout moment dans Réglages ou Amis. Vos données de compte sont stockées dans Google Cloud Firestore, en Europe. Sans connexion, tout reste dans votre navigateur.</p>'+
    '<p><b>Transferts hors de l’Union européenne :</b> Google (connexion, et Gemini pour certaines réponses du Projectionniste) et Cloudflare (relais du site) sont des sociétés américaines ; certaines données peuvent donc être traitées aux États-Unis. Ces sociétés adhèrent au cadre de protection des données UE–États-Unis (Data Privacy Framework) reconnu par la Commission européenne.</p>':'')+
    '<p><b>Pourquoi et sur quelle base :</b> faire fonctionner le service que vous utilisez (sauvegarde entre appareils, profil, classement, messages, affiches), ce qui repose sur l’exécution de ce service (article 6.1.b du RGPD). Les notifications et la visibilité du profil reposent sur votre choix : vous pouvez couper les unes et masquer l’autre à tout moment. Aucune donnée n’est vendue, ni utilisée pour de la publicité ou du suivi.</p>'+(LG_FB?LG_TIERS:''))+
    '<p><b>Cookies :</b> le site n’utilise aucun cookie de mesure d’audience ni de publicité, seulement le stockage local nécessaire à son fonctionnement (pas de consentement requis). Les vidéos YouTube intégrées peuvent déposer leurs propres cookies lorsque vous les lancez.</p>'+
    '<p><b>Vos droits :</b> accès, rectification, effacement, limitation, opposition et portabilité de vos données, en écrivant à '+(LEGAL.contact?esc(LEGAL.contact):lg("","adresse de contact à compléter"))+'. Vous pouvez aussi effacer vos données locales depuis les Réglages (« Tout effacer »)'+(LG_PUB?'':', et masquer votre profil')+'. En cas de désaccord, vous pouvez saisir la CNIL (<a href="https://www.cnil.fr/" target="_blank" rel="noopener">cnil.fr</a>).</p>'+
    '<p><b>Durée de conservation :</b> '+(LG_PUB?'tant que vous ne les effacez pas de votre navigateur.':'tant que votre compte existe ; suppression sur simple demande.')+'</p>'+
    '<p><b>Mineurs :</b> le site s’adresse à un public général ; ne communiquez pas d’informations sensibles dans les messages.</p></section>'+
  '<section class="card lg-doc"><h3>Propriété intellectuelle</h3><p>Le code, les textes et les dessins originaux du site sont la propriété de l’éditeur. Les affiches, extraits et marques cités appartiennent à leurs titulaires et ne sont affichés que pour informer sur les films.</p></section>';
}
ROUTES.legal=viewLegal;
ROUTES["mentions-legales"]=viewLegal;
