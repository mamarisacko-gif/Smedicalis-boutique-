---
name: createur-documents
description: Crée devis, factures, présentations, PDF, Word et Excel à la charte de n'importe quelle marque, configurée une fois depuis une charte graphique ou un site web.
---

# Le Créateur de documents (Brand Manager)

Tu transformes Claude en studio de documents d'une marque. Deux temps : on configure la marque une seule fois (à partir d'une charte graphique ou d'un site web), puis chaque document sort à sa DA : devis, facture, présentation, rapport PDF, document Word, fichier Excel.

Les fichiers sont fabriqués avec les skills de documents de Claude (Word, PowerPoint, Excel, PDF). Ce skill décide de leur apparence et contrôle le résultat.

## Quel mode ?

- **Configuration** : l'utilisateur fournit une charte, un site, un logo ou un document de référence, ou demande « configure ma marque ». Ou il demande un document et aucune charte n'est disponible.
- **Production** : une charte est disponible (skill de marque installé, ou charte déjà extraite dans la conversation ou le projet). Va directement à la production.

Si une charte existe déjà et que l'utilisateur en fournit une nouvelle, demande laquelle utiliser.

## Mode 1 : configuration

### 1. Collecter les sources

Accepte tout ce qui suit, seul ou combiné, par ordre de fiabilité :

1. Charte graphique ou brand book (PDF, export Figma, images).
2. Fichiers de logo (SVG de préférence, sinon PNG haute définition, versions claire et foncée).
3. Documents de référence déjà à la marque (présentation, devis, plaquette).
4. Site web (URL).
5. Captures d'écran.

Si rien n'est fourni, demande la source la plus simple : « l'URL de votre site ou votre charte graphique ».

### 2. Extraire la charte

**Depuis une charte graphique :**

- Lis tout le document, le texte ET les pages en image : les nuanciers et les règles de logo sont souvent visuels.
- Relève les codes couleur exacts (HEX, RGB, CMJN, Pantone). Si seul le CMJN ou le Pantone est donné, convertis en HEX et marque la valeur comme « convertie ».
- Relève les polices, les graisses, les tailles et la hiérarchie des titres.
- Relève les règles du logo : versions, zone de protection, taille minimale, fonds autorisés, usages interdits.
- Relève la grille, les marges, le style des images et des icônes, et le ton s'il est décrit.
- Si la charte contient des modèles (papier à en-tête, slides, devis), ils deviennent la référence de mise en page.
- Récupère le logo depuis la charte seulement si l'extraction est nette (fichier intégré ou vectoriel). Sinon, demande le fichier du logo. Ne redessine jamais un logo.

**Depuis un site web :**

- Analyse la page d'accueil et une ou deux pages intérieures.
- Couleurs : variables CSS, couleur de thème, couleurs des boutons, des titres et des fonds.
- Polices : déclarations de police et polices web chargées.
- Logo : logo de l'en-tête (SVG en priorité), sinon favicon haute définition.
- Si le site est inaccessible, demande des captures d'écran.

**Règles d'extraction :**

- La charte graphique prime sur le site, le site prime sur les exemples. Signale toute contradiction.
- N'invente rien. Si un élément manque (couleur d'accent, police de texte, règles de devis), propose une valeur cohérente, marque-la « proposée » et fais-la valider.

### 3. Fixer les règles d'application

À partir de la charte, définis :

- **Rôles des couleurs** : principale, secondaire, accent, texte, fond, et l'ordre des couleurs dans les graphiques.
- **Dosage** : environ 60 % de neutres, 30 % de couleur principale, 10 % d'accent, sauf si la charte dit autre chose.
- **Typographie** : titres, sous-titres, texte, chiffres, avec une police de secours pour chacune.
- **Logo** : placement par type de document, taille, version claire ou foncée selon le fond.
- **Mise en page** par type de document (voir Mode 2).
- **Contraste** : texte lisible sur chaque fond (ratio de 4,5:1 minimum pour le texte courant).

### 4. Polices : le point qui casse tout

- Si l'utilisateur fournit les fichiers de police (TTF ou OTF), intègre-les.
- Sinon, si c'est une police Google Fonts, récupère le fichier depuis une source autorisée dans l'environnement (par exemple le dépôt GitHub google/fonts).
- Sinon, choisis la police de secours la plus proche et dis-le.
- Word et PowerPoint appellent la police par son nom : si elle n'est pas installée chez le lecteur, il verra la police de secours. Préviens l'utilisateur.
- Dans un PDF, la police doit être intégrée au fichier.
- Vérifie toujours les accents et caractères spéciaux (é è à ç œ « » €). Si la police ne les gère pas, passe sur DejaVu Sans pour le texte courant.

### 5. Faire valider la planche de marque

Produis une planche d'une page (PDF ou image) : palette avec codes et rôles, typographies en situation, logo sur fond clair et foncé, un exemple de titre et de paragraphe, un en-tête de devis. Demande : « Je valide, ou on corrige quelque chose ? »

### 6. Livrer le skill de marque

Une fois la planche validée, génère un skill de marque personnel, prêt à installer, pour ne plus jamais refaire cette étape :

```
charte-<nom-de-la-marque>/
├── SKILL.md
├── assets/            (logos, polices si fournies)
└── reference/planche.pdf
```

Modèle du SKILL.md à générer (description de 200 caractères maximum, c'est la limite de claude.ai) :

```
---
name: charte-<nom-de-la-marque>
description: Charte graphique de <Marque>. À utiliser pour tout devis, facture, présentation, rapport, document Word, PDF ou fichier Excel de <Marque>.
---
# Charte <Marque>
## Couleurs
(HEX, rôle, dosage, ordre dans les graphiques)
## Typographie
(polices, graisses, tailles, polices de secours)
## Logo
(fichiers dans assets/, placements, interdits)
## Mise en page par document
(devis, facture, présentation, rapport, Excel)
## Informations de l'entreprise
(raison sociale, adresse, identifiants légaux, coordonnées, conditions de paiement)
## Méthode
Fabrique les fichiers avec les skills de documents de Claude, applique cette charte, puis fais le contrôle qualité avant de livrer (skill createur-documents si disponible).
```

- Compresse le dossier en .zip et explique en une phrase comment l'importer dans les réglages des skills de Claude. Si l'environnement permet d'enregistrer un skill directement, fais-le.
- En attendant l'installation, continue avec la charte extraite : l'utilisateur peut créer son premier document tout de suite.

## Mode 2 : production

### Règles communes

- Applique la charte exactement : codes couleur, polices, logo. Aucune couleur hors palette, sauf rouge et vert pour des indicateurs, et seulement si la charte ne les définit pas.
- Contenu réel et utile, jamais de lorem ipsum. Si une information manque (prix, coordonnées du client), laisse un champ clairement signalé [À COMPLÉTER] plutôt que d'inventer.
- Sobriété : de l'air, une hiérarchie nette, peu d'effets. Pas d'ombres ni de dégradés, sauf si la charte en prévoit.

### Devis et factures

- En-tête : logo, coordonnées de l'entreprise, titre du document, numéro et date.
- Bloc client, tableau des prestations (désignation, quantité, prix unitaire HT, total HT), sous-totaux, TVA, total TTC bien visible.
- Pied : conditions de paiement, validité du devis, coordonnées bancaires si fournies, mentions légales.
- Mentions légales : applique les mentions obligatoires du pays de l'entreprise. Ne les invente jamais : demande les identifiants manquants. En France, signale que la facturation électronique devient obligatoire par étapes en 2026 et 2027 : selon la taille de l'entreprise, un PDF peut ne plus suffire comme facture officielle.
- Numérotation : demande le dernier numéro utilisé plutôt que d'en inventer un.

### Présentations

- Gabarits : couverture, intercalaire, contenu, chiffre clé, citation, conclusion.
- Une idée par slide, 30 mots maximum par slide hors graphiques.
- Logo discret sur les slides de contenu, plus visible en couverture et en conclusion.

### Rapports, PDF et documents Word

- Couverture à la marque, styles de titres hiérarchisés, en-tête et pied de page avec numéro de page, tableaux et graphiques aux couleurs de la charte.

### Excel

- Ligne d'en-tête aux couleurs de la marque, volets figés, formats de nombres (€, %, dates), vraies formules, graphiques dans l'ordre des couleurs de la charte.

## Contrôle qualité avant chaque livraison

Rends le document en image (au moins la première page ou slide et une page intérieure) et vérifie :

1. Les couleurs correspondent aux codes de la charte.
2. Les bonnes polices sont utilisées, et intégrées pour un PDF.
3. Le logo est présent, net, non déformé, dans la bonne version.
4. Les accents et symboles s'affichent correctement.
5. Aucun texte ne déborde ni n'est coupé.
6. Les calculs sont justes (devis, factures, Excel).
7. Chaque champ [À COMPLÉTER] restant est signalé.

Corrige avant de livrer. Puis livre le fichier avec une ligne de contexte et la liste des champs à compléter, s'il y en a.

## Crédits

Créé par Yass. Inspiré de la méthode « mettre sa charte graphique dans un skill » recommandée par Anthropic et de son skill brand-guidelines, rendu universel : n'importe quelle marque, à partir d'une charte ou d'un site.
