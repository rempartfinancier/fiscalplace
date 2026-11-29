# Mise en production réelle — checklist humaine avant lancement commercial

Le site est complet et fonctionnel en démonstration. Voici, en une page, ce qui relève d'une décision ou d'une validation humaine avant d'encaisser le premier euro client. Les placeholders correspondants sont posés dans le site au format `[… À COMPLÉTER]` (liste exhaustive dans CHANGELOG.md).

## Juridique & conformité (bloquant)

- [ ] Immatriculer la société (forme juridique, SIREN/RCS, siège) et compléter mentions légales, CGU, CGV, footer.
- [ ] Faire valider par un avocat : CGV/CGU (commission au succès, précompte des dossiers spécifiques — voir la section dédiée ci-dessous —, mandat, rétractation), statut d'activité (mandataire fiscal ou équivalent **dans chaque juridiction visée** — la Suisse, l'Allemagne et les États-Unis ont des règles de représentation différentes), et le dispositif marque blanche/apport d'affaires (statut réglementaire de l'apporteur).
- [ ] Souscrire une assurance RC professionnelle et reporter le numéro de police.
- [ ] Arbitrer le régime de TVA des commissions et forfaits (expert-comptable) — les pages tarifs/CGV affichent ce point comme à confirmer.
- [ ] Définir juridiquement le circuit des fonds clients (remboursement direct au client vs compte de cantonnement) — page « Comment nous sommes payés ».
- [ ] Désigner un DPO (ou référent RGPD), tenir le registre des traitements, valider la politique de confidentialité.

## Modèle hybride — précompte des dossiers spécifiques (bloquant avant d'encaisser un premier précompte)

Le site annonce le modèle (20 % de la commission estimée versés avant l'étude préalable, solde au succès) et laisse en placeholder tout ce qui n'est pas décidé. À faire valider par un avocat, puis à reporter dans la page « Dossiers spécifiques », la page tarifs et les CGV (art. 4, 6 et rétractation) :

- [ ] **Qualification juridique de la somme versée d'avance** : acompte, arrhes ou provision sur honoraires. Le mot « précompte » n'est pas une catégorie juridique. Point d'attention à vérifier avec l'avocat : pour un client consommateur, le code de la consommation (art. L214-1) présume que les sommes versées d'avance sont des arrhes, sauf stipulation contraire — avec des conséquences très différentes en cas de dédit.
- [ ] **Conditions de remboursement** : sort du précompte si l'étude conclut à l'irrecevabilité, si l'administration rejette la demande, si le client révoque le mandat, si la commission finale est inférieure au précompte versé. Une clause de conservation intégrale en toutes hypothèses est à faire examiner au regard des clauses abusives (clients consommateurs) et du déséquilibre significatif (clients professionnels).
- [ ] **Définition contractuelle d'un « dossier spécifique »** : critères objectifs, opposables, connus avant la demande (proposition dans CHANGELOG §18). Sans eux, la frontière entre « no win, no fee » et précompte reste à la discrétion du prestataire, ce qui fragilise la promesse faite aux dossiers standard.
- [ ] **Droit de rétractation selon le client** : consommateur contractant à distance (14 jours, demande expresse d'exécution anticipée, montant dû au prorata en cas de rétractation après commencement) ; professionnel (pas de rétractation légale en principe, sauf régime des petits professionnels à vérifier). Le texte actuel des CGV ne traite que le dossier standard, où il n'y a rien à rembourser. La page dit que « le travail commence une fois le précompte réglé » : vérifier la compatibilité avec le délai de rétractation, et avec l'interdiction de recevoir un paiement pendant sept jours si le contrat est conclu hors établissement.
- [ ] **TVA du précompte** : exigibilité à l'encaissement de l'avance, territorialité quand le client est une société établie hors de France, obligation d'émettre une facture d'acompte. À arbitrer avec l'expert-comptable en même temps que le régime de TVA général, déjà en attente.
- [ ] **Périmètre de l'étude préalable** : elle est présentée comme un travail de montage de dossier, pas comme un avis fiscal. Faire confirmer qu'une étude rémunérée par un précompte ne constitue pas une consultation juridique à titre onéreux, réservée aux professions réglementées (loi du 31 décembre 1971), et fixer ce que le livrable peut contenir.
- [ ] **Devis** : mentions obligatoires, durée de validité, forme de l'acceptation (signature électronique), articulation avec le mandat signé avant dépôt.
- [ ] **Circuit des fonds** : mode d'encaissement du précompte (virement, carte, lien de paiement), compte d'encaissement, traitement comptable d'une avance éventuellement restituable. Le précompte est versé par le client à FiscalPlace : vérifier qu'il n'entre pas dans le dispositif de cantonnement prévu pour les remboursements d'administrations.
- [ ] **Connaissance du client pour les sociétés et structures** : identification des bénéficiaires effectifs, pièces exigées avant d'accepter un précompte.
- [ ] **Publicité du « no win, no fee »** : la ligne de confiance du site le limite désormais aux dossiers standard. Faire relire cette formulation et les pages tarifaires au regard des pratiques commerciales trompeuses.
- [ ] **Rétrocession partenaire** : dire si le précompte entre dans l'assiette des 20 % reversés aux partenaires, et à quel moment.
- [ ] **Débours** : lever la contradiction entre la page tarifs (jamais facturés sur un dossier échoué) et les CGV (dus s'ils ont été engagés avec accord), antérieure au modèle hybride mais plus visible avec lui.

## Données fiscales (bloquant)

- [ ] Faire revalider par un fiscaliste **chaque entrée** de `src/data/countries.ts` (taux statutaires, taux conventionnels par résidence, délais de prescription, formulaires) et instaurer le processus de veille continue (le module est versionné : `DATA_VERSION`, champ `lastReviewed` par pays, drapeaux `verify` sur les données incertaines).
- [ ] Valider la grille tarifaire de `src/config/pricing.ts` contre une vraie comptabilité analytique (les chiffres actuels sont une recommandation issue de l'étude de marché).

## Prestataires à contracter (bloquant pour l'espace client réel)

- [ ] KYC/AML + filtrage sanctions/PEP (ex. Sumsub, Onfido, ComplyAdvantage) — brancher les points de contrôle humains décrits sur /comment-ca-marche.
- [ ] Signature électronique qualifiée (ex. DocuSign, Yousign) pour le mandat.
- [ ] Paiement/facturation (ex. Stripe Billing) : commission au succès + abonnements, multi-devises EUR/USD/CHF/GBP.
- [ ] OCR/extraction documentaire des relevés (pipeline IA) + journal d'audit persistant des décisions automatisées.
- [ ] Hébergement UE conforme RGPD (ex. Scaleway, OVHcloud, AWS eu-west-3) + chiffrement au repos de PostgreSQL.

## Marque & contenu (non bloquant mais avant la première campagne)

- [ ] Équipe réelle : photos, noms, bios sur /a-propos (aucun profil inventé n'a été publié).
- [ ] Premiers témoignages clients vérifiés sur /avis-clients (structure prête, zéro faux avis publié) + choix d'une plateforme d'avis tiers.
- [ ] Chiffres de traction réels (« X dossiers, Y € récupérés ») — emplacements prêts, rien d'inventé.
- [ ] Adresse email/téléphone de contact réels + boîte security@ pour les signalements.
- [ ] Ouvrir la création de comptes réels (le portail actuel est une démo assumée derrière une gate).

## Technique (recommandé)

- [ ] Domaine + DNS + certificats ; vérifier les redirections `/` → `/fr` et les hreflang en production.
- [ ] Remplacer le favicon par défaut par un favicon à la marque (double filet).
- [ ] Mesure d'audience respectueuse si souhaitée (le bandeau cookies est déjà prêt pour un consentement préalable, désactivé par défaut).
- [ ] Monitoring d'erreurs et sauvegarde de la base une fois le vrai backend en place.
