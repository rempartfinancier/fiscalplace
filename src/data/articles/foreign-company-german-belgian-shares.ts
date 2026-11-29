import { formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref } from "@/lib/routes";
import { getCountryById } from "@/data/countries";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS — step-by-step route for a foreign company holding German or
 * Belgian shares through a broker. German side from BZSt pages; Belgian side
 * limited to the SPF Finances page that could be read (see "Sources").
 */

const REVIEW_DATE = "2026-11-29";
const de = getCountryById("DE")!;
const be = getCountryById("BE")!;
const date = (iso: string, locale: Locale) => formatDate(iso, locale);

const BZST_REFUND_URL =
  "https://www.bzst.de/DE/Unternehmen/Kapitalertraege/Kapitalertragsteuerentlastung/Sonderkonstellation/Erstattungsverfahren_50c/erstattungsverfahren_50c_node.html";
const BZST_ONLINE_URL =
  "https://www.bzst.de/DE/Unternehmen/Kapitalertraege/Kapitalertragsteuerentlastung/Elektronisches_Antragsverfahren/elektronisches_antragsverfahren_node.html";
const ESTG_50C_URL = "https://www.gesetze-im-internet.de/estg/__50c.html";
const SPF_REFUND_URL =
  "https://fin.belgium.be/fr/particuliers/international/remboursement-precompte-mobilier-non-resident";
const IBKR_FEES_URL = "https://www.interactivebrokers.com/en/pricing/other-fees.php";

const SLUG = {
  company: {
    fr: "societe-recuperer-retenue-a-la-source-dividendes",
    en: "company-reclaiming-withholding-tax-on-dividends",
  },
  voucher: {
    fr: "justificatif-retenue-allemand-courtier-einzelsteuerbescheinigung",
    en: "german-dividend-tax-voucher-broker-esb",
  },
  forms: { fr: "formulaires-remboursement-par-pays", en: "refund-forms-by-country" },
  deadlines: {
    fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
    en: "foreign-dividends-refund-deadlines-31-december-2026",
  },
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "p",
    text: `Votre société, établie hors d'Allemagne et de Belgique, détient des actions allemandes ou belges dans un compte-titres chez un courtier en ligne. Les dividendes ont été versés avec la retenue du pays source (${formatPercent(de.statutoryRate, "fr", 3)} en Allemagne, ${formatPercent(be.statutoryRate, "fr")} en Belgique, selon nos fiches pays). Voici, dans l'ordre, ce qu'il faut réunir et où le déposer. Les étapes allemandes reposent sur les pages du BZSt ; côté belge, nous n'avons pu lire que la page du SPF Finances sur le remboursement du non-résident, et nous le disons à chaque fois.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Avant de commencer`,
    text: `Ce parcours décrit des démarches administratives ; il ne dit pas si votre société a droit au remboursement, ni à quel taux. Cette question (bénéficiaire réel, résidence, règle anti-abus allemande) est traitée dans [l'article sur les sociétés](${articleHref("fr", SLUG.company.fr)}). Nos statuts de représentation sont à compléter [… À COMPLÉTER] : nous ne vous présentons pas comme mandataire habilité devant le BZSt ou le SPF Finances.`,
  },
  { type: "h2", text: `Côté allemand : le BZSt, pas à pas` },
  {
    type: "ol",
    items: [
      `**Vérifier le délai.** Demande dans les ${de.sol.years} ans à compter de la fin de l'année civile de perception du dividende ; le délai ne prend pas fin avant un an après le paiement de l'impôt (§ 50c, alinéa 3, EStG, [texte](${ESTG_50C_URL})).`,
      `**Obtenir l'attestation de résidence** de l'administration fiscale de l'État où la société a son siège ou sa direction, sur le gabarit du BZSt (« Muster Ansässigkeitsbescheinigung »). Elle doit viser la date d'encaissement et mentionner le droit à la convention. Le BZSt indique pouvoir demander l'original dans certains cas.`,
      `**Obtenir la Steuerbescheinigung** auprès d'un établissement payeur allemand. Le BZSt précise qu'un avis de crédit ou un relevé de dividende d'une banque dépositaire étrangère ne suffit pas ; voir [le justificatif de retenue chez un courtier en ligne](${articleHref("fr", SLUG.voucher.fr)}).`,
      `**Préparer la procuration** uniquement si un tiers dépose : le mandataire doit au minimum être habilité à l'aide fiscale à titre professionnel au sens du StBerG. La société peut déposer elle-même.`,
      `**Déposer en ligne.** Pour les demandes déposées depuis le 1er janvier 2023, le dépôt est électronique via le portail en ligne du BZSt (service « Antrag auf Erstattung von der deutschen Steuer auf Kapitalerträge », disponible en allemand et en anglais). Les pièces sont téléversées dans le portail, pas envoyées par courrier ni par e-mail. Le BZSt indique qu'un nouveau portail est en service depuis le 15 juillet 2025 et qu'un dossier déposé dans le nouveau portail est traité dans ce portail.`,
      `**Attendre sans relancer.** Le BZSt annonce des délais de traitement de plus de 20 mois, un traitement par ordre d'arrivée, et ne répond pas aux demandes d'état d'avancement. Un dossier n'est décidé que complet ; le remboursement porte intérêt à partir de 12 mois après le mois où le dossier complet est réuni.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `Un point à ne pas manquer`,
    text: `La Steuerbescheinigung ne peut pas toujours être demandée tout de suite : chez certains courtiers elle n'est pas offerte pour les dividendes de l'année en cours (voir l'article dédié). Comme le délai allemand court à partir de la fin de l'année civile de perception, ce décalage est à intégrer dans votre calendrier ; le point sur les échéances de fin d'année est dans [cet article](${articleHref("fr", SLUG.deadlines.fr)}).`,
  },
  { type: "h2", text: `Côté belge : le SPF Finances, ce que dit la page lue` },
  {
    type: "p",
    text: `Le SPF Finances indique que le non-résident sur les dividendes duquel un précompte mobilier a été retenu peut en demander le remboursement conformément aux conventions préventives de la double imposition et, le cas échéant, suivant le droit interne, dans les 5 ans à partir du 1er janvier de l'année au cours de laquelle le précompte non enrôlé a été versé ([SPF Finances](${SPF_REFUND_URL})). Deux voies d'envoi sont décrites :`,
  },
  {
    type: "ul",
    items: [
      `**Par la poste** : Centre PME Matières Spécifiques, Team 6, Boulevard du Roi Albert II 33 boîte 518, 1030 Bruxelles.`,
      `**En ligne via MyMinfin** (identification par itsme ou carte d'identité) : « Mes interactions > Soumettre un document ou répondre à un courrier », code à 3 chiffres indiqué par la page, avec la référence « Remboursement PRM International », la demande et ses annexes dans un seul document PDF.`,
    ],
  },
  {
    type: "p",
    text: `La page précise que les documents à joindre varient selon le type de demande (dividendes, redevances, intérêts). **Nous n'avons pas pu afficher la liste des pièces pour les dividendes, ni lire la notice du formulaire « 276 Div.-Aut. »** que mentionnent nos fiches pays : leur accès automatisé était bloqué. Nous ne détaillons donc pas ces pièces. La liste de notre fiche pays n'est pas une source officielle : confirmez-la sur la notice avant dépôt. La page ne mentionne pas de délai d'instruction. Les délais et pièces suivis sur notre fiche sont sur la [page Belgique](${countryHref("fr", be.slug.fr)}).`,
  },
  { type: "h2", text: `Ce que le courtier change` },
  {
    type: "p",
    text: `Le même courtier n'offre pas le même justificatif selon le pays. Sur le barème « Other Fees » d'Interactive Brokers, consulté le ${date(REVIEW_DATE, "fr")}, la demande de justificatif de retenue est facturée 30 EUR par ligne pour les titres allemands (« Einzelsteuerbescheinigung ») et 0 EUR par ligne pour les titres belges ([barème IBKR](${IBKR_FEES_URL})). C'est un exemple, pas une recommandation : vérifiez le barème de votre propre courtier. Un tableau des formulaires par pays est dans [cet article](${articleHref("fr", SLUG.forms.fr)}).`,
  },
  { type: "h2", text: `Questions fréquentes` },
  {
    type: "faq",
    items: [
      {
        question: `Peut-on déposer par e-mail ou par courrier côté allemand ?`,
        answer: `Non pour les demandes déposées depuis le 1er janvier 2023 : le BZSt indique que le dépôt est électronique via son portail, et que les pièces sont téléversées dans le portail.`,
      },
      {
        question: `Faut-il l'original de l'attestation de résidence ?`,
        answer: `Le BZSt indique que les originaux ne sont en principe pas exigés, mais qu'ils peuvent être demandés dans des cas individuels. Conservez-les.`,
      },
      {
        question: `Combien de temps pour un remboursement allemand ?`,
        answer: `Le BZSt annonce plus de 20 mois et ne répond pas aux demandes d'état d'avancement. Côté belge, la page lue ne donne pas de délai.`,
      },
      {
        question: `Le courtier peut-il déposer à ma place ?`,
        answer: `Les pages lues décrivent un dépôt par le demandeur ou par un mandataire habilité. Elles ne disent pas que le courtier le fait ; renseignez-vous auprès du vôtre.`,
      },
    ],
  },
  { type: "h2", text: `Sources officielles` },
  {
    type: "ul",
    items: [
      `**Consultées le ${date(REVIEW_DATE, "fr")}.**`,
      `Bundeszentralamt für Steuern, [Erstattungsverfahren nach § 50c Abs. 3 EStG](${BZST_REFUND_URL}) et [Elektronisches Antragsverfahren](${BZST_ONLINE_URL}).`,
      `[§ 50c EStG](${ESTG_50C_URL}), gesetze-im-internet.de.`,
      `SPF Finances, [Remboursement du précompte mobilier en tant que non-résident](${SPF_REFUND_URL}).`,
      `Interactive Brokers, [Other Fees](${IBKR_FEES_URL}), lignes « Withholding Tax Voucher Request ».`,
      `Non lus : notice du formulaire 276 Div.-Aut. et liste des pièces du SPF Finances (accès bloqué).`,
    ],
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculer vos délais`,
    note: `Les délais par pays, calculés à partir de vos dates de versement.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "p",
    text: `Your company, established outside Germany and Belgium, holds German or Belgian shares in a broker's securities account. The dividends were paid net of source-country withholding (${formatPercent(de.statutoryRate, "en", 3)} in Germany, ${formatPercent(be.statutoryRate, "en")} in Belgium, per our country pages). Here is what to gather and where to file, in order. The German steps rest on BZSt pages; on the Belgian side we could read only the FPS Finance page on non-resident refunds, and we say so each time.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Before you start`,
    text: `This route describes administrative steps; it does not tell you whether your company is entitled to a refund, or at what rate. That question (beneficial owner, residence, the German anti-abuse rule) is covered in [the article on companies](${articleHref("en", SLUG.company.en)}). Our representation status is still to be completed [… À COMPLÉTER]: we do not present ourselves as an authorised representative before the BZSt or the FPS Finance.`,
  },
  { type: "h2", text: `German side: the BZSt, step by step` },
  {
    type: "ol",
    items: [
      `**Check the deadline.** Apply within ${de.sol.years} years from the end of the calendar year in which the dividend was received; the period does not end before one year after the tax was paid (§ 50c(3) EStG, [text](${ESTG_50C_URL})).`,
      `**Get the residence certificate** from the tax authority of the state where the company has its seat or management, on the BZSt template ("Muster Ansässigkeitsbescheinigung"). It must cover the receipt date and state the entitlement to the treaty. The BZSt says it may ask for the original in individual cases.`,
      `**Get the Steuerbescheinigung** from a German paying agent. The BZSt says a credit advice or dividend statement from a foreign custodian bank is not sufficient; see [the withholding voucher at an online broker](${articleHref("en", SLUG.voucher.en)}).`,
      `**Prepare a power of attorney** only if a third party files: the representative must at least be authorised to give professional tax assistance under the StBerG. The company can file itself.`,
      `**File online.** For applications filed since 1 January 2023, filing is electronic through the BZSt online portal (service "Antrag auf Erstattung von der deutschen Steuer auf Kapitalerträge", available in German and English). Evidence is uploaded in the portal, not sent by post or e-mail. The BZSt says a new portal has been in use since 15 July 2025 and that a file submitted in the new portal is decided in that portal.`,
      `**Wait without chasing.** The BZSt states processing times above 20 months, handling in order of receipt, and does not answer status enquiries. A file is decided only when complete; the refund bears interest from 12 months after the month in which the complete file is in hand.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `A point not to miss`,
    text: `The Steuerbescheinigung cannot always be requested straight away: at some brokers it is not offered for the current year's dividends (see the dedicated article). Since the German deadline runs from the end of the calendar year of receipt, that lag belongs in your calendar; year-end deadlines are covered in [this article](${articleHref("en", SLUG.deadlines.en)}).`,
  },
  { type: "h2", text: `Belgian side: the FPS Finance, what the page we read says` },
  {
    type: "p",
    text: `The FPS Finance says a non-resident on whose dividends Belgian withholding was levied can claim a refund under the double-tax treaties and, where applicable, under domestic law, within 5 years from 1 January of the year in which the non-assessed withholding was paid ([FPS Finance, French](${SPF_REFUND_URL})). Two ways to submit are described:`,
  },
  {
    type: "ul",
    items: [
      `**By post**: Centre PME Matières Spécifiques, Team 6, Boulevard du Roi Albert II 33 box 518, 1030 Brussels.`,
      `**Online via MyMinfin** (itsme or ID card login): "Mes interactions > Soumettre un document ou répondre à un courrier", with the 3-digit code shown on the page, the reference "Remboursement PRM International", and the request and its annexes in a single PDF.`,
    ],
  },
  {
    type: "p",
    text: `The page states that the documents to attach vary by type of claim (dividends, royalties, interest). **We could not display the list of documents for dividends, nor read the notice for form "276 Div.-Aut."** that our country pages mention: automated access was blocked. We therefore do not itemise those documents. The list on our country page is not an official source: confirm it on the notice before filing. The page gives no processing time. The deadlines and documents we track are on the [Belgium page](${countryHref("en", be.slug.en)}).`,
  },
  { type: "h2", text: `What the broker changes` },
  {
    type: "p",
    text: `The same broker does not offer the same voucher for every country. On Interactive Brokers' "Other Fees" schedule, consulted on ${date(REVIEW_DATE, "en")}, a withholding-tax voucher request costs EUR 30 per line for German stocks ("Einzelsteuerbescheinigung") and EUR 0 per line for Belgian stocks ([IBKR schedule](${IBKR_FEES_URL})). That is an example, not a recommendation: check your own broker's schedule. A table of forms by country is in [this article](${articleHref("en", SLUG.forms.en)}).`,
  },
  { type: "h2", text: `Frequently asked questions` },
  {
    type: "faq",
    items: [
      {
        question: `Can I file by e-mail or post on the German side?`,
        answer: `Not for applications filed since 1 January 2023: the BZSt says filing is electronic via its portal and that evidence is uploaded there.`,
      },
      {
        question: `Do I need the original residence certificate?`,
        answer: `The BZSt says originals are in principle not required but may be requested in individual cases. Keep them.`,
      },
      {
        question: `How long does a German refund take?`,
        answer: `The BZSt states more than 20 months and does not answer status enquiries. For Belgium, the page we read gives no time.`,
      },
      {
        question: `Can my broker file in my place?`,
        answer: `The pages we read describe filing by the applicant or by an authorised representative. They do not say brokers do it; ask yours.`,
      },
    ],
  },
  { type: "h2", text: `Official sources` },
  {
    type: "ul",
    items: [
      `**Consulted on ${date(REVIEW_DATE, "en")}.**`,
      `Bundeszentralamt für Steuern, [Erstattungsverfahren nach § 50c Abs. 3 EStG](${BZST_REFUND_URL}) and [Elektronisches Antragsverfahren](${BZST_ONLINE_URL}) (German).`,
      `[§ 50c EStG](${ESTG_50C_URL}), gesetze-im-internet.de (German).`,
      `FPS Finance, [Remboursement du précompte mobilier en tant que non-résident](${SPF_REFUND_URL}) (French).`,
      `Interactive Brokers, [Other Fees](${IBKR_FEES_URL}), "Withholding Tax Voucher Request" lines.`,
      `Not read: notice of form 276 Div.-Aut. and the FPS Finance list of documents (access blocked).`,
    ],
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculate your deadlines`,
    note: `Deadlines by country, worked out from your payment dates.`,
  },
];

export const foreignCompanyGermanBelgianShares: Article = {
  id: "foreign-company-german-belgian-shares",
  slug: {
    fr: "societe-etrangere-actions-allemandes-belges-courtier-parcours",
    en: "foreign-company-german-belgian-shares-broker-route",
  },
  category: "problems",
  title: {
    fr: "Société étrangère et actions allemandes ou belges via un courtier : le parcours pas à pas",
    en: "Foreign company holding German or Belgian shares via a broker: the step-by-step route",
  },
  description: {
    fr: "Les étapes côté BZSt (Allemagne) et côté SPF Finances (Belgique), les pièces demandées, les délais annoncés, et ce que nous n'avons pas pu lire.",
    en: "The steps on the BZSt (Germany) and FPS Finance (Belgium) sides, the documents asked for, the stated processing times, and what we could not read.",
  },
  updated: REVIEW_DATE,
  readingMinutes: 8,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["DE", "BE"],
};
