# Calendrier éditorial — fiscalplace.com

Mémoire de la routine de publication automatique (mardi et vendredi, 8h). Ce
fichier est la seule source de contexte dont dispose chaque exécution : il n'a
pas accès aux conversations précédentes. Avant d'écrire quoi que ce soit,
toute exécution doit relire ce fichier en entier, ainsi que
`docs/CONVENTIONS.md`.

## Où vit le contenu

- Schéma : `src/data/articles/types.ts` (`Article`, `ArticleBlock`,
  `ArticleCategory`).
- Un fichier par article : `src/data/articles/<id>.ts`.
- Registre central (ordre + lookup) : `src/data/articles/index.ts` — **lire
  ce fichier en premier** pour connaître tous les sujets déjà publiés
  (slugs, titres) et éviter tout doublon.
- Route hub : `/ressources` (FR) / `/resources` (EN), via `articleHref()`
  dans `src/lib/routes.ts`.

## Méthodologie — Big 5 (They Ask You Answer, Marcus Sheridan)

Chaque article répond à une vraie question à forte intention commerciale
posée par un investisseur français détenant des actions ou ETF étrangers.
Les 5 axes prioritaires correspondent exactement aux valeurs de
`ArticleCategory` :

1. **cost** (Coût & prix) — combien coûte réellement une récupération, une
   prestation, ou l'inaction.
2. **problems** (Problèmes & risques) — ce qui peut mal tourner : rejets,
   pièges administratifs, délais dépassés, angles morts méconnus.
3. **comparisons** (Comparaisons) — X vs Y, chiffré à partir des données du
   site, sans favoriser artificiellement une option.
4. **reviews** (Avis & retours) — prise de position assumée, y compris
   contre une pratique répandue (PEA, courtier, produit financier), sans
   jamais inventer de témoignage ou d'avis client.
5. **best** (Classements) — meilleure option par profil ou situation,
   toujours généré depuis `@/data/countries` ou `@/config/pricing`, jamais
   recopié à la main.

Répartition au 2026-11-15 : cost (4), problems (11), comparisons (6),
reviews (1), best (4) — 26 articles au total sur cette branche (4 autres
articles attendent dans les PR #8 à #11, non fusionnées). La catégorie **reviews**
(1 seul article, `pea-vs-cto-foreign-dividends`) reste le déséquilibre le
plus net à corriger en priorité dans les prochains runs — deux idées
`reviews` ont été ajoutées au backlog ci-dessous pour ça.

## Garde-fous anti-fabrication (rappel — détail complet dans CONVENTIONS.md §5)

- **Aucun taux, délai ou tarif recopié à la main.** Toujours importer
  `@/data/countries` (taux, délais de prescription, formulaires) et
  `@/config/pricing` (commission, frais fixes). Utiliser les fonctions
  exposées (`treatyRateFor`, `recoveryGap`, `solDeadline`,
  `computeCommission`) plutôt que des constantes littérales.
- **Toute règle fiscale/légale non couverte par ces deux fichiers** (mécanique
  d'un dispositif français, procédure administrative, jurisprudence, actualité
  réglementaire) doit être vérifiée par recherche web au moment de la
  rédaction — les seuils et pratiques changent. Ne jamais présenter une
  information non vérifiée comme un fait établi ; utiliser une formulation
  prudente (« en règle générale », « à confirmer selon votre cas ») quand la
  source est incertaine, à l'image des champs `verify` de `countries.ts`.
- **Jamais inventer** : raison sociale, forme juridique, agrément ORIAS/RCS,
  IBAN, nom ou bio de membre d'équipe réel, témoignage client, logo
  partenaire, certification (ISO, SOC 2), chiffre de traction (« X clients »,
  « Y € récupérés »). Utiliser le placeholder `[… À COMPLÉTER]` si une
  information manque — jamais une valeur plausible inventée.
- **Identité légale verrouillée** (vérifiée dans `legalNotice.tsx` — ne pas
  se fier à `about.tsx` ni au footer commun, non synchronisés au
  2026-08-02) : société éditrice **EXP Capital**, SASU au capital de
  1 000 €, RCS Versailles n° 987 986 247, ORIAS n° 25005915, siège 25 bis
  rue de la Côte, 78220 Viroflay, directeur de publication Alexandre
  Pollet. Ne jamais réutiliser l'identité d'un autre site du groupe.
- **Mode de rémunération réel** : commission au succès uniquement (no win,
  no fee), barème dégressif marginal par tranche (`PRICING.successFeeTiers`),
  plancher et plafond définis dans `@/config/pricing`. Jamais de frais
  d'ouverture de dossier. Ne jamais présenter le service comme du conseil
  fiscal personnalisé réglementé (disclaimer AMF déjà en place sur le site).
- **FiscalPlace = démarches administratives et fiscales, pas de conseil en
  investissement.** Aucune phrase ne doit pouvoir être lue comme une
  recommandation d'investissement (choix d'actions, de courtier au sens
  commercial, de pays où investir pour rendement).
- Avant de rendre la main : `npx tsc --noEmit`, puis `eslint` scopé aux
  fichiers touchés. Ne pas lancer `npm run build` sauf vérification manuelle
  ponctuelle (coûteux) — le typecheck + lint scopé suffit en routine.
  Vérifier visuellement au moins une des pages nouvellement créées via le
  serveur de dev si le Browser pane le permet dans la session.

## Backlog priorisé (prochains runs — à retirer une fois traité, sauf actualité plus pertinente)

1. **[comparisons]** Assurance-vie luxembourgeoise vs compte-titres direct :
   qui absorbe la retenue à la source sur les unités de compte étrangères —
   vérifier le mécanisme réel de récupération par l'assureur avant d'écrire.
2. **[best]** Meilleurs courtiers pour la retenue à la source sur dividendes
   étrangers en 2026 — rester factuel et neutre (grilles tarifaires
   publiques uniquement), ne jamais dénigrer un courtier nommé sans source
   publique vérifiable.
3. **[cost]** Succession et dividendes étrangers non réclamés : que
   deviennent les trop-perçus d'un défunt actionnaire — sujet sensible,
   vérifier les règles de transmission du droit à réclamation avant
   rédaction, ton sobre.
4. **[comparisons]** Courtier français (avec IFU) vs courtier étranger
   (Interactive Brokers, DEGIRO, Trade Republic) : qui simplifie vraiment
   la déclaration de vos dividendes étrangers — angle IFU/absence d'IFU,
   distinct de `broker-tax-handling-compared` qui traite des pratiques de
   retenue, pas de la déclaration.
5. **[best]** Dividendes trimestriels vs annuels par pays : où le suivi
   manuel devient intenable — angle multi-versements/multi-échéances,
   complémentaire à `sol-ranking-by-country`.
6. **[reviews]** Idée reçue « les actions américaines ne valent pas le coup
   à cause de la retenue à la source » : démonter le raisonnement avec le
   calcul complet (taux conventionnel + récupération), sans jamais
   recommander un choix d'allocation — vérifier qu'aucune formulation ne
   puisse se lire comme un conseil en investissement avant publication.
7. **[reviews]** Le « service de récupération automatique » que certains
   courtiers annoncent : ce qu'il couvre vraiment (relief-at-source, c'est-
   à-dire éviter la sur-retenue dès le départ) et ce qu'il ne couvre jamais
   (un trop-perçu déjà prélevé par le passé) — prise de position contre
   l'idée que ce service rendrait une démarche de réclamation superflue,
   distinct de `fiscalplace-vs-broker` et `broker-tax-handling-compared`
   qui restent factuels/comparatifs plutôt que pris de position.
8. **[problems]** Changement de courtier ou transfert de titres en cours
   d'année : ce qui arrive à un dossier de retenue à la source pas encore
   réclamé — vérifier si un transfert de titres affecte la preuve de
   détention exigée par l'administration étrangère avant rédaction.

## Historique des runs

- **2026-11-15 — session manuelle (hors routine), 4ᵉ sujet : réduction à la source ou remboursement.**
  Sujet hors backlog (aucun item retiré ; l'item 7 `reviews` sur le
  « service de récupération automatique » des courtiers reste distinct :
  prise de position, alors que cet article est un comparatif pays par
  pays). Article créé : `relief-at-source-vs-refund` (catégorie
  `comparisons`, slug FR
  `reduction-a-la-source-ou-remboursement-dividendes-etrangers`). Bloc
  « En bref », tableau des deux voies, tableau des 19 pays (voie
  préventive, document, gain en points lu dans `countries.ts`,
  contrainte), arbre de décision en 5 vérifications, exemple Portugal
  (Modelo 21-RFI contre 22-RFI), erreurs fréquentes, FAQ (8 questions),
  liste de sources, CTA `simulator` et lien vers
  `/services/relief-at-source` dans le corps du texte. Liens entrants
  ajoutés (une phrase, FR + EN) dans `broker-wont-tell-you` et
  `fiscalplace-vs-broker`. Vérifications web du jour sur les pages des
  administrations (IRS, ARC, Revenue, AT portugaise, Skatteetaten, NTA,
  ATO, Agenzia delle Entrate, Agencia Tributaria, Verohallinto,
  Skatteverket, BMF autrichien, BZSt, Skattestyrelsen, HMRC). **Écarts
  avec le champ `reliefAtSource` de `countries.ts` à trancher par
  l'éditeur, données non modifiées** : Suède (`false`, alors que
  Skatteverket décrit une réduction à la source par l'agent payeur),
  Belgique (`false`, alors que le formulaire 276 Div.-Aut. comporte un
  cadre de réduction à la source), Autriche (`false`, le ministère
  encadre un dégrèvement à la source par la société distributrice),
  Royaume-Uni et France (`true`, sans objet pour un résident de France) ;
  libellé autrichien `ZS-RD1` alors que le ministère nomme la demande
  en ligne `ZS-RD-DIAG`. Détail dans
  `docs/validation-articles-2026-11-14.md`, section 4. `tsc`, `eslint`
  et `npm run build` OK.

- **2026-11-14 — session manuelle (hors routine), 3ᵉ sujet : guide procédural Suisse.**
  Sujet hors backlog (aucun item à retirer) : récupérer l'impôt anticipé
  suisse pas à pas. Article créé : `swiss-withholding-tax-form-83`
  (catégorie `problems`, slug FR
  `impot-anticipe-suisse-35-recuperer-formulaire-83`). Bloc « En bref »,
  exemple chiffré en francs suisses (taux lus dans `countries.ts`), tableau
  des pièces, pas-à-pas en 7 étapes, calendrier généré par `solDeadline()`,
  erreurs fréquentes, FAQ (7 questions), liste de sources, CTA `simulator`
  et lien vers `/guide` dans le corps du texte. Vérifications web du jour :
  AFC (pages « Remboursement de l'impôt anticipé », « France », « Demandes
  à l'étranger »), BOFiP BOI-INT-CVB-CHE-10-20-30 § 190 à 220 et
  BOI-FORM-000075 (modèle du formulaire 83 et directives), Conseil d'État
  (ArianeWeb, décision n° 491270 du 2 juin 2025). **Trois écarts avec
  `countries.ts` (fiche Suisse) à trancher par l'éditeur, données non
  modifiées ici** : (1) « dépôt en ligne obligatoire courant 2025 » non
  confirmé : pour la France, l'AFC ne publie que le formulaire 83 à
  imprimer et faire attester (`onlineFiling: true` affiche « En ligne »
  dans `forms-by-country`) ; (2) « trois demandes maximum par an » : l'AFC
  indique une seule demande par année en règle générale (art. 64 al. 2
  OIA) ; (3) `docsRequired` parle d'une « attestation de résidence » comme
  d'une pièce séparée, alors qu'elle est apposée sur le formulaire 83
  lui-même. La même affirmation « en ligne » figure dans
  `best-countries-french-resident`, `cost-of-recovery`,
  `rejection-reasons`, `sol-ranking-by-country` et
  `residence-certificate-form-5000` (non modifiés). Maillage : liens
  sortants vers `year-end-2026-refund-deadlines`,
  `residence-certificate-form-5000`, `rejection-reasons`,
  `diy-vs-delegate`, `forms-by-country`, fiche Suisse, `simulator`,
  `pricing`, `guide` ; lien entrant ajouté dans `forms-by-country` (une
  phrase, FR + EN) ; la fiche Suisse lie l'article automatiquement
  (`relatedCountries`). `npx tsc --noEmit`, `eslint` scopé et
  `npm run build` propres. Points à faire relire :
  `docs/validation-articles-2026-11-14.md`.
- **2026-11-14 — session manuelle (hors routine), 2ᵉ sujet d'échéance de fin d'année.**
  Sujet hors backlog (aucun item à retirer) : les années de dividendes qui
  cessent d'être réclamables au 31 décembre 2026, pays par pays. Article
  créé : `year-end-2026-refund-deadlines` (catégorie `best`, slug FR
  `dividendes-etrangers-delais-reclamation-31-decembre-2026`), complément
  daté de `sol-ranking-by-country` (classement intemporel) et de
  `missed-deadline` (après l'expiration). Trois tableaux générés par
  `solDeadline()` / `recoveryGap()` (cohortes qui se ferment fin 2026 ;
  matrice année de versement × pays ; pays à date anniversaire), tableau
  « envoi ou réception », exemple chiffré suisse avec `computeCommission()`,
  checklist en 6 étapes « avant le 15 décembre », FAQ (7 questions), CTA
  `solCalculator`, bloc « En bref », liste de sources. Vérifications web du
  jour sur les pages officielles : ARC (réception du NR7-R, délai compté
  depuis l'année de versement de l'impôt à l'ARC), AFC suisse (demande
  « présentée » dans les 3 ans), Skatteverket et Vero (demande reçue /
  parvenue), AEAT (4 ans depuis la fin de la période de déclaration de la
  retenue), § 50c EStG, Skatteetaten, BMF autrichien, SPF Finances, et
  Skattestyrelsen. **Deux écarts avec `countries.ts` à traiter par
  l'éditeur (données non modifiées ici)** : (1) Danemark : l'administration
  danoise indique désormais 5 ans à compter du prélèvement (Cour suprême,
  juin 2026) alors que la donnée est à 3 ans `verify` ; (2) Espagne : le
  décompte officiel part de la fin de la période de déclaration de la
  retenue, donc la règle « fin d'année civile » de la donnée est une
  approximation (la date réelle peut tomber avant le 31 décembre).
  Maillage : liens sortants vers `sol-ranking-by-country`,
  `missed-deadline`, `w8ben-2023-expiry-renewal`,
  `residence-certificate-form-5000`, `forms-by-country`,
  `rejection-reasons` ; liens entrants ajoutés depuis
  `sol-ranking-by-country` et `missed-deadline` (une phrase chacun, FR +
  EN). `npx tsc --noEmit`, `eslint` scopé et `npm run build` propres.
  Points à faire relire : `docs/validation-articles-2026-11-14.md`.
  Article à revoir début janvier 2027 (compte à rebours et cohortes datés).
- **2026-11-14 — session manuelle (hors routine), sujet d'échéance de fin d'année.**
  Sujet hors backlog (aucun item à retirer) : les W-8BEN signés en 2023
  expirent le 31 décembre 2026. Article créé : `w8ben-2023-expiry-renewal`
  (catégorie `problems`, slug FR
  `w-8ben-signe-en-2023-expire-31-decembre-2026`), complément daté de
  `w8ben-explained` (règle générale) : tableau année de signature →
  expiration, coût chiffré de l'oubli, renouvellement en 5 étapes sans nom
  de courtier ni description d'interface, FAQ (7 questions), CTA
  `w8benChecker`, bloc « En bref », liste de sources. Vérifications web du
  jour : instructions IRS du W-8BEN (rév. 10/2021, toujours en vigueur ;
  « last day of the third succeeding calendar year », 30 jours en cas de
  changement de situation) ; Treas. Reg. § 1.1441-1(e)(4)(ii) — la validité
  illimitée (certificat + pièce justificative à 30 jours d'intervalle)
  **exclut la partie « demande de convention »**, donc le taux
  conventionnel se périme toujours au bout de 3 années civiles, et le
  numéro fiscal (ligne 5 ou 6a) n'allonge rien ; instructions IRS pour les
  demandeurs de W-8 (rév. 06/2022 : règles de présomption, 30 % non
  réductible sans formulaire valable) ; Treas. Reg. § 1.1461-2(a)
  (régularisation facultative par le payeur avant l'échéance du 1042-S) et
  instructions 1042-S (15 mars). Taux et délai US lus dans
  `@/data/countries` ; règles de validité = constantes nommées. Titre ≤ 55
  caractères et description ≤ 155 (nouvelle cible SEO). Maillage : liens
  sortants vers `w8ben-explained`, `w8ben-vs-w8bene-vs-w9`,
  `residence-certificate-form-5000`, `nothing-to-recover`,
  `true-cost-of-doing-nothing` (4 d'entre eux n'avaient aucun lien
  entrant) ; liens entrants ajoutés depuis `w8ben-explained` et
  `w8ben-vs-w8bene-vs-w9` (une phrase chacun, FR + EN). `npx tsc --noEmit`,
  `eslint` scopé et `npm run build` propres. Points à faire relire :
  `docs/validation-articles-2026-11-14.md`. Article à revoir début janvier
  2027 (le tableau « situation au 14 novembre 2026 » est daté). Sujet
  voisin prévu juste après : calendrier des prescriptions au 31/12/2026.
- **2026-08-21 — run automatique, sujet du backlog.**
  Veille sur l'actualité fiscale/réglementaire (retenue à la source,
  conventions, W-8BEN, formulaires 5000/5001) : la seule actualité 2026
  identifiée (retenue à la source « conservatoire » sur les dividendes de
  source française versés à des non-résidents, CGI art. 119 bis A II,
  applicable depuis le 1er janvier 2026) concerne à nouveau le sens inverse
  du métier de FiscalPlace, comme déjà noté au run du 2026-08-14 — écartée
  pour la même raison. Recherche ciblée sur d'éventuelles nouvelles versions
  des formulaires W-8BEN/5000/5001 : rien de daté 2026 (révision IRS
  toujours celle d'octobre 2021 pour le W-8BEN individuel). Sujet retenu
  dans le backlog (ancien item 1) : REIT américains et le piège FIRPTA.
  Recherches de vérification (IRS FIRPTA withholding, 26 U.S. Code §897(h)
  et §897(k) sur Cornell LII, résumé PATH Act 2015) : mécanisme confirmé —
  les dividendes ordinaires d'un REIT sont un revenu FDAP classique (30 %
  statutaire / 15 % conventionnel via W-8BEN), mais une distribution de
  plus-value liée à la vente d'un bien immobilier sous-jacent est requalifiée
  en gain FIRPTA (§897), retenue à 21 % (§1445(e)(6)) et non réductible par
  convention — **sauf** exception pour les REIT cotés (§897(k)) : si
  l'actionnaire n'a détenu à aucun moment plus de 10 % d'une catégorie
  d'actions durant les 12 mois précédant le versement (seuil relevé de 5 %
  à 10 % par le PATH Act 2015, confirmé toujours en vigueur), la distribution
  redevient un dividende ordinaire traité normalement. Angle **problems**
  retenu : contrairement au backlog initial qui présentait ce piège comme
  non réductible « même pour un petit porteur », la vérification montre que
  l'exception des 10 % protège en pratique la quasi-totalité des
  particuliers détenant un REIT coté via un courtier — le vrai risque
  concerne les REIT non cotés ou une position exceptionnellement concentrée,
  distinction absente de la plupart des articles trouvés en recherche et
  donc angle mort méconnu pertinent. Article explicitement cadré comme hors
  périmètre du service FiscalPlace dans le cas FIRPTA réel (déclaration de
  revenus américaine réelle, pas une réclamation de trop-perçu). Article
  créé : `us-reit-firpta-trap` (catégorie `problems`) — distinct des
  mentions de REIT britanniques (PID) dans `broker-wont-tell-you`,
  `nothing-to-recover` et `best-countries-french-resident` (pays et
  mécanisme différents, citées en renfort sans être modifiées). Backlog :
  item traité retiré, 8 entrées restantes (seuil minimum respecté, comme au
  run du 2026-08-08). Vérifications : dépôt confirmé à jour avec
  `origin/main` (fast-forward automatique, `a51d23f` → `7899b87`, 11
  commits), branche créée directement depuis `main` à jour (pas de PR
  parente ouverte à empiler au moment de ce run). `npx tsc --noEmit` propre,
  `eslint` scopé aux fichiers touchés propre (1 warning corrigé : constante
  de slug inutilisée). Rendu vérifié en navigateur (serveur de dev local) :
  FR et EN, page article et hub `/ressources` (article bien classé en tête
  de la section « Problèmes & risques », désormais 9 articles), aucune
  erreur console. Chiffres (30 %, 15 %, 21 %, 10 %) lus dynamiquement depuis
  `@/data/countries` (`US.statutoryRate`, `treatyRateFor`) pour les deux
  premiers ; les constantes FIRPTA (21 % de retenue légale, seuil de
  détention de 10 %) sont des faits de droit fiscal américain vérifiés par
  recherche web (non présents dans `countries.ts`, qui ne couvre que les
  paramètres propres à chaque pays pour un résident français) — même
  traitement que la section 871(m) dans l'article ETF synthétique du
  2026-08-14. PR : https://github.com/rempartfinancier/fiscalplace/pull/7.
- **2026-08-14 — run automatique, sujet du backlog.**
  Veille sur l'actualité fiscale/réglementaire (retenue à la source,
  conventions, W-8BEN, formulaires 5000/5001) : la seule actualité
  significative trouvée (nouvelle retenue systématique française sur les
  dividendes de source française versés à des non-résidents de certains
  pays sous CGI art. 119 bis A, II, applicable depuis le 1er janvier 2026)
  concerne le sens inverse du métier de FiscalPlace — des non-résidents sur
  des dividendes français, pas des résidents français sur des dividendes
  étrangers — donc écartée comme non pertinente pour l'audience du site.
  Sujet retenu dans le backlog (ancien item 7) : ETF à réplication
  synthétique vs physique. Recherches de vérification (justETF, Invesco, Amundi ETF, Bogleheads) :
  mécanisme confirmé — un ETF synthétique (swap adossé à un indice large et
  liquide) peut éviter la retenue américaine sur dividendes grâce à
  l'exemption de la section 871(m) de l'Internal Revenue Code (HIRE Act
  2010), alors qu'un ETF physique la subit au niveau du fonds. Angle
  **problems** : le décalage de performance de ~0,20-0,25 point/an que ni
  le TER ni le relevé personnel n'expliquent, avec le vrai coût de la
  contrepartie (commission de swap, risque de contrepartie encadré UCITS)
  et un rappel explicite qu'aucun des deux cas n'est un dossier
  récupérable pour un particulier. Distinct de `etf-domicile-ireland-vs-us`
  (qui traite du domicile, pas du mode de réplication) — cité en renfort
  sans être modifié. Article créé : `etf-synthetic-vs-physical-replication`
  (catégorie `problems`). Backlog : item traité retiré ; deux nouvelles
  idées `reviews` ajoutées pour continuer à réduire le déséquilibre de
  cette catégorie (toujours 1 seul article publié) ; total à 9 entrées.
  Vérifications : dépôt confirmé à jour avec `origin/main` (`git fetch`
  initialement en échec réseau transitoire, réussi au second essai ;
  aucun retard une fois reconnecté), branche créée depuis
  `content/faster-directive-2026-08-08` (PR #2 encore ouverte, elle-même
  construite sur PR #1 encore ouverte) pour disposer du calendrier et du
  registre d'articles à jour et éviter tout doublon — ni PR #1 ni PR #2
  modifiées. `npx tsc --noEmit` propre, `eslint` scopé propre (1 import
  inutilisé corrigé), rendu vérifié en navigateur (FR + EN, page article +
  hub `/ressources`, article bien classé en tête de la section
  « Problèmes & risques »), aucune erreur console, chiffres (15 %, 30 %)
  lus dynamiquement depuis `@/data/countries` (`US.statutoryRate`), pas de
  valeur nouvelle ajoutée à la base de données. PR :
  https://github.com/rempartfinancier/fiscalplace/pull/3 (empilée sur PR #2).
- **2026-08-08 — run automatique, sujet d'actualité (hors backlog).**
  Veille sur l'actualité fiscale/réglementaire (retenue à la source,
  conventions, W-8BEN, formulaires 5000/5001) : sujet retenu, la directive
  européenne FASTER (UE 2025/50, adoptée le 10 décembre 2024, application au
  1er janvier 2030) — vérifiée par recherche web croisée (EUR-Lex, Conseil de
  l'UE, alertes EY/Deloitte/PwC/BDO) avant rédaction. Angle **problems** :
  démonter l'idée reçue qu'une réforme à quatre ans changerait quoi que ce
  soit aux délais de prescription en cours — pas de doublon avec
  `missed-deadline` (que faire une fois prescrit) ni `sol-ranking-by-country`
  (classement des délais), les deux étant cités en renfort. Article créé :
  `faster-directive-eu-withholding-tax`. Backlog inchangé (le sujet traité ne
  venait pas de la liste, qui reste donc à 8 entrées, seuil minimum
  respecté). Vérifications : dépôt confirmé à jour avec `origin/main`
  (fast-forward automatique, `4cee563` → `a51d23f`), branche créée depuis
  `content/seo-batch-1-2026-08-02` (PR #1 encore ouverte au moment de ce run)
  pour disposer de ce calendrier et du registre d'articles à jour et éviter
  tout doublon — PR #1 non modifiée, ce fichier de calendrier a servi de base
  puis a été mis à jour ici avec la nouvelle entrée. `npx tsc --noEmit`
  propre, `eslint` scopé propre (1 import inutilisé corrigé), rendu vérifié
  en navigateur (FR + EN, page article + hub `/ressources`), aucune erreur
  console, chiffres de l'exemple chiffré (Allemagne, 4 000 € bruts)
  recalculés dynamiquement depuis `@/data/countries`.
- **2026-08-02 — session initiale (rédaction manuelle, hors routine).**
  Exploration de l'architecture, verrouillage du contexte légal, analyse de
  gaps (8 angles identifiés), rédaction de 3 articles :
  `pea-vs-cto-foreign-dividends` (reviews), `residence-certificate-form-5000`
  (problems), `true-cost-of-doing-nothing` (cost). Vérifications : Node.js
  installé sur cette machine (absent au départ), `npm install`,
  `npx tsc --noEmit` propre, `eslint` propre (1 import inutilisé corrigé),
  `npm run build` réussi (177 pages statiques), contenu HTML généré vérifié
  ligne à ligne pour les 6 pages (FR/EN) créées. Vérification visuelle en
  navigateur non aboutie dans cette session (blocage du Browser pane sur un
  contrôle de policy, indépendant du contenu — build statique vérifié
  directement à la place). PR ouverte, tâche planifiée bihebdomadaire créée.
