# Studio Joséphine

Site portfolio de Clara Audureau, graphiste et webdesigner indépendante (branding, webdesign, print).
Site statique construit avec [Astro](https://astro.build), CSS écrit à la main, aucune police ni script tiers,
aucun traceur.

**En ligne : https://claraadr.github.io/studio-josephine/** (adresse provisoire, en attendant le nom de domaine).

Ce qui manque encore est listé dans [`A-COMPLETER.md`](A-COMPLETER.md) et signalé en rose
« [À COMPLÉTER : …] » sur les pages.

## Les pages

| Page | Adresse | Fichier |
| --- | --- | --- |
| Accueil (maquette de Clara) | `/` | `src/pages/index.astro` |
| Réalisations (maquette de Clara), filtrables par famille | `/projets/` | `src/pages/projets/index.astro` |
| Étude de cas (une par projet) | `/projets/nom-du-projet/` | `src/content/projets/nom-du-projet/index.md` |
| Services | `/services/` | `src/pages/services/index.astro` |
| À propos | `/a-propos/` | `src/pages/a-propos/index.astro` |
| Contact, puis confirmation | `/contact/`, `/contact/merci/` | `src/pages/contact/` |
| Mentions légales | `/mentions-legales/` | `src/pages/mentions-legales/index.astro` |
| Confidentialité | `/confidentialite/` | `src/pages/confidentialite/index.astro` |
| Page introuvable | toute adresse inconnue | `src/pages/404.astro` |
| Guide de styles (non référencé) | `/guide-de-styles/` | `src/pages/guide-de-styles/index.astro` |

## L'accueil

L'accueil reprend la maquette de Clara (Figma), avec ses textes passés au vouvoiement :

- un premier écran (maquette « accueil V2 ») : sur les grands écrans (1 152 px et plus), la phrase d'accueil à
  gauche et, à droite sur une bande de vichy, une pile de cinq visuels au format 4:5, à choisir dans Pages CMS
  (« Page d'accueil → Premier écran, visuels » : la 1re image est sur le dessus). Les images sont recadrées au
  centre ; une carte sans image reste un aplat. Trois cartouches (Packaging, Webdesign, Branding) sont posés sur
  la pile. Sur les écrans plus petits, le texte reste seul, centré ;
- l'animation du premier écran (`src/pages/index.astro`) : la pile monte puis s'ouvre en éventail, les
  cartouches se posent puis flottent doucement. Elle attend que les images soient prêtes (1,5 s au plus), ne se
  joue pas si le visiteur demande moins d'animations, et le bouton pause du bandeau arrête aussi les
  cartouches. Sans JavaScript, tout est déjà en place ;
- le bandeau défilant bordeaux (avec un bouton pause, obligatoire pour l'accessibilité) ;
- les trois offres avec leurs prix, dont les boutons ouvrent le contact avec l'objet déjà coché ;
- « Quelques projets » : les projets marqués `accueil: true`, en cartes de 1 200 px qui s'empilent au
  défilement (collées à 96 px, puis 24 px plus bas pour chaque carte) ; l'empilement se désactive si l'écran est
  trop bas pour montrer une carte entière (`src/components/PileProjets.astro`) ;
- « Ces entreprises m'ont fait confiance » : les projets qui ont un `avis`, sur la texture vichy de la maquette
  (`src/components/CarrouselAvis.astro`) ;
- la bande corail d'appel au contact.

## Les réalisations

La page `/projets/` reprend la maquette de Clara :

- un en-tête centré (textes dans Pages CMS, « Page Réalisations ») ;
- quatre filtres, Tous, Branding, Webdesign et Print, qui filtrent sans recharger la page. La famille d'un projet
  se déduit de ses disciplines ; l'adresse suit le filtre (`/projets/?famille=print`) ;
- une grille « bento » : une tuile par projet, dans l'ordre du CMS, par lignes de deux (1/3 + 2/3, 1/2 + 1/2,
  2/3 + 1/3, puis on recommence), recalculée après chaque filtrage ; une tuile seule prend toute la largeur
  (`src/lib/bento.ts`, `src/components/TuileProjet.astro`). Le visuel de la tuile est la couverture du projet ;
- les avis des clients et la bande d'appel au contact de l'accueil, avec leurs propres titres.

## Les services

La page `/services/` reprend la maquette de Clara (services.pdf) ; ses textes sont dans Pages CMS, « Page Services » :

- un en-tête bordeaux (surtitre, titre, introduction), puis le bandeau défilant de l'accueil, ici en rose
  (`<Bandeau variante="plein" fond="rose">`) ;
- une section par offre, Branding puis Webdesign : à gauche le nom, l'accroche et « Pour vous si… » ; à droite
  une tuile de la page Réalisations (le projet choisi dans le CMS, avec le seul cartouche de l'offre) et le lien
  vers les réalisations déjà filtrées (`/projets/?famille=branding`) ; puis « Le travail comprend » sur trois
  colonnes (un élément coché « Option » passe en italique, précédé d'un « + ») et sa note ; enfin « Ce que vous
  obtenez », le prix et le bouton. Sur mobile, tout passe sur une colonne et la tuile vient en dernier ;
- le prix de chaque offre est celui de l'accueil (« Page d'accueil → Offres », même famille) : une seule source ;
- le bloc « Sur mesure » : la bande corail d'appel au contact, avec ses propres textes, dont le bouton coche
  « Un support imprimé » dans le formulaire.

## Modifier le site avec Pages CMS

[Pages CMS](https://pagescms.org) est une interface gratuite pour modifier le site sans toucher au code :
des formulaires à la place des fichiers. Elle enregistre directement dans ce dépôt GitHub, et chaque
enregistrement republie le site en deux à trois minutes.

### Première connexion (une seule fois)

1. Aller sur **https://app.pagescms.org** et cliquer sur **Sign in with GitHub**, avec le compte `claraadr`.
2. Cliquer sur **Install the GitHub App**, choisir le compte `claraadr`, puis **Only select repositories** →
   `studio-josephine` → **Install**.
3. De retour dans Pages CMS, ouvrir `claraadr/studio-josephine`, branche `main`.

Pour donner accès à quelqu'un d'autre (par exemple Lucas) : **Settings → Collaborators** dans Pages CMS,
avec son adresse email ; il n'a pas besoin de compte GitHub.

### Ce qu'on y trouve

| Menu | Ce qu'il modifie | Fichier |
| --- | --- | --- |
| **Projets** | Les fiches projets : textes, cartes de l'accueil, avis des clients, logos et images | `src/content/projets/*/index.md` |
| **Page d'accueil** | Tous les textes de l'accueil, les cinq visuels de la pile du premier écran, les trois offres et leurs prix (repris sur la page Services) | `src/data/accueil.json` |
| **Page Réalisations** | Le surtitre, le titre et l'introduction, les titres des avis et de la bande de contact | `src/data/realisations.json` |
| **Page Services** | L'en-tête, et pour chaque offre : accroche, « Pour vous si… », projet de la tuile, « Le travail comprend », note, « Ce que vous obtenez », bouton ; le bloc « Sur mesure ». Les prix restent ceux de l'accueil | `src/data/services.json` |
| **Coordonnées et mentions légales** | Email, LinkedIn, ville, statut, SIRET, adresse, durée de conservation, service de formulaires | `src/data/studio.json` |
| **Images des projets** | La médiathèque : déposer les images et les logos (un dossier par projet, conseillé) | `src/assets/projets/` |

- Un champ laissé vide affiche « [À COMPLÉTER : …] » en rose sur le site.
- Le texte d'une étude de cas se remplit dans quatre champs : « Contexte », « Objectif », « Processus », « Résultat ».
- **Save** enregistre et republie. Si une image n'a pas de texte alternatif, ou s'il manque un champ obligatoire,
  la mise en ligne s'arrête (onglet **Actions** sur GitHub, message en français) et le site en ligne ne change pas.
- La configuration de Pages CMS est dans [`.pages.yml`](.pages.yml). Tout nouveau champ ajouté à la fiche d'un projet
  (`src/content.config.ts`) doit y être déclaré, sinon Pages CMS l'efface en enregistrant.

### Sans Pages CMS

Tout reste modifiable sur GitHub : ouvrir le fichier, cliquer sur le crayon, modifier, puis **Commit changes**.
Chaque modification fusionnée dans `main` est republiée automatiquement.

### Formulaire de contact

Sans réglage, le bouton « Envoyer ma demande » ouvre la messagerie du visiteur avec un email prérempli.
Pour recevoir les demandes par un service de formulaires (Formspree, Basin, Getform…) :

1. Créer le formulaire chez le service choisi et copier son adresse d'envoi.
2. Sur GitHub : **Settings → Secrets and variables → Actions → Variables → New repository variable**,
   nom `FORMULAIRE_URL`, valeur : l'adresse copiée.
3. Chez le service, régler la page affichée après l'envoi sur `…/contact/merci/`.
4. Dans Pages CMS (**Coordonnées et mentions légales**), indiquer le nom du service, cité dans la page
   Confidentialité. Si besoin, adapter le nom de son champ anti-spam (`champPiege`) dans `src/config.ts`.
5. Onglet **Actions → Mettre en ligne sur GitHub Pages → Run workflow** pour republier.

### Ouvrir le site aux moteurs de recherche

Les pages portent `noindex` tant que des informations manquent. Le jour du lancement : créer la variable
`INDEXATION` avec la valeur `true` (même chemin que ci-dessus), puis relancer la publication.

## Ajouter un projet (en cinq étapes)

Avec Pages CMS : **Images des projets** → **Create folder** `nom-du-projet` et y déposer les images, puis
**Projets → Add an entry**, remplir la fiche, choisir les images dans la médiathèque et enregistrer.
Le titre donne le nom du dossier, donc l'adresse de la page.

Directement sur GitHub :

1. **Préparer** la couverture et les images de la galerie (JPG, PNG, WebP ou GIF, 2 400 px de large au minimum),
   et les textes du projet en quatre parties : Contexte, Objectif, Processus, Résultat.
2. **Créer le fichier** : sur GitHub, ouvrir `src/content/projets/`, puis **Add file → Create new file**
   et le nommer `nom-du-projet/index.md` (minuscules et tirets ; ce nom devient l'adresse
   `/projets/nom-du-projet/`).
3. **Remplir** : copier le contenu d'un projet existant (par exemple `atelier-berlot/index.md`), puis remplacer
   la fiche, les quatre textes (`contexte`, `objectif`, `processus`, `resultat`) et la galerie.
4. **Ajouter les images** : dans `src/assets/projets/nom-du-projet/`, **Add file → Upload files**, déposer les images,
   puis les déclarer dans la fiche (voir « Déclarer les images »), chacune avec son texte alternatif.
5. **Publier** : **Commit changes** sur une nouvelle branche, ouvrir la pull request, vérifier, puis **Merge**.
   Le site se met à jour en quelques minutes. S'il manque un champ ou un texte alternatif, l'onglet **Actions**
   affiche le problème en français et le site en ligne ne change pas.

### La fiche d'un projet

| Champ | Contenu |
| --- | --- |
| `titre`, `sousTitre` | Le nom du projet et sa ligne d'accroche |
| `resume` | Une ligne, reprise dans la description de la page |
| `secteur`, `annee` | La fiche de l'étude de cas, sous « Services » ; `annee` reste vide si elle n'est pas connue |
| `client`, `role` | Le client (plus affiché) et votre rôle, qui n'est plus affiché mais complète la description pour les moteurs de recherche |
| `disciplines` | Les cartouches du projet, à choisir parmi Branding, Webdesign, UX/UI, Print, Packaging (accueil, réalisations, étude de cas). Ils décident aussi des filtres : Branding → Branding ; Webdesign → Webdesign et UX/UI ; Print → Print et Packaging |
| `savoirFaire` | Facultatif : d'autres savoir-faire en texte libre (Direction artistique, Illustration…). « Services » affiche les disciplines puis les savoir-faire, en minuscules sauf le premier mot et les sigles : « Packaging, direction artistique, illustration » |
| `ordre`, `accueil` | L'ordre d'affichage, et `true` pour mettre le projet en avant sur l'accueil |
| `credits`, `mention` | Les crédits, en petit à la fin de la fiche, et une mention éventuelle sous le titre (ex. projet de fin d'études) |
| `contexte`, `objectif`, `processus`, `resultat` | Les quatre textes de l'étude de cas (Markdown) : Contexte et Objectif en haut à droite, Processus et Résultat sous la galerie |
| `galerie` | Les images de l'étude de cas, dans l'ordre d'affichage (voir « Déclarer les images ») |
| `conclusion` | Facultatif : la phrase de fin, affichée seulement si le projet n'a pas d'avis du client (projet d'école) |
| `accroche`, `extrait` | La carte du projet sur l'accueil : ligne d'accroche et court texte (ses cartouches sont les disciplines) |
| `logo`, `avis` | Le logo du client (SVG ou PNG dans `src/assets/projets/nom-du-projet/`) et son avis (`citation`, `nom`, `role`, `ordre`) pour la section « Ces entreprises m'ont fait confiance » ; dès que la citation est remplie, l'avis s'affiche aussi à la fin de l'étude de cas, à la place de la phrase de fin |

Un texte encore inconnu s'écrit `[À COMPLÉTER : …]` : il apparaît en rose sur la page.

La typographie française (espaces insécables, apostrophes courbes) est appliquée automatiquement aux textes.

### Déclarer les images

Les images sont rangées dans `src/assets/projets/nom-du-projet/` ; depuis la fiche, leur chemin commence par
`../../../assets/projets/nom-du-projet/` (Pages CMS l'écrit tout seul). Une image placée à côté de `index.md`
fonctionne aussi, avec `./nom.jpg`, mais Pages CMS ne la voit pas.

```yaml
couverture:
  image: "../../../assets/projets/nom-du-projet/couverture.jpg"
  alt: "Ce que montre l'image, en une phrase"
galerie:
  - image: "../../../assets/projets/nom-du-projet/recherches.jpg"
    alt: "…"
  - image: "../../../assets/projets/nom-du-projet/maquette.png"
    alt: "…"
  - image: "../../../assets/projets/nom-du-projet/animation.gif"
    alt: "…"
```

- Le texte alternatif (`alt`) décrit ce que montre l'image ; il est obligatoire.
- La couverture sert aux tuiles de l'accueil et de la page Réalisations, et à l'image de partage sur les réseaux
  (recadrée en 1 200 × 630) : gardez le sujet au centre. Elle n'apparaît pas dans l'étude de cas.
- L'image 1 ouvre la galerie en pleine largeur, recadrée en 16:9 : choisissez un paysage. Les autres paysages
  (3:2 ou plus large) prennent aussi toute la largeur, en 16:9.
- Les autres images qui se suivent s'empilent en mosaïque, façon Pinterest, avec leurs vraies proportions,
  dans l'ordre de la liste (lu de gauche à droite et de haut en bas) : 2 ou 3 colonnes sur grand écran, selon ce
  qui donne le bas le plus droit ; 2 sur mobile (une seule si deux laisseraient un grand vide). Pour que le bas de
  la mosaïque soit droit, les images des colonnes plus courtes sont légèrement recadrées (25 % au plus ; au-delà,
  on laisse un vide). Une image seule entre deux paysages fait la moitié de la largeur, centrée
  (`src/lib/galerie.ts`, `src/components/GalerieProjet.astro`).
- L'avis du client s'affiche sous le texte « Résultat », sinon la phrase de fin.
- Un GIF animé devient une courte vidéo muette en boucle (ffmpeg, fourni par le paquet ffmpeg-static, à la construction), avec un bouton pause,
  et reste en pause si le visiteur préfère moins d'animations.
- Les images sont optimisées à la construction : AVIF et WebP, plusieurs largeurs, chargement différé.

## Mise en ligne (GitHub Pages)

- Chaque fusion sur `main` construit, vérifie et republie le site
  ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
- Avant de publier, deux contrôles : la typographie française et l'accessibilité (axe, WCAG 2.2 AA).
  Si l'un échoue, le site en ligne ne change pas.
- Suivre une publication : onglet **Actions**. Republier sans rien changer : **Run workflow**.
- Réglage GitHub, une seule fois : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
- Brancher un nom de domaine : **Settings → Pages → Custom domain**, puis les enregistrements DNS que GitHub
  indique. Rien à changer dans le code : le sous-dossier `/studio-josephine/` disparaît de lui-même.

## Pour développer

Il faut Node.js 22.23.4 ou plus récent.

```bash
npm install          # une seule fois
npm run dev          # aperçu en direct sur http://localhost:4321
npm run build        # construit le site dans dist/
npm run check:a11y   # accessibilité (axe) et fichiers introuvables, sur le site construit
npm run check:typo   # typographie française, sur le site construit
npm run image:partage # refait public/partage.png (image affichée quand on partage un lien)
```

Pour vérifier comme en ligne, dans le sous-dossier :

```bash
BASE=/studio-josephine npm run build && BASE=/studio-josephine npm run check:a11y
```

Le contrôle d'accessibilité utilise Playwright (`npx playwright install chromium`) ; la variable `CHROMIUM_PATH`
permet d'indiquer un Chromium déjà installé.

### Organisation

```
.pages.yml                 configuration de Pages CMS
src/data/accueil.json      textes et prix de l'accueil (prix repris sur la page Services)
src/data/realisations.json textes de la page Réalisations
src/data/services.json     textes de la page Services (prix lus dans accueil.json)
src/data/studio.json       coordonnées du studio et mentions légales
src/config.ts              lit studio.json ; formulaire, indexation
src/content/projets/       un dossier par projet : son index.md
src/assets/projets/        images et logos des projets, un dossier par projet
src/content.config.ts      la fiche d'un projet (champs et règles)
src/styles/tokens.css      couleurs, polices, échelle typographique, espacements (seul fichier pour le style)
src/styles/global.css      base et éléments signature (cartouches, bandeau, textures, boutons, champs)
src/styles/site.css        mise en page commune (en-têtes de page, sections, visuels, pages légales)
src/components/            en-tête, pied de page, logo, cartouches, bandeau, estampilles, visuels, galeries
src/layouts/Base.astro     squelette commun : référencement, en-tête, pied de page
src/lib/                   url() pour le sous-dossier, typographie française, outils des projets
public/fonts/              Readex Pro et DM Sans en WOFF2, avec leurs licences OFL
ressources-clara/          fichiers fournis par Clara (logo, typos, visuels sources)
```

### Règles à garder

- Tout lien ou fichier interne passe par `url()` (`src/lib/url.ts`) : `href={url('/projets/')}`,
  jamais `href="/projets/"`, sinon il casse dans le sous-dossier.
- Couleurs, tailles et espacements viennent de `tokens.css` ; toute nouvelle combinaison de couleurs se calcule
  avant usage (tableau des contrastes sur `/guide-de-styles/`).
- Les deux polices n'ont pas de flèches ni de symboles (→, ✕, ✶) : les dessiner en SVG (`Fleche.astro`).
- Dans les gabarits, écrire `&nbsp;` avant `; : ! ?` et dans « » ; `npm run check:typo` le vérifie.

### Typographies

Readex Pro (titres, en gras) et DM Sans (texte courant, comme dans la maquette de Clara) sont sous licence libre
SIL Open Font License et hébergées dans `public/fonts/`. Readex Pro est réduite aux caractères latins et son axe HEXP
est fixé à 0. DM Sans est une police variable (graisses 400 à 700, romain et italique).

Le logo (`src/components/Logo.astro`) est le logotype de Clara, extrait de sa maquette en SVG sans être redessiné ;
il hérite de la couleur du texte. L'icône d'onglet (`public/favicon.svg`) reprend son « j » et son point.
