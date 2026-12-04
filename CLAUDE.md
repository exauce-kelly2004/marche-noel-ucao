# Marché de Noël UCAO-UUC 2026 — mémoire du projet

Site multi-pages de l'événement « Marché de Noël » (16–18 décembre 2026, Siège UCAO-UUC, Site Saint-Jean, Cotonou), réalisé par la promotion IG3. Stack : Next.js (App Router, TS) · React · Tailwind v4 · Neon + Drizzle · Motion · Vercel.

Documents de référence (à lire avant toute tâche) :
- `docs/CAHIER_DES_CHARGES.md` — cahier des charges initial (billetterie, QR et paiement abandonnés depuis le 03/12/2026 : le site est une vitrine).
- `docs/DESIGN_SYSTEM.md` — tokens, typographies, composants (dont `StandKiosk`), animations (antérieur à la refonte de décembre 2026 : pour le site public, la référence est désormais `src/app/(site)/site.css`).
- `docs/PROMPT_CLAUDE_CODE.md` — consignes techniques complètes, schéma, ordre de travail.
- `maquette/*.dc.html` — anciennes maquettes. Le design public validé le 04/12/2026 (maquette v15) est intégré dans `src/app/(site)/` + `src/components/site/`.
- `public/` — assets définitifs (logos, photos du hero étalonnées, photo du siège).

Règles non négociables :
- Un seul rouge `#C8102E` (survol `#A50D26`), encre `#1C1416`, fonds blancs/sables. **Aucun or.**
- Site public : polices Unbounded (titres) + Figtree (texte) ; deux thèmes complets, **blanc par défaut** et rouge au choix (bouton, mémorisé dans `localStorage` `mdn-theme`), fond uni + flocons. Le dashboard utilise les mêmes polices et couleurs (barre latérale rouge, fonds sable).
- Le 18 décembre, c'est le « Christmas Chill » (ticket 1 000 FCFA), jamais « soirée de clôture ». Stands : « Stand interne » 10 000 FCFA / « Stand externe » 15 000 FCFA, réservation auprès du BEE (Bureau Exécutif des Étudiants). « UCAO-UUC » partout. Plus de programme sur le site.
- Contacts (dans l'ordre) et tarifs : réglages `contacts` et `prices` (Paramètres du dashboard). Section Sponsors absente du site tant que `sponsorsVisible` n'est pas activé et qu'aucun sponsor n'est publié — aucun emplacement vide.
- « Marché de Noël », jamais « Village de Noël ».
- Hero : la photo du marché s'affiche en premier ; ne pas modifier sa structure.
- Site vitrine : **aucune vente, réservation, billetterie ni paiement en ligne**. Les stands confirmés sont ajoutés, publiés ou masqués par l'administrateur dans le dashboard (table `stands`).
- Les photos de produits ne sont jamais recadrées (`object-fit: contain`).
- Aucune donnée inventée : stands et sponsors viennent du dashboard ; une section sans contenu n'apparaît pas du tout.
- Dashboard : pas de programme ni d'affiche d'événement (retirés le 04/12/2026). Un seul administrateur, accessible uniquement sur l'adresse `ADMIN_HOST` ; identifiants initiaux en variables d'environnement, mot de passe modifiable dans Paramètres (hash bcrypt en base).
- Aucune donnée personnelle de visiteur n'est collectée : pas de formulaire public, pas d'envoi de fichier public, aucune adresse IP stockée (empreinte HMAC pour l'anti-force brute).

Dépôt : https://github.com/exauce-kelly2004/marche-noel-ucao (public depuis le 04/12/2026 : ne jamais y mettre de secret). Boîte à idées (site séparé) : https://boite-a-idees-marche-noel.vercel.app/ Toute mise à jour de `main` est déployée automatiquement sur Vercel.
