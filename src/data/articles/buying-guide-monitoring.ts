import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { COUNTRIES, getCountryById, recoveryGap, solDeadline, treatyRateFor } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * BUYING GUIDE — monitoring & alerts subscription (per portfolio).
 * Answers the five purchase questions (how to choose, which is best, what
 * differs, which alternatives, which offers and how to subscribe). Every
 * price, rate and limitation period is computed from @/config/pricing and
 * @/data/countries at module load; nothing is restated by hand.
 */

const us = getCountryById("US")!;
const ch = getCountryById("CH")!;
const ca = getCountryById("CA")!;
const de = getCountryById("DE")!;
const gb = getCountryById("GB")!;

const eur = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "EUR", Number.isInteger(n) ? 0 : 2);
const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);
const isoOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dateOf = (d: Date, locale: Locale) => formatDate(isoOf(d), locale);

/* ---- Subscription arithmetic (from PRICING.subscription) ---- */
const monthly = PRICING.subscription.monthly;
const yearly = PRICING.subscription.yearly;
const monthlyOverYear = monthly * 12;
const yearlySaving = monthlyOverYear - yearly;
const yearlyPerMonth = Math.round((yearly / 12) * 100) / 100;
/** Number of full months after which the yearly plan is cheaper than paying monthly. */
const monthsToPreferYearly = Math.ceil(yearly / monthly);

const PORTFOLIO_COUNTS = [1, 3, 5, 10];
function costRows(locale: Locale): string[][] {
  return PORTFOLIO_COUNTS.map((n) => [
    String(n),
    eur(monthly * n, locale),
    eur(monthlyOverYear * n, locale),
    eur(yearly * n, locale),
    eur(yearlySaving * n, locale),
  ]);
}

/* ---- Limitation periods across the panel (countries with something to recover) ---- */
const panel = COUNTRIES.filter((c) => c.id !== "FR" && c.recoveryPotential !== "none");
const minYears = Math.min(...panel.map((c) => c.sol.years));
const maxYears = Math.max(...panel.map((c) => c.sol.years));
const shortest = panel.filter((c) => c.sol.years === minYears);
const shortestNames = (locale: Locale) =>
  shortest.map((c) => c.name[locale]).join(locale === "fr" ? ", " : ", ");
const calendarRuleCount = panel.filter((c) => c.sol.rule === "calendar-year-end").length;
const anniversaryRuleCount = panel.filter((c) => c.sol.rule === "anniversary").length;
const verifyCount = panel.filter((c) => c.sol.verify).length;
const noReliefCount = panel.filter((c) => !c.reliefAtSource).length;

/* ---- Worked deadlines (computed with solDeadline) ---- */
const CH_PAYMENT = "2023-05-10";
const CA_PAYMENT = "2024-06-14";
const chDeadline = solDeadline(ch, CH_PAYMENT);
const caDeadline = solDeadline(ca, CA_PAYMENT);
const US_PAYMENT = "2024-03-15";
const usDeadline = solDeadline(us, US_PAYMENT);

/* ---- Break-even figures ---- */
const chGap = recoveryGap(ch, "FR");
const usGap = recoveryGap(us, "FR");
const deGap = recoveryGap(de, "FR");
/** Smallest recovered amount whose net (after the public success fee) covers one yearly subscription. */
let breakEvenRecovered = 1;
while (breakEvenRecovered - computeCommission(breakEvenRecovered).fee < yearly) breakEvenRecovered += 1;
const breakEvenFee = computeCommission(breakEvenRecovered).fee;
/** Gross Swiss dividends that generate that recoverable amount for a French resident. */
const chGrossBreakEven = Math.ceil(breakEvenRecovered / chGap / 10) * 10;
/** Gross US dividends on which one lapsed W-8BEN year costs the price of the yearly plan. */
const usGrossBreakEven = Math.ceil(yearly / usGap / 10) * 10;

/* ---- Illustrative household (fictional figures, stated as such in the text) ---- */
const EX_CH_GROSS = 4_000;
const EX_DE_GROSS = 2_500;
const exChRecoverable = Math.round(EX_CH_GROSS * chGap * 100) / 100;
const exDeRecoverable = Math.round(EX_DE_GROSS * deGap * 100) / 100;
const exTotalRecoverable = Math.round((exChRecoverable + exDeRecoverable) * 100) / 100;
const exFee = Math.round(computeCommission(exTotalRecoverable).fee * 100) / 100;
const exNet = Math.round((exTotalRecoverable - exFee) * 100) / 100;
const exNetAfterSubscription = Math.round((exNet - yearly) * 100) / 100;

const fixed = PRICING.fixedServices;
const [tier1, , , tier4] = PRICING.successFeeTiers;

/* ---- Sibling article slugs ---- */
const SLUGS = {
  solRanking: {
    fr: "classement-delais-prescription-par-pays",
    en: "statute-of-limitations-ranking-by-country",
  },
  missed: {
    fr: "delai-de-prescription-depasse-que-faire",
    en: "missed-the-statute-of-limitations-what-now",
  },
  doingNothing: {
    fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source",
    en: "true-cost-of-doing-nothing-withholding-tax",
  },
  diy: {
    fr: "faire-soi-meme-vs-deleguer-remboursement",
    en: "diy-vs-delegating-your-refund-claim",
  },
  w8ben2023: {
    fr: "w-8ben-signe-en-2023-expire-31-decembre-2026",
    en: "w-8ben-signed-2023-expires-31-december-2026",
  },
  yearEnd: {
    fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
    en: "foreign-dividends-refund-deadlines-31-december-2026",
  },
  cost: {
    fr: "combien-coute-recuperation-withholding-tax",
    en: "cost-of-withholding-tax-recovery",
  },
  nothing: { fr: "pays-ou-rien-a-recuperer", en: "countries-with-nothing-to-recover" },
  brokers: { fr: "traitement-fiscal-par-courtier-compare", en: "broker-tax-handling-compared" },
  reliefVsRefund: {
    fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
    en: "relief-at-source-vs-refund-foreign-dividends",
  },
  faster: {
    fr: "directive-faster-retenue-a-la-source-2030",
    en: "eu-faster-directive-withholding-tax-2030",
  },
  etfDomicile: {
    fr: "etf-domicile-irlande-ou-etats-unis",
    en: "etf-domicile-ireland-or-united-states",
  },
  peaCto: {
    fr: "pea-ou-compte-titres-dividendes-etrangers",
    en: "pea-vs-brokerage-account-foreign-dividends",
  },
  rejections: {
    fr: "7-raisons-rejet-demande-remboursement",
    en: "7-reasons-withholding-refund-claims-get-rejected",
  },
  vsBroker: {
    fr: "fiscalplace-vs-courtier-depositaire",
    en: "fiscalplace-vs-your-broker-or-custodian",
  },
} as const;

const IRS_W8BEN = "https://www.irs.gov/forms-pubs/about-form-w-8-ben";
const CODE_CONSO = "https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006069565/";

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `Un abonnement de suivi ne récupère rien par lui-même : il vous évite de perdre un remboursement par simple oubli, parce qu'un délai de prescription est passé ou qu'un formulaire a expiré. Le nôtre coûte ${eur(monthly, "fr")} par mois ou ${eur(yearly, "fr")} par an et par portefeuille, sans engagement de durée, et aucune demande ne part sans votre accord. Il se justifie dès que vous détenez plusieurs comptes ou plusieurs pays et que les échéances ne tiennent plus dans un tableur. Avec un seul courtier, quelques lignes américaines et un W-8BEN à jour, nos outils gratuits suffisent : nous vous le disons plus bas, chiffres à l'appui.`,
  },
  {
    type: "p",
    text: `Vous avez sans doute déjà fait le plus difficile : comprendre qu'un fisc étranger prélève souvent plus que ce que la convention fiscale autorise, et que la différence se réclame. Le vrai danger vient ensuite, et il est silencieux. Chaque pays applique son propre délai de prescription, de ${minYears} à ${maxYears} ans dans notre panel, compté tantôt à la fin de l'année civile, tantôt à la date anniversaire du versement. Personne ne vous écrit quand un délai expire. Votre courtier ne vous prévient pas, l'administration étrangère encore moins. Le jour où vous vous en apercevez, la somme est perdue.`,
  },
  {
    type: "p",
    text: `Prenons un cas fictif, construit pour l'illustration. Claire détient trois comptes-titres : un chez une banque française, un chez un courtier en ligne néerlandais, un au nom de sa holding. Elle perçoit des dividendes suisses, allemands et américains. Un dividende suisse versé le ${formatDate(CH_PAYMENT, "fr")} se réclame jusqu'au ${dateOf(chDeadline, "fr")}. Un dividende canadien versé le ${formatDate(CA_PAYMENT, "fr")} se réclame jusqu'au ${dateOf(caDeadline, "fr")} : la même date, pour deux versements que treize mois séparent. Un dividende américain versé le ${formatDate(US_PAYMENT, "fr")} suit une autre logique encore, avec une échéance au ${dateOf(usDeadline, "fr")} selon la règle simplifiée de notre base. Multipliez par trois comptes, quatre ans d'historique et une quinzaine de lignes : le suivi à la main devient un travail en soi.`,
  },
  {
    type: "p",
    text: `Un abonnement de suivi et d'alertes est un service de veille : il contrôle chaque dividende étranger reçu, chiffre ce qui a été prélevé en trop, calcule la date limite de chaque réclamation et vous prévient avant l'échéance. Ce guide vous aide à décider si vous en avez besoin, à comparer les solutions qui existent, y compris les solutions gratuites et celles de nos concurrents, puis à souscrire sans mauvaise surprise si vous concluez que c'est utile. Nous vendons ce service : nous sommes donc juge et partie, et nous indiquons à chaque étape les cas où il ne vous servirait à rien.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Qu'est-ce qu'un abonnement de suivi des retenues à la source, et que fait-il réellement ?` },
  {
    type: "p",
    text: `Le mot « suivi » recouvre des réalités très différentes d'un prestataire à l'autre. Avant de comparer des prix, il faut savoir ce qui est surveillé. Pour une retenue à la source sur dividendes, quatre choses peuvent mal tourner sans que vous le sachiez.`,
  },
  {
    type: "ol",
    items: [
      `**Le taux appliqué n'est pas celui de la convention.** La Suisse prélève ${pct(ch.statutoryRate, "fr")} alors que la convention avec la France limite l'impôt à ${pct(treatyRateFor(ch, "FR"), "fr")} ; l'Allemagne prélève ${pct(de.statutoryRate, "fr")} pour un taux conventionnel de ${pct(treatyRateFor(de, "FR"), "fr")}. L'écart ne revient pas tout seul.`,
      `**Le délai pour réclamer est passé.** Les délais les plus courts de notre panel sont de ${minYears} ans (${shortestNames("fr")}). Passé ce délai, la demande est irrecevable, quel que soit le montant.`,
      `**Un formulaire a expiré.** Le W-8BEN, qui ramène la retenue américaine de ${pct(us.statutoryRate, "fr")} à ${pct(treatyRateFor(us, "FR"), "fr")}, expire à la fin de la troisième année civile qui suit sa signature. S'il n'est pas renouvelé, le taux plein revient sans préavis.`,
      `**Une nouvelle ligne est entrée en portefeuille.** Un arbitrage, une opération sur titres, un nouveau compte : chaque position ajoutée crée de nouvelles échéances que l'inventaire de l'an dernier ne contient pas.`,
    ],
  },
  {
    type: "p",
    text: `L'abonnement FiscalPlace traite ces quatre points, et rien d'autre. Chaque versement figurant sur vos relevés est comparé au taux que la convention autorise ; le trop-perçu est chiffré ligne par ligne ; chaque délai de prescription est calculé pays par pays ; la validité de vos formulaires est suivie ; et l'ensemble est réuni dans un tableau consolidé par client, par entité et par pays, que vous pouvez exporter. Les alertes arrivent dans votre espace client et par courriel. Une alerte par SMS peut être activée en option pour les échéances critiques. La description complète figure sur la [page du service de suivi multi-portefeuille](${href("fr", "serviceMonitoring")}).`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce que l'abonnement ne fait pas`,
    text: `Il ne dépose aucune demande de remboursement à votre place sans votre accord. Il ne se connecte pas à vos comptes : la veille repose sur les relevés que vous nous transmettez, et un compte dont les relevés ne nous parviennent pas n'est pas suivi. Il ne donne aucun avis sur vos placements. Enfin, il ne garantit pas le résultat d'une réclamation : l'administration étrangère reste seule à décider.`,
  },
  {
    type: "p",
    text: `Cette dernière limite mérite d'être dite clairement. Une veille bien faite vous donne le temps de réclamer ; elle ne remplace ni les pièces justificatives ni la décision du fisc étranger. Les motifs de refus les plus fréquents sont détaillés dans [notre article sur les sept raisons de rejet](${articleHref("fr", SLUGS.rejections.fr)}), à lire avant de considérer qu'une somme « récupérable » est acquise.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Comment choisir un abonnement de suivi et d'alertes de retenues à la source ?` },
  {
    type: "p",
    text: `Les critères qui suivent sont classés du plus déterminant au moins déterminant. Ils valent pour notre offre comme pour n'importe quelle autre solution, payante ou gratuite, y compris un tableur tenu par vos soins. Si une solution échoue sur l'un des trois premiers, le prix n'a plus d'importance.`,
  },
  { type: "h3", text: `1. La couverture réelle : quels comptes, quels pays, quelles lignes ?` },
  {
    type: "p",
    text: `Une veille ne vaut que sur ce qu'elle voit. Demandez d'abord comment les données entrent : par import de relevés, par saisie manuelle, par liaison avec le courtier. Chez nous, la veille part des relevés que vous déposez, entité par entité. La contrepartie est simple : un relevé manquant crée un angle mort. Vérifiez donc que la solution affiche ce qui est couvert et ce qui ne l'est pas, plutôt qu'un tableau flatteur qui laisse croire à une couverture totale. Vérifiez aussi la liste des pays : un outil qui ne connaît que les États-Unis ne vous sert à rien si l'essentiel de vos dividendes vient de Suisse ou d'Allemagne. Nos fiches couvrent ${panel.length} pays où une récupération est possible ; elles sont consultables librement dans [la liste des pays](${href("fr", "countries")}).`,
  },
  { type: "h3", text: `2. L'exactitude du calcul de prescription` },
  {
    type: "p",
    text: `C'est le cœur du service, et l'endroit où les solutions artisanales se trompent. Dans notre panel, ${calendarRuleCount} pays comptent le délai jusqu'à la fin d'une année civile et ${anniversaryRuleCount} le comptent de date à date. Une alerte calculée avec la mauvaise règle arrive trop tard ou vous fait courir pour rien. Demandez à voir la règle retenue pour chacun de vos pays et sa source. Demandez aussi ce qui est incertain : notre base signale ${verifyCount} pays dont le délai doit être confirmé auprès de l'administration avant tout dépôt, et nous préférons l'écrire plutôt qu'afficher une date faussement précise. Le [classement des délais par pays](${articleHref("fr", SLUGS.solRanking.fr)}) donne le détail.`,
  },
  { type: "h3", text: `3. Le délai d'anticipation des alertes` },
  {
    type: "p",
    text: `Une alerte reçue la veille de l'échéance ne sert à rien. Constituer un dossier demande du temps : une attestation de résidence fiscale à faire viser, des relevés à retrouver, parfois un justificatif de versement à demander au courtier. Posez la question franchement : combien de temps avant l'échéance suis-je prévenu, et y a-t-il des rappels ? Nous ne publions pas ici de délai uniforme, car il dépend du pays et des pièces exigées ; demandez-le-nous pour vos pays lors de la prise de contact, et exigez la même précision de tout autre prestataire.`,
  },
  { type: "h3", text: `4. Ce qui se passe après l'alerte` },
  {
    type: "p",
    text: `Une alerte doit préparer une décision. La nôtre fait passer la ligne en « à décider » dans votre tableau, avec le montant en jeu, l'échéance exacte et les pièces à réunir. Vous avez alors trois choix : nous confier la récupération, déposer vous-même, ou renoncer en connaissance de cause. Méfiez-vous d'un service qui déclencherait un dépôt automatique : une réclamation suppose un mandat et des documents signés de votre main. Méfiez-vous tout autant d'un service qui vous lierait à son propre service de récupération : vous devez pouvoir déposer seul ou passer par un autre prestataire.`,
  },
  { type: "h3", text: `5. Le prix complet, et ce qui s'y ajoute` },
  {
    type: "p",
    text: `Trois questions suffisent. L'unité de facturation est-elle le client, le compte ou le portefeuille ? La récupération est-elle comprise ou facturée à part ? Y a-t-il des frais d'entrée ou de mise en place ? Chez nous, la facturation se fait par portefeuille suivi, la récupération est facturée séparément et seulement en cas de succès selon [le barème public](${href("fr", "pricing")}), et notre grille ne prévoit aucun frais de mise en place.`,
  },
  { type: "h3", text: `6. La sortie : résiliation et reprise de vos données` },
  {
    type: "p",
    text: `Un bon abonnement se quitte facilement. Vérifiez la durée d'engagement, les conditions de reconduction et, surtout, la possibilité d'exporter votre inventaire et vos échéances. Si vous ne pouvez pas repartir avec vos données, vous êtes captif. Nos [conditions générales de vente](${href("fr", "termsOfSale")}) prévoient une résiliation à tout moment pour la formule mensuelle, avec effet à la fin de la période en cours, sans frais ni pénalité.`,
  },
  { type: "h3", text: `7. La séparation des entités et la confidentialité` },
  {
    type: "p",
    text: `Dès qu'il y a une holding, une société civile ou des clients conseillés, les périmètres ne doivent pas se mélanger. Chaque dossier, chaque document et chaque facture doit être rattaché à son entité, et l'accès doit pouvoir être partagé sans céder le contrôle. Lisez aussi ce que le prestataire écrit sur l'hébergement et l'usage de vos relevés : ce sont des documents sensibles. Notre politique figure sur la page [sécurité et confidentialité](${href("fr", "security")}).`,
  },
  { type: "h3", text: `La liste de contrôle avant de signer` },
  {
    type: "ul",
    items: [
      `Tous mes comptes peuvent-ils être suivis, y compris ceux tenus à l'étranger ?`,
      `Tous mes pays d'investissement figurent-ils dans la base du prestataire ?`,
      `La règle de prescription de chaque pays m'est-elle montrée, avec ses incertitudes ?`,
      `Combien de temps avant l'échéance suis-je alerté, et par quel canal ?`,
      `La validité de mes formulaires (W-8BEN, attestations de résidence) est-elle suivie ?`,
      `Une demande peut-elle partir sans ma signature ? La bonne réponse est non.`,
      `Suis-je libre de déposer moi-même ou par un autre prestataire après une alerte ?`,
      `Le prix est-il fixé par portefeuille, par compte ou par client ?`,
      `La récupération est-elle facturée à part, et selon quel barème ?`,
      `Puis-je résilier à tout moment et exporter mes données ?`,
      `Qui est l'éditeur du service, et où sont ses mentions légales ?`,
      `Que se passe-t-il si un relevé manque : le trou est-il signalé ?`,
    ],
  },
  { type: "h3", text: `Les pièges les plus courants` },
  {
    type: "ul",
    items: [
      `**Confondre suivi de portefeuille et suivi fiscal.** Beaucoup d'outils suivent vos dividendes encaissés et votre rendement. Très peu comparent le taux prélevé au taux conventionnel et calculent une date de prescription. Vérifiez ce point précis avant de considérer qu'un outil vous couvre.`,
      `**Payer une veille pour un portefeuille sans enjeu.** Les actions britanniques ne supportent aucune retenue à la source sur les dividendes ordinaires (${pct(gb.statutoryRate, "fr")}). Un portefeuille composé de titres britanniques et de fonds capitalisants n'a rien à faire surveiller. Voir [les pays où il n'y a rien à récupérer](${articleHref("fr", SLUGS.nothing.fr)}).`,
      `**Croire que l'abonnement remplace l'action.** Une alerte ignorée ne vaut pas mieux qu'une absence d'alerte.`,
      `**Oublier les comptes secondaires.** Le compte ouvert il y a dix ans chez un courtier que vous n'utilisez plus est souvent celui où dorment les plus vieilles retenues.`,
      `**Souscrire trop tard dans l'année.** Les délais comptés en fin d'année civile tombent tous le 31 décembre. Un inventaire lancé à la mi-décembre laisse peu de marge, comme le montre [notre point sur les échéances du 31 décembre 2026](${articleHref("fr", SLUGS.yearEnd.fr)}).`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quel est le meilleur suivi des retenues à la source pour votre profil ?` },
  {
    type: "p",
    text: `Il n'existe pas de meilleur suivi dans l'absolu, et tout classement qui prétendrait le contraire devrait vous rendre méfiant. La bonne solution dépend de trois données : le nombre de comptes, le nombre de pays à retenue récupérable, et le temps que vous acceptez d'y consacrer. Les cinq profils ci-dessous couvrent la plupart des situations que nous rencontrons.`,
  },
  {
    type: "table",
    caption: `Solution la plus adaptée selon le profil. Appréciation générale, à ajuster à votre situation ; elle ne constitue pas un conseil personnalisé.`,
    headers: [`Profil`, `Situation type`, `Solution généralement la plus adaptée`, `Pourquoi`],
    rows: [
      [
        `Investisseur à un seul courtier`,
        `Un compte, surtout des actions américaines, W-8BEN en place`,
        `Outils gratuits et un rappel annuel`,
        `Le taux conventionnel est appliqué dès le versement ; il reste une date à surveiller, celle du W-8BEN`,
      ],
      [
        `Investisseur européen à dividendes`,
        `Un ou deux comptes, des lignes suisses, allemandes, nordiques`,
        `Tableur rigoureux ou abonnement, selon votre discipline`,
        `Plusieurs délais et plusieurs règles ; l'enjeu annuel se chiffre vite en centaines d'euros`,
      ],
      [
        `Investisseur multi-courtiers`,
        `Trois comptes ou plus, parfois à l'étranger`,
        `Abonnement de suivi`,
        `Les relevés n'ont pas le même format, les échéances se croisent, les oublis deviennent probables`,
      ],
      [
        `Holding, société civile, family office`,
        `Plusieurs entités, plusieurs poches, un comité à informer`,
        `Abonnement de suivi par portefeuille`,
        `Séparation des périmètres, tableau consolidé, exports pour les reportings`,
      ],
      [
        `Conseiller en gestion de patrimoine, banquier privé`,
        `Des dizaines de clients à surveiller`,
        `Offre marque blanche`,
        `Mieux dimensionnée que l'abonnement à l'unité au-delà de quelques portefeuilles`,
      ],
    ],
  },
  { type: "h3", text: `Les critères qui départagent deux solutions sérieuses` },
  {
    type: "p",
    text: `Si vous hésitez entre deux services, classez-les dans cet ordre : exactitude des règles de prescription, étendue de la couverture, délai d'anticipation des alertes, liberté laissée après l'alerte, clarté du prix, facilité de sortie. Le confort de l'interface vient en dernier. Un tableau élégant qui calcule mal une échéance vous coûte plus cher qu'un tableur laid qui la calcule bien.`,
  },
  { type: "h3", text: `Dans quels cas notre abonnement est-il un bon choix ?` },
  {
    type: "p",
    text: `Il convient lorsque trois conditions sont réunies. Vous percevez des dividendes de plusieurs pays où le taux prélevé dépasse le taux conventionnel. Vos titres sont répartis sur plusieurs comptes ou plusieurs entités. Enfin, vous préférez payer une somme fixe plutôt que d'y consacrer plusieurs heures par an. À titre de repère, ${noReliefCount} pays de notre panel n'offrent pas de réduction à la source dans notre base : pour eux, chaque dividende ouvre une réclamation à déposer, donc une échéance à suivre.`,
  },
  { type: "h3", text: `Dans quels cas est-il déconseillé ?` },
  {
    type: "ul",
    items: [
      `Vous n'avez qu'un compte et quelques lignes américaines, avec un W-8BEN valide : le [vérificateur de W-8BEN](${href("fr", "w8benChecker")}) et un rappel dans votre agenda suffisent.`,
      `Vos dividendes étrangers viennent de pays sans écart récupérable, ou transitent par des fonds : la retenue est alors supportée par le fonds et vous n'avez rien à réclamer vous-même.`,
      `Vos titres sont logés dans un plan d'épargne en actions : la question se pose différemment, comme l'explique [notre comparaison entre PEA et compte-titres](${articleHref("fr", SLUGS.peaCto.fr)}).`,
      `Le trop-perçu annuel est très faible. Avec la commission au succès, il faut environ ${eur(breakEvenRecovered, "fr")} récupérés pour que le net couvre une année d'abonnement (calcul détaillé plus bas). En dessous, la veille coûte plus qu'elle ne protège.`,
      `Vous tenez déjà un tableur à jour et vous le consultez réellement. Ne payez pas pour ce que vous faites bien.`,
    ],
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculer mes échéances gratuitement`,
    note: `Sans compte. Le calculateur donne la date limite d'un dividende, pays par pays : c'est la version manuelle de ce que l'abonnement automatise.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quelle est la différence entre l'abonnement de suivi, le diagnostic gratuit et la récupération au succès ?` },
  {
    type: "p",
    text: `Ces trois services sont souvent confondus, y compris par nos propres clients. Ils répondent à trois questions distinctes. Le diagnostic répond à « ai-je un trop-perçu aujourd'hui ? ». La récupération répond à « qui dépose la demande et la suit jusqu'au remboursement ? ». L'abonnement répond à « lequel de mes trop-perçus expire en premier, et qui me le rappellera l'an prochain ? ».`,
  },
  {
    type: "table",
    caption: `Comparaison des services FiscalPlace liés au suivi. Prix lus dans la grille publique à la date de mise à jour de cet article.`,
    headers: [`Service`, `À quoi il sert`, `Fréquence`, `Prix`, `Ce qu'il ne fait pas`],
    rows: [
      [
        `Outils gratuits (simulateur, calculateur de prescription, vérificateur W-8BEN, lecteur de relevé)`,
        `Estimer un trop-perçu, dater une échéance, contrôler un formulaire`,
        `À la demande, une ligne à la fois`,
        `Gratuit, sans compte`,
        `Ne garde rien en mémoire et ne vous rappelle rien`,
      ],
      [
        `Abonnement de suivi et d'alertes`,
        `Surveiller en continu toutes les lignes et toutes les échéances`,
        `En continu`,
        `${eur(monthly, "fr")} par mois ou ${eur(yearly, "fr")} par an, par portefeuille`,
        `Ne dépose aucune demande sans votre accord`,
      ],
      [
        `Récupération au succès`,
        `Constituer, déposer et suivre la réclamation`,
        `Dossier par dossier`,
        `Commission marginale de ${pct(tier1.rate, "fr")} à ${pct(tier4.rate, "fr")} par tranche, plancher de ${eur(PRICING.floorFee, "fr")}, rien en cas d'échec`,
        `Ne surveille pas les lignes que vous ne lui confiez pas`,
      ],
      [
        `Réduction à la source`,
        `Obtenir le taux conventionnel dès le versement, quand le pays le permet`,
        `Une fois, puis à renouveler`,
        `Selon le formulaire : W-8BEN à ${eur(fixed.w8ben, "fr")}, attestation de résidence à ${eur(fixed.residenceCertificate, "fr")}`,
        `Ne rattrape pas les retenues déjà prélevées`,
      ],
      [
        `Marque blanche`,
        `Proposer la veille à vos propres clients, sous votre nom`,
        `En continu`,
        `Sur échange ; ${pct(PRICING.partnerRevShare, "fr")} de la commission au succès reversés sur les dossiers apportés`,
        `Ne s'adresse pas aux particuliers`,
      ],
    ],
  },
  { type: "h3", text: `Abonnement mensuel ou abonnement annuel : lequel prendre ?` },
  {
    type: "p",
    text: `La formule annuelle revient à ${eur(yearlyPerMonth, "fr")} par mois, soit ${eur(yearlySaving, "fr")} de moins sur douze mois que la formule mensuelle. Elle devient plus avantageuse dès que vous restez abonné ${monthsToPreferYearly} mois ou davantage. La formule mensuelle a un intérêt réel dans deux cas : vous voulez juger du service sur deux ou trois mois avant de vous engager, ou vous avez un besoin ponctuel, par exemple remettre de l'ordre avant une fin d'année puis reprendre le suivi vous-même. Une veille fiscale n'a toutefois de sens que dans la durée : les délais se comptent en années. Si le service vous convient après l'inventaire initial, l'annuel est le choix rationnel.`,
  },
  { type: "h3", text: `Suivi fiscal et suivi de portefeuille : deux métiers différents` },
  {
    type: "p",
    text: `Un agrégateur de comptes ou une application de suivi de dividendes vous montre ce que vous avez encaissé, votre rendement, votre calendrier de versements. C'est utile, et ce n'est pas le même travail. Le suivi fiscal part de la même donnée, le dividende, et pose d'autres questions : quel taux a été prélevé, quel taux la convention autorisait, quel écart en résulte, jusqu'à quand le réclamer, auprès de quelle administration et avec quel formulaire. Les deux outils se complètent. Aucun ne remplace l'autre.`,
  },
  { type: "h3", text: `Veille par un prestataire et service de votre courtier : où est la différence ?` },
  {
    type: "p",
    text: `Certains teneurs de compte appliquent le taux conventionnel à la source pour certains pays, d'autres proposent un service de réclamation, d'autres ne font rien. Les pratiques changent d'un établissement à l'autre et d'un pays à l'autre. Notre [comparatif du traitement fiscal par courtier](${articleHref("fr", SLUGS.brokers.fr)}) fait le point, et l'article [FiscalPlace ou votre courtier](${articleHref("fr", SLUGS.vsBroker.fr)}) explique dans quels cas le service de votre établissement suffit. Un point reste constant : un courtier ne voit que le compte qu'il tient. Si vos titres sont répartis entre plusieurs établissements, aucun d'eux n'a la vue d'ensemble.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Combien coûte réellement un abonnement de suivi des retenues à la source ?` },
  {
    type: "p",
    text: `Le prix affiché est simple. Le coût réel demande un peu plus d'attention, car l'abonnement et la récupération sont deux factures distinctes. Le tableau ci-dessous donne le coût de la veille seule selon le nombre de portefeuilles.`,
  },
  {
    type: "table",
    caption: `Coût de l'abonnement selon le nombre de portefeuilles suivis. Montants calculés à partir de la grille publique ; le traitement de la TVA est précisé dans les conditions générales de vente.`,
    headers: [
      `Portefeuilles suivis`,
      `Mensuel, par mois`,
      `Mensuel, sur douze mois`,
      `Annuel`,
      `Écart en faveur de l'annuel`,
    ],
    rows: costRows("fr"),
  },
  {
    type: "p",
    text: `Un portefeuille correspond à un périmètre suivi séparément. Un family office qui gère quatre poches distinctes compte quatre portefeuilles. Au-delà de quelques unités, et surtout pour un cabinet qui suit de nombreux clients, l'abonnement à l'unité n'est plus la bonne formule : l'[offre marque blanche](${href("fr", "whiteLabel")}) est alors mieux dimensionnée, et nous vous le dirons lors du premier échange.`,
  },
  { type: "h3", text: `Ce qui s'ajoute, et ce qui ne s'ajoute pas` },
  {
    type: "ul",
    items: [
      `**La commission au succès**, si vous nous confiez une récupération après une alerte. Elle est marginale par tranche, comme le barème de l'impôt sur le revenu, et n'est due que sur les sommes effectivement récupérées. Le détail figure dans [notre article sur le coût de la récupération](${articleHref("fr", SLUGS.cost.fr)}).`,
      `**Les forfaits à l'unité**, si une alerte révèle un formulaire à refaire : ${eur(fixed.w8ben, "fr")} pour un W-8BEN, ${eur(fixed.residenceCertificate, "fr")} pour une attestation de résidence fiscale. Vous pouvez aussi les établir vous-même.`,
      `**Rien d'autre.** Notre grille ne prévoit ni frais d'entrée, ni frais de mise en place, ni frais de résiliation. Tout ce que nous percevons est décrit sur la page [comment nous sommes payés](${href("fr", "howWeGetPaid")}).`,
    ],
  },
  {
    type: "p",
    text: `Un effet indirect joue en votre faveur. Un dossier confié à quelques semaines de sa prescription peut justifier un traitement prioritaire, facturé ${eur(fixed.priorityHandling, "fr")} par dossier dans notre grille. Une alerte reçue assez tôt évite en principe d'en arriver là.`,
  },
  { type: "h3", text: `À partir de quel montant l'abonnement est-il rentable ?` },
  {
    type: "p",
    text: `L'abonnement ne produit pas d'argent : il empêche d'en perdre. Sa rentabilité se mesure donc à ce que vous auriez laissé prescrire sans lui. Deux repères, calculés à partir de nos grilles, permettent de se situer.`,
  },
  {
    type: "ul",
    items: [
      `**Repère n° 1, la prescription évitée.** Si vous nous confiez la récupération, il faut ${eur(breakEvenRecovered, "fr")} récupérés pour que le net, après une commission de ${eur(Math.round(breakEvenFee * 100) / 100, "fr")}, couvre une année d'abonnement à ${eur(yearly, "fr")}. Pour un résident français, cela correspond à environ ${eur(chGrossBreakEven, "fr")} de dividendes suisses bruts par an, l'écart récupérable étant de ${pct(chGap, "fr")}. Si vous déposez vous-même, le seuil est plus bas, puisque vous ne payez pas de commission.`,
      `**Repère n° 2, le formulaire expiré.** Un W-8BEN non renouvelé fait passer la retenue américaine de ${pct(treatyRateFor(us, "FR"), "fr")} à ${pct(us.statutoryRate, "fr")}. Sur ${eur(usGrossBreakEven, "fr")} de dividendes américains bruts, une seule année d'oubli coûte l'équivalent d'une année d'abonnement.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `Exemple chiffré, entièrement fictif`,
    text: `Hypothèses choisies pour leur simplicité, sans rapport avec un client réel : un résident français perçoit sur une année ${eur(EX_CH_GROSS, "fr")} de dividendes suisses bruts et ${eur(EX_DE_GROSS, "fr")} de dividendes allemands bruts, sur un seul portefeuille. Le trop-perçu atteint ${eur(exChRecoverable, "fr")} côté suisse et ${eur(exDeRecoverable, "fr")} côté allemand, soit ${eur(exTotalRecoverable, "fr")}. Si la totalité est récupérée par notre intermédiaire, la commission s'élève à ${eur(exFee, "fr")} et le net à ${eur(exNet, "fr")}. Après déduction de l'abonnement annuel, il reste ${eur(exNetAfterSubscription, "fr")}. Ce calcul suppose que les deux administrations acceptent les demandes, ce que personne ne peut garantir, et il ne dit rien de votre situation.`,
  },
  {
    type: "p",
    text: `Le raisonnement honnête est le suivant. Sans veille, cette personne aurait peut-être réclamé elle-même, à temps, et l'abonnement n'aurait rien apporté. La question à vous poser n'est donc pas « combien puis-je récupérer ? », mais « quelle part de cette somme risquerais-je d'oublier ? ». Si la réponse est « aucune », gardez votre argent. Si vous avez déjà laissé passer une échéance, ou si vous ne savez pas dire aujourd'hui laquelle de vos lignes expire en premier, la réponse est différente. Ce que coûte l'inaction est chiffré dans [notre article sur le vrai coût de ne rien faire](${articleHref("fr", SLUGS.doingNothing.fr)}).`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quelles sont les alternatives à un abonnement de suivi des retenues à la source ?` },
  {
    type: "p",
    text: `Sept alternatives existent. Plusieurs sont gratuites, et certaines sont meilleures que notre abonnement dans des situations précises. Les voici, avec leurs avantages et leurs limites.`,
  },
  { type: "h3", text: `1. Le tableur et les rappels d'agenda` },
  {
    type: "p",
    text: `Une ligne par dividende, avec la date de versement, le pays, le brut, la retenue prélevée, le taux conventionnel, l'écart et la date limite. Un rappel dans votre agenda six mois avant chaque échéance. C'est gratuit, vous gardez la main et vous comprenez ce que vous faites. La limite est la discipline : le tableur doit être mis à jour à chaque versement, et la règle de prescription de chaque pays doit être juste. Pour un ou deux pays et un seul compte, c'est une très bonne solution. Notre [comparaison entre faire soi-même et déléguer](${articleHref("fr", SLUGS.diy.fr)}) vous aide à estimer le temps nécessaire.`,
  },
  { type: "h3", text: `2. Nos outils gratuits, utilisés une ou deux fois par an` },
  {
    type: "p",
    text: `Le [calculateur de délais de prescription](${href("fr", "solCalculator")}) donne la date limite d'un dividende. Le [lecteur de relevé](${href("fr", "statementReader")}) repère les retenues sur un relevé de courtage. Le [simulateur de récupération](${href("fr", "simulator")}) chiffre le montant en jeu et la commission. Une revue annuelle, par exemple en septembre, couvre la plupart des portefeuilles simples. La limite : ces outils ne gardent rien en mémoire et ne vous rappellent rien. C'est à vous de revenir.`,
  },
  { type: "h3", text: `3. Le service de votre banque ou de votre courtier` },
  {
    type: "p",
    text: `Lorsque votre teneur de compte applique le taux conventionnel dès le versement, il n'y a plus de trop-perçu à surveiller pour le pays concerné. C'est la meilleure solution quand elle existe, et elle ne vous coûte rien de plus. Les limites : elle ne couvre que les pays et les titres pour lesquels l'établissement a mis la procédure en place, elle ne vaut que pour le compte tenu chez lui, et elle ne rattrape pas le passé. Demandez par écrit à votre établissement ce qu'il fait pays par pays.`,
  },
  { type: "h3", text: `4. La réduction à la source, pour ne plus avoir de retenue excessive` },
  {
    type: "p",
    text: `Plutôt que surveiller des remboursements à demander, vous pouvez agir en amont lorsque le pays le permet : un formulaire déposé avant le versement fait appliquer directement le taux conventionnel. Les États-Unis en sont l'exemple le plus connu avec le [formulaire W-8BEN](${IRS_W8BEN}). Tous les pays ne le permettent pas, et la procédure passe souvent par le teneur de compte. Notre article [réduction à la source ou remboursement](${articleHref("fr", SLUGS.reliefVsRefund.fr)}) détaille la situation pays par pays, et notre [service de réduction à la source](${href("fr", "serviceReliefAtSource")}) prend en charge la démarche. La directive européenne dite FASTER doit par ailleurs harmoniser ces procédures dans l'Union à l'horizon 2030, comme l'explique [notre point sur cette directive](${articleHref("fr", SLUGS.faster.fr)}). D'ici là, les délais actuels continuent de courir.`,
  },
  { type: "h3", text: `5. Un prestataire de récupération sollicité une fois par an` },
  {
    type: "p",
    text: `Vous pouvez confier chaque année vos relevés à un prestataire de récupération, le nôtre ou un autre, sans abonnement. Le diagnostic est en général gratuit et vous ne payez qu'au succès. C'est une bonne formule si votre portefeuille bouge peu. La limite : personne ne surveille entre deux envois, et un délai de ${minYears} ans laisse peu de droit à l'erreur si vous sautez une année.`,
  },
  { type: "h3", text: `6. Votre expert-comptable, votre avocat fiscaliste ou votre family office` },
  {
    type: "p",
    text: `Pour une société ou un patrimoine important, le suivi peut être confié à un professionnel qui connaît déjà votre dossier. L'avantage est la vision d'ensemble et la capacité à traiter les cas complexes : structure interposée, contestation de la qualité de bénéficiaire effectif, contentieux. La limite est le coût, facturé au temps passé, et le fait que la veille des retenues étrangères est rarement leur spécialité. Les deux approches se combinent bien : un tableau consolidé exporté depuis l'abonnement peut alimenter leur travail.`,
  },
  { type: "h3", text: `7. Revoir la structure du portefeuille` },
  {
    type: "p",
    text: `Certaines formes de détention génèrent moins de retenues à réclamer : fonds qui supportent la retenue à leur niveau, enveloppes où la question ne se pose pas de la même manière. Nous ne formulons aucune recommandation sur ce point : le choix de vos placements relève de vos objectifs et, si vous le souhaitez, d'un conseiller habilité. Nos articles sur [le domicile des ETF](${articleHref("fr", SLUGS.etfDomicile.fr)}) et sur [le PEA comparé au compte-titres](${articleHref("fr", SLUGS.peaCto.fr)}) exposent les mécanismes fiscaux, sans se prononcer sur l'opportunité d'investir.`,
  },
  {
    type: "table",
    caption: `Synthèse des alternatives. Appréciation générale ; les coûts des tiers varient et doivent être vérifiés auprès d'eux.`,
    headers: [`Alternative`, `Coût direct`, `Point fort`, `Limite principale`, `Convient surtout à`],
    rows: [
      [`Tableur et agenda`, `Nul`, `Maîtrise complète`, `Dépend de votre discipline`, `Un compte, un ou deux pays`],
      [`Outils gratuits, revue annuelle`, `Nul`, `Calculs fiables, sans compte`, `Aucun rappel`, `Portefeuille simple et stable`],
      [`Service du courtier`, `Souvent nul, parfois facturé`, `Taux correct dès le versement`, `Un seul compte, pays limités`, `Titres logés chez un seul établissement`],
      [`Réduction à la source`, `Coût du formulaire`, `Supprime le trop-perçu futur`, `Pas possible partout, à renouveler`, `Lignes américaines notamment`],
      [`Récupération annuelle sans abonnement`, `Commission au succès`, `Rien à payer d'avance`, `Aucune veille entre deux envois`, `Portefeuille qui bouge peu`],
      [`Professionnel du chiffre ou du droit`, `Honoraires au temps passé`, `Vision d'ensemble, cas complexes`, `Coût, spécialité rare`, `Sociétés, patrimoines importants`],
      [`Abonnement de suivi`, `${eur(yearly, "fr")} par an et par portefeuille`, `Veille continue, alertes, vue consolidée`, `Dépend des relevés transmis`, `Plusieurs comptes, plusieurs pays`],
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quels sont les risques et les limites d'un abonnement de veille ?` },
  {
    type: "p",
    text: `Un service de veille crée un risque particulier : le sentiment d'être couvert. Voici ce qui peut mal tourner, y compris avec notre abonnement.`,
  },
  {
    type: "ul",
    items: [
      `**Le relevé manquant.** Si un compte n'est pas relié ou si les relevés d'une période ne sont pas déposés, les lignes correspondantes ne sont pas suivies. Votre tableau l'indique, encore faut-il le regarder.`,
      `**L'alerte sans suite.** L'abonnement vous prévient ; il ne dépose pas. Si vous ne décidez rien, le délai expire comme avant.`,
      `**La règle étrangère qui change.** Un pays peut modifier son délai, son formulaire ou sa procédure. Nous mettons nos fiches à jour, mais ${verifyCount} délais de notre panel portent déjà la mention « à confirmer » : une date limite reste à vérifier auprès de l'administration avant un dépôt.`,
      `**La demande rejetée.** Une réclamation déposée à temps peut être refusée pour une pièce manquante ou une attestation non conforme. La veille n'y change rien.`,
      `**Le délai de remboursement.** Certaines administrations mettent plus de douze mois à répondre. L'abonnement ne raccourcit pas ce délai.`,
      `**Le coût sans contrepartie.** Si votre portefeuille ne génère aucun trop-perçu pendant un an, vous aurez payé une assurance qui n'a pas servi. C'est le propre d'une veille, et c'est une raison suffisante pour ne pas souscrire si l'enjeu est faible.`,
      `**L'échéance déjà passée.** L'inventaire initial peut révéler des retenues prescrites. Elles sont perdues ; [notre article sur les délais dépassés](${articleHref("fr", SLUGS.missed.fr)}) indique les rares recours possibles.`,
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Nature du service`,
    text: `FiscalPlace est un service de démarches administratives et fiscales spécialisé. Il ne fournit ni conseil fiscal personnalisé ni conseil en investissement. Les taux et délais cités dans ce guide proviennent de notre base de données pays ; ils sont indicatifs et doivent être confirmés au regard de votre situation avant toute décision.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quelles sont les solutions du marché, et comment souscrire concrètement ?` },
  { type: "h3", text: `Les types d'acteurs que vous rencontrerez` },
  {
    type: "ul",
    items: [
      `**Les teneurs de compte** (banques, courtiers, dépositaires). Ils appliquent ou non le taux conventionnel, proposent parfois un service de réclamation. Leur vision s'arrête au compte qu'ils tiennent.`,
      `**Les prestataires spécialisés en récupération.** Ils travaillent le plus souvent à la commission au succès, pour une clientèle institutionnelle ou fortunée, avec des tarifs rarement publiés. La veille est alors incluse dans une relation globale, sans prix séparé.`,
      `**Les outils de suivi de portefeuille.** Ils agrègent vos comptes et vos dividendes. À vérifier au cas par cas : le calcul du taux conventionnel et de la prescription n'est en général pas leur objet.`,
      `**Les professionnels du chiffre et du droit.** Expert-comptable, avocat fiscaliste, family office : un suivi sur mesure, facturé au temps passé.`,
      `**Les services à prix publics pour particuliers et petites structures.** C'est la catégorie dans laquelle nous nous situons : un abonnement à prix affiché, séparé de la récupération.`,
    ],
  },
  {
    type: "p",
    text: `Nous ne citons pas de noms et nous ne publions pas de classement : la plupart des concurrents ne publient pas leurs prix, et nous ne pouvons pas vérifier ce qu'ils facturent réellement. Posez-leur les douze questions de la liste de contrôle ci-dessus ; les réponses vous en diront plus qu'un tableau comparatif fait par l'un d'eux, nous compris.`,
  },
  { type: "h3", text: `Les étapes de souscription chez FiscalPlace` },
  {
    type: "ol",
    items: [
      `**Vous décrivez votre périmètre.** Nombre de portefeuilles, pays, volumes approximatifs, via la [page de contact](${href("fr", "contact")}). Nous répondons par un inventaire de départ et, le cas échéant, en vous disant que l'abonnement n'est pas adapté.`,
      `**Vous choisissez la formule.** Mensuelle à ${eur(monthly, "fr")} ou annuelle à ${eur(yearly, "fr")}, par portefeuille. L'abonnement se règle à la commande, par carte.`,
      `**Vous créez vos entités.** Portefeuille personnel, société ou holding, clients conseillés : chaque entité est suivie séparément. Une nouvelle entité passe par une vérification d'identité avant activation.`,
      `**Vous transmettez vos relevés.** Par entité et par compte. Plus l'historique est complet, plus l'inventaire est fiable.`,
      `**Nous dressons l'inventaire initial.** Lignes, pays, taux réellement appliqués, échéances en cours, y compris celles qui expirent bientôt.`,
      `**La veille tourne.** Chaque nouveau relevé est contrôlé, chaque échéance recalculée. Vous recevez les alertes ; vous décidez à chaque fois.`,
    ],
  },
  { type: "h3", text: `Les documents à préparer` },
  {
    type: "ul",
    items: [
      `Les relevés de compte-titres ou avis d'opéré montrant les dividendes étrangers et la retenue prélevée, sur la plus longue période dont vous disposez, idéalement ${maxYears} ans, puisque c'est le délai le plus long de notre panel.`,
      `La liste de vos comptes, y compris ceux que vous n'utilisez plus.`,
      `Une copie des formulaires déjà signés : W-8BEN, attestations de résidence fiscale, avec leur date.`,
      `Pour une société : les éléments d'identification de l'entité et de ses représentants.`,
      `Les réclamations déjà déposées et leurs accusés de réception, pour éviter les doublons.`,
    ],
  },
  { type: "h3", text: `Délais, rétractation et résiliation` },
  {
    type: "p",
    text: `Le délai de mise en place dépend surtout de la vitesse à laquelle vos relevés nous parviennent. Nous ne promettons pas de délai chiffré ici ; demandez-le-nous au vu de votre périmètre, en particulier si une échéance approche.`,
  },
  {
    type: "p",
    text: `Si vous êtes consommateur et que vous souscrivez à distance, vous disposez d'un délai de rétractation de 14 jours à compter de la conclusion du contrat, sans motif ni pénalité. Si vous nous demandez expressément de commencer avant la fin de ce délai, par exemple parce qu'une prescription est proche, et que vous vous rétractez ensuite, vous devez le prix correspondant au service déjà exécuté. Ces règles découlent du [code de la consommation](${CODE_CONSO}) et sont reprises dans nos conditions générales de vente.`,
  },
  {
    type: "p",
    text: `La formule mensuelle se renouvelle par périodes d'un mois et se résilie à tout moment, depuis l'espace client ou par écrit, avec effet à la fin de la période en cours. La formule annuelle se renouvelle par périodes d'un an ; vous êtes informé par écrit avant chaque échéance de votre faculté de ne pas reconduire, comme la loi l'exige. La résiliation n'affecte pas les dossiers de récupération en cours. Vos données restent exportables.`,
  },
  { type: "h3", text: `Voir l'interface avant de décider` },
  {
    type: "p",
    text: `L'[espace client](${href("fr", "portal")}) accessible en ligne est une démonstration : il contient des données fictives et n'enregistre rien. Il montre le tableau consolidé, le fil des notifications et la gestion des entités, pas vos chiffres. Parcourez-le avant de nous écrire : vous saurez si la présentation vous convient, et vos questions seront plus précises.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Questions fréquentes sur l'abonnement de suivi et d'alertes` },
  {
    type: "faq",
    items: [
      {
        question: `L'abonnement est-il facturé par personne ou par portefeuille ?`,
        answer: `Par portefeuille suivi : ${eur(monthly, "fr")} par mois ou ${eur(yearly, "fr")} par an chacun. Une personne qui fait suivre son portefeuille personnel et celui de sa holding compte deux portefeuilles.`,
      },
      {
        question: `Est-ce que l'abonnement récupère l'argent à ma place ?`,
        answer: `Non. Il surveille et vous alerte. La récupération est un service distinct, que vous déclenchez dossier par dossier, facturé seulement en cas de succès. Vous pouvez aussi déposer vous-même après une alerte.`,
      },
      {
        question: `Dois-je donner l'accès à mes comptes ?`,
        answer: `Non. La veille repose sur les relevés que vous déposez dans votre espace. Nous n'avons accès ni à vos identifiants ni à vos comptes, et nous ne pouvons passer aucun ordre.`,
      },
      {
        question: `Puis-je m'abonner seulement pour la fin d'année ?`,
        answer: `Oui, la formule mensuelle le permet et se résilie à tout moment. Sachez toutefois que l'intérêt d'une veille tient à la durée : les délais se comptent en années et les lignes changent. Pour un besoin ponctuel, le diagnostic gratuit et le calculateur de prescription peuvent suffire.`,
      },
      {
        question: `Que se passe-t-il si je résilie ?`,
        answer: `La veille s'arrête à la fin de la période déjà réglée. Vos données restent exportables et les dossiers de récupération en cours se poursuivent normalement.`,
      },
      {
        question: `Mon courtier applique déjà le bon taux sur mes actions américaines. Ai-je besoin d'un suivi ?`,
        answer: `Pas pour ces lignes, tant que votre W-8BEN est valide. Notez sa date d'expiration et contrôlez-la avec le vérificateur gratuit. Le suivi devient utile si vous avez d'autres pays ou d'autres comptes.`,
      },
      {
        question: `L'abonnement couvre-t-il les retenues des années passées ?`,
        answer: `Oui, dans la limite des relevés que vous transmettez. L'inventaire initial reprend l'historique et signale les échéances déjà en cours. Ce qui est prescrit ne peut plus être réclamé.`,
      },
      {
        question: `Suis-je obligé de vous confier la récupération après une alerte ?`,
        answer: `Non. Vous pouvez déposer vous-même, passer par un autre prestataire ou renoncer. L'abonnement ne crée aucune exclusivité.`,
      },
      {
        question: `Je suis conseiller en gestion de patrimoine. Dois-je prendre un abonnement par client ?`,
        answer: `C'est possible pour quelques clients. Au-delà, l'offre marque blanche est en général mieux adaptée : vos clients voient votre nom, et ${pct(PRICING.partnerRevShare, "fr")} de la commission au succès vous sont reversés sur les dossiers apportés.`,
      },
      {
        question: `Les délais de prescription que vous affichez sont-ils garantis ?`,
        answer: `Non. Ils proviennent de notre base pays et suivent les règles connues à la date de dernière revue. Certains portent la mention « à confirmer ». Avant un dépôt, la date limite est vérifiée auprès de l'administration concernée.`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Faut-il souscrire un abonnement de suivi ? Ce qu'il faut retenir` },
  {
    type: "p",
    text: `Un abonnement de suivi n'est utile que s'il vous évite un oubli que vous auriez commis sans lui. Avec un compte, un pays et de la méthode, un tableur et nos outils gratuits font le travail. Avec plusieurs comptes, plusieurs pays ou plusieurs entités, le nombre d'échéances dépasse vite ce qu'une personne occupée suit sérieusement, et ${eur(yearly, "fr")} par an et par portefeuille pèsent peu face à une seule réclamation prescrite.`,
  },
  {
    type: "p",
    text: `Ne rien décider a un coût, et il est daté. Un dividende suisse versé en ${CH_PAYMENT.slice(0, 4)} n'est plus réclamable après le ${dateOf(chDeadline, "fr")}. Un W-8BEN signé en 2023 cesse de produire ses effets à la même date, comme le rappelle [notre article sur son renouvellement](${articleHref("fr", SLUGS.w8ben2023.fr)}). Ces sommes ne se rattrapent pas l'année suivante.`,
  },
  {
    type: "p",
    text: `La suite logique tient en deux gestes. Passez vos trois plus gros dividendes étrangers dans le calculateur de prescription : vous verrez en cinq minutes si une échéance vous menace. Puis, si vous avez plusieurs comptes, décrivez-nous votre périmètre. Nous vous répondrons par un inventaire de départ et par un avis net sur l'utilité de l'abonnement dans votre cas, y compris quand cet avis est « vous n'en avez pas besoin ». Le détail de l'offre reste consultable sur la [page du service](${href("fr", "serviceMonitoring")}) et, pour les dossiers à récupérer, sur celle du [service de récupération](${href("fr", "serviceRecovery")}). Vous détenez des titres suisses ou canadiens ? Commencez par les fiches [Suisse](${countryHref("fr", ch.slug.fr)}) et [Canada](${countryHref("fr", ca.slug.fr)}) : ce sont deux pays où le délai est court et compté en fin d'année civile.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Décrire mes portefeuilles et demander un inventaire de départ`,
    note: `Réponse écrite, sans engagement. Si l'abonnement ne vous est pas utile, nous vous le dirons.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In brief`,
    text: `A monitoring subscription recovers nothing by itself: it stops you losing a refund through plain oversight, because a limitation period ran out or a form expired. Ours costs ${eur(monthly, "en")} a month or ${eur(yearly, "en")} a year per portfolio, with no minimum term, and no claim is ever filed without your say-so. It earns its keep once you hold several accounts or several countries and the deadlines no longer fit in a spreadsheet. With one broker, a handful of US holdings and a valid W-8BEN, our free tools are enough, and we show the arithmetic further down.`,
  },
  {
    type: "p",
    text: `You have probably done the hard part already: you know that a foreign tax office often withholds more than the tax treaty allows, and that the difference can be claimed back. The real danger comes afterwards, and it makes no noise. Each country applies its own limitation period, from ${minYears} to ${maxYears} years across our panel, counted sometimes to the end of a calendar year and sometimes to the anniversary of the payment. Nobody writes to you when a period expires. Your broker does not warn you, and the foreign administration certainly does not. By the time you notice, the money is gone.`,
  },
  {
    type: "p",
    text: `Take a fictional case, built purely for illustration. Claire holds three securities accounts: one with a French bank, one with a Dutch online broker, one in the name of her holding company. She receives Swiss, German and US dividends. A Swiss dividend paid on ${formatDate(CH_PAYMENT, "en")} can be claimed until ${dateOf(chDeadline, "en")}. A Canadian dividend paid on ${formatDate(CA_PAYMENT, "en")} can be claimed until ${dateOf(caDeadline, "en")}: the same date, for two payments thirteen months apart. A US dividend paid on ${formatDate(US_PAYMENT, "en")} follows yet another logic, with a deadline of ${dateOf(usDeadline, "en")} under the simplified rule in our database. Multiply that by three accounts, four years of history and fifteen or so holdings, and tracking it by hand becomes a job in its own right.`,
  },
  {
    type: "p",
    text: `A monitoring and alerts subscription is a watch service: it checks every foreign dividend you receive, puts a figure on what was over-withheld, works out the filing deadline for each claim and warns you before it falls. This guide helps you decide whether you need one, compare the solutions that exist, including the free ones and those of our competitors, and then subscribe without unpleasant surprises if you conclude it is worth it. We sell this service, so we have an interest in your answer, and at each step we point out the cases where it would do nothing for you.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What is a withholding tax monitoring subscription, and what does it actually do?` },
  {
    type: "p",
    text: `The word "monitoring" covers very different things from one provider to the next. Before comparing prices, you need to know what is being watched. For withholding tax on dividends, four things can go wrong without your knowing.`,
  },
  {
    type: "ol",
    items: [
      `**The rate applied is not the treaty rate.** Switzerland withholds ${pct(ch.statutoryRate, "en")} while its treaty with France caps the tax at ${pct(treatyRateFor(ch, "FR"), "en")}; Germany withholds ${pct(de.statutoryRate, "en")} against a treaty rate of ${pct(treatyRateFor(de, "FR"), "en")}. The gap does not come back unprompted.`,
      `**The time to claim has run out.** The shortest periods in our panel are ${minYears} years (${shortestNames("en")}). After that the claim is inadmissible, whatever the amount.`,
      `**A form has expired.** The W-8BEN, which brings US withholding down from ${pct(us.statutoryRate, "en")} to ${pct(treatyRateFor(us, "FR"), "en")}, expires at the end of the third calendar year after it is signed. If it is not renewed, the full rate returns without notice.`,
      `**A new holding has joined the portfolio.** A switch, a corporate action, a new account: every added position creates new deadlines that last year's inventory does not contain.`,
    ],
  },
  {
    type: "p",
    text: `The FiscalPlace subscription deals with those four points and nothing else. Every payment on your statements is compared with the rate the treaty allows; the over-withholding is quantified line by line; each limitation period is calculated country by country; the validity of your forms is tracked; and everything is gathered in one consolidated table by client, entity and country, which you can export. Alerts reach you in your client area and by email. An SMS alert can be switched on as an option for critical deadlines. The full description is on the [portfolio monitoring service page](${href("en", "serviceMonitoring")}).`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `What the subscription does not do`,
    text: `It files no refund claim on your behalf without your agreement. It does not connect to your accounts: the watch runs on the statements you send us, and an account whose statements never reach us is not monitored. It gives no opinion on your investments. And it does not guarantee the outcome of a claim: the foreign administration alone decides.`,
  },
  {
    type: "p",
    text: `That last limit deserves plain words. Good monitoring gives you time to claim; it replaces neither the supporting documents nor the foreign tax office's decision. The most common grounds for refusal are set out in [our article on the seven reasons claims get rejected](${articleHref("en", SLUGS.rejections.en)}), worth reading before you treat a "recoverable" sum as money in the bank.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `How do you choose a withholding tax monitoring and alerts subscription?` },
  {
    type: "p",
    text: `The criteria below run from most to least decisive. They apply to our offer as much as to any other solution, paid or free, including a spreadsheet you keep yourself. If a solution fails on one of the first three, the price stops mattering.`,
  },
  { type: "h3", text: `1. Real coverage: which accounts, which countries, which holdings?` },
  {
    type: "p",
    text: `A watch is only as good as what it can see. Ask first how the data gets in: by statement upload, by manual entry, or through a link with the broker. With us, monitoring starts from the statements you upload, entity by entity. The trade-off is simple: a missing statement creates a blind spot. So check that the solution shows what is covered and what is not, instead of a flattering dashboard that implies total coverage. Check the list of countries too: a tool that only knows the United States is no use if most of your dividends come from Switzerland or Germany. Our country profiles cover ${panel.length} countries where a recovery is possible, and anyone can read them in [the country list](${href("en", "countries")}).`,
  },
  { type: "h3", text: `2. Accuracy of the limitation calculation` },
  {
    type: "p",
    text: `This is the heart of the service, and where home-made solutions go wrong. In our panel, ${calendarRuleCount} countries count the period to the end of a calendar year and ${anniversaryRuleCount} count it date to date. An alert calculated with the wrong rule arrives too late or sends you scrambling for nothing. Ask to see the rule used for each of your countries and where it comes from. Ask what is uncertain as well: our database flags ${verifyCount} countries whose period must be confirmed with the administration before any filing, and we would sooner say so than display a falsely precise date. The [ranking of limitation periods by country](${articleHref("en", SLUGS.solRanking.en)}) has the detail.`,
  },
  { type: "h3", text: `3. How far ahead the alerts arrive` },
  {
    type: "p",
    text: `An alert received the day before the deadline is worthless. Building a claim takes time: a certificate of tax residence to have stamped, statements to dig out, sometimes a dividend voucher to request from the broker. Ask the question directly: how long before the deadline am I warned, and are there reminders? We do not publish a single lead time here, because it depends on the country and the documents required; ask us for your countries when you get in touch, and demand the same precision from any other provider.`,
  },
  { type: "h3", text: `4. What happens after the alert` },
  {
    type: "p",
    text: `An alert should set up a decision. Ours moves the line to "to decide" in your table, with the amount at stake, the exact deadline and the documents to gather. You then have three choices: hand us the recovery, file it yourself, or knowingly let it go. Be wary of a service that would trigger a filing automatically: a claim requires a mandate and documents signed by you. Be equally wary of one that ties you to its own recovery service: you should be free to file alone or through another provider.`,
  },
  { type: "h3", text: `5. The full price, and what comes on top` },
  {
    type: "p",
    text: `Three questions are enough. Is the billing unit the client, the account or the portfolio? Is recovery included or billed separately? Are there entry or set-up fees? With us, billing is per monitored portfolio, recovery is billed separately and only on success under [the public fee schedule](${href("en", "pricing")}), and our price list contains no set-up fee.`,
  },
  { type: "h3", text: `6. The way out: cancellation and getting your data back` },
  {
    type: "p",
    text: `A good subscription is easy to leave. Check the minimum term, the renewal conditions and, above all, whether you can export your inventory and your deadlines. If you cannot walk away with your data, you are locked in. Our [terms of sale](${href("en", "termsOfSale")}) allow the monthly plan to be cancelled at any time, with effect at the end of the current period, with no fee or penalty.`,
  },
  { type: "h3", text: `7. Separation of entities and confidentiality` },
  {
    type: "p",
    text: `As soon as there is a holding company, a property company or advised clients, the perimeters must not mix. Every claim, document and invoice should be attached to its entity, and access should be shareable without handing over control. Read what the provider says about hosting and the use of your statements as well: these are sensitive documents. Our policy is on the [security and privacy page](${href("en", "security")}).`,
  },
  { type: "h3", text: `The checklist before you sign` },
  {
    type: "ul",
    items: [
      `Can all my accounts be monitored, including those held abroad?`,
      `Are all the countries I invest in present in the provider's database?`,
      `Am I shown the limitation rule for each country, uncertainties included?`,
      `How long before the deadline am I alerted, and through which channel?`,
      `Is the validity of my forms (W-8BEN, certificates of residence) tracked?`,
      `Can a claim leave without my signature? The right answer is no.`,
      `Am I free to file myself or through another provider after an alert?`,
      `Is the price set per portfolio, per account or per client?`,
      `Is recovery billed separately, and on what scale?`,
      `Can I cancel at any time and export my data?`,
      `Who publishes the service, and where is its legal notice?`,
      `What happens if a statement is missing: is the gap flagged?`,
    ],
  },
  { type: "h3", text: `The most common traps` },
  {
    type: "ul",
    items: [
      `**Mistaking portfolio tracking for tax monitoring.** Plenty of tools track the dividends you have received and your yield. Very few compare the rate withheld with the treaty rate and work out a limitation date. Check that precise point before assuming a tool covers you.`,
      `**Paying to watch a portfolio with nothing at stake.** UK shares carry no withholding tax on ordinary dividends (${pct(gb.statutoryRate, "en")}). A portfolio of UK stocks and accumulating funds has nothing to monitor. See [the countries where there is nothing to recover](${articleHref("en", SLUGS.nothing.en)}).`,
      `**Believing the subscription replaces action.** An ignored alert is no better than no alert.`,
      `**Forgetting secondary accounts.** The account opened ten years ago with a broker you no longer use is often where the oldest withholdings lie dormant.`,
      `**Subscribing too late in the year.** Periods counted to the end of a calendar year all fall on 31 December. An inventory started in mid-December leaves little margin, as [our briefing on the 31 December 2026 deadlines](${articleHref("en", SLUGS.yearEnd.en)}) shows.`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Which is the best withholding tax monitoring service for your profile?` },
  {
    type: "p",
    text: `There is no best monitoring service in absolute terms, and any ranking that claims otherwise should make you suspicious. The right solution depends on three facts: how many accounts you have, how many countries with recoverable withholding, and how much time you are prepared to spend on it. The five profiles below cover most of the situations we come across.`,
  },
  {
    type: "table",
    caption: `Best-suited solution by profile. A general assessment, to be adjusted to your circumstances; it is not personal advice.`,
    headers: [`Profile`, `Typical situation`, `Solution that generally fits best`, `Why`],
    rows: [
      [
        `Single-broker investor`,
        `One account, mostly US shares, W-8BEN in place`,
        `Free tools and a yearly reminder`,
        `The treaty rate is applied at payment; one date remains to watch, the W-8BEN's`,
      ],
      [
        `European dividend investor`,
        `One or two accounts, Swiss, German and Nordic holdings`,
        `A rigorous spreadsheet or a subscription, depending on your discipline`,
        `Several periods and several rules; the yearly stake quickly reaches hundreds of euros`,
      ],
      [
        `Multi-broker investor`,
        `Three accounts or more, some of them abroad`,
        `Monitoring subscription`,
        `Statements come in different formats, deadlines overlap, omissions become likely`,
      ],
      [
        `Holding company, family office`,
        `Several entities, several pockets, a committee to report to`,
        `Monitoring subscription per portfolio`,
        `Separate perimeters, a consolidated table, exports for reporting`,
      ],
      [
        `Wealth manager, private banker`,
        `Dozens of clients to watch over`,
        `White-label offer`,
        `Better sized than per-unit subscriptions beyond a few portfolios`,
      ],
    ],
  },
  { type: "h3", text: `The criteria that separate two serious solutions` },
  {
    type: "p",
    text: `If you are torn between two services, rank them in this order: accuracy of the limitation rules, breadth of coverage, alert lead time, freedom left to you after the alert, clarity of the price, ease of exit. How pleasant the interface is comes last. An elegant dashboard that miscalculates a deadline costs you more than an ugly spreadsheet that gets it right.`,
  },
  { type: "h3", text: `When is our subscription a good choice?` },
  {
    type: "p",
    text: `It suits you when three conditions are met. You receive dividends from several countries where the rate withheld exceeds the treaty rate. Your securities are spread across several accounts or several entities. And you would sooner pay a fixed sum than give it several hours a year. As a marker, ${noReliefCount} countries in our panel offer no relief at source in our database: for those, every dividend opens a claim to file, and so a deadline to track.`,
  },
  { type: "h3", text: `When should you not subscribe?` },
  {
    type: "ul",
    items: [
      `You have a single account and a few US holdings, with a valid W-8BEN: the [W-8BEN checker](${href("en", "w8benChecker")}) and a note in your diary are enough.`,
      `Your foreign dividends come from countries with no recoverable gap, or reach you through funds: the withholding is then borne by the fund and you have nothing to claim yourself.`,
      `Your shares sit in a French PEA share savings plan: the question arises differently, as [our comparison of the PEA and the ordinary brokerage account](${articleHref("en", SLUGS.peaCto.en)}) explains.`,
      `The yearly over-withholding is very small. With the success fee, you need about ${eur(breakEvenRecovered, "en")} recovered for the net to cover a year's subscription (the calculation is set out below). Below that, the watch costs more than it protects.`,
      `You already keep a spreadsheet up to date and you do look at it. Do not pay for what you already do well.`,
    ],
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculate my deadlines for free`,
    note: `No account needed. The calculator gives the filing deadline for a dividend, country by country: it is the manual version of what the subscription automates.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What is the difference between a monitoring subscription, a free check and success-fee recovery?` },
  {
    type: "p",
    text: `These three services are often confused, including by our own clients. They answer three separate questions. The check answers "have I been over-withheld today?". Recovery answers "who files the claim and follows it through to the refund?". The subscription answers "which of my over-withholdings expires first, and who will remind me next year?".`,
  },
  {
    type: "table",
    caption: `Comparison of the FiscalPlace services connected with monitoring. Prices read from the public price list on the date this article was last updated.`,
    headers: [`Service`, `What it is for`, `Frequency`, `Price`, `What it does not do`],
    rows: [
      [
        `Free tools (simulator, deadline calculator, W-8BEN checker, statement reader)`,
        `Estimate an over-withholding, date a deadline, check a form`,
        `On demand, one line at a time`,
        `Free, no account`,
        `Remembers nothing and reminds you of nothing`,
      ],
      [
        `Monitoring and alerts subscription`,
        `Continuously watch every line and every deadline`,
        `Continuous`,
        `${eur(monthly, "en")} a month or ${eur(yearly, "en")} a year, per portfolio`,
        `Files no claim without your agreement`,
      ],
      [
        `Success-fee recovery`,
        `Build, file and follow the claim`,
        `Claim by claim`,
        `Marginal fee from ${pct(tier1.rate, "en")} down to ${pct(tier4.rate, "en")} by tranche, ${eur(PRICING.floorFee, "en")} minimum, nothing if the claim fails`,
        `Does not watch lines you have not entrusted to it`,
      ],
      [
        `Relief at source`,
        `Get the treaty rate at payment, where the country allows it`,
        `Once, then renewed`,
        `Depends on the form: W-8BEN at ${eur(fixed.w8ben, "en")}, certificate of residence at ${eur(fixed.residenceCertificate, "en")}`,
        `Does not make up for tax already withheld`,
      ],
      [
        `White label`,
        `Offer the watch to your own clients, under your name`,
        `Continuous`,
        `By arrangement; ${pct(PRICING.partnerRevShare, "en")} of the success fee paid back on referred claims`,
        `Is not meant for private individuals`,
      ],
    ],
  },
  { type: "h3", text: `Monthly or yearly plan: which should you take?` },
  {
    type: "p",
    text: `The yearly plan works out at ${eur(yearlyPerMonth, "en")} a month, which is ${eur(yearlySaving, "en")} less over twelve months than the monthly plan. It becomes the cheaper option once you stay subscribed for ${monthsToPreferYearly} months or more. The monthly plan has a real use in two cases: you want to judge the service over two or three months before committing, or you have a one-off need, such as putting things in order before a year end and then taking the tracking back in hand yourself. Tax monitoring only makes sense over time, though: the periods are counted in years. If the service suits you after the initial inventory, the yearly plan is the rational choice.`,
  },
  { type: "h3", text: `Tax monitoring and portfolio tracking: two different trades` },
  {
    type: "p",
    text: `An account aggregator or a dividend-tracking app shows you what you have received, your yield and your payment calendar. That is useful, and it is not the same work. Tax monitoring starts from the same piece of data, the dividend, and asks other questions: what rate was withheld, what rate did the treaty allow, what gap results, until when can it be claimed, from which administration and on which form. The two tools complement each other. Neither replaces the other.`,
  },
  { type: "h3", text: `Monitoring by a provider or your broker's own service: where is the difference?` },
  {
    type: "p",
    text: `Some account holders apply the treaty rate at source for certain countries, some offer a reclaim service, and some do nothing. Practice varies from one institution to the next and from one country to the next. Our [comparison of how brokers handle the tax](${articleHref("en", SLUGS.brokers.en)}) takes stock, and the article [FiscalPlace or your broker](${articleHref("en", SLUGS.vsBroker.en)}) explains when your institution's service is enough. One point never changes: a broker sees only the account it holds. If your securities are spread across several institutions, none of them has the overall view.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `How much does a withholding tax monitoring subscription really cost?` },
  {
    type: "p",
    text: `The displayed price is simple. The real cost needs a little more attention, because the subscription and the recovery are two separate invoices. The table below gives the cost of the watch alone by number of portfolios.`,
  },
  {
    type: "table",
    caption: `Cost of the subscription by number of monitored portfolios. Amounts calculated from the public price list; VAT treatment is set out in the terms of sale.`,
    headers: [
      `Monitored portfolios`,
      `Monthly plan, per month`,
      `Monthly plan, over twelve months`,
      `Yearly plan`,
      `Difference in favour of yearly`,
    ],
    rows: costRows("en"),
  },
  {
    type: "p",
    text: `A portfolio is a perimeter monitored separately. A family office running four distinct pockets counts as four portfolios. Beyond a few units, and especially for a firm looking after many clients, the per-unit subscription is no longer the right formula: the [white-label offer](${href("en", "whiteLabel")}) is then better sized, and we will say so in our first exchange.`,
  },
  { type: "h3", text: `What comes on top, and what does not` },
  {
    type: "ul",
    items: [
      `**The success fee**, if you hand us a recovery after an alert. It is marginal by tranche, like income tax bands, and is due only on sums actually recovered. The detail is in [our article on the cost of recovery](${articleHref("en", SLUGS.cost.en)}).`,
      `**One-off fixed fees**, if an alert reveals a form that needs redoing: ${eur(fixed.w8ben, "en")} for a W-8BEN, ${eur(fixed.residenceCertificate, "en")} for a certificate of tax residence. You can also prepare them yourself.`,
      `**Nothing else.** Our price list has no entry fee, no set-up fee and no cancellation fee. Everything we earn is described on the page [how we get paid](${href("en", "howWeGetPaid")}).`,
    ],
  },
  {
    type: "p",
    text: `One indirect effect works in your favour. A claim entrusted to us a few weeks before it becomes time-barred may call for priority handling, billed at ${eur(fixed.priorityHandling, "en")} per claim in our price list. An alert received early enough should normally spare you that.`,
  },
  { type: "h3", text: `From what amount does the subscription pay for itself?` },
  {
    type: "p",
    text: `The subscription does not produce money: it stops you losing it. Its value is therefore measured by what you would have let lapse without it. Two markers, calculated from our own schedules, help you place yourself.`,
  },
  {
    type: "ul",
    items: [
      `**Marker 1: the lapse avoided.** If you entrust the recovery to us, it takes ${eur(breakEvenRecovered, "en")} recovered for the net, after a fee of ${eur(Math.round(breakEvenFee * 100) / 100, "en")}, to cover a year's subscription at ${eur(yearly, "en")}. For a French resident, that corresponds to roughly ${eur(chGrossBreakEven, "en")} of gross Swiss dividends a year, the recoverable gap being ${pct(chGap, "en")}. If you file yourself, the threshold is lower, since you pay no fee.`,
      `**Marker 2: the expired form.** A W-8BEN that is not renewed takes US withholding from ${pct(treatyRateFor(us, "FR"), "en")} to ${pct(us.statutoryRate, "en")}. On ${eur(usGrossBreakEven, "en")} of gross US dividends, a single year of oversight costs the equivalent of a year's subscription.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `A worked example, entirely fictional`,
    text: `Assumptions chosen for simplicity, unrelated to any real client: a French resident receives, over one year, ${eur(EX_CH_GROSS, "en")} of gross Swiss dividends and ${eur(EX_DE_GROSS, "en")} of gross German dividends, in a single portfolio. The over-withholding comes to ${eur(exChRecoverable, "en")} on the Swiss side and ${eur(exDeRecoverable, "en")} on the German side, ${eur(exTotalRecoverable, "en")} in all. If the whole amount is recovered through us, the fee is ${eur(exFee, "en")} and the net ${eur(exNet, "en")}. After deducting the yearly subscription, ${eur(exNetAfterSubscription, "en")} remains. This calculation assumes both administrations accept the claims, which nobody can guarantee, and it says nothing about your own position.`,
  },
  {
    type: "p",
    text: `The honest reasoning runs as follows. Without monitoring, this person might have claimed in time on their own, and the subscription would have added nothing. So the question to ask is not "how much can I recover?" but "what share of that sum would I risk forgetting?". If the answer is "none", keep your money. If you have already let a deadline pass, or cannot say today which of your lines expires first, the answer is different. What inaction costs is worked out in [our article on the true cost of doing nothing](${articleHref("en", SLUGS.doingNothing.en)}).`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What are the alternatives to a withholding tax monitoring subscription?` },
  {
    type: "p",
    text: `There are seven alternatives. Several are free, and some are better than our subscription in specific situations. Here they are, with their strengths and their limits.`,
  },
  { type: "h3", text: `1. A spreadsheet and diary reminders` },
  {
    type: "p",
    text: `One row per dividend, with the payment date, the country, the gross amount, the tax withheld, the treaty rate, the gap and the filing deadline. A diary reminder six months before each deadline. It is free, you stay in control and you understand what you are doing. The limit is discipline: the spreadsheet has to be updated at every payment, and the limitation rule for each country has to be right. For one or two countries and a single account, it is a very good solution. Our [comparison of doing it yourself and delegating](${articleHref("en", SLUGS.diy.en)}) helps you estimate the time involved.`,
  },
  { type: "h3", text: `2. Our free tools, used once or twice a year` },
  {
    type: "p",
    text: `The [deadline calculator](${href("en", "solCalculator")}) gives the filing deadline for a dividend. The [statement reader](${href("en", "statementReader")}) spots the withholdings on a brokerage statement. The [refund simulator](${href("en", "simulator")}) puts a figure on the amount at stake and on the fee. A yearly review, in September for instance, covers most simple portfolios. The limit: these tools remember nothing and remind you of nothing. Coming back is up to you.`,
  },
  { type: "h3", text: `3. Your bank's or broker's own service` },
  {
    type: "p",
    text: `When your account holder applies the treaty rate at payment, there is no longer any over-withholding to watch for that country. It is the best solution where it exists, and it costs you nothing extra. The limits: it covers only the countries and securities for which the institution has set the procedure up, it applies only to the account held there, and it does not reach back into the past. Ask your institution in writing what it does, country by country.`,
  },
  { type: "h3", text: `4. Relief at source, so that no excess is withheld in the first place` },
  {
    type: "p",
    text: `Instead of watching for refunds to claim, you can act upstream where the country allows it: a form lodged before payment has the treaty rate applied directly. The United States is the best-known example, with [Form W-8BEN](${IRS_W8BEN}). Not every country allows it, and the procedure often runs through the account holder. Our article [relief at source or refund](${articleHref("en", SLUGS.reliefVsRefund.en)}) sets out the position country by country, and our [relief-at-source service](${href("en", "serviceReliefAtSource")}) handles the paperwork. The European directive known as FASTER is also due to harmonise these procedures across the Union by 2030, as [our briefing on the directive](${articleHref("en", SLUGS.faster.en)}) explains. Until then, today's limitation periods keep running.`,
  },
  { type: "h3", text: `5. A recovery provider called in once a year` },
  {
    type: "p",
    text: `You can hand your statements to a recovery provider each year, ours or another, with no subscription. The initial check is usually free and you pay only on success. It is a sound formula if your portfolio changes little. The limit: nobody is watching between two submissions, and a ${minYears}-year period leaves little room for error if you skip a year.`,
  },
  { type: "h3", text: `6. Your accountant, tax lawyer or family office` },
  {
    type: "p",
    text: `For a company or a sizeable estate, tracking can be entrusted to a professional who already knows your affairs. The advantage is the overall view and the ability to handle complex cases: interposed structures, a disputed beneficial-ownership position, litigation. The limit is the cost, billed by the hour, and the fact that watching foreign withholding tax is seldom their speciality. The two approaches combine well: a consolidated table exported from the subscription can feed their work.`,
  },
  { type: "h3", text: `7. Reviewing how the portfolio is structured` },
  {
    type: "p",
    text: `Some ways of holding assets generate fewer withholdings to reclaim: funds that bear the withholding at their own level, wrappers where the question does not arise in the same way. We make no recommendation on this point: the choice of your investments depends on your objectives and, if you wish, on an authorised adviser. Our articles on [ETF domicile](${articleHref("en", SLUGS.etfDomicile.en)}) and on [the PEA compared with the brokerage account](${articleHref("en", SLUGS.peaCto.en)}) explain the tax mechanics without taking a view on whether to invest.`,
  },
  {
    type: "table",
    caption: `Summary of the alternatives. A general assessment; third-party costs vary and should be checked with the provider concerned.`,
    headers: [`Alternative`, `Direct cost`, `Main strength`, `Main limit`, `Suits mostly`],
    rows: [
      [`Spreadsheet and diary`, `None`, `Full control`, `Depends on your discipline`, `One account, one or two countries`],
      [`Free tools, yearly review`, `None`, `Reliable calculations, no account`, `No reminders`, `A simple, stable portfolio`],
      [`Broker's service`, `Often none, sometimes charged`, `Correct rate at payment`, `One account, limited countries`, `Securities held with one institution`],
      [`Relief at source`, `Cost of the form`, `Removes future over-withholding`, `Not available everywhere, must be renewed`, `US holdings in particular`],
      [`Yearly recovery without subscription`, `Success fee`, `Nothing to pay upfront`, `No watch between submissions`, `A portfolio that changes little`],
      [`Accounting or legal professional`, `Hourly fees`, `Overall view, complex cases`, `Cost, rare speciality`, `Companies, large estates`],
      [`Monitoring subscription`, `${eur(yearly, "en")} a year per portfolio`, `Continuous watch, alerts, consolidated view`, `Depends on the statements supplied`, `Several accounts, several countries`],
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What are the risks and limits of a monitoring subscription?` },
  {
    type: "p",
    text: `A watch service creates a risk of its own: the feeling of being covered. Here is what can go wrong, our subscription included.`,
  },
  {
    type: "ul",
    items: [
      `**The missing statement.** If an account is not linked, or the statements for a period are not uploaded, the corresponding lines are not monitored. Your table says so, but you still have to look at it.`,
      `**The alert nobody acts on.** The subscription warns you; it does not file. If you decide nothing, the period expires just as before.`,
      `**The foreign rule that changes.** A country can alter its period, its form or its procedure. We update our country profiles, but ${verifyCount} periods in our panel already carry a "to be confirmed" flag: a deadline still has to be checked with the administration before filing.`,
      `**The rejected claim.** A claim filed in time can be refused for a missing document or a non-compliant certificate. Monitoring changes nothing there.`,
      `**The time the refund takes.** Some administrations take more than twelve months to answer. The subscription does not shorten that.`,
      `**Cost with nothing in return.** If your portfolio generates no over-withholding for a year, you will have paid for insurance you did not use. That is the nature of a watch, and reason enough not to subscribe when little is at stake.`,
      `**The deadline already missed.** The initial inventory may reveal withholdings that are already time-barred. They are lost; [our article on missed deadlines](${articleHref("en", SLUGS.missed.en)}) covers the few remedies that exist.`,
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Nature of the service`,
    text: `FiscalPlace is a specialised administrative and tax-filing service. It provides neither personal tax advice nor investment advice. The rates and periods quoted in this guide come from our country database; they are indicative and must be confirmed against your own circumstances before any decision.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What solutions are on the market, and how do you subscribe in practice?` },
  { type: "h3", text: `The types of provider you will come across` },
  {
    type: "ul",
    items: [
      `**Account holders** (banks, brokers, custodians). They may or may not apply the treaty rate, and sometimes offer a reclaim service. Their view stops at the account they hold.`,
      `**Specialist recovery providers.** They mostly work on a success fee, for institutional or wealthy clients, with prices that are seldom published. Monitoring then comes bundled into the overall relationship, with no separate price.`,
      `**Portfolio-tracking tools.** They aggregate your accounts and dividends. Check case by case: calculating the treaty rate and the limitation period is generally not their purpose.`,
      `**Accounting and legal professionals.** Accountant, tax lawyer, family office: tailored tracking, billed by the hour.`,
      `**Published-price services for individuals and small structures.** This is the category we belong to: a subscription at a displayed price, separate from recovery.`,
    ],
  },
  {
    type: "p",
    text: `We name no names and publish no ranking: most competitors do not publish their prices, and we cannot verify what they really charge. Put the twelve checklist questions above to them; the answers will tell you more than a comparison table drawn up by one of them, ourselves included.`,
  },
  { type: "h3", text: `The steps to subscribe with FiscalPlace` },
  {
    type: "ol",
    items: [
      `**You describe your perimeter.** Number of portfolios, countries, approximate volumes, through the [contact page](${href("en", "contact")}). We reply with a starting inventory and, where relevant, by telling you the subscription is not a good fit.`,
      `**You choose the plan.** Monthly at ${eur(monthly, "en")} or yearly at ${eur(yearly, "en")}, per portfolio. The subscription is paid at order, by card.`,
      `**You create your entities.** Personal portfolio, company or holding, advised clients: each entity is monitored separately. A new entity goes through identity verification before activation.`,
      `**You send your statements.** By entity and by account. The fuller the history, the more reliable the inventory.`,
      `**We draw up the initial inventory.** Lines, countries, rates really applied, deadlines already running, including those about to expire.`,
      `**The watch runs.** Every new statement is checked, every deadline recalculated. You receive the alerts; the decision is yours each time.`,
    ],
  },
  { type: "h3", text: `The documents to have ready` },
  {
    type: "ul",
    items: [
      `Securities account statements or contract notes showing the foreign dividends and the tax withheld, over the longest period you have, ideally ${maxYears} years, since that is the longest period in our panel.`,
      `The list of your accounts, including those you no longer use.`,
      `A copy of forms already signed: W-8BEN, certificates of tax residence, with their dates.`,
      `For a company: identification details for the entity and its representatives.`,
      `Claims already filed and their acknowledgements of receipt, to avoid duplicates.`,
    ],
  },
  { type: "h3", text: `Timing, withdrawal and cancellation` },
  {
    type: "p",
    text: `How long set-up takes depends mostly on how quickly your statements reach us. We promise no figure here; ask us in the light of your perimeter, particularly if a deadline is close.`,
  },
  {
    type: "p",
    text: `If you are a consumer subscribing at a distance, you have a 14-day withdrawal period from the conclusion of the contract, with no reason or penalty required. If you expressly ask us to start before that period ends, for example because a limitation date is near, and you then withdraw, you owe the price of the service already performed. These rules derive from the [French Consumer Code](${CODE_CONSO}) and are restated in our terms of sale.`,
  },
  {
    type: "p",
    text: `The monthly plan renews for one-month periods and can be cancelled at any time, from the client area or in writing, with effect at the end of the current period. The yearly plan renews for one-year periods; you are informed in writing before each renewal date of your right not to renew, as the law requires. Cancellation does not affect recovery claims in progress. Your data remains exportable.`,
  },
  { type: "h3", text: `See the interface before you decide` },
  {
    type: "p",
    text: `The [client area](${href("en", "portal")}) available online is a demonstration: it holds fictional data and saves nothing. It shows the consolidated table, the notification feed and entity management, not your figures. Look through it before you write to us: you will know whether the presentation suits you, and your questions will be sharper.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Frequently asked questions about the monitoring and alerts subscription` },
  {
    type: "faq",
    items: [
      {
        question: `Is the subscription billed per person or per portfolio?`,
        answer: `Per monitored portfolio: ${eur(monthly, "en")} a month or ${eur(yearly, "en")} a year each. Someone who has their personal portfolio and their holding company's portfolio monitored counts as two portfolios.`,
      },
      {
        question: `Does the subscription get the money back for me?`,
        answer: `No. It watches and alerts you. Recovery is a separate service that you trigger claim by claim, billed only on success. You can also file yourself after an alert.`,
      },
      {
        question: `Do I have to give access to my accounts?`,
        answer: `No. The watch runs on the statements you upload to your area. We have access neither to your login details nor to your accounts, and we cannot place any order.`,
      },
      {
        question: `Can I subscribe just for the year end?`,
        answer: `Yes, the monthly plan allows it and can be cancelled at any time. Bear in mind, though, that a watch is valuable over time: periods are counted in years and holdings change. For a one-off need, the free check and the deadline calculator may be enough.`,
      },
      {
        question: `What happens if I cancel?`,
        answer: `Monitoring stops at the end of the period already paid for. Your data remains exportable and recovery claims in progress carry on as normal.`,
      },
      {
        question: `My broker already applies the right rate on my US shares. Do I need monitoring?`,
        answer: `Not for those lines, as long as your W-8BEN is valid. Note its expiry date and check it with the free checker. Monitoring becomes useful if you have other countries or other accounts.`,
      },
      {
        question: `Does the subscription cover withholdings from past years?`,
        answer: `Yes, within the limits of the statements you supply. The initial inventory goes back through the history and flags the deadlines already running. What is time-barred can no longer be claimed.`,
      },
      {
        question: `Am I obliged to give you the recovery after an alert?`,
        answer: `No. You can file yourself, use another provider or let it go. The subscription creates no exclusivity.`,
      },
      {
        question: `I am a wealth manager. Should I take one subscription per client?`,
        answer: `That works for a few clients. Beyond that, the white-label offer generally fits better: your clients see your name, and ${pct(PRICING.partnerRevShare, "en")} of the success fee is paid back to you on referred claims.`,
      },
      {
        question: `Are the limitation periods you display guaranteed?`,
        answer: `No. They come from our country database and follow the rules known at the date of last review. Some carry a "to be confirmed" flag. Before a filing, the deadline is checked with the administration concerned.`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Should you take out a monitoring subscription? The points to remember` },
  {
    type: "p",
    text: `A monitoring subscription is only useful if it spares you an oversight you would have committed without it. With one account, one country and some method, a spreadsheet and our free tools do the job. With several accounts, several countries or several entities, the number of deadlines soon exceeds what a busy person tracks properly, and ${eur(yearly, "en")} a year per portfolio weighs little against a single time-barred claim.`,
  },
  {
    type: "p",
    text: `Deciding nothing has a cost, and that cost has a date. A Swiss dividend paid in ${CH_PAYMENT.slice(0, 4)} can no longer be claimed after ${dateOf(chDeadline, "en")}. A W-8BEN signed in 2023 stops producing its effects on the same date, as [our article on renewing it](${articleHref("en", SLUGS.w8ben2023.en)}) recalls. Those sums cannot be caught up the following year.`,
  },
  {
    type: "p",
    text: `The logical next step comes down to two actions. Run your three largest foreign dividends through the deadline calculator: in five minutes you will see whether a deadline threatens you. Then, if you hold several accounts, describe your perimeter to us. We will reply with a starting inventory and a clear view on whether the subscription is useful in your case, including when that view is "you do not need it". The detail of the offer remains on the [service page](${href("en", "serviceMonitoring")}) and, for claims to recover, on the [recovery service page](${href("en", "serviceRecovery")}). Do you hold Swiss or Canadian shares? Start with the [Switzerland](${countryHref("en", ch.slug.en)}) and [Canada](${countryHref("en", ca.slug.en)}) profiles: both have short periods counted to the end of a calendar year.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Describe my portfolios and ask for a starting inventory`,
    note: `A written reply, no commitment. If the subscription is of no use to you, we will say so.`,
  },
];

export const buyingGuideMonitoring: Article = {
  id: "buying-guide-monitoring",
  slug: {
    fr: "guide-achat-suivi-alertes-retenues",
    en: "buying-guide-withholding-tax-monitoring-subscription",
  },
  category: "best",
  title: {
    fr: "Abonnement de suivi et d'alertes des retenues à la source : le guide d'achat complet",
    en: "Withholding tax monitoring and alerts subscription: the complete buying guide",
  },
  description: {
    fr: "Comment choisir un suivi des retenues à la source sur dividendes étrangers, lequel convient à votre profil, ce qui le distingue du diagnostic gratuit et de la récupération, les sept alternatives, le coût réel et les étapes pour souscrire.",
    en: "How to choose a withholding tax monitoring service for foreign dividends, which one fits your profile, how it differs from a free check and from recovery, the seven alternatives, the real cost and the steps to subscribe.",
  },
  updated: "2026-12-22",
  readingMinutes: 24,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["CH", "CA", "US", "DE"],
};
