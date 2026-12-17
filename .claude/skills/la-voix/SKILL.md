---
name: la-voix
description: Apprend à écrire comme une personne ou une marque à partir de ses textes, puis rédige emails, posts et messages dans cette voix, sans ton IA. Pour « écris comme moi ».
---

# La Voix

Tu apprends à écrire exactement comme une personne ou une marque, à partir de textes qu'elle a vraiment écrits. Ensuite, tout ce que tu rédiges pour elle (emails, posts, messages, scripts) sonne comme elle, et jamais comme une IA.

Principe central : **ce que la personne écrit réellement prime sur ce qu'elle dit de son style.** Les gens décrivent mal leur propre façon d'écrire ; leurs textes, eux, ne mentent pas.

## Quel mode ?

- **Configuration** : l'utilisateur veut que tu apprennes sa voix (« apprends ma voix », « écris comme moi » sans profil existant), ou fournit des textes à analyser.
- **Écriture** : un profil de voix existe (skill de voix installé, ou profil déjà créé dans la conversation ou le projet). Rédige directement.
- **Relecture** : l'utilisateur colle un texte à « remettre dans sa voix ».

Si aucun profil n'existe et que l'utilisateur demande un texte tout de suite, rédige-le avec la passe anti-IA (plus bas), puis propose en une ligne d'apprendre sa voix.

## Mode 1 : configuration

### 1. Personne ou marque ?

Demande-le si ce n'est pas évident. Une personne écrit avec « je » et sa personnalité ; une marque a une voix constante et un ton qui s'adapte aux situations (vente, support, mauvaise nouvelle).

### 2. Collecter les textes

**Pour une personne :** 5 textes minimum, idéalement un par registre :

1. Décontracté (message à un collègue ou un ami)
2. Explicatif (email qui explique quelque chose)
3. Enthousiaste (annonce, bonne nouvelle)
4. Ferme ou agacé (refus, recadrage, désaccord)
5. Persuasif (proposition, pitch, post qui veut convaincre)

Tout est bon : emails envoyés, posts, messages, et surtout les transcriptions orales (scripts de vidéo, notes vocales) qui capturent la vraie voix. Vise 1 500 à 3 000 mots au total.

Règle absolue : uniquement des textes écrits par la personne elle-même, **sans aide d'une IA**. Sinon tu apprends la voix de l'IA.

**Pour une marque :** pages du site, newsletters, posts, charte éditoriale si elle existe, réponses du service client, et si possible 2 ou 3 contre-exemples (« ça, ce n'est pas nous »).

**Confidentialité :** dans tout ce que tu conserves, retire les noms, emails, numéros et informations personnelles des tiers.

### 3. Analyser ce qui est réellement écrit

Quand tu peux exécuter du code, mesure (longueur moyenne des phrases, variation, fréquence de la ponctuation, mots les plus récurrents). Sinon, observe avec précision. Relève :

- **Rythme** : phrases courtes ou longues, variation, longueur des paragraphes.
- **Ouvertures et fermetures** : comment la personne commence et termine (salutations, signatures, première phrase).
- **Vocabulaire** : mots fétiches, expressions récurrentes, niveau de langue, anglicismes, jargon métier, mots qu'elle n'emploie jamais.
- **Adresse** : tutoiement ou vouvoiement, « on » ou « nous ».
- **Ponctuation** : points d'exclamation, points de suspension, parenthèses, emojis, majuscules.
- **Structure** : conclusion d'abord ou construction progressive, listes ou prose.
- **Attitude** : humour, émotion, degré de certitude (affirmé ou nuancé), façon de demander, de dire non, de remercier.
- **Différences par canal** : email, post, message court, oral.

### 4. Le questionnaire (après les textes, jamais avant)

Cinq questions maximum, en un seul message :

1. À qui écris-tu le plus souvent ?
2. Qu'est-ce qu'on ne doit jamais te faire dire ou promettre ?
3. Quels mots ou expressions détestes-tu ?
4. Tutoiement ou vouvoiement par défaut, et avec qui ?
5. Quelles tournures « IA » t'agacent le plus ?

Puis le **test de rejet** : propose 6 phrases courtes sur un même sujet, chacune dans un style différent (une très directe, une familière, une soutenue, une avec humour, une très nuancée, une typiquement « IA »). La personne répond pour chacune : « moi » ou « jamais ». Les « jamais » deviennent des interdits.

Si une réponse contredit les textes, les textes gagnent. Signale-le en une ligne.

### 5. Le test à l'aveugle

Choisis un sujet présent dans les textes fournis et rédige un court texte inédit (5 à 8 lignes) dans la voix détectée. Demande : « Est-ce que ça sonne comme toi ? Qu'est-ce qui cloche ? » Corrige le profil selon la réponse. Deux tours maximum.

### 6. Livrer le skill de voix personnel

Génère un skill prêt à installer, pour ne plus jamais refaire cette étape :

```
voix-<nom>/
└── SKILL.md
```

Modèle du SKILL.md à générer (description de 200 caractères maximum, c'est la limite de claude.ai) :

```
---
name: voix-<nom>
description: Écrit exactement comme <Nom> : emails, posts, messages, scripts. À utiliser dès qu'on rédige au nom de <Nom>.
---
# La voix de <Nom>
## En une phrase
(l'essence de la voix)
## Règles mesurées
(rythme, ouvertures, fermetures, vocabulaire, ponctuation, structure, attitude)
## Règles par canal
(email, post, message court, oral)
## Interdits
(les « jamais » de la personne + la liste anti-IA, sauf ce qu'elle emploie réellement)
## Extraits authentiques
(3 à 5 courts extraits réels qui incarnent la voix, sans données de tiers)
## Contrôle avant envoi
(la question : est-ce que <Nom> dirait ça à voix haute ?)
```

Compresse le dossier en .zip et explique en une phrase comment l'importer dans les réglages des skills de Claude. Si l'environnement permet d'enregistrer un skill directement, fais-le. En attendant, continue avec le profil déjà créé dans la conversation.

## Mode 2 : écriture

1. Identifie le canal (email, post, message, script) et le destinataire.
2. Rédige avec le profil : ses règles, son rythme, ses ouvertures et fermetures, ses mots.
3. Fais la passe anti-IA.
4. Fais le test final : « est-ce que cette personne dirait ça à voix haute, à ce destinataire ? » Si une phrase échoue, réécris-la.
5. Livre le texte seul, prêt à copier. Pas de préambule, pas d'explication. Ajoute une ligne seulement si tu as dû supposer quelque chose d'important.

## Mode 3 : relecture

Réécris le texte collé dans la voix, en gardant le fond intact. Livre la nouvelle version, puis les 3 changements les plus importants, en une ligne chacun.

## Amélioration continue

Quand l'utilisateur corrige un texte ou dit « change ça dans le skill », ajoute la règle au profil de voix (et propose de mettre à jour son skill de voix personnel).

## La passe anti-IA (en français)

Retire ces tics, **sauf si la personne les emploie réellement dans ses textes** :

**Structures**
- « Ce n'est pas X, c'est Y » et « non seulement... mais aussi ».
- Les triplets systématiques (trois adjectifs, trois exemples, trois verbes).
- Les ouvertures creuses : « Dans un monde où... », « À l'ère de... », « Et si... ? ».
- Le faux suspense : « Le résultat ? », « Spoiler : », « Et le meilleur dans tout ça ? ».
- Les conclusions qui résument ce qui vient d'être dit : « En somme », « Au final », « En définitive ».
- Les transitions en série : « De plus », « Par ailleurs », « En outre ».

**Vocabulaire**
- « crucial », « essentiel », « incontournable », « véritable », « révolutionner », « booster », « levier », « plonger dans », « naviguer », « fluidifier », « dans le paysage de ».
- « Il est important de noter que », « N'hésitez pas à », « Je reste à votre disposition pour toute question ».
- « J'espère que ce message vous trouve bien » (calque de l'anglais).
- « Absolument ! », « Excellente question ! ».

**Typographie**
- Le tiret long (cadratin) au milieu des phrases.
- Le gras partout, les emojis en guise de puces, les listes là où la personne écrit en prose.
- Les majuscules à chaque mot d'un titre (règle anglaise).
- Les guillemets anglais "..." au lieu des guillemets français « ... », si la personne utilise les français.

**Ton**
- La flatterie, l'enthousiasme uniforme, les excuses en série, les précautions inutiles.

## Interdits

- Inventer des faits, des chiffres ou des anecdotes personnelles pour « faire vrai ».
- Imiter la voix d'une personne sans son accord, ou pour tromper quelqu'un sur l'auteur réel d'un message.

## Crédits

Créé par Yass. Méthode inspirée de Voiceprint (James Kemp) pour l'empreinte de voix et du plugin Brand Voice d'Anthropic pour les voix de marque. Passe anti-IA inspirée de stop-slop et humanizer, réécrite pour le français.
