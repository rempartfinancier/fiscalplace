import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById, treatyRateFor } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * COMPARISONS — buying guide for the ITIN service (Form W-7 file).
 * Answers the five buyer questions with one H2 each: how to choose, which is
 * the best, what is the difference, what are the alternatives, what are the
 * market solutions and how to proceed.
 *
 * Prices come from `@/config/pricing`, US rates and limitation period from
 * `@/data/countries`. The ITIN rules themselves are US federal procedure, not
 * a per-country parameter — verified on 2026-12-22 against:
 *  - IRS, Instructions for Form W-7 (Rev. December 2024): reason boxes a–h,
 *    tax-return requirement and Exceptions 1–5, 13 identity documents,
 *    passport as the only stand-alone document, certified copies from the
 *    issuing agency, 7 weeks / 9–11 weeks, 60-day return of documents,
 *    expiry after three consecutive tax years of non-use, no e-filing in the
 *    year the ITIN is assigned;
 *  - IRS, "How to apply for an ITIN" (page reviewed 17 December 2026);
 *  - IRS, "Obtaining an ITIN from abroad" (updated 22 May 2026);
 *  - IRS, "ITIN Acceptance Agent Program changes" (updated 30 April 2026):
 *    interview rule, Form W-7 (COA), documents a CAA may authenticate,
 *    Exception 1(a) attachment rule from 1 June 2026;
 *  - IRS, Instructions for Form W-8BEN (Rev. 10/2021), line 5 and line 6a.
 * FiscalPlace is NOT presented as an IRS Acceptance Agent anywhere below.
 */

const us = getCountryById("US")!;
const usTreaty = treatyRateFor(us, "FR");
const usGap = us.statutoryRate - usTreaty;

const REVIEW_DATE = "2026-12-22";

const eur = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "EUR", Number.isInteger(n) ? 0 : 2);
const usd = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "USD", Number.isInteger(n) ? 0 : 2);
const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);

/* ----------------------------------------------------- pricing (config) */

const ITIN_FEE = PRICING.fixedServices.itin;
const W8BEN_FEE = PRICING.fixedServices.w8ben;
const RES_CERT_FEE = PRICING.fixedServices.residenceCertificate;
const PRIORITY_FEE = PRICING.fixedServices.priorityHandling;
const FIRST_TIER = PRICING.successFeeTiers[0];
/** Recovered amount at which the success fee equals the ITIN fixed fee. */
const BREAK_EVEN = Math.round(ITIN_FEE / FIRST_TIER.rate);

/** Illustrative recovered amounts (EUR) for the cost table. */
const RECOVERY_SCENARIOS = [400, 1_000, 2_500, 6_000];

const costRows = (locale: Locale) =>
  RECOVERY_SCENARIOS.map((recovered) => {
    const fee = computeCommission(recovered).fee;
    const total = Math.max(fee, ITIN_FEE);
    return [
      eur(recovered, locale),
      eur(fee, locale),
      eur(ITIN_FEE, locale),
      eur(Math.max(0, fee - ITIN_FEE), locale),
      eur(total, locale),
      eur(recovered - total, locale),
    ];
  });

/** Illustrative yearly gross US dividends (USD) received with no valid W-8BEN. */
const DIVIDEND_SCENARIOS = [1_000, 2_500, 5_000, 10_000];

const gapRows = (locale: Locale) =>
  DIVIDEND_SCENARIOS.map((gross) => [
    usd(gross, locale),
    usd(gross * us.statutoryRate, locale),
    usd(gross * usTreaty, locale),
    usd(gross * usGap, locale),
    usd(gross * usGap * us.sol.years, locale),
  ]);

/* ------------------------------------------- IRS procedure (US federal) */

/** IRS, Instructions for Form W-7 (Rev. 12-2024): weeks before a status notice. */
const IRS_WEEKS_STANDARD = 7;
const IRS_WEEKS_LONG_MIN = 9;
const IRS_WEEKS_LONG_MAX = 11;
/** IRS: mailed supporting documents are returned within this many days. */
const IRS_DOCS_RETURN_DAYS = 60;
/** IRS: an ITIN expires after this many consecutive tax years off any federal return. */
const ITIN_UNUSED_YEARS = 3;
/** IRS: number of document types accepted as proof of identity / foreign status. */
const IRS_ID_DOCUMENT_TYPES = 13;
/** IRS Acceptance Agent Program: Exception 1(a) attachment rule effective date. */
const CAA_PARTNERSHIP_RULE_DATE = "2026-06-01";
/** French consumer law, as restated in our terms of sale: withdrawal period in days. */
const WITHDRAWAL_DAYS = 14;

const IRS_W7_INSTRUCTIONS_URL = "https://www.irs.gov/instructions/iw7";
const IRS_W7_FORM_URL = "https://www.irs.gov/forms-pubs/about-form-w-7";
const IRS_HOW_TO_APPLY_URL = "https://www.irs.gov/tin/itin/how-to-apply-for-an-itin";
const IRS_FROM_ABROAD_URL =
  "https://www.irs.gov/individuals/international-taxpayers/obtaining-an-itin-from-abroad";
const IRS_AGENT_PROGRAM_URL =
  "https://www.irs.gov/individuals/itin-acceptance-agent-program-changes";
const IRS_W8BEN_INSTRUCTIONS_URL = "https://www.irs.gov/instructions/iw8ben";

/* ------------------------------------------------- internal article slugs */

const W8BEN_GUIDE_SLUG = { fr: "w-8ben-mode-demploi", en: "w-8ben-explained" } as const;
const WHICH_FORM_SLUG = {
  fr: "w-8ben-w-8ben-e-w-9-quel-formulaire",
  en: "w-8ben-vs-w-8ben-e-vs-w-9",
} as const;
const W8BEN_EXPIRY_SLUG = {
  fr: "w-8ben-signe-en-2023-expire-31-decembre-2026",
  en: "w-8ben-signed-2023-expires-31-december-2026",
} as const;
const FIRPTA_SLUG = { fr: "reit-americains-piege-firpta", en: "us-reits-firpta-trap" } as const;
const COST_SLUG = {
  fr: "combien-coute-recuperation-withholding-tax",
  en: "cost-of-withholding-tax-recovery",
} as const;
const DIY_SLUG = {
  fr: "faire-soi-meme-vs-deleguer-remboursement",
  en: "diy-vs-delegating-your-refund-claim",
} as const;
const ETF_DOMICILE_SLUG = {
  fr: "etf-domicile-irlande-ou-etats-unis",
  en: "etf-domicile-ireland-or-united-states",
} as const;
const MISSED_DEADLINE_SLUG = {
  fr: "delai-de-prescription-depasse-que-faire",
  en: "missed-the-statute-of-limitations-what-now",
} as const;
const REJECTION_SLUG = {
  fr: "7-raisons-rejet-demande-remboursement",
  en: "7-reasons-withholding-refund-claims-get-rejected",
} as const;
const RELIEF_VS_REFUND_SLUG = {
  fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
  en: "relief-at-source-vs-refund-foreign-dividends",
} as const;

/* ================================================================== FR */

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `L'ITIN est un numéro fiscal américain à neuf chiffres, délivré gratuitement par l'IRS sur formulaire W-7. Un particulier résidant en France n'en a pas besoin pour détenir des actions américaines ni pour signer un W-8BEN : son numéro fiscal français suffit. Il devient nécessaire lorsqu'il faut déposer une déclaration américaine, le plus souvent un ${us.refundForm.fr} pour réclamer une retenue prélevée à ${pct(us.statutoryRate, "fr")} au lieu de ${pct(usTreaty, "fr")}. Le bon service est donc celui qui vérifie d'abord si vous en avez besoin, qui traite la question du passeport sans vous faire courir de risque inutile, et dont le prix est connu avant la commande. Chez nous, le dossier coûte ${eur(ITIN_FEE, "fr")}, déduits de la commission si vous nous confiez ensuite la récupération.`,
  },
  {
    type: "p",
    text: `Vous avez reçu un courrier de votre courtier, lu un forum ou écouté un prestataire, et l'on vous a dit qu'il vous fallait un « ITIN ». Vous ne savez pas si c'est exact. Vous ne savez pas non plus s'il faut vraiment envoyer votre passeport original au Texas pendant deux mois, ni combien la démarche coûte, ni à qui la confier. C'est une situation fréquente : l'ITIN est la démarche américaine la plus mal expliquée aux investisseurs européens, et celle où l'on paie le plus souvent pour rien.`,
  },
  {
    type: "p",
    text: `Prenons un cas type, composé pour l'illustration et qui ne décrit aucun client réel. Claire détient depuis quatre ans des actions américaines chez un courtier étranger. Elle découvre que son formulaire W-8BEN n'a jamais été enregistré : ses dividendes ont été amputés de ${pct(us.statutoryRate, "fr")} au lieu de ${pct(usTreaty, "fr")}. Son courtier lui répond qu'il ne peut plus corriger les années passées. Il lui reste une voie : réclamer directement à l'administration fiscale américaine. Et cette voie exige un identifiant qu'elle n'a pas.`,
  },
  {
    type: "p",
    text: `L'ITIN (Individual Taxpayer Identification Number, numéro d'identification fiscale individuel) est cet identifiant. L'Internal Revenue Service (IRS), le fisc fédéral américain, l'attribue aux personnes qui doivent apparaître dans ses fichiers sans pouvoir obtenir un numéro de sécurité sociale américain. Ce guide vous aide à décider en connaissance de cause : savoir si vous en avez besoin, comparer les façons de l'obtenir, chiffrer ce que cela coûte et choisir le prestataire, y compris quand ce n'est pas nous. Les règles citées sont celles des instructions officielles du formulaire W-7 et des pages de l'IRS consultées le ${formatDate(REVIEW_DATE, "fr")}.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce guide n'est pas un conseil personnalisé`,
    text: `FiscalPlace est un service de démarches administratives et fiscales. Les règles américaines évoluent, les situations particulières (immobilier, société de personnes, double nationalité, séjours aux États-Unis) changent parfois la réponse. Les exemples chiffrés reposent sur des hypothèses illustratives. Avant toute décision, faites vérifier votre cas, par nous ou par un professionnel de votre choix.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Avez-vous vraiment besoin d'un ITIN ?` },
  {
    type: "p",
    text: `C'est la première question à régler, avant tout comparatif de prestataires. La règle américaine tient en une phrase : l'ITIN est réservé aux personnes qui ont une raison fiscale fédérale de s'identifier. Les instructions du formulaire W-7 imposent en principe de joindre la demande à une déclaration de revenus américaine. Elles prévoient cinq exceptions, dans lesquelles une pièce justificative remplace la déclaration. En dehors de ces deux cadres, l'IRS rejette la demande.`,
  },
  {
    type: "p",
    text: `Pour un investisseur résidant en France, la confusion vient presque toujours du W-8BEN. Ce formulaire comporte bien une ligne 5 destinée à un numéro fiscal américain. Mais [les instructions du W-8BEN](${IRS_W8BEN_INSTRUCTIONS_URL}) sont explicites sur deux points. D'abord, le numéro fiscal de votre pays de résidence, porté en ligne 6a, tient lieu d'identifiant. Ensuite, aucun ITIN n'est requis pour bénéficier du taux conventionnel sur les dividendes et intérêts de titres « activement négociés » ni sur les distributions de fonds enregistrés. Autrement dit, des actions cotées et des ETF détenus chez un courtier ne justifient pas un ITIN. Notre [mode d'emploi du W-8BEN](${articleHref("fr", W8BEN_GUIDE_SLUG.fr)}) détaille chaque ligne du formulaire, si vous voulez vérifier le vôtre.`,
  },
  {
    type: "table",
    caption: `Votre situation justifie-t-elle un ITIN ? Lecture indicative des instructions du formulaire W-7 (révision de décembre 2024)`,
    headers: [`Votre situation`, `ITIN nécessaire ?`, `Ce qu'il faut faire`],
    rows: [
      [
        `Vous détenez des actions ou des ETF américains et vous voulez le taux conventionnel de ${pct(usTreaty, "fr")}`,
        `Non`,
        `Signer un W-8BEN avec votre numéro fiscal français en ligne 6a`,
      ],
      [
        `Vous ouvrez un compte chez un courtier, français ou étranger`,
        `Non`,
        `Le courtier vous fait signer le W-8BEN à l'ouverture`,
      ],
      [
        `Vos dividendes ont été prélevés à ${pct(us.statutoryRate, "fr")} cette année et votre courtier peut encore corriger`,
        `Non`,
        `Demander la régularisation au courtier, avant la clôture de ses déclarations annuelles`,
      ],
      [
        `Vos dividendes ont été prélevés à ${pct(us.statutoryRate, "fr")} sur des années passées et le courtier ne corrige plus`,
        `Oui, en règle générale`,
        `Déclaration ${us.refundForm.fr} avec le W-7 joint, case « b » ou « a » et « h » selon le dossier`,
      ],
      [
        `Vous détenez des parts d'une société de personnes américaine cotée (PTP, MLP) et une retenue a été prélevée sur les distributions ou sur la vente`,
        `Oui, si vous déposez une déclaration américaine`,
        `Déclaration ${us.refundForm.fr} ; le dossier est plus technique qu'un simple remboursement de dividendes`,
      ],
      [
        `Vous vendez ou louez un bien immobilier situé aux États-Unis`,
        `Oui, le plus souvent`,
        `Exception 4 (cession, retenue FIRPTA) ou exception 1 (revenus locatifs soumis à retenue), ou déclaration`,
      ],
      [
        `Vous êtes associé d'une société de personnes ou d'une LLC américaine`,
        `Oui`,
        `Exception 1(a), avec l'extrait du contrat de société mentionnant son EIN`,
      ],
      [
        `Vous êtes le conjoint ou l'enfant à charge d'un contribuable américain`,
        `Parfois`,
        `Uniquement si vous figurez sur sa déclaration pour un avantage fiscal autorisé`,
      ],
      [
        `Vous créez ou dirigez une société américaine`,
        `Non pour la société`,
        `La société demande un EIN (formulaire SS-4), qui est un autre numéro`,
      ],
      [
        `Vous pouvez obtenir un numéro de sécurité sociale américain (SSN)`,
        `Non, interdit`,
        `Demander le SSN : l'ITIN est réservé à ceux qui n'y ont pas droit`,
      ],
    ],
  },
  {
    type: "p",
    text: `Deux lignes de ce tableau méritent un commentaire. La troisième est la plus rentable : tant que l'année n'est pas close, un courtier peut souvent rectifier lui-même une retenue excessive, sans aucune démarche auprès de l'IRS. La quatrième est celle qui motive la plupart des demandes que nous recevons. Elle suppose toutefois une pièce que beaucoup d'investisseurs européens n'ont pas : un formulaire 1042-S à leur nom, c'est-à-dire l'attestation annuelle de retenue établie par l'intermédiaire. Certains courtiers déclarent leurs clients à l'IRS de façon groupée et ne délivrent pas ce document individuel. Sans lui, une déclaration ${us.refundForm.fr} a peu de chances d'aboutir, et l'ITIN ne servirait à rien. C'est le premier point que nous vérifions, et c'est celui qui conduit le plus souvent à déconseiller la démarche.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Un test en trois questions`,
    text: `Avez-vous subi une retenue américaine supérieure au taux prévu par la convention fiscale ? Votre courtier refuse-t-il ou ne peut-il plus la corriger ? Pouvez-vous obtenir un formulaire 1042-S à votre nom pour les années concernées ? Si vous répondez oui trois fois, l'ITIN a un sens. Un seul non suffit à orienter le dossier vers une autre solution, traitée plus bas dans la partie consacrée aux alternatives.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Comment choisir un service d'obtention d'ITIN ?` },
  {
    type: "p",
    text: `Une demande d'ITIN se joue sur quatre éléments : le motif coché sur le W-7, la pièce d'identité, la cohérence avec la déclaration ou la pièce jointe, et le calendrier. Un bon prestataire se reconnaît à la manière dont il traite chacun de ces points. Les critères ci-dessous sont classés du plus déterminant au moins déterminant.`,
  },
  { type: "h3", text: `1. Le prestataire vérifie-t-il votre besoin avant de vous faire payer ?` },
  {
    type: "p",
    text: `C'est le critère qui écarte le plus de mauvaises offres. Un prestataire sérieux commence par vous demander pourquoi vous voulez un ITIN, quel revenu est en cause et quelles pièces vous détenez. S'il encaisse sans poser ces questions, il vend un formulaire, pas un résultat. Une demande déposée sans motif recevable est rejetée par l'IRS, et l'argent comme les semaines sont perdus. Chez nous, ce diagnostic est gratuit et précède toute commande.`,
  },
  { type: "h3", text: `2. Comment traite-t-il la question du passeport ?` },
  {
    type: "p",
    text: `L'IRS accepte ${IRS_ID_DOCUMENT_TYPES} types de documents pour prouver l'identité et la qualité d'étranger. Le passeport est le seul qui suffise à lui seul. Il doit être fourni en original, ou en copie certifiée par l'autorité qui l'a délivré. Une photocopie ordinaire, même tamponnée par un tiers, n'est pas une copie certifiée au sens de l'IRS. Demandez donc au prestataire quelle voie il propose, et ce qu'elle implique pour vous :`,
  },
  {
    type: "ul",
    items: [
      `**L'envoi de l'original par courrier.** C'est la voie la plus simple à décrire et la plus pénible à vivre : l'IRS indique restituer les documents sous ${IRS_DOCS_RETURN_DAYS} jours, à l'adresse portée sur le W-7. Vous êtes privé de passeport pendant ce temps, et le risque postal existe dans les deux sens.`,
      `**La copie certifiée par l'autorité émettrice.** Elle évite d'immobiliser l'original. Encore faut-il que l'autorité qui a délivré votre passeport accepte de certifier une copie, avec un cachet officiel, et que l'IRS reconnaisse cette certification. En France, cette possibilité n'est pas garantie d'une administration à l'autre : elle se vérifie avant de bâtir le dossier dessus.`,
      `**Le passage par un agent certificateur (Certifying Acceptance Agent, CAA).** Ces professionnels agréés par l'IRS examinent l'original, l'attestent sur un formulaire W-7 (COA) et vous le rendent aussitôt. Il en existe aux États-Unis et à l'étranger. Leur intervention est payante.`,
      `**Le rendez-vous dans un centre d'accueil de l'IRS (Taxpayer Assistance Center).** Gratuit, mais uniquement sur le sol américain. Utile si un voyage est déjà prévu.`,
    ],
  },
  {
    type: "p",
    text: `Un prestataire qui vous dit « envoyez-nous une photocopie, on s'occupe de tout » sans préciser laquelle de ces voies il emprunte ne vous donne pas l'information dont vous avez besoin. Méfiez-vous aussi de celui qui se présente comme « agréé IRS » sans que vous puissiez retrouver son nom dans l'annuaire officiel des agents d'acceptation publié par l'IRS.`,
  },
  { type: "h3", text: `3. Sait-il rattacher l'ITIN à la bonne déclaration ?` },
  {
    type: "p",
    text: `Le W-7 n'est presque jamais déposé seul. Il accompagne une déclaration, en général un ${us.refundForm.fr}, ou une pièce répondant à l'une des cinq exceptions. Un service qui ne prépare que le W-7 et vous laisse vous débrouiller avec la déclaration ne règle que la moitié du problème. Demandez qui remplit la déclaration, qui réunit les formulaires 1042-S, et qui répond si l'IRS réclame un complément.`,
  },
  { type: "h3", text: `4. Le prix est-il public, fixe et complet ?` },
  {
    type: "p",
    text: `L'IRS ne facture rien pour attribuer un ITIN. Vous payez donc uniquement de l'accompagnement. Exigez un prix écrit avant la commande, et demandez ce qu'il comprend : diagnostic, préparation du W-7, vérification des pièces, dépôt, suivi, réponse aux demandes de complément, nouvelle demande en cas de rejet. Demandez aussi ce qu'il ne comprend pas : frais d'envoi sécurisé, honoraires d'un agent certificateur tiers, préparation de la déclaration américaine. Nous expliquons dans un article séparé [combien coûte une récupération de retenue à la source](${articleHref("fr", COST_SLUG.fr)}) et pourquoi nous affichons tous nos tarifs.`,
  },
  { type: "h3", text: `5. Le calendrier tient-il compte de la prescription ?` },
  {
    type: "p",
    text: `Une demande de remboursement auprès de l'IRS se prescrit. Notre fiche pays retient, à titre indicatif, un délai d'environ ${us.sol.years} ans : ${us.sol.notes.fr} Or l'ITIN ajoute plusieurs semaines au calendrier. Un prestataire sérieux part de la date limite et remonte le temps. S'il ne vous demande pas l'année des dividendes en cause, il ne s'en préoccupe pas. Vous pouvez vérifier vos propres échéances avec notre [calculateur de délais de prescription](${href("fr", "solCalculator")}), gratuit et sans compte.`,
  },
  { type: "h3", text: `6. Que se passe-t-il si l'IRS rejette la demande ?` },
  {
    type: "p",
    text: `Aucun prestataire honnête ne peut garantir l'attribution d'un ITIN : la décision appartient à l'IRS. En revanche, il peut dire à l'avance ce qu'il fait en cas de demande de complément ou de rejet, et à quel prix. Faites-vous préciser ce point par écrit.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Liste de contrôle avant de signer`,
    text: `Le prestataire m'a demandé pourquoi je veux un ITIN. Il a vérifié que je dispose d'un 1042-S ou d'une autre pièce recevable. Il m'a expliqué quelle voie il retient pour mon passeport et combien de temps j'en serai privé. Il prépare ou coordonne la déclaration jointe. Son prix est écrit, fixe, et je sais ce qu'il exclut. Il a calculé ma date limite. Il m'a dit ce qui se passe en cas de rejet. Je dispose d'un délai de rétractation.`,
  },
  { type: "h3", text: `Les pièges les plus fréquents` },
  {
    type: "ul",
    items: [
      `**L'ITIN vendu comme « obligatoire » pour investir aux États-Unis.** C'est faux pour des actions cotées et des ETF. Si l'on vous l'affirme, demandez la référence du texte.`,
      `**Le W-7 envoyé seul, sans déclaration ni exception.** L'IRS le rejette.`,
      `**La mauvaise case de motif.** Les cases « a » à « h » correspondent à des situations précises. La case « a » (bénéfice d'une convention fiscale) oblige à cocher aussi la case « h » et à indiquer l'exception, le pays et l'article de la convention.`,
      `**La copie de passeport non conforme.** Une copie certifiée par un notaire ou un tiers n'est pas une copie certifiée par l'autorité émettrice.`,
      `**L'adresse d'envoi erronée.** Le dossier part au service ITIN d'Austin, pas à l'adresse habituelle des déclarations.`,
      `**L'ITIN dormant.** Un numéro obtenu autrefois et jamais utilisé depuis ${ITIN_UNUSED_YEARS} années fiscales consécutives a expiré : il faut le renouveler, pas en demander un second.`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quel est le meilleur service pour obtenir un ITIN depuis la France ?` },
  {
    type: "p",
    text: `Il n'existe pas de meilleur service dans l'absolu, et tout classement qui prétend le contraire devrait vous rendre méfiant. La bonne réponse dépend de trois variables : le montant que l'ITIN doit permettre de récupérer, votre aisance avec les formulaires américains en anglais, et votre tolérance à l'idée de vous séparer de votre passeport. Nous ne publions donc pas de palmarès. Nous indiquons, profil par profil, quelle solution a le plus de chances de vous convenir.`,
  },
  {
    type: "table",
    caption: `Quelle solution selon votre profil ? Orientation indicative, à confirmer sur votre dossier`,
    headers: [`Votre profil`, `Solution la plus adaptée`, `Pourquoi`],
    rows: [
      [
        `Vous n'avez que des actions cotées ou des ETF, et aucune retenue excessive passée`,
        `Aucun service ITIN`,
        `Un W-8BEN à jour suffit. Payer un ITIN serait une dépense sans objet`,
      ],
      [
        `Trop-perçu modeste, inférieur à ${eur(BREAK_EVEN, "fr")} environ, sur une seule année`,
        `Ne rien déposer, ou faire soi-même`,
        `Le coût et le temps de la démarche absorbent l'essentiel du gain`,
      ],
      [
        `Trop-perçu significatif sur plusieurs années, 1042-S disponibles, peu de temps à y consacrer`,
        `Service complet : ITIN et récupération confiés au même prestataire`,
        `Un seul interlocuteur pour le W-7 et la déclaration, un seul calendrier`,
      ],
      [
        `Vous lisez l'anglais fiscal, vous avez du temps et un voyage prévu aux États-Unis`,
        `Démarche en autonomie avec rendez-vous dans un centre de l'IRS`,
        `Gratuit, et le passeport vous est rendu à la fin du rendez-vous`,
      ],
      [
        `Vous refusez d'envoyer votre passeport et aucune copie certifiée n'est possible`,
        `Agent certificateur (CAA), seul ou en complément d'un service de dossier`,
        `C'est la seule voie qui vous rend l'original immédiatement hors des États-Unis`,
      ],
      [
        `Immobilier américain, société de personnes, LLC, activité aux États-Unis`,
        `Fiscaliste ou expert-comptable américain (CPA, Enrolled Agent)`,
        `L'ITIN n'est qu'un détail d'un dossier déclaratif complet qui dépasse notre périmètre`,
      ],
      [
        `Conjoint ou personne à charge d'un contribuable américain`,
        `Le préparateur de la déclaration du foyer`,
        `La demande est indissociable de cette déclaration`,
      ],
    ],
  },
  {
    type: "p",
    text: `Notre service est conçu pour la troisième ligne : un investisseur particulier qui a subi une retenue excessive sur des dividendes américains et qui veut la récupérer sans y passer ses soirées. Il convient mal aux deux dernières. Si votre dossier relève de l'immobilier, d'une société de personnes ou d'une situation familiale américaine, nous vous le dirons lors du diagnostic et vous orienterons vers un professionnel compétent. L'article consacré au [piège FIRPTA sur les REIT américains](${articleHref("fr", FIRPTA_SLUG.fr)}) explique d'ailleurs pourquoi certaines retenues américaines obéissent à des règles à part.`,
  },
  { type: "h3", text: `Selon quels critères comparer deux offres ?` },
  {
    type: "ol",
    items: [
      `**L'utilité vérifiée** : le prestataire refuse-t-il de vendre un ITIN inutile ?`,
      `**Le coût total** : prix du dossier, plus frais annexes, plus coût de la déclaration jointe.`,
      `**Le sort du passeport** : original envoyé, copie certifiée ou certification par un agent.`,
      `**Le périmètre** : W-7 seul, ou W-7 et demande de remboursement.`,
      `**Le suivi** : qui répond à l'IRS, et où voyez-vous l'avancement ?`,
      `**La transparence** : tarifs publics, conditions générales lisibles, droit de rétractation.`,
    ],
  },
  {
    type: "p",
    text: `Vous remarquerez que le délai d'obtention ne figure pas dans cette liste. Aucun prestataire n'accélère l'instruction de l'IRS. Celui qui promet un ITIN « en dix jours » promet quelque chose qui ne dépend pas de lui. La seule manière de gagner du temps est de ne pas en perdre : un dossier complet du premier coup, parti assez tôt.`,
  },

  /* ------------------------------------------------------------------ */
  {
    type: "h2",
    text: `Quelle est la différence entre l'ITIN, le SSN, l'EIN et le numéro fiscal français ?`,
  },
  {
    type: "p",
    text: `Quatre numéros reviennent dans les formulaires américains, et on les confond sans cesse. Trois sont délivrés par les États-Unis, un par la France. Le tableau ci-dessous les distingue, avec le W-8BEN, qui n'est pas un numéro mais un formulaire, et qu'on prend pourtant souvent pour un équivalent de l'ITIN.`,
  },
  {
    type: "table",
    caption: `ITIN, SSN, EIN, numéro fiscal français et W-8BEN : qui délivre quoi, et pour quel usage`,
    headers: [``, `ITIN`, `SSN`, `EIN`, `Numéro fiscal français`, `W-8BEN`],
    rows: [
      [
        `Nature`,
        `Identifiant fiscal individuel`,
        `Numéro de sécurité sociale`,
        `Identifiant d'employeur ou d'entité`,
        `Identifiant fiscal individuel`,
        `Attestation de statut d'étranger`,
      ],
      [
        `Délivré par`,
        `IRS`,
        `Social Security Administration`,
        `IRS`,
        `Direction générale des finances publiques`,
        `Vous le signez, votre courtier le conserve`,
      ],
      [
        `Pour qui`,
        `Personne physique sans droit au SSN`,
        `Citoyens, résidents et étrangers autorisés à travailler`,
        `Sociétés, trusts, successions, employeurs`,
        `Tout contribuable français`,
        `Personne physique non résidente des États-Unis`,
      ],
      [
        `Demande`,
        `Formulaire W-7`,
        `Formulaire SS-5`,
        `Formulaire SS-4`,
        `Attribué d'office, il figure sur votre avis d'impôt`,
        `Formulaire rempli chez le courtier`,
      ],
      [
        `Sert à`,
        `Déposer une déclaration ou invoquer certaines exceptions`,
        `Travailler, déclarer, percevoir des prestations`,
        `Identifier une entité`,
        `Vous identifier en France et sur le W-8BEN, ligne 6a`,
        `Obtenir le taux conventionnel à la source`,
      ],
      [
        `Suffit pour le taux de ${pct(usTreaty, "fr")} sur des dividendes cotés`,
        `Inutile`,
        `Sans objet`,
        `Sans objet`,
        `Oui, porté sur le W-8BEN`,
        `Oui`,
      ],
      [
        `Durée de validité`,
        `Expire après ${ITIN_UNUSED_YEARS} années fiscales consécutives sans usage`,
        `Permanent`,
        `Permanent`,
        `Permanent`,
        `Jusqu'à la fin de la troisième année civile suivant la signature`,
      ],
      [
        `Coût administratif`,
        `Gratuit`,
        `Gratuit`,
        `Gratuit`,
        `Gratuit`,
        `Gratuit`,
      ],
      [
        `Effet sur votre situation`,
        `Ne crée ni résidence fiscale ni droit au travail`,
        `Lié au statut d'immigration`,
        `Aucun pour la personne physique`,
        `Aucun aux États-Unis`,
        `Vaut pour le courtier qui le reçoit`,
      ],
    ],
  },
  {
    type: "p",
    text: `Retenez trois choses. L'ITIN et le SSN s'excluent : qui peut obtenir un SSN ne peut pas demander d'ITIN. L'EIN concerne les entités : une société civile ou une holding qui détient des titres américains signe un W-8BEN-E et, si elle doit s'identifier, demande un EIN, jamais un ITIN. Enfin, le W-8BEN et l'ITIN ne se remplacent pas : le premier agit pour l'avenir, à la source ; le second sert à réparer le passé, par une déclaration. Si vous hésitez entre les formulaires, notre comparatif [W-8BEN, W-8BEN-E ou W-9](${articleHref("fr", WHICH_FORM_SLUG.fr)}) tranche la question en quelques minutes.`,
  },
  { type: "h3", text: `Quelle est la différence entre les voies de dépôt ?` },
  {
    type: "p",
    text: `Les pages de l'IRS [« How to apply for an ITIN »](${IRS_HOW_TO_APPLY_URL}) et [« Obtaining an ITIN from abroad »](${IRS_FROM_ABROAD_URL}) décrivent les voies ouvertes à un demandeur résidant à l'étranger. Elles ne se valent pas.`,
  },
  {
    type: "table",
    caption: `Les voies de dépôt d'un W-7 pour un résident de France, d'après les pages officielles de l'IRS`,
    headers: [`Voie`, `Sort du passeport`, `Coût administratif`, `Disponible en France ?`, `Limite principale`],
    rows: [
      [
        `Courrier à l'IRS (Austin, Texas) avec l'original`,
        `Immobilisé, restitué sous ${IRS_DOCS_RETURN_DAYS} jours selon l'IRS`,
        `Gratuit, hors frais d'envoi`,
        `Oui`,
        `Privation de passeport et risque postal`,
      ],
      [
        `Courrier avec copie certifiée par l'autorité émettrice`,
        `Vous le conservez`,
        `Gratuit, hors frais d'envoi`,
        `À vérifier auprès de l'autorité qui a délivré le passeport`,
        `Certification pas toujours accessible ni acceptée`,
      ],
      [
        `Agent certificateur (CAA)`,
        `Rendu à la fin de l'entretien`,
        `Honoraires libres`,
        `Oui, selon l'annuaire de l'IRS`,
        `Coût, et entretien obligatoire`,
      ],
      [
        `Agent d'acceptation simple (AA)`,
        `Transmis à l'IRS par l'agent`,
        `Honoraires libres`,
        `Selon l'annuaire de l'IRS`,
        `Ne dispense pas d'envoyer l'original ou une copie certifiée`,
      ],
      [
        `Centre d'accueil de l'IRS (TAC)`,
        `Rendu à la fin du rendez-vous`,
        `Gratuit`,
        `Non, États-Unis uniquement`,
        `Suppose un déplacement et un rendez-vous`,
      ],
    ],
  },
  {
    type: "p",
    text: `La [page de l'IRS consacrée au programme des agents d'acceptation](${IRS_AGENT_PROGRAM_URL}), mise à jour le 30 avril 2026, précise trois règles utiles pour comparer. L'agent doit s'entretenir avec chaque demandeur, en personne ou par visioconférence. L'agent certificateur doit avoir sous les yeux l'original ou une copie certifiée pendant cet entretien, ce qui suppose en pratique de lui présenter ou de lui remettre le document. Enfin, il joint à chaque W-7 un certificat d'exactitude, le formulaire W-7 (COA). Depuis le ${formatDate(CAA_PARTNERSHIP_RULE_DATE, "fr")}, les demandes fondées sur l'exception 1(a), celle des associés de sociétés de personnes, doivent en outre être accompagnées de l'extrait du contrat de société. Les instructions du W-7 n'avaient pas encore été mises à jour sur ce point à la date de notre vérification.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quelles sont les alternatives à une demande d'ITIN ?` },
  {
    type: "p",
    text: `L'ITIN est un moyen, pas un but. Ce que vous cherchez, c'est que vos dividendes américains ne supportent pas plus que le taux prévu par la convention fiscale franco-américaine. Plusieurs chemins y mènent, et la plupart ne passent pas par l'IRS.`,
  },
  { type: "h3", text: `Faire corriger la retenue par votre courtier` },
  {
    type: "p",
    text: `Tant que l'intermédiaire n'a pas clos ses déclarations annuelles, il peut rembourser lui-même une retenue excessive et la compenser sur ses versements suivants à l'IRS. C'est la solution la plus rapide et la moins coûteuse : pas de W-7, pas de déclaration, pas de passeport. Sa limite est le calendrier, puisqu'elle ne vaut que pour l'année en cours, et la bonne volonté du courtier. Notre article sur le [W-8BEN signé en 2023](${articleHref("fr", W8BEN_EXPIRY_SLUG.fr)}) décrit cette fenêtre et la manière de la demander.`,
  },
  { type: "h3", text: `Mettre en place ou renouveler le W-8BEN` },
  {
    type: "p",
    text: `Le W-8BEN ne rembourse rien du passé, mais il arrête la perte. Un formulaire valide ramène la retenue de ${pct(us.statutoryRate, "fr")} à ${pct(usTreaty, "fr")} dès le versement suivant. Si vous ne faites qu'une chose après la lecture de ce guide, faites celle-là. Vous pouvez contrôler gratuitement la date d'expiration du vôtre avec notre [vérificateur de W-8BEN](${href("fr", "w8benChecker")}). Si vous préférez déléguer, notre [service W-8BEN](${href("fr", "serviceW8ben")}) coûte ${eur(W8BEN_FEE, "fr")}.`,
  },
  { type: "h3", text: `Accepter la perte, quand le montant ne justifie pas la démarche` },
  {
    type: "p",
    text: `C'est une alternative légitime, et nous la recommandons quand les chiffres l'imposent. Une déclaration américaine sur papier, un W-7, un passeport immobilisé ou des honoraires de certification : en dessous de quelques centaines d'euros de trop-perçu, l'opération ne se justifie pas. Le crédit d'impôt accordé en France sur les dividendes américains est en principe limité au taux conventionnel. La fraction prélevée au-delà n'est donc pas compensée en France, et renoncer à la réclamer revient à la perdre définitivement. Il faut le savoir avant de renoncer, mais ce n'est pas une raison de dépenser plus que ce qu'on récupère.`,
  },
  { type: "h3", text: `Détenir des ETF domiciliés en Irlande plutôt qu'aux États-Unis` },
  {
    type: "p",
    text: `Un ETF irlandais qui détient des actions américaines subit la retenue américaine au niveau du fonds, à un taux fixé par la convention entre l'Irlande et les États-Unis. Vous n'avez alors aucune démarche américaine à accomplir. Il ne s'agit pas d'un conseil d'investissement mais d'une différence de traitement fiscal, que nous détaillons dans notre comparatif [ETF domicilié en Irlande ou aux États-Unis](${articleHref("fr", ETF_DOMICILE_SLUG.fr)}), avec ses contreparties.`,
  },
  { type: "h3", text: `Préparer la demande vous-même` },
  {
    type: "p",
    text: `Le formulaire W-7 tient en une page. Ses [instructions officielles](${IRS_W7_INSTRUCTIONS_URL}) sont longues mais claires, et [la page du formulaire](${IRS_W7_FORM_URL}) donne toujours la version en vigueur. La démarche est faisable par une personne à l'aise en anglais administratif, qui dispose de ses 1042-S et accepte d'envoyer son passeport ou d'en faire certifier une copie. Elle est moins raisonnable quand il faut aussi préparer une première déclaration ${us.refundForm.fr}. Nous avons comparé sans complaisance les deux approches dans [Faire soi-même ou déléguer sa demande de remboursement](${articleHref("fr", DIY_SLUG.fr)}).`,
  },
  { type: "h3", text: `Dans quels cas ne faut-il pas commander un service d'ITIN ?` },
  {
    type: "ul",
    items: [
      `Vous voulez seulement réduire la retenue sur vos dividendes futurs : c'est le rôle du W-8BEN.`,
      `Votre courtier peut encore corriger la retenue de l'année.`,
      `Vous ne pouvez pas obtenir de formulaire 1042-S à votre nom pour les années concernées.`,
      `Le trop-perçu est inférieur au coût total de la démarche.`,
      `Le délai de réclamation est expiré. L'article [Délai de prescription dépassé : que faire ?](${articleHref("fr", MISSED_DEADLINE_SLUG.fr)}) passe en revue les rares recours restants.`,
      `Vous avez droit à un numéro de sécurité sociale américain.`,
      `Votre titre est détenu par une société : elle relève du W-8BEN-E et de l'EIN.`,
      `Votre dossier touche à l'immobilier ou à une activité aux États-Unis : il vous faut un fiscaliste américain, pas un service de formulaire.`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Combien coûte un ITIN, tout compris ?` },
  {
    type: "p",
    text: `L'attribution du numéro par l'IRS est gratuite. Le coût vient de tout ce qui l'entoure. Le tableau ci-dessous recense les postes de dépense. Nous ne donnons de montant que pour nos propres tarifs : les honoraires des agents certificateurs et des fiscalistes américains sont libres, varient fortement d'un cabinet à l'autre, et nous ne voulons pas publier de fourchette que nous ne pourrions pas justifier. Demandez-leur un devis écrit.`,
  },
  {
    type: "table",
    caption: `Les postes de coût d'une demande d'ITIN depuis la France`,
    headers: [`Poste`, `En autonomie`, `Avec un agent certificateur`, `Avec FiscalPlace`],
    rows: [
      [`Attribution du numéro par l'IRS`, `Gratuit`, `Gratuit`, `Gratuit`],
      [
        `Diagnostic d'utilité`,
        `Votre temps`,
        `Selon le cabinet`,
        `Gratuit, avant toute commande`,
      ],
      [
        `Préparation du W-7`,
        `Votre temps`,
        `Honoraires sur devis`,
        `${eur(ITIN_FEE, "fr")}, forfait`,
      ],
      [
        `Pièce d'identité`,
        `Envoi sécurisé de l'original, ou démarche de copie certifiée`,
        `Compris dans les honoraires de certification`,
        `Selon la voie retenue avec vous ; l'intervention éventuelle d'un tiers certificateur se chiffre avant la commande`,
      ],
      [
        `Déclaration ${us.refundForm.fr} jointe`,
        `Votre temps`,
        `Souvent facturée à part`,
        `Comprise dans le service de récupération, rémunéré au succès`,
      ],
      [
        `En cas d'échec de la récupération`,
        `Temps perdu`,
        `Honoraires dus`,
        `Aucune commission ; le forfait ITIN reste acquis`,
      ],
    ],
  },
  {
    type: "p",
    text: `Notre forfait de ${eur(ITIN_FEE, "fr")} se paie à la commande. Si vous nous confiez ensuite la récupération du trop-perçu que l'ITIN débloque, il est déduit de la commission au succès. Cette commission suit [notre grille publique](${href("fr", "pricing")}), marginale par tranche : ${pct(FIRST_TIER.rate, "fr")} sur la première tranche, des taux dégressifs ensuite, et un minimum de ${eur(PRICING.floorFee, "fr")} par dossier abouti. La page [Comment nous sommes payés](${href("fr", "howWeGetPaid")}) explique ce modèle en détail.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Hypothèses illustratives`,
    text: `Les montants récupérés du tableau suivant sont fictifs. Ils servent à montrer le mécanisme de déduction, pas à annoncer un résultat. Les commissions sont calculées avec la grille en vigueur à la date de mise à jour de ce guide. Quand la commission est inférieure au forfait, la déduction est plafonnée à la commission : le coût total reste alors égal au forfait.`,
  },
  {
    type: "table",
    caption: `Coût total avec FiscalPlace selon le montant récupéré (exemples fictifs, en euros)`,
    headers: [
      `Trop-perçu récupéré`,
      `Commission selon la grille`,
      `Forfait ITIN déjà payé`,
      `Reste dû au succès`,
      `Coût total`,
      `Net pour vous`,
    ],
    rows: costRows("fr"),
  },
  {
    type: "p",
    text: `Le seuil de bascule se situe autour de ${eur(BREAK_EVEN, "fr")} récupérés : c'est le montant pour lequel la commission de la première tranche égale le forfait. En dessous, l'ITIN vous coûte plus que la commission seule ne l'aurait fait, et la question de l'opportunité se pose sérieusement. Au-dessus, le forfait disparaît dans la commission : vous ne payez pas deux fois.`,
  },
  { type: "h3", text: `Et combien y a-t-il à récupérer ?` },
  {
    type: "p",
    text: `L'écart entre le taux de droit commun et le taux conventionnel est de ${pct(usGap, "fr")} du dividende brut. Le tableau suivant en donne l'ordre de grandeur, pour un portefeuille resté sans W-8BEN valide. Les montants de dividendes sont des hypothèses.`,
  },
  {
    type: "table",
    caption: `Retenue excessive sur des dividendes américains perçus sans W-8BEN valide (hypothèses illustratives, taux indicatifs)`,
    headers: [
      `Dividendes bruts par an`,
      `Retenue à ${pct(us.statutoryRate, "fr")}`,
      `Retenue due à ${pct(usTreaty, "fr")}`,
      `Trop-perçu par an`,
      `Trop-perçu sur ${us.sol.years} ans`,
    ],
    rows: gapRows("fr"),
  },
  {
    type: "ledger-example",
    withheldLabel: `Retenue prélevée sur ${usd(DIVIDEND_SCENARIOS[2], "fr")} de dividendes, sans W-8BEN`,
    withheldAmount: usd(DIVIDEND_SCENARIOS[2] * us.statutoryRate, "fr"),
    owedLabel: `Retenue due au taux conventionnel`,
    owedAmount: usd(DIVIDEND_SCENARIOS[2] * usTreaty, "fr"),
    treatyRef: `ART. 10 CDI FR-US`,
    recoverLabel: `Trop-perçu réclamable pour l'année`,
    recoverAmount: usd(DIVIDEND_SCENARIOS[2] * usGap, "fr"),
    footnote: `Exemple illustratif. Le taux applicable dépend de la nature du revenu et de votre situation.`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Estimer mon trop-perçu américain`,
    note: `Gratuit, sans compte. Si le montant ne justifie pas un ITIN, vous le saurez avant de dépenser un euro.`,
  },

  /* ------------------------------------------------------------------ */
  {
    type: "h2",
    text: `Quelles sont les solutions du marché pour obtenir un ITIN, et comment passer à l'acte ?`,
  },
  {
    type: "p",
    text: `Cinq types d'acteurs peuvent vous aider. Aucun n'est mauvais en soi : chacun répond à un besoin différent.`,
  },
  {
    type: "table",
    caption: `Les types d'acteurs qui interviennent sur une demande d'ITIN`,
    headers: [`Acteur`, `Ce qu'il fait`, `Ce qu'il ne fait pas`, `Rémunération`],
    rows: [
      [
        `L'IRS (courrier ou centre d'accueil)`,
        `Instruit la demande, authentifie les documents sur place aux États-Unis`,
        `Ne vous aide pas à remplir le formulaire`,
        `Gratuit`,
      ],
      [
        `Agent certificateur (CAA)`,
        `Aide à remplir le W-7, authentifie le passeport, transmet le dossier`,
        `Ne prépare pas toujours la déclaration ni la demande de remboursement`,
        `Honoraires libres, sur devis`,
      ],
      [
        `Agent d'acceptation (AA)`,
        `Aide à remplir le W-7 et transmet les pièces`,
        `N'authentifie pas les documents`,
        `Honoraires libres, sur devis`,
      ],
      [
        `Fiscaliste américain (CPA, Enrolled Agent, avocat)`,
        `Prépare la déclaration complète, traite les cas complexes`,
        `Rarement adapté à un petit dossier de dividendes`,
        `Honoraires au temps passé ou au forfait`,
      ],
      [
        `Service de récupération de retenues à la source, comme FiscalPlace`,
        `Vérifie l'utilité, prépare le W-7, coordonne la demande de remboursement`,
        `Ne traite pas l'immobilier ni l'activité professionnelle aux États-Unis ; ne délivre pas de conseil fiscal personnalisé`,
        `Forfait public, puis commission au succès`,
      ],
    ],
  },
  {
    type: "p",
    text: `Un mot sur notre place dans ce tableau. FiscalPlace prépare le dossier W-7 et le rattache à la demande de remboursement. Nous ne nous présentons pas comme un agent d'acceptation de l'IRS. La question de la pièce d'identité se règle donc par l'une des voies officielles décrites plus haut, choisie avec vous avant la commande. Si la voie retenue fait intervenir un agent certificateur, vous le savez à ce moment-là, coût compris.`,
  },
  { type: "h3", text: `Les étapes, de la première question au numéro` },
  {
    type: "ol",
    items: [
      `**Estimer l'enjeu.** Rassemblez vos relevés de dividendes américains et calculez le trop-perçu, ou utilisez le [simulateur de récupération](${href("fr", "simulator")}).`,
      `**Vérifier l'utilité.** Demandez à votre courtier s'il peut encore corriger, puis s'il délivre un 1042-S à votre nom. Notre diagnostic gratuit couvre ces deux points.`,
      `**Vérifier le calendrier.** Repérez l'année la plus ancienne encore réclamable.`,
      `**Choisir la voie pour le passeport.** Original, copie certifiée ou agent certificateur.`,
      `**Préparer le W-7.** Motif, identité, adresse à l'étranger, pays de résidence fiscale et numéro fiscal français en ligne 6b, date d'entrée aux États-Unis ou mention « Never entered the United States ».`,
      `**Préparer la déclaration jointe.** Le W-7 se place devant la déclaration ${us.refundForm.fr}, avec les 1042-S.`,
      `**Déposer.** Le tout part sur papier au service ITIN de l'IRS à Austin. Une déclaration ne peut pas être transmise par voie électronique l'année où l'ITIN est attribué.`,
      `**Suivre.** L'IRS répond par courrier : avis d'attribution, demande de complément ou rejet.`,
      `**Corriger pour l'avenir.** Mettez un W-8BEN valide en place chez chaque courtier, pour que la situation ne se reproduise pas.`,
    ],
  },
  { type: "h3", text: `Les documents à réunir` },
  {
    type: "ul",
    items: [
      `Votre passeport en cours de validité.`,
      `Les formulaires 1042-S des années réclamées, à votre nom.`,
      `Les relevés du courtier montrant les dividendes bruts et la retenue prélevée.`,
      `Votre numéro fiscal français, tel qu'il figure sur votre avis d'impôt.`,
      `Le cas échéant, un certificat de résidence fiscale. Notre [service de certificat](${href("fr", "serviceResidenceCert")}) le prend en charge pour ${eur(RES_CERT_FEE, "fr")}.`,
      `Le W-8BEN signé, s'il existe, et sa date.`,
      `Tout ancien numéro ITIN ou tout courrier antérieur de l'IRS.`,
    ],
  },
  { type: "h3", text: `Les délais à prévoir` },
  {
    type: "table",
    caption: `Calendrier indicatif d'une demande d'ITIN, d'après les délais annoncés par l'IRS`,
    headers: [`Étape`, `Délai annoncé`, `Remarque`],
    rows: [
      [
        `Diagnostic et réunion des pièces`,
        `Variable`,
        `Dépend surtout de la rapidité du courtier à fournir les 1042-S`,
      ],
      [
        `Instruction du W-7, cas général`,
        `${IRS_WEEKS_STANDARD} semaines`,
        `Délai avant notification, selon les instructions du formulaire`,
      ],
      [
        `Instruction du W-7, dépôt depuis l'étranger ou entre le 15 janvier et le 30 avril`,
        `${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines`,
        `C'est le cas normal d'un résident de France`,
      ],
      [
        `Restitution des documents envoyés par courrier`,
        `${IRS_DOCS_RETURN_DAYS} jours`,
        `À l'adresse indiquée sur le W-7 ; au-delà, l'IRS invite à le contacter`,
      ],
      [
        `Traitement de la déclaration et versement du remboursement`,
        `Non garanti`,
        `S'ajoute à l'instruction de l'ITIN ; compter en mois, pas en semaines`,
      ],
    ],
  },
  {
    type: "p",
    text: `Ces délais sont ceux que l'IRS annonce, pas ceux qu'il garantit. Ils s'allongent en période de forte charge. Les modalités de versement d'un remboursement à un non-résident sans compte bancaire américain ont par ailleurs évolué en 2025 et 2026, l'administration américaine réduisant l'usage du chèque papier : c'est un point à vérifier au moment du dépôt. Si l'une de vos années approche de la prescription, nous proposons un traitement prioritaire à ${eur(PRIORITY_FEE, "fr")} par dossier, mais il n'accélère que notre part du travail, pas celle de l'IRS.`,
  },
  { type: "h3", text: `Commande, rétractation et réclamation` },
  {
    type: "p",
    text: `Chez nous, la commande se fait en ligne après le diagnostic. Nos [conditions générales de vente](${href("fr", "termsOfSale")}) prévoient, pour un consommateur qui contracte à distance, un délai de rétractation de ${WITHDRAWAL_DAYS} jours, sans motif ni pénalité. Le mandat de récupération, s'il y en a un, est révocable par écrit. Quel que soit le prestataire que vous retenez, vérifiez ces trois points dans ses conditions : droit de rétractation, sort des honoraires en cas de rejet par l'IRS, et procédure de réclamation.`,
  },
  { type: "h3", text: `Où demander un avis ?` },
  {
    type: "p",
    text: `Trois interlocuteurs peuvent vous répondre. Votre courtier, d'abord, sur les 1042-S et la possibilité d'une correction. L'IRS, ensuite, dont les pages citées dans ce guide sont la source de référence. Nous, enfin : le diagnostic d'utilité est gratuit, se demande depuis la [page du service ITIN](${href("fr", "serviceItin")}) ou par le [formulaire de contact](${href("fr", "contact")}), et se conclut par une réponse écrite, y compris quand cette réponse est « vous n'en avez pas besoin ».`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quels sont les risques d'une demande d'ITIN ?` },
  {
    type: "p",
    text: `La démarche n'est pas dangereuse, mais elle n'est pas anodine. Mieux vaut connaître ses points faibles avant de s'engager.`,
  },
  {
    type: "ul",
    items: [
      `**Le rejet.** L'IRS rejette les demandes sans motif recevable, sans déclaration ni exception, ou avec une pièce d'identité non conforme. Chaque rejet coûte plusieurs semaines. Les causes sont proches de celles que nous décrivons dans [Les 7 raisons de rejet d'une demande de remboursement](${articleHref("fr", REJECTION_SLUG.fr)}).`,
      `**La perte ou le retard du passeport.** Le risque est faible mais réel dès qu'un original voyage par courrier. Ne l'envoyez jamais si vous avez un déplacement prévu dans les trois mois.`,
      `**La prescription en cours de route.** L'ITIN peut arriver trop tard pour l'année la plus ancienne. C'est pourquoi le calendrier se calcule avant la commande.`,
      `**Un remboursement inférieur à l'attendu, ou refusé.** L'ITIN ne garantit pas le remboursement. L'IRS examine la déclaration séparément, et peut la contester.`,
      `**L'expiration.** Un ITIN inutilisé pendant ${ITIN_UNUSED_YEARS} années fiscales consécutives expire au 31 décembre de la troisième année. Si vous n'avez qu'une réclamation ponctuelle à faire, il expirera, et ce n'est pas grave.`,
      `**Les données personnelles.** Vous transmettez une pièce d'identité et des données fiscales. Demandez au prestataire où elles sont conservées et combien de temps. Notre politique figure sur la page [Sécurité et confidentialité](${href("fr", "security")}).`,
      `**Les faux intermédiaires.** Aucun site ne « délivre » d'ITIN : seul l'IRS le fait. Un site qui imite une administration ou promet un numéro sous quelques jours doit être écarté.`,
    ],
  },
  {
    type: "p",
    text: `Un dernier point rassure souvent : l'ITIN ne fait pas de vous un contribuable américain. Il ne crée ni résidence fiscale, ni droit de travailler aux États-Unis, ni obligation de déposer une déclaration chaque année. Il vous identifie pour la démarche qui le motive.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Questions fréquentes sur l'ITIN` },
  {
    type: "faq",
    items: [
      {
        question: `Faut-il un ITIN pour acheter des actions américaines ?`,
        answer: `Non. Un résident de France achète des actions et des ETF américains sans aucun numéro fiscal américain. Le W-8BEN, signé chez le courtier avec le numéro fiscal français, suffit à obtenir le taux conventionnel sur les dividendes.`,
      },
      {
        question: `Combien coûte un ITIN ?`,
        answer: `L'IRS l'attribue gratuitement. Vous ne payez que l'accompagnement. Notre forfait est de ${eur(ITIN_FEE, "fr")}, déduit de la commission au succès si vous nous confiez ensuite la récupération. Les honoraires des agents certificateurs et des fiscalistes américains sont libres : demandez un devis écrit.`,
      },
      {
        question: `Combien de temps faut-il pour l'obtenir ?`,
        answer: `L'IRS annonce ${IRS_WEEKS_STANDARD} semaines dans le cas général, et ${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines pour une demande déposée depuis l'étranger ou entre le 15 janvier et le 30 avril. Ces délais ne sont pas garantis.`,
      },
      {
        question: `Suis-je obligé d'envoyer mon passeport original ?`,
        answer: `Non. L'IRS accepte aussi une copie certifiée par l'autorité qui a délivré le passeport, et un agent certificateur (CAA) peut authentifier l'original puis vous le rendre aussitôt. Dans un centre d'accueil de l'IRS, aux États-Unis, le passeport est rendu à la fin du rendez-vous.`,
      },
      {
        question: `Puis-je demander un ITIN « au cas où » ?`,
        answer: `Non. La demande doit être jointe à une déclaration américaine ou entrer dans l'une des cinq exceptions prévues par les instructions du W-7. Une demande sans motif est rejetée.`,
      },
      {
        question: `L'ITIN me rend-il imposable aux États-Unis ?`,
        answer: `Non. C'est un identifiant administratif. Il ne modifie ni votre résidence fiscale ni vos obligations, et ne donne aucun droit de travailler aux États-Unis.`,
      },
      {
        question: `Mon ITIN peut-il expirer ?`,
        answer: `Oui. S'il ne figure sur aucune déclaration fédérale pendant ${ITIN_UNUSED_YEARS} années fiscales consécutives, il expire le 31 décembre de la troisième année. Il se renouvelle alors par un nouveau W-7, lorsque vous en avez de nouveau besoin.`,
      },
      {
        question: `Ma société civile ou ma holding doit-elle demander un ITIN ?`,
        answer: `Non. L'ITIN est réservé aux personnes physiques. Une entité signe un W-8BEN-E et, si elle doit s'identifier auprès de l'IRS, demande un EIN.`,
      },
      {
        question: `Que se passe-t-il si l'IRS rejette ma demande ?`,
        answer: `Vous recevez un courrier qui en donne le motif. Une demande de complément laisse un délai pour répondre. Un rejet oblige à déposer un nouveau dossier, donc à repartir pour plusieurs semaines. Demandez à votre prestataire, avant de commander, ce qu'il fait dans ce cas.`,
      },
      {
        question: `Puis-je obtenir un remboursement de l'IRS sans ITIN ?`,
        answer: `Par votre courtier, oui, tant qu'il peut corriger la retenue de l'année en cours. Par une déclaration ${us.refundForm.fr} déposée par un particulier, non : elle exige un numéro d'identification, donc un ITIN si vous n'avez pas droit à un SSN.`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Ce qu'il faut retenir avant de commander` },
  {
    type: "p",
    text: `L'ITIN ne sert qu'à une chose pour un investisseur résidant en France : pouvoir déposer la déclaration américaine qui réclame une retenue excessive, quand le courtier ne peut plus la corriger. Pour tout le reste, à commencer par le taux conventionnel sur vos dividendes courants, le W-8BEN et votre numéro fiscal français suffisent. Le bon service est celui qui vous le dit avant de vous faire payer, qui règle la question du passeport sans improviser, et dont vous connaissez le prix complet.`,
  },
  {
    type: "p",
    text: `Ne rien faire a un coût, lui aussi. Chaque année sans W-8BEN valide ajoute ${pct(usGap, "fr")} de retenue excessive sur vos dividendes américains, et chaque année qui passe rapproche les plus anciennes de la prescription. La part prélevée au-delà du taux conventionnel n'est en principe pas compensée par le crédit d'impôt français.`,
  },
  {
    type: "p",
    text: `Pour la suite, deux lectures prolongent ce guide. [Réduction à la source ou remboursement](${articleHref("fr", RELIEF_VS_REFUND_SLUG.fr)}) explique, pays par pays, quand il vaut mieux prévenir que réclamer. La [fiche États-Unis](${countryHref("fr", us.slug.fr)}) rassemble les taux, les délais et les formulaires américains, avec leur date de vérification. Et si vous voulez d'abord un chiffre, le simulateur vous le donne en deux minutes.`,
  },
  {
    type: "p",
    text: `Notre rôle est limité et nous y tenons : vérifier gratuitement que l'ITIN vous est utile, préparer le dossier W-7 pour ${eur(ITIN_FEE, "fr")}, et, si vous le souhaitez, mener la récupération jusqu'au bout, payée seulement en cas de succès. Si votre dossier relève d'un fiscaliste américain ou ne justifie aucune démarche, vous aurez cette réponse par écrit.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Demander le diagnostic gratuit de mon besoin d'ITIN`,
    note: `Réponse écrite, sans engagement. Si l'ITIN ne vous sert à rien, nous vous le disons.`,
  },
];

/* ================================================================== EN */

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In short`,
    text: `An ITIN is a nine-digit US tax number that the IRS issues free of charge on Form W-7. A private investor living in France does not need one to hold US shares or to sign a W-8BEN: the French tax number does that job. It becomes necessary when a US return has to be filed, most often a ${us.refundForm.en} to claim back tax withheld at ${pct(us.statutoryRate, "en")} instead of ${pct(usTreaty, "en")}. The right service is therefore the one that first checks whether you need an ITIN at all, handles the passport question without exposing you to needless risk, and tells you its price before you order. With us the file costs ${eur(ITIN_FEE, "en")}, deducted from the success fee if you then hand us the recovery.`,
  },
  {
    type: "p",
    text: `Your broker sent a letter, or you read a forum thread, or a provider told you on the phone that you need an "ITIN". You are not sure that is true. Nor do you know whether you really have to post your original passport to Texas for two months, what the whole thing costs, or who should handle it. You are in good company: the ITIN is the US procedure that European investors have explained to them worst, and the one people most often pay for without needing it.`,
  },
  {
    type: "p",
    text: `Take a typical case, put together for illustration and describing no real client. Claire has held US shares with a foreign broker for four years. She finds out that her W-8BEN was never recorded, so ${pct(us.statutoryRate, "en")} has been taken from her dividends instead of ${pct(usTreaty, "en")}. Her broker says it can no longer correct past years. One route is left: claiming directly from the US tax authority. That route requires an identifier she does not have.`,
  },
  {
    type: "p",
    text: `That identifier is the ITIN, the Individual Taxpayer Identification Number. The Internal Revenue Service (IRS) assigns it to people who must appear in its records but cannot get a US Social Security number. This guide is here to help you decide with the facts in hand: whether you need one, how the ways of getting it compare, what it costs, and which provider to pick, including when that provider is not us. The rules quoted come from the official Form W-7 instructions and the IRS pages we checked on ${formatDate(REVIEW_DATE, "en")}.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `This guide is not personal advice`,
    text: `FiscalPlace is an administrative and tax filing service. US rules change, and particular circumstances (real estate, a partnership, dual nationality, time spent in the United States) sometimes change the answer. The worked figures rest on illustrative assumptions. Before you decide anything, have your own case checked, by us or by a professional of your choosing.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Do you actually need an ITIN?` },
  {
    type: "p",
    text: `Settle this before comparing any providers. The US rule fits in one sentence: an ITIN is reserved for people who have a federal tax reason to identify themselves. The Form W-7 instructions require, as a rule, that the application be attached to a US income tax return. They list five exceptions under which a supporting document replaces the return. Outside those two frameworks, the IRS rejects the application.`,
  },
  {
    type: "p",
    text: `For an investor living in France, the confusion nearly always starts with the W-8BEN. The form does have a line 5 for a US taxpayer number. But [the W-8BEN instructions](${IRS_W8BEN_INSTRUCTIONS_URL}) are explicit on two points. First, the tax number issued by your country of residence, entered on line 6a, serves as your identifier. Second, no ITIN is required to claim the treaty rate on dividends and interest from "actively traded" securities or on distributions from registered funds. Listed shares and ETFs held with a broker therefore do not justify an ITIN. Our [W-8BEN walkthrough](${articleHref("en", W8BEN_GUIDE_SLUG.en)}) goes through the form line by line if you want to check your own.`,
  },
  {
    type: "table",
    caption: `Does your situation call for an ITIN? An indicative reading of the Form W-7 instructions (December 2024 revision)`,
    headers: [`Your situation`, `ITIN needed?`, `What to do`],
    rows: [
      [
        `You hold US shares or ETFs and want the ${pct(usTreaty, "en")} treaty rate`,
        `No`,
        `Sign a W-8BEN with your French tax number on line 6a`,
      ],
      [
        `You are opening an account with a broker, French or foreign`,
        `No`,
        `The broker has you sign the W-8BEN at account opening`,
      ],
      [
        `Your dividends were taxed at ${pct(us.statutoryRate, "en")} this year and your broker can still correct it`,
        `No`,
        `Ask the broker to adjust, before it closes its annual reporting`,
      ],
      [
        `Your dividends were taxed at ${pct(us.statutoryRate, "en")} in past years and the broker no longer corrects`,
        `Yes, as a rule`,
        `A ${us.refundForm.en} return with Form W-7 attached, box "b" or boxes "a" and "h" depending on the file`,
      ],
      [
        `You hold units in a US publicly traded partnership (PTP, MLP) and tax was withheld on distributions or on the sale`,
        `Yes, if you file a US return`,
        `A ${us.refundForm.en} return; the file is more technical than a plain dividend refund`,
      ],
      [
        `You are selling or letting real estate located in the United States`,
        `Yes, most of the time`,
        `Exception 4 (disposal, FIRPTA withholding) or Exception 1 (rental income subject to withholding), or a return`,
      ],
      [
        `You are a partner in a US partnership or a member of a US LLC`,
        `Yes`,
        `Exception 1(a), with the extract of the partnership agreement showing its EIN`,
      ],
      [
        `You are the spouse or dependent of a US taxpayer`,
        `Sometimes`,
        `Only if you appear on their return for an allowable tax benefit`,
      ],
      [
        `You are setting up or running a US company`,
        `Not for the company`,
        `The company applies for an EIN (Form SS-4), which is a different number`,
      ],
      [
        `You are eligible for a US Social Security number (SSN)`,
        `No, not allowed`,
        `Apply for the SSN: the ITIN is only for people who cannot get one`,
      ],
    ],
  },
  {
    type: "p",
    text: `Two rows of that table deserve a comment. The third is the most rewarding: as long as the year is not closed, a broker can often fix excess withholding itself, with nothing filed at the IRS. The fourth is behind most of the requests we receive. It does, however, assume a document many European investors do not have: a Form 1042-S in their own name, the annual withholding statement issued by the intermediary. Some brokers report their clients to the IRS on a pooled basis and issue no individual statement. Without one, a ${us.refundForm.en} return has little chance of succeeding, and the ITIN would be of no use. It is the first thing we check, and the one that most often leads us to advise against applying.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `A three-question test`,
    text: `Was US tax withheld from you above the rate set by the tax treaty? Does your broker refuse to correct it, or is it too late for the broker to do so? Can you obtain a Form 1042-S in your name for the years concerned? Three yeses, and an ITIN makes sense. A single no is enough to point the file towards another solution, covered below in the section on alternatives.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `How do you choose an ITIN application service?` },
  {
    type: "p",
    text: `An ITIN application turns on four things: the reason ticked on the W-7, the identity document, consistency with the attached return or supporting document, and timing. You can judge a provider by how it deals with each of them. The criteria below run from the most decisive to the least.`,
  },
  { type: "h3", text: `1. Does the provider check your need before taking your money?` },
  {
    type: "p",
    text: `This is the test that screens out the most poor offers. A serious provider starts by asking why you want an ITIN, which income is involved and which documents you hold. If it takes payment without asking, it is selling a form, not an outcome. An application filed without a valid reason is rejected by the IRS, and both the money and the weeks are gone. With us this check is free and comes before any order.`,
  },
  { type: "h3", text: `2. How does it deal with the passport?` },
  {
    type: "p",
    text: `The IRS accepts ${IRS_ID_DOCUMENT_TYPES} types of document as proof of identity and foreign status. A passport is the only one that is sufficient on its own. It must be supplied as the original, or as a copy certified by the agency that issued it. An ordinary photocopy, even one stamped by a third party, is not a certified copy in the IRS sense. So ask the provider which route it proposes and what that means for you:`,
  },
  {
    type: "ul",
    items: [
      `**Posting the original.** The simplest route to describe and the most uncomfortable to live with: the IRS says it returns documents within ${IRS_DOCS_RETURN_DAYS} days, to the address given on the W-7. You are without a passport for that time, and the postal risk runs in both directions.`,
      `**A copy certified by the issuing agency.** This keeps the original in your hands. The agency that issued your passport must, however, be willing to certify a copy with an official seal, and the IRS must recognise that certification. In France this is not guaranteed from one office to the next: check it before you build the file on it.`,
      `**Going through a Certifying Acceptance Agent (CAA).** These IRS-authorised professionals examine the original, certify it on a Form W-7 (COA) and hand it straight back. They exist in the United States and abroad. Their work is paid for.`,
      `**An appointment at an IRS Taxpayer Assistance Center.** Free, but on US soil only. Worth considering if a trip is already planned.`,
    ],
  },
  {
    type: "p",
    text: `A provider that says "send us a photocopy and we will take care of everything" without stating which of these routes it uses is not giving you the information you need. Be equally wary of one that calls itself "IRS approved" when you cannot find its name in the official directory of acceptance agents published by the IRS.`,
  },
  { type: "h3", text: `3. Can it tie the ITIN to the right return?` },
  {
    type: "p",
    text: `A W-7 is almost never filed on its own. It goes with a return, generally a ${us.refundForm.en}, or with a document meeting one of the five exceptions. A service that prepares only the W-7 and leaves you to cope with the return solves half the problem. Ask who completes the return, who gathers the 1042-S forms, and who replies if the IRS asks for more.`,
  },
  { type: "h3", text: `4. Is the price public, fixed and complete?` },
  {
    type: "p",
    text: `The IRS charges nothing to assign an ITIN. What you pay for is help, and nothing else. Insist on a written price before ordering and ask what it includes: the initial check, preparing the W-7, reviewing the documents, filing, tracking, answering requests for further information, a fresh application after a rejection. Ask also what it leaves out: secure postage, the fees of a third-party certifying agent, preparation of the US return. A separate article explains [what withholding tax recovery costs](${articleHref("en", COST_SLUG.en)}) and why we publish every one of our fees.`,
  },
  { type: "h3", text: `5. Does the timetable allow for the limitation period?` },
  {
    type: "p",
    text: `A refund claim with the IRS becomes time-barred. Our country file uses, as an indication, a period of about ${us.sol.years} years: ${us.sol.notes.en} And the ITIN adds several weeks to the calendar. A serious provider starts from the last possible date and works backwards. If it does not ask which year your dividends were paid, it is not thinking about it. You can check your own dates with our [deadline calculator](${href("en", "solCalculator")}), free and with no account.`,
  },
  { type: "h3", text: `6. What happens if the IRS rejects the application?` },
  {
    type: "p",
    text: `No honest provider can guarantee that an ITIN will be assigned: the decision belongs to the IRS. What it can do is tell you in advance how it handles a request for more information or a rejection, and at what price. Get that in writing.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Checklist before you sign`,
    text: `The provider asked me why I want an ITIN. It checked that I hold a 1042-S or another acceptable document. It explained which route it will use for my passport and how long I will be without it. It prepares or coordinates the attached return. Its price is written, fixed, and I know what it excludes. It worked out my last filing date. It told me what happens after a rejection. I have a withdrawal period.`,
  },
  { type: "h3", text: `The most common traps` },
  {
    type: "ul",
    items: [
      `**An ITIN sold as "mandatory" for investing in the United States.** Untrue for listed shares and ETFs. If someone tells you so, ask for the reference.`,
      `**A W-7 sent alone, with neither a return nor an exception.** The IRS rejects it.`,
      `**The wrong reason box.** Boxes "a" to "h" match specific situations. Box "a" (claiming a tax treaty benefit) means box "h" must be ticked too, with the exception, the treaty country and the treaty article stated.`,
      `**A passport copy that does not qualify.** A copy certified by a notary or another third party is not a copy certified by the issuing agency.`,
      `**The wrong mailing address.** The file goes to the ITIN Operation in Austin, not to the usual address for returns.`,
      `**A dormant ITIN.** A number obtained long ago and left unused for ${ITIN_UNUSED_YEARS} consecutive tax years has expired: renew it, do not apply for a second one.`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Which is the best service for getting an ITIN from France?` },
  {
    type: "p",
    text: `There is no best service in absolute terms, and any ranking that claims otherwise should put you on your guard. The right answer depends on three variables: the amount the ITIN is meant to recover, how comfortable you are with US tax forms in English, and how you feel about parting with your passport. So we publish no league table. We say, profile by profile, which solution is most likely to suit you.`,
  },
  {
    type: "table",
    caption: `Which solution for which profile? Indicative guidance, to be confirmed on your own file`,
    headers: [`Your profile`, `Best-suited solution`, `Why`],
    rows: [
      [
        `You hold only listed shares or ETFs, with no past excess withholding`,
        `No ITIN service at all`,
        `An up-to-date W-8BEN is enough. Paying for an ITIN would be money spent on nothing`,
      ],
      [
        `A modest excess, below roughly ${eur(BREAK_EVEN, "en")}, for a single year`,
        `File nothing, or do it yourself`,
        `The cost and time of the procedure swallow most of the gain`,
      ],
      [
        `A significant excess over several years, 1042-S forms available, little time to spare`,
        `Full service: ITIN and recovery handled by the same provider`,
        `One contact for the W-7 and the return, one timetable`,
      ],
      [
        `You read tax English, have time, and have a trip to the United States planned`,
        `Do it yourself with an appointment at an IRS centre`,
        `Free, and your passport comes back at the end of the appointment`,
      ],
      [
        `You will not post your passport and no certified copy is available`,
        `A Certifying Acceptance Agent, alone or alongside a filing service`,
        `The only route outside the United States that returns the original at once`,
      ],
      [
        `US real estate, a partnership, an LLC, a business in the United States`,
        `A US tax professional (CPA, Enrolled Agent)`,
        `The ITIN is a detail in a full filing engagement that goes beyond our scope`,
      ],
      [
        `Spouse or dependent of a US taxpayer`,
        `Whoever prepares the household's return`,
        `The application cannot be separated from that return`,
      ],
    ],
  },
  {
    type: "p",
    text: `Our service is built for the third row: a private investor who suffered excess withholding on US dividends and wants it back without giving up their evenings. It is a poor fit for the last two. If your file involves real estate, a partnership or a US family situation, we will say so during the initial check and point you to a suitable professional. The article on the [FIRPTA trap with US REITs](${articleHref("en", FIRPTA_SLUG.en)}) shows, incidentally, why some US withholding follows rules of its own.`,
  },
  { type: "h3", text: `What criteria should you use to compare two offers?` },
  {
    type: "ol",
    items: [
      `**Verified need**: does the provider decline to sell an ITIN that serves no purpose?`,
      `**Total cost**: the price of the file, plus extras, plus the cost of the attached return.`,
      `**What happens to the passport**: original posted, certified copy, or certification by an agent.`,
      `**Scope**: the W-7 alone, or the W-7 and the refund claim.`,
      `**Follow-up**: who answers the IRS, and where do you see progress?`,
      `**Transparency**: public fees, readable terms, a right of withdrawal.`,
    ],
  },
  {
    type: "p",
    text: `You will notice that speed is missing from that list. No provider speeds up IRS processing. One that promises an ITIN "in ten days" is promising something outside its control. The only way to save time is not to waste any: a file that is complete first time and sent early enough.`,
  },

  /* ------------------------------------------------------------------ */
  {
    type: "h2",
    text: `What is the difference between an ITIN, an SSN, an EIN and a French tax number?`,
  },
  {
    type: "p",
    text: `Four numbers keep turning up on US forms and are constantly mixed up. Three are issued by the United States, one by France. The table below tells them apart, together with the W-8BEN, which is a form rather than a number and is nonetheless often taken for an equivalent of the ITIN.`,
  },
  {
    type: "table",
    caption: `ITIN, SSN, EIN, French tax number and W-8BEN: who issues what, and for what purpose`,
    headers: [``, `ITIN`, `SSN`, `EIN`, `French tax number`, `W-8BEN`],
    rows: [
      [
        `What it is`,
        `Individual tax identifier`,
        `Social Security number`,
        `Employer or entity identifier`,
        `Individual tax identifier`,
        `Certificate of foreign status`,
      ],
      [
        `Issued by`,
        `IRS`,
        `Social Security Administration`,
        `IRS`,
        `The French tax administration (DGFiP)`,
        `You sign it, your broker keeps it`,
      ],
      [
        `For whom`,
        `Individuals not eligible for an SSN`,
        `Citizens, residents and foreigners authorised to work`,
        `Companies, trusts, estates, employers`,
        `Every French taxpayer`,
        `Individuals who are not US residents`,
      ],
      [
        `How you get it`,
        `Form W-7`,
        `Form SS-5`,
        `Form SS-4`,
        `Assigned automatically, shown on your tax notice`,
        `Form completed with the broker`,
      ],
      [
        `Used to`,
        `File a return or rely on certain exceptions`,
        `Work, file, receive benefits`,
        `Identify an entity`,
        `Identify you in France and on the W-8BEN, line 6a`,
        `Get the treaty rate at source`,
      ],
      [
        `Enough for the ${pct(usTreaty, "en")} rate on listed dividends`,
        `Not needed`,
        `Not applicable`,
        `Not applicable`,
        `Yes, entered on the W-8BEN`,
        `Yes`,
      ],
      [
        `Validity`,
        `Expires after ${ITIN_UNUSED_YEARS} consecutive tax years without use`,
        `Permanent`,
        `Permanent`,
        `Permanent`,
        `Until the end of the third calendar year after signature`,
      ],
      [`Government fee`, `Free`, `Free`, `Free`, `Free`, `Free`],
      [
        `Effect on your status`,
        `Creates neither tax residence nor a right to work`,
        `Linked to immigration status`,
        `None for the individual`,
        `None in the United States`,
        `Valid for the broker that receives it`,
      ],
    ],
  },
  {
    type: "p",
    text: `Three things to remember. The ITIN and the SSN exclude one another: anyone who can get an SSN cannot apply for an ITIN. The EIN is for entities: a family holding company that owns US securities signs a W-8BEN-E and, if it has to identify itself, applies for an EIN, never an ITIN. And the W-8BEN and the ITIN are not substitutes: the first works for the future, at source; the second serves to repair the past, through a return. If you are unsure which form applies, our comparison of the [W-8BEN, W-8BEN-E and W-9](${articleHref("en", WHICH_FORM_SLUG.en)}) settles it in a few minutes.`,
  },
  { type: "h3", text: `How do the filing routes differ?` },
  {
    type: "p",
    text: `The IRS pages ["How to apply for an ITIN"](${IRS_HOW_TO_APPLY_URL}) and ["Obtaining an ITIN from abroad"](${IRS_FROM_ABROAD_URL}) describe the routes open to an applicant living abroad. They are not equal.`,
  },
  {
    type: "table",
    caption: `Routes for filing a W-7 as a resident of France, based on the official IRS pages`,
    headers: [`Route`, `Your passport`, `Government fee`, `Available in France?`, `Main drawback`],
    rows: [
      [
        `Mail to the IRS (Austin, Texas) with the original`,
        `Held, returned within ${IRS_DOCS_RETURN_DAYS} days according to the IRS`,
        `Free, postage aside`,
        `Yes`,
        `No passport for weeks, and postal risk`,
      ],
      [
        `Mail with a copy certified by the issuing agency`,
        `You keep it`,
        `Free, postage aside`,
        `To be checked with the office that issued the passport`,
        `Certification not always obtainable or accepted`,
      ],
      [
        `Certifying Acceptance Agent (CAA)`,
        `Returned at the end of the interview`,
        `Agent's own fees`,
        `Yes, according to the IRS directory`,
        `Cost, and a compulsory interview`,
      ],
      [
        `Acceptance Agent (AA)`,
        `Forwarded to the IRS by the agent`,
        `Agent's own fees`,
        `According to the IRS directory`,
        `Does not spare you sending the original or a certified copy`,
      ],
      [
        `IRS Taxpayer Assistance Center (TAC)`,
        `Returned at the end of the appointment`,
        `Free`,
        `No, United States only`,
        `Requires travel and an appointment`,
      ],
    ],
  },
  {
    type: "p",
    text: `The [IRS page on the Acceptance Agent Program](${IRS_AGENT_PROGRAM_URL}), updated on 30 April 2026, sets out three rules that help when comparing. The agent must interview every applicant, in person or by video conference. A certifying agent must have the original or a certified copy in front of it during that interview, which in practice means showing or handing over the document. And it attaches a certificate of accuracy, Form W-7 (COA), to each W-7. Since ${formatDate(CAA_PARTNERSHIP_RULE_DATE, "en")}, applications relying on Exception 1(a), the one for partners in partnerships, must also come with the relevant extract of the partnership agreement. The W-7 instructions had not yet been updated on that point when we checked.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What are the alternatives to applying for an ITIN?` },
  {
    type: "p",
    text: `The ITIN is a means, not an end. What you want is for your US dividends to bear no more than the rate set by the France–United States tax treaty. Several paths lead there, and most of them do not go through the IRS.`,
  },
  { type: "h3", text: `Have your broker correct the withholding` },
  {
    type: "p",
    text: `Until the intermediary has closed its annual reporting, it can itself repay excess withholding and offset it against its later payments to the IRS. This is the quickest and cheapest solution: no W-7, no return, no passport. Its limits are the calendar, since it only works for the current year, and the broker's goodwill. Our article on the [W-8BEN signed in 2023](${articleHref("en", W8BEN_EXPIRY_SLUG.en)}) describes that window and how to ask for it.`,
  },
  { type: "h3", text: `Put a W-8BEN in place, or renew it` },
  {
    type: "p",
    text: `A W-8BEN refunds nothing from the past, but it stops the loss. A valid form brings withholding down from ${pct(us.statutoryRate, "en")} to ${pct(usTreaty, "en")} from the next payment. If you do one thing after reading this guide, do that. You can check the expiry date of yours for free with our [W-8BEN checker](${href("en", "w8benChecker")}). If you would rather delegate, our [W-8BEN service](${href("en", "serviceW8ben")}) costs ${eur(W8BEN_FEE, "en")}.`,
  },
  { type: "h3", text: `Accept the loss when the amount does not justify the effort` },
  {
    type: "p",
    text: `This is a legitimate alternative, and we recommend it when the figures call for it. A paper US return, a W-7, a passport tied up or certification fees: below a few hundred euros of excess withholding, the exercise does not pay. The tax credit France grants on US dividends is in principle capped at the treaty rate. The portion withheld above it is therefore not offset in France, and choosing not to claim it means losing it for good. You should know that before giving up, but it is no reason to spend more than you would recover.`,
  },
  { type: "h3", text: `Hold Ireland-domiciled ETFs rather than US-domiciled ones` },
  {
    type: "p",
    text: `An Irish ETF holding US shares suffers US withholding at fund level, at a rate set by the Ireland–United States treaty. You then have no US formalities at all. This is not investment advice: it is a difference in tax treatment that we set out, drawbacks included, in our comparison of [ETFs domiciled in Ireland or in the United States](${articleHref("en", ETF_DOMICILE_SLUG.en)}).`,
  },
  { type: "h3", text: `Prepare the application yourself` },
  {
    type: "p",
    text: `Form W-7 is one page long. Its [official instructions](${IRS_W7_INSTRUCTIONS_URL}) are lengthy but clear, and [the form's own page](${IRS_W7_FORM_URL}) always carries the current version. Someone at ease with administrative English, holding their 1042-S forms and willing to post a passport or have a copy certified, can manage it. It is a less sensible plan when a first ${us.refundForm.en} return has to be prepared as well. We compared the two approaches, without flattering either, in [DIY or delegating your refund claim](${articleHref("en", DIY_SLUG.en)}).`,
  },
  { type: "h3", text: `When should you not order an ITIN service?` },
  {
    type: "ul",
    items: [
      `You only want to reduce withholding on future dividends: that is what the W-8BEN is for.`,
      `Your broker can still correct this year's withholding.`,
      `You cannot obtain a Form 1042-S in your name for the years concerned.`,
      `The excess is smaller than the total cost of the procedure.`,
      `The claim period has run out. The article [Missed the statute of limitations: what now?](${articleHref("en", MISSED_DEADLINE_SLUG.en)}) reviews the few remedies left.`,
      `You are eligible for a US Social Security number.`,
      `The securities are held by a company: it falls under the W-8BEN-E and the EIN.`,
      `Your file involves real estate or a business in the United States: you need a US tax professional, not a form-filing service.`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `How much does an ITIN cost, all in?` },
  {
    type: "p",
    text: `The IRS assigns the number for free. The cost lies in everything around it. The table below lists the items. We give amounts only for our own fees: certifying agents and US tax professionals set theirs freely, they vary widely from one firm to the next, and we will not publish a range we could not back up. Ask them for a written quote.`,
  },
  {
    type: "table",
    caption: `The cost items of an ITIN application from France`,
    headers: [`Item`, `Doing it yourself`, `With a certifying agent`, `With FiscalPlace`],
    rows: [
      [`Assignment of the number by the IRS`, `Free`, `Free`, `Free`],
      [`Checking that you need one`, `Your time`, `Depends on the firm`, `Free, before any order`],
      [`Preparing the W-7`, `Your time`, `Fees on quotation`, `${eur(ITIN_FEE, "en")}, fixed`],
      [
        `Identity document`,
        `Secure postage of the original, or the steps to get a certified copy`,
        `Included in the certification fees`,
        `Depends on the route agreed with you; any third-party certifying agent is costed before you order`,
      ],
      [
        `Attached ${us.refundForm.en} return`,
        `Your time`,
        `Often billed separately`,
        `Part of the recovery service, paid on success`,
      ],
      [
        `If the recovery fails`,
        `Time lost`,
        `Fees still due`,
        `No success fee; the ITIN fixed fee is not refunded`,
      ],
    ],
  },
  {
    type: "p",
    text: `Our ${eur(ITIN_FEE, "en")} fixed fee is paid on ordering. If you then entrust us with recovering the excess that the ITIN unlocks, it is deducted from the success fee. That fee follows [our public schedule](${href("en", "pricing")}), marginal by band: ${pct(FIRST_TIER.rate, "en")} on the first band, lower rates after that, and a minimum of ${eur(PRICING.floorFee, "en")} per successful claim. The page [How we get paid](${href("en", "howWeGetPaid")}) explains the model in full.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Illustrative assumptions`,
    text: `The recovered amounts in the next table are made up. They show how the deduction works; they do not announce a result. Fees are computed from the schedule in force on the date this guide was last updated. Where the success fee is lower than the fixed fee, the deduction is capped at the success fee: the total cost then stays equal to the fixed fee.`,
  },
  {
    type: "table",
    caption: `Total cost with FiscalPlace by amount recovered (fictional examples, in euros)`,
    headers: [
      `Excess recovered`,
      `Success fee per the schedule`,
      `ITIN fee already paid`,
      `Balance due on success`,
      `Total cost`,
      `Net to you`,
    ],
    rows: costRows("en"),
  },
  {
    type: "p",
    text: `The tipping point sits at around ${eur(BREAK_EVEN, "en")} recovered: the amount at which the first-band success fee equals the fixed fee. Below it, the ITIN costs you more than the success fee alone would have, and whether to go ahead is a serious question. Above it, the fixed fee melts into the success fee: you do not pay twice.`,
  },
  { type: "h3", text: `And how much is there to recover?` },
  {
    type: "p",
    text: `The gap between the statutory rate and the treaty rate is ${pct(usGap, "en")} of the gross dividend. The next table gives an order of magnitude for a portfolio left without a valid W-8BEN. The dividend amounts are assumptions.`,
  },
  {
    type: "table",
    caption: `Excess withholding on US dividends received without a valid W-8BEN (illustrative assumptions, indicative rates)`,
    headers: [
      `Gross dividends per year`,
      `Withheld at ${pct(us.statutoryRate, "en")}`,
      `Due at ${pct(usTreaty, "en")}`,
      `Excess per year`,
      `Excess over ${us.sol.years} years`,
    ],
    rows: gapRows("en"),
  },
  {
    type: "ledger-example",
    withheldLabel: `Withheld on ${usd(DIVIDEND_SCENARIOS[2], "en")} of dividends, with no W-8BEN`,
    withheldAmount: usd(DIVIDEND_SCENARIOS[2] * us.statutoryRate, "en"),
    owedLabel: `Withholding due at the treaty rate`,
    owedAmount: usd(DIVIDEND_SCENARIOS[2] * usTreaty, "en"),
    treatyRef: `ART. 10 FR-US TREATY`,
    recoverLabel: `Excess claimable for the year`,
    recoverAmount: usd(DIVIDEND_SCENARIOS[2] * usGap, "en"),
    footnote: `Illustrative example. The applicable rate depends on the type of income and on your situation.`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Estimate my US over-withholding`,
    note: `Free, no account. If the amount does not justify an ITIN, you will know before spending a euro.`,
  },

  /* ------------------------------------------------------------------ */
  {
    type: "h2",
    text: `What solutions does the market offer for getting an ITIN, and how do you go ahead?`,
  },
  {
    type: "p",
    text: `Five kinds of player can help you. None is bad in itself: each meets a different need.`,
  },
  {
    type: "table",
    caption: `The kinds of player involved in an ITIN application`,
    headers: [`Player`, `What it does`, `What it does not do`, `How it is paid`],
    rows: [
      [
        `The IRS (by mail or at a centre)`,
        `Processes the application, authenticates documents on site in the United States`,
        `Does not help you complete the form`,
        `Free`,
      ],
      [
        `Certifying Acceptance Agent (CAA)`,
        `Helps complete the W-7, authenticates the passport, submits the file`,
        `Does not always prepare the return or the refund claim`,
        `Own fees, on quotation`,
      ],
      [
        `Acceptance Agent (AA)`,
        `Helps complete the W-7 and forwards the documents`,
        `Does not authenticate documents`,
        `Own fees, on quotation`,
      ],
      [
        `US tax professional (CPA, Enrolled Agent, attorney)`,
        `Prepares the full return, handles complex cases`,
        `Seldom suited to a small dividend file`,
        `Hourly or fixed fees`,
      ],
      [
        `A withholding tax recovery service such as FiscalPlace`,
        `Checks the need, prepares the W-7, coordinates the refund claim`,
        `Does not handle US real estate or US business activity; gives no personal tax advice`,
        `Public fixed fee, then a success fee`,
      ],
    ],
  },
  {
    type: "p",
    text: `A word on where we stand in that table. FiscalPlace prepares the W-7 file and ties it to the refund claim. We do not present ourselves as an IRS acceptance agent. The identity document is therefore dealt with through one of the official routes described above, chosen with you before you order. If the chosen route involves a certifying agent, you know it at that point, cost included.`,
  },
  { type: "h3", text: `The steps, from first question to number` },
  {
    type: "ol",
    items: [
      `**Size the stake.** Gather your US dividend statements and work out the excess, or use the [refund simulator](${href("en", "simulator")}).`,
      `**Check the need.** Ask your broker whether it can still correct, then whether it issues a 1042-S in your name. Our free check covers both.`,
      `**Check the calendar.** Identify the oldest year that can still be claimed.`,
      `**Choose the passport route.** Original, certified copy or certifying agent.`,
      `**Prepare the W-7.** Reason, identity, foreign address, country of tax residence and French tax number on line 6b, date of entry into the United States or the words "Never entered the United States".`,
      `**Prepare the attached return.** The W-7 goes on top of the ${us.refundForm.en} return, with the 1042-S forms.`,
      `**File.** Everything goes on paper to the IRS ITIN Operation in Austin. A return cannot be e-filed in the year the ITIN is assigned.`,
      `**Follow up.** The IRS replies by post: a notice of assignment, a request for more information, or a rejection.`,
      `**Fix the future.** Put a valid W-8BEN in place with every broker so that it does not happen again.`,
    ],
  },
  { type: "h3", text: `Documents to gather` },
  {
    type: "ul",
    items: [
      `Your valid passport.`,
      `The 1042-S forms for the years claimed, in your name.`,
      `Broker statements showing gross dividends and tax withheld.`,
      `Your French tax number, as shown on your tax notice.`,
      `Where needed, a certificate of tax residence. Our [certificate service](${href("en", "serviceResidenceCert")}) handles it for ${eur(RES_CERT_FEE, "en")}.`,
      `The signed W-8BEN, if there is one, and its date.`,
      `Any earlier ITIN, or any past letter from the IRS.`,
    ],
  },
  { type: "h3", text: `Timelines to expect` },
  {
    type: "table",
    caption: `Indicative timetable for an ITIN application, based on the times announced by the IRS`,
    headers: [`Step`, `Announced time`, `Comment`],
    rows: [
      [
        `Initial check and gathering documents`,
        `Variable`,
        `Mostly depends on how fast the broker supplies the 1042-S forms`,
      ],
      [
        `W-7 processing, general case`,
        `${IRS_WEEKS_STANDARD} weeks`,
        `Time before you are notified, per the form instructions`,
      ],
      [
        `W-7 processing, filed from abroad or between 15 January and 30 April`,
        `${IRS_WEEKS_LONG_MIN} to ${IRS_WEEKS_LONG_MAX} weeks`,
        `The normal case for a resident of France`,
      ],
      [
        `Return of documents sent by mail`,
        `${IRS_DOCS_RETURN_DAYS} days`,
        `To the address on the W-7; beyond that, the IRS asks you to get in touch`,
      ],
      [
        `Processing of the return and payment of the refund`,
        `Not guaranteed`,
        `Comes on top of ITIN processing; think in months, not weeks`,
      ],
    ],
  },
  {
    type: "p",
    text: `These are the times the IRS announces, not times it guarantees. They lengthen in busy periods. The way a refund is paid to a non-resident with no US bank account has also changed over 2025 and 2026, as the US administration cuts back on paper cheques: check this at the time of filing. If one of your years is close to its limitation date, we offer priority handling at ${eur(PRIORITY_FEE, "en")} per claim, but it only speeds up our share of the work, not the IRS's.`,
  },
  { type: "h3", text: `Ordering, withdrawal and complaints` },
  {
    type: "p",
    text: `With us, you order online after the initial check. Our [terms of sale](${href("en", "termsOfSale")}) give a consumer contracting at a distance a ${WITHDRAWAL_DAYS}-day withdrawal period, with no reason or penalty required. The recovery mandate, if there is one, can be revoked in writing. Whichever provider you choose, check three points in its terms: the right of withdrawal, what happens to the fees if the IRS rejects the application, and the complaints procedure.`,
  },
  { type: "h3", text: `Where can you ask for an opinion?` },
  {
    type: "p",
    text: `Three parties can answer you. Your broker, first, on the 1042-S forms and on whether a correction is possible. The IRS, next, whose pages quoted in this guide are the reference source. And us: the initial check is free, can be requested from the [ITIN service page](${href("en", "serviceItin")}) or through the [contact form](${href("en", "contact")}), and ends with a written answer, including when that answer is "you do not need one".`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What are the risks of an ITIN application?` },
  {
    type: "p",
    text: `The procedure is not dangerous, but it is not trivial either. Better to know its weak points before you commit.`,
  },
  {
    type: "ul",
    items: [
      `**Rejection.** The IRS rejects applications with no valid reason, with neither a return nor an exception, or with an identity document that does not qualify. Each rejection costs several weeks. The causes are close to those we describe in [7 reasons withholding refund claims get rejected](${articleHref("en", REJECTION_SLUG.en)}).`,
      `**A lost or delayed passport.** The risk is small but real whenever an original travels by post. Never send it if you have a trip planned within three months.`,
      `**Time running out along the way.** The ITIN may arrive too late for the oldest year. That is why the calendar is worked out before ordering.`,
      `**A refund smaller than expected, or refused.** An ITIN does not guarantee the refund. The IRS examines the return separately and may challenge it.`,
      `**Expiry.** An ITIN unused for ${ITIN_UNUSED_YEARS} consecutive tax years expires on 31 December of the third year. If you have a single one-off claim to make, it will expire, and that does not matter.`,
      `**Personal data.** You hand over an identity document and tax data. Ask the provider where they are stored and for how long. Our policy is on the [Security and privacy](${href("en", "security")}) page.`,
      `**Fake intermediaries.** No website "issues" ITINs: only the IRS does. A site that imitates a government agency or promises a number within days should be ruled out.`,
    ],
  },
  {
    type: "p",
    text: `One last point often reassures people: an ITIN does not make you a US taxpayer. It creates no tax residence, no right to work in the United States and no duty to file a return every year. It identifies you for the procedure that calls for it.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Frequently asked questions about the ITIN` },
  {
    type: "faq",
    items: [
      {
        question: `Do I need an ITIN to buy US shares?`,
        answer: `No. A resident of France buys US shares and ETFs with no US tax number at all. The W-8BEN, signed with the broker using the French tax number, is enough to get the treaty rate on dividends.`,
      },
      {
        question: `How much does an ITIN cost?`,
        answer: `The IRS assigns it for free. You pay only for help. Our fixed fee is ${eur(ITIN_FEE, "en")}, deducted from the success fee if you then entrust us with the recovery. Certifying agents and US tax professionals set their own fees: ask for a written quote.`,
      },
      {
        question: `How long does it take?`,
        answer: `The IRS announces ${IRS_WEEKS_STANDARD} weeks in the general case, and ${IRS_WEEKS_LONG_MIN} to ${IRS_WEEKS_LONG_MAX} weeks for an application filed from abroad or between 15 January and 30 April. These times are not guaranteed.`,
      },
      {
        question: `Do I have to send my original passport?`,
        answer: `No. The IRS also accepts a copy certified by the agency that issued the passport, and a Certifying Acceptance Agent can authenticate the original and hand it straight back. At an IRS Taxpayer Assistance Center, in the United States, the passport is returned at the end of the appointment.`,
      },
      {
        question: `Can I apply for an ITIN "just in case"?`,
        answer: `No. The application must be attached to a US return or fall within one of the five exceptions in the W-7 instructions. An application with no reason is rejected.`,
      },
      {
        question: `Does an ITIN make me taxable in the United States?`,
        answer: `No. It is an administrative identifier. It changes neither your tax residence nor your obligations, and gives no right to work in the United States.`,
      },
      {
        question: `Can my ITIN expire?`,
        answer: `Yes. If it appears on no federal return for ${ITIN_UNUSED_YEARS} consecutive tax years, it expires on 31 December of the third year. It is then renewed with a new W-7 when you need it again.`,
      },
      {
        question: `Does my family holding company need an ITIN?`,
        answer: `No. The ITIN is for individuals only. An entity signs a W-8BEN-E and, if it has to identify itself to the IRS, applies for an EIN.`,
      },
      {
        question: `What happens if the IRS rejects my application?`,
        answer: `You receive a letter giving the reason. A request for more information leaves you time to reply. A rejection means filing a new application, and so another wait of several weeks. Ask your provider, before ordering, what it does in that case.`,
      },
      {
        question: `Can I get a refund from the IRS without an ITIN?`,
        answer: `Through your broker, yes, as long as it can still correct the current year's withholding. Through a ${us.refundForm.en} return filed by an individual, no: it requires an identifying number, which means an ITIN if you are not eligible for an SSN.`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What to remember before you order` },
  {
    type: "p",
    text: `For an investor living in France, the ITIN serves one purpose: being able to file the US return that claims back excess withholding once the broker can no longer correct it. For everything else, starting with the treaty rate on your regular dividends, the W-8BEN and your French tax number are enough. The right service is the one that tells you so before charging you, deals with the passport without improvising, and gives you its full price.`,
  },
  {
    type: "p",
    text: `Doing nothing has a cost as well. Each year without a valid W-8BEN adds ${pct(usGap, "en")} of excess withholding to your US dividends, and each passing year brings the oldest ones closer to being time-barred. The portion withheld above the treaty rate is, in principle, not offset by the French tax credit.`,
  },
  {
    type: "p",
    text: `Two further reads follow on from this guide. [Relief at source or refund](${articleHref("en", RELIEF_VS_REFUND_SLUG.en)}) explains, country by country, when prevention beats claiming. The [United States country file](${countryHref("en", us.slug.en)}) brings together the US rates, deadlines and forms, with their review date. And if you want a figure first, the simulator gives you one in two minutes.`,
  },
  {
    type: "p",
    text: `Our role is limited, and we mean it to be: check for free that an ITIN is of use to you, prepare the W-7 file for ${eur(ITIN_FEE, "en")}, and, if you wish, see the recovery through to the end, paid only on success. If your file belongs with a US tax professional or justifies no action at all, you will have that answer in writing.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Request the free check of my ITIN need`,
    note: `A written answer, no commitment. If an ITIN is no use to you, we say so.`,
  },
];

export const buyingGuideItinService: Article = {
  id: "buying-guide-itin-service",
  slug: {
    fr: "guide-achat-itin-service",
    en: "buying-guide-itin-service",
  },
  category: "comparisons",
  title: {
    fr: `Guide d'achat : comment choisir un service pour obtenir un ITIN américain`,
    en: `Buying guide: how to choose a service to get a US ITIN`,
  },
  description: {
    fr: `ITIN américain : en avez-vous besoin, quel service choisir, quelles différences avec le SSN, l'EIN et le W-8BEN, quelles alternatives, quel coût réel et quelles étapes.`,
    en: `US ITIN: whether you need one, which service to choose, how it differs from an SSN, an EIN and a W-8BEN, the alternatives, the real cost and the steps.`,
  },
  updated: REVIEW_DATE,
  readingMinutes: 24,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["US"],
};
