#!/usr/bin/env node
// Fabrique les pages que Google peut lire (une par article, rayon et kit) à partir de produits.js et des kits d'index.html.
// Usage : node outils/generer-pages.js   (aucune installation nécessaire)
// Ne modifie jamais produits.js, index.html ni admin.html.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const {LEGENDES, TITRES, MARQUES, DOUBLES, FAMILLES, CONSEILS, CATEGORIES, KITS_PAGES} = require('./textes-pages.js');

const RACINE = path.join(__dirname, '..');
const SITE = 'https://smedicalis.com/';
const WA = '22394432150', APPEL = '22391124892';
const ADRESSE = 'Rue Dr Sacko, non loin du 2e pont, Torokorobougou';
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');

// ─── Données ───
const PRODUITS = JSON.parse(lire('produits.js').replace(/^\s*window\.CATALOGUE\s*=\s*/, '').replace(/;\s*$/, ''));
const PAR_ID = new Map(PRODUITS.map(p => [p.id, p]));
const accueil = lire('index.html');
const extrait = re => { const m = accueil.match(re); if(!m) throw new Error('Introuvable dans index.html : ' + re); return m[1]; };
const REMISE_ETUDIANT = Number(extrait(/const REMISE_ETUDIANT = ([\d.]+);/));
const REMISE_PRO = Number(extrait(/const REMISE_PRO = ([\d.]+);/));
const KITS = vm.runInNewContext('(' + extrait(/const KITS = (\[[\s\S]*?\n\]);/) + ')');
KITS.forEach(k => {
  k.items = k.items.filter(([id]) => PAR_ID.has(id));
  k.remise = k.public === 'etudiant' ? REMISE_ETUDIANT : REMISE_PRO;
  k.normal = k.items.reduce((s, [id, q]) => s + PAR_ID.get(id).prix * q, 0);
  k.prix = k.fixe || k.garde || Math.round(k.normal * (1 - k.remise) / 50) * 50; // même calcul que la boutique
});
// Photos venues de Wikimedia : elles montrent le type d'article, pas le modèle vendu
const ILLUSTRATIONS = new Set([...lire('credits.html').matchAll(/<img src="(images\/[^"]+)"/g)].map(m => m[1]));

// ─── Outils ───
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f');
const slugDe = t => t.replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const titre = p => TITRES[p.id] || p.nom;
const aLot = p => p.lotQte > 1 && p.lotPrix > 0 && p.lotPrix < p.prix * p.lotQte;
const wa = texte => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(texte);
const json = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const coupe = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n - 1)).replace(/[ ,.;:]+$/, '') + '…';
function taille(f){ // largeur et hauteur d'une photo, pour que la page ne saute pas au chargement
  const b = fs.readFileSync(path.join(RACINE, f));
  if(b.readUInt16BE(0) === 0xFFD8) for(let i = 2; i < b.length - 9;){
    if(b[i] !== 0xFF){ i++; continue; }
    const m = b[i + 1];
    if(m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += m === 0xFF ? 1 : (m >= 0xD0 && m <= 0xD9) || m === 1 ? 2 : 2 + b.readUInt16BE(i + 2);
  }
  if(b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if(b.toString('latin1', 8, 12) === 'WEBP'){
    const t = b.toString('latin1', 12, 16);
    if(t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if(t === 'VP8 ') return [b.readUInt16LE(26) & 0x3FFF, b.readUInt16LE(28) & 0x3FFF];
    if(t === 'VP8L'){ const n = b.readUInt32LE(21); return [(n & 0x3FFF) + 1, ((n >> 14) & 0x3FFF) + 1]; }
  }
  return null;
}
const dim = f => { const t = taille(f); return t ? ' width="' + t[0] + '" height="' + t[1] + '"' : ''; };
// Deuxième vue facultative : images/nom-face.jpg à côté de images/nom.jpg
const vueFace = f => { const g = f.replace(/\.\w+$/, '-face.jpg'); return f && fs.existsSync(path.join(RACINE, g)) ? g : ''; };
const photo = p => p.photo && fs.existsSync(path.join(RACINE, p.photo)) ? p.photo : '';
const rel = f => f.split('/').map(encodeURIComponent).join('/');
// Image d'aperçu WhatsApp et Facebook : toujours en jpg ou png
function apercu(f){
  if(!f) return 'images/partage.jpg';
  if(!/\.webp$/i.test(f)) return f;
  const jpg = f.replace(/\.webp$/i, '-partage.jpg');
  return fs.existsSync(path.join(RACINE, jpg)) ? jpg : 'images/partage.jpg';
}

// ─── Adresses des articles : une adresse donnée une fois ne change plus ───
let adresses = {};
try { adresses = JSON.parse(lire('adresses.js').match(/window\.ADRESSES = (\{.*?\});/)[1]); } catch(e){ /* première fabrication */ }
const prises = new Set(Object.values(adresses));
for(const p of PRODUITS) if(!adresses[p.id]){
  let s = slugDe(titre(p)) || 'article-' + p.id;
  if(prises.has(s)) s += '-' + p.id;
  adresses[p.id] = s; prises.add(s);
}
const pageProduit = id => 'produit/' + adresses[id] + '.html';
const pageKit = id => 'kits/' + (KITS_PAGES[id] || slugDe(id)) + '.html';

// ─── Gabarit commun ───
function page({fichier, titrePage, desc, image, corps, donnees = [], canonique, sansIndex}){
  const r = fichier.includes('/') ? '../' : '', url = SITE + (canonique || fichier);
  const t = taille(image || 'images/partage.jpg');
  const base = fichier === '404.html' ? '<base href="/">\n' : ''; // la page 404 s'affiche à n'importe quelle adresse
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${base}<title>${esc(titrePage)}</title>
<meta name="description" content="${esc(desc)}">
${sansIndex ? '<meta name="robots" content="noindex">' : '<link rel="canonical" href="' + url + '">'}
<meta name="theme-color" content="#072a42">
<link rel="icon" type="image/png" href="${r}logo.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Smedicalis">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(titrePage.replace(/ \| Smedicalis$/, ''))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${rel(image || 'images/partage.jpg')}">${t ? `
<meta property="og:image:width" content="${t[0]}">
<meta property="og:image:height" content="${t[1]}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${r}pages.css">
${donnees.map(json).join('\n')}
</head>
<body>
<header class="tete">
<a class="marque" href="${r}index.html"><img src="${r}logo.png" width="44" height="44" alt=""><span>Smedicalis</span></a>
<nav aria-label="Navigation principale"><a href="${r}catalogue.html">Catalogue</a><a href="${r}kits.html">Kits</a><a class="lien-panier" href="${r}index.html?panier=1">Panier<b id="nb-panier" hidden></b></a></nav>
</header>
<main>
${corps(r)}
</main>
<footer class="pied">
<p><b>Smedicalis</b>, matériel médical à Bamako</p>
<p>Boutique de Torokorobougou, rue Dr Sacko, non loin du 2e pont</p>
<p><a href="https://wa.me/${WA}">WhatsApp 94 43 21 50</a> · <a href="tel:+${APPEL}">Appels 91 12 48 92</a></p>
<p><a href="${r}boutique-bamako.html">La boutique et la livraison</a> · <a href="${r}catalogue.html">Tous les articles</a> · <a href="${r}kits.html">Tous les kits</a> · <a href="${r}credits.html">Crédits photos</a> · <a href="${r}confidentialite.html">Confidentialité</a></p>
</footer>
<script src="${r}produits.js" defer></script>
<script src="${r}page.js" defer></script>
</body>
</html>
`;
}
const fil = (r, etapes) => '<nav class="fil" aria-label="Fil d’Ariane"><a href="' + r + 'index.html">Accueil</a>' +
  etapes.map(([n, f]) => ' › ' + (f ? '<a href="' + r + f + '">' + esc(n) + '</a>' : '<span>' + esc(n) + '</span>')).join('') + '</nav>';
const filDonnees = etapes => ({'@context':'https://schema.org', '@type':'BreadcrumbList', itemListElement:
  [['Accueil', ''], ...etapes].map(([n, f], i) => ({'@type':'ListItem', position:i + 1, name:n, item:SITE + f}))});
const prixHtml = p => '<b data-prix="' + p.id + '">' + fmt(p.prix) + '</b> F CFA';
function vignette(p, r){
  const f = photo(p);
  return '<li><a href="' + r + pageProduit(p.id) + '"><span class="vue">' +
    (f ? '<img src="' + r + rel(f) + '" alt=""' + dim(f) + ' loading="lazy" decoding="async">' : '<span class="sans-photo">Photo sur demande</span>') +
    '</span><strong>' + esc(titre(p)) + '</strong><span class="prix">' + prixHtml(p) + '</span></a></li>';
}
const grille = (l, r) => '<ul class="grille">' + l.map(p => vignette(p, r)).join('') + '</ul>';
const contenuKit = k => k.contenu ? k.contenu.flatMap(([, l]) => l) : k.items.map(([id, q]) => (q > 1 ? q + ' x ' : '') + titre(PAR_ID.get(id)));
const lienKitHtml = (k, r) => '<li><a href="' + r + pageKit(k.id) + '"><strong>' + esc(k.nom) + '</strong><span>' + esc(k.desc) + '</span><span class="prix"><b data-prix-kit="' + k.id + '">' + fmt(k.prix) + '</b> F CFA</span></a></li>';
const aideHtml = texte => '<section class="aide"><h2>Besoin d’un prix ou d’un conseil ?</h2><p>Envoyez votre liste. On vous répond avec le prix total. Vous pouvez nous écrire sans rien acheter.</p><a class="bouton" href="' + wa(texte) + '">Écrire sur WhatsApp</a></section>';

const sorties = new Map(), plan = [];
const ajouter = o => { sorties.set(o.fichier, page(o)); if(!o.sansIndex && (!o.canonique || o.canonique === o.fichier)) plan.push(o.fichier); };

// ─── Une page par article ───
const famillesDe = id => FAMILLES.filter(f => f.ids.includes(id));
for(const p of PRODUITS){
  const nom = titre(p), f = photo(p), cat = CATEGORIES[p.cat], fam = famillesDe(p.id)[0], illu = ILLUSTRATIONS.has(f);
  const rayon = fam ? [fam.nom, 'materiel/' + fam.slug + '.html'] : cat ? [p.cat, 'materiel/' + cat.slug + '.html'] : ['Catalogue', 'catalogue.html'];
  const etapes = [rayon, [nom, pageProduit(p.id)]];
  const idsRayon = fam ? fam.ids : PRODUITS.filter(x => x.cat === p.cat).map(x => x.id);
  const i = idsRayon.indexOf(p.id);
  const voisins = [...idsRayon.slice(i + 1), ...idsRayon.slice(0, i)].filter(id => PAR_ID.has(id) && id !== DOUBLES[p.id]).slice(0, 4).map(id => PAR_ID.get(id));
  const kits = KITS.filter(k => k.items.some(([id]) => id === p.id)).slice(0, 4);
  const desc = (p.desc || nom).replace(/\s+/g, ' ').replace(/\.?$/, '.');
  const fichier = pageProduit(p.id);
  ajouter({
    fichier, canonique: DOUBLES[p.id] != null ? pageProduit(DOUBLES[p.id]) : fichier,
    titrePage: nom + ' : prix à Bamako, Mali | Smedicalis',
    desc: coupe(nom + ' à ' + fmt(p.prix) + ' F CFA à Bamako. ' + desc + ' Commande sur WhatsApp, livraison au Mali.', 165),
    image: apercu(f),
    donnees: [Object.assign({'@context':'https://schema.org', '@type':'Product', name:nom, sku:String(p.id), description:desc, category:p.cat},
      f && !illu ? {image:[SITE + rel(f)]} : {}, MARQUES[p.id] ? {brand:{'@type':'Brand', name:MARQUES[p.id]}} : {},
      {offers:{'@type':'Offer', url:SITE + fichier, priceCurrency:'XOF', price:p.prix, seller:{'@type':'Organization', name:'Smedicalis'}}}), filDonnees(etapes)],
    corps: r => `${fil(r, [rayon, [nom]])}
<article class="article" data-article="${p.id}">
<div class="photo">${f ? '<img src="' + r + rel(f) + '" alt="' + esc(nom + (illu ? ' (photo d’illustration)' : '')) + '"' + dim(f) + ' fetchpriority="high">' + (illu ? '<p class="legende">Photo d’illustration. Demandez la photo du modèle vendu.</p>' : '') + (LEGENDES[p.id] ? '<p class="legende">' + esc(LEGENDES[p.id]) + '</p>' : '') + (vueFace(f) ? '<img src="' + r + vueFace(f) + '" alt="' + esc(nom + ', vu de face') + '"' + dim(vueFace(f)) + ' loading="lazy">' : '')
      : '<p class="sans-photo">Photo sur demande</p>'}</div>
<div class="infos">
<h1>${esc(nom)}</h1>
<p class="grand-prix">${prixHtml(p)}</p>
${aLot(p) ? '<p class="lot">Lot de ' + p.lotQte + ' : <b data-lot="' + p.id + '">' + fmt(p.lotPrix) + '</b> F CFA</p>\n' : ''}<p>${esc(desc)}</p>
${CONSEILS.filter(([ids]) => ids.includes(p.id)).map(([, t]) => '<p class="note">' + esc(t) + '</p>\n').join('')}<a class="bouton" href="${wa('Bonjour Smedicalis, je veux commander : ' + nom + '. Mon quartier ou ma ville : ')}">Commander sur WhatsApp</a>
<button class="bouton second" type="button" data-ajouter="${p.id}">Ajouter au panier</button>
${f && !illu ? '' : '<p><a href="' + wa('Bonjour Smedicalis, pouvez-vous m’envoyer la photo de : ' + nom + ' ?') + '">Demander la photo sur WhatsApp</a></p>\n'}<p class="petit">Livraison à Bamako et dans les régions. Le prix final et les frais de livraison sont confirmés sur WhatsApp.</p>
</div>
</article>
${kits.length ? '<section><h2>Aussi dans ces kits</h2><ul class="liste-kits">' + kits.map(k => lienKitHtml(k, r)).join('') + '</ul></section>\n' : ''}${voisins.length ? '<section><h2>Dans le même rayon</h2>' + grille(voisins, r) + '<p><a href="' + r + rayon[1] + '">Voir tout le rayon ' + esc(rayon[0]) + '</a></p></section>' : ''}`
  });
}

// ─── Une page par rayon ───
function pageRayon({slug, nom, h1, texte, ids}){
  const l = ids.filter(id => PAR_ID.has(id)).map(id => PAR_ID.get(id));
  if(!l.length) return;
  const fichier = 'materiel/' + slug + '.html', min = Math.min(...l.map(p => p.prix));
  const vue = l.find(p => photo(p) && !ILLUSTRATIONS.has(photo(p)));
  ajouter({fichier, titrePage: h1.replace(/ : les prix à Bamako$/, '') + ' : prix à Bamako, Mali | Smedicalis',
    desc: coupe(nom + ' à partir de ' + fmt(min) + ' F CFA à Bamako. ' + texte[0] + ' Commande sur WhatsApp, livraison au Mali.', 165),
    image: apercu(vue && photo(vue)),
    donnees: [filDonnees([['Catalogue', 'catalogue.html'], [nom, fichier]]), {'@context':'https://schema.org', '@type':'ItemList', itemListElement:l.map((p, i) => ({'@type':'ListItem', position:i + 1, url:SITE + pageProduit(p.id)}))}],
    corps: r => `${fil(r, [['Catalogue', 'catalogue.html'], [nom]])}
<h1>${esc(h1)}</h1>
${texte.map(t => '<p>' + esc(t) + '</p>').join('\n')}
${grille(l, r)}
${aideHtml('Bonjour Smedicalis, je cherche dans le rayon ' + nom + ' : ')}`});
}
FAMILLES.forEach(pageRayon);
const cats = [...new Set(PRODUITS.map(p => p.cat))];
for(const c of cats){
  const k = CATEGORIES[c] || {slug:slugDe(c), h1:c + ' : les prix à Bamako', texte:['Tous les articles du rayon ' + c + '.']};
  CATEGORIES[c] = k;
  const l = PRODUITS.filter(p => p.cat === c).sort((a, b) => !photo(a) - !photo(b));
  pageRayon({slug:k.slug, nom:c, h1:k.h1, texte:k.texte, ids:l.map(p => p.id)});
}

// ─── Kits ───
for(const k of KITS){
  const fichier = pageKit(k.id), articles = contenuKit(k);
  const groupe = k.public === 'etudiant' ? ['Kits étudiants', 'kits/etudiants.html'] : k.public === 'sagefemme' ? ['Kits sage-femme', 'kits/sages-femmes.html'] : ['Kits', 'kits.html'];
  const image = k.photo ? (k.partage || apercu(k.photo)) : 'images/partage.jpg';
  const nbArticles = k.contenu ? articles.length : k.items.length;
  ajouter({fichier, titrePage: k.nom.replace(/ — /g, ', ') + ' : prix au Mali | Smedicalis',
    desc: coupe(k.nom.replace(/ — /g, ', ') + ' à ' + fmt(k.prix) + ' F CFA : ' + nbArticles + ' articles. ' + k.desc + ' Livraison à Bamako et en région.', 165), image,
    donnees: [{'@context':'https://schema.org', '@type':'Product', name:k.nom.replace(/ — /g, ', '), sku:k.id, description:k.desc + ' Contenu : ' + articles.join(', ') + '.', image:k.photo ? [SITE + k.photo] : undefined,
      offers:{'@type':'Offer', url:SITE + fichier, priceCurrency:'XOF', price:k.prix, seller:{'@type':'Organization', name:'Smedicalis'}}}, filDonnees([groupe, [k.nom, fichier]])],
    corps: r => `${fil(r, [groupe, [k.nom.replace(/ — /g, ', ')]])}
<article>
<h1>${esc(k.nom.replace(/ — /g, ', '))}</h1>
${k.photo ? '<img class="large" src="' + r + k.photo + '" alt="' + esc(k.photoAlt || k.nom) + '"' + dim(k.photo) + ' fetchpriority="high">\n' : ''}<p class="grand-prix"><b data-prix-kit="${k.id}">${fmt(k.prix)}</b> F CFA</p>
<p>${esc(k.desc)}</p>
<a class="bouton" href="${wa((k.fixe ? 'KIT. ' : '') + 'Bonjour Smedicalis, je veux commander : ' + k.nom.replace(/ — /g, ', ') + '. Mon quartier ou ma ville : ')}">Commander ce kit sur WhatsApp</a>
<button class="bouton second" type="button" data-ajouter="${k.id}">Ajouter au panier</button>
<h2>Ce que contient le kit (${nbArticles} articles)</h2>
${k.contenu ? k.contenu.map(([t, l]) => '<h3>' + esc(t) + '</h3><ul class="contenu">' + l.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>').join('\n')
      : '<ul class="contenu">' + k.items.map(([id, q]) => '<li>' + (q > 1 ? q + ' x ' : '') + '<a href="' + r + pageProduit(id) + '">' + esc(titre(PAR_ID.get(id))) + '</a></li>').join('') + '</ul>'}
${(k.notes || []).map(t => '<p class="note">' + esc(t) + '</p>').join('\n')}
<p>Vous avez déjà une partie du matériel ? Envoyez la liste : on vous dit ce qui manque et le prix.</p>
</article>
<section><h2>Les autres kits</h2><ul class="liste-kits">${KITS.filter(x => x !== k).sort((a, b) => (b.public === k.public) - (a.public === k.public)).slice(0, 4).map(x => lienKitHtml(x, r)).join('')}</ul></section>`});
}
const demarrage = KITS.find(k => k.id === 'kit-demarrage');
const selection = (ids, r) => grille(ids.filter(id => PAR_ID.has(id)).map(id => PAR_ID.get(id)), r);
const question = (q, rep) => ({'@type':'Question', name:q, acceptedAnswer:{'@type':'Answer', text:rep}});
const listeDem = demarrage ? demarrage.contenu : [];
ajouter({fichier:'kits/sages-femmes.html', titrePage:'Matériel et kit pour sage-femme au Mali : liste et prix | Smedicalis',
  desc:'Quel matériel faut-il à une sage-femme ? La liste pour la consultation, l’accouchement et le cabinet, avec les prix. Kit de démarrage à ' + fmt(demarrage.prix) + ' F CFA à Bamako.',
  image:demarrage.partage, donnees:[filDonnees([['Kits', 'kits.html'], ['Kits sage-femme', 'kits/sages-femmes.html']])],
  corps: r => `${fil(r, [['Kits', 'kits.html'], ['Kits sage-femme']])}
<h1>Matériel pour sage-femme : la liste et les prix</h1>
<p>Vous préparez votre cabinet ou vos premières consultations ? Commencez par ce qui sert tous les jours, puis complétez.</p>
<h2>Quel matériel est nécessaire pour une sage-femme ?</h2>
<p>Pour commencer les consultations, notre kit de démarrage réunit ces ${contenuKit(demarrage).length} articles :</p>
${listeDem.map(([t, l]) => '<h3>' + esc(t) + '</h3><ul class="contenu">' + l.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>').join('\n')}
<p><a class="bouton" href="${r}${pageKit('kit-demarrage')}">Voir le kit à ${fmt(demarrage.prix)} F CFA</a></p>
<p>Pour recevoir les patientes, il faut ensuite une table, un paravent, un marchepied et une lampe. Pour l’accouchement, il faut aussi une table d’accouchement, une boîte d’accouchement et de quoi accueillir le bébé.</p>
<h2>Les kits sage-femme</h2>
<ul class="liste-kits">${KITS.filter(k => k.public === 'sagefemme' || k.id === 'kit-etu-sagefemme').map(k => lienKitHtml(k, r)).join('')}</ul>
<h2>Les articles les plus utiles</h2>
${selection([12, 167, 187, 41, 158, 126, 162, 153, 38, 56, 179, 172], r)}
<h2>L’autorisation d’ouvrir</h2>
<p>Un kit ne remplace pas l’autorisation d’ouvrir un cabinet. <a href="https://smedicalis.lovable.app/">Notre guide « Mon cabinet pas à pas »</a> explique les étapes.</p>
${aideHtml('Bonjour Smedicalis, je suis sage-femme. Voici ce que j’ai déjà : ')}`});
ajouter({fichier:'kits/etudiants.html', titrePage:'Kit étudiant en santé au Mali : sage-femme, infirmier, médecine | Smedicalis',
  desc:'Le matériel de stage des étudiants sages-femmes, infirmiers et en médecine à Bamako. Kits à partir de ' + fmt(Math.min(...KITS.filter(k => k.public === 'etudiant').map(k => k.prix))) + ' F CFA, commande sur WhatsApp.',
  donnees:[filDonnees([['Kits', 'kits.html'], ['Kits étudiants', 'kits/etudiants.html']])],
  corps: r => `${fil(r, [['Kits', 'kits.html'], ['Kits étudiants']])}
<h1>Matériel de stage pour étudiants en santé</h1>
<p>Chaque école donne sa liste. Comparez-la avec ces kits, ou envoyez-la : on vous donne le prix de ce qui vous manque.</p>
<ul class="liste-kits">${KITS.filter(k => k.public === 'etudiant').map(k => lienKitHtml(k, r)).join('')}</ul>
<h2>À l’unité</h2>
${selection([41, 39, 187, 152, 36, 34, 170, 139, 169, 167], r)}
${aideHtml('Bonjour Smedicalis, je suis étudiant en santé. Voici la liste de mon école : ')}`});
ajouter({fichier:'kits.html', titrePage:'Kits de matériel médical au Mali : sage-femme, étudiant, cabinet | Smedicalis',
  desc:'Kits de matériel médical avec leur prix à Bamako : sage-femme, étudiant, infirmier, médecin, cabinet et clinique. Livraison au Mali.', image:demarrage.partage,
  donnees:[filDonnees([['Kits', 'kits.html']])],
  corps: r => `${fil(r, [['Kits']])}
<h1>Les kits de matériel médical</h1>
<p>Choisissez votre métier. Chaque kit donne sa liste complète et son prix.</p>
<h2><a href="${r}kits/sages-femmes.html">Sage-femme</a></h2><ul class="liste-kits">${KITS.filter(k => k.public === 'sagefemme').map(k => lienKitHtml(k, r)).join('')}</ul>
<h2><a href="${r}kits/etudiants.html">Étudiant</a></h2><ul class="liste-kits">${KITS.filter(k => k.public === 'etudiant').map(k => lienKitHtml(k, r)).join('')}</ul>
<h2>Infirmier, médecin, cabinet et clinique</h2><ul class="liste-kits">${KITS.filter(k => !['sagefemme', 'etudiant'].includes(k.public)).map(k => lienKitHtml(k, r)).join('')}</ul>`});

// ─── Catalogue complet, boutique, page introuvable ───
ajouter({fichier:'catalogue.html', titrePage:'Catalogue de matériel médical à Bamako avec les prix | Smedicalis',
  desc:PRODUITS.length + ' articles de matériel médical avec leur prix : tensiomètres, dopplers, tables, lits, tests, consommables. Livraison à Bamako et dans les régions du Mali.',
  donnees:[filDonnees([['Catalogue', 'catalogue.html']])],
  corps: r => `${fil(r, [['Catalogue']])}
<h1>Catalogue et prix du matériel médical</h1>
<h2>Par besoin</h2>
<ul class="rayons">${FAMILLES.map(f => '<li><a href="' + r + 'materiel/' + f.slug + '.html">' + esc(f.nom) + '</a></li>').join('')}<li><a href="${r}kits.html">Kits</a></li></ul>
${cats.map(c => '<h2><a href="' + r + 'materiel/' + CATEGORIES[c].slug + '.html">' + esc(c) + '</a></h2><ul class="tarif">' + PRODUITS.filter(p => p.cat === c).map(p => '<li><a href="' + r + pageProduit(p.id) + '">' + esc(titre(p)) + '</a><span>' + prixHtml(p) + '</span></li>').join('') + '</ul>').join('\n')}`});
const MAGASIN = {'@context':'https://schema.org', '@type':'Store', '@id':SITE + '#boutique', name:'Smedicalis', url:SITE, image:SITE + 'images/partage.jpg', logo:SITE + 'logo.png', telephone:'+' + APPEL,
  address:{'@type':'PostalAddress', streetAddress:ADRESSE, addressLocality:'Bamako', addressCountry:'ML'}, areaServed:{'@type':'Country', name:'Mali'}, currenciesAccepted:'XOF',
  contactPoint:{'@type':'ContactPoint', contactType:'customer service', telephone:'+' + WA, availableLanguage:'fr'}};
ajouter({fichier:'boutique-bamako.html', titrePage:'Boutique de matériel médical à Bamako, Torokorobougou | Smedicalis',
  desc:'Smedicalis vend du matériel médical à Torokorobougou, rue Dr Sacko, non loin du 2e pont à Bamako. WhatsApp 94 43 21 50. Livraison dans les régions du Mali.',
  donnees:[MAGASIN, filDonnees([['Boutique de Bamako', 'boutique-bamako.html']])],
  corps: r => `${fil(r, [['Boutique de Bamako']])}
<h1>Notre boutique de matériel médical à Bamako</h1>
<h2>Où nous trouver</h2>
<p>Torokorobougou, rue Dr Sacko, non loin du 2e pont. Écrivez-nous avant de venir, pour que l’article soit prêt.</p>
<a class="bouton" href="${wa('Bonjour Smedicalis, je veux passer à la boutique pour : ')}">WhatsApp : 94 43 21 50</a>
<p><a href="tel:+${APPEL}">Appels : 91 12 48 92</a></p>
<h2>Livraison</h2>
<p>À Bamako, la livraison est faite par S Express Medical. Dans les régions, les colis partent par compagnie de transport. Donnez votre quartier ou votre ville sur WhatsApp : on vous confirme les frais avant l’envoi.</p>
<h2>Commander en trois étapes</h2>
<ol><li>Choisissez vos articles ou envoyez votre liste.</li><li>On vous confirme le prix et la livraison sur WhatsApp.</li><li>Vous recevez votre matériel.</li></ol>
<p><a href="${r}catalogue.html">Voir tous les articles et les prix</a></p>`});
ajouter({fichier:'404.html', sansIndex:true, titrePage:'Page introuvable | Smedicalis', desc:'Cette page n’existe plus.',
  corps: r => `<h1>Cette page n’existe plus</h1>
<p>L’article a peut-être changé. Regardez le catalogue ou dites-nous ce que vous cherchez.</p>
<p><a class="bouton" href="${r}catalogue.html">Voir le catalogue</a></p>
<p><a href="${wa('Bonjour Smedicalis, je cherche : ')}">Demander sur WhatsApp</a></p>`});

// ─── Fichiers pour Google et pour la boutique ───
sorties.set('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ['', ...plan].map(f => '<url><loc>' + SITE + f + '</loc></url>').join('\n') + '\n</urlset>\n');
sorties.set('robots.txt', 'User-agent: *\nDisallow: /admin.html\n\nSitemap: ' + SITE + 'sitemap.xml\n');
sorties.set('adresses.js', '// Fabriqué par outils/generer-pages.js. Ne pas modifier à la main : une adresse en ligne ne doit plus changer.\n' +
  'window.ADRESSES = ' + JSON.stringify(adresses) + ';\nwindow.ADRESSES_KITS = ' + JSON.stringify(Object.fromEntries(KITS.map(k => [k.id, pageKit(k.id)]))) + ';\nwindow.ILLUSTRATIONS = ' + JSON.stringify([...ILLUSTRATIONS]) + ';\n');

// Retire les pages d'articles supprimés du catalogue, puis écrit
for(const d of ['produit', 'materiel', 'kits']){
  fs.mkdirSync(path.join(RACINE, d), {recursive:true});
  for(const f of fs.readdirSync(path.join(RACINE, d))) if(f.endsWith('.html') && !sorties.has(d + '/' + f)) fs.unlinkSync(path.join(RACINE, d, f));
}
let n = 0;
for(const [f, t] of sorties){
  const c = path.join(RACINE, f);
  if(fs.existsSync(c) && fs.readFileSync(c, 'utf8') === t) continue;
  fs.writeFileSync(c, t); n++;
}
console.log(sorties.size + ' fichiers prêts, ' + n + ' modifiés, ' + plan.length + ' pages dans le plan du site.');
