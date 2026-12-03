# Design system — Marché de Noël UCAO-UUC 2026

Version finale validée le 12/11/2026. Référence visuelle : `maquette/*.dc.html` (styles inline = valeurs exactes).

Principe : **blanc pour respirer, un seul rouge pour agir, l'encre pour le contraste.** Pas d'or, pas de dégradés de rouge, pas de second rouge.

## 1. Couleurs

| Token | Hex | Usage |
| --- | --- | --- |
| `--red` | `#C8102E` | **Le seul rouge de la marque.** Hero, boutons principaux, prix, chiffres, fronton des stands, liens actifs, accents |
| `--red-hover` | `#A50D26` | Uniquement l'état survol/pressé d'un élément rouge. Jamais en aplat de section |
| `--ink` | `#1C1416` | Texte principal, sections sombres (tarifs, soirée, sponsor principal, footer), bouton secondaire plein |
| `--ink-2` | `#5C5254` | Texte secondaire, légendes |
| `--white` | `#FFFFFF` | Fond principal du site |
| `--frost` | `#FBF6F1` | Fond des sections alternées (stands, FAQ, formulaires) |
| `--sand` | `#F3ECE6` | Fond de l'affiche officielle, fond derrière les stands |
| `--line` | `#EDE4DF` | Bordures, séparateurs (1px) |
| `--red-50` | `#FDECEE` | Fond de puces/badges rouges légers |
| `--success` | `#1F7A4D` (fond `#E3F2EA`) | Payé, ticket valide |
| `--pending` | `#8A5A12` (fond `#FDF3E1`) | **Dashboard uniquement** : « En attente » |

Règles :
- Interdit : or/jaune (`#D4A64A`, `#FFE7A3`…), grenat (`#5E0614`), rouges dégradés. Les sections sombres utilisent `--ink`.
- Texte blanc sur `--red` : contraste 5,9:1 (AA). Petit texte sur `--ink` : blanc ou `rgba(255,255,255,.7)`, jamais rouge.
- Le bleu du logo UCAO n'apparaît que dans le logo.
- Les photos du hero ont un étalonnage « nuit rouge » (déjà appliqué aux fichiers `public/images/hero-*.webp`) : ne pas recolorer en CSS.

## 2. Typographie (Google Fonts via `next/font/google`)

| Rôle | Police | Graisses | Usage |
| --- | --- | --- | --- |
| Titres | **Playfair Display** | 400, 500, 700, italique 400 | H1–H3, prix, chiffres (compte à rebours, numéros de jour), noms de stands |
| Texte & interface | **DM Sans** | 400, 500, 700 | Paragraphes, boutons, formulaires, dashboard |
| Script | **Great Vibes** | 400 | **Deux usages seulement** : « de Noël » dans le titre du hero, « Soirée festive » sur le ticket |

Échelle (ordinateur / mobile) :

| Niveau | Taille | Police | Interlignage |
| --- | --- | --- | --- |
| H1 hero | 60 px + script 128 px / 40 + 88 | Playfair 400 | 1.05 (script 1.3, jamais de chevauchement) |
| H1 page | 60 / 38 | Playfair 500 | 1.05 |
| H2 section | 52 / 34 | Playfair 500 | 1.08 |
| H3 | 21–26 | Playfair 500 | 1.2 |
| Prix géant | 112 / 72 | Playfair 400 | 0.9 |
| Kicker | 12 px, MAJUSCULES, letter-spacing .2em | DM Sans 700 | — couleur `--red` (ou blanc 70 % sur fond sombre) |
| Corps | 16–17 | DM Sans 400 | 1.7 |
| Petit | 13–14 | DM Sans 500 | 1.5 |

## 3. Espacements, grille, rayons

- Conteneur 1240 px (hero 1440 px), marges latérales 24 px (mobile 20 px). Grille en `grid` avec `minmax(0,1fr)`.
- Espacement vertical des sections : 112–120 px (mobile 72 px).
- Rayons : 999 px (boutons, pilules), 20–24 px (grands blocs, hero 32 px), 16–18 px (cartes/stands), 10 px (champs).
- Ombres : uniquement douces et chaudes, `0 30px 60px -30px rgba(94,6,20,.45)` (cartes en relief, ticket, affiche).

## 4. Composants

**Boutons** (hauteur 48–62 px, pilule, DM Sans 700, flèche `→` qui glisse de 5 px au survol, translateY(-3px))
- Primaire : fond `--red`, texte blanc.
- Sur fond rouge : fond blanc, texte `--red` (+ halo pulsé dans le hero).
- Secondaire plein : fond `--ink`, texte blanc (remplace tout ancien bouton or : « Ticket », « Mon ticket »).
- Contour : bordure 1.5 px `--ink` ou `--red`, fond transparent.

**Header** : sticky, blanc 94 % + flou, logo UCAO couleur + « Marché de Noël / UCAO-UUC · 2026 ». Menu : Accueil · Programme · Les stands · Billetterie · Infos pratiques. Boutons : « Ticket » (ink) et « Réserver mon stand » (rouge). Lien actif en rouge.

**Stand personnalisé** (composant central — voir `maquette/Stands.dc.html`, classe `.kiosk`)
Format 4:5, fond `radial-gradient(#FFFFFF → #F3ECE6 → #EADFD7)`, ombre ovale au sol.
- Fronton : top 7 %, gauche/droite 13 %, hauteur 19 %, rouge plein, coins hauts très arrondis. Contenu : « MARCHÉ DE NOËL » (9 px, espacé, blanc 82 %) + **nom du stand** (Playfair 22 px, blanc, 1 ligne, ellipsis, 22 caractères max).
- Deux mâts : de 26 % à 53 %, à 21 % de chaque bord, 6 px, dégradé gris métal.
- Plateau du comptoir : top 52 %, hauteur 5 %, `#3A2E31 → #1C1416`.
- Façade : top 55,5 %, bas 8 %, gauche/droite 11 %, blanc → `#F6EFEA`, bande rouge 10 px en bas.
  - **Cadre photo** : fond blanc, rayon 10 px ; image en `object-fit: contain` avec 6 % de marge → **la photo n'est jamais coupée**.
  - Nom du produit sous le cadre (DM Sans 12 px 700, ellipsis).
- Étiquette catégorie en haut à gauche (pilule blanche). Sous le stand : « par Prénom N. » + nom du stand (Playfair 21 px).
- Survol : stand translateY(-6px), image scale(1.06).

**Ticket** : deux volets séparés par pointillés 2 px ; gauche : logo, « Soirée festive » (Great Vibes rouge), bloc « Au nom de » (Playfair, MAJUSCULES), date/lieu/admission ; droite : QR 100 px + numéro `MDN26-TK-0001` + « Valable 1 fois » (vert).

**Compte à rebours** : 4 tuiles (jours/heures/minutes/secondes), chiffres Playfair 56 px rouges sur `--frost`, la tuile secondes en rouge plein.

**Tarifs** : bloc `--ink` ; sélecteur pilule « Étudiant UCAO-UUC | Externe » ; prix géant qui s'anime (fade-up) au changement ; colonne « Inclus » `#2A1F22` avec ✦ rouges ; 3 étapes en bas.

**Programme** : colonne de 3 jours (gros chiffres Playfair 40 px, actif en rouge + flèche) ; panneau `--frost` avec lignes heure/activité/type, entrée en cascade (`rowIn` .7 s, décalage .12 s). État vide : étoile rouge + « Le programme se dévoile bientôt ».

**Sponsors** : bandeau « Présenté par » sous le compte à rebours ; bloc sponsor principal (logo en très grand sur blanc dans un cadre `--ink`, pastille blanche « Présente le Marché de Noël ») ; 3 cartes « Sponsor officiel ». Pas de partenaires, pas de bouton « Devenir sponsor ».

**Affiche officielle** : affiche dans un cadre blanc (passe-partout 16 px) posée sur un panneau rouge incliné de 4°, fond de section `--sand`. Visible seulement si publiée.

**Formulaires** : champs 54 px, bordure 1 px `#E5DAD5`, focus : bordure rouge + halo `--red-50`. Libellé au-dessus (14 px 700). Stepper 3 barres de 4 px (rouge = fait/actif).

## 5. Mouvement

- Courbe : `cubic-bezier(.22,1,.36,1)` ; survol 200 ms, apparition 600–900 ms.
- Hero : 3 diapos (marché → jeux & tombola → soirée), **la photo du marché s'affiche toujours en premier**, rotation toutes les 8 s ; chaque photo entre en fondu avec un zoom lent (Ken Burns 9 s) ; neige fine ; scintillements blancs.
- Apparition des sections : fade-up 24 px. Bandeau défilant : 45 s, pause au survol.
- Uniquement `transform` et `opacity`. Respecter `prefers-reduced-motion` (neige et Ken Burns désactivés).
