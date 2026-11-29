# À compléter par le propriétaire avant l'ouverture commerciale

Champs restés en placeholder `[… À COMPLÉTER]` ou promesses de publication sur le site. Aucune valeur n'a été inventée. Mis à jour le 2026-11-29 (relecture UX : placeholders retirés côté visiteur partout sauf ci-dessous).

## Encore visibles sur le site (obligations légales / décisions humaines)

| Où | Quoi | Qui fournit |
|---|---|---|
| Mentions légales (`legalNotice.tsx`) | N° de TVA intracommunautaire | Propriétaire / expert-comptable |
| Mentions légales | Statut / agrément éventuel de mandataire fiscal selon les juridictions | Conseil juridique |
| CGV (`termsOfSale.tsx`) + page Tarifs (`pricing.tsx`) | Régime de TVA, affichage HT/TTC | Expert-comptable (fichiers gérés par la session tarifs, non touchés) |
| CGV | Médiateur de la consommation (coordonnées, saisine) ; droit applicable à valider | Propriétaire / conseil juridique |
| CGU (`termsOfUse.tsx`) | Coordonnées du médiateur : la phrase promet leur publication avant l'ouverture | Propriétaire |
| Politique de confidentialité (`privacy.tsx`) | Liste nominative des prestataires KYC / signature / paiement (promise « avant l'ouverture commerciale ») | Propriétaire, une fois les prestataires choisis |
| Politique de confidentialité | Désignation éventuelle d'un DPO / référent données | Propriétaire |
| Page Marque blanche (`whiteLabel.tsx`) | Conditions contractuelles + statut réglementaire de l'apport d'affaires (phrase « à préciser avec notre conseil juridique ») | Conseil juridique |
| Page Comment nous sommes payés (`howWeGetPaid.tsx`) | Modalités de cantonnement des fonds clients (case 2 non mise en service avant validation) | Conseil juridique |
| Page À propos (`about.tsx`) | Mentions d'immatriculation : renvoient aux mentions légales | — |

## Retirés côté visiteur : à rétablir quand la donnée existe

| Où | Ce qui a été retiré | Qui fournit |
|---|---|---|
| Page sécurité | Nom de l'hébergeur UE (phrase : « un hébergeur situé dans l'UE ») | Propriétaire (choix technique) |
| Page sécurité | Nom du prestataire KYC (« prestataire spécialisé d'identification ») | Propriétaire |
| Page sécurité | Nom du prestataire de signature électronique | Propriétaire |
| Page sécurité | Note sur l'adresse de contact sécurité : vérifier que `security@fiscalplace.com` existe et est lue avant la mise en production | Propriétaire |
| Pied de page | Mention « [DÉNOMINATION SOCIALE ET SIREN À COMPLÉTER] » : retirée ; renseignements légaux dans les mentions légales | — |
| À propos | Équipe (fondateur, opérations, produit : nom et bio réels, photos) : section supprimée | Propriétaire |
| À propos | Tableau forme juridique / SIREN / siège : retiré (déjà dans les mentions légales) | — |
| À propos | Chiffres de lancement (dossiers soldés, montants) : compteurs à « — » sans placeholder | Propriétaire, après les premiers dossiers |
| Avis clients | Plateforme d'avis tiers (ex. Trustpilot) : non nommée ; à choisir | Propriétaire |
| Contact | Adresse postale du siège (bloc « Par courrier » supprimé) | Propriétaire |
| FAQ | Date d'ouverture des comptes réels (phrase : « sera annoncée sur ce site ») | Propriétaire |
| Comparatif | Taux de succès réel : à publier seulement quand mesurable et auditable | Propriétaire |
| Portail (démo) | Prestataire KYC réel, modalités de facturation partenaire : retirés de la démo | Propriétaire |
