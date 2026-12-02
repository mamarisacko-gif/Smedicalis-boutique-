// Génère la définition du workflow Kapso de l'agent WhatsApp à partir du catalogue du site.
// Usage : node agent-whatsapp/generer.js   → écrit agent-whatsapp/workflow.json
// Le catalogue (produits.js) et les kits (index.html) restent la seule source : relancer ce
// script après une modification met l'agent à jour avec les nouveaux prix.
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');
const SITE = 'https://smedicalis.com';

function lireCatalogue() {
  const src = fs.readFileSync(path.join(RACINE, 'produits.js'), 'utf8');
  const json = src.slice(src.indexOf('['), src.lastIndexOf(']') + 1);
  return JSON.parse(json);
}

// Lit les remises et la liste KITS directement dans index.html.
function lireKits() {
  const html = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8');
  const remise = nom => Number(html.match(new RegExp('const ' + nom + '\\s*=\\s*([0-9.]+)'))[1]);
  const debut = html.indexOf('const KITS = [');
  const fin = html.indexOf('];', debut);
  if (debut < 0 || fin < 0) throw new Error('KITS introuvable dans index.html');
  const kits = Function('return ' + html.slice(debut + 'const KITS = '.length, fin + 1))();
  return { kits, etudiant: remise('REMISE_ETUDIANT'), pro: remise('REMISE_PRO') };
}

const PUBLICS = { etudiant: 'Étudiants', sagefemme: 'Sages-femmes', infirmier: 'Infirmiers', medecin: 'Médecins', structure: 'Cabinets et cliniques' };
const fcfa = n => n.toLocaleString('fr-FR').replace(/\s/g, ' ') + ' FCFA';

function texteCatalogue(produits) {
  return produits.map(p =>
    `${p.nom} — ${fcfa(p.prix)} — catégorie : ${p.cat}` +
    (p.desc ? ` — ${p.desc}` : '') +
    (p.photo ? ` — photo : ${SITE}/${encodeURI(p.photo)}` : '') + ` — lien : ${SITE}/?p=${p.id}`
  ).join('\n');
}

function texteKits(produits, { kits, etudiant, pro }) {
  const parId = new Map(produits.map(p => [p.id, p]));
  return kits.map(k => {
    const items = k.items.filter(([id]) => parId.has(id));
    const normal = items.reduce((s, [id, q]) => s + parId.get(id).prix * q, 0);
    const remise = k.public === 'etudiant' ? etudiant : pro;
    const prix = Math.round(normal * (1 - remise) / 50) * 50; // même arrondi que le site
    const contenu = items.map(([id, q]) => `${q} × ${parId.get(id).nom}`).join(', ');
    return `${k.nom} (kit ${PUBLICS[k.public]}) — ${fcfa(prix)} au lieu de ${fcfa(normal)} ` +
      `(−${Math.round(remise * 100)} %) — ${k.desc} — contenu : ${contenu} — lien : ${SITE}/?kit=${k.id}`;
  }).join('\n');
}

function definition(config) {
  return {
    nodes: [
      { id: 'start', type: 'flow-node', position: { x: 100, y: 100 },
        data: { node_type: 'start', config: {}, display_name: 'Message reçu' } },
      { id: 'agent_smedicalis', type: 'flow-node', position: { x: 400, y: 100 },
        data: { node_type: 'agent', display_name: 'Assistant SMEDICALIS', config } },
    ],
    edges: [{ source: 'start', target: 'agent_smedicalis', label: 'next' }],
  };
}

function generer() {
  const produits = lireCatalogue();
  const kits = lireKits();
  const config = {
    system_prompt: fs.readFileSync(path.join(__dirname, 'consignes.md'), 'utf8'),
    temperature: 0.4,
    max_tokens: 2048,
    message_delivery_mode: 'auto_send_assistant_text',
    flow_agent_knowledge_bases: [
      { name: 'catalogue', description: 'Tous les produits SMEDICALIS avec prix en FCFA, catégorie, description et lien. Une ligne par produit.',
        knowledge_base_text: texteCatalogue(produits) },
      { name: 'kits', description: 'Kits (étudiants et professionnels) avec prix remisé, contenu et lien. Une ligne par kit.',
        knowledge_base_text: texteKits(produits, kits) },
    ],
  };
  return { definition: definition(config), nbProduits: produits.length, nbKits: kits.kits.length };
}

module.exports = { generer };

if (require.main === module) {
  const { definition: def, nbProduits, nbKits } = generer();
  fs.writeFileSync(path.join(__dirname, 'workflow.json'), JSON.stringify(def, null, 2) + '\n');
  console.log(`workflow.json écrit : ${nbProduits} produits, ${nbKits} kits.`);
}
