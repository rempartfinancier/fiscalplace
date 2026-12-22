import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref } from "@/lib/routes";
import { getCountryById, recoveryGap, treatyRateFor } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS / COST — Italian dividends: 26% withheld, 15% owed by a French
 * resident. Rates and deadlines come from @/data/countries, fees from
 * @/config/pricing. Procedural details (Pescara centre, documents) are worded
 * cautiously: check the Agenzia delle Entrate pages before filing.
 */

const ita = getCountryById("IT")!;
const eur = (n: number, l: Locale) => formatCurrency(n, l, "EUR", 0);
const eur2 = (n: number, l: Locale) => formatCurrency(n, l, "EUR", 2);
const pct = (r: number, l: Locale) => formatPercent(r, l, 3);

const treaty = treatyRateFor(ita, "FR");
const gap = recoveryGap(ita, "FR");

const GROSS = 1_000;
const withheld = GROSS * ita.statutoryRate;
const owed = GROSS * treaty;
const back = GROSS * gap;

/* Four years of Italian dividends, 5,000 EUR gross per year. */
const YEARLY = 5_000;
const YEARS = 4;
const totalBack = YEARLY * YEARS * gap;
const fee = computeCommission(totalBack);

const SLUG = {
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  diy: { fr: "faire-soi-meme-vs-deleguer-remboursement", en: "diy-vs-delegating-your-refund-claim" },
  sol: { fr: "classement-delais-prescription-par-pays", en: "statute-of-limitations-ranking-by-country" },
  cert: { fr: "certificat-residence-fiscale-formulaire-5000", en: "tax-residence-certificate-form-5000" },
  reject: { fr: "7-raisons-rejet-demande-remboursement", en: "7-reasons-withholding-refund-claims-get-rejected" },
  forms: { fr: "formulaires-remboursement-par-pays", en: "refund-forms-by-country" },
  relief: {
    fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
    en: "relief-at-source-vs-refund-foreign-dividends",
  },
  broker: {
    fr: "traitement-fiscal-par-courtier-compare",
    en: "broker-tax-handling-compared",
  },
  missed: { fr: "delai-de-prescription-depasse-que-faire", en: "missed-the-statute-of-limitations-what-now" },
  best: { fr: "meilleurs-pays-recuperation-resident-francais", en: "best-countries-for-recovery-french-resident" },
  deadline: {
    fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
    en: "foreign-dividends-refund-deadlines-31-december-2026",
  },
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `L'Italie retient ${pct(ita.statutoryRate, "fr")} sur les dividendes de ses sociétés (ENI, Enel, Intesa Sanpaolo, Generali, par exemple ; attention, Stellantis, de droit néerlandais, relève des Pays-Bas). La convention franco-italienne n'en laisse dus que ${pct(treaty, "fr")} : ${pct(gap, "fr")} du brut peuvent être réclamés, par dossier papier, au centre opérationnel de Pescara. Le délai est de 48 mois à compter de chaque prélèvement, et l'instruction est la plus lente de notre panel : plusieurs années d'attente sont fréquentes. Cela vaut la peine pour un portefeuille avec plusieurs lignes italiennes et plusieurs années ; pas pour un dividende isolé de quelques dizaines d'euros.`,
  },
  {
    type: "p",
    text: `Vous avez acheté du Generali pour le rendement, ou de l'Enel parce que le dividende est régulier. À chaque versement, 26 % partent chez le fisc italien avant que vous ne voyiez la somme. Vous vous dites que c'est la règle du jeu. Elle l'est à moitié : la convention fiscale prévoit un taux plus bas pour un résident français, et la différence reste là, à Rome, tant que personne ne la réclame.`,
  },
  {
    type: "p",
    text: `Cet article répond à la question que se posent les détenteurs de valeurs italiennes : combien puis-je récupérer, au bout de combien de temps, avec quel dossier, et pour quel coût réel ? Il explique aussi pourquoi l'Italie est le pays où l'on perd le plus souvent patience, et dans quels cas il vaut mieux ne pas se lancer. Les chiffres viennent de notre base de données pays, relue le ${ita.lastReviewed}. Ils sont indicatifs et ne remplacent ni les pages de l'Agenzia delle Entrate ni l'avis d'un professionnel pour votre situation.`,
  },

  { type: "h2", text: `Combien l'Italie retient-elle sur vos dividendes, et combien devez-vous vraiment ?` },
  {
    type: "p",
    text: `Le taux de retenue appliqué aux non-résidents sur les dividendes est de ${pct(ita.statutoryRate, "fr")}. La convention entre la France et l'Italie le plafonne à ${pct(treaty, "fr")} pour un particulier français détenant des actions en portefeuille. L'écart est de ${pct(gap, "fr")} du dividende brut : c'est le trop-perçu que vous pouvez réclamer.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Retenue italienne (${pct(ita.statutoryRate, "fr")})`,
    withheldAmount: eur2(withheld, "fr"),
    owedLabel: `Montant dû selon la convention (${pct(treaty, "fr")})`,
    owedAmount: eur2(owed, "fr"),
    treatyRef: `Convention France-Italie`,
    recoverLabel: `Trop-perçu récupérable`,
    recoverAmount: eur2(back, "fr"),
    footnote: `Exemple illustratif sur un dividende brut de ${eur(GROSS, "fr")}. Les ${eur2(owed, "fr")} correspondant au taux conventionnel s'imputent en France dans les conditions prévues par la convention ; seul l'excédent de ${pct(gap, "fr")} reste à réclamer en Italie.`,
  },
  {
    type: "p",
    text: `Ces ${eur2(back, "fr")} pour 1 000 € paraissent modestes. Ils ne le sont pas sur un portefeuille : une valeur qui verse 3 % de rendement sur 50 000 € investis génère 1 500 € de dividendes bruts par an, soit environ ${eur2(1500 * gap, "fr")} de trop-perçu annuel. Sur quatre ans, cela dépasse les ${eur(1500 * gap * 4, "fr")}.`,
  },

  { type: "h2", text: `Pourquoi mon courtier applique-t-il 26 % alors que j'ai droit à 15 % ?` },
  {
    type: "p",
    text: `Notre base de données signale que le taux réduit à la source existe en théorie via le dépositaire, mais qu'il reste rarement accessible à un particulier qui passe par un courtier en ligne. Dans la pratique, le courtier retient ${pct(ita.statutoryRate, "fr")} et ne vous propose aucune démarche. La récupération a posteriori est donc la voie usuelle.`,
  },
  {
    type: "p",
    text: `Ce n'est pas anormal : le courtier applique ce que le pays source exige par défaut. L'anormal serait de ne jamais l'apprendre. Nous comparons le traitement fiscal de plusieurs courtiers dans [notre comparatif par courtier](${articleHref("fr", SLUG.broker.fr)}) et expliquons la différence entre réduction à la source et remboursement dans [cet article](${articleHref("fr", SLUG.relief.fr)}).`,
  },

  { type: "h2", text: `Quel délai pour réclamer en Italie ?` },
  {
    type: "p",
    text: `Quarante-huit mois, soit ${ita.sol.years} ans, à compter de la date à laquelle la retenue a été opérée, en règle générale (article 38 du décret présidentiel n° 602 de 1973, auquel renvoient les instructions des formulaires de remboursement). La différence avec l'Allemagne ou l'Espagne tient au point de départ : ici, chaque ligne de dividende a sa propre date limite. Un dividende prélevé en juin 2023 se prescrit en juin 2027 ; celui de novembre 2023, en novembre 2027.`,
  },
  {
    type: "table",
    caption: `Échéances indicatives pour les dividendes italiens (48 mois à compter du prélèvement)`,
    headers: [`Date du prélèvement`, `Dernière date indicative`, `Situation au 21 décembre 2026`],
    rows: [
      [`Décembre 2022`, `Décembre 2026`, `Seules les retenues des derniers jours de décembre 2022 sont encore ouvertes, pour quelques jours`],
      [`Mai 2023`, `Mai 2027`, `Il reste cinq mois`],
      [`Mai 2024`, `Mai 2028`, `Il reste dix-sept mois`],
      [`Mai 2025`, `Mai 2029`, `Il reste plus de deux ans`],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Chaque versement a son propre compte à rebours`,
    text: `Ne raisonnez pas par année civile, comme pour l'Allemagne. En Italie, les dividendes prélevés au printemps 2023 s'éteignent avant ceux de l'automne 2023. Une demande déposée tardivement sauve les lignes récentes et perd les plus anciennes. Vérifiez la règle exacte auprès de l'administration italienne. [Notre classement des délais](${articleHref("fr", SLUG.sol.fr)}) et [les échéances de fin d'année 2026](${articleHref("fr", SLUG.deadline.fr)}) donnent le panorama.`,
  },
  {
    type: "p",
    text: `Au-delà du délai, il n'existe en règle générale plus de recours : [nous l'expliquons sans détour](${articleHref("fr", SLUG.missed.fr)}).`,
  },

  { type: "h2", text: `Comment se déroule la demande auprès de l'administration italienne ?` },
  {
    type: "p",
    text: `L'autorité compétente est l'Agenzia delle Entrate, par son centre opérationnel de Pescara, seul compétent pour les remboursements fondés sur une convention fiscale demandés par des non-résidents. Le formulaire à utiliser pour les dividendes est le « Modello A », approuvé par une décision de l'Agenzia du 10 juillet 2013 et disponible en italien et en anglais. Il comporte une partie que l'administration fiscale française doit remplir pour attester votre résidence ; cette attestation peut couvrir plusieurs années lorsque la demande porte sur des retenues de plusieurs exercices. Le dossier s'envoie en principe par courrier recommandé ; certaines instructions mentionnent aussi une adresse électronique du centre, mais nous n'avons pas trouvé de confirmation officielle récente d'un dépôt dématérialisé : vérifiez sur le site de l'Agenzia avant l'envoi. Les étapes :`,
  },
  {
    type: "ol",
    items: [
      `**Recenser les dividendes italiens** par date de prélèvement, car chaque ligne a sa propre échéance. Tableau recommandé : date, valeur, montant brut, retenue.`,
      `**Rassembler les justificatifs** : relevés et avis d'opéré mentionnant la retenue de 26 %, ou attestations fiscales du dépositaire.`,
      `**Faire viser le formulaire** par votre service des impôts pour l'attestation de résidence. C'est une pièce qui prend du temps : [voyez notre article sur le formulaire 5000](${articleHref("fr", SLUG.cert.fr)}) et [les formulaires par pays](${articleHref("fr", SLUG.forms.fr)}).`,
      `**Joindre l'attestation de bénéficiaire effectif** des dividendes et, si un tiers dépose pour vous, le mandat de représentation.`,
      `**Envoyer le dossier à Pescara** par un moyen traçable, et conserver une copie complète.`,
      `**Attendre.** C'est l'étape la plus longue, et nous y revenons plus bas.`,
    ],
  },
  {
    type: "p",
    text: `Comme la procédure est papier, la qualité du dossier initial est déterminante : une pièce manquante coûte un aller-retour postal de plusieurs semaines, et chaque aller-retour use un morceau de délai qui court déjà.`,
  },

  { type: "h2", text: `Combien de temps dure l'attente, et les intérêts de retard existent-ils ?` },
  {
    type: "p",
    text: `Notre base décrit l'instruction italienne comme la plus lente du panel : plusieurs années d'attente sont fréquentes. Des intérêts moratoires s'ajoutent aux remboursements tardifs, ce qui atténue l'érosion mais ne la supprime pas. Nous ne pouvons ni promettre ni estimer une date : elle dépend de l'administration, de son stock de dossiers et de la complétude du vôtre.`,
  },
  {
    type: "p",
    text: `C'est la raison pour laquelle l'Italie sépare les investisseurs en deux : ceux pour qui le délai importe peu, et pour qui l'argent récupéré dans trois ans reste de l'argent récupéré, et ceux qui ont besoin de la somme à brève échéance. Aux premiers, nous disons de déposer sans tarder pour ne pas perdre de lignes. Aux seconds, nous disons honnêtement que ce n'est pas une source de liquidité.`,
  },
  {
    type: "table",
    caption: `Allemagne ou Italie : où l'attente pèse-t-elle le plus ?`,
    headers: [`Critère`, `Italie`, `Allemagne`],
    rows: [
      [`Retenue / taux conventionnel`, `${pct(ita.statutoryRate, "fr")} / ${pct(treaty, "fr")}`, `26,375 % / 15 %`],
      [`Écart récupérable`, `${pct(gap, "fr")}`, `11,375 %`],
      [`Point de départ du délai`, `Date de chaque prélèvement`, `Fin de l'année civile du versement`],
      [`Dépôt`, `Papier, centre de Pescara`, `En ligne, portail du BZSt`],
      [`Rapidité d'instruction`, `La plus lente du panel selon notre base`, `Souvent plus de 12 mois`],
    ],
  },

  { type: "h2", text: `Quel est le coût réel : faire soi-même ou déléguer ?` },
  {
    type: "p",
    text: `Prenons un portefeuille qui perçoit ${eur(YEARLY, "fr")} de dividendes italiens bruts par an, sur ${YEARS} ans encore ouverts :`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Trop-perçu sur ${YEARS} ans (${eur(YEARLY * YEARS, "fr")} bruts)`,
    withheldAmount: eur2(totalBack, "fr"),
    owedLabel: `Commission au succès (barème dégressif)`,
    owedAmount: eur2(fee.fee, "fr"),
    treatyRef: `Taux effectif : ${pct(fee.effectiveRate, "fr")}`,
    recoverLabel: `Net perçu si le dossier aboutit`,
    recoverAmount: eur2(fee.net, "fr"),
    footnote: `Exemple illustratif. Commission au succès uniquement : ${eur(PRICING.floorFee, "fr")} minimum par dossier abouti, jamais facturée si rien n'est récupéré, plafonnée à ${eur(PRICING.capFee, "fr")}.`,
  },
  {
    type: "p",
    text: `Le fait de rémunérer au succès a une conséquence particulière en Italie : la commission n'est due qu'à la fin d'une longue attente, et pas avant. Vous ne finançez pas ces années de patience. À l'inverse, si vous déposez seul, vous faites l'avance de votre temps, de l'affranchissement et de la mise en forme du dossier, sans garantie de résultat.`,
  },
  {
    type: "table",
    caption: `Trois façons de procéder pour des dividendes italiens`,
    headers: [`Option`, `Coût pour vous`, `Risque principal`, `Convient surtout à`],
    rows: [
      [`Ne rien faire`, `Le trop-perçu est perdu`, `Perte définitive, ligne après ligne`, `Montants dérisoires`],
      [`Faire soi-même`, `Votre temps et les frais postaux`, `Dossier papier rejeté ou égaré, délais non maîtrisés`, `Une ou deux lignes, à l'aise avec une administration étrangère`],
      [`Déléguer au succès`, `Commission sur le montant récupéré uniquement`, `Commission si le dossier aboutit`, `Plusieurs lignes, plusieurs années, ou plusieurs pays`],
    ],
  },
  {
    type: "p",
    text: `Un dividende italien isolé de 150 € par an représente environ ${eur(150 * gap, "fr")} de trop-perçu : une démarche papier internationale n'a aucun intérêt économique à ce niveau, et notre diagnostic vous le dira. Nous sommes juge et partie, puisque nous vendons ce service ; c'est la raison pour laquelle le diagnostic est gratuit. Le détail des barèmes et des seuils figure dans [notre article sur le coût d'une récupération](${articleHref("fr", SLUG.cost.fr)}) et dans [le comparatif faire soi-même ou déléguer](${articleHref("fr", SLUG.diy.fr)}).`,
  },

  { type: "h2", text: `Et le remboursement des « 11/26 » dont on entend parler ?` },
  {
    type: "p",
    text: `Le droit italien prévoit une autre voie, indépendante de la convention : un actionnaire non résident peut obtenir le remboursement de la retenue à hauteur de 11/26 de son montant, à condition de prouver qu'il a payé un impôt définitif à l'étranger sur les mêmes dividendes. Le calcul aboutit au même résultat économique : 26 % moins 11/26 de 26 %, soit 11 points, laissent 15 % de charge italienne. Les deux voies ne se cumulent pas : on demande l'une ou l'autre pour un même dividende.`,
  },
  {
    type: "p",
    text: `Pour un résident français, la voie conventionnelle est en général la plus simple à justifier, car elle repose sur l'attestation de résidence et non sur la preuve de l'impôt français effectivement payé sur chaque dividende. Les articles qui annoncent « 11 % récupérables » décrivent donc le même écart que celui de cet article, par un autre chemin juridique. Si vous lisez des taux différents, c'est le signe de vérifier la base juridique invoquée avant de déposer.`,
  },

  { type: "h2", text: `Quels sont les pièges les plus fréquents sur un dossier italien ?` },
  {
    type: "ul",
    items: [
      `**Une attestation de résidence qui n'est pas visée**, ou qui ne correspond pas à l'année concernée.`,
      `**Des justificatifs qui ne montrent pas la retenue** : certains relevés indiquent seulement le net versé. Il faut le détail brut, retenue, net.`,
      `**Une confusion de dates** : retenue décomptée à partir de la mauvaise date, d'où une ligne déposée trop tard sans que vous le sachiez.`,
      `**Un dossier regroupé sans contrôle** : une pièce manquante peut bloquer toutes les lignes.`,
      `**L'oubli du suivi** : un envoi postal sans accusé de réception ne prouve pas le dépôt dans le délai.`,
    ],
  },
  {
    type: "p",
    text: `[Nos sept motifs de rejet d'une demande de remboursement](${articleHref("fr", SLUG.reject.fr)}) détaillent ces cas, valables bien au-delà de l'Italie.`,
  },

  { type: "h2", text: `Cela vaut-il la peine si mes actions italiennes sont dans un ETF ?` },
  {
    type: "p",
    text: `Non, ou pas de la même manière. Si vous détenez un ETF qui réplique un indice italien ou européen, la retenue est supportée au niveau du fonds, pas du porteur, et vous n'avez rien à réclamer à titre individuel. [Notre article sur la domiciliation des ETF](${articleHref("fr", "etf-domicile-irlande-ou-etats-unis")}) explique ce mécanisme. Le dossier italien concerne les actions détenues en direct, sur un compte-titres.`,
  },
  {
    type: "p",
    text: `Pour les actions détenues dans un PEA, la question se pose autrement, car l'enveloppe a ses propres règles : voyez [PEA ou compte-titres pour des dividendes étrangers](${articleHref("fr", "pea-ou-compte-titres-dividendes-etrangers")}).`,
  },

  { type: "h2", text: `Faut-il commencer par l'Italie ou par un autre pays ?` },
  {
    type: "p",
    text: `Si vous détenez des valeurs dans plusieurs pays, la priorité va aux échéances les plus proches et aux montants les plus élevés, pas à la facilité. Un dossier italien qui traîne parce qu'il est papier peut être lancé en parallèle, car l'attestation de résidence se réutilise. [Notre classement des pays](${articleHref("fr", SLUG.best.fr)}) permet de hiérarchiser. [La fiche Italie](${countryHref("fr", ita.slug.fr)}) rassemble les données de référence.`,
  },
  {
    type: "p",
    text: `Une réserve : certains pays offrent un gain bien supérieur pour moins d'effort. La Finlande et la Suisse, par exemple, retiennent bien davantage que ce que la convention autorise. Il serait trompeur de vous présenter l'Italie comme la meilleure affaire. C'est une affaire correcte, lente, qui devient intéressante par accumulation.`,
  },

  { type: "h2", text: `Comment décider en dix minutes si le dossier vaut la peine ?` },
  {
    type: "p",
    text: `Inutile de se lancer dans une procédure papier sans avoir fait le calcul. Voici une méthode simple, qui ne demande aucun outil particulier : un relevé fiscal annuel de votre courtier suffit.`,
  },
  {
    type: "ol",
    items: [
      `**Additionnez vos dividendes italiens bruts** sur les quatre dernières années, en vous arrêtant aux prélèvements qui ne sont pas encore prescrits.`,
      `**Multipliez par ${pct(gap, "fr")}.** Vous obtenez le trop-perçu théorique, avant toute commission.`,
      `**Comparez à votre temps.** Pour un dossier papier avec attestation visée, comptez plusieurs heures de travail et un à deux mois d'attente pour le seul certificat. Si le trop-perçu est inférieur à quelques dizaines d'euros, la réponse est probablement non.`,
      `**Regardez les échéances.** Les lignes qui s'éteignent dans les six mois imposent de décider tout de suite ; les autres laissent le temps de préparer le dossier correctement.`,
      `**Regroupez avec les autres pays.** L'attestation de résidence sert pour plusieurs pays ; un dossier italien marginal seul peut devenir rentable s'il s'ajoute à un dossier allemand ou suisse.`,
    ],
  },
  {
    type: "p",
    text: `Cette méthode ne remplace pas notre diagnostic gratuit, qui fait le même calcul avec les barèmes à jour, mais elle vous permet de savoir en dix minutes de quel côté se situe votre cas. Un porteur de ${eur(YEARLY, "fr")} de dividendes italiens bruts par an obtient ${eur2(YEARLY * gap, "fr")} de trop-perçu annuel : l'exercice est vite fait, et le résultat dépend moins de la formule que de ce que vous détenez réellement.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Un cas typique, volontairement prudent`,
    text: `Un épargnant détient quatre valeurs italiennes sur un compte-titres, pour ${eur(YEARLY, "fr")} de dividendes bruts par an. Sur ${YEARS} ans, il peut réclamer ${eur2(totalBack, "fr")}. Après une éventuelle commission au succès de ${eur2(fee.fee, "fr")}, il reste ${eur2(fee.net, "fr")}, perçus au terme d'une attente qui peut durer plusieurs années. Ce n'est ni une fortune ni une broutille : c'est un montant qui justifie un dossier bien fait, et qui ne justifie pas de s'angoisser. Ces chiffres sont des hypothèses de calcul, pas une promesse de résultat.`,
  },
  {
    type: "p",
    text: `Un dernier point, souvent négligé : conservez vos relevés. Les courtiers ne gardent pas toujours en ligne les documents de plus de quelques années, et un dossier italien exige des justificatifs précis de la retenue. Téléchargez dès maintenant les relevés des années encore ouvertes, même si vous ne comptez pas déposer cette année.`,
  },

  {
    type: "p",
    text: `Dernière précision sur le calendrier : si vous hésitez entre déposer maintenant et attendre d'avoir regroupé davantage de pièces, tranchez en faveur du dépôt dès que les lignes les plus anciennes approchent de leur terme. Le risque de perdre définitivement une ligne pèse plus lourd que l'avantage d'un dossier un peu plus élégant. Un second dépôt, pour les lignes plus récentes, reste toujours possible tant qu'elles ne sont pas prescrites, et il bénéficiera du même certificat de résidence si celui-ci est encore valable.`,
  },

  { type: "h2", text: `Vos questions sur les dividendes italiens` },
  {
    type: "faq",
    items: [
      {
        question: `Quel est le taux de retenue sur les dividendes italiens ?`,
        answer: `${pct(ita.statutoryRate, "fr")} par défaut pour un non-résident.`,
      },
      {
        question: `Quel taux me serait applicable en tant que résident français ?`,
        answer: `${pct(treaty, "fr")} selon la convention franco-italienne pour un particulier détenant des actions en portefeuille. L'écart de ${pct(gap, "fr")} est récupérable.`,
      },
      {
        question: `Combien de temps ai-je pour réclamer ?`,
        answer: `48 mois à compter de la date du prélèvement, en règle générale : chaque ligne de dividende a sa propre échéance. Vérifiez la règle exacte auprès de l'administration italienne.`,
      },
      {
        question: `Combien de temps faut-il pour être remboursé ?`,
        answer: `L'instruction italienne est la plus lente de notre panel, avec des attentes de plusieurs années. Des intérêts moratoires s'ajoutent aux remboursements tardifs. Nous ne pouvons garantir aucune date.`,
      },
      {
        question: `Peut-on déposer en ligne ?`,
        answer: `La voie de référence reste l'envoi papier, en recommandé, au centre opérationnel de Pescara. Certaines instructions mentionnent une adresse électronique du centre ; vérifiez sur le site de l'Agenzia delle Entrate le canal accepté au moment de votre dépôt.`,
      },
      {
        question: `Le diagnostic coûte-t-il quelque chose ?`,
        answer: `Non. Il est gratuit et dit si le dossier vaut la peine. La commission n'est due que si de l'argent est récupéré.`,
      },
      {
        question: `Mes dividendes italiens en ETF sont-ils concernés ?`,
        answer: `En général non : la retenue est supportée au niveau du fonds. Le dossier concerne les actions détenues en direct.`,
      },
    ],
  },

  { type: "h2", text: `Que retenir, et que faire maintenant ?` },
  {
    type: "p",
    text: `**Résolution.** Sur chaque dividende italien, ${pct(gap, "fr")} du brut est récupérable, par dossier papier, dans les 48 mois du prélèvement. La somme vaut l'effort dès qu'elle s'accumule sur plusieurs lignes et plusieurs années.`,
  },
  {
    type: "p",
    text: `**Rappel.** Ne rien faire coûte ligne après ligne : chaque mois, un prélèvement de l'automne 2022 ou de l'hiver 2023 s'éteint. Comme l'instruction dure des années, retarder le dépôt n'accélère rien.`,
  },
  {
    type: "p",
    text: `**Étape suivante.** Listez vos dividendes italiens par date de prélèvement, demandez l'attestation de résidence, puis chiffrez le trop-perçu avec notre simulateur. Petit montant : déposez vous-même ou renoncez en connaissance de cause. Montant moyen ou élevé : nous pouvons nous en charger.`,
  },
  {
    type: "p",
    text: `**Notre rôle.** FiscalPlace prépare et dépose les dossiers de récupération, rémunéré uniquement si de l'argent est récupéré. Cet article est informatif, ne constitue pas un conseil fiscal ou en investissement personnalisé, et les taux, formulaires et délais peuvent évoluer : vérifiez-les auprès des sources officielles. Un investissement en actions comporte un risque de perte en capital ; récupérer une retenue n'est pas un placement.`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Chiffrer mon trop-perçu italien`,
    note: `Diagnostic gratuit, sans engagement.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In short`,
    text: `Italy withholds ${pct(ita.statutoryRate, "en")} on dividends from its companies (ENI, Enel, Intesa Sanpaolo, Generali, for example; note that Stellantis, incorporated in the Netherlands, falls under Dutch rules). The France-Italy treaty leaves only ${pct(treaty, "en")} owing: ${pct(gap, "en")} of the gross can be claimed back, by paper file, from the Pescara operations centre. The deadline is 48 months from each withholding, and processing is the slowest in our panel: multi-year waits are common. It is worth it for a portfolio with several Italian holdings over several years; not for a single dividend worth a few dozen euros.`,
  },
  {
    type: "p",
    text: `You bought Generali for the yield, or Enel because the dividend is regular. At each payment, 26% goes to the Italian tax authority before you see the money. You tell yourself that is the rule of the game. It is only half true: the tax treaty provides a lower rate for a French resident, and the difference sits in Rome until someone claims it.`,
  },
  {
    type: "p",
    text: `This article answers the question holders of Italian shares ask: how much can I recover, how long will it take, with which file, and at what real cost? It also explains why Italy is where people most often lose patience, and when it is better not to start. Figures come from our country database, reviewed on ${ita.lastReviewed}. They are indicative and do not replace the Agenzia delle Entrate pages or advice on your own situation.`,
  },

  { type: "h2", text: `How much does Italy withhold on your dividends, and how much do you really owe?` },
  {
    type: "p",
    text: `The withholding rate applied to non-residents on dividends is ${pct(ita.statutoryRate, "en")}. The France-Italy treaty caps it at ${pct(treaty, "en")} for a French individual holding portfolio shares. The ${pct(gap, "en")} gap on the gross dividend is the over-withholding you can claim.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Italian withholding (${pct(ita.statutoryRate, "en")})`,
    withheldAmount: eur2(withheld, "en"),
    owedLabel: `Owed under the treaty (${pct(treaty, "en")})`,
    owedAmount: eur2(owed, "en"),
    treatyRef: `France-Italy treaty`,
    recoverLabel: `Recoverable over-withholding`,
    recoverAmount: eur2(back, "en"),
    footnote: `Illustrative example on a ${eur(GROSS, "en")} gross dividend. The ${eur2(owed, "en")} at the treaty rate is credited in France as the treaty provides; only the ${pct(gap, "en")} excess is to be claimed in Italy.`,
  },
  {
    type: "p",
    text: `These ${eur2(back, "en")} per €1,000 look modest. They are not on a portfolio: a stock yielding 3% on €50,000 invested generates €1,500 of gross dividends a year, about ${eur2(1500 * gap, "en")} of annual over-withholding. Over four years that exceeds ${eur(1500 * gap * 4, "en")}.`,
  },

  { type: "h2", text: `Why does my broker apply 26% when I'm entitled to 15%?` },
  {
    type: "p",
    text: `Our database notes that relief at source exists in theory via the custodian but is rarely available to an individual using an online broker. In practice the broker withholds ${pct(ita.statutoryRate, "en")} and offers no process. The after-the-fact refund is the usual route.`,
  },
  {
    type: "p",
    text: `That is not abnormal: the broker applies what the source country demands by default. What would be abnormal is never being told. We compare brokers in [our broker-by-broker comparison](${articleHref("en", SLUG.broker.en)}) and explain relief at source versus refund in [this article](${articleHref("en", SLUG.relief.en)}).`,
  },

  { type: "h2", text: `What is the deadline to claim in Italy?` },
  {
    type: "p",
    text: `Forty-eight months, i.e. ${ita.sol.years} years, from the date the tax was withheld, as a general rule (article 38 of Presidential Decree no. 602 of 1973, to which the refund form instructions refer). The difference with Germany or Spain is the starting point: here each dividend line has its own deadline. A dividend withheld in June 2023 lapses in June 2027; one from November 2023, in November 2027.`,
  },
  {
    type: "table",
    caption: `Indicative deadlines for Italian dividends (48 months from withholding)`,
    headers: [`Withholding date`, `Indicative last date`, `Situation on 21 December 2026`],
    rows: [
      [`December 2022`, `December 2026`, `Only withholdings from the last days of December 2022 are still open, for a few days`],
      [`May 2023`, `May 2027`, `Five months left`],
      [`May 2024`, `May 2028`, `Seventeen months left`],
      [`May 2025`, `May 2029`, `More than two years left`],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Each payment has its own countdown`,
    text: `Don't reason by calendar year as you would for Germany. In Italy, dividends withheld in spring 2023 lapse before those of autumn 2023. A late claim saves recent lines and loses the oldest. Check the exact rule with the Italian administration. [Our deadline ranking](${articleHref("en", SLUG.sol.en)}) and [year-end 2026 deadlines](${articleHref("en", SLUG.deadline.en)}) give the overview.`,
  },
  {
    type: "p",
    text: `Past the deadline there is generally no recourse: [we explain it plainly](${articleHref("en", SLUG.missed.en)}).`,
  },

  { type: "h2", text: `How does the claim work with the Italian administration?` },
  {
    type: "p",
    text: `The competent authority is the Agenzia delle Entrate, through its Pescara operations centre, which alone handles treaty-based refunds claimed by non-residents. The form for dividends is "Form A" (Modello A), approved by an Agenzia decision of 10 July 2013 and available in Italian and English. It includes a section the French tax administration must complete to certify your residence; that certification can cover several years when the claim relates to withholdings from several years. The file is normally sent by registered post; some instructions also give an email address for the centre, but we found no recent official confirmation of an electronic filing route: check the Agenzia site before sending. The steps:`,
  },
  {
    type: "ol",
    items: [
      `**List your Italian dividends** by withholding date, since each line has its own deadline. Suggested table: date, stock, gross amount, withholding.`,
      `**Gather the evidence**: statements and contract notes showing the 26% withholding, or the custodian's tax certificates.`,
      `**Have the form stamped** by your tax office for the residence certification. It takes time: [see our article on form 5000](${articleHref("en", SLUG.cert.en)}) and [forms by country](${articleHref("en", SLUG.forms.en)}).`,
      `**Attach the beneficial-ownership attestation** for the dividends and, if a third party files for you, the representation mandate.`,
      `**Send the file to Pescara** by a traceable method and keep a full copy.`,
      `**Wait.** This is the longest step, covered below.`,
    ],
  },
  {
    type: "p",
    text: `Because the process is paper-based, initial file quality is decisive: a missing document costs a postal round trip of several weeks, and each round trip eats into a deadline that is already running.`,
  },

  { type: "h2", text: `How long is the wait, and is late-payment interest due?` },
  {
    type: "p",
    text: `Our database describes Italian processing as the slowest in the panel: multi-year waits are common. Statutory interest accrues on late refunds, which softens the erosion without removing it. We can neither promise nor estimate a date: it depends on the administration, its backlog and the completeness of your file.`,
  },
  {
    type: "p",
    text: `This is why Italy splits investors in two: those for whom delay hardly matters and money recovered in three years is still money recovered, and those who need the sum soon. To the first we say file without delay so as not to lose lines. To the second we say honestly this is not a liquidity source.`,
  },
  {
    type: "table",
    caption: `Germany or Italy: where does the wait weigh most?`,
    headers: [`Criterion`, `Italy`, `Germany`],
    rows: [
      [`Withholding / treaty rate`, `${pct(ita.statutoryRate, "en")} / ${pct(treaty, "en")}`, `26.375% / 15%`],
      [`Recoverable gap`, `${pct(gap, "en")}`, `11.375%`],
      [`Deadline starting point`, `Date of each withholding`, `End of the calendar year of payment`],
      [`Filing`, `Paper, Pescara centre`, `Online, BZSt portal`],
      [`Processing speed`, `Slowest in the panel per our database`, `Often over 12 months`],
    ],
  },

  { type: "h2", text: `What is the real cost: do it yourself or delegate?` },
  {
    type: "p",
    text: `Take a portfolio receiving ${eur(YEARLY, "en")} of gross Italian dividends per year, over ${YEARS} years still open:`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Over-withholding over ${YEARS} years (${eur(YEARLY * YEARS, "en")} gross)`,
    withheldAmount: eur2(totalBack, "en"),
    owedLabel: `Success fee (degressive tiers)`,
    owedAmount: eur2(fee.fee, "en"),
    treatyRef: `Effective rate: ${pct(fee.effectiveRate, "en")}`,
    recoverLabel: `Net proceeds if the claim succeeds`,
    recoverAmount: eur2(fee.net, "en"),
    footnote: `Illustrative example. Success fee only: ${eur(PRICING.floorFee, "en")} minimum per successful file, never charged if nothing is recovered, capped at ${eur(PRICING.capFee, "en")}.`,
  },
  {
    type: "p",
    text: `Success-only pricing has a particular consequence in Italy: the fee is due only at the end of a long wait, not before. You don't fund those years of patience. Conversely, filing alone means advancing your time, postage and file preparation with no guarantee of result.`,
  },
  {
    type: "table",
    caption: `Three ways to proceed on Italian dividends`,
    headers: [`Option`, `Cost to you`, `Main risk`, `Best suited to`],
    rows: [
      [`Do nothing`, `The over-withholding is lost`, `Permanent loss, line by line`, `Trivial amounts`],
      [`Do it yourself`, `Your time and postage`, `Paper file rejected or lost, uncontrolled delays`, `One or two lines, comfortable with a foreign administration`],
      [`Delegate on success`, `Commission on the amount recovered only`, `Commission if the claim succeeds`, `Several lines, several years, or several countries`],
    ],
  },
  {
    type: "p",
    text: `A lone Italian dividend of €150 a year yields about ${eur(150 * gap, "en")} of over-withholding: an international paper procedure makes no economic sense at that level, and our diagnostic will say so. We are judge and party, since we sell this service; that is why the diagnostic is free. Full scales and thresholds are in [our article on the cost of recovery](${articleHref("en", SLUG.cost.en)}) and the [DIY versus delegate comparison](${articleHref("en", SLUG.diy.en)}).`,
  },

  { type: "h2", text: `What about the "11/26" refund you may have read about?` },
  {
    type: "p",
    text: `Italian domestic law offers another route, independent of the treaty: a non-resident shareholder can obtain a refund of up to 11/26 of the withholding, provided they prove they paid a final tax abroad on the same dividends. The arithmetic leads to the same economic result: 26% minus 11/26 of 26%, i.e. 11 points, leaves a 15% Italian charge. The two routes do not stack: you claim one or the other for a given dividend.`,
  },
  {
    type: "p",
    text: `For a French resident, the treaty route is generally easier to evidence, because it rests on the residence certificate rather than on proof of French tax actually paid on each dividend. Articles announcing "11% recoverable" therefore describe the same gap as this article, through a different legal path. If you read different rates, it is a sign to check the legal basis being invoked before filing.`,
  },

  { type: "h2", text: `What are the most common pitfalls on an Italian file?` },
  {
    type: "ul",
    items: [
      `**A residence certification that isn't stamped**, or doesn't match the year concerned.`,
      `**Evidence that doesn't show the withholding**: some statements show only the net paid. You need gross, withholding and net.`,
      `**Date confusion**: deadline counted from the wrong date, so a line is filed too late without your knowing.`,
      `**Bundling without checks**: one missing document can block every line.`,
      `**No tracking**: a postal dispatch without acknowledgement doesn't prove filing within the deadline.`,
    ],
  },
  {
    type: "p",
    text: `[Our seven reasons refund claims are rejected](${articleHref("en", SLUG.reject.en)}) go through these cases, valid well beyond Italy.`,
  },

  { type: "h2", text: `Is it worth it if my Italian exposure is through an ETF?` },
  {
    type: "p",
    text: `No, or not in the same way. If you hold an ETF tracking an Italian or European index, withholding is borne at fund level, not by the holder, and you have nothing to claim individually. [Our article on ETF domicile](${articleHref("en", "etf-domicile-ireland-or-united-states")}) explains the mechanism. The Italian file concerns shares held directly in a securities account.`,
  },
  {
    type: "p",
    text: `For shares held in a PEA the question differs, as the wrapper has its own rules: see [PEA or securities account for foreign dividends](${articleHref("en", "pea-vs-brokerage-account-foreign-dividends")}).`,
  },

  { type: "h2", text: `Should I start with Italy or another country?` },
  {
    type: "p",
    text: `If you hold stocks in several countries, priority goes to the nearest deadlines and largest amounts, not to ease. A slow Italian file can be launched in parallel, since the residence certification can be reused. [Our country ranking](${articleHref("en", SLUG.best.en)}) helps you prioritise. [The Italy page](${countryHref("en", ita.slug.en)}) gathers the reference data.`,
  },
  {
    type: "p",
    text: `One caveat: some countries offer a far larger gain for less effort. Finland and Switzerland, for instance, withhold much more than the treaty allows. It would be misleading to present Italy as the best deal. It is a decent, slow deal that becomes worthwhile through accumulation.`,
  },

  { type: "h2", text: `How to decide in ten minutes whether the file is worth it?` },
  {
    type: "p",
    text: `There is no point launching a paper procedure without doing the sums. Here is a simple method needing no special tool: an annual tax statement from your broker is enough.`,
  },
  {
    type: "ol",
    items: [
      `**Add up your gross Italian dividends** over the last four years, stopping at withholdings that have not yet lapsed.`,
      `**Multiply by ${pct(gap, "en")}.** You get the theoretical over-withholding, before any commission.`,
      `**Compare with your time.** For a paper file with a stamped certification, count several hours of work and one to two months of waiting for the certificate alone. If the over-withholding is below a few dozen euros, the answer is probably no.`,
      `**Look at the deadlines.** Lines lapsing within six months require an immediate decision; the others leave time to prepare the file properly.`,
      `**Pool with other countries.** The residence certification serves several countries; a marginal Italian file alone can become worthwhile when added to a German or Swiss one.`,
    ],
  },
  {
    type: "p",
    text: `This method does not replace our free diagnostic, which does the same sum with current scales, but it tells you in ten minutes which side your case falls on. A holder of ${eur(YEARLY, "en")} of gross Italian dividends a year gets ${eur2(YEARLY * gap, "en")} of annual over-withholding: the exercise is quick, and the result depends less on the formula than on what you actually hold.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `A typical, deliberately cautious case`,
    text: `A saver holds four Italian stocks in a securities account, for ${eur(YEARLY, "en")} of gross dividends a year. Over ${YEARS} years they can claim ${eur2(totalBack, "en")}. After a possible success fee of ${eur2(fee.fee, "en")}, ${eur2(fee.net, "en")} remains, received after a wait that may last several years. It is neither a fortune nor a trifle: it justifies a well-prepared file and does not justify anxiety. These figures are calculation assumptions, not a promise of result.`,
  },
  {
    type: "p",
    text: `One last point, often overlooked: keep your statements. Brokers don't always keep documents older than a few years online, and an Italian file requires precise evidence of the withholding. Download the statements for the years still open now, even if you don't plan to file this year.`,
  },
  {
    type: "p",
    text: `A final word on timing: if you are torn between filing now and waiting until you have gathered more documents, decide in favour of filing as soon as the oldest lines approach their deadline. The risk of permanently losing a line outweighs the benefit of a slightly neater file. A second claim for more recent lines remains possible as long as they have not lapsed, and it can rely on the same residence certification if that is still valid.`,
  },

  { type: "h2", text: `Your questions on Italian dividends` },
  {
    type: "faq",
    items: [
      {
        question: `What is the withholding rate on Italian dividends?`,
        answer: `${pct(ita.statutoryRate, "en")} by default for a non-resident.`,
      },
      {
        question: `What rate would apply to me as a French resident?`,
        answer: `${pct(treaty, "en")} under the France-Italy treaty for an individual holding portfolio shares. The ${pct(gap, "en")} gap is recoverable.`,
      },
      {
        question: `How long do I have to claim?`,
        answer: `48 months from the date of withholding, as a general rule: each dividend line has its own deadline. Check the exact rule with the Italian administration.`,
      },
      {
        question: `How long until I'm refunded?`,
        answer: `Italian processing is the slowest in our panel, with waits of several years. Statutory interest accrues on late refunds. We cannot guarantee any date.`,
      },
      {
        question: `Can I file online?`,
        answer: `The reference route remains a paper file sent by registered post to the Pescara operations centre. Some instructions mention an email address for the centre; check the Agenzia delle Entrate site for the channel accepted when you file.`,
      },
      {
        question: `Does the diagnostic cost anything?`,
        answer: `No. It is free and tells you whether the file is worth it. A commission is due only if money is recovered.`,
      },
      {
        question: `Are Italian dividends held through an ETF affected?`,
        answer: `Generally not: withholding is borne at fund level. The file concerns shares held directly.`,
      },
    ],
  },

  { type: "h2", text: `What should you take away, and what next?` },
  {
    type: "p",
    text: `**Resolution.** On each Italian dividend, ${pct(gap, "en")} of the gross is recoverable, by paper file, within 48 months of withholding. The sum is worth the effort once it accumulates across several lines and years.`,
  },
  {
    type: "p",
    text: `**Reminder.** Doing nothing costs line after line: each month, a withholding from autumn 2022 or winter 2023 lapses. Since processing takes years, filing later speeds nothing up.`,
  },
  {
    type: "p",
    text: `**Next step.** List your Italian dividends by withholding date, request your residence certification, then size the over-withholding with our simulator. Small amount: file yourself or give up knowingly. Mid-size or larger: we can take it on.`,
  },
  {
    type: "p",
    text: `**Our role.** FiscalPlace prepares and files recovery claims, paid only if money is recovered. This article is informational, is not personalised tax or investment advice, and rates, forms and deadlines can change: check them with official sources. Investing in shares carries a risk of capital loss; recovering a withholding is not an investment.`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Size my Italian over-withholding`,
    note: `Free diagnostic, no commitment.`,
  },
];

export const italianDividendsRefundPescara: Article = {
  id: "italian-dividends-refund-pescara",
  slug: {
    fr: "dividendes-italiens-recuperer-retenue-26-pourcent-pescara",
    en: "italian-dividends-reclaim-26-percent-withholding-pescara",
  },
  category: "problems",
  title: {
    fr: `Dividendes italiens : récupérer les ${pct(gap, "fr")} retenus en trop, démarche à Pescara, délais et coût réel`,
    en: `Italian dividends: reclaiming the ${pct(gap, "en")} over-withheld, the Pescara process, deadlines and real cost`,
  },
  description: {
    fr: `L'Italie retient ${pct(ita.statutoryRate, "fr")} sur vos dividendes, la convention n'en prévoit que ${pct(treaty, "fr")}. Combien récupérer, délai de 48 mois, attente de plusieurs années, dossier papier : faire soi-même ou déléguer.`,
    en: `Italy withholds ${pct(ita.statutoryRate, "en")} on your dividends, the treaty allows only ${pct(treaty, "en")}. How much to recover, the 48-month deadline, multi-year waits, paper file: DIY or delegate.`,
  },
  updated: "2026-12-21",
  readingMinutes: 14,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["IT"],
};
