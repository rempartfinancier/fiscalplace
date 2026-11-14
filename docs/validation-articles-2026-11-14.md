# Validation éditoriale — articles du 2026-11-14 (fiscalplace.com)

Fichier de relecture humaine. Rien n'est poussé ni déployé : branche locale
`content/articles-2026-11-14`.

## 1. W-8BEN signé en 2023 : il expire le 31 décembre 2026

- **Titre FR** : W-8BEN signé en 2023 : il expire le 31 décembre 2026 (52 caractères)
- **Titre EN** : W-8BEN signed in 2023: it expires on 31 December 2026 (53 caractères)
- **Slugs** : `/fr/ressources/w-8ben-signe-en-2023-expire-31-decembre-2026` · `/en/resources/w-8ben-signed-2023-expires-31-december-2026`
- **Pilier** : problems · `updated` 2026-11-14 · lecture 11 min
- **Fichiers** : créé `src/data/articles/w8ben-2023-expiry-renewal.ts` ; modifiés `src/data/articles/index.ts`, `src/data/articles/w8ben-explained.ts`, `src/data/articles/w8ben-vs-w8bene-vs-w9.ts`, `docs/content-calendar.md`
- **Mots** : ≈ 2 590 (FR), ≈ 2 320 (EN)
- **Validations** : `npx tsc --noEmit` OK · `eslint` (4 fichiers) OK · `npm run build` OK

### Sources officielles (consultées le 2026-11-14)
1. IRS — Instructions for Form W-8BEN (Rev. 10/2021), « Expiration of Form W-8BEN », « Change in circumstances », lignes 5, 6a, 6b — https://www.irs.gov/instructions/iw8ben
2. IRS — About Form W-8 BEN (révision en vigueur : octobre 2021 ; « Recent developments : None at this time ») — https://www.irs.gov/forms-pubs/about-form-w-8-ben
3. IRS — Instructions for the Requester of Forms W-8 (Rev. 06/2022), « Period of validity », règles de présomption — https://www.irs.gov/instructions/iw8
4. Treasury Regulations § 1.1441-1(e)(4)(ii)(A) et (B) (lu sur Cornell LII) — https://www.law.cornell.edu/cfr/text/26/1.1441-1
5. Treasury Regulations § 1.1461-2(a) (lu sur Cornell LII) — https://www.law.cornell.edu/cfr/text/26/1.1461-2
6. IRS — Instructions for Form 1042-S (2026) : échéance du 15 mars — https://www.irs.gov/instructions/i1042s
7. impots.gouv.fr — brochure pratique IR, « Revenus de source étrangère » (crédit d'impôt dans la limite fixée par la convention) — https://www.impots.gouv.fr/www2/fichiers/documentation/brochure/ir_2024/pdf_som/20-revenus_etranger_357a360.pdf (source non citée dans l'article ; vue via un résultat de recherche, pas lue en entier)

### Chiffres à faire confirmer par un humain
- 30 % / 15 % (retenue US, convention FR-US) et délai de réclamation « environ 3 ans » : lus dans `src/data/countries.ts` (fiche US revue le 2026-06-15), non revérifiés ici.
- 49 € (forfait W-8BEN) et 149 €/an (abonnement) : lus dans `src/config/pricing.ts` (grille « recommandation de lancement »).
- « 47 jours » avant le 31/12/2026 : calculé à partir du 14/11/2026, figé à cette date (à revoir si l'article est mis à jour).
- Échéance du 1042-S au 15 mars : confirmée dans les instructions 2026 ; à revérifier si l'article est réutilisé une autre année.

### Affirmations sensibles à relire
- **Exception à la règle des 3 années civiles** : l'article affirme que la validité illimitée (formulaire + pièce justificative à 30 jours d'intervalle) ne couvre pas la demande de convention, donc que le taux de 15 % se périme toujours au bout de 3 années civiles, et que le numéro fiscal (ITIN ou numéro fiscal français) ne prolonge rien. Fondé sur le § 1.1441-1(e)(4)(ii)(B) et sur les instructions « Requester » ; lecture faite via un résumé automatique de la page Cornell LII : un fiscaliste devrait relire le texte source.
- **« Aucun des textes de l'IRS que nous avons consultés n'impose à l'établissement de vous alerter »** : constat négatif limité aux sources listées, pas une affirmation générale de droit.
- **Régularisation par le courtier (§ 1.1461-2)** : faculté et non obligation ; « beaucoup d'établissements ne la proposent pas aux particuliers » est une formulation générale sans statistique.
- **Réclamation à l'IRS (1040-NR, ITIN, attestation de résidence)** : repris des données du site (`countries.ts`), procédure non revérifiée sur irs.gov.
- **Crédit d'impôt français limité au taux conventionnel** (les 15 points de trop ne sont pas compensés en France) : formulé « en règle générale » ; à confirmer par un fiscaliste (BOFiP / notice 2047).
- **Restriction d'achat possible sur les valeurs US** en cas de formulaire expiré : présentée comme une possibilité contractuelle propre à chaque établissement, sans source.
- **FAQ ETF irlandais** : « la retenue américaine est supportée par le fonds » — cohérent avec `etf-domicile-ireland-vs-us`, non revérifié.
- **Encadré « décembre 2026 ou janvier 2027 »** : explique l'arbitrage sans préconiser d'attendre ; vérifier qu'il ne se lit pas comme une incitation.
- Persona « Claire » : cas explicitement illustratif.

### Liens internes
- Sortants (corps du texte) : `w-8ben-mode-demploi`, `w-8ben-w-8ben-e-w-9-quel-formulaire`, `certificat-residence-fiscale-formulaire-5000`, `pays-ou-rien-a-recuperer`, `vrai-cout-de-ne-rien-faire-retenue-a-la-source` ; outils `w8benChecker`, `solCalculator` ; services `serviceW8ben`, `serviceMonitoring`.
- Entrants ajoutés : une phrase dans `w8ben-explained` (section expiration) et une dans `w8ben-vs-w8bene-vs-w9` (section W-8BEN), FR + EN.

### Visuels suggérés (non réalisés, le gabarit n'accepte pas d'image)
- Frise « signé en 2023 → 31/12/2026 → premier dividende 2027 à 30 % ».
- Schéma des 5 étapes : Retrouver → Vérifier → Remplir → Remettre → Contrôler.
- Barre comparée 150 $ / 300 $ de retenue pour 1 000 $ de dividendes.

### À prévoir
- Revoir l'article début janvier 2027 (tableau « situation au 14 novembre 2026 » et compte à rebours datés).

---

## 2. Dividendes étrangers : les délais du 31 décembre 2026

- **Titre FR** : Dividendes étrangers : les délais du 31 décembre 2026 (53 caractères)
- **Titre EN** : Foreign dividends: what expires on 31 December 2026 (51 caractères)
- **Slugs** : `/fr/ressources/dividendes-etrangers-delais-reclamation-31-decembre-2026` · `/en/resources/foreign-dividends-refund-deadlines-31-december-2026`
- **Pilier** : best · `updated` 2026-11-14 · lecture 15 min · auteur affiché : « L'équipe FiscalPlace » (gabarit, à confirmer par l'éditeur)
- **Fichiers** : créé `src/data/articles/year-end-2026-refund-deadlines.ts` ; modifiés `src/data/articles/index.ts`, `src/data/articles/sol-ranking-by-country.ts`, `src/data/articles/missed-deadline.ts`, `docs/content-calendar.md`
- **Mots** : ≈ 3 870 (FR), ≈ 3 560 (EN), tableaux, légendes et liste de sources compris (prose seule ≈ 2 900 en FR)
- **Validations** : `npx tsc --noEmit` OK · `eslint` (4 fichiers) OK · `npm run build` OK · contrôle visuel dans le navigateur non fait

### Sources officielles (consultées le 2026-11-14)
1. Agence du revenu du Canada — Applying for a refund of tax overpayments (page modifiée le 2025-02-26) : l'ARC doit recevoir le NR7-R au plus tard 2 ans après la fin de l'année civile où l'impôt lui a été versé — https://www.canada.ca/en/revenue-agency/services/tax/international-non-residents/payments-non-residents/nr4-part-xiii-tax/remitting-part-xiii-deductions/applying-a-refund-tax-overpayments.html
2. Administration fédérale des contributions (Suisse) — Délais de prescription, remboursement de l'impôt anticipé (actualisée le 5 nov. 2026) : demande « présentée » dans les 3 ans après la fin de l'année civile d'échéance — https://www.estv.admin.ch/fr/delais-de-prescription-remboursement-de-impot-anticipe
3. Skatteverket (Suède) — Swedish withholding tax on dividends : demande reçue avant la fin de la 5e année ; envoi postal du SKV 3740 — https://skatteverket.se/servicelankar/otherlanguages/inenglishengelska/individualsandemployees/declaringtaxesforindividuals/swedishwithholdingtaxondividends.106.7be5268414bea064694d3e5.html
4. Vero (Finlande) — instructions du formulaire 6164e (mise à jour le 27/10/2026) : demande parvenue dans les 3 années civiles suivant celle de la retenue, report au jour ouvrable suivant, dépôt papier ou électronique — https://www.vero.fi/en/About-us/contact-us/forms/filling-instructions/form_6164e__enclosure_6167e_application2/
5. Agencia Tributaria (Espagne) — Modelo 210, plazo : dépôt à partir du 1er février de l'année suivante, 4 ans à compter de la fin de la période de déclaration et de versement de la retenue — https://sede.agenciatributaria.gob.es/Sede/no-residentes/irnr-sin-establecimiento-permanente/declaracion-irnr-sin-establecimiento-permanente/modelo-plazo-declaracion.html
6. Allemagne — § 50c EStG, al. 3 (4 ans depuis la fin de l'année civile de perception, pas avant un an après le versement de l'impôt) et al. 5 (transmission électronique, dérogation papier) — https://www.gesetze-im-internet.de/estg/__50c.html
7. Skatteetaten (Norvège) — Refunds of withholding tax on dividends for foreign shareholders : 5 ans depuis la fin de l'année de perception, demande en ligne, e-mail non traité — https://www.skatteetaten.no/en/person/taxes/get-the-taxes-right/shares-and-securities/about-shares-and-securities/reduced-withholding-tax-on-dividends/refunds
8. Skattestyrelsen (Danemark) — Claiming refund of Danish dividend tax : délai porté de 3 à 5 ans à compter du prélèvement (Cour suprême, juin 2026) — https://skat.dk/en-us/businesses/companies-and-foundations/companies-and-foundations/declaring-and-paying-dividends-and-dividend-tax/claiming-refund-of-danish-dividend-tax
9. BMF (Autriche) — Rückerstattung österreichischer Abzugsteuer : pré-déclaration électronique obligatoire, envoi postal, fax refusé, demande recevable seulement après la fin de l'année de retenue (page lue en partie) — https://bmf.gv.at/themen/steuern/internationales-steuerrecht/rueckerstattung/rueckerstattung-oesterreichischer-abzugsteuer.html
10. SPF Finances (Belgique) — Remboursement du précompte mobilier en tant que non-résident : 5 ans à partir du 1er janvier de l'année du précompte, envoi postal. **Page non lue directement** (contrôle anti-robot) : contenu vu via l'extrait d'un moteur de recherche — https://fin.belgium.be/fr/particuliers/international/remboursement-precompte-mobilier-non-resident
11. Sources secondaires (non officielles, non liées dans l'article) : Legifiscal et blog Deloitte Société d'Avocats sur la décision du Conseil d'État du 2 juin 2025, n° 491270 ; RIS / jusline pour le § 240 al. 3 BAO (Autriche, fin de la 5e année civile) ; Portal das Finanças et Garrigues pour le délai portugais de 2 ans ; Revenue (Irlande), manuel sur l'article 865 TCA (4 ans).

### ÉCARTS AVEC `src/data/countries.ts` À TRANCHER PAR L'ÉDITEUR (données non modifiées)
- **Danemark** : la donnée retient 3 ans, date à date, `verify`. L'administration danoise affiche désormais 5 ans à compter du prélèvement. L'article garde le calcul à 3 ans dans le tableau et signale les 5 ans (constante `DK_PUBLISHED_YEARS`). Le calculateur public sous-estime donc probablement la fenêtre danoise : à corriger dans `countries.ts` après relecture.
- **Espagne** : la donnée applique « fin d'année civile + 4 ans ». L'AEAT compte 4 ans depuis la fin de la période de déclaration de la retenue par la société, donc une date par dividende, qui peut tomber AVANT le 31 décembre (des dividendes 2022 peuvent être déjà hors délai). L'article l'explique dans un encadré d'avertissement ; le calculateur public peut donner une date trop tardive pour l'Espagne.
- **Canada** : l'ARC compte depuis l'année où l'impôt lui a été versé par le payeur, pas depuis l'année du dividende (écart possible pour un dividende de décembre reversé en janvier). Signalé dans le tableau.
- **Allemagne** : le texte de loi prévoit que le délai ne s'achève pas avant un an après le versement de l'impôt (sans effet sur le tableau).

### Chiffres à faire confirmer par un humain
- Tous les délais, cohortes et écarts de taux sortent de `countries.ts` (fiches revues de juin à juillet 2026) : 12 pays « fin d'année », 4 pays « date anniversaire ». Les 8 délais `verify` (GB, NL, AU, ES, BE, DK, NO, PT) sont marqués d'un astérisque « règle générale, à confirmer ».
- Irlande (4 ans, écart de 25 points) et Portugal (2 ans) : repris de la donnée ; règle confirmée seulement par des sources secondaires.
- États-Unis, Italie, Japon : délais repris de la donnée, non revérifiés sur les sites officiels (Italie : le point de départ des 48 mois est discuté, dit dans le tableau).
- « 47 jours » et « 31 jours » : calculés au 14/11/2026 ; le 31/12/2026 est un jeudi (calculé).
- Exemple suisse : 2 000 € bruts → 700 € retenus, 300 € dus, 400 € réclamables ; commission 100 € (`computeCommission`), option prioritaire 89 € (`PRICING`, grille « recommandation de lancement »), net 300 € ou 211 €. L'article suppose que l'option prioritaire s'ajoute à la commission : à confirmer.

### Affirmations sensibles à relire
- **« Considérez que c'est la date de réception »** : écrit noir sur blanc seulement par le Canada, la Suède et la Finlande ; pour les autres pays, c'est une consigne de prudence, pas une règle de droit vérifiée.
- **Visa français du formulaire 83 (Suisse)** et décision du Conseil d'État du 2 juin 2025, n° 491270 : connus par la presse juridique uniquement (décision non lue sur Légifrance). Le circuit de dépôt suisse actuel (en ligne ou papier) n'a pas pu être confirmé sur estv.admin.ch ; l'article n'affirme rien sur ce canal.
- **« Une demande irrecevable peut être rejetée sans que le délai soit préservé »** et **« les administrations appliquent ces délais sans marge d'appréciation »** : formulations générales (« selon les pays », « en règle générale »), étayées pour l'Irlande et le Canada seulement.
- **Crédit d'impôt français limité au taux conventionnel** : formulé « en règle générale », non revérifié au BOFiP.
- **Allemagne, transmission électronique** : fondée sur le § 50c al. 5 EStG ; la pratique du BZSt pour un particulier étranger (portail, formulaire papier par dérogation) n'a pas été vérifiée sur bzst.de.
- **Autriche « envoi postal »** : la page du BMF parle de l'envoi postal de la pré-déclaration imprimée ; à relire.
- Persona « Thomas » : cas explicitement illustratif. Aucune mention de la loi de finances 2027 ni du décret du 27/07/2026 (hors périmètre, rappelé dans l'encadré « Ce que cet article n'est pas »).

### Liens internes
- Sortants (corps du texte) : `classement-delais-prescription-par-pays`, `delai-de-prescription-depasse-que-faire`, `w-8ben-signe-en-2023-expire-31-decembre-2026`, `certificat-residence-fiscale-formulaire-5000`, `formulaires-remboursement-par-pays`, `7-raisons-rejet-demande-remboursement` ; 16 fiches pays ; outils `solCalculator`, `simulator` ; page `pricing`.
- Entrants ajoutés : une phrase dans `sol-ranking-by-country` (section « effet falaise ») et une dans `missed-deadline` (section Canada), FR + EN.

### Visuels suggérés (non réalisés, le gabarit n'accepte pas d'image)
- Frise des cohortes : 2024 (Canada, Portugal) → 2023 (Suisse, Finlande) → 2022 → 2021, toutes fermées au 31/12/2026.
- Schéma des 6 étapes : Trier → Chiffrer → Attester → Justifier → Envoyer → Noter.
- Carte « réception exigée » (Canada, Suède, Finlande) / « dépôt, sans précision » (autres pays).

### À prévoir
- Revoir l'article début janvier 2027 (cohortes, compte à rebours et tableau « situation au 14 novembre 2026 » datés) : il suffit de changer `REVIEW_DATE`, tout le reste se recalcule, mais les phrases qui nomment Canada / Portugal / Suisse / Finlande sont à relire.
- `missed-deadline` contient encore des exemples figés à « juillet 2026 » (non touchés ici, hors mission).
