# Marché de Noël UCAO-UUC 2026 — mémoire du projet

Site multi-pages de l'événement « Marché de Noël » (16–18 décembre 2026, Siège UCAO-UUC, Site Saint-Jean, Cotonou), réalisé par la promotion IG3. Stack : Next.js (App Router, TS) · React · Tailwind v4 · Neon + Drizzle · Motion · Vercel.

Documents de référence (à lire avant toute tâche) :
- `docs/CAHIER_DES_CHARGES.md` — cahier des charges initial (billetterie, QR et paiement abandonnés depuis le 03/12/2026 : le site est une vitrine).
- `docs/DESIGN_SYSTEM.md` — tokens, typographies, composants (dont `StandKiosk`), animations.
- `docs/PROMPT_CLAUDE_CODE.md` — consignes techniques complètes, schéma, ordre de travail.
- `maquette/*.dc.html` — maquettes validées (styles inline = valeurs exactes).
- `public/` — assets définitifs (logos, photos du hero étalonnées, photo du siège).

Règles non négociables :
- Un seul rouge `#C8102E` (survol `#A50D26`), encre `#1C1416`, fonds blancs/sables. **Aucun or.**
- Polices : Playfair Display (titres), DM Sans (texte), Great Vibes (seulement « de Noël » du hero et le ticket).
- « Marché de Noël », jamais « Village de Noël ».
- Hero : la photo du marché s'affiche en premier ; ne pas modifier sa structure.
- Site vitrine : **aucune vente, réservation, billetterie ni paiement en ligne**. Les stands confirmés sont ajoutés, publiés ou masqués par l'administrateur dans le dashboard (table `stands`).
- Les photos de produits ne sont jamais recadrées (`object-fit: contain`).
- Aucune donnée inventée : programme, sponsors, affiche viennent du dashboard (états vides sinon).
- Dashboard : un seul administrateur, accessible uniquement sur l'adresse `ADMIN_HOST` ; identifiants initiaux en variables d'environnement, mot de passe modifiable dans Paramètres (hash bcrypt en base).
- Aucune donnée personnelle de visiteur n'est collectée : pas de formulaire public, pas d'envoi de fichier public, aucune adresse IP stockée (empreinte HMAC pour l'anti-force brute).

Dépôt : https://github.com/exauce-kelly2004/marche-noel-ucao (privé). Toute mise à jour de `main` est déployée automatiquement sur Vercel.
