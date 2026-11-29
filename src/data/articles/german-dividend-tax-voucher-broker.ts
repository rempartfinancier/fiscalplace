import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById } from "@/data/countries";
import type { Article, ArticleBlock } from "./types";

/**
 * COST/PROBLEMS — the German withholding voucher (Einzelsteuerbescheinigung)
 * at an online broker. Facts come from two public IBKR pages read on
 * REVIEW_DATE. NOTE: the brief we received said "EUR 30 per request, holder
 * only"; the pages actually say EUR 30 PER DIVIDEND LINE and only state that
 * requests must be made via the Client Portal — written here as the pages say.
 */

const REVIEW_DATE = "2026-11-29";
const de = getCountryById("DE")!;
const be = getCountryById("BE")!;
const date = (iso: string, locale: Locale) => formatDate(iso, locale);

/** Fee quoted by the broker's public pages (third-party figure, not FiscalPlace pricing). */
const IBKR_FEE_EUR = 30;
const IBKR_FAQ_URL =
  "https://www.interactivebrokers.co.uk/support/faq/content/request-dividend-tax-voucher-german-467090288";
const IBKR_FEES_URL = "https://www.interactivebrokers.com/en/pricing/other-fees.php";
const BZST_ONLINE_URL =
  "https://www.bzst.de/DE/Unternehmen/Kapitalertraege/Kapitalertragsteuerentlastung/Elektronisches_Antragsverfahren/elektronisches_antragsverfahren_node.html";

const eur = (n: number, locale: Locale) => formatCurrency(n, locale, "EUR", Number.isInteger(n) ? 0 : 2);

/** Illustrative gross dividend lines (EUR). Gap uses the individual portfolio treaty rate from countries.ts. */
const LINES = [150, 400, 1_500];
const gapOf = (gross: number) => gross * (de.statutoryRate - de.treatyRate.default);

function feeRows(locale: Locale): string[][] {
  return LINES.map((gross) => {
    const gap = gapOf(gross);
    const net = gap - IBKR_FEE_EUR;
    return [eur(gross, locale), eur(gap, locale), eur(IBKR_FEE_EUR, locale), eur(net, locale)];
  });
}

const SLUG = {
  company: {
    fr: "societe-recuperer-retenue-a-la-source-dividendes",
    en: "company-reclaiming-withholding-tax-on-dividends",
  },
  route: {
    fr: "societe-etrangere-actions-allemandes-belges-courtier-parcours",
    en: "foreign-company-german-belgian-shares-broker-route",
  },
  compare: { fr: "traitement-fiscal-par-courtier-compare", en: "broker-tax-handling-compared" },
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "p",
    text: `Pour réclamer à l'Allemagne la retenue sur vos dividendes, l'administration demande une attestation de retenue émise par un établissement payeur allemand. Chez Interactive Brokers, ce document s'appelle « Dividend Tax Voucher » (Einzelsteuerbescheinigung, « ESB »). Qui peut le demander, en combien de temps, à quel prix ? Nous avons relu les deux pages publiques du courtier (la FAQ et le barème « Other Fees ») le ${date(REVIEW_DATE, "fr")} et ne retenons que ce qu'elles disent. Pour un autre courtier, les règles seront différentes : cet article ne vaut pas pour lui.`,
  },
  { type: "h2", text: `Ce que disent les pages d'Interactive Brokers` },
  {
    type: "ul",
    items: [
      `**Qui demande, et comment.** La demande se fait dans le portail client : menu « Performance & Reports », puis « Tax Reports », « Dividend Tax Vouchers », choix de l'année et du pays (Allemagne). Les pages précisent que seules les demandes faites via le portail client sont traitées et que les demandes par ticket au service client ne sont pas acceptées. **Elles ne disent pas, en tant que telles, que seul le titulaire peut demander** : ne tenez pas cette restriction pour établie.`,
      `**Ce que coûte une demande.** 30 EUR « par ligne de dividende » (FAQ : « per dividend line » ; barème : « German stocks "Einzelsteuerbescheinigung" EUR 30 per line »). Ce n'est donc pas un prix par demande mais par dividende sélectionné. La FAQ précise que ce montant couvre les frais administratifs de Clearstream, Francfort. Il est débité du compte ; si le solde est insuffisant, il faut l'alimenter pour que la demande parte.`,
      `**Délai.** « 4-6 weeks » pour que Clearstream génère le document, que l'on retrouve ensuite en PDF sur la page de la demande, où l'avancement est consultable.`,
      `**Quand.** Pas pour les dividendes de l'année en cours : au plus tôt après la mi-février de l'année suivante.`,
      `**Seuil.** Une demande ne peut pas être traitée si le dividende versé est inférieur à 30 EUR.`,
    ],
  },
  { type: "h2", text: `Ce que cela représente par rapport au montant en jeu` },
  {
    type: "p",
    text: `Le prix est fixe par ligne ; le gain potentiel, lui, dépend du dividende. Illustration avec les taux de notre fiche Allemagne (${formatPercent(de.statutoryRate, "fr", 3)} retenus, ${formatPercent(de.treatyRate.default, "fr")} au taux conventionnel des investisseurs particuliers en portefeuille ; indicatif, et pas valable pour une société sans vérification, voir [l'article sur les sociétés](${articleHref("fr", SLUG.company.fr)})) :`,
  },
  {
    type: "table",
    caption: `Illustration : écart de retenue sur un dividende brut, moins les 30 EUR du justificatif sur la ligne. Hors tout autre coût de la démarche. Frais du courtier relevés le ${date(REVIEW_DATE, "fr")}.`,
    headers: [`Dividende brut`, `Écart de retenue`, `Justificatif`, `Écart moins justificatif`],
    rows: feeRows("fr"),
  },
  {
    type: "p",
    text: `Sur une petite ligne, le justificatif absorbe l'essentiel du gain, voire plus. D'où l'intérêt de regrouper la réflexion par année et par ligne, et de se demander si l'opération en vaut la peine : le [simulateur](${href("fr", "simulator")}) le calcule avant toute démarche.`,
  },
  { type: "h2", text: `Ce que la FAQ suggère d'essayer d'abord` },
  {
    type: "p",
    text: `La FAQ ajoute que l'administration fiscale locale peut accepter un relevé d'activité pour justifier la réclamation, et recommande d'essayer d'abord avec un relevé avant de demander un justificatif. C'est écrit pour une réclamation auprès de l'administration du client ; **pour une demande adressée au BZSt, le BZSt exige une Steuerbescheinigung d'un établissement payeur allemand** et précise qu'un avis de crédit d'une banque dépositaire étrangère ne suffit pas ([BZSt, dépôt électronique](${BZST_ONLINE_URL})). Les pages que nous avons lues ne disent pas si le document établi par Clearstream satisfait cette exigence : posez la question à l'administration ou à un professionnel avant de payer.`,
  },
  { type: "h2", text: `Allemagne, mais pas Belgique : une différence de barème` },
  {
    type: "p",
    text: `Sur le même barème, la demande de justificatif pour des titres belges est indiquée à 0 EUR par ligne, contre 30 EUR pour l'Allemagne (page « Other Fees »). Pour la Belgique, le courtier ne facture donc pas ce service, mais nous n'avons pas lu ce que le SPF Finances exige comme pièce : voir [le parcours pas à pas](${articleHref("fr", SLUG.route.fr)}) et notre [page Belgique](${countryHref("fr", be.slug.fr)}).`,
  },
  { type: "h2", text: `Questions fréquentes` },
  {
    type: "faq",
    items: [
      {
        question: `Combien coûte le justificatif de retenue allemand chez Interactive Brokers ?`,
        answer: `Les pages publiques indiquent 30 EUR par ligne de dividende, soit par dividende sélectionné, pas par demande.`,
      },
      {
        question: `Combien de temps faut-il attendre ?`,
        answer: `Quatre à six semaines selon la FAQ, et la demande n'est possible qu'à partir de la mi-février de l'année suivant le versement.`,
      },
      {
        question: `Peut-on le demander pour un dividende de cette année ?`,
        answer: `Non, selon la FAQ : les demandes pour l'année en cours ne sont pas proposées.`,
      },
      {
        question: `Mon dividende est faible : puis-je demander quand même ?`,
        answer: `Une demande ne peut pas être traitée si le dividende est inférieur à 30 EUR. Au-delà, comparez le gain à ce coût avant de payer.`,
      },
      {
        question: `Mon conseiller ou un prestataire peut-il le demander pour moi ?`,
        answer: `Les pages lues disent seulement que la demande se fait par le portail client, pas par ticket au service client. Elles ne disent pas qui d'autre peut s'y connecter ; ne confiez pas vos identifiants.`,
      },
    ],
  },
  {
    type: "p",
    text: `Pour comparer le traitement fiscal des courtiers : [traitement fiscal par courtier](${articleHref("fr", SLUG.compare.fr)}). Pour le coût d'ensemble d'une récupération : [combien coûte une récupération](${articleHref("fr", SLUG.cost.fr)}) et [la page tarifs](${href("fr", "pricing")}).`,
  },
  { type: "h2", text: `Sources` },
  {
    type: "ul",
    items: [
      `**Consultées le ${date(REVIEW_DATE, "fr")}.**`,
      `Interactive Brokers, FAQ [« How do I request a dividend tax voucher for German stocks? »](${IBKR_FAQ_URL}).`,
      `Interactive Brokers, [Other Fees](${IBKR_FEES_URL}), lignes « Withholding Tax Voucher Request for Dividends Paid On ».`,
      `Bundeszentralamt für Steuern, [Elektronisches Antragsverfahren](${BZST_ONLINE_URL}).`,
      `Les conditions d'un courtier peuvent changer : relisez ses pages avant toute demande.`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Simuler le gain avant de payer`,
    note: `Le simulateur vous dit parfois : n'ouvrez pas ce dossier.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "p",
    text: `To reclaim German withholding on your dividends, the tax office asks for a withholding certificate issued by a German paying agent. At Interactive Brokers that document is the "Dividend Tax Voucher" (Einzelsteuerbescheinigung, "ESB"). Who can request it, how long does it take, what does it cost? We re-read the broker's two public pages (the FAQ and the "Other Fees" schedule) on ${date(REVIEW_DATE, "en")} and keep only what they say. Another broker will have different rules; this article does not apply to it.`,
  },
  { type: "h2", text: `What Interactive Brokers' pages say` },
  {
    type: "ul",
    items: [
      `**Who requests, and how.** The request is made in the client portal: "Performance & Reports", then "Tax Reports", "Dividend Tax Vouchers", choosing the year and the country (Germany). The pages state that only requests made via the client portal are processed and that tickets to client services are not accepted. **They do not, as such, say that only the account holder may request**: do not treat that restriction as established.`,
      `**What a request costs.** EUR 30 "per dividend line" (FAQ: "per dividend line"; schedule: "German stocks "Einzelsteuerbescheinigung" EUR 30 per line"). So it is not a price per request but per dividend selected. The FAQ says the amount covers Clearstream, Frankfurt's administrative cost. It is charged to the account; if funds are insufficient you must deposit more for the request to go through.`,
      `**Timing.** "4-6 weeks" for Clearstream to generate the document, which then appears as a PDF on the request page, where progress can be checked.`,
      `**When.** Not for the current year's dividends: at the earliest after mid-February of the following year.`,
      `**Threshold.** A request cannot be processed if the dividend paid is less than EUR 30.`,
    ],
  },
  { type: "h2", text: `What that means against the amount at stake` },
  {
    type: "p",
    text: `The price is fixed per line; the potential gain depends on the dividend. Illustration with our Germany page's rates (${formatPercent(de.statutoryRate, "en", 3)} withheld, ${formatPercent(de.treatyRate.default, "en")} at the treaty rate for individual portfolio investors; indicative, and not valid for a company without checking: see [the article on companies](${articleHref("en", SLUG.company.en)})):`,
  },
  {
    type: "table",
    caption: `Illustration: withholding gap on a gross dividend, less the EUR 30 voucher on that line. Excludes any other cost of the process. Broker fees read on ${date(REVIEW_DATE, "en")}.`,
    headers: [`Gross dividend`, `Withholding gap`, `Voucher`, `Gap less voucher`],
    rows: feeRows("en"),
  },
  {
    type: "p",
    text: `On a small line the voucher absorbs most of the gain, or more. Hence the value of thinking year by year and line by line, and of asking whether it is worth it: the [simulator](${href("en", "simulator")}) works it out before any step.`,
  },
  { type: "h2", text: `What the FAQ suggests trying first` },
  {
    type: "p",
    text: `The FAQ adds that the local tax authority may accept an activity statement to support the reclaim, and recommends trying a statement before requesting a voucher. That is written for a claim to the client's own tax authority; **for an application to the BZSt, the BZSt requires a Steuerbescheinigung from a German paying agent** and says a credit advice from a foreign custodian bank is not sufficient ([BZSt, electronic filing](${BZST_ONLINE_URL}), German). The pages we read do not say whether the document produced by Clearstream meets that requirement: ask the authority or a professional before paying.`,
  },
  { type: "h2", text: `Germany but not Belgium: a schedule difference` },
  {
    type: "p",
    text: `On the same schedule, a voucher request for Belgian stocks is listed at EUR 0 per line, against EUR 30 for Germany ("Other Fees" page). For Belgium the broker therefore does not charge for this, but we did not read what the FPS Finance requires as evidence: see [the step-by-step route](${articleHref("en", SLUG.route.en)}) and our [Belgium page](${countryHref("en", be.slug.en)}).`,
  },
  { type: "h2", text: `Frequently asked questions` },
  {
    type: "faq",
    items: [
      {
        question: `How much is the German withholding voucher at Interactive Brokers?`,
        answer: `The public pages say EUR 30 per dividend line, i.e. per dividend selected, not per request.`,
      },
      {
        question: `How long do I wait?`,
        answer: `Four to six weeks per the FAQ, and requests are only possible from mid-February of the year after payment.`,
      },
      {
        question: `Can I request one for this year's dividend?`,
        answer: `No, per the FAQ: requests for the current year are not offered.`,
      },
      {
        question: `My dividend is small: can I still request?`,
        answer: `A request cannot be processed if the dividend is below EUR 30. Above that, compare the gain with this cost before paying.`,
      },
      {
        question: `Can my adviser or a provider request it for me?`,
        answer: `The pages we read only say the request is made through the client portal, not by ticket to client services. They do not say who else may log in; do not hand over your credentials.`,
      },
    ],
  },
  {
    type: "p",
    text: `To compare brokers' tax handling: [broker tax handling compared](${articleHref("en", SLUG.compare.en)}). For the overall cost of a recovery: [what a recovery costs](${articleHref("en", SLUG.cost.en)}) and [the pricing page](${href("en", "pricing")}).`,
  },
  { type: "h2", text: `Sources` },
  {
    type: "ul",
    items: [
      `**Consulted on ${date(REVIEW_DATE, "en")}.**`,
      `Interactive Brokers, FAQ ["How do I request a dividend tax voucher for German stocks?"](${IBKR_FAQ_URL}).`,
      `Interactive Brokers, [Other Fees](${IBKR_FEES_URL}), "Withholding Tax Voucher Request for Dividends Paid On" lines.`,
      `Bundeszentralamt für Steuern, [Elektronisches Antragsverfahren](${BZST_ONLINE_URL}) (German).`,
      `A broker's terms can change: re-read its pages before any request.`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Simulate the gain before paying`,
    note: `The simulator sometimes says: don't open this claim.`,
  },
];

export const germanDividendTaxVoucherBroker: Article = {
  id: "german-dividend-tax-voucher-broker",
  slug: {
    fr: "justificatif-retenue-allemand-courtier-einzelsteuerbescheinigung",
    en: "german-dividend-tax-voucher-broker-esb",
  },
  category: "cost",
  title: {
    fr: "Le justificatif de retenue allemand chez un courtier en ligne : qui, quand, combien",
    en: "The German dividend tax voucher at an online broker: who, when, how much",
  },
  description: {
    fr: "Ce que disent les pages publiques d'Interactive Brokers sur l'Einzelsteuerbescheinigung : 30 EUR par ligne de dividende, 4 à 6 semaines, jamais pour l'année en cours. Et ce qu'elles ne disent pas.",
    en: "What Interactive Brokers' public pages say about the Einzelsteuerbescheinigung: EUR 30 per dividend line, 4 to 6 weeks, never for the current year. And what they do not say.",
  },
  updated: REVIEW_DATE,
  readingMinutes: 6,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["DE"],
};
