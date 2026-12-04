// Crée ou met à jour l'agent WhatsApp SMEDICALIS sur Kapso, le branche sur le numéro
// WhatsApp et l'active.
// Usage : KAPSO_API_KEY=... node agent-whatsapp/deployer.js
// Variables facultatives :
//   KAPSO_NUMERO  numéro à brancher (ex. 22391124892) s'il y en a plusieurs sur le projet
//   KAPSO_MODELE  nom du modèle IA (sinon un modèle Claude Sonnet est choisi s'il existe)
const { generer } = require('./generer');

const API = 'https://api.kapso.ai/platform/v1';
const SLUG = 'agent-smedicalis';
const CLE = process.env.KAPSO_API_KEY;
if (!CLE) { console.error('KAPSO_API_KEY manquante.'); process.exit(1); }

async function appel(methode, chemin, corps) {
  const r = await fetch(API + chemin, {
    method: methode,
    headers: { 'X-API-Key': CLE, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`${methode} ${chemin} → ${r.status} : ${texte.slice(0, 500)}`);
  return texte ? JSON.parse(texte) : {};
}

async function choisirNumero() {
  const { data } = await appel('GET', '/whatsapp/phone_numbers?per_page=50');
  if (!data || !data.length) throw new Error('Aucun numéro WhatsApp connecté au projet Kapso.');
  const voulu = (process.env.KAPSO_NUMERO || '').replace(/\D/g, '');
  const n = voulu ? data.find(x => (x.display_phone_number || '').replace(/\D/g, '').endsWith(voulu.slice(-8)))
                  : data.length === 1 ? data[0] : null;
  if (!n) {
    console.error('Numéros disponibles :', data.map(x => x.display_phone_number).join(', '));
    throw new Error('Indiquez le numéro à utiliser avec KAPSO_NUMERO.');
  }
  console.log(`Numéro : ${n.display_phone_number} (${n.phone_number_id})`);
  return n.phone_number_id;
}

async function choisirModele() {
  const voulu = process.env.KAPSO_MODELE || 'claude-sonnet-5-5';
  const { data = [] } = await appel('GET', '/provider_models');
  const m = data.find(x => x.name === voulu && x.deprecation_status === 'active');
  if (!m) throw new Error(`Modèle « ${voulu} » indisponible sur Kapso (voir GET /provider_models).`);
  console.log(`Modèle : ${m.name}`);
  return { provider_model_id: m.id };
}

async function trouverWorkflow() {
  for (let page = 1; page <= 10; page++) {
    const { data = [] } = await appel('GET', `/workflows?per_page=100&page=${page}`);
    const w = data.find(x => x.slug === SLUG);
    if (w || data.length < 100) return w;
  }
}

(async () => {
  const phoneNumberId = await choisirNumero();
  const { definition, nbProduits, nbKits } = generer();
  const modele = await choisirModele();
  for (const n of definition.nodes) {
    if (n.data.node_type === 'agent') Object.assign(n.data.config, modele);
    if (n.data.node_type === 'decide') { Object.assign(n.data.config, modele); Object.assign(n.data.config.llm_configuration, modele); }
  }
  // KAPSO_ACTIF=0 : met à jour l'agent sans l'allumer (réglages en cours).
  const actif = process.env.KAPSO_ACTIF !== '0';

  let w = await trouverWorkflow();
  if (!w) {
    w = (await appel('POST', '/workflows', { workflow: {
      name: 'Agent SMEDICALIS', slug: SLUG,
      description: 'Répond aux clients WhatsApp avec le catalogue smedicalis.com', definition,
    } })).data;
    console.log(`Workflow créé : ${w.id}`);
  } else {
    w = (await appel('PATCH', `/workflows/${w.id}`, { workflow: { lock_version: w.lock_version, definition } })).data;
    console.log(`Workflow mis à jour : ${w.id}`);
  }

  await appel('PUT', `/workflows/${w.id}/triggers`, { triggers: [
    { trigger_type: 'inbound_message', phone_number_id: phoneNumberId, active: actif },
  ] });

  const statut = actif ? 'active' : 'draft';
  const frais = (await appel('GET', `/workflows/${w.id}`)).data;
  if (frais.status !== statut) {
    await appel('PATCH', `/workflows/${w.id}`, { workflow: { lock_version: frais.lock_version, status: statut } });
  }
  console.log(`${actif ? '✅ Agent actif' : '⏸️  Agent mis à jour mais éteint'} : ${nbProduits} produits, ${nbKits} kits.`);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
