UPDATE "faq_items"
SET "question" = 'Quels produits peut-on retrouver au marché ?',
    "answer" = 'La vitrine présente les produits des stands confirmés par l’organisation.'
WHERE "question" = 'Peut-on vraiment vendre n’importe quel produit ?'
  AND "answer" = 'Oui. Il n’y a aucune restriction. Précisez-le dans le formulaire avec une photo de votre produit.';
--> statement-breakpoint
UPDATE "faq_items"
SET "question" = 'Quels stands sont présentés sur le site ?',
    "answer" = 'Les stands confirmés par l’organisation apparaissent dans la vitrine du site.'
WHERE "question" = 'Quand mon stand apparaît-il sur le site ?'
  AND "answer" = 'Automatiquement, dès que votre paiement est confirmé. Sans paiement, la demande reste en attente.';
--> statement-breakpoint
UPDATE "faq_items"
SET "question" = 'La réservation de stand est-elle possible en ligne ?',
    "answer" = 'Non, la réservation de stand en ligne n’est pas disponible. La billetterie en ligne reste réservée aux tickets de la soirée.'
WHERE "question" = 'Comment payer mon stand ou mon ticket ?'
  AND "answer" = 'En ligne, de façon sécurisée, sur la page de paiement de notre partenaire. Vous recevez immédiatement une confirmation.';