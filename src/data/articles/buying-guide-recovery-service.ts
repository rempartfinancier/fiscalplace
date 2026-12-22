import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { COUNTRIES, DATA_VERSION, getCountryById, recoveryGap, treatyRateFor } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import { SMALL_CLAIM_ADVICE_THRESHOLD } from "@/lib/simulator";
import type { Article, ArticleBlock } from "./types";

/**
 * BUYING GUIDE — full withholding-tax recovery service (success fee).
 * Answers the five purchase questions: how to choose, which is best, what is
 * the difference, what are the alternatives, what does the market offer and
 * how to proceed. Every rate, deadline and price is computed from
 * @/data/countries and @/config/pricing at module load; nothing is restated
 * by hand.
 */

const ch = getCountryById("CH")!;
const de = getCountryById("DE")!;
const us = getCountryById("US")!;
const gb = getCountryById("GB")!;
const nl = getCountryById("NL")!;

const eur = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "EUR", Number.isInteger(n) ? 0 : 2);
const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);
const pct1 = (rate: number, locale: Locale) => formatPercent(rate, locale, 1);
const round2 = (n: number) => Math.round(n * 100) / 100;

const [tier1, tier2, tier3, tier4] = PRICING.successFeeTiers;
const FLOOR = PRICING.floorFee;
const CAP = PRICING.capFee;
const PRIORITY = PRICING.fixedServices.priorityHandling;

/** Recovered amount below which the floor fee pushes the effective rate above tier 1. */
const floorBreakEven = Math.round(FLOOR / tier1.rate);

/** Recovered amount from which the cap starts to apply (marginal fee = cap). */
function capStartsAt(): number {
  let fee = 0;
  let lower = 0;
  for (const tier of PRICING.successFeeTiers) {
    const width = tier.upTo - lower;
    if (fee + width * tier.rate >= CAP) return Math.round(lower + (CAP - fee) / tier.rate);
    fee += width * tier.rate;
    lower = tier.upTo;
  }
  return Infinity;
}
const capThreshold = capStartsAt();

/** Countries where a French resident has a positive recoverable gap, widest first. */
const GAP_COUNTRIES = COUNTRIES.filter((c) => recoveryGap(c, "FR") > 0).sort(
  (a, b) => recoveryGap(b, "FR") - recoveryGap(a, "FR"),
);
const COUNTRY_COUNT = COUNTRIES.length;
const maxGap = recoveryGap(GAP_COUNTRIES[0], "FR");
const solYears = GAP_COUNTRIES.map((c) => c.sol.years);
const minSol = Math.min(...solYears);
const maxSol = Math.max(...solYears);
const shortestSolNames = (locale: Locale) =>
  GAP_COUNTRIES.filter((c) => c.sol.years === minSol)
    .map((c) => c.name[locale])
    .join(", ");

const yesNo = (v: boolean, locale: Locale) =>
  locale === "fr" ? (v ? "Oui" : "Non") : v ? "Yes" : "No";

function countryRows(locale: Locale): string[][] {
  return GAP_COUNTRIES.map((c) => [
    `[${c.name[locale]}](${countryHref(locale, c.slug[locale])})`,
    pct(c.statutoryRate, locale),
    pct(treatyRateFor(c, "FR"), locale),
    pct(recoveryGap(c, "FR"), locale),
    locale === "fr" ? `${c.sol.years} ans` : `${c.sol.years} years`,
    yesNo(c.reliefAtSource, locale),
    yesNo(c.onlineFiling, locale),
  ]);
}

/** Worked fee examples — computed, never restated. */
const EXAMPLE_AMOUNTS = [120, 600, 2_840, 12_000, 30_000, 100_000];

function feeRows(locale: Locale): string[][] {
  return EXAMPLE_AMOUNTS.map((recovered) => {
    const c = computeCommission(recovered);
    const note = c.floorApplied
      ? locale === "fr"
        ? " (plancher)"
        : " (floor)"
      : c.capApplied
        ? locale === "fr"
          ? " (plafond)"
          : " (cap)"
        : "";
    return [
      eur(recovered, locale),
      `${eur(round2(c.fee), locale)}${note}`,
      pct1(c.effectiveRate, locale),
      eur(round2(c.net), locale),
    ];
  });
}

// Swiss worked example rendered as a ledger entry.
const chGross = 6_000;
const chTreaty = treatyRateFor(ch, "FR");
const chWithheld = chGross * ch.statutoryRate;
const chOwed = chGross * chTreaty;
const chRecoverable = chGross * recoveryGap(ch, "FR");
const chFee = computeCommission(chRecoverable);

const c600 = computeCommission(600);
const c12k = computeCommission(12_000);
const c30k = computeCommission(30_000);
const cSmall = computeCommission(SMALL_CLAIM_ADVICE_THRESHOLD);

/** Canonical slugs of sibling articles. */
const S = {
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  hidden: {
    fr: "pourquoi-les-prestataires-cachent-leurs-tarifs",
    en: "why-providers-hide-their-pricing",
  },
  diy: { fr: "faire-soi-meme-vs-deleguer-remboursement", en: "diy-vs-delegating-your-refund-claim" },
  broker: { fr: "fiscalplace-vs-courtier-depositaire", en: "fiscalplace-vs-your-broker-or-custodian" },
  rejections: {
    fr: "7-raisons-rejet-demande-remboursement",
    en: "7-reasons-withholding-refund-claims-get-rejected",
  },
  missed: {
    fr: "delai-de-prescription-depasse-que-faire",
    en: "missed-the-statute-of-limitations-what-now",
  },
  nothing: { fr: "pays-ou-rien-a-recuperer", en: "countries-with-nothing-to-recover" },
  relief: {
    fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
    en: "relief-at-source-vs-refund-foreign-dividends",
  },
  sol: {
    fr: "classement-delais-prescription-par-pays",
    en: "statute-of-limitations-ranking-by-country",
  },
  forms: { fr: "formulaires-remboursement-par-pays", en: "refund-forms-by-country" },
  pea: {
    fr: "pea-ou-compte-titres-dividendes-etrangers",
    en: "pea-vs-brokerage-account-foreign-dividends",
  },
  etf: { fr: "etf-domicile-irlande-ou-etats-unis", en: "etf-domicile-ireland-or-united-states" },
  faster: {
    fr: "directive-faster-retenue-a-la-source-2030",
    en: "eu-faster-directive-withholding-tax-2030",
  },
  nothingDone: {
    fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source",
    en: "true-cost-of-doing-nothing-withholding-tax",
  },
  cert: {
    fr: "certificat-residence-fiscale-formulaire-5000",
    en: "tax-residence-certificate-form-5000",
  },
} as const;

const SLUG = {
  fr: "guide-achat-recuperation-retenue-a-la-source",
  en: "buying-guide-withholding-tax-recovery-service",
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `Un service de récupération de retenue à la source se choisit sur cinq points, dans cet ordre : y a-t-il réellement quelque chose à récupérer, sur quelle base la commission est-elle calculée, que payez-vous si la demande échoue, le prestataire couvre-t-il vos pays et votre courtier, et qui détient l'argent entre l'administration et vous. Il n'existe pas de « meilleur » service dans l'absolu : pour un seul pays et un petit montant, le faire vous-même est souvent le bon choix ; au-delà de plusieurs pays ou de plusieurs années, déléguer au succès devient rationnel. Chez FiscalPlace, la grille est publique : commission marginale de ${pct(tier1.rate, "fr")} à ${pct(tier4.rate, "fr")} du montant effectivement récupéré, plancher de ${eur(FLOOR, "fr")}, plafond de ${eur(CAP, "fr")} par dossier, rien si la demande échoue.`,
  },
  {
    type: "p",
    text: `Vous avez repéré la ligne sur votre relevé : ${pct(ch.statutoryRate, "fr")} prélevés en Suisse, ${pct(de.statutoryRate, "fr")} en Allemagne, alors que la convention fiscale signée avec la France limite la retenue à ${pct(chTreaty, "fr")} dans les deux cas. La différence vous appartient, mais elle ne revient pas seule. Il faut la réclamer, pays par pays, avec le bon formulaire, les bonnes pièces et avant une date limite que personne ne vous rappellera.`,
  },
  {
    type: "p",
    text: `À ce stade, la plupart des investisseurs hésitent entre trois attitudes : s'en occuper eux-mêmes, confier le dossier à un prestataire, ou laisser tomber. Ce guide est écrit pour ceux qui envisagent sérieusement la deuxième. Il explique ce que recouvre un service de récupération complète, comment en comparer plusieurs, ce que cela coûte réellement, dans quels cas il vaut mieux s'en passer, et comment se déroule un dossier du premier relevé au virement.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Qui écrit, et dans quelles limites`,
    text: `FiscalPlace vend le service décrit ici : nous sommes juge et partie. Chaque prix cité est tiré de notre grille publique et chaque taux de notre base pays (version ${DATA_VERSION}), que vous pouvez contrôler sur le site. Les fourchettes de marché sont des pratiques couramment observées, rarement publiées par les intéressés. Enfin, FiscalPlace réalise des démarches administratives et fiscales ; ce guide n'est ni un conseil fiscal personnalisé ni une recommandation d'investissement.`,
  },

  // ───────────────────────────── Définition
  { type: "h2", text: `Qu'est-ce qu'un service de récupération de retenue à la source ?` },
  {
    type: "p",
    text: `Quand une société étrangère verse un dividende à un non-résident, son État prélève une retenue à la source au taux de droit interne. La convention fiscale conclue avec votre pays de résidence fixe presque toujours un taux plus bas. Si votre intermédiaire n'a pas obtenu l'application directe du taux réduit, vous avez été prélevé au-delà de ce que la convention autorise, et l'écart se réclame à l'administration du pays de la société.`,
  },
  {
    type: "p",
    text: `Un service de récupération complète prend en charge cette réclamation de bout en bout, en votre nom. Concrètement, il lit vos relevés, identifie les lignes sur-prélevées, vérifie que le délai de réclamation n'est pas dépassé, rassemble les pièces, remplit les formulaires de chaque pays, dépose les demandes, répond aux questions de l'administration et suit le dossier jusqu'au remboursement. La rémunération la plus répandue pour les particuliers est une commission au succès : un pourcentage de ce qui revient effectivement.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Prélevé en Suisse (${pct(ch.statutoryRate, "fr")}) sur ${eur(chGross, "fr")} de dividendes bruts`,
    withheldAmount: eur(chWithheld, "fr"),
    owedLabel: `Dû selon la convention (${pct(chTreaty, "fr")})`,
    owedAmount: eur(chOwed, "fr"),
    treatyRef: `ART. 11 CDI FR-CH`,
    recoverLabel: `Trop-perçu récupérable`,
    recoverAmount: eur(chRecoverable, "fr"),
    footnote: `Exemple illustratif pour un résident fiscal français. Commission FiscalPlace sur ce montant : ${eur(round2(chFee.fee), "fr")}, soit ${eur(round2(chFee.net), "fr")} nets pour vous. Taux indicatifs issus de notre base pays ; chaque dossier est vérifié avant dépôt.`,
  },
  { type: "h3", text: `Que comprend le service complet chez FiscalPlace ?` },
  {
    type: "p",
    text: `Le périmètre est détaillé sur [la page du service de récupération](${href("fr", "serviceRecovery")}). Il se résume en huit étapes, toutes couvertes par la commission au succès :`,
  },
  {
    type: "ol",
    items: [
      `**Diagnostic ligne à ligne** de vos relevés, gratuit, y compris lorsque la conclusion est « rien à récupérer ».`,
      `**Collecte des documents** : liste personnalisée des pièces, relance de votre courtier si nécessaire, contrôle de chaque document avant montage.`,
      `**Mandat de représentation** signé électroniquement, qui précise les pays, les périodes et les comptes concernés.`,
      `**Formulaires par pays**, générés et contrôlés pour chaque administration.`,
      `**Dépôt** en ligne lorsque l'administration le permet, sur papier dans les autres cas.`,
      `**Relances et réponses** aux demandes complémentaires pendant l'instruction.`,
      `**Rapprochement** de chaque remboursement reçu avec la demande correspondante.`,
      `**Versement du net** accompagné du décompte des honoraires et des justificatifs utiles à votre déclaration.`,
    ],
  },
  { type: "h3", text: `Qu'est-ce qui n'est pas compris ?` },
  {
    type: "ul",
    items: [
      `**Les débours** payés à des tiers (certificat émis par une administration, apostille, attestation d'un dépositaire, frais de virement international). Ils sont refacturés à prix coûtant, annoncés avant d'être engagés, et restent dus même si la demande n'aboutit pas, puisqu'ils ont été versés à d'autres que nous.`,
      `**Le traitement prioritaire**, option facturée ${eur(PRIORITY, "fr")} par dossier proche de sa prescription, en plus de la commission. Il fait passer votre dossier en tête de notre file ; il n'accélère pas l'administration étrangère.`,
      `**Le contentieux** : contester une décision de rejet devant un tribunal étranger relève d'un avocat, pas d'un service de démarches.`,
      `**Le conseil fiscal personnalisé** : nous ne vous dirons ni quoi acheter, ni comment structurer votre patrimoine.`,
      `**Le résultat** : la décision appartient à chaque administration. Nous nous engageons sur la qualité du dossier et la diligence du suivi, jamais sur l'issue ni sur le délai.`,
    ],
  },

  // ───────────────────────────── 1. Comment choisir
  { type: "h2", text: `Comment choisir un service de récupération de retenue à la source ?` },
  {
    type: "p",
    text: `Les critères ci-dessous sont classés par ordre d'importance. Les deux premiers suffisent à écarter la majorité des mauvaises décisions ; les suivants départagent des offres sérieuses.`,
  },
  { type: "h3", text: `1. Vérifiez d'abord qu'il y a quelque chose à récupérer` },
  {
    type: "p",
    text: `Aucun prestataire ne peut créer un droit au remboursement. Tout dépend de l'écart entre le taux prélevé et le taux conventionnel, pays par pays. Le tableau suivant donne cet écart pour un résident fiscal français sur les ${GAP_COUNTRIES.length} pays de notre base où il est positif. Il atteint ${pct(maxGap, "fr")} du dividende brut dans le cas le plus favorable.`,
  },
  {
    type: "table",
    caption: `Écart récupérable pour un particulier résident fiscal de France, dividendes d'actions détenues en compte-titres. Données indicatives issues de notre base pays (version ${DATA_VERSION}) ; elles ne valent pas engagement et chaque dossier est vérifié avant dépôt.`,
    headers: [
      `Pays de la société`,
      `Taux prélevé`,
      `Taux conventionnel`,
      `Écart récupérable`,
      `Délai de réclamation`,
      `Taux réduit possible dès le versement`,
      `Dépôt en ligne`,
    ],
    rows: countryRows("fr"),
  },
  {
    type: "p",
    text: `Deux enseignements. D'abord, certains pays ne laissent rien ou presque à réclamer : le [Royaume-Uni](${countryHref("fr", gb.slug.fr)}) ne prélève pas de retenue sur les dividendes ordinaires, et le taux néerlandais de ${pct(nl.statutoryRate, "fr")} correspond déjà au taux conventionnel. Nous tenons la liste à jour dans [les pays où il n'y a rien à récupérer](${articleHref("fr", S.nothing.fr)}), à lire avant de solliciter qui que ce soit. Ensuite, là où le taux réduit peut s'obtenir dès le versement, le sujet se règle parfois par un simple formulaire auprès de votre courtier : c'est le cas des [États-Unis](${countryHref("fr", us.slug.fr)}) avec le W-8BEN.`,
  },
  {
    type: "p",
    text: `Le moyen le plus rapide de savoir où vous en êtes reste [le simulateur](${href("fr", "simulator")}) : vous indiquez le pays, votre résidence et le dividende brut, il affiche le trop-perçu estimé, la commission et votre net. En dessous de ${eur(SMALL_CLAIM_ADVICE_THRESHOLD, "fr")} récupérables, il vous signale que le gain net devient marginal.`,
  },
  { type: "h3", text: `2. Exigez le prix complet, par écrit, avant de transmettre vos relevés` },
  {
    type: "p",
    text: `Un pourcentage seul ne dit rien. Quatre précisions changent tout :`,
  },
  {
    type: "ul",
    items: [
      `**La base de calcul.** La commission porte-t-elle sur le montant réclamé ou sur le montant effectivement remboursé ? Seule la seconde formule aligne vos intérêts et ceux du prestataire.`,
      `**Le barème.** Un taux unique, ou un barème dégressif ? Et s'il est dégressif, s'applique-t-il par tranche, comme l'impôt sur le revenu, ou d'un bloc au montant total ?`,
      `**Le minimum et le maximum.** Un minimum de facturation non affiché peut absorber l'essentiel d'un petit remboursement. À l'inverse, un plafond protège les gros dossiers.`,
      `**Les frais annexes.** Frais d'ouverture, frais de dossier, abonnement obligatoire, débours majorés : demandez la liste exhaustive.`,
    ],
  },
  {
    type: "p",
    text: `Beaucoup d'acteurs de ce marché ne publient aucun tarif et ne chiffrent qu'après un entretien commercial. Nous avons expliqué les raisons de ce silence dans [pourquoi les prestataires cachent leurs tarifs](${articleHref("fr", S.hidden.fr)}). Une grille que vous pouvez lire seul, sans donner votre numéro de téléphone, est en soi un critère de choix.`,
  },
  { type: "h3", text: `3. Demandez ce que vous payez si la demande échoue` },
  {
    type: "p",
    text: `Une demande peut être rejetée, rester sans réponse ou n'aboutir que partiellement. Dans un modèle au succès bien construit, vous ne devez alors aucun honoraire, minimum compris. Vérifiez trois points dans le contrat : la définition du « succès » (remboursement reçu, et non simple dépôt), le sort des débours, et ce qui se passe si l'administration ne rembourse qu'une partie de la somme. Les causes de rejet les plus courantes sont décrites dans [les sept raisons pour lesquelles une demande est rejetée](${articleHref("fr", S.rejections.fr)}) ; un prestataire sérieux doit pouvoir vous dire lesquelles concernent votre dossier.`,
  },
  { type: "h3", text: `4. Contrôlez la couverture : vos pays, votre courtier, votre statut` },
  {
    type: "p",
    text: `Un prestataire peut exceller sur la Suisse et ne rien savoir faire en Italie. Demandez la liste des pays réellement traités, et pour chacun le formulaire utilisé. Vérifiez aussi que votre mode de détention est pris en charge : compte-titres chez un courtier en ligne, banque privée, plusieurs dépositaires, société holding. La difficulté se loge souvent dans la chaîne de conservation : certaines administrations exigent une attestation de chaque intermédiaire entre la société et vous, et tous les courtiers ne la délivrent pas de bonne grâce. Notre [comparatif entre FiscalPlace et votre courtier ou dépositaire](${articleHref("fr", S.broker.fr)}) détaille ce que chacun peut faire.`,
  },
  { type: "h3", text: `5. Faites dater chaque ligne par rapport à sa prescription` },
  {
    type: "p",
    text: `Chaque pays fixe son propre délai, de ${minSol} à ${maxSol} ans dans notre base, tantôt compté jusqu'à la fin d'une année civile, tantôt de date à date. Un prestataire qui ne vous donne pas, ligne par ligne, la date limite de dépôt travaille à l'aveugle. Demandez aussi sa politique sur les lignes prescrites : les déposer quand même fait perdre du temps à tout le monde. Vous pouvez contrôler vous-même avec [le calculateur de délais de prescription](${href("fr", "solCalculator")}) et le [classement des délais par pays](${articleHref("fr", S.sol.fr)}).`,
  },
  { type: "h3", text: `6. Lisez le mandat : périmètre, révocation, circuit de l'argent` },
  {
    type: "p",
    text: `Pour agir, le prestataire a besoin d'un mandat. Trois clauses méritent une lecture attentive. Le périmètre : pays, années et comptes doivent être énumérés, pas laissés ouverts. La révocation : pouvez-vous y mettre fin à tout moment, sans frais, et que devient un dossier déjà déposé ? Le circuit des fonds : le remboursement arrive-t-il directement sur votre compte, ou transite-t-il par le prestataire qui prélève sa commission avant de vous reverser le solde ? Dans le second cas, demandez sur quel compte les fonds sont reçus et sous quel délai ils vous sont reversés. Chez nous, ces règles figurent dans [les conditions générales de vente](${href("fr", "termsOfSale")}) : mandat révocable à tout moment par écrit, sans frais ni justification.`,
  },
  { type: "h3", text: `7. Évaluez la transparence du suivi` },
  {
    type: "p",
    text: `Une réclamation fiscale étrangère peut durer plus d'un an. Pendant ce temps, vous devez pouvoir savoir où en est chaque demande : déposée, en instruction, complétée, remboursée, rejetée. Demandez à voir l'outil de suivi avant de signer, et la fréquence des comptes rendus. Demandez enfin qui répond quand vous écrivez, et sous quel délai.`,
  },
  { type: "h3", text: `La liste des douze questions à poser avant de signer` },
  {
    type: "ol",
    items: [
      `Sur quels pays et quelles années pensez-vous pouvoir récupérer quelque chose, et combien ?`,
      `Quelles lignes considérez-vous comme prescrites ou non récupérables, et pourquoi ?`,
      `La commission est-elle calculée sur le montant remboursé ou sur le montant réclamé ?`,
      `Le barème est-il appliqué par tranche ou au montant total ?`,
      `Existe-t-il un minimum de facturation, un plafond, des frais de dossier ?`,
      `Que dois-je si la demande est rejetée, ou remboursée partiellement ?`,
      `Quels débours prévoyez-vous, pour quel montant, et me les annoncez-vous avant de les engager ?`,
      `Quelles pièces devrai-je fournir, et lesquelles demanderez-vous à mon courtier ?`,
      `Sur quel compte l'administration verse-t-elle le remboursement, et sous quel délai me reversez-vous le net ?`,
      `Puis-je révoquer le mandat, à quelles conditions, et que deviennent les demandes déjà déposées ?`,
      `Quel délai d'instruction constatez-vous pour chacun de mes pays, sans engagement ?`,
      `Qui est responsable du traitement de mes données, où sont-elles hébergées, et combien de temps les conservez-vous ?`,
    ],
  },
  { type: "h3", text: `Les pièges les plus fréquents` },
  {
    type: "ul",
    items: [
      `**Le taux bas qui cache un minimum élevé.** Sur un petit dossier, c'est le minimum qui fixe le prix, pas le pourcentage.`,
      `**Le barème dégressif appliqué d'un bloc.** Un euro de plus récupéré peut alors faire baisser votre net ; un barème par tranche évite cet effet de seuil.`,
      `**Le forfait payé d'avance.** Il reste dû si la demande échoue : le risque est entièrement de votre côté.`,
      `**La promesse de délai.** Personne ne maîtrise le calendrier d'une administration fiscale étrangère. Un délai garanti est un signal d'alerte, pas un argument.`,
      `**La promesse de résultat.** Même remarque : un dossier complet et déposé à temps peut être rejeté.`,
      `**Le mandat sans limite.** Un mandat qui couvre « tous pays, toutes périodes, tous comptes » vous engage au-delà de ce que vous avez voulu confier.`,
      `**Le diagnostic payant.** Vous ne devriez pas payer pour apprendre qu'il n'y a rien à récupérer.`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Calculer mon remboursement`,
    note: `Gratuit, sans création de compte. Le résultat affiche la commission et votre net.`,
  },

  // ───────────────────────────── 2. Quel est le meilleur
  { type: "h2", text: `Quel est le meilleur service de récupération de retenue à la source ?` },
  {
    type: "p",
    text: `La réponse dépend de votre dossier. Il n'existe à notre connaissance aucun classement indépendant des prestataires de ce marché, et nous n'en inventerons pas. Ce que l'on peut dire avec sérieux, c'est quelle solution convient à quelle situation. Quatre variables font la décision : le montant en jeu, le nombre de pays, le nombre d'années à remonter, et le temps que vous êtes prêt à y consacrer.`,
  },
  {
    type: "table",
    caption: `Grille de lecture par situation type. Les seuils sont des ordres de grandeur destinés à orienter la réflexion, pas des règles.`,
    headers: [`Votre situation`, `Solution généralement la plus adaptée`, `Pourquoi`],
    rows: [
      [
        `Un seul pays, une seule année, moins de ${eur(floorBreakEven, "fr")} à récupérer`,
        `Le faire vous-même, ou y renoncer`,
        `Tout minimum de facturation pèse lourd sur un si petit montant ; chez nous, le plancher de ${eur(FLOOR, "fr")} porte alors le taux effectif au-dessus de ${pct(tier1.rate, "fr")}`,
      ],
      [
        `Actions américaines uniquement`,
        `Un W-8BEN valide chez votre courtier`,
        `Le taux réduit s'applique dès le versement : il n'y a plus rien à réclamer ensuite`,
      ],
      [
        `Un ou deux pays à dépôt en ligne, quelques centaines d'euros, du temps disponible`,
        `Le faire vous-même reste raisonnable`,
        `La démarche s'apprend ; elle devient rentable si vous la répétez chaque année`,
      ],
      [
        `Trois pays ou plus, plusieurs années, plusieurs courtiers`,
        `Un service complet au succès`,
        `Le coût en temps et le risque d'erreur croissent avec chaque pays ; au succès, le risque d'échec n'est pas pour vous`,
      ],
      [
        `Une ligne proche de la prescription`,
        `Un service capable de déposer vite, avec traitement prioritaire`,
        `Ce qui compte en règle générale est la date de dépôt ; l'apprentissage en urgence coûte des dossiers`,
      ],
      [
        `Holding, family office, plus de ${eur(PRICING.institutionalThreshold, "fr")} en jeu`,
        `Devis institutionnel, à mettre en concurrence avec votre dépositaire et un cabinet d'avocats`,
        `À cette échelle, le sur-mesure se justifie et les prix se négocient`,
      ],
      [
        `Rejet déjà notifié, litige sur la qualité de bénéficiaire effectif`,
        `Un avocat fiscaliste`,
        `C'est du contentieux, pas une démarche administrative`,
      ],
    ],
  },
  { type: "h3", text: `Sur quels critères classer deux offres comparables ?` },
  {
    type: "p",
    text: `Si vous hésitez entre deux prestataires au succès, comparez-les sur le net qui vous revient, pas sur le taux affiché. Demandez à chacun un chiffrage sur votre dossier réel : montant estimé, commission, débours prévisibles, net. Départagez ensuite sur la clarté du contrat (échec, révocation, circuit des fonds), sur la couverture de vos pays, puis sur la qualité du suivi. Le délai annoncé ne doit pas entrer dans le classement : il dépend de l'administration, pas du prestataire.`,
  },
  { type: "h3", text: `Dans quels cas FiscalPlace n'est-il pas le bon choix ?` },
  {
    type: "ul",
    items: [
      `Votre trop-perçu est inférieur à ${eur(SMALL_CLAIM_ADVICE_THRESHOLD, "fr")} : la commission serait de ${eur(round2(cSmall.fee), "fr")} et il vous resterait ${eur(round2(cSmall.net), "fr")}. Le simulateur vous le dira avant nous.`,
      `Vos dividendes viennent de pays sans écart, ou sont logés dans une enveloppe où la réclamation n'est pas ouverte dans les mêmes conditions.`,
      `Vous aimez faire ces démarches vous-même et n'avez qu'un pays à traiter : notre [comparaison entre faire soi-même et déléguer](${articleHref("fr", S.diy.fr)}) vous donnera la marche à suivre.`,
      `Votre dossier est contentieux : il vous faut un avocat.`,
      `Vous cherchez un conseil sur la composition de votre portefeuille : ce n'est pas notre métier.`,
    ],
  },

  // ───────────────────────────── 3. Différences
  {
    type: "h2",
    text: `Quelle est la différence entre un service au succès, un forfait, un avocat fiscaliste et votre courtier ?`,
  },
  {
    type: "p",
    text: `Quatre types d'acteurs peuvent vous aider à récupérer un trop-perçu. Ils ne vendent pas la même chose, et ne font pas porter le risque sur la même personne.`,
  },
  {
    type: "table",
    caption: `Comparaison indicative des pratiques couramment observées. Les fourchettes de prix des tiers ne sont, pour la plupart, pas publiées par les intéressés ; demandez toujours un chiffrage écrit.`,
    headers: [
      `Critère`,
      `Service complet au succès`,
      `Prestataire au forfait`,
      `Avocat fiscaliste`,
      `Courtier ou dépositaire`,
      `Faire soi-même`,
    ],
    rows: [
      [
        `Mode de rémunération`,
        `Pourcentage du montant remboursé`,
        `Prix fixe par formulaire ou par demande`,
        `Honoraires au temps passé, parfois avec un complément de résultat`,
        `Frais par opération, ou service réservé à certains clients`,
        `Votre temps et les débours`,
      ],
      [
        `Ordre de grandeur`,
        `Souvent 15 à 35 % ; chez FiscalPlace, ${pct(tier1.rate, "fr")} à ${pct(tier4.rate, "fr")} par tranche`,
        `De quelques dizaines à quelques centaines d'euros par démarche`,
        `Plusieurs centaines d'euros de l'heure`,
        `Très variable, souvent non proposé aux particuliers`,
        `Quelques heures à quelques jours par pays la première fois`,
      ],
      [
        `Paiement en cas d'échec`,
        `Aucun honoraire (hors débours)`,
        `Le forfait reste dû`,
        `Le temps passé reste dû`,
        `Les frais restent en général dus`,
        `Le temps est perdu`,
      ],
      [
        `Qui porte le risque`,
        `Le prestataire`,
        `Vous`,
        `Vous`,
        `Vous`,
        `Vous`,
      ],
      [
        `Périmètre`,
        `Du diagnostic au versement`,
        `Souvent la préparation du formulaire seule`,
        `Du conseil au contentieux`,
        `Dépend de la place et de l'établissement`,
        `Tout, à votre charge`,
      ],
      [
        `Pertinent pour`,
        `Plusieurs pays, plusieurs années, montants moyens à élevés`,
        `Une démarche unique et simple`,
        `Litiges, structures complexes, très gros montants`,
        `Clients de banque privée, taux réduit dès le versement`,
        `Un pays, un petit montant, du temps`,
      ],
      [
        `Principal point de vigilance`,
        `Minimum caché, définition du succès`,
        `Aucun intérêt lié au résultat`,
        `Coût imprévisible`,
        `Service souvent inexistant pour un particulier`,
        `Erreurs de forme et prescriptions`,
      ],
    ],
  },
  { type: "h3", text: `Récupération, réduction à la source, crédit d'impôt : trois mécanismes à ne pas confondre` },
  {
    type: "p",
    text: `Une partie de la confusion vient du vocabulaire. Trois mécanismes distincts traitent la retenue étrangère, et un service de récupération n'intervient que sur l'un d'eux.`,
  },
  {
    type: "table",
    caption: `Les trois mécanismes, pour un résident fiscal français. Présentation générale : les modalités exactes dépendent de chaque convention et de votre situation.`,
    headers: [`Mécanisme`, `Ce qu'il traite`, `Quand il joue`, `Qui s'en occupe`],
    rows: [
      [
        `Réduction à la source`,
        `Le taux conventionnel est appliqué dès le versement du dividende`,
        `Avant le paiement, si le formulaire requis est en place`,
        `Vous et votre courtier (W-8BEN aux États-Unis, par exemple)`,
      ],
      [
        `Remboursement (récupération)`,
        `L'écart entre le taux prélevé et le taux conventionnel`,
        `Après le paiement, dans le délai de réclamation du pays`,
        `Vous, ou un service de récupération mandaté`,
      ],
      [
        `Crédit d'impôt en France`,
        `La part de retenue restée à l'étranger au taux conventionnel`,
        `Lors de votre déclaration de revenus, selon la convention applicable`,
        `Vous, dans votre déclaration (ou votre conseil habituel)`,
      ],
    ],
  },
  {
    type: "p",
    text: `Autrement dit, le crédit d'impôt français ne compense en principe que la retenue due selon la convention. L'excédent prélevé au-delà n'est pas effacé par votre déclaration française : il se réclame au pays de la société. Le détail pays par pays des deux premières voies figure dans [réduction à la source ou remboursement](${articleHref("fr", S.relief.fr)}), et le cas particulier du plan d'épargne en actions dans [PEA ou compte-titres pour les dividendes étrangers](${articleHref("fr", S.pea.fr)}).`,
  },

  // ───────────────────────────── Coût
  { type: "h2", text: `Combien coûte réellement un service de récupération ?` },
  {
    type: "p",
    text: `Le coût réel additionne trois éléments : la commission, les débours éventuels et, le cas échéant, une option de traitement prioritaire. Notre barème est marginal : chaque tranche du montant récupéré est facturée à son propre taux, et le taux d'une tranche ne s'applique jamais à l'ensemble.`,
  },
  {
    type: "table",
    caption: `Barème FiscalPlace appliqué au seul montant effectivement récupéré. La grille de référence à jour est celle de la page tarifs.`,
    headers: [`Tranche du montant récupéré`, `Taux appliqué à la tranche`],
    rows: [
      [`Jusqu'à ${eur(tier1.upTo, "fr")}`, pct(tier1.rate, "fr")],
      [`De ${eur(tier1.upTo, "fr")} à ${eur(tier2.upTo, "fr")}`, pct(tier2.rate, "fr")],
      [`De ${eur(tier2.upTo, "fr")} à ${eur(tier3.upTo, "fr")}`, pct(tier3.rate, "fr")],
      [`Au-delà de ${eur(tier3.upTo, "fr")}`, `${pct(tier4.rate, "fr")}, avec devis institutionnel`],
    ],
  },
  {
    type: "p",
    text: `Deux bornes encadrent le résultat. Le plancher de ${eur(FLOOR, "fr")} par dossier abouti, jamais facturé d'avance ni en cas d'échec, joue en dessous d'environ ${eur(floorBreakEven, "fr")} récupérés. Le plafond de ${eur(CAP, "fr")} par dossier joue à partir d'environ ${eur(capThreshold, "fr")} récupérés : au-delà, chaque euro supplémentaire vous revient en totalité.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Hypothèses des exemples`,
    text: `Les montants du tableau suivant sont fictifs et choisis pour illustrer le plancher, chaque tranche et le plafond. Ils ne préjugent pas de ce qu'un dossier donné permettra de récupérer, ni de l'issue d'une demande. Les débours éventuels ne sont pas inclus.`,
  },
  {
    type: "table",
    caption: `Six exemples calculés avec la grille publique. Taux effectif = commission rapportée au montant récupéré.`,
    headers: [`Montant récupéré`, `Commission`, `Taux effectif`, `Net pour vous`],
    rows: feeRows("fr"),
  },
  {
    type: "p",
    text: `Lecture : sur ${eur(600, "fr")} récupérés, la commission est de ${eur(round2(c600.fee), "fr")}. Sur ${eur(12_000, "fr")}, elle est de ${eur(round2(c12k.fee), "fr")}, soit un taux effectif de ${pct1(c12k.effectiveRate, "fr")} et non de ${pct(tier1.rate, "fr")}. Sur ${eur(30_000, "fr")}, elle est de ${eur(round2(c30k.fee), "fr")}, soit ${pct1(c30k.effectiveRate, "fr")}. Le détail du raisonnement et la comparaison avec les autres modèles de facturation sont dans [combien coûte la récupération](${articleHref("fr", S.cost.fr)}) ; la manière dont nous gagnons notre vie est exposée sans détour dans [comment nous sommes payés](${href("fr", "howWeGetPaid")}).`,
  },
  { type: "h3", text: `Quels frais peuvent s'ajouter à la commission ?` },
  {
    type: "ul",
    items: [
      `**Débours à prix coûtant**, sur justificatifs, annoncés avant engagement.`,
      `**Traitement prioritaire** à ${eur(PRIORITY, "fr")} par dossier proche de la prescription, sur votre demande.`,
      `**Prestations unitaires** si vous en avez besoin par ailleurs : certificat de résidence fiscale à ${eur(PRICING.fixedServices.residenceCertificate, "fr")}, W-8BEN à ${eur(PRICING.fixedServices.w8ben, "fr")}, assistance ITIN à ${eur(PRICING.fixedServices.itin, "fr")} (déduite de la commission si vous passez ensuite à la récupération complète).`,
      `**Abonnement de suivi**, facultatif : ${eur(PRICING.subscription.monthly, "fr")} par mois ou ${eur(PRICING.subscription.yearly, "fr")} par an et par portefeuille. Il n'est jamais une condition de la récupération.`,
    ],
  },
  {
    type: "p",
    text: `Il n'y a ni frais d'ouverture, ni frais de dossier, ni diagnostic payant. L'ensemble de la grille se lit sur [la page tarifs](${href("fr", "pricing")}).`,
  },
  { type: "h3", text: `Et le coût de le faire soi-même ?` },
  {
    type: "p",
    text: `Il n'est pas nul. Comptez le temps d'identifier le bon formulaire, d'obtenir un certificat de résidence visé par votre centre des impôts, de réclamer à votre courtier les attestations nécessaires, de remplir une demande dans une langue étrangère et de suivre la réponse. La première demande dans un pays demande souvent plusieurs heures ; les suivantes vont plus vite. Le risque principal n'est pas le temps, c'est l'erreur de forme découverte trop tard, lorsque le délai de réclamation est passé.`,
  },

  // ───────────────────────────── 4. Alternatives
  { type: "h2", text: `Quelles sont les alternatives à un service de récupération ?` },
  {
    type: "p",
    text: `Déléguer n'est qu'une option parmi six. Chacune a son domaine de pertinence.`,
  },
  { type: "h3", text: `Faire la demande vous-même` },
  {
    type: "p",
    text: `C'est l'alternative la plus directe, et elle est parfaitement légitime. Les formulaires sont publics, plusieurs administrations acceptent un dépôt en ligne, et notre [liste des formulaires par pays](${articleHref("fr", S.forms.fr)}) vous indique lequel utiliser. Avantage : vous gardez la totalité du remboursement. Limites : le temps d'apprentissage, la langue, l'obtention des attestations de votre courtier, et l'absence de filet si la demande revient incomplète à quelques semaines de la prescription.`,
  },
  { type: "h3", text: `Obtenir le taux réduit dès le versement` },
  {
    type: "p",
    text: `Quand le pays l'autorise et que votre intermédiaire sait le mettre en place, c'est la meilleure solution : il n'y a plus rien à réclamer. Aux États-Unis, un [formulaire W-8BEN](${href("fr", "serviceW8ben")}) valide ramène la retenue de ${pct(us.statutoryRate, "fr")} à ${pct(treatyRateFor(us, "FR"), "fr")}. Ailleurs, la procédure existe parfois sur le papier sans être accessible à un particulier chez un courtier en ligne. Notre service de [réduction à la source](${href("fr", "serviceReliefAtSource")}) traite ces cas ; il agit sur les dividendes futurs, pas sur ceux déjà versés.`,
  },
  { type: "h3", text: `Passer par votre courtier ou votre banque` },
  {
    type: "p",
    text: `Certaines banques privées et certains dépositaires proposent un service de réclamation, parfois inclus, parfois facturé à l'opération. La plupart des courtiers en ligne grand public ne le proposent pas : ils délivrent, au mieux, les attestations dont vous aurez besoin. Posez la question par écrit à votre intermédiaire avant de chercher ailleurs.`,
  },
  { type: "h3", text: `Mandater un avocat fiscaliste ou un expert-comptable` },
  {
    type: "p",
    text: `C'est la voie adaptée lorsque le dossier dépasse la simple démarche : rejet à contester, structure de détention complexe, question de bénéficiaire effectif, montants très élevés. Pour une réclamation standard sur des dividendes de portefeuille, la facturation au temps passé est rarement compétitive.`,
  },
  { type: "h3", text: `Réduire le problème à la source dans vos choix de détention` },
  {
    type: "p",
    text: `Le pays de domiciliation d'un fonds indiciel coté, l'enveloppe dans laquelle vous détenez vos titres ou le courtier que vous utilisez modifient la retenue supportée. Ces arbitrages relèvent de votre stratégie et de votre conseil habituel, pas de nous. Pour comprendre les mécanismes sans recommandation, vous pouvez lire [ETF domiciliés en Irlande ou aux États-Unis](${articleHref("fr", S.etf.fr)}).`,
  },
  { type: "h3", text: `Ne rien faire` },
  {
    type: "p",
    text: `C'est le choix par défaut de beaucoup d'investisseurs, et il a un prix : chaque année, des lignes atteignent leur prescription et sortent définitivement du champ de la réclamation. Nous avons chiffré ce renoncement dans [le vrai coût de ne rien faire](${articleHref("fr", S.nothingDone.fr)}). Attendre une simplification européenne n'est pas davantage une solution pour les dividendes déjà versés : la directive dite FASTER ne doit s'appliquer qu'à partir de 2030, et elle ne rouvre pas les années prescrites ([notre point sur la directive FASTER](${articleHref("fr", S.faster.fr)})).`,
  },
  { type: "h3", text: `Dans quels cas ne faut-il pas souscrire un service de récupération ?` },
  {
    type: "ul",
    items: [
      `Lorsque l'écart est nul ou que la ligne est prescrite. Si la date est dépassée, lisez d'abord [que faire quand le délai de prescription est dépassé](${articleHref("fr", S.missed.fr)}).`,
      `Lorsque le montant récupérable est si faible que la commission minimale en absorbe l'essentiel.`,
      `Lorsque le taux réduit peut être obtenu dès le versement par un simple formulaire.`,
      `Lorsque vous ne pouvez pas fournir les pièces indispensables (relevés détaillés, justificatif de résidence fiscale) : sans elles, aucun prestataire n'obtiendra le remboursement.`,
      `Lorsque le contrat proposé ne répond pas clairement aux douze questions de la liste ci-dessus.`,
    ],
  },

  // ───────────────────────────── 5. Solutions & passage à l'acte
  { type: "h2", text: `Quelles sont les solutions du marché et comment passer à l'acte ?` },
  { type: "h3", text: `Quels types d'acteurs proposent ce service ?` },
  {
    type: "ul",
    items: [
      `**Les spécialistes de la récupération au succès**, historiquement tournés vers les institutionnels et les grandes fortunes, avec des tarifs négociés au cas par cas.`,
      `**Les services en ligne pour particuliers**, apparus plus récemment, avec un parcours numérique et, pour quelques-uns, une grille publiée. FiscalPlace appartient à cette catégorie.`,
      `**Les dépositaires et banques privées**, qui traitent la réclamation comme un service annexe à la conservation des titres.`,
      `**Les cabinets d'avocats et d'expertise comptable**, pour les dossiers complexes ou contentieux.`,
      `**Les prestataires au forfait**, qui préparent un formulaire sans suivre la demande.`,
    ],
  },
  {
    type: "p",
    text: `Pour situer ces catégories les unes par rapport aux autres, [notre comparatif](${href("fr", "comparison")}) reprend les critères de ce guide sous forme de grille.`,
  },
  { type: "h3", text: `Les étapes d'un dossier chez FiscalPlace` },
  {
    type: "ol",
    items: [
      `**Estimation.** Vous utilisez le simulateur, ou vous déposez un relevé dans [le lecteur de relevé](${href("fr", "statementReader")}), pour obtenir un premier chiffrage.`,
      `**Diagnostic gratuit.** Nous reprenons vos relevés ligne à ligne : pays, taux appliqué, taux conventionnel, date limite. Vous recevez la liste des lignes récupérables, celles qui sont prescrites et celles où il n'y a rien à réclamer.`,
      `**Chiffrage.** Montant estimé, commission calculée avec la grille publique, débours prévisibles, net attendu.`,
      `**Mandat.** Vous signez électroniquement un mandat limité aux pays, périodes et comptes retenus.`,
      `**Pièces.** Vous transmettez les documents demandés ; nous contrôlons chacun avant de monter le dossier.`,
      `**Dépôt.** Les demandes sont déposées auprès de chaque administration, en commençant par les lignes les plus proches de leur échéance.`,
      `**Instruction.** Nous répondons aux demandes complémentaires et relançons. Vous suivez l'état de chaque demande dans votre espace client.`,
      `**Remboursement.** Chaque virement est rapproché de sa demande ; vous recevez le net, le décompte et les justificatifs.`,
    ],
  },
  {
    type: "p",
    text: `Le parcours est décrit pas à pas, avec ce qui peut mal tourner à chaque étape, sur [la page « comment ça marche »](${href("fr", "howItWorks")}).`,
  },
  { type: "h3", text: `Quels documents faut-il préparer ?` },
  {
    type: "ul",
    items: [
      `Les **relevés de compte ou avis d'opéré** faisant apparaître, pour chaque dividende, le montant brut, la retenue prélevée et la date de paiement.`,
      `Une **pièce d'identité** en cours de validité.`,
      `Un **justificatif de résidence fiscale** pour les années concernées. Selon le pays, il s'agit d'une attestation visée par votre service des impôts ; nous expliquons la démarche dans [le certificat de résidence fiscale et le formulaire 5000](${articleHref("fr", S.cert.fr)}).`,
      `Selon les pays, des **attestations de votre courtier ou dépositaire** confirmant la détention des titres et la retenue subie.`,
      `Un **relevé d'identité bancaire** pour le versement.`,
      `Pour une société : extrait d'immatriculation, justificatifs de la chaîne de détention et pouvoirs du signataire.`,
    ],
  },
  { type: "h3", text: `Quels délais faut-il prévoir ?` },
  {
    type: "p",
    text: `Distinguez trois durées. La préparation dépend surtout de la vitesse à laquelle les pièces sont réunies, en particulier les attestations du courtier. L'instruction dépend de l'administration : elle se compte en mois, et certaines dépassent douze mois. Nous donnons des fourchettes constatées, jamais un engagement. La prescription, enfin, est la seule date qui ne se négocie pas : de ${minSol} ans (${shortestSolNames("fr")}) à ${maxSol} ans selon les pays de notre base. En règle générale, c'est la date de dépôt de la demande qui compte : un dossier déposé à temps peut être instruit après l'échéance.`,
  },
  { type: "h3", text: `Peut-on se rétracter ou révoquer le mandat ?` },
  {
    type: "p",
    text: `Oui, à deux titres. Si vous êtes consommateur et que vous contractez à distance, vous disposez du délai légal de rétractation de 14 jours, sans motif ni pénalité. Se rétracter d'un mandat au titre duquel aucune demande n'a encore été déposée ne coûte rien, puisque le diagnostic est gratuit. Si une prescription approche, vous pouvez nous demander expressément de commencer sans attendre la fin de ce délai. Par ailleurs, le mandat reste révocable à tout moment par écrit, sans frais ni justification. Les demandes déjà déposées suivent alors leur cours ; si l'une d'elles aboutit, la commission reste due sur ce remboursement, ainsi que les débours déjà engagés. Rien n'est dû pour les demandes non déposées.`,
  },
  { type: "h3", text: `Où demander un avis avant de vous décider ?` },
  {
    type: "p",
    text: `Commencez par les outils en libre accès : le simulateur pour le montant, le calculateur de délais pour l'urgence, [la foire aux questions](${href("fr", "faq")}) pour les cas particuliers. Si une question reste ouverte, écrivez-nous depuis [la page contact](${href("fr", "contact")}) en joignant, si vous le souhaitez, un relevé : nous répondons sur la faisabilité et le chiffrage, sans engagement de votre part. Pour une question qui touche à votre situation fiscale d'ensemble, votre expert-comptable ou votre avocat reste l'interlocuteur compétent.`,
  },

  // ───────────────────────────── Risques
  { type: "h2", text: `Quels sont les risques et les limites d'un service de récupération ?` },
  {
    type: "ul",
    items: [
      `**Le rejet.** Une administration peut refuser une demande pour un motif de forme ou de fond. Vous ne devez alors aucun honoraire, mais les débours engagés avec votre accord restent à votre charge.`,
      `**Le remboursement partiel.** Certaines lignes peuvent être acceptées et d'autres non. La commission se calcule sur ce qui est effectivement remboursé.`,
      `**Le délai.** L'attente peut dépasser un an, sans intérêt versé dans la plupart des cas. Ne comptez pas sur cet argent à une date précise.`,
      `**La prescription en cours de route.** Une pièce demandée tardivement par l'administration et fournie trop tard peut faire tomber un dossier. Répondre vite à nos demandes fait partie de vos obligations.`,
      `**Le change.** Un remboursement versé en devise étrangère est converti au cours du jour de réception, qui peut différer de celui du prélèvement.`,
      `**Les données personnelles.** Vous transmettez des relevés et des pièces d'identité. Vérifiez la politique de sécurité de tout prestataire ; la nôtre est sur [la page sécurité et confidentialité](${href("fr", "security")}).`,
      `**L'évolution des règles.** Taux, formulaires et procédures changent. Les données de ce guide sont celles de notre base à la date de mise à jour ; elles sont revérifiées pour chaque dossier.`,
      `**L'absence d'avis clients vérifiables.** Sur un marché jeune, peu de prestataires disposent d'avis nombreux et contrôlables. Notre [page d'avis](${href("fr", "reviews")}) explique comment nous les collectons et ne publie aucun témoignage inventé.`,
    ],
  },

  // ───────────────────────────── FAQ
  { type: "h2", text: `Vos questions sur le choix d'un service de récupération` },
  {
    type: "faq",
    items: [
      {
        question: `Est-ce que je paie quelque chose si ma demande est refusée ?`,
        answer: `Aucun honoraire : la commission n'existe que sur les montants effectivement remboursés, et le plancher de ${eur(FLOOR, "fr")} ne s'applique qu'aux dossiers aboutis. Seuls restent dus les débours payés à des tiers avec votre accord préalable.`,
      },
      {
        question: `À partir de quel montant cela vaut-il la peine ?`,
        answer: `En dessous d'environ ${eur(floorBreakEven, "fr")} récupérés, le plancher porte le taux effectif au-dessus de ${pct(tier1.rate, "fr")}. En dessous de ${eur(SMALL_CLAIM_ADVICE_THRESHOLD, "fr")}, le simulateur vous signale que le gain net est marginal. Au-delà, tout dépend du nombre de pays et du temps que vous auriez dû y passer.`,
      },
      {
        question: `Dois-je avancer de l'argent ?`,
        answer: `Non pour les honoraires. Les seuls montants qui peuvent vous être demandés avant le résultat sont des débours externes, annoncés à l'avance, et l'option de traitement prioritaire si vous la choisissez.`,
      },
      {
        question: `Le traitement prioritaire est-il obligatoire ?`,
        answer: `Non. C'est une option à ${eur(PRIORITY, "fr")} par dossier, proposée lorsqu'une ligne approche de sa prescription. Elle place votre dossier en tête de notre file de préparation et de dépôt ; elle ne raccourcit pas l'instruction par l'administration.`,
      },
      {
        question: `Combien de temps avant de recevoir le remboursement ?`,
        answer: `Cela dépend de l'administration concernée. Comptez plusieurs mois, et parfois plus de douze. Nous communiquons des fourchettes constatées par pays, jamais un délai garanti.`,
      },
      {
        question: `Combien d'années en arrière peut-on remonter ?`,
        answer: `De ${minSol} à ${maxSol} ans selon le pays de la société, avec des règles de calcul différentes d'un État à l'autre. Le calculateur de délais vous donne la date limite pour chaque dividende.`,
      },
      {
        question: `Puis-je récupérer la retenue sur des titres détenus dans un PEA ou une assurance-vie ?`,
        answer: `La situation diffère de celle d'un compte-titres : le titulaire des titres, les justificatifs disponibles et le traitement fiscal français ne sont pas les mêmes. Chaque cas se vérifie au diagnostic, et il arrive que la conclusion soit « rien à réclamer ».`,
      },
      {
        question: `Mon courtier ne peut-il pas s'en occuper ?`,
        answer: `Quelques banques privées le font. La plupart des courtiers en ligne ne proposent pas la réclamation après coup ; ils peuvent en revanche appliquer le taux réduit dès le versement dans certains pays, et délivrer les attestations nécessaires.`,
      },
      {
        question: `Puis-je changer d'avis après avoir signé ?`,
        answer: `Oui. Un consommateur qui contracte à distance dispose de 14 jours pour se rétracter, et le mandat reste ensuite révocable à tout moment par écrit, sans frais. Seules les demandes déjà déposées et qui aboutissent donnent lieu à commission.`,
      },
      {
        question: `FiscalPlace me conseille-t-il sur mes placements ?`,
        answer: `Non. Nous réalisons des démarches administratives et fiscales de récupération. Nous ne délivrons ni conseil fiscal personnalisé ni recommandation d'investissement.`,
      },
    ],
  },

  // ───────────────────────────── Conclusion
  { type: "h2", text: `Ce qu'il faut retenir avant de vous décider` },
  {
    type: "p",
    text: `Un bon service de récupération se reconnaît à ce qu'il vous dit avant de signer : combien il pense récupérer, ce qu'il facturera sur le montant réellement remboursé, ce que vous devrez en cas d'échec, et à quelle date chaque ligne sera perdue. Si l'une de ces quatre réponses manque, continuez à chercher. Et si votre dossier se limite à un pays et à un petit montant, le faire vous-même reste une décision raisonnable.`,
  },
  {
    type: "p",
    text: `Ne rien décider a aussi un coût. Les délais de réclamation courent de ${minSol} à ${maxSol} ans selon les pays, et une ligne prescrite ne se rattrape pas. Chaque année d'attente retire une année de dividendes du champ de ce qui peut encore être réclamé.`,
  },
  {
    type: "p",
    text: `La suite logique tient en deux gestes. Passez vos dividendes dans le simulateur pour connaître le montant, la commission et votre net. Puis contrôlez l'échéance de vos lignes les plus anciennes avec le calculateur de délais. Vous saurez en quelques minutes si le sujet mérite un dossier.`,
  },
  {
    type: "p",
    text: `Notre rôle, si vous décidez de déléguer, est celui que décrit ce guide : monter le dossier, le déposer à temps et le suivre jusqu'au virement, contre une commission publique prélevée uniquement sur ce qui revient. Si votre situation appelle une autre solution, nous vous le dirons au diagnostic.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Demander un avis sur mon dossier`,
    note: `Diagnostic gratuit, sans engagement. Aucun honoraire si rien n'est récupéré.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In brief`,
    text: `Choose a withholding tax recovery service on five points, in this order: is there actually anything to recover, what is the fee calculated on, what do you pay if the claim fails, does the provider cover your countries and your broker, and who holds the money between the tax office and you. There is no single "best" service. For one country and a small amount, doing it yourself is often the right call; with several countries or several years, delegating on a success-fee basis starts to make sense. At FiscalPlace the grid is public: a marginal fee of ${pct(tier1.rate, "en")} down to ${pct(tier4.rate, "en")} of the amount actually recovered, a ${eur(FLOOR, "en")} floor, a ${eur(CAP, "en")} cap per claim, and nothing if the claim fails.`,
  },
  {
    type: "p",
    text: `You have spotted the line on your statement: ${pct(ch.statutoryRate, "en")} withheld in Switzerland, ${pct(de.statutoryRate, "en")} in Germany, when the tax treaty with France limits withholding to ${pct(chTreaty, "en")} in both cases. The difference is yours, but it does not come back by itself. It has to be claimed, country by country, with the right form, the right supporting documents, and before a deadline nobody will remind you of.`,
  },
  {
    type: "p",
    text: `At this point most investors hesitate between three courses: handle it themselves, hand the file to a provider, or let it go. This guide is written for those seriously considering the second. It explains what a full recovery service covers, how to compare several of them, what it really costs, when you are better off without one, and how a claim runs from the first statement to the bank transfer.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Who is writing, and within what limits`,
    text: `FiscalPlace sells the service described here, so we are not a neutral party. Every price quoted comes from our public grid and every rate from our country database (version ${DATA_VERSION}), both of which you can check on this site. Market ranges reflect commonly observed practice and are rarely published by the firms concerned. Finally, FiscalPlace carries out administrative and tax filings; this guide is neither personalised tax advice nor an investment recommendation.`,
  },

  // ───────────────────────────── Definition
  { type: "h2", text: `What is a withholding tax recovery service?` },
  {
    type: "p",
    text: `When a foreign company pays a dividend to a non-resident, its country deducts withholding tax at the domestic rate. The tax treaty with your country of residence almost always sets a lower rate. If your intermediary did not obtain the reduced rate at the time of payment, you were charged more than the treaty allows, and the excess can be claimed back from the tax authority of the company's country.`,
  },
  {
    type: "p",
    text: `A full recovery service handles that claim from start to finish, in your name. In practice it reads your statements, identifies the over-withheld lines, checks that the filing deadline has not passed, gathers the documents, completes each country's forms, files the claims, answers the tax office's questions and follows the file until the refund arrives. For private investors the most common pricing is a success fee: a percentage of what actually comes back.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Withheld in Switzerland (${pct(ch.statutoryRate, "en")}) on ${eur(chGross, "en")} of gross dividends`,
    withheldAmount: eur(chWithheld, "en"),
    owedLabel: `Due under the treaty (${pct(chTreaty, "en")})`,
    owedAmount: eur(chOwed, "en"),
    treatyRef: `ART. 11 FR-CH TAX TREATY`,
    recoverLabel: `Recoverable over-withholding`,
    recoverAmount: eur(chRecoverable, "en"),
    footnote: `Illustrative example for a French tax resident. FiscalPlace fee on this amount: ${eur(round2(chFee.fee), "en")}, leaving you ${eur(round2(chFee.net), "en")} net. Indicative rates from our country database; every claim is verified before filing.`,
  },
  { type: "h3", text: `What does the full service include at FiscalPlace?` },
  {
    type: "p",
    text: `The scope is set out on [the recovery service page](${href("en", "serviceRecovery")}). It comes down to eight steps, all covered by the success fee:`,
  },
  {
    type: "ol",
    items: [
      `**Line-by-line diagnostic** of your statements, free of charge, including when the conclusion is "nothing to recover".`,
      `**Document collection**: a personalised list, chasing your broker where needed, and a check of every document before the file is assembled.`,
      `**Mandate**, signed electronically, stating the countries, periods and accounts it covers.`,
      `**Country forms**, generated and checked for each tax authority.`,
      `**Filing**, online where the authority allows it and on paper otherwise.`,
      `**Follow-up and replies** to requests for further information during processing.`,
      `**Reconciliation** of each refund received against the claim it relates to.`,
      `**Payment of the net amount**, with a fee statement and the documents you need for your own tax return.`,
    ],
  },
  { type: "h3", text: `What is not included?` },
  {
    type: "ul",
    items: [
      `**Disbursements** paid to third parties (a certificate issued by a tax office, an apostille, a custodian confirmation, international transfer charges). They are passed on at cost, announced before they are incurred, and remain due even if the claim fails, because they were paid to someone other than us.`,
      `**Priority handling**, an option charged at ${eur(PRIORITY, "en")} per claim close to its limitation date, on top of the success fee. It moves your file to the front of our queue; it does not speed up the foreign tax office.`,
      `**Litigation**: challenging a rejection before a foreign court is a lawyer's job, not a filing service's.`,
      `**Personalised tax advice**: we will not tell you what to buy or how to structure your assets.`,
      `**The outcome**: the decision belongs to each tax authority. We commit to the quality of the file and the diligence of the follow-up, never to the result or the timing.`,
    ],
  },

  // ───────────────────────────── 1. How to choose
  { type: "h2", text: `How do you choose a withholding tax recovery service?` },
  {
    type: "p",
    text: `The criteria below are ranked by importance. The first two are enough to avoid most bad decisions; the rest separate serious offers from one another.`,
  },
  { type: "h3", text: `1. First check that there is something to recover` },
  {
    type: "p",
    text: `No provider can create a right to a refund. Everything depends on the gap between the rate withheld and the treaty rate, country by country. The table below gives that gap for a French tax resident across the ${GAP_COUNTRIES.length} countries in our database where it is positive. It reaches ${pct(maxGap, "en")} of the gross dividend in the most favourable case.`,
  },
  {
    type: "table",
    caption: `Recoverable gap for an individual resident in France for tax purposes, on dividends from shares held in an ordinary brokerage account. Indicative data from our country database (version ${DATA_VERSION}); not a commitment, and every claim is verified before filing.`,
    headers: [
      `Company's country`,
      `Rate withheld`,
      `Treaty rate`,
      `Recoverable gap`,
      `Time limit to claim`,
      `Reduced rate available at payment`,
      `Online filing`,
    ],
    rows: countryRows("en"),
  },
  {
    type: "p",
    text: `Two lessons follow. First, some countries leave little or nothing to claim: the [United Kingdom](${countryHref("en", gb.slug.en)}) does not withhold on ordinary dividends, and the Dutch rate of ${pct(nl.statutoryRate, "en")} already matches the treaty rate. We keep the list up to date in [countries with nothing to recover](${articleHref("en", S.nothing.en)}), worth reading before you approach anyone. Second, where the reduced rate can be obtained at the time of payment, the matter is sometimes settled by a single form lodged with your broker, as with the W-8BEN in the [United States](${countryHref("en", us.slug.en)}).`,
  },
  {
    type: "p",
    text: `The quickest way to see where you stand is [the simulator](${href("en", "simulator")}): you enter the country, your residence and the gross dividend, and it shows the estimated over-withholding, the fee and your net. Below ${eur(SMALL_CLAIM_ADVICE_THRESHOLD, "en")} recoverable, it tells you the net gain becomes marginal.`,
  },
  { type: "h3", text: `2. Get the full price in writing before you send any statements` },
  {
    type: "p",
    text: `A percentage alone tells you very little. Four details change everything:`,
  },
  {
    type: "ul",
    items: [
      `**The basis of calculation.** Is the fee charged on the amount claimed or on the amount actually refunded? Only the second aligns your interests with the provider's.`,
      `**The scale.** A single rate, or a sliding scale? And if it slides, is it applied by band, like income tax, or to the whole amount at once?`,
      `**The minimum and the maximum.** An undisclosed minimum charge can swallow most of a small refund. A cap, by contrast, protects large claims.`,
      `**Additional charges.** Set-up fees, administration fees, a compulsory subscription, marked-up disbursements: ask for the complete list.`,
    ],
  },
  {
    type: "p",
    text: `Many firms in this market publish no prices and only quote after a sales call. We explained the reasons for that silence in [why providers hide their pricing](${articleHref("en", S.hidden.en)}). A grid you can read alone, without handing over your phone number, is a selection criterion in its own right.`,
  },
  { type: "h3", text: `3. Ask what you pay if the claim fails` },
  {
    type: "p",
    text: `A claim can be rejected, go unanswered or succeed only in part. Under a properly built success-fee model you then owe no fee at all, minimum included. Check three points in the contract: how "success" is defined (a refund received, not merely a claim filed), what happens to disbursements, and what applies if the authority refunds only part of the sum. The most common grounds for refusal are described in [seven reasons refund claims get rejected](${articleHref("en", S.rejections.en)}); a serious provider should be able to tell you which of them apply to your file.`,
  },
  { type: "h3", text: `4. Check the coverage: your countries, your broker, your status` },
  {
    type: "p",
    text: `A provider can be excellent on Switzerland and have no idea how to proceed in Italy. Ask for the list of countries it actually handles and, for each, the form it uses. Check too that your way of holding securities is supported: an account with an online broker, a private bank, several custodians, a holding company. The difficulty often sits in the custody chain: some authorities require a confirmation from every intermediary between the company and you, and not every broker issues one willingly. Our [comparison of FiscalPlace and your broker or custodian](${articleHref("en", S.broker.en)}) sets out what each can do.`,
  },
  { type: "h3", text: `5. Have every line dated against its limitation period` },
  {
    type: "p",
    text: `Each country sets its own time limit, from ${minSol} to ${maxSol} years in our database, sometimes counted to the end of a calendar year and sometimes from date to date. A provider that cannot give you the filing deadline line by line is working blind. Ask also about its policy on time-barred lines: filing them anyway wastes everyone's time. You can check for yourself with [the deadline calculator](${href("en", "solCalculator")}) and the [ranking of limitation periods by country](${articleHref("en", S.sol.en)}).`,
  },
  { type: "h3", text: `6. Read the mandate: scope, revocation, flow of funds` },
  {
    type: "p",
    text: `To act, the provider needs a mandate. Three clauses deserve a careful read. Scope: countries, years and accounts should be listed, not left open. Revocation: can you end it at any time, at no cost, and what happens to a claim already filed? Flow of funds: does the refund reach your account directly, or does it pass through the provider, which takes its fee before paying you the balance? In the second case, ask which account receives the funds and how soon they are passed on. Our own rules are in [the terms of sale](${href("en", "termsOfSale")}): the mandate can be revoked at any time in writing, with no fee and no reason required.`,
  },
  { type: "h3", text: `7. Assess how transparent the tracking is` },
  {
    type: "p",
    text: `A foreign tax claim can take more than a year. During that time you should be able to see where each claim stands: filed, under review, supplemented, refunded, rejected. Ask to see the tracking tool before you sign, and how often you will receive updates. Ask, lastly, who answers when you write, and how quickly.`,
  },
  { type: "h3", text: `Twelve questions to ask before you sign` },
  {
    type: "ol",
    items: [
      `For which countries and years do you expect to recover something, and how much?`,
      `Which lines do you regard as time-barred or unrecoverable, and why?`,
      `Is the fee calculated on the amount refunded or on the amount claimed?`,
      `Is the scale applied band by band or to the total?`,
      `Is there a minimum charge, a cap, or any administration fee?`,
      `What do I owe if the claim is rejected, or refunded only in part?`,
      `Which disbursements do you expect, for how much, and will you tell me before incurring them?`,
      `Which documents must I provide, and which will you request from my broker?`,
      `Which account does the tax office pay the refund into, and how soon do you pass the net on to me?`,
      `Can I revoke the mandate, on what terms, and what happens to claims already filed?`,
      `What processing time do you typically see for each of my countries, without commitment?`,
      `Who is the controller of my personal data, where is it hosted, and how long do you keep it?`,
    ],
  },
  { type: "h3", text: `The most common traps` },
  {
    type: "ul",
    items: [
      `**A low rate hiding a high minimum.** On a small claim it is the minimum that sets the price, not the percentage.`,
      `**A sliding scale applied to the whole amount.** One extra euro recovered can then reduce your net; a band-by-band scale avoids that cliff edge.`,
      `**A fixed fee paid upfront.** It remains due if the claim fails, so the risk sits entirely with you.`,
      `**A promised timescale.** Nobody controls a foreign tax office's calendar. A guaranteed deadline is a warning sign, not a selling point.`,
      `**A promised result.** The same applies: a complete claim filed in time can still be refused.`,
      `**An unlimited mandate.** A mandate covering "all countries, all periods, all accounts" commits you further than you intended.`,
      `**A paid diagnostic.** You should not have to pay to learn that there is nothing to recover.`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Calculate my refund`,
    note: `Free, no account needed. The result shows the fee and your net.`,
  },

  // ───────────────────────────── 2. Which is best
  { type: "h2", text: `Which is the best withholding tax recovery service?` },
  {
    type: "p",
    text: `It depends on your file. To our knowledge there is no independent ranking of providers in this market, and we are not going to invent one. What can be said responsibly is which solution suits which situation. Four variables drive the decision: the amount at stake, the number of countries, the number of years to go back, and the time you are prepared to give it.`,
  },
  {
    type: "table",
    caption: `A reading grid by typical situation. The thresholds are orders of magnitude meant to guide your thinking, not rules.`,
    headers: [`Your situation`, `Solution that generally fits best`, `Why`],
    rows: [
      [
        `One country, one year, under ${eur(floorBreakEven, "en")} to recover`,
        `Do it yourself, or let it go`,
        `Any minimum charge weighs heavily on so small an amount; with us, the ${eur(FLOOR, "en")} floor then pushes the effective rate above ${pct(tier1.rate, "en")}`,
      ],
      [
        `US shares only`,
        `A valid W-8BEN with your broker`,
        `The reduced rate applies at payment, so there is nothing left to claim afterwards`,
      ],
      [
        `One or two countries with online filing, a few hundred euros, time to spare`,
        `Doing it yourself remains reasonable`,
        `The procedure can be learned, and pays off if you repeat it every year`,
      ],
      [
        `Three or more countries, several years, several brokers`,
        `A full success-fee service`,
        `The time cost and the risk of error grow with each country; on a success fee, the risk of failure is not yours`,
      ],
      [
        `A line close to its limitation date`,
        `A service able to file quickly, with priority handling`,
        `As a general rule the filing date is what counts; learning under time pressure costs claims`,
      ],
      [
        `Holding company, family office, more than ${eur(PRICING.institutionalThreshold, "en")} at stake`,
        `An institutional quote, benchmarked against your custodian and a law firm`,
        `At that scale a tailored approach is justified and prices are negotiable`,
      ],
      [
        `A rejection already notified, or a dispute over beneficial ownership`,
        `A tax lawyer`,
        `That is litigation, not an administrative filing`,
      ],
    ],
  },
  { type: "h3", text: `How do you rank two comparable offers?` },
  {
    type: "p",
    text: `If you are torn between two success-fee providers, compare them on the net amount you keep, not on the headline rate. Ask each for a quote on your actual file: estimated amount, fee, foreseeable disbursements, net. Then separate them on the clarity of the contract (failure, revocation, flow of funds), on coverage of your countries, and on the quality of tracking. The timescale quoted should not enter the ranking: it depends on the tax office, not on the provider.`,
  },
  { type: "h3", text: `When is FiscalPlace not the right choice?` },
  {
    type: "ul",
    items: [
      `Your over-withholding is below ${eur(SMALL_CLAIM_ADVICE_THRESHOLD, "en")}: the fee would be ${eur(round2(cSmall.fee), "en")} and you would keep ${eur(round2(cSmall.net), "en")}. The simulator will tell you so before we do.`,
      `Your dividends come from countries with no gap, or sit in a wrapper where a claim is not open on the same terms.`,
      `You enjoy handling this kind of paperwork and have only one country to deal with: our [comparison of doing it yourself and delegating](${articleHref("en", S.diy.en)}) gives you the route.`,
      `Your file is contentious: you need a lawyer.`,
      `You are looking for advice on what your portfolio should hold: that is not our trade.`,
    ],
  },

  // ───────────────────────────── 3. Differences
  {
    type: "h2",
    text: `What is the difference between a success-fee service, a fixed-fee provider, a tax lawyer and your broker?`,
  },
  {
    type: "p",
    text: `Four kinds of firm can help you recover over-withheld tax. They do not sell the same thing, and they do not place the risk on the same person.`,
  },
  {
    type: "table",
    caption: `Indicative comparison of commonly observed practice. Third-party price ranges are, for the most part, not published by the firms concerned; always ask for a written quote.`,
    headers: [
      `Criterion`,
      `Full success-fee service`,
      `Fixed-fee provider`,
      `Tax lawyer`,
      `Broker or custodian`,
      `Doing it yourself`,
    ],
    rows: [
      [
        `How it is paid`,
        `A percentage of the amount refunded`,
        `A fixed price per form or per claim`,
        `Time-based fees, sometimes with a result-based supplement`,
        `A charge per operation, or a service reserved for certain clients`,
        `Your time and the disbursements`,
      ],
      [
        `Order of magnitude`,
        `Often 15 to 35%; at FiscalPlace, ${pct(tier1.rate, "en")} down to ${pct(tier4.rate, "en")} by band`,
        `From a few tens to a few hundred euros per filing`,
        `Several hundred euros an hour`,
        `Highly variable, often not offered to private investors`,
        `A few hours to a few days per country the first time`,
      ],
      [
        `Payment if the claim fails`,
        `No fee (disbursements aside)`,
        `The fixed fee remains due`,
        `Time spent remains due`,
        `Charges generally remain due`,
        `The time is lost`,
      ],
      [`Who bears the risk`, `The provider`, `You`, `You`, `You`, `You`],
      [
        `Scope`,
        `From diagnostic to payment`,
        `Often preparation of the form only`,
        `From advice to litigation`,
        `Depends on the market and the institution`,
        `Everything, on your own`,
      ],
      [
        `Suited to`,
        `Several countries, several years, medium to large amounts`,
        `A single, simple filing`,
        `Disputes, complex structures, very large amounts`,
        `Private banking clients, reduced rate at payment`,
        `One country, a small amount, time available`,
      ],
      [
        `Main point to watch`,
        `Hidden minimum, definition of success`,
        `No stake in the result`,
        `Unpredictable cost`,
        `Service often unavailable to an individual`,
        `Formal errors and limitation dates`,
      ],
    ],
  },
  { type: "h3", text: `Refund, relief at source, tax credit: three mechanisms not to confuse` },
  {
    type: "p",
    text: `Part of the confusion comes from vocabulary. Three separate mechanisms deal with foreign withholding tax, and a recovery service acts on only one of them.`,
  },
  {
    type: "table",
    caption: `The three mechanisms, for a French tax resident. A general outline: the exact rules depend on each treaty and on your own position.`,
    headers: [`Mechanism`, `What it deals with`, `When it applies`, `Who handles it`],
    rows: [
      [
        `Relief at source`,
        `The treaty rate is applied when the dividend is paid`,
        `Before payment, if the required form is in place`,
        `You and your broker (the W-8BEN in the United States, for example)`,
      ],
      [
        `Refund (recovery)`,
        `The gap between the rate withheld and the treaty rate`,
        `After payment, within the country's time limit`,
        `You, or a recovery service acting under mandate`,
      ],
      [
        `Tax credit in France`,
        `The share of withholding that stays abroad at the treaty rate`,
        `In your income tax return, as the applicable treaty provides`,
        `You, in your return (or your usual adviser)`,
      ],
    ],
  },
  {
    type: "p",
    text: `Put differently, the French tax credit in principle offsets only the withholding due under the treaty. The excess withheld beyond it is not wiped out by your French return: it has to be claimed from the company's country. The country-by-country detail of the first two routes is in [relief at source or refund](${articleHref("en", S.relief.en)}), and the specific case of the French share savings plan in [PEA or brokerage account for foreign dividends](${articleHref("en", S.pea.en)}).`,
  },

  // ───────────────────────────── Cost
  { type: "h2", text: `How much does a recovery service really cost?` },
  {
    type: "p",
    text: `The real cost adds up three items: the success fee, any disbursements and, where relevant, a priority handling option. Our scale is marginal: each band of the amount recovered is charged at its own rate, and the rate of one band never applies to the whole.`,
  },
  {
    type: "table",
    caption: `FiscalPlace scale, applied only to the amount actually recovered. The reference grid is the one on the pricing page.`,
    headers: [`Band of the amount recovered`, `Rate applied to the band`],
    rows: [
      [`Up to ${eur(tier1.upTo, "en")}`, pct(tier1.rate, "en")],
      [`From ${eur(tier1.upTo, "en")} to ${eur(tier2.upTo, "en")}`, pct(tier2.rate, "en")],
      [`From ${eur(tier2.upTo, "en")} to ${eur(tier3.upTo, "en")}`, pct(tier3.rate, "en")],
      [`Above ${eur(tier3.upTo, "en")}`, `${pct(tier4.rate, "en")}, with an institutional quote`],
    ],
  },
  {
    type: "p",
    text: `Two limits frame the result. The ${eur(FLOOR, "en")} floor per successful claim, never charged upfront and never on failure, bites below roughly ${eur(floorBreakEven, "en")} recovered. The ${eur(CAP, "en")} cap per claim bites from roughly ${eur(capThreshold, "en")} recovered: beyond that, every additional euro is yours in full.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Assumptions behind the examples`,
    text: `The amounts in the next table are fictitious, chosen to illustrate the floor, each band and the cap. They say nothing about what a given file will allow you to recover, nor about the outcome of any claim. Disbursements, if any, are not included.`,
  },
  {
    type: "table",
    caption: `Six examples calculated with the public grid. Effective rate = fee divided by the amount recovered.`,
    headers: [`Amount recovered`, `Fee`, `Effective rate`, `Net to you`],
    rows: feeRows("en"),
  },
  {
    type: "p",
    text: `How to read it: on ${eur(600, "en")} recovered, the fee is ${eur(round2(c600.fee), "en")}. On ${eur(12_000, "en")}, it is ${eur(round2(c12k.fee), "en")}, an effective rate of ${pct1(c12k.effectiveRate, "en")} rather than ${pct(tier1.rate, "en")}. On ${eur(30_000, "en")}, it is ${eur(round2(c30k.fee), "en")}, or ${pct1(c30k.effectiveRate, "en")}. The full reasoning, and the comparison with other billing models, is in [how much recovery costs](${articleHref("en", S.cost.en)}); how we earn our living is laid out plainly in [how we get paid](${href("en", "howWeGetPaid")}).`,
  },
  { type: "h3", text: `What charges can come on top of the success fee?` },
  {
    type: "ul",
    items: [
      `**Disbursements at cost**, with receipts, announced before they are incurred.`,
      `**Priority handling** at ${eur(PRIORITY, "en")} per claim close to its limitation date, at your request.`,
      `**One-off services**, if you need them separately: a certificate of tax residence at ${eur(PRICING.fixedServices.residenceCertificate, "en")}, a W-8BEN at ${eur(PRICING.fixedServices.w8ben, "en")}, ITIN assistance at ${eur(PRICING.fixedServices.itin, "en")} (deducted from the success fee if you then move to full recovery).`,
      `**A monitoring subscription**, optional: ${eur(PRICING.subscription.monthly, "en")} a month or ${eur(PRICING.subscription.yearly, "en")} a year per portfolio. It is never a condition of recovery.`,
    ],
  },
  {
    type: "p",
    text: `There is no set-up fee, no administration fee and no paid diagnostic. The whole grid can be read on [the pricing page](${href("en", "pricing")}).`,
  },
  { type: "h3", text: `And the cost of doing it yourself?` },
  {
    type: "p",
    text: `It is not zero. Allow for the time to identify the right form, obtain a residence certificate stamped by your tax office, ask your broker for the confirmations required, complete a claim in a foreign language and follow the reply. A first claim in a given country often takes several hours; later ones go faster. The main risk is not the time. It is the formal error discovered too late, once the time limit has passed.`,
  },

  // ───────────────────────────── 4. Alternatives
  { type: "h2", text: `What are the alternatives to a recovery service?` },
  {
    type: "p",
    text: `Delegating is one option among six. Each has its own area of relevance.`,
  },
  { type: "h3", text: `Filing the claim yourself` },
  {
    type: "p",
    text: `This is the most direct alternative, and an entirely legitimate one. The forms are public, several authorities accept online filing, and our [list of refund forms by country](${articleHref("en", S.forms.en)}) tells you which to use. The advantage: you keep the whole refund. The limits: the learning time, the language, getting confirmations out of your broker, and the absence of a safety net if the claim comes back incomplete a few weeks before the limitation date.`,
  },
  { type: "h3", text: `Getting the reduced rate when the dividend is paid` },
  {
    type: "p",
    text: `Where the country allows it and your intermediary knows how to set it up, this is the best solution: there is nothing left to claim. In the United States, a valid [W-8BEN form](${href("en", "serviceW8ben")}) brings withholding down from ${pct(us.statutoryRate, "en")} to ${pct(treatyRateFor(us, "FR"), "en")}. Elsewhere the procedure sometimes exists on paper without being available to an individual at an online broker. Our [relief at source](${href("en", "serviceReliefAtSource")}) service deals with those cases; it acts on future dividends, not on those already paid.`,
  },
  { type: "h3", text: `Going through your broker or bank` },
  {
    type: "p",
    text: `Some private banks and custodians offer a reclaim service, sometimes included and sometimes charged per operation. Most mass-market online brokers do not: at best they issue the confirmations you will need. Put the question to your intermediary in writing before looking elsewhere.`,
  },
  { type: "h3", text: `Instructing a tax lawyer or an accountant` },
  {
    type: "p",
    text: `This is the right route when the file goes beyond a simple filing: a rejection to challenge, a complex holding structure, a beneficial ownership question, very large amounts. For a standard claim on portfolio dividends, time-based billing is rarely competitive.`,
  },
  { type: "h3", text: `Reducing the problem at source through how you hold your investments` },
  {
    type: "p",
    text: `The country where an exchange-traded fund is domiciled, the wrapper in which you hold your securities and the broker you use all change the withholding you bear. Those choices belong to your own strategy and your usual adviser, not to us. To understand the mechanics without any recommendation, you can read [ETFs domiciled in Ireland or in the United States](${articleHref("en", S.etf.en)}).`,
  },
  { type: "h3", text: `Doing nothing` },
  {
    type: "p",
    text: `This is the default for many investors, and it has a price: every year, lines reach their limitation date and drop out of reach for good. We put a figure on that in [the true cost of doing nothing](${articleHref("en", S.nothingDone.en)}). Waiting for a European simplification is no solution either for dividends already paid: the so-called FASTER directive is due to apply only from 2030, and it does not reopen time-barred years ([our briefing on the FASTER directive](${articleHref("en", S.faster.en)})).`,
  },
  { type: "h3", text: `When should you not sign up for a recovery service?` },
  {
    type: "ul",
    items: [
      `When the gap is zero or the line is time-barred. If the date has passed, first read [what to do when the limitation period has expired](${articleHref("en", S.missed.en)}).`,
      `When the recoverable amount is so small that the minimum fee absorbs most of it.`,
      `When the reduced rate can be obtained at payment with a single form.`,
      `When you cannot supply the essential documents (detailed statements, proof of tax residence): without them no provider will obtain the refund.`,
      `When the contract on offer does not clearly answer the twelve questions listed above.`,
    ],
  },

  // ───────────────────────────── 5. Market & next steps
  { type: "h2", text: `What does the market offer, and how do you go ahead?` },
  { type: "h3", text: `What kinds of firm offer this service?` },
  {
    type: "ul",
    items: [
      `**Success-fee recovery specialists**, historically focused on institutions and large fortunes, with prices negotiated case by case.`,
      `**Online services for private investors**, which appeared more recently, with a digital journey and, for a few, a published grid. FiscalPlace belongs to this category.`,
      `**Custodians and private banks**, which treat reclaims as an add-on to safekeeping.`,
      `**Law and accountancy firms**, for complex or contentious files.`,
      `**Fixed-fee providers**, which prepare a form without following the claim.`,
    ],
  },
  {
    type: "p",
    text: `To place these categories side by side, [our comparison page](${href("en", "comparison")}) takes the criteria of this guide and sets them out as a grid.`,
  },
  { type: "h3", text: `The steps of a claim at FiscalPlace` },
  {
    type: "ol",
    items: [
      `**Estimate.** You use the simulator, or drop a statement into [the statement reader](${href("en", "statementReader")}), to get a first figure.`,
      `**Free diagnostic.** We go through your statements line by line: country, rate applied, treaty rate, deadline. You receive the list of recoverable lines, those that are time-barred and those with nothing to claim.`,
      `**Quote.** Estimated amount, fee calculated with the public grid, foreseeable disbursements, expected net.`,
      `**Mandate.** You sign electronically a mandate limited to the countries, periods and accounts selected.`,
      `**Documents.** You send what is requested; we check each item before assembling the file.`,
      `**Filing.** Claims are filed with each authority, starting with the lines closest to their deadline.`,
      `**Processing.** We answer requests for further information and chase. You follow the status of each claim in your client area.`,
      `**Refund.** Each payment is matched to its claim; you receive the net, the statement and the supporting documents.`,
    ],
  },
  {
    type: "p",
    text: `The journey is described step by step, with what can go wrong at each stage, on [the "how it works" page](${href("en", "howItWorks")}).`,
  },
  { type: "h3", text: `Which documents should you prepare?` },
  {
    type: "ul",
    items: [
      `**Account statements or dividend advices** showing, for each dividend, the gross amount, the tax withheld and the payment date.`,
      `A valid **identity document**.`,
      `**Proof of tax residence** for the years concerned. Depending on the country, this is a certificate stamped by your tax office; we explain the procedure in [the tax residence certificate and form 5000](${articleHref("en", S.cert.en)}).`,
      `For some countries, **confirmations from your broker or custodian** that you held the securities and suffered the withholding.`,
      `**Bank details** for the payment.`,
      `For a company: a registration extract, evidence of the holding chain and the signatory's authority.`,
    ],
  },
  { type: "h3", text: `What timescales should you expect?` },
  {
    type: "p",
    text: `Separate three durations. Preparation depends mostly on how quickly the documents are gathered, the broker's confirmations in particular. Processing depends on the tax office: it runs to months, and some exceed twelve. We give observed ranges, never a commitment. The limitation period, finally, is the one date that cannot be negotiated: from ${minSol} years (${shortestSolNames("en")}) to ${maxSol} years across the countries in our database. As a general rule it is the filing date that counts: a claim filed in time can be processed after the deadline.`,
  },
  { type: "h3", text: `Can you withdraw, or revoke the mandate?` },
  {
    type: "p",
    text: `Yes, on two grounds. If you are a consumer contracting at a distance, you have the statutory 14-day withdrawal period, with no reason and no penalty. Withdrawing from a mandate under which no claim has yet been filed costs nothing, since the diagnostic is free. If a limitation date is close, you can expressly ask us to start without waiting for that period to end. Separately, the mandate remains revocable at any time in writing, with no fee and no reason required. Claims already filed then run their course; if one of them succeeds, the fee remains due on that refund, as do disbursements already incurred. Nothing is due for claims not yet filed.`,
  },
  { type: "h3", text: `Where can you get an opinion before deciding?` },
  {
    type: "p",
    text: `Start with the self-service tools: the simulator for the amount, the deadline calculator for the urgency, [the FAQ](${href("en", "faq")}) for special cases. If a question remains open, write to us from [the contact page](${href("en", "contact")}), attaching a statement if you wish: we reply on feasibility and cost, with no commitment on your side. For a question that touches your overall tax position, your accountant or lawyer remains the right person to ask.`,
  },

  // ───────────────────────────── Risks
  { type: "h2", text: `What are the risks and limits of a recovery service?` },
  {
    type: "ul",
    items: [
      `**Rejection.** A tax office can refuse a claim on formal or substantive grounds. You then owe no fee, but disbursements incurred with your agreement stay with you.`,
      `**Partial refund.** Some lines may be accepted and others not. The fee is calculated on what is actually refunded.`,
      `**Delay.** The wait can exceed a year, in most cases without interest. Do not count on this money by a given date.`,
      `**Limitation during the process.** A document requested late by the authority and supplied too late can sink a claim. Answering our requests promptly is part of your obligations.`,
      `**Exchange rates.** A refund paid in a foreign currency is converted at the rate on the day it is received, which may differ from the rate when the tax was withheld.`,
      `**Personal data.** You are handing over statements and identity documents. Check any provider's security policy; ours is on [the security and privacy page](${href("en", "security")}).`,
      `**Changing rules.** Rates, forms and procedures change. The data in this guide are those of our database at the update date; they are checked again for every claim.`,
      `**The lack of verifiable client reviews.** In a young market few providers have many reviews that can be checked. Our [reviews page](${href("en", "reviews")}) explains how we collect them and publishes no invented testimonial.`,
    ],
  },

  // ───────────────────────────── FAQ
  { type: "h2", text: `Your questions about choosing a recovery service` },
  {
    type: "faq",
    items: [
      {
        question: `Do I pay anything if my claim is refused?`,
        answer: `No fee: the success fee exists only on amounts actually refunded, and the ${eur(FLOOR, "en")} floor applies to successful claims only. The only sums that remain due are disbursements paid to third parties with your prior agreement.`,
      },
      {
        question: `From what amount is it worth it?`,
        answer: `Below roughly ${eur(floorBreakEven, "en")} recovered, the floor pushes the effective rate above ${pct(tier1.rate, "en")}. Below ${eur(SMALL_CLAIM_ADVICE_THRESHOLD, "en")}, the simulator tells you the net gain is marginal. Above that, it depends on the number of countries and the time you would have had to spend.`,
      },
      {
        question: `Do I have to pay anything upfront?`,
        answer: `Not for fees. The only amounts you may be asked for before the result are external disbursements, announced in advance, and the priority handling option if you choose it.`,
      },
      {
        question: `Is priority handling compulsory?`,
        answer: `No. It is an option at ${eur(PRIORITY, "en")} per claim, offered when a line is close to its limitation date. It puts your file at the front of our preparation and filing queue; it does not shorten the tax office's processing.`,
      },
      {
        question: `How long before I receive the refund?`,
        answer: `That depends on the tax office concerned. Allow several months, and sometimes more than twelve. We give observed ranges by country, never a guaranteed timescale.`,
      },
      {
        question: `How many years back can I go?`,
        answer: `From ${minSol} to ${maxSol} years depending on the company's country, with calculation rules that differ from one state to another. The deadline calculator gives you the cut-off date for each dividend.`,
      },
      {
        question: `Can I recover withholding on securities held in a PEA or a life insurance policy?`,
        answer: `The position differs from an ordinary brokerage account: the legal holder of the securities, the documents available and the French tax treatment are not the same. Each case is checked at the diagnostic stage, and the conclusion is sometimes "nothing to claim".`,
      },
      {
        question: `Can't my broker take care of it?`,
        answer: `A few private banks do. Most online brokers do not offer after-the-fact reclaims; they can, however, apply the reduced rate at payment in some countries, and issue the confirmations required.`,
      },
      {
        question: `Can I change my mind after signing?`,
        answer: `Yes. A consumer contracting at a distance has 14 days to withdraw, and the mandate then remains revocable at any time in writing, at no cost. Only claims already filed that go on to succeed give rise to a fee.`,
      },
      {
        question: `Does FiscalPlace advise me on my investments?`,
        answer: `No. We carry out administrative and tax filings to recover withholding tax. We give neither personalised tax advice nor investment recommendations.`,
      },
    ],
  },

  // ───────────────────────────── Conclusion
  { type: "h2", text: `What to remember before you decide` },
  {
    type: "p",
    text: `A good recovery service shows in what it tells you before you sign: how much it expects to recover, what it will charge on the amount actually refunded, what you will owe if the claim fails, and the date on which each line will be lost. If one of those four answers is missing, keep looking. And if your file comes down to one country and a small amount, doing it yourself remains a reasonable decision.`,
  },
  {
    type: "p",
    text: `Not deciding has a cost too. Time limits run from ${minSol} to ${maxSol} years depending on the country, and a time-barred line cannot be revived. Each year of waiting removes a year of dividends from what can still be claimed.`,
  },
  {
    type: "p",
    text: `The logical next step takes two actions. Run your dividends through the simulator to see the amount, the fee and your net. Then check the deadline on your oldest lines with the deadline calculator. Within a few minutes you will know whether the matter deserves a file.`,
  },
  {
    type: "p",
    text: `Our role, if you decide to delegate, is the one this guide describes: assemble the file, lodge it in time and follow it through to the transfer, for a public fee taken only from what comes back. If your situation calls for a different solution, we will tell you so at the diagnostic stage.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Ask for an opinion on my file`,
    note: `Free diagnostic, no commitment. No fee if nothing is recovered.`,
  },
];

export const buyingGuideRecoveryService: Article = {
  id: "buying-guide-recovery-service",
  slug: SLUG,
  category: "comparisons",
  title: {
    fr: "Guide d'achat : comment choisir un service de récupération de retenue à la source",
    en: "Buying guide: how to choose a withholding tax recovery service",
  },
  description: {
    fr: "Comment choisir, quel est le meilleur, quelles différences, quelles alternatives et comment passer à l'acte : le guide complet pour décider de confier, ou non, la récupération de vos retenues à la source sur dividendes étrangers.",
    en: "How to choose, which is best, what the differences and alternatives are, and how to go ahead: the complete guide to deciding whether to delegate the recovery of withholding tax on your foreign dividends.",
  },
  updated: "2026-12-22",
  readingMinutes: 24,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["CH", "DE", "US", "CA"],
};
