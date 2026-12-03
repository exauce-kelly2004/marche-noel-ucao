# Marché de Noël UCAO-UUC 2026 — site officiel

Site multi-pages de l'événement (16, 17 et 18 décembre 2026, Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou), réalisé par la promotion IG3.

Stack : Next.js 16 (App Router, TypeScript) · React 19 · Tailwind CSS v4 · Drizzle ORM + Neon PostgreSQL · Vercel Blob · iron-session · Zod.

## 1. Lancer en local (aucun compte nécessaire)

```bash
npm install
cp .env.example .env.local      # puis remplir (voir §2) — DATABASE_URL peut rester vide
npm run dev                     # http://localhost:3000
```

Sans `DATABASE_URL`, le site utilise une base PostgreSQL embarquée (PGlite) dans `.data/` : migrations et seed appliqués automatiquement. Sans `BLOB_READ_WRITE_TOKEN`, les photos vont dans `public/uploads/`. Ces deux replis ne fonctionnent **qu'en local** (refusés sur Vercel).

Pour repartir d'une base locale vide : arrêter le serveur, supprimer le dossier `.data/`.

## 2. Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Chaîne de connexion Neon (obligatoire en production) |
| `ADMIN_EMAIL` | E-mail de l'administrateur unique |
| `ADMIN_PASSWORD_HASH` | Généré par `npm run admin:hash -- "mot-de-passe"` (copier la ligne affichée) |
| `SESSION_SECRET` | 32 caractères minimum — `openssl rand -base64 32` |
| `ADMIN_HOST` | Sous-domaine réservé au dashboard (ex. `admin.mon-site.bj`), requis sur Vercel |
| `QR_SECRET` | Clé de signature des QR codes et des liens de confirmation. **Ne jamais la changer après la première vente** (les tickets déjà émis deviendraient invalides) |
| `PAYMENT_PROVIDER` | `mock` (développement local uniquement) · `fedapay` · `kkiapay` ; obligatoire hors développement local |
| `PAYMENT_API_KEY`, `PAYMENT_WEBHOOK_SECRET` | Clés du prestataire |
| `PAYMENT_ENV` | `sandbox` ou `live` ; Vercel production exige `live`, et le mock est désactivé sur tout déploiement |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob (obligatoire en production) |
| `RESEND_API_KEY` | E-mails. Absent : les e-mails sont seulement journalisés. `MAIL_FROM` (facultatif) pour l'expéditeur |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site, **encodée dans les QR codes** |

## 3. Mise en production (Vercel + Neon)

1. Créer la base Neon, copier `DATABASE_URL` dans `.env` (local) pour les deux commandes suivantes.
2. `npm run db:migrate` — crée les tables (fichiers SQL dans `drizzle/`).
3. `npm run db:seed` — réglages par défaut + FAQ. Aucun faux stand, sponsor ou programme.
4. Vercel : importer le projet, créer un store **Blob**, renseigner toutes les variables du §2 (avec `NEXT_PUBLIC_SITE_URL` = le domaine public et `ADMIN_HOST` = le sous-domaine admin), puis déployer (`vercel deploy --prod`). Les deux domaines servent la même application et utilisent le même `DATABASE_URL` Neon ; aucun lien dashboard n'est affiché sur le site public. Le dashboard est fermé en production si `ADMIN_HOST` n'est pas configuré.
5. Se connecter sur `/admin` et saisir programme, sponsors, affiche.

Les migrations mettent à jour les anciennes FAQ de stand non personnalisées et retirent la question de réservation en ligne ; les autres contenus du dashboard sont conservés.

Après une modification de `src/db/schema.ts` : `npm run db:generate` puis `npm run db:migrate`.

## 4. Brancher le vrai prestataire de paiement

Tout passe par l'interface `PaymentProvider` (`src/lib/payments/types.ts`) : `createCheckout`, `verifyWebhook`, `getStatus`.

- `mock.ts` — démonstration : page `/paiement-test/[ref]` avec « Simuler le paiement réussi ».
- `fedapay.ts`, `kkiapay.ts` — **squelettes non testés en réel** : les appels HTTP et formats de signature sont à valider avec la documentation et la clé du BEE. KkiaPay demande en plus une page widget `/paiement/kkiapay/[ref]` qui reste à créer.

Étapes : compléter/valider l'adaptateur → `PAYMENT_PROVIDER`, `PAYMENT_API_KEY`, `PAYMENT_WEBHOOK_SECRET` → déclarer chez le prestataire le webhook `https://<site>/api/webhooks/payment` → tester en `sandbox` → passer `PAYMENT_ENV=live`.

Le fournisseur `mock` et sa page de simulation fonctionnent uniquement en développement local. Tout déploiement exige un fournisseur explicite ; Vercel production et les exécutions de production hors Vercel exigent aussi `PAYMENT_ENV=live`. Les fournisseurs non reconnus font échouer la sélection au lieu de retomber sur le mock.

Le statut « payé » ne vient **que** de `processPaymentEvent` (`src/lib/fulfill.ts`), appelé par le webhook vérifié ou par `getStatus` côté serveur. Le traitement est idempotent.

## 5. Règles métier garanties par le code

- La réservation de stand en ligne est désactivée. La vitrine conserve uniquement les stands déjà confirmés (`status = 'paid'`) (`src/lib/data.ts`).
- Montants toujours calculés côté serveur depuis les réglages.
- Photos de produits toujours en `object-fit: contain` (jamais recadrées) — composant `StandKiosk`.
- QR = `https://<site>/t/<code>`, code signé HMAC-SHA256. Un ticket ne se valide qu'une fois (mise à jour atomique).
- Les pages de confirmation et le PDF exigent la clé signée du lien (`?k=…`) : les références étant séquentielles, elles ne suffisent pas à voir les tickets de quelqu'un d'autre.
- Données personnelles visibles uniquement dans `/admin`. Sur le site : « Prénom N. ».
- Programme, sponsors, affiche : rien n'est affiché tant que rien n'est publié dans le dashboard.

## 6. Écarts connus par rapport au cahier des charges

- **Formulaires** : validation Zod côté navigateur et serveur, mais sans React Hook Form (état React simple).
- **Champ « Nom et prénom » du stand** : séparé en « Prénom » et « Nom » pour afficher correctement « par Prénom N. ».
- **Cache** : pages rendues à la demande (`force-dynamic`) + `revalidatePath` après chaque action admin, au lieu de `revalidateTag`.
- **Détourage automatique** (`@imgly/background-removal`) : exécuté dans le navigateur avec un délai maximum de 45 s ; en cas d'échec ou de lenteur, la photo d'origine est utilisée. Il n'a pas abouti dans ce délai lors du test automatisé : à vérifier sur de vrais téléphones.
- **Affiche exposant et image Open Graph** : générées avec la police par défaut du moteur d'images (Playfair / Great Vibes non embarquées).
- **Great Vibes** : limitée à « de Noël » (hero) et « Soirée festive » (tickets), conformément au design system ; le grand « Soirée » de l'accueil est donc en Playfair italique.
- **Plan d'accès** : lien vers Google Maps (pas de carte intégrée).
- **Vérification du statut étudiant** : non définie (champ `internal_proof` prévu, non utilisé).
- **Limitation d'envois** : en mémoire, par instance serveur.
- **Scan caméra** : nécessite HTTPS (ou localhost) ; non testé sur téléphone.

## 7. Checklist de tests manuels

Public
- [ ] Accueil : la photo du marché s'affiche en premier, rotation toutes les 8 s, pastilles cliquables, compte à rebours.
- [ ] `/stands/reserver` renvoie une 404 ; aucun bouton public ou Server Action ne permet de créer une nouvelle réservation.
- [ ] Les stands déjà confirmés restent visibles sur `/stands` et l'accueil, avec photos non recadrées.
- [ ] Paiement de démonstration local d'un ticket → « Paiement confirmé » → émission des tickets.
- [ ] Une demande non payée n'apparaît nulle part sur le site.
- [ ] `/billetterie` : 1 à 10 tickets, un nom par ticket, total correct → tickets avec QR → PDF.
- [ ] Lien de confirmation sans `?k=…` → « Lien incomplet ».
- [ ] QR modifié à la main → « Ticket invalide ».
- [ ] Mobile (360–400 px) : menu, formulaires, aucun défilement horizontal.

Admin (`/admin`)
- [ ] `/admin` sans session → redirection vers la connexion ; mauvais mot de passe refusé.
- [ ] Interrupteur de billetterie : fermer les ventes désactive le formulaire de tickets.
- [ ] Modifier les tarifs → prix mis à jour sur l'accueil et tarifs de ticket sur la billetterie.
- [ ] Stand : corriger un texte, approuver / refuser / remplacer la photo, masquer / réafficher, affiche exposant, export CSV.
- [ ] Scanner un ticket sur téléphone : vert « Entrée validée », second scan orange « Déjà utilisé à HHhMM », ticket annulé rouge.
- [ ] Programme, sponsors, FAQ, affiche : créer, publier, dépublier, supprimer → visible / masqué sur le site.

En production
- [ ] `NEXT_PUBLIC_SITE_URL` correct (sinon les QR pointent ailleurs).
- [ ] Webhook du prestataire reçu et signature vérifiée ; rejouer le même webhook ne crée pas de doublon.
- [ ] E-mails reçus (Resend, domaine d'envoi vérifié).
