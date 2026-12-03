# Marché de Noël UCAO-UUC 2026 — mémoire du projet

Site multi-pages de l'événement « Marché de Noël » (16–18 décembre 2026, Siège UCAO-UUC, Site Saint-Jean, Cotonou), réalisé par la promotion IG3. Stack : Next.js (App Router, TS) · React · Tailwind v4 · Neon + Drizzle · Motion · Vercel.

Documents de référence (à lire avant toute tâche) :
- `docs/CAHIER_DES_CHARGES.md` — fonctionnel, règles métier, QR, paiement, dashboard.
- `docs/DESIGN_SYSTEM.md` — tokens, typographies, composants (dont `StandKiosk`), animations.
- `docs/PROMPT_CLAUDE_CODE.md` — consignes techniques complètes, schéma, ordre de travail.
- `maquette/*.dc.html` — maquettes validées (styles inline = valeurs exactes).
- `public/` — assets définitifs (logos, photos du hero étalonnées, photo du siège).

Règles non négociables :
- Un seul rouge `#C8102E` (survol `#A50D26`), encre `#1C1416`, fonds blancs/sables. **Aucun or.**
- Polices : Playfair Display (titres), DM Sans (texte), Great Vibes (seulement « de Noël » du hero et le ticket).
- « Marché de Noël », jamais « Village de Noël ».
- Hero : la photo du marché s'affiche en premier ; ne pas modifier sa structure.
- Une demande de stand non payée n'apparaît jamais sur le site ; publication automatique au paiement.
- Les photos de produits ne sont jamais recadrées (`object-fit: contain`).
- Aucune donnée inventée : programme, sponsors, affiche viennent du dashboard (états vides sinon).
- Dashboard : un seul administrateur (identifiants en variables d'environnement).
- Le statut « payé » ne vient que du webhook / de la vérification serveur. Paiement via l'interface `PaymentProvider` (mock pour la démo).
