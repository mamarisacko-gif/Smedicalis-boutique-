# Agent WhatsApp SMEDICALIS (Kapso)

Un assistant IA répond aux clients sur WhatsApp : prix, produits, kits, prise de commande. Il passe la main à un humain pour confirmer une commande, une remise, une réclamation ou une question qu'il ne sait pas traiter.

- `consignes.md` : le comportement de l'agent (ton, règles, quand passer la main). Modifiable librement.
- `generer.js` : construit l'agent à partir de `produits.js` et des kits de `index.html`.
- `deployer.js` : crée ou met à jour l'agent sur Kapso, le branche sur le numéro et l'active.
- `.github/workflows/agent-whatsapp.yml` : redéploie l'agent à chaque changement du catalogue sur `main`, y compris depuis `admin.html`. Les prix de l'agent suivent donc ceux du site.

## Ce que le propriétaire doit faire (une seule fois)

1. **Créer un compte** sur https://app.kapso.ai (plan gratuit : 2 000 messages par mois).
2. **Connecter le numéro WhatsApp** : *Connected numbers* → *Connect new number* → **WhatsApp Business App**. Le numéro doit être dans l'application **WhatsApp Business** (pas WhatsApp classique). Scannez le QR code affiché par Meta. Le numéro continue de marcher dans l'application, et vous voyez les messages des deux côtés.
   - Meta demande un compte Facebook et un *Business Portfolio* avec le nom de l'entreprise, l'adresse et le site `https://smedicalis.com`.
   - Pour tester avant, utilisez le **Sandbox** de Kapso (WhatsApp → Sandbox → Add Test Number).
3. **Créer une clé API** du projet dans Kapso (*API keys*).
4. **Déployer** : donnez la clé à Claude, qui lance `deployer.js`. Ou ajoutez-la dans GitHub comme secret `KAPSO_API_KEY` (Settings → Secrets and variables → Actions), puis lancez l'action « Agent WhatsApp ».
   - S'il y a plusieurs numéros sur le projet Kapso (par exemple le Sandbox et le vrai numéro), ajoutez aussi la **variable** GitHub `KAPSO_NUMERO` avec le numéro qui doit répondre (ex. `22394432150`).
   - Modèle IA par défaut : `claude-sonnet-5-5`. Pour en changer, variable `KAPSO_MODELE`.
   - `KAPSO_ACTIF=0` met l'agent à jour sans l'allumer (pendant les réglages).

## Famille, amis, fournisseurs : pas de réponse automatique

L'agent ne répond jamais aux numéros de la **liste perso**. Tous les autres sont traités comme des clients, et un tri IA met encore de côté, sans répondre, un message personnel venu d'un numéro inconnu.

1. Exportez vos contacts depuis le téléphone (Contacts → Exporter → fichier `.vcf`), ou depuis contacts.google.com (Exporter → CSV).
2. Lancez le tri : il garde les contacts dont le nom contient un mot comme tonton, tantie, côrô, dôgô, maman, cousin, ami, chéri, fournisseur, Fsr…

```bash
node agent-whatsapp/trier_contacts.js contacts.vcf
```

3. Parcourez `agent-whatsapp/a_relire_perso.csv`, classé par mot trouvé. Pour sortir quelqu'un de la liste, supprimez son numéro dans `numeros_perso.txt`. Vos propres mots (un par ligne) vont dans `mots_perso.txt`, et les numéros à ajouter à la main dans `ajouts_perso.txt`.
4. Le dépôt est public : ces numéros ne sont **jamais** envoyés sur GitHub (fichiers ignorés). Pour l'action GitHub, copiez le contenu de `numeros_perso.txt` dans le secret `NUMEROS_PERSO`. En local, `deployer.js` lit directement le fichier.

La liste est déployée sur Kapso comme une petite fonction (« Liste perso SMEDICALIS ») appelée avant le tri.

## Après une passation à un humain

L'agent s'arrête sur cette conversation. Un conseiller répond depuis la boîte de réception Kapso ou l'application WhatsApp Business.

## Lancer à la main

```bash
node agent-whatsapp/generer.js
```

```bash
KAPSO_API_KEY=... node agent-whatsapp/deployer.js
```
