# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Smedicalis boutique: a static, French-language catalogue site for a medical-equipment seller in Bamako, Mali, served at `smedicalis.com` (see `CNAME`). Customers browse prices and order through WhatsApp; there is no backend, no payment, no database.

The shop is **`index.html`** (HTML + two `<style>` blocks + one inline `<script>`), with the catalogue data in **`produits.js`** and an owner-only catalogue editor in **`admin.html`**. The pages Google reads (`produit/`, `materiel/`, `kits/`, `catalogue.html`, `kits.html`, `boutique-bamako.html`, `404.html`, `sitemap.xml`, `robots.txt`, `adresses.js`) are generated: see « Static pages ». There is no package manager, no test suite and no linter. To preview locally, serve the folder (e.g. `python3 -m http.server`) and open it in a browser; check mobile width, since most customers are on phones. `logo.png` is the favicon/OG image; the header logo is a base64 data URI inlined in `index.html`.

User-facing text, comments and identifiers are in French — keep it that way.

## Architecture of the inline script

Everything is global functions and constants, rendered by string-building HTML into containers (`#grid`, `#cats`, `#cart-items`…) and wired with inline `onclick` attributes. Any text that comes from user input or OCR must go through `esc()` before being inserted.

Key data (edit these to change the catalogue, not the rendering code):
- `WA_NUMBER` — Smedicalis WhatsApp number (international format without `+`). Cart orders go to this number; the header link hardcodes the same number separately.
- `PRODUITS` — the catalogue: `{id, nom, prix (FCFA), cat, desc, photo, lotQte, lotPrix}` (the last two are optional: `lotPrix` is the price of a full lot of `lotQte`; always compute line totals with `sousTotal()`). It is read from `window.CATALOGUE`, defined in `produits.js` (loaded before the inline script); `index.html` no longer embeds the list. `produits.js` must stay `window.CATALOGUE = ` followed by strict JSON, one product per line, because `admin.html` parses and rewrites it. `id` is a stable number referenced by kits and saved carts — never renumber or reuse ids. Categories (`CATS`) are derived from the `cat` values.
- `KITS` — bundles for students (`public:'etudiant'`) and professionals, each a list of `[productId, qty]`. Kit prices are computed from catalogue prices minus `REMISE_ETUDIANT` / `REMISE_PRO`, so they follow price changes automatically. Each kit has a direct link `https://smedicalis.com/?kit=<id>` used in ads: it sets `kitCible`, which shows that kit alone with a « Commander ce kit » button (`commanderKit`) — so never rename a kit id. Kit ids are strings starting with `kit-`; `article(cle)` resolves either a product id or a kit id, and cart keys use the same scheme.
- Arrival links: `?p=<id>` opens one product, `?kit=<id>` one kit, `?q=` a search. `&src=tiktok|facebook|instagram` adds the source to WhatsApp messages (`source`). The home « De quoi avez-vous besoin ? » cards call `ouvrirSelection` and take their « Dès … » price from the catalogue (`data-des`).
- Photos — a product's `photo` field (path under `images/`); the `PHOTOS` map in `index.html` is only for kit photos. Wikimedia photos must stay credited in `credits.html`. Without a photo, `visuel()` draws an SVG illustration chosen by the first matching regex in `ICONES` (on the accent-stripped name), falling back to `CAT_ICONE`, coloured by `CAT_TEINTE`, with a « Demander la photo » WhatsApp link (`lienPhoto`). New categories need entries in `CAT_ICONE`/`CAT_TEINTE`/`CAT_CHIP_ICONS`.

Features:
- **Catalogue & cart**: filtering by category/audience, search (on precomputed `p._q`, normalised by `dvNorm`), sorting; cart checkout (`envoyerWhatsApp`) validates the customer name (phone is optional) and opens WhatsApp (`api.whatsapp.com/send?phone=WA_NUMBER`) with the order text. The quote also goes to `WA_NUMBER`; « Partager » buttons open `wa.me/?text=` with no recipient so the customer picks one.
- **Devis rapide** (`dv*` functions, `#devis-overlay`): paste a shopping list or photograph one (OCR via Tesseract.js lazy-loaded from jsDelivr), fuzzy-match lines to products (`dvTrouver`/`dvScore`, stop-words in `DV_STOP`), then share by WhatsApp or print a quote as PDF (`dvPDF` opens a printable window).

State is persisted in `localStorage` only through `lsGet`/`lsSet` (which tolerate private mode): `smed_cart`, `smed_devis`, `smed_cli` (customer details), `smed_bienvenue` (welcome overlay dismissed). Saved carts drop ids no longer in the catalogue, so removing a product is safe.

## Static pages (`outils/generer-pages.js`)

`node outils/generer-pages.js` (no dependency) reads `produits.js`, `KITS`/`REMISE_*` from `index.html` and the photo list of `credits.html`, and rewrites one page per product, section and kit. Never edit those pages by hand: change the template or `outils/textes-pages.js` (clean titles for abbreviated catalogue names, section texts, buying tips, kit page names) and run it again. Commit the result.

- `adresses.js` holds the address of each product (`window.ADRESSES`, id → slug). An address already there is kept for good, even if the name changes, so shared links and Google keep working.
- `.github/workflows/pages-articles.yml` runs the generator on `main` whenever `produits.js` or `index.html` changes (the owner edits prices in `admin.html`), commits the pages and asks GitHub Pages to publish.
- `page.js` refreshes displayed prices from `produits.js`, shares the `smed_cart` cart with the shop (`index.html?panier=1` opens it) and keeps `?src=`. `pages.css` is the only stylesheet; system fonts only.
- Structured data never claims stock, reviews or ratings. Photos listed in `credits.html` are labelled « Photo d'illustration ».
- A kit with `garde` keeps that price even if its products change (the 4 student kits since the coat went to 5 000 F); the struck-through price, saving and percentage are still computed.
- A kit with `fixe` (announced price) and `contenu` (text list) is not computed from the catalogue: `kit-demarrage`, 105 000 F.
- Phone calls go to 91 12 48 92 (label « Appels »), WhatsApp to 94 43 21 50.

## Catalogue editor (`admin.html`)

Standalone page for the shop owner: search, add, edit, delete products and upload a photo (resized to 900 px in the browser). It commits straight to `main` through the GitHub Contents API (`produits.js`, plus new files under `images/`) using a fine-grained personal access token that the owner pastes in; the token lives only in that browser's `localStorage` (`smed_admin_cle`). So `main` can change outside pull requests — fetch before working, and never reformat `produits.js`.

## Repository

`.claude/commands/*.md` defines the owner's custom slash commands (`/ghost`, `/humanize`, `/10x`, `/devil`, `/eli5`, `/compare`, `/pitch`, `/negotiate`, `/l99`, `/buildme`): French prompt templates taking `$ARGUMENTS`.

`.claude/skills/` holds project skills (`createur-documents`, `la-voix` from Yass's guide; `llm-council` from aiwithremy/claude-skills-llm-council; `negotiation` from wondelai/skills, MIT). Their descriptions were shortened to ≤ 200 characters so the same folders can be zipped for claude.ai; check any external skill before adding it.

`.claude/settings.json` enables Claude Code plugins (supabase, vercel, oh-my-claudecode, chrome-devtools-mcp, and Anthropic's `legal` from knowledge-work-plugins) from their marketplaces.
