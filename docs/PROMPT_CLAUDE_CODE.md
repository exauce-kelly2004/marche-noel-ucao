# Prompt — à coller dans Claude Code (ouvert à la racine de ce dossier)

---

Tu es le développeur principal du site officiel du **Marché de Noël UCAO-UUC 2026** (16, 17 et 18 décembre 2026, Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou). Le site est réalisé par la promotion IG3 et doit être **livré et déployé ce soir**. Travaille vite, proprement, sans inventer de contenu.

## 0. Lis d'abord (obligatoire)

1. `CLAUDE.md`
2. `docs/CAHIER_DES_CHARGES.md` — fonctionnel et règles métier (source de vérité)
3. `docs/DESIGN_SYSTEM.md` — couleurs, typos, composants, animations (respect strict)
4. `maquette/*.dc.html` — maquettes validées. Ce sont des fichiers HTML de référence : la structure des sections, les textes et les **styles inline donnent les valeurs exactes** (tailles, espacements, couleurs). Les balises `<sc-if>`, `<sc-for>` et `{{...}}` sont de la logique de prototype : reproduis le comportement en React. Pages : `Main` (accueil), `Programme`, `Stands`, `Reserver`, `Billetterie`, `Confirmation`, `Infos`, `Admin`, `AfficheExposant` (affiche générée).
5. `public/` contient les assets définitifs (logos détourés, photos du hero déjà étalonnées, photo du siège).

Reproduis les maquettes **fidèlement** (pixel près sur ordinateur), puis rends tout responsive (mobile d'abord).

## 1. Stack

- Next.js (dernière version stable, App Router, TypeScript strict, `src/`), React, Server Components par défaut, Server Actions pour les formulaires.
- Tailwind CSS v4 avec les tokens du design system en variables CSS (`--red`, `--ink`…). Aucun or, un seul rouge `#C8102E`.
- `next/font/google` : Playfair Display, DM Sans, Great Vibes.
- Motion (`motion/react`) pour les animations, respect de `prefers-reduced-motion`.
- Neon PostgreSQL + **Drizzle ORM** (`@neondatabase/serverless`, `drizzle-kit` pour les migrations, script `db:seed`).
- Zod + React Hook Form.
- Auth admin : **compte unique** (pas d'inscription, pas de gestion d'utilisateurs). Identifiants dans `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH` (bcrypt). Session par cookie httpOnly signé (Auth.js Credentials ou `iron-session`). Middleware qui protège `/admin/**` et `/api/admin/**`.
- Upload d'images : Vercel Blob. Détourage côté navigateur : `@imgly/background-removal` (on stocke l'original + la version détourée). Compression avant envoi (max 1600 px, WebP).
- QR : `qrcode` (génération), `@yudiel/react-qr-scanner` (scan admin).
- E-mails : Resend (si `RESEND_API_KEY` absent → ne pas planter, journaliser).
- Images générées (affiche exposant 1080×1350, image Open Graph) : `next/og` (`ImageResponse`).
- Déploiement : Vercel + Neon (je gère les comptes ; prépare tout pour un `vercel deploy`).

## 2. Variables d'environnement (`.env.example` à créer)

```
DATABASE_URL=
ADMIN_EMAIL=
ADMIN_PASSWORD_HASH=
SESSION_SECRET=
QR_SECRET=
PAYMENT_PROVIDER=mock        # mock | fedapay | kkiapay
PAYMENT_API_KEY=
PAYMENT_WEBHOOK_SECRET=
PAYMENT_ENV=sandbox          # sandbox | live
BLOB_READ_WRITE_TOKEN=
RESEND_API_KEY=
NEXT_PUBLIC_SITE_URL=
```

## 3. Modèle de données (Drizzle, `src/db/schema.ts`)

```ts
settings        (key text pk, value jsonb, updated_at)
// clés : prices {standInternal:10000, standExternal:15000, ticket:1000}, eventStart '2026-12-16T00:00:00+01:00',
// standsOpen, ticketsOpen, programVisible, posterDownload, posterShare (bool), infoline, socials, ticketMaxPerOrder 10

stand_bookings  (id uuid pk, ref text unique 'MDN26-ST-0001', exhibitor_type enum('internal','external'),
                 first_name, last_name, phone, email, internal_proof text null,
                 stand_name varchar(22), product_name varchar(30), category enum(...), short_description varchar(160),
                 photo_original_url, photo_cutout_url, photo_status enum('pending','approved','rejected') default 'pending',
                 amount int, status enum('pending','paid','hidden','cancelled') default 'pending',
                 paid_at, published_at, admin_note, created_at, updated_at)

ticket_orders   (id uuid pk, ref text unique 'MDN26-CMD-0001', buyer_name, phone, email, quantity int,
                 unit_price int, amount int, status enum('pending','paid','cancelled'), paid_at, created_at)

tickets         (id uuid pk, order_id fk, number text unique 'MDN26-TK-0001', code text unique,
                 holder_name, status enum('valid','used','cancelled') default 'valid', checked_in_at, created_at)

payments        (id uuid pk, provider text, provider_tx_id text unique, target_type enum('stand','ticket_order'),
                 target_id uuid, amount int, status enum('pending','success','failed'), raw jsonb, created_at)

program_items   (id uuid pk, day enum('2026-12-16','2026-12-17','2026-12-18'), start_time, end_time null,
                 title, description, type enum('jeu','concours','tombola','animation','karaoke','soiree','autre'),
                 place, sort int, published bool default false)

sponsors        (id uuid pk, name, tier enum('main','official'), logo_url, blurb, website, sort int, published bool)
event_poster    (id uuid pk, image_url, pdf_url null, published bool, updated_at)   // une seule affiche
faq_items       (id, question, answer, sort, published)
content_blocks  (key text pk, value text)   // textes éditables (hero, sections)
audit_logs      (id, action, entity, entity_id, diff jsonb, created_at)
```

Catégories : Gastronomie, Boissons, Mode, Beauté, Artisanat, High-tech, Services, Autre.
Seed : settings par défaut, FAQ de la maquette, **aucun** faux stand/sponsor/programme (tables vides → états vides de la maquette).

## 4. Logique métier (à respecter exactement)

**Réservation de stand**
1. Server Action `createStandBooking` : validation Zod, prix lu dans `settings` selon `exhibitor_type`, upload déjà fait côté client (URLs Blob reçues et vérifiées : domaine Blob, type image, ≤ 5 Mo), insertion `status='pending'`, `ref` séquentielle.
2. Création du paiement via `PaymentProvider.createCheckout({amount, ref, customer, returnUrl:/confirmation/[ref], webhookUrl:/api/webhooks/payment})` → redirection.
3. Webhook `/api/webhooks/payment` : `verifyWebhook` (signature) → transaction en base **idempotente** (ignorer un `provider_tx_id` déjà traité) → `status='paid'`, `paid_at`, `published_at=now()` → e-mail de confirmation.
4. Page `/confirmation/[ref]` : si toujours `pending`, appeler `getStatus` côté serveur puis afficher le résultat (rafraîchissement auto toutes les 5 s pendant 1 min).
5. **Affichage public** : les requêtes publiques ne lisent que `status='paid'`. Jamais `pending`, `hidden` ou `cancelled`.
6. Image du stand : `photo_cutout_url` si `photo_status='approved'` ou `pending`, sinon (rejected) visuel de la catégorie. Toujours `object-fit: contain` dans le cadre blanc : **jamais coupée**.

**Billetterie**
1. `createTicketOrder` : quantité 1–`ticketMaxPerOrder`, noms des titulaires (1 par ticket, défaut = acheteur), montant serveur, `pending`, paiement.
2. Au webhook `paid` : créer les N tickets. `number` séquentiel ; `code = base64url(16 octets aléatoires) + "." + base64url(HMAC_SHA256(QR_SECRET, id).slice(0,12))`.
3. QR = `${NEXT_PUBLIC_SITE_URL}/t/${code}` (SVG via `qrcode`). Confirmation : liste des tickets + PDF téléchargeable (tous les tickets) + e-mail.
4. `/t/[code]` : vérifier la signature (sinon « Ticket invalide »). Visiteur non connecté → affiche le ticket. Admin connecté → écran de contrôle : nom du titulaire en très grand ; si `valid` → bouton/auto-validation « Entrée validée » (status `used`, `checked_in_at`) ; si `used` → rouge « Déjà utilisé à HH:MM » ; si `cancelled` → refusé.
5. `/admin/scan` : scanner caméra plein écran qui ouvre le même contrôle, compteur d'entrées.

**Paiement** : `src/lib/payments/` avec `types.ts` (interface `PaymentProvider`), `mock.ts` (crée une page de paiement factice `/paiement-test/[ref]` avec bouton « Simuler le paiement réussi » qui appelle le même traitement que le webhook — **désactivé si `PAYMENT_ENV=live`**), `fedapay.ts` et `kkiapay.ts` (squelettes prêts, appels HTTP documentés, à compléter quand la clé sera fournie), `index.ts` (choix via `PAYMENT_PROVIDER`). Le navigateur ne décide jamais du statut payé.

**Contenus** : programme, sponsors, affiche, FAQ, textes et interrupteurs viennent de la base (cache `revalidateTag` après chaque modification admin). Si une table est vide, afficher l'état vide de la maquette ; la section affiche officielle est absente si aucune affiche publiée ; boutons Télécharger/Partager selon `posterDownload` / `posterShare`. Réservations/billetterie fermées → message et formulaires désactivés.

## 5. Pages à construire

Public : `/`, `/programme`, `/stands`, `/stands/reserver`, `/billetterie`, `/confirmation/[ref]`, `/ticket/[code]`, `/t/[code]`, `/infos`, `not-found`.
Admin (`/admin`) : `login`, tableau de bord, `stands` (+ `[id]`), `billetterie`, `scan`, `paiements`, `programme`, `sponsors`, `contenus` (affiche + FAQ + textes), `parametres`. Mise en page de `maquette/Admin.dc.html` (sidebar ink, cartes KPI, tableaux, interrupteurs). Toutes les actions admin passent par des Server Actions protégées et écrivent dans `audit_logs`.

Composants clés : `Header`, `Footer`, `Hero` (3 diapos, marché en premier, rotation 8 s, Ken Burns, neige), `Countdown`, `PresentedBy`, `ProgramDays`, **`StandKiosk`** (composant du stand personnalisé, spec exacte dans le design system — utilisé dans la grille, l'accueil, l'aperçu en direct du formulaire, la fiche admin), `PricingBlock`, `TicketCard`, `PosterSection`, `SponsorsSection`, `Faq`.

## 6. Ordre de travail (livrer quelque chose qui marche à chaque étape)

1. Projet, Tailwind + tokens, polices, layout, Header/Footer, déploiement de test.
2. Schéma Drizzle, migration Neon, seed.
3. Accueil complet et fidèle à la maquette + animations.
4. `/stands/reserver` (formulaire 3 étapes, upload + détourage, aperçu StandKiosk en direct) + paiement mock + webhook + `/confirmation`.
5. `/stands` (stands payés uniquement, filtres, recherche).
6. Billetterie + tickets + QR + `/t/[code]` + PDF.
7. Admin : login, tableau de bord, stands, billetterie, scan, programme, sponsors, contenus, paramètres.
8. `/programme`, `/infos`, Open Graph, SEO, 404.
9. Responsive, accessibilité, `prefers-reduced-motion`, Lighthouse, déploiement Vercel.

## 7. Règles

- Ne jamais inventer d'informations (programme, sponsors, chiffres). Tables vides → états vides de la maquette ; compteurs = vraies valeurs.
- Textes en français. « Marché de Noël » partout (jamais « Village »).
- Aucune couleur or, aucun second rouge : `#C8102E` + `#1C1416` + blancs/sables du design system.
- Les photos de produits ne sont jamais recadrées.
- Code propre, typé, commenté brièvement, composants réutilisables, aucune clé secrète dans le code.
- À la fin : README (installation, variables, migration, seed, comment brancher le vrai prestataire de paiement) et checklist de tests manuels.

Commence par me présenter en 10 lignes ton plan et l'arborescence du projet, puis enchaîne directement.
