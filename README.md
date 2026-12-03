# Marché de Noël UCAO-UUC 2026 — site officiel

Site vitrine de l'événement (16, 17 et 18 décembre 2026, Siège de l'UCAO-UUC, Site Saint-Jean, Cotonou), réalisé par la promotion IG3 — Informatique de Gestion (2026-2027).

Le site présente l'événement (programme, infos pratiques, sponsors, affiche) et **les stands confirmés**. Il n'y a **aucune vente, réservation, billetterie ni paiement en ligne**, et aucune donnée personnelle de visiteur n'est collectée.

Stack : Next.js 16 (App Router, TypeScript) · React 19 · Tailwind CSS v4 · Drizzle ORM + Neon PostgreSQL · Vercel Blob · iron-session.

## Adresses

| | |
| --- | --- |
| Site public | https://marche-noel-ucao.vercel.app |
| Dashboard (administrateur unique) | https://admin-marche-noel-ucao.vercel.app |
| Dépôt | https://github.com/exauce-kelly2004/marche-noel-ucao (privé) |

Toute mise à jour poussée sur `main` est déployée automatiquement par Vercel.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # remplir ADMIN_EMAIL, ADMIN_PASSWORD_HASH, SESSION_SECRET
npm run dev                  # http://localhost:3000 — dashboard : http://localhost:3000/admin
```

Sans `DATABASE_URL`, une base PostgreSQL embarquée (PGlite, dossier `.data/`) est créée avec les migrations et le seed. Sans `BLOB_READ_WRITE_TOKEN`, les photos vont dans `public/uploads/`. Ces replis sont refusés sur Vercel.

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Base Neon (fournie par l'intégration Vercel) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` | Identifiants initiaux (`npm run admin:hash -- "mot-de-passe"`). Une fois changés dans le dashboard, ce sont ceux de la base qui comptent |
| `SESSION_SECRET` | Secret du cookie de session (32 caractères min.) |
| `ADMIN_HOST` | Adresse réservée au dashboard. Sur toute autre adresse, `/admin` répond 404 |
| `BLOB_READ_WRITE_TOKEN` | Stockage des photos (Vercel Blob) |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site |

## Dashboard

- **Stands** : ajouter un stand confirmé (nom, produit, catégorie, exposant affiché, description, photo), aperçu en direct, publier / masquer, modifier, supprimer, affiche exposant 1080 × 1350.
- **Programme**, **Sponsors**, **Affiche & contenus** (affiche officielle, FAQ, textes du site).
- **Paramètres** : date d'ouverture, infoline, réseaux sociaux, interrupteurs, changement du mot de passe, journal des actions.

## Base de données

Migrations dans `drizzle/` (`npm run db:generate`, `npm run db:migrate` avec `DATABASE_URL`). Tables : `settings`, `stands`, `program_items`, `sponsors`, `event_poster`, `faq_items`, `content_blocks`, `audit_logs`.

## Sécurité

- Dashboard uniquement sur `ADMIN_HOST`, session par cookie httpOnly signé (12 h), révocation de toutes les sessions à la déconnexion et au changement de mot de passe.
- Anti-force brute : blocage après 8 échecs en 15 minutes (empreinte HMAC de l'adresse, jamais l'adresse IP elle-même).
- Mot de passe : hash bcrypt, 12 caractères minimum, champ masqué par défaut avec bouton œil (remasqué automatiquement après 10 s).
- Aucun formulaire public ni envoi de fichier public ; envois de photos réservés à l'admin (JPG, PNG, WebP, 5 Mo).
- En-têtes : anti-cadre, `nosniff`, HSTS, `Permissions-Policy` (caméra, micro, géolocalisation, paiement désactivés), admin non indexé.
