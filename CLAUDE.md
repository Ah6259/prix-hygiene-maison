# Mémoire du projet — Prix Hygiène & Maison (https://hygiene.clicvia.com)

## EN TOUT PREMIER (24/11/2026, problème vu par Ahmed)
- La mémoire générale, les « update workflow » et le journal de TOUS les sites sont dans le dépôt PRIVÉ **`Ah6259/projets-ahmed`**
  (le dépôt général), PAS ici. Une session ouverte sur ce seul dépôt ne voit donc pas le dernier travail d'Ahmed (le 24/11, une session
  a répondu « dernier update workflow : 22/11 » alors qu'il y en avait deux le jour même dans projets-ahmed).
- **Au début de CHAQUE session, avant de répondre quoi que ce soit** : si `../projets-ahmed` n'existe pas, le brancher
  (`add_repo` Ah6259/projets-ahmed, puis `git clone --depth 30 https://github.com/Ah6259/projets-ahmed ../projets-ahmed`) ; sinon `git pull` ;
  puis `python3 "debut de session.py" hygiene` dans `../projets-ahmed` et en résumer le résultat à Ahmed.
- « Dernier workflow / dernière mise à jour » = regarder `git log` de projets-ahmed ET de ce dépôt (toutes branches), jamais un seul.

Dépôt PUBLIC `Ah6259/prix-hygiene-maison` (GitHub Pages, branche main, racine). Rien de personnel ni de secret ici.
Propriétaire : Ahmed (`Ah6259`), non développeur : expliquer simplement, en français. Règles communes, procédure « nouveau site »
et modèle « suivi de prix » : dépôt privé projets-ahmed (dossier parent `_claude code project\`). Brief : `produits entretien hygiene/brief d'Ahmed 2026-11-20.md`.

## Le site (créé le 20/11/2026)
- Pour un ami d'Ahmed qui vend des produits d'entretien, de nettoyage et d'hygiène. Le site montre les prix de Carrefour et Géant
  (relevés chaque nuit, produits EN STOCK seulement) ; le visiteur fait un panier et COMMANDE sur le WhatsApp de la boutique
  (+216 99 453 345) ; la boutique répond avec SES prix et la livraison (toute la Tunisie).
- **Consignes d'Ahmed (20/11)** : sur le site, SEULEMENT l'adresse de la boutique (lien Google Maps) et son numéro ; RIEN sur le
  pourcentage d'Ahmed (pas de carnet des commandes pour l'instant ; le numéro HM-AAMMJJ-XXXX de chaque commande permettra de le
  faire plus tard) ; photos des produits : copies allégées des photos des magasins (accord de TOUS les magasins déclaré par Ahmed).
- FR + AR (`?lang=ar`, bouton, choix gardé), nombres de gauche à droite en arabe, mode sombre, téléphone d'abord.
- Accueil léger (règle § 60) : `data/accueil.json` (24 produits + nombres) tout de suite, `data/produits.json` au 1er geste.
- Familles (13) : linge, vaisselle, maison, javel (et WC), desodorisant, accessoires, papier, bebe, feminine, corps, cheveux, bouche, soins.
- Cache des téléphones : changer le `?v=` de style.css / app.js dans index.html à chaque modification (style.css 20261121o — aussi dans
  tutto-clean/, video/, commandes/ —, app.js 20261121k) ; `CACHE_VERSION` de sw.js (6) ; puis `node tools/construire_ar.mjs` (page arabe).
- GoatCounter : préfixe `/prix-hygiene-maison` (`assets/stats.js`), compteur commun ; clic « commande envoyée » compté comme événement.

## Tutto Clean (boutique de l'ami, 20/11/2026 : nom autorisé par Ahmed, prix SANS livraison)
- Espace privé `tutto-clean/` (noindex, code de la boutique ; jamais dans le dépôt) : la boutique tape ses prix à côté des produits relevés,
  « en stock », « Retirer », « Ajouter un produit » (photo réduite en WebP dans le téléphone).
- Carnet : Cloudflare Worker `hygiene-tutto-clean` (source `worker/tutto-clean.js`) + KV `hygiene-tutto-clean`, adresse https://api-hygiene.clicvia.com ;
  GET /prix (public, cache 60 s), GET /photo/<id>, POST /prix et /verifier (en-tête X-Code ; empreinte SHA-256 du code = secret `CODE_SHA256`).
  Redéployer après une modification : API Cloudflare (PUT workers/scripts, voir l'historique de la session du 20/11) avec la clé du PC d'Ahmed.
- Site public : `API_TUTTO` (meta `hm-api`, les essais la remplacent par un faux carnet `/__tutto`), bouton « Tutto Clean », ligne « Tutto Clean : X DT +
  livraison » sur les cartes, produits propres (`e: "tutto"`), panier et message WhatsApp au prix Tutto Clean ; carnet injoignable = site normal.

## Robot (`.github/workflows/maj-prix.yml`, vers 1h17)
- `robot/relever.py` : Carrefour par son API GraphQL (33 rayons en un seul filtre `category_uid:{in:[…]}`, CHAQUE magasin lu,
  prix le plus courant, marque = champ `brand` du magasin), Géant Drive (10 sous-rayons, HTML, noms coupés « … » relus dans l'adresse).
- `robot/familles.py` : famille par le NOM (règle § 23 ; cas précis d'abord, puis le mot écrit le plus tôt ; le rayon confirme),
  contenance jamais devinée (nom puis description ; « 3L +1L gratuit » = 4 L ; « dont 1 kg gratuit » = rien en plus ; lessive au lavage ;
  couches au nombre, le « kg » d'une couche = poids de l'enfant ; « 50x60 cm » n'est pas un lot ; essuie-tout Jumbo : pas de prix au rouleau).
- Panne d'un magasin (§ 51) : ses derniers prix restent, avec leur date ; robot rouge seulement après 2 jours.
- Photos : WebP 320 px dans `assets/img/p/` (600 nouvelles au plus par nuit), carnet `donnees/images.json`.
- Historique = la vérité : `donnees/historique.json` (jamais refait depuis `donnees/brut/`, qui n'est pas versionné).
- Étude des sources (rayons, chiffres, pièges) : `produits entretien hygiene/etude des sources 2026-11-20.md` (projets-ahmed).

## Tests
- `python tools/test_robot.py` (sans réseau, vrais textes pièges des magasins) ; `node tools/essai_page.mjs .` (Chromium,
  390 et 1300 px, FR et AR, données inventées : familles, recherche, tri, panier, message WhatsApp, rien qui dépasse).
- Avant d'envoyer un robot modifié : `python3 "../../outils communs/envoi-robot/controle_robots.py" --local .`
- Page 404 commune : `python "../../outils communs/page-404/installer.py" --verifier .`

## 21/11/2026 — design magasin, logo, partage, commandes (règle commune § 62)
- Accueil : bandeau (slogan « Les prix de l'entretien et de l'hygiène, livrés chez vous ») → boutique Tutto Clean (`#boutique`, carte
  `assets/boutique-carte.webp` faite depuis OpenStreetMap, lien Google Maps de la fiche) → promesses → rayons (13 tuiles photo) → promotions → QR
  (`#qr`, `tools/qr_code.py`) → « Voir tous les produits » (`toutVoir`) ; liste complète jamais d'office ; sous-rayons (`SOUS`), filtres marques/magasin.
- Logo v2 : maison blanche + goutte d'eau bleue + étincelles jaunes, fond marine (`assets/icons/`, `?v=2`, `CACHE_VERSION` 2) ; aperçu `og-image-v3.jpg`.
- Bouton rond « Partager » (`partager()` d'app.js, `PAGE_VIDEO` à remplir quand la vidéo existe).
- Commandes : `noterCommande()` → POST /commande (sans nom/téléphone/adresse) ; onglet « Mes commandes » de `tutto-clean/` (états, POST /commande-etat,
  code de la boutique) ; `commandes/` = page d'Ahmed (code `ADMIN_SHA256`, lecture seule). Déploiement du Worker : API Cloudflare (script
  `deployer.sh` de la session, empreintes des deux codes, jamais les codes).
- Photos : 1re copie depuis le PC par paquets (`HM_PHOTOS_MAX`, photos vues d'abord) ; le robot de nuit ne copie ensuite que les nouvelles.
- RESTE : vidéo de présentation (format Reel) + page `video/` + lien en bas + vidéo du portail.

## 21/11/2026 (soir)
- Vidéo de présentation (`assets/video/`, scénario `hygiene` de `videos (outil)/sites_services.py`, refaite par `python fabriquer.py hygiene`) +
  page `video/` écrite à la main (video.js : Partager ; `assets/video-son.js` = SON_JS commun) ; `PAGE_VIDEO` d'app.js ; lien « Vidéo de présentation ».
- Photos : `adresses_photo()` (Géant large -> home) ; produits sans photo = `sansPhoto()` (marque en grand) ; photo de carte en absolu dans un carré fixe.
- Plus de lien « Tous nos services » (Ahmed) : exception `SANS_LIEN_PORTAIL` de controle.mjs ; 404 installée avec `--sans-portail`, couleur #0D1B3E.
- Barre du haut : `texte-court` au téléphone (!important), essai « rien de coupé ». « shampooing » partout dans nos textes.
- Contrôle complet (§ 63) : ANOMALIES 0 le 21/11/2026.
- Photos QUI BOUGENT dans le bandeau (règle du 16/10, oubliée puis faite le 21/11) : 2 rangées au PC, 1 au téléphone (`hm-defile`), pause au toucher ;
  contrôle complet n° 13. Robot commun « Relance de la publication » (`relance-pages.yml`, contrôle n° 12).
- Ahmed (21/11) : PLUS de « livré par Tutto Clean » sous le logo ; au téléphone, boutons du bandeau pleine largeur et photos entières (30vw).

## 20/11/2026 — retour des visiteurs : « trop d'écriture au téléphone », « couleurs vieilles »
- Accueil allégé : titre court « Entretien et hygiène, livrés chez vous », plus de phrase sous le titre, boutons « Commander sur WhatsApp » /
  « 🏪 La boutique », boutique sans paragraphe (« Tutto Clean vous livre »), promesses = 3 pastilles d'un mot au téléphone (le détail #maj
  n'apparaît qu'en cas de panne : classe `panne`), plus de sous-titres sous « Nos rayons » / « Promotions », QR compact (« Partagez le site »),
  pied de page en une phrase. Même chose en arabe (ar/ refait par `node tools/construire_ar.mjs`).
- Couleurs modernes : turquoise / menthe sur fond clair (bandeau clair au lieu du marine ; boutons d'action #0D9488 ; promos rose #F43F5E ;
  encre #0F3B47). Les noms des variables CSS sont gardés (`--orange` = couleur des boutons). Versions : style.css 20261121m, app.js 20261121j,
  `CACHE_VERSION` 3. Image d'aperçu (og-image-v3) et logo encore aux anciennes couleurs : à refaire si Ahmed le veut (nouveau nom de fichier).
- **En ligne le 20/11/2026** (PR #1 fusionnée dans `main`, vérifié sur https://hygiene.clicvia.com/ au téléphone : nouveau titre et couleurs).
  Les essais attendent le titre arabe avec « النظافة » (`tools/essai_page.mjs`) : le changer aussi si le titre arabe change.
- **Reprendre sur le PC** : dans le dossier du site, `git checkout main` puis `git pull` (la branche de la session en ligne est déjà fusionnée).
- **Logo et aperçu de partage aux nouvelles couleurs (20/11/2026, Ahmed : « en partageant, j'ai les anciennes couleurs »)** : logo v3 = même dessin
  (maison blanche, goutte bleue, étincelles jaune pâle) sur fond turquoise #14B8A6 → #0B7A70 (`assets/icons/icon.svg`, PNG refaits par capture
  Chromium : maskable / iPhone = symbole à 78 % sur carré plein ; `?v=3`) ; aperçu `og-image-v4.jpg` (modèle `tools/og-image.html`, clair) ;
  barre du téléphone (`theme-color`, manifeste) #0F3B47 ; QR recoloré #0F3B47 (`tools/qr_code.py` aussi) ; `CACHE_VERSION` 4.
  Restent aux anciennes couleurs : la VIDÉO de présentation et son aperçu `assets/video/apercu-video.jpg` (à refaire sur le PC :
  `python fabriquer.py hygiene`) et la page 404 commune (outil commun, ne pas la modifier ici).
  Un lien déjà partagé garde l'ancien aperçu dans WhatsApp / Facebook (leur mémoire) ; les nouveaux partages montrent le nouveau.
- **Partage (20/11/2026, capture d'Ahmed : WhatsApp montrait encore l'ancienne image et l'ancien slogan)** : WhatsApp garde en mémoire l'aperçu
  d'une adresse déjà partagée → le bouton « Partager » (app.js `partager()`, video/video.js) envoie `https://hygiene.clicvia.com/?v4`
  (adresse neuve) + nouveau slogan « Entretien et hygiène, livrés chez vous ». Nouvelle image d'aperçu = passer à `?v5` (l'essai vérifie que
  le `?vN` = le n° de `og-image-vN.jpg`). Titre de la page vidéo aussi au nouveau slogan (la vidéo elle-même : à refaire sur le PC).
- **21/11/2026 — couleurs un cran plus foncées (mode clair lisible, règle § 65)** : boutons #0F766E (au lieu de #0D9488), liens #0E7490,
  WhatsApp #15803D, promos #E11D48, « & Maison » du pied en menthe #5EEAD4 ; style.css 20261121o, `CACHE_VERSION` 6. Contrôle
  `mode_sombre.mjs --clair --seuil 4.5` et mode sombre : 0 texte illisible.

## 22/11/2026 — Google + IA (demande d'Ahmed : « que Google et les IA indexent nos sites »)
- État Search Console (21/11) : accueil « Discovered - currently not indexed » (jamais visité par Google), aucune requête.
- JSON-LD de l'accueil : WebSite avec éditeur `Organization` Clicvia (@id https://clicvia.com/#organisation, page Facebook) ; la page arabe
  n'a pas de JSON-LD (inchangé). Pas de lien ni de phrase « Clicvia » visible ajoutés (Ahmed ne veut pas de « Tous nos services » ici).
- robots.txt et llms.txt (sans chiffre) déjà bons : inchangés. Essais de la page et du robot : verts.
- 23/11/2026 (cercle économique, CE.8, « fais » d'Ahmed) : lien « Eau minérale livrée : comparez les prix » en bas de page vers https://prix-eau.clicvia.com/ (page arabe -> /ar/, `data-href-ar`) ; chaque passage vers un autre de nos sites compté `lien-site/<départ>-<arrivée>` (ici `lien-site/hygiene-eau`, attribut `data-lien`) ; essai dans essai_page.mjs.

## 25/11/2026 — plan Google (B.2, « fais » d'Ahmed après la chute Google d'octobre)
- **lastmod HONNÊTE** : sitemap.xml (écrit à la main, 3 adresses) porte la date du dernier VRAI changement de chaque page (outil COMMUN
  `tools/lastmod.py`, empreinte du contenu sans menus, pied, scripts, ?v= ni dates, gardée dans `tools/lastmod.json`). Après toute
  modification de index.html (puis `node tools/construire_ar.mjs`) : `python3 tools/lastmod.py tools/lastmod.json`, sinon le test
  `python tools/test_lastmod.py tools/lastmod.json` (tests.yml) est rouge. Dates du jour : 20/11 (avant : 21/11). Aucune page maigre.
- **05/12/2026 — DESIGN.1 (§ 77, une amélioration = tous les sites ; modèle voiture.clicvia.com)** : enseigne + « dans N magasins sur M » (`.carte .ou`)
  passe à la ligne au lieu d'être coupée par « … » (et une vraie espace après le nom de l'enseigne : « Carrefour dans… ») ; « Aller aux produits » (`.saut`)
  caché au-dessus de la page (44 px, visible au clavier), numéro du bandeau et « Voir tout → » à 37-44 px à toucher (marge négative, mise en page inchangée) ;
  rangée des rayons `#familles` estompée au bout (`deborde-fin`, fin d'app.js, aussi en arabe). Bloc « DESIGN.1 » de fin de style.css ; 4 essais « DESIGN.1 »
  dans tools/essai_page.mjs (vérifiés par sabotage). style.css et app.js 20261205a, `CACHE_VERSION` 7. Contrôle `audit_accueils.mjs` (projets-ahmed) : 0 défaut.

## 10/12/2026 — LANGUES.LIENS (Bing montrait la page d'une langue aux recherches de l'autre, vu sur Documents)
- Manquait : aucun lien `<a>` lisible sans script vers l'autre langue (le bouton de langue est fabriqué par app.js), `<meta http-equiv="content-language">`,
  x-default dans le plan du site.
- Réparé : `index.html` (content-language fr + `<p class="autre-langue">` « Cette page en arabe » avant le pied de page), `tools/construire_ar.mjs`
  (content-language ar + « هذه الصفحة بالفرنسية » vers `/`), `style.css` (`.autre-langue`, cible ≥ 44 px ; ?v=20261210a partout, `CACHE_VERSION` 8),
  `sitemap.xml` (xhtml:link x-default).
- Test qui bloque (vérifié par sabotage) : `node tools/construire_ar.mjs --verifier` (tests.yml) contrôle content-language, lien `<a hreflang rel="alternate">`,
  titre ≤ 60 (70 en arabe), description 40-155 et xhtml:link fr / ar / x-default ; contrôle en ligne : `outils visibilite/liens_langues.py hygiene`.
- § 73 (même jour) : les textes CACHÉS de la page arabe (aria-label, title, alt) étaient en français (contrôle complet, point 2) : table `CACHES_AR`
  de `tools/construire_ar.mjs` ; tout texte caché sans arabe restant fait échouer `construire_ar.mjs` (et donc `--verifier` dans tests.yml).

## 17/12/2026 — design system commun clicvia-ds (§ 91, lot 5) + mode sombre (§ 65)
- Accord d'Ahmed (« continue avec les lots 2 à 5 », « Police commune Figtree ») : `assets/clicvia-ds/` (copie par `outils communs/design-system/synchroniser.py --site hygiene`
  de projets-ahmed, jamais modifiée ici) chargé AVANT style.css sur les 5 pages (même `?v=`), `<html class="ds">`, plus de Google Fonts (Plus Jakarta Sans / Tajawal
  -> Figtree / Noto Kufi Arabic hébergées, CSP `font-src 'self'`), arrondis / ombres = jetons `--ds-*`, `--p` = turquoise #0F766E (`--orange` en dépend).
- MODE SOMBRE : bloc `prefers-color-scheme:dark` en fin de style.css (`--carte` = fonds blancs, `--navy` = texte, `--navy-fond` = bandeaux foncés ; photos et QR restent sur blanc).
- Sélecteur de langue commun `.ds-langues` (lien `#btn-langue`, app.js ne réécrit plus son texte), pied clair signé Clicvia (`.pied.ds-pied`, `.ds-signature`),
  en-tête plus bas au téléphone. Versions : style.css / app.js 20261218a, `CACHE_VERSION` 11 (module DS.MODULE du 18/12/2026). Test « clicvia-ds (§ 91) » au début de `tools/essai_page.mjs`.

## 20/12/2026 — « Votre avis » (§ 86, règle générale d'Ahmed : chaque site a « Votre avis » vers SA propre adresse)
- Section `#avis` (dépliable, après « Comment fonctionne ce site ? ») + lien « Votre avis » en bas : `brancherAvis()` d'app.js envoie au service d'e-mails
  Clicvia (`https://api-email.clicvia.com/message`, site `prix-hygiene`) -> **hygiene@clicvia.com** (libellé Gmail « hygiene »), réponse directe au visiteur ;
  Formspree (`action` du formulaire) seulement en SECOURS. CSP connect-src : api-email. Textes FR + AR dans le dictionnaire d'app.js ; phrase § 44.
  Versions : style.css / app.js / clicvia-ds 20261220a, `CACHE_VERSION` 12. Essai « Votre avis (§ 86) » de tools/essai_page.mjs.
