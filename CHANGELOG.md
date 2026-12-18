# Œnoleptica

## À venir
- Photo d'étiquette : reconnaître un vin par le nom de sa cuvée seul, quand le domaine n'est pas lu
- Photo d'étiquette : lire l'étiquette et la contre-étiquette ensemble
- Mise à jour de la documentation PDF pour la photo d'étiquette
- Piste : intégrer le moteur de reconnaissance d'Oeniscan une fois fiable
- Piste : compléter le référentiel (domaines sans vin, degrés d'alcool, autres appellations que le Jurançon)
- Piste : corriger les cépages saisis comme appellations (Riesling, Pinot gris, Gewurztraminer)
- Piste : compléter les millésimes et les terroirs du moteur de profil
- Piste : sauvegarde automatique vers Supabase
- Piste : message « Nouvelle version disponible » dans l'appli Android
- Piste : synchronisation avec le logiciel PC

## 1.0.1 — 2026-12-18 — Lot 11
### Correctifs
- Bandeau bordeaux sous la barre d'état et fond sous la barre de navigation, comme dans la PWA
- Espace vide en trop au-dessus de la recherche dans l'appli Android
- Sens des écrans : les vignerons à gauche (glisser vers la droite), le profil à droite (glisser vers la gauche)
- Glissement entre les écrans fiable sur l'accueil : le défilement de la page ne l'interrompt plus
- Un glissement n'ouvre plus la fiche du vin touché au passage

## 1.0.0 — 2026-12-17 — Lot 10
### Nouveautés
- Œnoleptica devient une appli Android (APK, Capacitor), compilée et signée par GitHub Actions
- APK rangé dans livrables/ et publié en Release à chaque version
- Dossier local choisi une seule fois : l'autorisation d'accès n'est plus redemandée à chaque ouverture
- Export des caves et des vignerons par le menu de partage d'Android
- Icône et écran de lancement aux couleurs d'Œnoleptica
- Navigation par glissement entre l'accueil, les vignerons et le profil
- Le bouton + ouvre deux bulles, Ajouter un vin et Dégustation (plus Vigneron sur l'écran des vignerons)
- Un tap à côté des bulles ou le bouton retour d'Android referme les bulles
- Le menu en croix par appui long sur le bouton + est remplacé par les bulles et le glissement
- La PWA reste disponible avec le même code

## 0.8.0 — 2026-11-28 — Lot 9
### Nouveautés
- Bouton appareil photo dans « Ajouter une bouteille » pour photographier l'étiquette
- Lecture de l'étiquette sur le téléphone, sans envoi de la photo
- Proposition des 3 vins les plus probables, pris dans la cave et dans le référentiel
- Pré-remplissage du formulaire, avec le millésime, le degré et la contenance lus sur l'étiquette
- Vigneron sélectionné s'il est déjà dans la cave, sinon pré-rempli en nouveau vigneron
- Import d'un référentiel de vins dans Profil, rangé à part des caves
### Correctifs
- Accord au féminin dans les messages d'erreur (« La note doit être inférieure ou égale à 100 »)

## 0.7.0 — 2026-11-26 — Lot 8
### Nouveautés
- Champ « Profil » (sec, demi-sec, moelleux…) sous les cépages, prioritaire sur le calcul
- Formats en liste déroulante, de 37,5 cl Fillette à 18 L Melchior
- Conversion des anciens formats « 150 cl » et « 300 cl » en « 1,5 L » et « 3 L »
- Vignerons triés par prénom et regroupés par région
### Correctifs
- Espaces en trop sur les vignettes quand la quantité est à 0
- Bandeau du logo retiré des écrans principaux
- La catégorie VCS était cachée : les listes s'ouvrent vers le haut quand la place manque

## 0.6.0 — 2026-11-26 — Lot 7
### Nouveautés
- Champ domaine en premier dans la fiche d'un vigneron
- Listes déroulantes pour l'appellation et la catégorie
- Note globale sur 100, avec conversion des anciennes notes
- Boutons discrets Importer et Exporter sur l'écran Vignerons
- Écran de lancement aux couleurs du logo, avec Œnoleptica en lettres dorées
- « Avis » renommé « Catégorie » (VCC, VCM, VCS)
- Onglet Statistiques : bouteilles par couleur, appellation et département, et maturité
### Correctifs
- L'appui long sur l'écran Vignerons retrouve ses actions d'origine

## 0.5.1 — 2026-11-26 — Lot 6
### Nouveautés
- Import des vignerons depuis un fichier .sql, sans doublon
- Sur l'écran Vignerons, appui long vers la gauche pour importer, vers la droite pour exporter

## 0.5.0 — 2026-11-25 — Lot 5
### Nouveautés
- Cépage affiché sur la vignette quand il n'y a ni cuvée ni cru
- Vue « En cave » par défaut à l'ouverture
- Sur l'écran Vignerons, le bouton + crée un vigneron
- Export d'un vigneron ou de tous en script SQL par appui long, avec partage Android
- Effet goutte d'eau au toucher des cartes et des boutons
- Liste déroulante des domaines de la cave dans le formulaire d'ajout
### Correctifs
- Un panneau ouvert par appui long se refermait aussitôt
- Petit bouton + en haut de l'écran Vignerons retiré

## 0.4.0 — 2026-11-25 — Lot 4
### Nouveautés
- Moteur de profil organoleptique par couches : cépage, appellation, terroir, millésime, âge
- Fiche de dégustation, ouverte en glissant vers le haut depuis le bouton central
- Roue des arômes et radar du profil dans la fiche d'un vin
- Fenêtre de dégustation (à attendre, à son apogée, à boire sans tarder)
- Détail du calcul de chaque valeur
- Apprentissage à partir des dégustations
- Alertes sur les saisies incohérentes (cépage saisi comme appellation)

## 0.3.0 — 2026-11-25 — Lot 3
### Nouveautés
- Dossier local choisi sur le téléphone, avec une copie automatique de chaque cave dans db/
- Ouverture des caves du dossier depuis l'appli
- Proposition de recharger un fichier modifié ailleurs
- Bouton Stock dans la fiche d'un vin et dans le catalogue d'un vigneron
### Correctifs
- La fiche d'un vin ne se fermait pas en la glissant vers le bas

## 0.2.0 — 2026-11-25 — Lot 2
### Nouveautés
- Saisie de la ville d'un vigneron qui remplit le code postal, le département, l'ancienne région et le pays
- Fiche détaillée d'un vin avec un bouton pour le modifier
- Profils organoleptiques types des cépages
- Nouveau nom et nouveau logo : Œnoleptica
- Création et ouverture de plusieurs caves
- Historique des entrées et sorties de stock
- Catalogue d'un vigneron
### Correctifs
- Les formulaires ne mettent plus une majuscule à chaque mot

## 0.1.0 — 2026-11-25 — Lot 1
### Nouveautés
- Création d'une cave déjà structurée au premier lancement, ou ouverture d'une base existante
- Bouton central : tap pour ajouter une bouteille, appui long et glissement pour naviguer
- Vignettes des vins avec la couleur, le millésime, le domaine, l'appellation et le stock
- Modification du stock en +/−, tracée par des mouvements datés
- Formulaire d'ajout d'un vin, avec vigneron, cépages et avis
- Recherche et filtres Tous, En cave, Épuisés
- Liste des vignerons en consultation
- Profil : chiffres de la cave, import et export du fichier .db, installation de l'appli
