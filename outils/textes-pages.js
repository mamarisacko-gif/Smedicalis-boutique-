// Textes utilisés par generer-pages.js : noms clairs pour Google et textes des rayons.
// Le catalogue (produits.js) n'est jamais modifié ici.

// Nom affiché sur la page d'un article quand celui du catalogue est abrégé. Sinon, le nom du catalogue sert.
const TITRES = {
  0:'Appareil ECG (électrocardiographe)', 1:'Échographe EDAN', 2:'Appareil HemoCue 301 (hémoglobine)',
  4:'Bandelettes HemoCue 301, boîte de 50', 8:'Coagulomètre', 9:'Compteur leucocytaire',
  11:'Doppler fœtal grand modèle', 12:'Petit doppler fœtal avec gel', 13:"Extracteur d'oxygène 10 L",
  15:'Film écho Sony type 1, en rouleau', 16:'Film écho type 5, en rouleau', 17:'Gel échographique 5 L',
  18:'Test HbA1c en cassettes', 19:"Appareil d'hémoglobine Bio aiD", 20:'Bandelettes Bio aiD (hémoglobine), boîte de 50',
  22:'Lames pour microscope', 23:'Microscope binoculaire', 25:'Autoclave stérilisateur 22 L', 26:'Autoclave stérilisateur 18 L',
  27:'Tensiomètre Vaquez-Laubry', 29:'Ballon de réanimation adulte', 30:'Lampe frontale à piles', 33:'Lunettes de protection chirurgicale',
  36:'Saturomètre (oxymètre de pouls)', 37:'Saturomètre avec câble', 38:'Spéculum métallique adulte',
  40:'Tensiomètre manuel professionnel Honsun', 41:'Tensiomètre manuel avec stéthoscope',
  44:'Tensiomètre manuel Spengler, 3 brassards', 45:'Tensiomètre rechargeable BP 103H',
  47:'Thermomètre à bout flexible', 48:'Thermomètre simple à bout dur',
  50:'Test hépatite B (Ag HBs), 50 bandelettes', 51:'Test hépatite B (Ag HBs), 40 cassettes', 52:'Réactif ASLO latex',
  53:'Bandelettes de glycémie One Touch', 54:'Bandelettes Sinocare Accu-2, boîte de 50', 55:'Bandelettes Sinocare Angel, boîte de 50',
  56:'Tests de grossesse urinaires, boîte de 50', 57:'Test syphilis (BW), 50 bandelettes', 58:'Test syphilis (BW), 40 cassettes',
  59:'Test Chlamydia, 25 cassettes', 60:'Réactif chlore 2 x 50 ml', 61:'Réactif créatinine 2 x 50 ml', 62:'Réactif CRP latex',
  63:'Test dengue IgG, IgM et NS1, boîte de 25', 64:"Diluant d'hématologie 20 L", 65:'Colorant Giemsa 500 ml',
  66:'Glucomètre Sinocare Angel (bleu)', 67:'Glucomètre Sinocare Accu-2 (rouge)', 68:'Réactif glucose 5 x 100 ml',
  69:'Réactif groupage rhésus 4 x 10 ml', 70:'Test hépatite C (HCV), 50 bandelettes', 71:'Test hépatite C (HCV), 40 cassettes',
  72:'Test Helicobacter pylori, 40 cassettes', 73:'Test VIH (HIV), 40 cassettes', 74:'Huile à immersion 10 ml',
  75:"Réactif lyse d'hématologie", 76:'Réactif magnésium 5 x 10 ml', 77:'Glucomètre One Touch Call', 78:'Réactif potassium',
  79:'Réactif RPR latex (syphilis)', 80:'Test rubéole, 40 cassettes', 81:'Réactif sodium', 82:'Réactif Widal (typhoïde) 8 x 5 ml',
  83:'Test toxoplasmose, 40 cassettes', 84:'Réactif transaminases GOT (ASAT)', 85:'Réactif transaminases GPT (ALAT)',
  86:'Réactif triglycérides 4 x 50 ml', 87:'Tubes à hémolyse', 88:'Test typhoïde, 50 bandelettes', 89:'Test typhoïde, 40 cassettes',
  90:'Abaisse-langue, boîte de 100', 91:'Bandes simples, boîte de 12', 92:'Clamp de cordon ombilical', 93:'Écouvillons de prélèvement',
  94:'Embouts bleus pour pipette', 95:'Embouts jaunes pour pipette', 96:'Épicrânienne (perfuseur à ailettes)', 97:'Fil de suture pour la peau',
  98:'Gants stériles 7,5, boîte de 50 paires', 99:'Garrot bleu', 100:'Lames de bistouri', 101:'Lamelles pour microscope', 102:'Lancettes Sinocare',
  103:'Perfuseurs, boîte de 25', 104:'Perfuseurs, boîte de 50', 105:'Poches de sang, boîte de 100', 106:"Poche de sang à l'unité",
  107:'Porte-lame de microscope', 108:'Seringues 10 ml, boîte de 100', 109:'Seringues 5 ml, boîte de 100', 110:'Seringues à insuline, boîte de 100',
  111:'Sondes urinaires CH16, boîte de 10', 113:'Tubes à hématocrite', 114:'Tubes EDTA en verre', 115:'Tubes secs en verre (rouges)',
  116:'Tubes VS (vitesse de sédimentation)', 117:'Tubes héparine', 118:'Fil Vicryl 0, boîte de 12', 119:'Fil Vicryl 1, boîte de 12',
  120:'Fil Vicryl 2/0, boîte de 12', 121:'Fil Vicryl 3/0, boîte de 12', 123:'Balance Seca double écran', 124:'Balance Seca mécanique',
  125:'Boîte à pansement', 126:"Boîte d'accouchement", 127:'Boîte de sécurité', 128:'Chariot 2 étagères industriel', 129:'Chariot 2 étagères local',
  131:"Lit d'hospitalisation local", 133:'Pèse-personne mécanique', 134:'Poubelle médicale 30 L', 135:"Table d'accouchement industrielle",
  138:'Table de soin et de pansement locale', 139:'Blouse blanche simple', 141:'Chaussures de bloc', 142:'Alcool 1 L', 143:'Tubes citratés',
  157:"Table d'accouchement locale", 158:'Table gynécologique et accouchement 2 en 1', 176:'Potence à perfusion (pied à sérum)',
  177:'Toise bébé', 181:"Draps d'examen en rouleau", 186:'Tensiomètre électronique jaune', 189:'Thermomètre à tétine, lot de 10'
};

// Marques écrites dans le catalogue (rien n'est déduit)
const MARQUES = {1:'EDAN',15:'Sony',40:'Honsun',44:'Spengler',49:'Spengler',54:'Sinocare',55:'Sinocare',66:'Sinocare',67:'Sinocare',102:'Sinocare',123:'Seca',124:'Seca',144:'Dawei',145:'Dawei'};

// Articles vendus une deuxième fois sous une autre forme : la page existe, mais Google retient l'article principal
const DOUBLES = {189:188};

// Rayons cherchés sur Google. `ids` = ordre d'affichage.
const FAMILLES = [
  {slug:'tensiometres', nom:'Tensiomètres', h1:'Tensiomètre : les prix à Bamako', ids:[187,186,45,41,40,44,27],
   texte:['Tensiomètre électronique pour mesurer la tension à la maison, ou tensiomètre manuel avec stéthoscope pour les stages et les consultations.',
     'Regardez la taille du brassard avant de commander : un brassard trop petit pour le bras donne un chiffre trop haut.']},
  {slug:'dopplers-foetaux', nom:'Dopplers fœtaux et Pinard', h1:'Doppler fœtal : les prix à Bamako', ids:[12,11,17,167],
   texte:['Pour écouter le cœur du bébé pendant la consultation prénatale : petit doppler, grand doppler ou stéthoscope de Pinard.',
     'Le doppler s’utilise avec du gel. Le Pinard fonctionne sans pile ni courant.']},
  {slug:'echographes', nom:'Échographes et ECG', h1:'Échographe et ECG : les prix à Bamako', ids:[144,145,1,0,17,15,16,14],
   texte:['Échographes portatifs Dawei à une ou deux sondes, échographe EDAN, appareil ECG, et leurs consommables : gel et films.',
     'Écrivez-nous avant l’achat : on confirme avec vous le modèle, les sondes et la livraison.']},
  {slug:'thermometres', nom:'Thermomètres', h1:'Thermomètre médical : les prix à Bamako', ids:[152,47,48,188,189,49,46],
   texte:['Thermomètres électroniques, à bout flexible, à mercure, ou en forme de tétine pour les bébés.']},
  {slug:'tables-accouchement-et-consultation', nom:'Tables d’accouchement et de consultation', h1:'Table d’accouchement, gynécologique ou de consultation : les prix à Bamako', ids:[158,157,135,136,137,138,179],
   texte:['Tables de fabrication locale ou industrielle pour la salle d’accouchement, la consultation et les soins.',
     'La table 2 en 1 sert à l’accouchement et à l’examen gynécologique dans une seule salle.']},
  {slug:'lits-et-mobilier-medical', nom:'Lits et mobilier de salle', h1:'Lit d’hôpital et mobilier médical : les prix à Bamako', ids:[131,132,180,178,179,176,128,129,134,172],
   texte:['Lits d’hospitalisation, paravents, potences, chariots et marchepieds pour équiper une chambre ou une salle de soins.']},
  {slug:'balances-et-pese-bebes', nom:'Balances, pèse-bébés et toises', h1:'Balance médicale et pèse-bébé : les prix à Bamako', ids:[190,162,163,164,161,160,133,122,124,123,177,159,168,169],
   texte:['Pour peser la mère et le bébé et mesurer la taille : pèse-bébés, balances pour adultes, balance mère-enfant et toises.']},
  {slug:'glucometres-et-bandelettes', nom:'Glucomètres et bandelettes', h1:'Glucomètre et bandelettes : les prix à Bamako', ids:[66,67,77,55,54,53,102,18,110],
   texte:['Appareils de glycémie, bandelettes et lancettes.','Chaque glucomètre utilise ses propres bandelettes : Angel (bleu) avec Angel, Accu-2 (rouge) avec Accu-2.']},
  {slug:'tests-rapides', nom:'Tests rapides', h1:'Tests rapides de laboratoire : les prix à Bamako', ids:[56,50,51,70,71,73,57,58,88,89,72,63,83,80,59],
   texte:['Tests de grossesse, hépatites B et C, VIH, syphilis, typhoïde et autres tests en bandelettes ou en cassettes, vendus par boîte.',
     'Ces tests sont destinés aux laboratoires et aux professionnels de santé. Un résultat se confirme avec un professionnel.']},
  {slug:'hemoglobine-hemocue', nom:'HemoCue et hémoglobine', h1:'HemoCue et appareils d’hémoglobine : les prix à Bamako', ids:[2,4,19,20,113],
   texte:['Appareils pour mesurer l’hémoglobine au cabinet ou au laboratoire, avec leurs bandelettes.','L’appareil et les bandelettes doivent être de la même marque.']},
  {slug:'microscopes-et-laboratoire', nom:'Microscopes et laboratoire', h1:'Microscope, centrifugeuse et matériel de laboratoire : les prix à Bamako', ids:[23,7,6,9,8,151,3,22,101,107,65,74,94,95],
   texte:['Le matériel de base d’un laboratoire d’analyses : microscope, centrifugeuses, micropipette, lames et colorants.']},
  {slug:'sterilisation', nom:'Stérilisation', h1:'Autoclave et tambour de stérilisation : les prix à Bamako', ids:[26,25,148,149,150,125,155,142],
   texte:['Autoclaves de 18 et 22 litres, tambours en trois tailles et boîtes pour ranger les instruments.']},
  {slug:'oxygene-nebuliseurs-aspirateurs', nom:'Oxygène, nébuliseurs et aspirateurs', h1:'Oxygène, nébuliseur et aspirateur : les prix à Bamako', ids:[13,146,147,173,174,154,29,153],
   texte:['Extracteur d’oxygène, nébuliseurs, aspirateurs de mucosités et ballons de réanimation.','L’aspirateur à pédale fonctionne sans électricité.']},
  {slug:'saturometres', nom:'Saturomètres et otoscopes', h1:'Saturomètre et otoscope : les prix à Bamako', ids:[36,37,34,35,170,30,31,10],
   texte:['Les petits appareils d’examen : oxymètres de pouls, otoscopes, marteau à réflexes et lampes frontales.']},
  {slug:'fauteuils-roulants-et-bequilles', nom:'Fauteuils roulants et aide à la marche', h1:'Fauteuil roulant, béquilles et déambulateur : les prix à Bamako', ids:[130,183,185,184,182,165,166],
   texte:['Pour une personne qui marche difficilement ou qui reste au lit : fauteuil roulant, béquilles, canne, déambulateur, bassin et urinoirs.']}
];

// Conseil affiché sur la page de l'article, seulement là où il aide à choisir
const CONSEILS = [
  [[187,186,45,41,40,44,27],'Regardez la taille du brassard avant de commander : un brassard trop petit pour le bras donne un chiffre trop haut.'],
  [[12],'Le gel est compris avec ce modèle.'],
  [[11],'Le doppler s’utilise avec du gel échographique.'],
  [[167],'Il fonctionne sans pile ni courant.'],
  [[144,145,1],'Écrivez-nous avant l’achat : on confirme avec vous le modèle, les sondes et la livraison.'],
  [[66,55],'Le glucomètre Sinocare Angel (bleu) utilise les bandelettes Angel.'],
  [[67,54],'Le glucomètre Sinocare Accu-2 (rouge) utilise les bandelettes Accu-2.'],
  [[2,4],'L’appareil HemoCue 301 utilise les bandelettes HemoCue 301.'],
  [[19,20],'L’appareil Bio aiD utilise les bandelettes Bio aiD.'],
  [[50,51,70,71,73,57,58,88,89,72,63,83,80,59],'Test destiné aux laboratoires et aux professionnels de santé.']
];

// Un rayon par catégorie du catalogue
const CATEGORIES = {
  'Équipements & Appareils':{slug:'equipements-et-appareils', h1:'Équipements et appareils médicaux : les prix à Bamako', texte:['Les appareils pour le cabinet, la clinique et le laboratoire.']},
  'Diagnostic & Instruments':{slug:'diagnostic-et-instruments', h1:'Instruments de diagnostic : les prix à Bamako', texte:['Le matériel pour examiner un patient : tension, température, saturation, écoute et examen.']},
  'Tests & Réactifs labo':{slug:'tests-et-reactifs-de-laboratoire', h1:'Tests et réactifs de laboratoire : les prix à Bamako', texte:['Tests rapides et réactifs pour les laboratoires d’analyses, vendus par boîte ou par flacon.']},
  'Consommables':{slug:'consommables-medicaux', h1:'Consommables médicaux : les prix à Bamako', texte:['Ce qui se rachète souvent : gants, seringues, perfuseurs, fils, tubes et coton.','Envoyez votre liste sur WhatsApp et vous recevez le prix total.']},
  'Mobilier médical':{slug:'mobilier-medical', h1:'Mobilier médical : les prix à Bamako', texte:['Lits, tables, balances, toises, paravents et chariots, en fabrication locale ou industrielle.']},
  'Protection & Habillement':{slug:'protection-et-habillement', h1:'Blouses et protection : les prix à Bamako', texte:['Blouses, bonnets et chaussures pour les stages, le cabinet et le bloc.']},
  'Autres matériels':{slug:'autres-materiels', h1:'Autres matériels médicaux : les prix à Bamako', texte:['Aides à la marche, soins au lit et désinfection.']}
};

// Kits : nom de page (ne plus changer une fois en ligne)
const KITS_PAGES = {
  'kit-demarrage':'kit-de-demarrage-sage-femme', 'kit-etu-essentiel':'kit-etudiant-essentiel', 'kit-etu-infirmier':'kit-etudiant-infirmier',
  'kit-etu-sagefemme':'kit-etudiant-sage-femme', 'kit-etu-medecine':'kit-etudiant-medecine', 'kit-sf-prenatal':'kit-consultation-prenatale',
  'kit-sf-accouchement':'kit-salle-accouchement', 'kit-sf-cabinet':'kit-ouverture-cabinet-sage-femme', 'kit-inf-domicile':'kit-infirmier-soins-a-domicile',
  'kit-inf-salle-soins':'kit-infirmier-salle-de-soins', 'kit-med-consultation':'kit-medecin-consultation', 'kit-cab-ouverture':'kit-ouverture-cabinet-medical',
  'kit-cli-hospitalisation':'kit-chambre-hospitalisation', 'kit-cli-labo':'kit-mini-laboratoire'
};

// Légende sous la photo quand elle montre plus que l'article vendu (id → texte)
const TAILLES = 'La photo montre les différentes tailles. Celle de cet article est dans son nom.';
const LEGENDES = {148: TAILLES, 149: TAILLES, 150: TAILLES};

module.exports = {LEGENDES, TITRES, MARQUES, DOUBLES, FAMILLES, CONSEILS, CATEGORIES, KITS_PAGES};
