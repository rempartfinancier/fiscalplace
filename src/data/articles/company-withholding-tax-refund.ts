import { formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById } from "@/data/countries";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS — "Reclaiming withholding tax as a company rather than an individual".
 * Source discipline: every tax fact below was read on an official page on
 * REVIEW_DATE. What could not be established (corporate treaty rates, Belgian
 * corporate conditions) is written as a question for a professional.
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
const ESTG_50D_URL = "https://www.gesetze-im-internet.de/estg/__50d.html";
const SPF_REFUND_URL =
  "https://fin.belgium.be/fr/particuliers/international/remboursement-precompte-mobilier-non-resident";

const SLUG = {
  broker: { fr: "formulaires-remboursement-par-pays", en: "refund-forms-by-country" },
  residence: {
    fr: "certificat-residence-fiscale-formulaire-5000",
    en: "tax-residence-certificate-form-5000",
  },
  route: {
    fr: "societe-etrangere-actions-allemandes-belges-courtier-parcours",
    en: "foreign-company-german-belgian-shares-broker-route",
  },
  voucher: {
    fr: "justificatif-retenue-allemand-courtier-einzelsteuerbescheinigung",
    en: "german-dividend-tax-voucher-broker-esb",
  },
  reject: { fr: "7-raisons-rejet-demande-remboursement", en: "7-reasons-withholding-refund-claims-get-rejected" },
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "p",
    text: `Un particulier qui détient des actions allemandes ou belges réclame un trop-prélevé en son nom. Une société, elle, ne le peut qu'en réunissant des conditions qu'on ne demande pas à une personne physique : être la bénéficiaire réelle des dividendes, justifier de sa résidence au moment du versement, et ne pas être une coquille interposée. Cet article décrit ce que disent les textes et pages officielles que nous avons lus, signale ce que nous n'avons pas pu établir, et liste les questions à trancher avec un professionnel avant de déposer quoi que ce soit.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce que cet article n'est pas`,
    text: `Ce n'est pas un conseil adapté à votre société. FiscalPlace est un service de démarches administratives ; nos mentions légales et notre statut de représentation sont à compléter [… À COMPLÉTER] : n'y voyez pas l'affirmation que nous pouvons représenter une société devant l'administration allemande ou belge. Les taux et les conditions propres aux sociétés dépendent de la convention applicable et de votre structure : à faire confirmer par un avocat fiscaliste ou un expert-comptable.`,
  },
  { type: "h2", text: `Ce qui est identique pour une société et pour un particulier` },
  {
    type: "p",
    text: `Dans les deux cas, le pays source retient d'abord, puis rembourse sur demande. En Allemagne, la retenue de ${formatPercent(de.statutoryRate, "fr", 3)} n'est remboursée que sur demande déposée au BZSt, dans un délai de ${de.sol.years} ans qui court à partir de la fin de l'année civile de perception, qui ne se termine pas avant un an après le paiement de l'impôt (§ 50c, alinéa 3, EStG : [texte de loi](${ESTG_50C_URL})). En Belgique, le SPF Finances indique que le non-résident peut demander le remboursement « dans les 5 ans à partir du 1er janvier de l'année au cours de laquelle le précompte mobilier non enrôlé a été versé » ([page SPF Finances](${SPF_REFUND_URL})). Les délais exacts de chaque pays sont tenus à jour sur nos pages [Allemagne](${countryHref("fr", de.slug.fr)}) et [Belgique](${countryHref("fr", be.slug.fr)}).`,
  },
  { type: "h2", text: `Ce qui change quand le demandeur est une société` },
  {
    type: "h3",
    text: `1. La qualité de bénéficiaire réel`,
  },
  {
    type: "p",
    text: `Le BZSt indique que peuvent demander un remboursement les personnes physiques et morales non résidentes qui sont créancières de revenus de capitaux allemands, résidentes à l'étranger et propriétaires économiques du revenu au moment de son encaissement ; le demandeur n'a pas besoin d'être le créancier au sens du droit civil ([BZSt, procédure de remboursement](${BZST_REFUND_URL})). Pour une société, la question concrète est : à la date du versement, qui détenait économiquement les titres, la société ou quelqu'un d'autre (associé, prête-nom, fonds) ?`,
  },
  { type: "h3", text: `2. La résidence de la société, et pas celle de son dirigeant` },
  {
    type: "p",
    text: `L'attestation de résidence demandée par le BZSt doit émaner de l'administration compétente de l'État de résidence et confirmer qu'à la date de l'encaissement le demandeur avait son siège statutaire ou le lieu de sa direction dans cet État, et qu'il peut se prévaloir de la convention (ou relève du cercle visé au § 43b EStG). C'est le gabarit « Muster Ansässigkeitsbescheinigung » du BZSt ([BZSt, dépôt électronique](${BZST_ONLINE_URL})). Une société dont le siège est dans un pays et la direction effective dans un autre est donc un cas à examiner avant le dépôt. Pour le mécanisme de l'attestation côté français, voir [notre article sur le formulaire 5000](${articleHref("fr", SLUG.residence.fr)}).`,
  },
  { type: "h3", text: `3. Les règles anti-abus` },
  {
    type: "p",
    text: `Le § 50d, alinéa 3, EStG ([texte de loi](${ESTG_50D_URL})) refuse l'allègement conventionnel à une société, dans la mesure où deux conditions sont réunies : des personnes détiennent une participation (ou bénéficient de ses statuts) qui n'auraient pas droit à l'allègement si elles recevaient le revenu directement ; et la source du revenu n'a pas de lien économique essentiel avec une activité propre de la société (percevoir le revenu, le reverser aux associés, ou exercer une activité sans organisation adaptée ne comptent pas comme activité économique). La société peut échapper à la règle en prouvant que l'interposition n'a pas pour but principal un avantage fiscal, ou que sa principale catégorie d'actions est régulièrement et substantiellement négociée sur une bourse reconnue. Pour une holding qui détient un portefeuille de titres cotés, c'est la zone à regarder de près.`,
  },
  { type: "h3", text: `4. Le taux applicable n'est pas celui du particulier` },
  {
    type: "p",
    text: `Le BZSt précise que, pour une société, le taux résiduel dépend de la nature du revenu, de la taille de la participation et de la forme juridique. Il indique aussi qu'une exonération préalable (« Freistellung ») n'est délivrée à une société de capitaux que si elle détient directement au moins un dixième du capital de la société allemande distributrice, pour une durée de cinq ans au plus (§ 50c, alinéa 2, EStG). Le taux de ${formatPercent(de.treatyRate.default, "fr")} que nous affichons sur nos fiches pays est celui des investisseurs particuliers en portefeuille : **ne le transposez pas à une société sans vérification**. Nous n'avons pas pu établir, sur une source officielle lue, le taux conventionnel applicable à une société selon sa participation.`,
  },
  { type: "h3", text: `5. Les justificatifs et la représentation` },
  {
    type: "ul",
    items: [
      `**Attestation de résidence** de l'administration de l'État de résidence de la société, téléversée dans le portail BZSt.`,
      `**Steuerbescheinigung** émise par un établissement payeur allemand. Le BZSt précise qu'un avis de crédit ou une attestation de dividende d'une banque dépositaire étrangère ne suffit pas : voir [notre article sur le justificatif de retenue allemand](${articleHref("fr", SLUG.voucher.fr)}).`,
      `**Procuration**, si un tiers dépose pour la société. Le BZSt exige que le mandataire ait au minimum la faculté d'apporter une aide fiscale à titre professionnel au sens de la loi allemande sur le conseil fiscal (StBerG). Un prestataire sans cette qualité ne peut donc pas déposer à la place de la société côté allemand ; la société peut en revanche déposer elle-même.`,
    ],
  },
  {
    type: "table",
    caption: `Particulier et société : les points de différence établis par les sources lues (BZSt, § 50c et § 50d EStG), consultées le ${date(REVIEW_DATE, "fr")}.`,
    headers: [`Point`, `Particulier`, `Société`],
    rows: [
      [`Qualité à justifier`, `Résident étranger, propriétaire économique`, `Idem, avec examen de la chaîne de détention et du but de l'interposition`],
      [`Attestation de résidence`, `Résidence de la personne`, `Siège statutaire ou direction dans l'État attesté à la date de l'encaissement`],
      [`Règle anti-abus (§ 50d, al. 3)`, `Non visé`, `Vérifiée : lien économique avec une activité propre, ou preuve d'absence de but fiscal`],
      [`Taux résiduel`, `Taux de portefeuille de la convention`, `Dépend de la nature du revenu, de la participation, de la forme juridique`],
      [`Mandataire côté allemand`, `Qualité StBerG requise`, `Idem`],
    ],
  },
  { type: "h2", text: `Allemagne et Belgique : ce que nous avons pu lire, et ce qui manque` },
  {
    type: "p",
    text: `**Allemagne.** Le dépôt est exclusivement électronique, via le portail en ligne du BZSt, pour les demandes déposées depuis le 1er janvier 2023. Le BZSt annonce des délais de traitement de plus de 20 mois et ne répond pas aux demandes d'état d'avancement ; le remboursement porte intérêt, à compter de 12 mois après le mois où le dossier complet est réuni (§ 50c, alinéa 4).`,
  },
  {
    type: "p",
    text: `**Belgique.** La page du SPF Finances que nous avons lue décrit la demande de remboursement du non-résident : envoi par courrier au Centre PME Matières spécifiques à Bruxelles, ou en ligne via MyMinfin avec un document PDF unique, et des pièces à joindre qui varient selon le type de demande. Cette page se trouve dans la rubrique des particuliers ; **nous n'avons pas pu lire de page officielle équivalente qui décrive les conditions propres aux sociétés** (exonération au profit de sociétés mères, conditions de participation, règles anti-abus belges). Nous ne les décrivons donc pas.`,
  },
  { type: "h2", text: `Les questions à trancher avec un professionnel avant de déposer` },
  {
    type: "ol",
    items: [
      `Qui détenait économiquement les titres à la date de chaque versement : la société, un associé, un tiers ?`,
      `Où se trouvent le siège statutaire et la direction effective, et l'administration de cet État délivre-t-elle une attestation sur le gabarit demandé ?`,
      `La société a-t-elle une activité économique propre au regard du § 50d, alinéa 3, ou est-elle un simple véhicule de détention ?`,
      `Quel est le taux applicable à la société compte tenu de la convention et de sa participation ?`,
      `La participation atteint-elle le seuil direct d'un dixième qui ouvre l'exonération préalable côté allemand, et la question se pose-t-elle seulement à l'avenir ?`,
      `Le justificatif de retenue que fournit votre courtier est-il accepté par l'administration comme Steuerbescheinigung de l'établissement payeur ?`,
      `Quelles conséquences fiscales dans l'État de résidence de la société (crédit d'impôt, imputation) ?`,
    ],
  },
  { type: "h2", text: `Questions fréquentes` },
  {
    type: "faq",
    items: [
      {
        question: `Une société peut-elle récupérer la retenue sur des actions allemandes ?`,
        answer: `Oui, selon le BZSt, les personnes morales non résidentes figurent parmi les demandeurs possibles, sous réserve des conditions décrites ci-dessus (résidence attestée, qualité de bénéficiaire, règle anti-abus). Le taux final dépend de votre situation, pas de celui des particuliers.`,
      },
      {
        question: `Mon courtier suffit-il pour fournir la preuve de la retenue ?`,
        answer: `Pas nécessairement. Le BZSt exige une Steuerbescheinigung d'un établissement payeur allemand et indique qu'un avis de crédit d'une banque dépositaire étrangère ne suffit pas. Voir l'article sur le justificatif de retenue allemand pour ce que prévoit un courtier en ligne.`,
      },
      {
        question: `Combien de temps cela prend-il ?`,
        answer: `Pour l'Allemagne, le BZSt annonce des délais de plus de 20 mois. Côté belge, nous n'avons pas trouvé de délai d'instruction publié par le SPF Finances sur la page lue.`,
      },
      {
        question: `FiscalPlace peut-il déposer pour ma société ?`,
        answer: `Pas à ce stade de l'article : notre statut de représentation est à compléter [… À COMPLÉTER], et le BZSt réserve la représentation à des mandataires habilités par la loi allemande. La société peut déposer elle-même ; un professionnel habilité peut le faire pour elle.`,
      },
    ],
  },
  {
    type: "p",
    text: `Pour comparer faire soi-même et déléguer, lisez [faire soi-même ou déléguer](${articleHref("fr", "faire-soi-meme-vs-deleguer-remboursement")}) ; pour les motifs de rejet les plus fréquents, [les 7 raisons de rejet](${articleHref("fr", SLUG.reject.fr)}). Le parcours détaillé d'une société étrangère : [pas à pas côté allemand et belge](${articleHref("fr", SLUG.route.fr)}).`,
  },
  { type: "h2", text: `Sources officielles` },
  {
    type: "ul",
    items: [
      `**Consultées le ${date(REVIEW_DATE, "fr")}.**`,
      `Bundeszentralamt für Steuern, [Erstattungsverfahren nach § 50c Abs. 3 EStG](${BZST_REFUND_URL}) : demandeurs, délai, pièces, délais de traitement.`,
      `Bundeszentralamt für Steuern, [Elektronisches Antragsverfahren](${BZST_ONLINE_URL}) : attestation de résidence, Steuerbescheinigung, procuration.`,
      `[§ 50c EStG](${ESTG_50C_URL}) et [§ 50d EStG](${ESTG_50D_URL}), texte de loi sur gesetze-im-internet.de.`,
      `SPF Finances, [Remboursement du précompte mobilier en tant que non-résident](${SPF_REFUND_URL}).`,
      `Non lus : la notice « § 50d Abs. 3 » du BZSt (PDF illisible), les pages SPF Finances propres aux sociétés (accès automatisé bloqué), les conventions fiscales.`,
    ],
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Poser votre question`,
    note: `Nous vous disons ce que nous pouvons traiter, et ce qui relève d'un conseil fiscal à part.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "p",
    text: `An individual holding German or Belgian shares reclaims over-withheld tax in their own name. A company can only do so by meeting conditions nobody asks of a natural person: being the beneficial owner of the dividends, proving where it is resident at the time of payment, and not being a shell sitting in between. This article sets out what the official texts and pages we read actually say, flags what we could not establish, and lists the questions to settle with a professional before anything is filed.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `What this article is not`,
    text: `It is not advice tailored to your company. FiscalPlace is an administrative-formalities service; our legal particulars and representation status are still to be completed [… À COMPLÉTER], so do not read this as saying we can represent a company before the German or Belgian tax administration. Company-specific rates and conditions depend on the applicable treaty and on your structure: have them confirmed by a tax lawyer or accountant.`,
  },
  { type: "h2", text: `What is the same for a company and for an individual` },
  {
    type: "p",
    text: `In both cases the source country withholds first, then refunds on request. In Germany the ${formatPercent(de.statutoryRate, "en", 3)} withholding is refunded only on an application filed with the BZSt, within ${de.sol.years} years running from the end of the calendar year of receipt, and which does not end before one year after the tax was paid (§ 50c(3) EStG: [statute](${ESTG_50C_URL})). In Belgium the FPS Finance says a non-resident can claim a refund "within 5 years from 1 January of the year in which the non-assessed withholding was paid" ([FPS Finance page, French](${SPF_REFUND_URL})). Exact deadlines are maintained on our [Germany](${countryHref("en", de.slug.en)}) and [Belgium](${countryHref("en", be.slug.en)}) pages.`,
  },
  { type: "h2", text: `What changes when the claimant is a company` },
  { type: "h3", text: `1. Beneficial ownership` },
  {
    type: "p",
    text: `The BZSt says refund applicants can be non-resident natural and legal persons who are creditors of German capital income, resident abroad, and the economic owner of the income when it was received; the applicant need not be the civil-law creditor ([BZSt, refund procedure](${BZST_REFUND_URL})). For a company the practical question is: on the payment date, who economically held the shares — the company, or someone else (a shareholder, a nominee, a fund)?`,
  },
  { type: "h3", text: `2. The company's residence, not its director's` },
  {
    type: "p",
    text: `The residence certificate the BZSt asks for must come from the competent authority of the residence state and confirm that, at the time of receipt, the applicant had its statutory seat or place of management in that state and is entitled to the treaty (or belongs to the group covered by § 43b EStG). The BZSt publishes a template for it ([BZSt, electronic filing](${BZST_ONLINE_URL})). A company with its seat in one country and its effective management in another is therefore a case to examine before filing. For the French side of the certificate, see [our article on Form 5000](${articleHref("en", SLUG.residence.en)}).`,
  },
  { type: "h3", text: `3. Anti-abuse rules` },
  {
    type: "p",
    text: `§ 50d(3) EStG ([statute, German](${ESTG_50D_URL})) denies treaty relief to a company to the extent that two conditions both apply: persons hold an interest in it (or benefit under its articles) who would not be entitled to relief if they received the income directly; and the source of the income has no essential connection with the company's own economic activity (earning the income, passing it on to participants, or running a business without suitable set-up does not count as economic activity). The company escapes the rule by proving that the interposition has no main tax purpose, or that its main class of shares is regularly and substantially traded on a recognised exchange. For a holding company that owns a portfolio of listed shares, this is the area to look at closely.`,
  },
  { type: "h3", text: `4. The rate is not the individual's rate` },
  {
    type: "p",
    text: `The BZSt states that for a company the residual rate depends on the type of income, the size of the holding and the legal form. It also says an advance exemption ("Freistellung") is only issued to a capital company that directly holds at least one tenth of the distributing German company's capital, for a maximum of five years (§ 50c(2) EStG). The ${formatPercent(de.treatyRate.default, "en")} figure on our country pages is the portfolio-investor rate for individuals: **do not carry it over to a company without checking**. We could not establish, from an official source we read, the treaty rate that applies to a company by size of holding.`,
  },
  { type: "h3", text: `5. Evidence and representation` },
  {
    type: "ul",
    items: [
      `**Residence certificate** from the tax authority of the company's residence state, uploaded in the BZSt portal.`,
      `**Steuerbescheinigung** issued by a German paying agent. The BZSt says a credit advice or dividend statement from a foreign custodian bank is not sufficient: see [our article on the German withholding voucher](${articleHref("en", SLUG.voucher.en)}).`,
      `**Power of attorney**, if a third party files for the company. The BZSt requires the representative to hold at least the authority to give professional tax assistance under the German Tax Advisory Act (StBerG). A provider without that status cannot file in the company's place on the German side; the company can file itself.`,
    ],
  },
  {
    type: "table",
    caption: `Individual vs company: the differences established by the sources read (BZSt, § 50c and § 50d EStG), consulted on ${date(REVIEW_DATE, "en")}.`,
    headers: [`Point`, `Individual`, `Company`],
    rows: [
      [`Status to prove`, `Foreign resident, economic owner`, `Same, plus scrutiny of the holding chain and the purpose of any interposition`],
      [`Residence certificate`, `The person's residence`, `Statutory seat or management in the certified state at the time of receipt`],
      [`Anti-abuse (§ 50d(3))`, `Not applicable`, `Tested: own economic activity link, or proof of no tax purpose`],
      [`Residual rate`, `Portfolio rate under the treaty`, `Depends on type of income, size of holding, legal form`],
      [`German-side representative`, `StBerG authority required`, `Same`],
    ],
  },
  { type: "h2", text: `Germany and Belgium: what we could read, and what is missing` },
  {
    type: "p",
    text: `**Germany.** Filing is electronic only, through the BZSt online portal, for applications filed since 1 January 2023. The BZSt states processing times above 20 months and does not answer status enquiries; the refund bears interest from 12 months after the month in which the complete file is in hand (§ 50c(4)).`,
  },
  {
    type: "p",
    text: `**Belgium.** The FPS Finance page we read describes the non-resident refund claim: sent by post to the SME Centre for Specific Matters in Brussels, or online through MyMinfin as a single PDF, with attachments that vary by type of claim. That page sits in the individuals section; **we could not read an equivalent official page describing company-specific conditions** (parent-company exemption, holding thresholds, Belgian anti-abuse rules). We therefore do not describe them.`,
  },
  { type: "h2", text: `Questions to settle with a professional before filing` },
  {
    type: "ol",
    items: [
      `Who economically held the shares on each payment date: the company, a shareholder, a third party?`,
      `Where are the statutory seat and effective management, and does that state's tax authority issue a certificate on the requested template?`,
      `Does the company have its own economic activity for § 50d(3) purposes, or is it merely a holding vehicle?`,
      `What rate applies to the company given the treaty and its holding?`,
      `Does the holding reach the one-tenth direct threshold that opens the advance exemption on the German side, and is that only a question for future payments?`,
      `Will the tax authority accept the voucher your broker supplies as the paying agent's Steuerbescheinigung?`,
      `What are the tax consequences in the company's residence state (credit, offset)?`,
    ],
  },
  { type: "h2", text: `Frequently asked questions` },
  {
    type: "faq",
    items: [
      {
        question: `Can a company reclaim withholding tax on German shares?`,
        answer: `Yes: per the BZSt, non-resident legal persons are among possible applicants, subject to the conditions above (certified residence, beneficial ownership, anti-abuse rule). The final rate depends on your situation, not on the individual rate.`,
      },
      {
        question: `Is my broker's paperwork enough as proof of withholding?`,
        answer: `Not necessarily. The BZSt requires a Steuerbescheinigung from a German paying agent and says a credit advice from a foreign custodian is not sufficient. See the article on the German withholding voucher for what an online broker offers.`,
      },
      {
        question: `How long does it take?`,
        answer: `For Germany, the BZSt states processing times above 20 months. On the Belgian side, we found no processing time published by the FPS Finance on the page we read.`,
      },
      {
        question: `Can FiscalPlace file for my company?`,
        answer: `Not on the basis of this article: our representation status is still to be completed [… À COMPLÉTER], and the BZSt reserves representation to agents authorised under German law. The company can file itself; an authorised professional can file on its behalf.`,
      },
    ],
  },
  {
    type: "p",
    text: `To weigh doing it yourself against delegating, read [DIY vs delegating](${articleHref("en", "diy-vs-delegating-your-refund-claim")}); for the most frequent rejection reasons, [the 7 rejection reasons](${articleHref("en", SLUG.reject.en)}). The detailed route for a foreign company: [step by step, German and Belgian side](${articleHref("en", SLUG.route.en)}).`,
  },
  { type: "h2", text: `Official sources` },
  {
    type: "ul",
    items: [
      `**Consulted on ${date(REVIEW_DATE, "en")}.**`,
      `Bundeszentralamt für Steuern, [Erstattungsverfahren nach § 50c Abs. 3 EStG](${BZST_REFUND_URL}) (German): applicants, deadline, evidence, processing times.`,
      `Bundeszentralamt für Steuern, [Elektronisches Antragsverfahren](${BZST_ONLINE_URL}) (German): residence certificate, Steuerbescheinigung, power of attorney.`,
      `[§ 50c EStG](${ESTG_50C_URL}) and [§ 50d EStG](${ESTG_50D_URL}), statute text on gesetze-im-internet.de.`,
      `FPS Finance, [Remboursement du précompte mobilier en tant que non-résident](${SPF_REFUND_URL}) (French).`,
      `Not read: the BZSt "§ 50d(3)" leaflet (unreadable PDF), FPS Finance pages specific to companies (automated access blocked), the tax treaties.`,
    ],
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Ask your question`,
    note: `We tell you what we can handle, and what belongs with separate tax advice.`,
  },
];

export const companyWithholdingTaxRefund: Article = {
  id: "company-withholding-tax-refund",
  slug: {
    fr: "societe-recuperer-retenue-a-la-source-dividendes",
    en: "company-reclaiming-withholding-tax-on-dividends",
  },
  category: "problems",
  title: {
    fr: "Récupérer la retenue à la source sur dividendes quand on est une société",
    en: "Reclaiming dividend withholding tax as a company, not an individual",
  },
  description: {
    fr: "Qualité de bénéficiaire, résidence de la société, règle anti-abus allemande, taux, justificatifs : ce qui change pour une société face au BZSt et au SPF Finances, et les questions à trancher avec un professionnel.",
    en: "Beneficial ownership, company residence, the German anti-abuse rule, rates, evidence: what changes for a company dealing with the BZSt and the FPS Finance, and the questions to settle with a professional.",
  },
  updated: REVIEW_DATE,
  readingMinutes: 9,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["DE", "BE"],
};
