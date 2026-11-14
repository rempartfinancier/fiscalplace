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
