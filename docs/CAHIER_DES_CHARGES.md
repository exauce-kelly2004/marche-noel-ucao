# Cahier des charges — Site du Marché de Noël UCAO-UUC 2026

Version 3 — 12/11/2026 · Conçu par la promotion IG3 (Informatique de Gestion, 3e année)

## 1. Contexte

- **Événement** : Marché de Noël de l'UCAO-UUC (Université Catholique de l'Afrique de l'Ouest — Unité Universitaire à Cotonou), porté par l'**ESMEA** (École Supérieure de Management et d'Économie Appliquée), géré par le **BEE** (Bureau Exécutif des Étudiants).
- **Dates** : mercredi 16, jeudi 17 et vendredi 18 décembre 2026.
- **Lieu** : Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou.
- **Infoline** : +229 66 40 53 77 · 01 53 34 67 47.
- **Accroche** : « Venez partager la magie de Noël et la joie des fêtes avec nous. »
- **Activités** : stands (aucune restriction de produit), jeux, concours, tombola, karaoké, animations, soirée festive le 18.
- **Tarifs** : stand étudiant UCAO-UUC 10 000 FCFA · stand externe 15 000 FCFA (3 jours) · ticket soirée 1 000 FCFA.
- **Stands** : nombre illimité.
- **Nom de l'événement** : toujours « **Marché de Noël** » (jamais « Village de Noël »).

## 2. Objectifs

1. Montrer d'un coup d'œil ce qui se passe au marché et donner envie de venir.
2. Réserver et payer un stand, acheter des tickets en moins de 2 minutes.
3. Afficher automatiquement les stands payés, personnalisés à partir du formulaire.
4. Mettre les sponsors en valeur.
5. Tout piloter depuis un dashboard (un seul administrateur).
6. Aucune information non confirmée en dur : programme, sponsors, affiche, prix, textes viennent de la base.

## 3. Site multi-pages (pas de one-page)

| URL | Page | Contenu |
| --- | --- | --- |
| `/` | Accueil | Hero, compte à rebours, présenté par, le marché à l'UCAO-UUC, bandeau, programme (aperçu), stands (aperçu), tarifs, soirée, affiche officielle, sponsors, FAQ, footer |
| `/programme` | Programme | 3 colonnes (16, 17, 18) ; données du dashboard ; état vide « Programme bientôt dévoilé » ; encart soirée le 18 |
| `/stands` | Les stands | Tous les stands **payés**, filtres par catégorie, recherche |
| `/stands/reserver` | Réserver un stand | Formulaire 3 étapes + stand personnalisé en direct |
| `/billetterie` | Billetterie | Formulaire d'achat (quantité, coordonnées, un nom par ticket) + récapitulatif |
| `/confirmation/[ref]` | Confirmation | Statut du paiement ; stand : récap + aperçu du stand ; tickets : liste des tickets nominatifs + QR + téléchargement PDF |
| `/ticket/[code]` | Mon ticket | Ticket individuel avec QR |
| `/t/[code]` | Lien encodé dans le QR | Visiteur : affiche son ticket. Admin connecté : vérifie et valide l'entrée |
| `/infos` | Infos pratiques | Dates, lieu, infoline, plan d'accès, FAQ |
| `/admin/*` | Dashboard | Section 7 |

Header et footer identiques sur toutes les pages. Menu : Accueil · Programme · Les stands · Billetterie · Infos pratiques + boutons « Ticket » et « Réserver mon stand ».

## 4. Accueil — sections dans l'ordre (voir `maquette/Main.dc.html`)

1. **Hero** (figé, validé) : carte rouge, titre « Le Marché » + « de Noël » (script), texte, 3 pastilles On achète · On joue · On fête, boutons « Réserver mon stand » (blanc, halo) et « Mon ticket · 1 000 F » (ink). Fond : 3 vraies photos étalonnées qui tournent — **la photo du marché en premier**, puis jeux & tombola, puis soirée — fondu + zoom lent, neige, légende « 01 / 03 · Le marché ».
2. **Compte à rebours** jusqu'au 16/12/2026 00:00 (Africa/Lagos).
3. **Présenté par** : logo du sponsor principal + « Avec le soutien de » (sponsors officiels).
4. **Le Marché de Noël s'installe à l'UCAO-UUC** : texte + 3 temps forts (01 marché, 02 jeux & tombola, 03 soirée) + photo du siège.
5. **Bandeau** défilant rouge (Gourmandises ✦ Mode ✦ …).
6. **Programme** : liste des 3 jours à gauche, détail du jour à droite.
7. **Les stands** : 3 stands payés + carte « Votre stand ici » + lien vers `/stands`.
8. **Tarifs** : bloc sombre, sélecteur de profil, prix géant animé, inclus, 3 étapes, bouton.
9. **Soirée festive du 18** : ticket qui affiche en direct le nom tapé, quantité, total, bouton vers `/billetterie`.
10. **Affiche officielle** (si publiée) : une seule affiche, boutons Télécharger / Partager activables dans le dashboard.
11. **Sponsors** : sponsor principal en grand + 3 sponsors officiels. Pas de partenaires, pas de « Devenir sponsor ».
12. **FAQ** (accordéon) puis **footer** (logo, infos pratiques, liens, « © 2026 UCAO-UUC · ESMEA », « Conçu et développé par la promotion IG3 — Informatique de Gestion »).

## 5. Règles métier

### 5.1 Réservation de stand

Formulaire 3 étapes (`/stands/reserver`) :
1. **Profil** : Étudiant UCAO-UUC (10 000 F) ou Externe (15 000 F) ; nom et prénom, téléphone Mobile Money, e-mail. La preuve du statut interne est **à définir** (champ `internal_proof` prévu).
2. **Stand et produit** : nom du stand (22 car. max, affiché sur le fronton), nom du produit (30 car.), **photo du produit** obligatoire (JPG/PNG/WebP, 5 Mo), catégorie, description courte (160 car.).
3. **Récapitulatif et paiement** : récap, case règlement, total, paiement.

À droite pendant toute la saisie : **le stand personnalisé se construit en direct** (nom sur le fronton, photo dans le cadre, produit, catégorie, exposant).

**Statuts** : `pending` (créé, non payé) → `paid` (paiement confirmé par webhook) → `hidden` (masqué par l'admin) / `cancelled`.

**Règle d'affichage — stricte** : une demande **non payée n'apparaît jamais** sur le site. Le stand est publié automatiquement dès le statut `paid`, personnalisé avec les données du formulaire. L'admin peut le masquer ou corriger un texte/une photo.

**Photos** : l'image n'est **jamais coupée** (affichage `contain` dans le cadre blanc). À l'envoi : compression et redimensionnement (max 1600 px), détourage automatique côté navigateur (fond retiré) conservé à côté de l'original ; l'admin peut approuver, remplacer ou refuser la photo ; photo refusée → visuel de la catégorie.

**Affiche exposant** : générée côté serveur (1080 × 1350) à partir des mêmes données, téléchargeable dans le dashboard.

### 5.2 Billetterie

- 1 à 10 tickets par commande ; acheteur (nom, téléphone, e-mail) ; **un nom par ticket** (le 1er = acheteur par défaut).
- Commande `pending` → `paid` (webhook) → génération des tickets (statut `valid`), e-mail, page de confirmation.
- Ticket : nom du titulaire, numéro `MDN26-TK-xxxx`, date, lieu, QR.

### 5.3 À quoi sert le QR code

1. **Preuve d'achat infalsifiable** : le QR contient le lien `https://<site>/t/<code>`. Le `code` = identifiant aléatoire + signature HMAC-SHA256 calculée avec une clé secrète serveur (`QR_SECRET`). Sans la clé, impossible de fabriquer un QR valide.
2. **Contrôle à l'entrée de la soirée** : l'admin connecté scanne le QR avec son téléphone (`/admin/scan` ou en ouvrant le lien). Le serveur vérifie la signature, affiche **en grand le nom du titulaire** (on compare avec la personne), puis marque le ticket **utilisé** avec l'heure.
3. **Anti-fraude** : un second scan affiche en rouge « Déjà utilisé à 20h14 » ; une capture d'écran partagée ne sert donc qu'une fois. Un ticket annulé est refusé.
4. **Pour le visiteur** : scanner son propre QR ouvre simplement son ticket.
5. **Pour l'admin** : compteur d'entrées en temps réel.

### 5.4 Paiement

- Prestataire non encore choisi ; le BEE dispose d'une clé API. Le code passe par une interface unique `PaymentProvider` (`createCheckout`, `verifyWebhook`, `getStatus`) avec un adaptateur par prestataire (FedaPay / KkiaPay) + un adaptateur **`mock`** pour la démonstration (simule un paiement réussi).
- Le statut payé n'est **jamais** décidé par le navigateur : uniquement par le webhook vérifié (ou `getStatus` côté serveur au retour). Webhooks idempotents.
- Montants toujours calculés côté serveur depuis `settings`.

## 6. Contenus gérés depuis le dashboard

Programme (activités par jour), sponsors (principal + officiels, logos, textes, liens), affiche officielle (image + PDF, publication, boutons télécharger/partager), FAQ, textes du hero et des sections, prix, ouverture/fermeture des réservations et de la billetterie, visibilité du programme, infoline, réseaux sociaux.

## 7. Dashboard (un seul administrateur)

Compte unique défini par variables d'environnement (pas de gestion de comptes). Modules :

| Module | Fonctions |
| --- | --- |
| Tableau de bord | Stands payés, demandes en attente, tickets vendus, recettes ; dernières demandes ; réglages rapides (interrupteurs) ; tarifs |
| Stands | Liste filtrable (statut, profil, catégorie), fiche détaillée + aperçu du stand, approuver/remplacer/refuser la photo, corriger textes, masquer, télécharger l'affiche exposant, export CSV |
| Billetterie | Commandes, tickets nominatifs, renvoi e-mail, annulation, export |
| Contrôle d'entrée | Scanner QR (caméra du téléphone), résultat plein écran vert / orange (déjà utilisé) / rouge (invalide), compteur |
| Paiements | Transactions, statut, rapprochement |
| Programme | Ajouter / modifier / ordonner / publier des activités par jour |
| Sponsors | Logos, niveau (principal / officiel), textes, liens, ordre, publication |
| Affiche & contenus | Affiche officielle, FAQ, textes |
| Paramètres | Prix, dates, interrupteurs, infoline, réseaux sociaux |

## 8. Données (Neon PostgreSQL + Drizzle)

`settings`, `stand_bookings`, `ticket_orders`, `tickets`, `payments`, `program_items`, `sponsors`, `event_poster`, `faq_items`, `content_blocks`, `audit_logs` (détail dans le prompt Claude Code).

## 9. Exigences non fonctionnelles

Mobile d'abord ; Lighthouse ≥ 90 ; images `next/image` ; polices `next/font` ; accessibilité AA ; `prefers-reduced-motion` ; SEO + image Open Graph ; validation Zod client/serveur ; limitation d'envois ; données personnelles visibles uniquement par l'admin ; déploiement Vercel (sous-domaine gratuit pour la démonstration).

## 10. Points ouverts

- [ ] Méthode de vérification étudiant interne / externe.
- [ ] Prestataire de paiement et clé API (BEE).
- [ ] Programme détaillé, sponsors, affiche officielle (à saisir dans le dashboard).
- [ ] Liens réseaux sociaux UCAO-UUC / BEE.
- [ ] Heure d'ouverture du 16/12 (le compte à rebours vise minuit en attendant).
