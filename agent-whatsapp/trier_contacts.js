// Trie l'export des contacts du téléphone et sort la liste des numéros PERSONNELS
// (famille, amis, fournisseurs) auxquels l'agent ne doit jamais répondre.
// Usage : node agent-whatsapp/trier_contacts.js contacts.vcf   (ou contacts.csv)
// Écrit, à côté de ce script (fichiers ignorés par git : le dépôt est public) :
//   numeros_perso.txt      un numéro par ligne, lu par deployer.js
//   a_relire_perso.csv     nom;numéro;mot trouvé — à parcourir pour corriger
// Pour retirer quelqu'un de la liste, supprimez sa ligne dans numeros_perso.txt.
// Pour en ajouter, ajoutez son numéro (ou listez-le dans ajouts_perso.txt, jamais écrasé).
const fs = require('fs');
const path = require('path');

// Mots qui signalent un proche ou un fournisseur dans le NOM du contact.
// Comparés sans accents ni majuscules, en mot entier (« ami » ne prend pas « Amina »).
const MOTS_PERSO = [
  // famille
  'tonton', 'tanti', 'tantie', 'tante', 'oncle', 'maman', 'mama', 'mami', 'papa', 'pere', 'mere',
  'frere', 'grand frere', 'gd frere', 'soeur', 'grande soeur', 'gde soeur', 'petit frere', 'pt frere',
  'petite soeur', 'pte soeur', 'cousin', 'cousine', 'neveu', 'niece', 'beau frere', 'belle soeur',
  'belle mere', 'beau pere', 'grand pere', 'grand mere', 'mamie', 'papi', 'epouse', 'mon mari', 'ma femme',
  'cheri', 'cherie', 'bebe', 'mon coeur', 'love', 'famille', 'koro', 'koroce', 'coro', 'dogo', 'dogoce',
  'baden', 'badenya', 'fadenya', 'maternelle', 'paternel',
  // amis
  'ami', 'amie', 'pote', 'copain', 'copine', 'frero', 'sista', 'grin', 'voisin', 'voisine',
  // fournisseurs et partenaires
  'fournisseur', 'fsr', 'fourn', 'grossiste', 'livreur', 'transit', 'transitaire', 'douane',
  'chauffeur', 'banque', 'comptable', 'bailleur', 'proprio', 'proprietaire', 'menuisier', 'macon',
  'plombier', 'electricien', 'mecanicien', 'tailleur', 'coiffeur', 'coiffeuse', 'gardien',
];
// Volontairement absents, car ils prendraient de vrais clients : Ba, Hadja, labo, dépôt, promo, fac,
// clinique, pharmacie… Les ajouts du propriétaire vont dans agent-whatsapp/mots_perso.txt.

const norm = s => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();

// Numéro au format international sans « + » (223XXXXXXXX pour le Mali).
function numero(brut) {
  let n = String(brut || '').replace(/[^\d+]/g, '');
  if (n.startsWith('+')) n = n.slice(1);
  else if (n.startsWith('00')) n = n.slice(2);
  else if (n.length === 8) n = '223' + n;
  return n.length >= 8 ? n : '';
}

function lireVcf(texte) {
  const contacts = [];
  for (const bloc of texte.replace(/\r?\n[ \t]/g, '').split(/BEGIN:VCARD/i).slice(1)) {
    const champ = re => (bloc.match(re) || [])[1] || '';
    let nom = champ(/^FN[^:\n]*:(.*)$/mi) || champ(/^N[^:\n]*:(.*)$/mi).split(';').filter(Boolean).reverse().join(' ');
    if (/ENCODING=QUOTED-PRINTABLE/i.test(bloc)) {
      try { nom = decodeURIComponent(nom.replace(/=\s*$/, '').replace(/=([0-9A-F]{2})/gi, '%$1')); } catch { /* garder brut */ }
    }
    const nums = [...bloc.matchAll(/^TEL[^:\n]*:(.*)$/gmi)].map(m => numero(m[1])).filter(Boolean);
    contacts.push({ nom: nom.trim(), nums });
  }
  return contacts;
}

// CSV Google Contacts ou export Android : on prend la colonne du nom et toutes celles « Phone ».
function lireCsvContacts(texte) {
  const lignes = texte.replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  const sep = (lignes[0].match(/;/g) || []).length > (lignes[0].match(/,/g) || []).length ? ';' : ',';
  const decouper = l => {
    const out = []; let cur = '', guill = false;
    for (const c of l) {
      if (c === '"') guill = !guill;
      else if (c === sep && !guill) { out.push(cur); cur = ''; }
      else cur += c;
    }
    return [...out, cur];
  };
  const tete = decouper(lignes[0]).map(norm);
  const iNom = ['name', 'nom', 'display name', 'first name', 'prenom'].map(k => tete.indexOf(k)).find(i => i >= 0) ?? 0;
  const iNoms = tete.map((t, i) => /^(first|middle|last) name$|^(prenom|nom de famille)$/.test(t) ? i : -1).filter(i => i >= 0);
  const iTels = tete.map((t, i) => /phone|tel|mobile|numero/.test(t) && !/type|label/.test(t) ? i : -1).filter(i => i >= 0);
  return lignes.slice(1).map(l => {
    const c = decouper(l);
    const nom = (c[iNom] || iNoms.map(i => c[i]).filter(Boolean).join(' ')).trim();
    const nums = iTels.flatMap(i => (c[i] || '').split(':::')).map(numero).filter(Boolean);
    return { nom, nums };
  });
}

function motTrouve(nom, mots) {
  const n = ' ' + norm(nom) + ' ';
  return mots.find(m => n.includes(' ' + m + ' '));
}

if (require.main === module) {
  const fichier = process.argv[2];
  if (!fichier) { console.error('Usage : node agent-whatsapp/trier_contacts.js contacts.vcf'); process.exit(1); }
  const texte = fs.readFileSync(fichier, 'utf8');
  const contacts = /BEGIN:VCARD/i.test(texte) ? lireVcf(texte) : lireCsvContacts(texte);

  const lireListe = nom => { const p = path.join(__dirname, nom); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#')) : []; };
  const mots = [...new Set([...MOTS_PERSO, ...lireListe('mots_perso.txt')].map(norm).filter(Boolean))];

  const perso = new Map(); // numéro → [nom, mot]
  for (const c of contacts) {
    const mot = motTrouve(c.nom, mots);
    if (mot) for (const n of c.nums) perso.set(n, [c.nom, mot]);
  }
  for (const n of lireListe('ajouts_perso.txt').map(numero).filter(Boolean)) if (!perso.has(n)) perso.set(n, ['(ajout à la main)', '']);

  const tries = [...perso].sort((a, b) => a[1][1].localeCompare(b[1][1]) || a[1][0].localeCompare(b[1][0]));
  fs.writeFileSync(path.join(__dirname, 'numeros_perso.txt'), tries.map(([n]) => n).join('\n') + '\n');
  fs.writeFileSync(path.join(__dirname, 'a_relire_perso.csv'), 'nom;numero;mot\n' +
    tries.map(([n, [nom, mot]]) => `${nom.replace(/;/g, ',')};${n};${mot}`).join('\n') + '\n');

  const parMot = {};
  for (const [, [, mot]] of tries) parMot[mot] = (parMot[mot] || 0) + 1;
  console.log(`${contacts.length} contacts lus, ${perso.size} numéros personnels (aucune réponse automatique).`);
  console.log('Par mot :', Object.entries(parMot).sort((a, b) => b[1] - a[1]).map(([m, k]) => `${m || 'ajout'} ${k}`).join(', '));
  console.log('Tous les autres contacts sont traités comme clients.');
}

module.exports = { numero, norm, motTrouve, MOTS_PERSO, lireVcf, lireCsvContacts };
