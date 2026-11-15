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

### Relecture 2026-11-15
- **Vérifié** (sources lues le 15/11/2026) : règle des 3 années civiles (IRS, Instructions for Form W-8BEN rév. 10/2021 et Instructions for the Requester, « Period of validity ») ; exception de validité illimitée = W-8BEN + pièce justificative du statut d'étranger remis à 30 jours d'intervalle, partie « convention » exclue (Treas. Reg. § 1.1441-1(e)(4)(ii)(B)(1), texte Cornell LII lu) ; aucun cas de validité illimitée lié à un US TIN ou à un FTIN dans le (B) en vigueur, ni dans les instructions du formulaire ; § 1.1461-2(a)(2)-(3) : remboursement ou compensation possibles avant la date limite (hors prorogation) du 1042-S ou la date de son dépôt si antérieure. Les affirmations de l'article sur ces points sont exactes.
- **Corrigé** : exception de validité illimitée, FR + EN. Avant : « reste valable sans limite de durée tant que rien ne change ». Après : « … tant qu'aucun changement de situation n'intervient, à condition notamment que l'établissement ne dispose pour ce client ni d'adresse ni de numéro de téléphone aux États-Unis » (condition du (B)(1)).
- **Reste à confirmer par l'éditeur** : 30 %/15 % et délai US (données `countries.ts`) ; crédit d'impôt français limité au taux conventionnel (non revérifié au BOFiP) ; tarifs 49 € / 149 € (`pricing.ts`).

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

### Relecture 2026-11-15
- **Vérifié** : Danemark, Skattestyrelsen : « 5 years from the time the dividend tax was withheld », après une décision de la Cour suprême danoise de juin 2026 (jour non précisé). L'article donne bien 5 ans comme position de l'administration et garde 3 ans comme calcul prudent de la donnée, FR + EN identiques ; `countries.ts` non modifié (reste à corriger par l'éditeur). Espagne, AEAT : 4 ans « desde el término del período de declaración e ingreso de la retención », dépôt possible à partir du 1er février de l'année suivante. AFC : délai de 3 ans, demande « présentée ». BOFiP BOI-INT-CVB-CHE-10-20-30 § 220 : la demande « doit parvenir » à l'AFC. Conseil d'État, analyse ArianeWeb n° 491270 : recevabilité de l'action en réparation contre l'État, sans aucun fait sur le formulaire 83.
- **Corrigé** (FR + EN) :
  - Espagne. Avant : la date réelle « peut tomber avant le 31 décembre ». Après : elle « peut tomber bien avant le 31 décembre, voire être déjà passée » ; une partie des dividendes espagnols de 2022 peut être déjà hors délai au 14/11/2026.
  - Tableau « envoi ou réception », ligne Suisse. Avant : « Aucune précision sur le cachet de la poste ». Après : le BOFiP précise que la demande doit parvenir à l'administration suisse dans le délai (cohérence avec l'article formulaire 83).
  - Encadré Suisse, CE 02/06/2025. Avant : faits rapportés par la presse (formulaire visé rendu après le délai, remboursement perdu). Après : seulement ce que dit l'analyse officielle (action en réparation recevable ; ne rouvre pas le délai, ne garantit aucune indemnisation).
  - Conclusion. Avant : « nous préparons et déposons les dossiers encore ouverts ». Après : renvoi à la grille publiée qui décrit l'accompagnement (dépôt pour le compte du client = représentation dont le statut est « à valider » aux Mentions légales).
  - FAQ délégation. Avant : « si le dépôt à temps paraît irréaliste, nous le disons avant toute facturation » (engagement non validé). Après : « aucun intervenant ne peut garantir qu'un dossier commencé tard arrivera à temps ».
- **Reste à confirmer par l'éditeur** : règle « dépôt ou réception » hors Canada, Suède, Finlande (et Suisse via le BOFiP) : l'article reste au conditionnel ; Belgique (page SPF non lue directement), Autriche (lue en partie), Portugal, Irlande, Italie, États-Unis, Japon (données non revérifiées) ; addition commission + option prioritaire dans l'exemple ; écarts `countries.ts` (DK, ES, CA) toujours ouverts.

---

## 3. Impôt anticipé suisse de 35 % : le récupérer pas à pas

- **Titre FR** : Impôt anticipé suisse de 35 % : le récupérer pas à pas (54 caractères)
- **Titre EN** : Swiss 35% withholding tax: how to reclaim it (44 caractères)
- **Slugs** : `/fr/ressources/impot-anticipe-suisse-35-recuperer-formulaire-83` · `/en/resources/swiss-withholding-tax-35-refund-form-83`
- **Pilier** : problems · `updated` 2026-11-14 · lecture 11 min · auteur affiché : « L'équipe FiscalPlace » (gabarit, à confirmer par l'éditeur)
- **Fichiers** : créé `src/data/articles/swiss-withholding-tax-form-83.ts` ; modifiés `src/data/articles/index.ts`, `src/data/articles/forms-by-country.ts`, `docs/content-calendar.md`
- **Mots** : ≈ 2 780 (FR), ≈ 2 610 (EN), tableaux, FAQ et liste de sources compris
- **Validations** : `npx tsc --noEmit` OK · `eslint` (3 fichiers) OK, 1 avertissement préexistant dans `forms-by-country.ts` (`href` importé non utilisé) · `npm run build` OK · contrôle visuel dans le navigateur non fait

### Sources officielles (consultées le 2026-11-14)
1. AFC (Suisse) — Remboursement de l'impôt anticipé : personnes à l'étranger admises si convention ; demande « soit directement en ligne, soit par voie postale » ; extinction du droit après 3 ans suivant la fin de l'année civile d'échéance ; « en règle générale […] une seule demande par année » (art. 64 al. 2 OIA) — https://www.estv.admin.ch/fr/remboursement-impot-anticipe
2. AFC — page France : formulaire « 83 - France » (fichier .qdf daté du 7 septembre 2026), feuille 83a, adresse Eigerstrasse 65, 3003 Berne — https://www.estv.admin.ch/fr/france
3. AFC — Demandes en remboursement de l'impôt anticipé à l'étranger : Snapform Viewer, pas d'accusé de réception, traitement « plusieurs mois », pas de paiement sur QR-IBAN — https://www.estv.admin.ch/fr/formulaires-remboursement-impot-anticipe-residence-a-etranger
4. AFC — Délais de prescription (page lue par le rédacteur de l'article n° 2, non relue ici) — https://www.estv.admin.ch/fr/delais-de-prescription-remboursement-de-impot-anticipe
5. BOFiP — BOI-INT-CVB-CHE-10-20-30-20150812, § 30 (plafond de 15 %) et § 190 à 220 (formulaire n° 83, une à trois années par demande, procuration, attestation par le centre des finances publiques, envoi à Berne, la demande « doit parvenir » dans les trois ans) — https://bofip.impots.gouv.fr/bofip/3243-PGP.html/identifiant=BOI-INT-CVB-CHE-10-20-30-20150812
6. BOFiP — BOI-FORM-000075-20150812 : fac-similé du formulaire 83 (version 2005) et ses 20 directives (colonne 6 = 20 %, montants en CHF, deux premiers exemplaires à l'inspecteur des impôts, tax voucher depuis le 1er avril 2008, copies interdites, questionnaire dont prêt de titres) — https://bofip.impots.gouv.fr/bofip/3256-PGP.html/identifiant=BOI-FORM-000075-20150812
7. Conseil d'État — ArianeWeb, analyse de la décision n° 491270 du 2 juin 2025 (mentionnée aux tables du Lebon) — https://www.conseil-etat.fr/fr/arianeweb/CE/analyse/2025-06-02/491270
8. Source secondaire (non liée dans l'article) : Legifiscal, commentaire de la même décision (faits : formulaire 83 remis en octobre 2012, attesté en novembre 2015).

### ÉCARTS AVEC `src/data/countries.ts` (fiche Suisse) À TRANCHER PAR L'ÉDITEUR — données non modifiées
- **« Le dépôt s'effectue désormais en ligne : l'AFC a rendu la procédure électronique obligatoire courant 2025 »** : NON CONFIRMÉ. La page générale de l'AFC dit « en ligne ou par voie postale » ; la page France ne propose que le formulaire 83 (.qdf à imprimer) qui porte l'attestation de l'inspecteur des impôts français ; un dépôt en ligne dédié n'est publié que pour l'Allemagne (eF85). L'article décrit le circuit papier et dit qu'aucune obligation de dépôt en ligne n'a été trouvée pour la France. Conséquences à corriger ailleurs : `onlineFiling: true` (colonne « En ligne » de `forms-by-country`, compteur `N_ONLINE`), phrases de `best-countries-french-resident`, `cost-of-recovery`, `rejection-reasons`, `sol-ranking-by-country`, `residence-certificate-form-5000`. Tant que ce n'est pas corrigé, le site se contredit entre la fiche Suisse et cet article.
- **« Trois demandes maximum par an et par demandeur »** : NON CONFIRMÉ. L'AFC écrit : une seule demande par année en règle générale. L'article reprend la règle de l'AFC.
- **`docsRequired` : « Attestation de résidence fiscale visée par votre centre des impôts »** : exact sur le fond, mais l'attestation est apposée au verso du formulaire 83 (pas un formulaire 5000 séparé).

### Chiffres à faire confirmer par un humain
- 35 % / 15 % / 20 points et délai de 3 ans : lus dans `countries.ts`, recoupés avec le BOFiP (15 %), le formulaire (colonne 6 : 20 %) et l'AFC (3 ans).
- Exemple : 2 000 CHF bruts → 700 CHF retenus, 300 CHF dus, 400 CHF à réclamer (calculé par le module ; exemple en CHF parce que le formulaire l'exige, sans conversion en euros ni calcul de commission).
- Calendrier : dividendes 2022 expirés le 31/12/2025 ; 2023 jusqu'au 31/12/2026 ; 2024 → 2027 ; 2025 → 2028 ; 2026 → 2029 (`solDeadline`).
- « 3 exemplaires », « tax voucher exigé depuis le 1er avril 2008 », « date d'acquisition si achat dans les douze mois » : lus sur le fac-similé BOFiP de 2005. Le formulaire en vigueur (7 septembre 2026) est un fichier Snapform dont le texte n'a pu être lu que par fragments (colonne 6 à 20 %, attestation de l'inspecteur, « copie pour le créancier » confirmés) : à contrôler en ouvrant le fichier dans Snapform Viewer.
- Minimum de 39 € par dossier abouti : `PRICING.floorFee` (grille « recommandation de lancement »).

### Affirmations sensibles à relire
- **Décision du Conseil d'État du 2 juin 2025, n° 491270** : l'article s'en tient à l'analyse publiée sur ArianeWeb (recevabilité de l'action en réparation contre l'État) et précise qu'elle ne rouvre pas le délai suisse ni ne garantit d'indemnisation. Le texte intégral n'a pas été lu ; les faits (formulaire 83 attesté trois ans après sa remise) ne viennent que de Legifiscal et ne sont pas détaillés dans l'article, qui écrit seulement « une situation de ce type ».
- **« C'est la réception à Berne qui compte »** : fondé sur le BOFiP (« doit parvenir ») et les directives du formulaire ; l'AFC écrit « présentée ».
- **« Une question laissée sans réponse est un motif de retour du dossier »** : déduit de la directive n° 14 (« indispensable de répondre à toutes les questions »), pas d'une règle de rejet écrite.
- **Prêt de titres** : tiré de la question 1 d) du formulaire ; l'article invite à vérifier les conditions du compte, sans nommer de courtier.
- **Crédit d'impôt français sur les 15 %** : formulé « en règle générale », non détaillé.
- **« Nous préparons le formulaire 83 […] et suivons le dossier auprès de l'AFC »** : description du service à valider (statut de mandataire encore « à valider » aux Mentions légales).
- **« La Suisse n'offre pas aux particuliers de réduction à la source »** : repris de `countries.ts` (`reliefAtSource: false`).
- Persona « Claire » : cas explicitement illustratif.

### Liens internes
- Sortants (corps du texte) : `dividendes-etrangers-delais-reclamation-31-decembre-2026`, `certificat-residence-fiscale-formulaire-5000`, `7-raisons-rejet-demande-remboursement`, `faire-soi-meme-vs-deleguer-remboursement`, `formulaires-remboursement-par-pays`, fiche Suisse, `simulator`, `pricing`, `guide` (lead magnet ; la clé `guide` n'étant pas admise dans un bloc `cta`, le bloc CTA vise `simulator` et `/guide` est lié dans le texte).
- Entrants : une phrase dans `forms-by-country` (FR + EN) ; carte automatique sur la fiche Suisse via `relatedCountries: ["CH"]`.

### Visuels suggérés (non réalisés, le gabarit n'accepte pas d'image)
- Schéma du circuit des 3 exemplaires : vous → centre des finances publiques (attestation) → AFC Berne → paiement.
- Frise des 7 étapes : Trier → Justifier → Télécharger → Remplir → Signer → Faire attester → Envoyer.
- Fac-similé annoté du recto du formulaire 83 (colonnes 1 à 6).

### À prévoir
- Revoir début janvier 2027 (`REVIEW_DATE` : le calendrier et l'année « dernière ligne droite » se recalculent) et à chaque nouvelle version du formulaire 83.

### Relecture 2026-11-15
- **Vérifié** : AFC, page « Remboursement de l'impôt anticipé » (actualisée le 5 nov. 2026) : demande « soit directement en ligne, soit par voie postale », voie électronique seulement recommandée, aucune obligation ; « en règle générale, un même ayant droit au remboursement ne peut présenter qu'une seule demande par année » (art. 64 al. 2 OIA) ; délai de 3 ans. Page France : seul le formulaire « 83 - France » (.qdf du 7 sept. 2026) et la feuille 83a sont publiés, sans canal de dépôt en ligne. Page formulaires étranger : pas d'accusé de réception, traitement « plusieurs mois », pas de QR-IBAN. BOFiP § 30 (15 %), § 200 (une à trois années par demande), § 210 (attestation par le service des impôts), § 220 (envoi à Berne, la demande « doit parvenir » dans les 3 ans). Conseil d'État 02/06/2025 n° 491270 : l'analyse ArianeWeb porte seulement sur la recevabilité de l'action en réparation ; l'article s'y tient. L'article reste exact et prudent sur le dépôt en ligne (« aucune obligation trouvée pour la France ») ; la contradiction avec `countries.ts` et les cinq articles existants (« dépôt en ligne obligatoire ») est confirmée et reste à corriger par l'éditeur (non modifiés ici).
- **Corrigé** (FR + EN) :
  - Description du service. Avant : « nous préparons le formulaire 83 et ses pièces, vous le faites attester, et nous suivons le dossier auprès de l'AFC ». Après : renvoi neutre vers la page du service de récupération, qui « décrit l'accompagnement proposé et ses conditions » (statut de mandataire « à valider » aux Mentions légales).
  - Règle « une demande par an ». Avant : « l'AFC rappelle ». Après : « sur sa page consacrée au remboursement, l'AFC rappelle » (la règle vient de la page générale, pas de la page France).
- **Reste à confirmer par l'éditeur** : « 3 exemplaires », « deux premiers exemplaires au centre des finances publiques », tax voucher depuis le 1er avril 2008, date d'acquisition dans les douze mois : lus sur le fac-similé BOFiP de 2005 (le BOFiP lui-même ne fixe pas le nombre d'exemplaires) ; à contrôler sur le formulaire du 7 sept. 2026 dans Snapform Viewer. Application de l'art. 64 al. 2 OIA aux demandeurs étrangers (énoncée sur la page générale de l'AFC, non détaillée sur la page France).

## 4. Réduction à la source ou remboursement : pays par pays

- **Titre FR** : Réduction à la source ou remboursement : pays par pays (54 caractères)
- **Titre EN** : Relief at source or refund: country by country (46 caractères)
- **Slugs** : `/fr/ressources/reduction-a-la-source-ou-remboursement-dividendes-etrangers` · `/en/resources/relief-at-source-vs-refund-foreign-dividends`
- **Pilier** : comparisons · `updated` 2026-11-15 (date réelle de rédaction) · lecture 14 min · auteur affiché : « L'équipe FiscalPlace » (gabarit, à confirmer par l'éditeur)
- **Fichiers** : créé `src/data/articles/relief-at-source-vs-refund.ts` ; modifiés `src/data/articles/index.ts`, `src/data/articles/broker-wont-tell-you.ts`, `src/data/articles/fiscalplace-vs-broker.ts`, `docs/content-calendar.md`
- **Mots** : ≈ 3 860 (FR), ≈ 3 490 (EN), tableaux (19 lignes), FAQ et liste de 17 sources compris ; corps hors tableaux et sources ≈ 2 600 mots
- **Validations** : `npx tsc --noEmit` OK · `eslint` (4 fichiers) OK, aucun avertissement · `npm run build` OK (les deux pages sont générées) · contrôle visuel dans le navigateur non fait
- **Description du service** : l'article renvoie vers `/services/relief-at-source` par une phrase neutre (« décrit ce qui est proposé, pour quels pays et à quelles conditions »), sans parler de mandat ni de dépôt pour le compte du client.

### Sources officielles (consultées le 2026-11-15)
1. IRS — Instructions for Form W-8BEN (non relue ce jour, reprise de l'article n° 1) — https://www.irs.gov/instructions/iw8ben
2. ARC (Canada) — More information on forms NR301, NR302, NR303 : formulaire remis au payeur, pas à l'ARC ; information équivalente acceptée ; taux plein de 25 % en cas de refus de certifier — https://www.canada.ca/en/revenue-agency/services/forms-publications/information-on-forms-nr301-nr302-nr303.html
3. ARC — guide T4058 (via résultat de recherche sur canada.ca, page non ouverte) : NR7-R au plus tard deux ans après la fin de l'année civile où le payeur a versé l'impôt — https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4058/non-residents-income-tax.html
4. Revenue (Irlande) — Exemptions for non-residents (publiée le 24 août 2026) : formulaire V2A, certification par l'administration du pays de résidence, remise à la société, à l'AWA ou au QI, validité « until 31 December of the fifth year following the year that exemption was issued » — https://www.revenue.ie/en/companies-and-charities/dividend-withholding-tax/exemptions-for-non-residents.aspx
5. Revenue — Refunds for non-residents : la déclaration d'exemption certifiée doit accompagner chaque demande — https://www.revenue.ie/en/companies-and-charities/dividend-withholding-tax/refunds-for-non-residents.aspx
6. AT (Portugal) — Modelo 21-RFI et instructions (PDF lu en texte) : validité d'un an au plus, expiration au dernier jour de la période de l'attestation de résidence, remise « not later than the tax due date », transmission par l'intermédiaire financier pour les actions, attestation de résidence obligatoire — https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/modelos_formularios/convencoes_dupla_trib_internacional/Documents/RFI_21_uk.pdf
7. AT — fiche doctrinale, processo 18800/2020 (despacho du 05/12/2020) : attestation de résidence autonome depuis le 01/10/2019, originaux du formulaire et de l'attestation chez l'entité payeuse — https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/rendimento/DSRI/Documents/PIV_Modelo_21_RFI_validade.pdf
8. Skatteetaten (Norvège) — Reduced withholding tax on future dividends : 25 %, auto-déclaration + attestation de moins de trois ans, remise au dépositaire ou au teneur de compte avant le versement, seuil de 10 000 NOK par société — https://www.skatteetaten.no/en/person/taxes/get-the-taxes-right/shares-and-securities/about-shares-and-securities/reduced-withholding-tax-on-dividends/future-dividends
9. Skatteetaten — Refunds : délai de 5 ans, délai de correction du payeur, instruction « up to 3 years » — https://www.skatteetaten.no/en/person/taxes/get-the-taxes-right/shares-and-securities/about-shares-and-securities/reduced-withholding-tax-on-dividends/refunds
10. NTA (Japon) — procédure des conventions : formulaire déposé via le payeur au plus tard la veille du premier versement ; à défaut, formulaire 11 de remboursement via le payeur — https://www.nta.go.jp/english/taxes/withholing/Information/13001.htm
11. ATO (Australie) — Interest, unfranked dividends and royalties : page non ouverte (erreur 403) ; contenu lu dans les extraits de recherche sur ato.gov.au (communiquer son adresse à l'étranger au payeur, 30 % ramenés à 15 % en général, dividendes franked sans retenue, formulaire NAT 75265) — https://www.ato.gov.au/individuals-and-families/investments-and-assets/foreign-resident-investments/interest-unfranked-dividends-and-royalties
12. Agenzia delle Entrate (Italie) — Soggetti non residenti in Italia : application directe par le substitut d'impôt « sous sa responsabilité » (faculté), remboursement au Centro Operativo di Pescara dans les 48 mois — https://www.agenziaentrate.gov.it/portale/web/guest/schede/rimborsi/convenzioni-contro-le-doppie-imposizioni/soggetti-non-residenti-in-italia
13. Agencia Tributaria (Espagne) — documentation IRNR : certificat de résidence « au sens de la convention », valable un an — https://sede.agenciatributaria.gob.es/Sede/no-residentes/irnr-sin-establecimiento-permanente/declaracion-irnr-sin-establecimiento-permanente/documentacion.html (la procédure entre dépositaires vient de l'Orden du 13 avril 2000, BOE-A-2000-7273, dont le texte n'a pas pu être ouvert)
14. Verohallinto (Finlande) — Payments of dividends, interest and royalties to non-residents : taux conventionnel applicable par le payeur sur déclaration de résidence ; titres au nominee : intermédiaire autorisé inscrit au registre ; 35 % à défaut d'information ; France citée parmi les conventions réservant l'imposition au pays de résidence ; remboursement dans les trois ans — https://vero.fi/en/detailed-guidance/guidance/49133/payments-of-dividends-interest-and-royalties-to-nonresidents3/
15. Skatteverket (Suède) — Swedish withholding tax on dividends : 30 %, réduction à la source par l'agent payeur (« contact the party that administrates your shareholding »), SKV 3740 par courrier, 5 ans — https://skatteverket.se/servicelankar/otherlanguages/inenglishengelska/individualsandemployees/declaringtaxesforindividuals/swedishwithholdingtaxondividends.106.7be5268414bea064694d3e5.html
16. BMF (Autriche) — Rückerstattung österreichischer Abzugsteuer (pré-déclaration électronique obligatoire, § 240a BAO, après la fin de l'année) et information du BMF sur la KESt des sociétés cotées (PDF de septembre 2022, point 2 « Entlastung an der Quelle ») — https://bmf.gv.at/themen/steuern/internationales-steuerrecht/rueckerstattung/rueckerstattung-oesterreichischer-abzugsteuer.html
17. BZSt (Allemagne) — Erstattungsverfahren § 50c Abs. 3 EStG : dépôt électronique depuis le 1er janvier 2023, délai de 4 ans — https://www.bzst.de/DE/Unternehmen/Kapitalertraege/Kapitalertragsteuerentlastung/Sonderkonstellation/Erstattungsverfahren_50c/erstattungsverfahren_50c_node.html
18. Skattestyrelsen (Danemark) — Claiming refund of Danish dividend tax : demande en ligne, délai de 5 ans, aucune voie à la source décrite — https://skat.dk/data.aspx?oid=2244931
19. HMRC — IFM28220 : PID payées sous déduction de l'impôt au taux de base, remboursement conventionnel — https://www.gov.uk/hmrc-internal-manuals/investment-funds/ifm28220
20. AFC (Suisse) — reprise de l'article n° 3 — https://www.estv.admin.ch/fr/remboursement-impot-anticipe

### CHAMP `reliefAtSource` DE `src/data/countries.ts` : ÉCARTS À TRANCHER PAR UN FISCALISTE — données non modifiées
Le champ n'a jamais été validé. Lecture ligne par ligne sur les pages des administrations :

| Pays | `countries.ts` | Lecture du 2026-11-15 | Verdict |
|---|---|---|---|
| États-Unis, Canada, Irlande, Portugal, Norvège, Japon, Australie | `true` | Voie préventive décrite par l'administration | Concordant |
| Italie, Espagne, Finlande | `true` | Voie prévue, mais à la main de l'intermédiaire (faculté du substitut d'impôt, procédure entre dépositaires, intermédiaire autorisé) | Concordant, nuance à ajouter |
| Suisse, Danemark | `false` | Remboursement seul décrit | Concordant (Suisse : repris de l'article n° 3, non relu) |
| Allemagne | `false` | Certificat d'exonération décrit comme procédure distincte (§ 50c Abs. 2 EStG) ; aucune phrase officielle ne l'exclut pour un portefeuille de particulier | Concordant « en règle générale », non confirmé |
| **Suède** | `false` | Skatteverket décrit une réduction à la source appliquée par l'agent payeur, à demander à l'établissement qui administre les titres | **ÉCART** : l'article écrit « oui, selon l'intermédiaire ». `broker-wont-tell-you` (FR + EN) affirme encore « Suède : pas de relief at source praticable » |
| **Belgique** | `false` | Le formulaire 276 Div.-Aut. comporte un cadre « réduction d'emblée à la source » (lu dans un extrait de recherche du PDF officiel ; les pages fin.belgium.be renvoient une vérification anti-robot) | **ÉCART possible** : l'article écrit « prévue par les textes, rare en pratique », avec avertissement. Délai « dix jours après la mise en paiement » vu seulement sur un site de société cotée, non repris dans l'article |
| **Autriche** | `false` | Le BMF encadre un dégrèvement à la source par la société distributrice (information de 2022, point 2) ; la DBA-Entlastungsverordnung n'a pas été lue | **ÉCART possible** : même formulation prudente. `broker-wont-tell-you` affirme « Autriche : pas de relief at source » |
| Royaume-Uni | `true` | Sans objet : 0 % sur dividendes ordinaires ; PID de REIT : remboursement après coup | Valeur trompeuse, à corriger ou documenter |
| Pays-Bas | `false` | Sans objet : taux = taux conventionnel | Sans incidence |
| France | `true` | Sans objet pour un résident de France | Sans incidence pour la cible |

Autres écarts de données relevés :
- **Autriche, `refundForm` « ZS-RD1 »** : le ministère nomme la demande en ligne « ZS-RD-DIAG » (formulaire DIAG) ; ZS-RD1 semble être l'ancien imprimé. L'article ne cite aucun numéro.
- **Danemark** : skat.dk affiche 5 ans (`countries.ts` : 3). L'article ne cite aucun délai danois.
- **Finlande** : `refundForm` « 6164 » concordant (6164e) ; délai de 3 ans concordant.

### Chiffres à faire confirmer par un humain
- Tous les taux et écarts du tableau des 19 pays : calculés depuis `countries.ts` (`statutoryRate`, `treatyRateFor(c, "FR")`, `recoveryGap`). Non revérifiés pays par pays ce jour, sauf : Norvège 25 %, Suède 30 %, Finlande 30 % et 35 % (nominee), Canada 25 %, Autriche 27,5 %/12,5 points (BMF).
- Exemple Portugal : 1 000 € bruts → 250 € retenus (25 %), 150 € dus (15 %), 100 € à réclamer (calcul du module, vérifié par script).
- **Portugal, délai de 2 ans du Modelo 22-RFI** : lu dans `countries.ts` (`verify: true`) et dans un extrait de recherche attribué à l'AT (art. 101.º-C, n.os 7 et 8 du CIRS) ; la FAQ officielle n'a pas pu être ouverte (erreur 404). Formulé « en règle générale ».
- **Portugal, 21-RFI « un an au plus »** : lu sur les instructions du formulaire (version en ligne le 2026-11-15).
- **Irlande, V2A valable jusqu'au 31/12 de la 5e année** : lu sur revenue.ie.
- **Norvège** : attestation de moins de 3 ans, seuil de 10 000 NOK par société.
- **Finlande, 35 %** : constante locale `FI_NOMINEE_RATE` (lue sur vero.fi), absente de la base structurée (présente seulement dans le texte `specifics`).
- **Italie 48 mois, Espagne certificat 1 an, Allemagne dépôt électronique depuis le 01/01/2023** : constantes locales, lues sur les pages officielles.
- Décomptes de l'« En bref » (7 oui, 4 selon l'intermédiaire, 2 rares, 3 non, 3 sans objet) : calculés depuis le tableau `ROUTES` de l'article, donc dépendants des verdicts ci-dessus. La phrase « Sept pays […] Quatre autres » du H2 est écrite en dur : à ajuster si un verdict change.

### Affirmations sensibles à relire
- **Classement « oui » de l'Australie** : fondé sur des extraits de recherche d'ato.gov.au, page non ouverte ; l'article écrit « pas de formulaire fiscal dédié à notre lecture ».
- **Canada, « à renouveler périodiquement »** : la page de l'ARC ne donne la règle des trois ans que pour les versions provisoires des formulaires ; l'article ne cite donc aucune durée.
- **Italie, « peut refuser »** : déduit du mot « facoltà » (faculté) et de la responsabilité du substitut d'impôt.
- **Espagne** : « procédure entre établissements financiers, hors de la main de l'investisseur » : fondé sur l'intitulé et les extraits de l'Orden du 13 avril 2000, texte intégral non lu.
- **Royaume-Uni, PID de REIT à 20 %** : `GB_REIT_PID_RATE` ; le manuel HMRC parle de « basic rate » et illustre un remboursement conventionnel ; aucune phrase officielle lue n'exclut expressément un paiement brut aux non-résidents.
- **« De quelques mois à plusieurs années selon le pays »** (durée d'instruction des remboursements) : la Norvège affiche « up to 3 years », l'AFC « plusieurs mois » ; pas de donnée pour les autres pays.
- **« Le visa français prend du temps »** (V2A) et **« c'est la pièce qui prend le plus de temps à obtenir »** (attestation de résidence) : appréciations générales, sans délai chiffré.
- **Correction la même année par le payeur (Finlande) et délai de correction (Norvège)** : lus sur vero.fi et skatteetaten.no.
- **Crédit d'impôt français sur l'impôt conventionnel** : formulé « en règle générale », non détaillé.
- **Arbre de décision, étape 4** (« posez-lui la question par écrit ») : démarche d'information, aucun courtier nommé, aucune invitation à en changer ; l'encadré « Ce que cet article n'est pas » exclut tout conseil de détention.
- Persona « Marc » : cas explicitement illustratif.

### Liens internes
- Sortants (corps du texte) : `retenue-a-la-source-ce-que-votre-courtier-ne-dit-pas`, `dividendes-etrangers-delais-reclamation-31-decembre-2026`, `pays-ou-rien-a-recuperer`, `w-8ben-signe-en-2023-expire-31-decembre-2026`, `certificat-residence-fiscale-formulaire-5000`, `impot-anticipe-suisse-35-recuperer-formulaire-83`, `formulaires-remboursement-par-pays`, `actions-francaises-courtier-etranger-retenue`, les 19 fiches pays (tableau), `simulator`, `serviceReliefAtSource` (la clé n'étant pas admise dans un bloc `cta`, le bloc CTA vise `simulator`).
- Entrants : une phrase dans `broker-wont-tell-you` et une dans `fiscalplace-vs-broker` (FR + EN chacune) ; cartes automatiques sur les fiches PT, US, IE, CH, NO via `relatedCountries`.
- Non fait (hors périmètre d'un article) : lien depuis la page `/services/relief-at-source` vers l'article, à ajouter par l'éditeur dans `serviceReliefAtSource.tsx`.

### Visuels suggérés (non réalisés, le gabarit n'accepte pas d'image)
- Arbre de décision en 5 questions (pays au-dessus du taux conventionnel ? dividende déjà versé ? voie préventive ? intermédiaire d'accord ? contrôle du relevé).
- Carte ou frise des 19 pays en quatre couleurs (oui / selon l'intermédiaire / rare / non / sans objet).
- Schéma Portugal : deux flèches depuis « dividende de 1 000 € » (21-RFI à temps → 150 € retenus ; sinon → 250 € retenus puis 22-RFI → 100 € rendus).

### À prévoir
- Faire valider le tableau par un fiscaliste avant publication, puis aligner `countries.ts` (`reliefAtSource`) et la phrase de `broker-wont-tell-you` sur la Suède et l'Autriche.
- Relire la ligne Belgique dès que fin.belgium.be est consultable.


### Relecture 2026-11-15
- **Vérifié** (tableau des 19 pays, FR et EN identiques, ligne par ligne) :
  - Décompte : 7 « oui » (US, CA, IE, PT, NO, JP, AU), 4 « selon l'intermédiaire » (IT, ES, FI, SE), 2 « rare » (BE, AT), 3 « non » (CH, DE, DK), 3 « sans objet » (GB, NL, FR). La phrase écrite en dur « Sept pays […] Quatre autres » du H2 correspond exactement. Écarts Finlande 30 points et Irlande 25 points : les plus élevés de la base.
  - **Suède** : Skatteverket écrit que, en cas de réduction à la source, l'agent payeur retient au bon taux, et qu'il faut « contact the party that administrates your shareholding to check whether this is possible ». Le verdict « oui, selon l'intermédiaire » est fondé ; `countries.ts` (`false`) et la phrase de `broker-wont-tell-you` (« pas de relief at source praticable ») sont à aligner par l'éditeur (non modifiés). SKV 3740 et délai de 5 ans confirmés.
  - **Autriche** : page BMF « Entlastung von österreichischen Abzugsteuern an der Quelle » : formulaire ZS-QU1 (personnes physiques) remis au débiteur de l'impôt ; exclusion de la voie à la source, entre autres, pour les « Kapitalerträge, die von Banken ausgezahlt werden » (§ 5 DBA-Entlastungsverordnung). Page remboursement : pré-déclaration électronique, code de formulaire **DIAG** pour les dividendes d'actions ; les noms « ZS-RD1 » et « ZS-RD-DIAG » n'apparaissent pas sur la page lue. L'article ne cite aucun numéro ; `refundForm` de `countries.ts` reste à corriger par l'éditeur.
  - **Belgique** : fin.belgium.be renvoie une vérification anti-robot (non contournée). Lu à la place la notice explicative officielle 276 Div. (Not.) (A) de 2014 (minfin.fgov.be) : « procédure simplifiée : réduction directe à la source » réservée, sous la seule responsabilité de la société distributrice, aux dividendes dont elle assure elle-même le service financier et qui portent sur des actions nominatives ou une participation importante ; formulaire visé à remettre dans les dix jours du paiement ; procédure normale = remboursement dans les 5 ans à compter du 1er janvier de l'année du prélèvement. Verdict « rare » fondé.
  - **Allemagne** : BZSt, procédure d'exonération (§ 50c Abs. 2 EStG) : selon la FAQ, le certificat ne peut être délivré qu'à une société étrangère détenant au moins 10 % du capital (ou mère au sens du § 43b) : exclut le particulier. Remboursement : 4 ans, dépôt électronique obligatoire pour les demandes reçues à partir du 1er janvier 2023 (§ 50c Abs. 5 EStG, BZSt).
  - **Portugal** : art. 101.º-C CIRS (texte publié sur le Portal das Finanças) : dispense de retenue sur formulaire (n.º 1 et 2), remboursement « no prazo de dois anos » (n.º 7) ; la FAQ AT (faqs-00647) fait courir le délai à compter de la fin de l'année du fait générateur et rattache le 22-RFI aux dividendes. 21-RFI : instructions lues par le rédacteur (non relues).
  - **Espagne** : Orden du 13 avril 2000 (BOE-A-2000-7273) ouverte sur boe.es : procédure entre l'émetteur et les entités dépositaires (relevé avant le 10 du mois suivant, restitution de l'excédent par l'émetteur aux dépositaires), certificat de résidence « au sens de la convention » valable un an. Ligne exacte.
  - **Japon** (formulaire 1 en double exemplaire au payeur au plus tard la veille du premier versement, formulaire 11 via le payeur), **Irlande** (V2A certifiée par l'administration du pays de résidence, remise à la société, à l'AWA ou au QI, validité au 31/12 de la 5e année, page publiée le 24 août 2026), **Norvège** (auto-déclaration, attestation de moins de 3 ans, seuil de 10 000 NOK par société, remise avant le versement au dépositaire ou au teneur de compte) : confirmés.
  - **Australie** : page ATO en 403 ; résultats de recherche sur ato.gov.au concordants (30 %, 15 % en général par convention, communiquer son adresse à l'étranger au payeur, dividendes franked hors retenue).
  - **Royaume-Uni, Pays-Bas, France** « sans objet » pour un résident de France : cohérent avec la base (0 %, 15 % = taux conventionnel, résident imposé en France).
  - Conformité : aucun courtier nommé, aucune mention interdite, aucun marqueur interne ; service décrit par un renvoi neutre vers `/services/relief-at-source` ; FAQ de 8 questions, exemple chiffré avec hypothèse illustrative, sources datées. Liens internes et slugs valides (build OK, deux pages générées).
- **Corrigé** (FR + EN, commit 69a995d) :
  - Belgique. Avant : « formulaire 276 Div.-Aut., qui comporte un cadre réduction d'emblée à la source » / « délai très court autour de la mise en paiement ». Après : procédure simplifiée appliquée par la société sous sa responsabilité, réservée selon la notice officielle aux actions nominatives (ou participations importantes) dont elle assure le service financier, formulaire reçu dans les dix jours du paiement. Encadré : « repose sur le formulaire lui-même » → « repose sur la notice explicative officielle (version 2014) ». Source ajoutée.
  - Autriche. Avant : « la voie documentée est le remboursement ». Après : ajout de l'exclusion des revenus versés par des banques (§ 5 DBA-Entlastungsverordnung). Encadré reformulé. Source BMF ajoutée.
  - Allemagne. Avant : « Aucune, en règle générale […] le certificat d'exonération vise d'autres situations » ; encadré « sans l'ouvrir expressément aux particuliers ». Après : « Aucune pour un particulier : selon l'office fédéral, le certificat d'exonération est réservé à des sociétés étrangères détenant au moins 10 % du capital ». Source BZSt ajoutée.
  - Validation : `npx tsc --noEmit` OK, `eslint` OK, `npm run build` OK.
- **Reste à confirmer par l'éditeur** : ligne Belgique sur une version de la notice postérieure à 2014 (fin.belgium.be inaccessible aux robots) ; Australie (page ATO non ouverte) ; Canada NR301 et Finlande, Italie non relus ce jour (lectures du rédacteur) ; alignement de `countries.ts` (`reliefAtSource` Suède, `refundForm` Autriche « ZS-RD1 », délai Danemark) et des phrases Suède/Autriche de `broker-wont-tell-you` (hors périmètre, non modifiés).
