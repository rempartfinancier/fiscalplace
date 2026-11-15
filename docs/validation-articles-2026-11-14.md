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
