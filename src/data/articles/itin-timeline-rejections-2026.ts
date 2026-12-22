import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById, solDeadline, treatyRateFor } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS — ITIN: real calendar, rejection grounds and the cost of a mistake.
 * Complements the buying guide (buying-guide-itin-service.ts), which already
 * covers need / choice / alternatives / price / passport / CAA. This article is
 * about time and money lost: week-by-week chronology, chaining with the
 * 1040-NR and the US limitation period, rejection grounds, the missing 1042-S,
 * 2026 news, expiry/renewal, and when NOT to apply.
 *
 * Prices from `@/config/pricing`; US rates and limitation period from
 * `@/data/countries` (limitation = simplified rule of the country file).
 * US federal procedure consulted on irs.gov on 2026-12-22:
 *  - Instructions for Form W-7: 7 weeks / 9-11 weeks (abroad or 15 Jan-30 Apr),
 *    60-day return of documents, reasons a-h, Exceptions 1-5, document
 *    conditions (current, clear, original or certified by the issuing agency,
 *    data matching lines 1a/1b/4/6a), "N/A" instead of blanks, no P.O. box or
 *    "c/o" on line 2 when only a country is on line 3, expiry after three
 *    consecutive tax years, renewal box and line 6e/6f, no e-filing with an
 *    ITIN in the calendar year of assignment, W-7 attached to the return;
 *  - "Obtaining an ITIN from abroad" (updated 22 May 2026);
 *  - "ITIN Acceptance Agent Program changes" (updated 30 April 2026):
 *    in-person interview (video allowed for the interview only), CAA may
 *    authenticate all ID documents of primary/secondary applicants, Form W-7
 *    (COA), 1 June 2026 Exception 1(a) attachment, AA processing 120 -> 60 days;
 *  - Instructions for Form 1040-NR: proof of withholding must be attached.
 * NOT confirmed on irs.gov (worded "to be verified" in the text): the exact
 * refund-claim time limit for withheld tax, treatment of the filing date when
 * a W-7 is rejected, 1042-S issuance practices of individual brokers.
 * FiscalPlace is NOT an IRS Acceptance Agent and says so.
 */

const us = getCountryById("US")!;
const usTreaty = treatyRateFor(us, "FR");
const usGap = us.statutoryRate - usTreaty;

const REVIEW_DATE = "2026-12-22";
const ITIN_FEE = PRICING.fixedServices.itin;
const PRIORITY_FEE = PRICING.fixedServices.priorityHandling;

const eur = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "EUR", Number.isInteger(n) ? 0 : 2);
const usd = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "USD", Number.isInteger(n) ? 0 : 2);
const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);

/* ------------------------------------------------------- IRS constants */

const IRS_WEEKS_STANDARD = 7;
const IRS_WEEKS_LONG_MIN = 9;
const IRS_WEEKS_LONG_MAX = 11;
const IRS_DOCS_RETURN_DAYS = 60;
const ITIN_UNUSED_YEARS = 3;

const IRS_W7_INSTRUCTIONS_URL = "https://www.irs.gov/instructions/iw7";
const IRS_FROM_ABROAD_URL =
  "https://www.irs.gov/individuals/international-taxpayers/obtaining-an-itin-from-abroad";
const IRS_AGENT_PROGRAM_URL =
  "https://www.irs.gov/individuals/itin-acceptance-agent-program-changes";
const IRS_1040NR_INSTRUCTIONS_URL = "https://www.irs.gov/instructions/i1040nr";

/* ------------------------------------------------- planning assumptions */

/** Working assumptions (illustrative, not IRS figures). */
const PREP_WEEKS = 2; // diagnostic, documents, signatures
const POST_DAYS = 7; // courier from France to the IRS
const RESUBMIT_DAYS = 14; // read the notice, correct, post again

/** To keep the arithmetic readable the worked example treats 1 USD as 1 EUR. */
const FX = 1;

const addDays = (iso: string, days: number): string => {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const weeks = (n: number) => n * 7;

/* --------------------------------------------- illustrative investor */

/** Quarterly gross US dividends (USD) and payment dates: illustrative only. */
const QUARTERLY_GROSS = 2_000;
const PAYMENT_DATES = [
  "2023-12-15",
  "2024-03-15",
  "2024-06-14",
  "2024-09-13",
  "2024-12-13",
  "2025-03-14",
  "2025-06-13",
  "2025-09-12",
  "2025-12-12",
];
const REFUND_PER_PAYMENT = QUARTERLY_GROSS * usGap;

const deadlineOf = (payment: string): string =>
  solDeadline(us, payment).toISOString().slice(0, 10);

const paymentRows = (locale: Locale) =>
  PAYMENT_DATES.map((p) => {
    const dl = deadlineOf(p);
    return [
      formatDate(p, locale),
      usd(QUARTERLY_GROSS, locale),
      usd(QUARTERLY_GROSS * us.statutoryRate, locale),
      usd(QUARTERLY_GROSS * usTreaty, locale),
      usd(REFUND_PER_PAYMENT, locale),
      formatDate(dl, locale),
      dl < REVIEW_DATE
        ? locale === "fr"
          ? `Prescrit`
          : `Time-barred`
        : locale === "fr"
          ? `Ouvert`
          : `Open`,
    ];
  });

const stillOpen = PAYMENT_DATES.filter((p) => deadlineOf(p) >= REVIEW_DATE);
const openRefund = stillOpen.length * REFUND_PER_PAYMENT;
const alreadyLost = (PAYMENT_DATES.length - stillOpen.length) * REFUND_PER_PAYMENT;

/** Date at which the file is posted to the IRS after a clean start on `start`. */
const mailDateFrom = (start: string) => addDays(start, weeks(PREP_WEEKS) + POST_DAYS);

const START_NOW = REVIEW_DATE;
const MAIL_NOW = mailDateFrom(START_NOW);
const START_LATE = "2027-03-01";
const MAIL_LATE = mailDateFrom(START_LATE);
const START_VERY_LATE = "2027-06-01";
const MAIL_VERY_LATE = mailDateFrom(START_VERY_LATE);
/** Refiling after a rejection: wait for the notice (long case), then correct and post. */
const refileAfterReject = (mail: string) =>
  addDays(mail, weeks(IRS_WEEKS_LONG_MAX) + RESUBMIT_DAYS);

interface Scenario {
  label: { fr: string; en: string };
  filed: string;
}
const SCENARIOS: Scenario[] = [
  {
    label: { fr: `A. Dossier lancé aujourd'hui, accepté`, en: `A. Started today, accepted` },
    filed: MAIL_NOW,
  },
  {
    label: {
      fr: `B. Dossier lancé le 1er mars 2027, accepté`,
      en: `B. Started on 1 March 2027, accepted`,
    },
    filed: MAIL_LATE,
  },
  {
    label: {
      fr: `C. Dossier lancé aujourd'hui, rejeté une fois`,
      en: `C. Started today, rejected once`,
    },
    filed: refileAfterReject(MAIL_NOW),
  },
  {
    label: {
      fr: `D. Dossier lancé le 1er mars 2027, rejeté une fois`,
      en: `D. Started on 1 March 2027, rejected once`,
    },
    filed: refileAfterReject(MAIL_LATE),
  },
  {
    label: {
      fr: `E. Dossier lancé le 1er juin 2027, accepté`,
      en: `E. Started on 1 June 2027, accepted`,
    },
    filed: MAIL_VERY_LATE,
  },
];

interface Outcome {
  s: Scenario;
  lostCount: number;
  recovered: number; // EUR
  fee: number;
  net: number;
  lostVsA: number;
}
const outcomeOf = (s: Scenario): Outcome => {
  const open = stillOpen.filter((p) => deadlineOf(p) >= s.filed);
  const recovered = open.length * REFUND_PER_PAYMENT * FX;
  const fee = recovered > 0 ? computeCommission(recovered).fee : 0;
  return {
    s,
    lostCount: stillOpen.length - open.length,
    recovered,
    fee,
    net: recovered - fee,
    lostVsA: 0,
  };
};
const OUTCOMES = SCENARIOS.map(outcomeOf);
OUTCOMES.forEach((o) => {
  o.lostVsA = OUTCOMES[0].recovered - o.recovered;
});

const outcomeRows = (locale: Locale) =>
  OUTCOMES.map((o) => [
    o.s.label[locale],
    formatDate(o.s.filed, locale),
    String(o.lostCount),
    eur(o.recovered, locale),
    eur(o.net, locale),
    o.lostVsA > 0 ? eur(o.lostVsA, locale) : `—`,
  ]);

const FEE_FULL = computeCommission(openRefund).fee;
const FEE_FULL_AFTER_ITIN = Math.max(0, FEE_FULL - ITIN_FEE);
const LOSS_ONE_REJECT_NOW = OUTCOMES[2].lostVsA;
const LOSS_ONE_REJECT_LATE = OUTCOMES[3].lostVsA;

/** Small refund example for "when not to apply". */
const SMALL_ANNUAL_GROSS = 1_200;
const SMALL_REFUND = SMALL_ANNUAL_GROSS * usGap;
const SMALL_FEE = computeCommission(SMALL_REFUND).fee;

/** Week-by-week chronology of a clean file started on REVIEW_DATE. */
const timelineRows = (locale: Locale) => {
  const fr = locale === "fr";
  const w = (n: number) => formatDate(addDays(START_NOW, weeks(n)), locale);
  return [
    [
      fr ? `Semaine 0` : `Week 0`,
      w(0),
      fr
        ? `Diagnostic : besoin réel, courtier, 1042-S. Demande écrite des 1042-S au courtier.`
        : `Check: real need, broker, 1042-S. Written request for the 1042-S forms to the broker.`,
    ],
    [
      fr ? `Semaines 1 à ${PREP_WEEKS}` : `Weeks 1 to ${PREP_WEEKS}`,
      `${w(1)} → ${w(PREP_WEEKS)}`,
      fr
        ? `Pièces d'identité, certification éventuelle de la copie du passeport, W-7 et ${us.refundForm.fr} préparés, signatures.`
        : `ID documents, possible certification of the passport copy, W-7 and ${us.refundForm.en} prepared, signatures.`,
    ],
    [
      fr ? `Semaine ${PREP_WEEKS + 1}` : `Week ${PREP_WEEKS + 1}`,
      `${w(PREP_WEEKS + 1)} (${formatDate(MAIL_NOW, locale)})`,
      fr
        ? `Envoi par courrier suivi. La date d'envoi est celle que vous devez pouvoir prouver.`
        : `Tracked mail. The posting date is the one you must be able to prove.`,
    ],
    [
      fr
        ? `Semaines ${PREP_WEEKS + 1 + IRS_WEEKS_STANDARD} (cas général)`
        : `Week ${PREP_WEEKS + 1 + IRS_WEEKS_STANDARD} (general case)`,
      formatDate(addDays(MAIL_NOW, weeks(IRS_WEEKS_STANDARD)), locale),
      fr
        ? `Délai de ${IRS_WEEKS_STANDARD} semaines annoncé par l'IRS avant notification. Rare pour un dépôt depuis l'étranger.`
        : `The IRS's ${IRS_WEEKS_STANDARD}-week period before notification. Uncommon for a filing from abroad.`,
    ],
    [
      fr
        ? `Semaines ${PREP_WEEKS + 1 + IRS_WEEKS_LONG_MIN} à ${PREP_WEEKS + 1 + IRS_WEEKS_LONG_MAX}`
        : `Weeks ${PREP_WEEKS + 1 + IRS_WEEKS_LONG_MIN} to ${PREP_WEEKS + 1 + IRS_WEEKS_LONG_MAX}`,
      `${formatDate(addDays(MAIL_NOW, weeks(IRS_WEEKS_LONG_MIN)), locale)} → ${formatDate(addDays(MAIL_NOW, weeks(IRS_WEEKS_LONG_MAX)), locale)}`,
      fr
        ? `Fourchette de ${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines : dépôt depuis l'étranger, ou entre le 15 janvier et le 30 avril. C'est votre cas.`
        : `${IRS_WEEKS_LONG_MIN} to ${IRS_WEEKS_LONG_MAX} weeks: filing from abroad, or between 15 January and 30 April. This is your case.`,
    ],
    [
      fr ? `Après la notification` : `After the notice`,
      `${formatDate(addDays(MAIL_NOW, weeks(IRS_WEEKS_LONG_MAX) + IRS_DOCS_RETURN_DAYS), locale)} (${fr ? "au plus tard, pour les pièces" : "at the latest, for documents"})`,
      fr
        ? `Les originaux envoyés sont renvoyés à l'adresse du W-7. Au-delà de ${IRS_DOCS_RETURN_DAYS} jours sans retour, l'IRS invite à le contacter.`
        : `Original documents are returned to the address on the W-7. After ${IRS_DOCS_RETURN_DAYS} days without them, the IRS invites you to call.`,
    ],
  ];
};

/* ------------------------------------------------- internal article slugs */

const BUYING_GUIDE_SLUG = { fr: "guide-achat-itin-service", en: "buying-guide-itin-service" } as const;
const W8BEN_GUIDE_SLUG = { fr: "w-8ben-mode-demploi", en: "w-8ben-explained" } as const;
const FIRPTA_SLUG = { fr: "reit-americains-piege-firpta", en: "us-reits-firpta-trap" } as const;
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
const TRUE_COST_SLUG = {
  fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source",
  en: "true-cost-of-doing-nothing-withholding-tax",
} as const;

/* ================================================================== FR */

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `Un dossier d'ITIN prend en pratique **trois à quatre mois** entre la décision et le numéro : environ ${PREP_WEEKS} semaines de préparation, une semaine de courrier, puis ${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines d'instruction par l'IRS pour un dépôt depuis la France (${IRS_WEEKS_STANDARD} semaines dans le cas général, selon les instructions du formulaire W-7). Un rejet ajoute de douze à quatorze semaines. Or la prescription américaine, ${us.sol.years} ans dans notre fiche pays, continue de courir : sur l'exemple chiffré ci-dessous, un seul rejet fait perdre ${eur(LOSS_ONE_REJECT_NOW, "fr")} de remboursement si l'on part aujourd'hui, et ${eur(LOSS_ONE_REJECT_LATE, "fr")} cumulés avec un départ en mars. Notre service ITIN coûte ${eur(ITIN_FEE, "fr")}, déduits de la commission si vous nous confiez ensuite la récupération. Et la première vérification, gratuite, porte sur ce qui bloque le plus souvent : un formulaire 1042-S à votre nom.`,
  },
  {
    type: "p",
    text: `Vous avez décidé, ou on vous a conseillé, de demander un ITIN pour réclamer des retenues américaines trop élevées. Vous avez lu que l'IRS met « sept semaines ». Personne ne vous a dit ce qui se passe si le dossier revient, ni que votre plus ancien dividende peut se prescrire pendant que vous attendez. C'est ce décalage entre le calendrier officiel et le calendrier réel qui coûte de l'argent, bien plus que les ${eur(ITIN_FEE, "fr")} du dossier.`,
  },
  {
    type: "p",
    text: `Prenons un cas type, composé pour l'illustration, qui ne décrit aucun client réel. Marc détient des actions américaines depuis plusieurs années chez un courtier étranger. Son W-8BEN n'a jamais été pris en compte : ses dividendes ont été prélevés à ${pct(us.statutoryRate, "fr")} au lieu de ${pct(usTreaty, "fr")}. Il apprend en décembre que son courtier ne corrigera plus rien et que le seul recours est une déclaration américaine, donc un ITIN. Il se dit qu'il a le temps : le délai est de trois ans. Il lui reste pourtant moins de temps qu'il ne le croit, parce que la procédure se déroule en plusieurs étapes dont une seule dépend de lui.`,
  },
  {
    type: "p",
    text: `Cet article ne vous explique pas comment choisir un prestataire : [le guide d'achat de l'ITIN](${articleHref("fr", BUYING_GUIDE_SLUG.fr)}) le fait déjà. Il déroule le calendrier semaine après semaine, chiffre le coût d'un retard et d'un rejet, liste les motifs de refus que l'IRS documente, et dit quand il vaut mieux ne rien demander. Les règles américaines citées ont été relues sur irs.gov le ${formatDate(REVIEW_DATE, "fr")} ; ce que nous n'avons pas pu confirmer est signalé « à vérifier ».`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Exemples illustratifs, pas un conseil personnalisé`,
    text: `FiscalPlace est un service de démarches administratives et fiscales. Nous ne sommes ni conseil fiscal réglementé ni agent d'acceptation de l'IRS, et nous ne prétendons à aucun agrément américain. Les montants ci-dessous reposent sur des hypothèses que nous précisons (dividendes, dates, parité 1 dollar = 1 euro) et ne garantissent aucun remboursement.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Combien de temps prend réellement un dossier d'ITIN, semaine après semaine ?` },
  {
    type: "p",
    text: `Le chiffre qui circule, sept semaines, ne mesure qu'une étape : l'instruction par l'IRS. Le tableau suivant reconstitue la chronologie complète d'un dossier lancé le ${formatDate(START_NOW, "fr")}, sans incident. Les dates sont calculées à partir des durées annoncées par l'IRS ; les durées de préparation et de courrier sont nos hypothèses de travail.`,
  },
  {
    type: "table",
    caption: `Chronologie indicative d'un dossier lancé le ${formatDate(START_NOW, "fr")} (instructions du formulaire W-7, consultées le ${formatDate(REVIEW_DATE, "fr")})`,
    headers: [`Étape`, `Date`, `Ce qui se passe`],
    rows: timelineRows("fr"),
  },
  {
    type: "p",
    text: `Deux enseignements. D'abord, pour un résident de France, la fourchette pertinente est celle de ${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines, pas celle de ${IRS_WEEKS_STANDARD} : les [instructions officielles](${IRS_W7_INSTRUCTIONS_URL}) l'appliquent aux dépôts depuis l'étranger et à la période du 15 janvier au 30 avril, qui est aussi celle où la charge de l'IRS est la plus forte. Ensuite, ces délais sont annoncés, jamais garantis. Aucun prestataire ne peut les raccourcir : la seule marge de manœuvre se trouve avant l'envoi. Notre traitement prioritaire à ${eur(PRIORITY_FEE, "fr")} par dossier accélère notre propre préparation, pas l'instruction de l'IRS.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Le passeport voyage, lui aussi`,
    text: `Si vous envoyez l'original, il est absent pendant toute l'instruction. L'IRS précise que les pièces sont renvoyées à l'adresse du W-7 et invite à le contacter passé ${IRS_DOCS_RETURN_DAYS} jours sans retour. Une copie certifiée par l'autorité qui a délivré le passeport est acceptée sur [la page de l'IRS consacrée aux demandes depuis l'étranger](${IRS_FROM_ABROAD_URL}) ; le [guide d'achat](${articleHref("fr", BUYING_GUIDE_SLUG.fr)}) compare les trois voies. Ne programmez pas de voyage hors de l'Union dans les quatre mois qui suivent l'envoi.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Que se passe-t-il entre le W-7 et la déclaration 1040-NR ?` },
  {
    type: "p",
    text: `Le W-7 n'est pas un dossier autonome. Selon les instructions de l'IRS, on le joint à l'avant de la déclaration de revenus, ici le ${us.refundForm.fr}, déposée au plus tard à la date d'échéance de cette déclaration. L'IRS attribue le numéro, puis traite la déclaration qui l'utilise. Concrètement, la déclaration et la demande de numéro partent ensemble. Vous n'attendez donc pas l'ITIN pour déposer : vous déposez pour l'obtenir. Cette mécanique a trois conséquences pratiques.`,
  },
  {
    type: "ol",
    items: [
      `**La date qui compte est celle de l'envoi, pas celle de l'ITIN.** En principe, le dépôt date du moment où la déclaration, W-7 joint, parvient à l'IRS. Les trois mois d'attente après l'envoi ne consomment donc pas votre prescription. C'est la préparation qui la consomme. Ce principe est cohérent avec les instructions mais nous ne l'avons pas trouvé formulé ainsi pour votre cas : à vérifier auprès de l'IRS ou d'un professionnel américain avant de vous y fier à quelques jours d'une échéance.`,
      `**Le dépôt électronique est impossible la première année.** Les instructions du W-7 interdisent de déposer par voie électronique une déclaration avec un ITIN dans l'année civile d'attribution. Votre première déclaration est donc un dossier papier, et chaque année réclamée est une déclaration distincte, avec ses propres justificatifs.`,
      `**Les justificatifs de retenue se joignent à la déclaration.** Les [instructions du ${us.refundForm.fr}](${IRS_1040NR_INSTRUCTIONS_URL}) demandent d'attacher une preuve acceptable de la retenue. Pour des dividendes, cette preuve est le formulaire 1042-S, voir plus bas. Sans lui, la déclaration part sans objet.`,
    ],
  },
  {
    type: "p",
    text: `Après l'attribution du numéro, il reste le traitement de la déclaration elle-même. Il s'ajoute à l'instruction de l'ITIN, ne fait l'objet d'aucun engagement de délai que nous ayons pu confirmer, et se compte en mois. Les modalités de versement d'un remboursement à un non-résident sans compte américain évoluent : à vérifier au moment du dépôt. Pour la vue d'ensemble des étapes d'une récupération, voyez [notre service de récupération](${href("fr", "serviceRecovery")}) et [le fichier États-Unis](${countryHref("fr", us.slug.fr)}).`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Le délai de prescription américain peut-il expirer pendant la démarche ?` },
  {
    type: "p",
    text: `Oui, et c'est le risque le plus coûteux du dossier. Notre fiche pays retient pour les États-Unis ${us.sol.years} ans à compter du prélèvement (règle simplifiée, calcul exact fonction de la date de dépôt : à vérifier pour votre cas). Chaque dividende a donc sa propre échéance, qui tombe un jour précis, et le plus ancien disparaît le premier. Voici un investisseur type : des dividendes de ${usd(QUARTERLY_GROSS, "fr")} bruts par trimestre depuis fin 2023, prélevés à ${pct(us.statutoryRate, "fr")}, alors que le taux conventionnel est de ${pct(usTreaty, "fr")}. Chaque trimestre laisse donc ${usd(REFUND_PER_PAYMENT, "fr")} à réclamer. Dates de versement et dividendes sont des hypothèses.`,
  },
  {
    type: "table",
    caption: `Dividendes américains d'un investisseur type (hypothèses) : retenue, trop-perçu et échéance de prescription au ${formatDate(REVIEW_DATE, "fr")}`,
    headers: [
      `Versement`,
      `Dividende brut`,
      `Retenue à ${pct(us.statutoryRate, "fr")}`,
      `Retenue conventionnelle`,
      `Trop-perçu`,
      `Échéance`,
      `Situation`,
    ],
    rows: paymentRows("fr"),
  },
  {
    type: "p",
    text: `Au ${formatDate(REVIEW_DATE, "fr")}, le premier dividende du tableau est déjà prescrit de quelques jours : ${usd(alreadyLost, "fr")} de trop-perçu sont perdus définitivement, quoi que l'on fasse. Il reste ${stillOpen.length} versements ouverts, soit ${usd(openRefund, "fr")} de trop-perçu. Mais ils ne restent pas ouverts longtemps : le suivant, celui de mars 2024, expire le ${formatDate(deadlineOf(PAYMENT_DATES[1]), "fr")}. Vous pouvez calculer vos propres échéances avec le [calculateur de délais](${href("fr", "solCalculator")}).`,
  },
  {
    type: "p",
    text: `Voyons ce que valent cinq calendriers. On suppose un dossier envoyé ${PREP_WEEKS} semaines et ${POST_DAYS} jours après son lancement, un rejet unique pour les scénarios C et D, avec ${IRS_WEEKS_LONG_MAX} semaines d'attente avant la notification et ${RESUBMIT_DAYS} jours pour corriger et renvoyer. On compte comme perdu tout dividende dont l'échéance est antérieure à la date d'envoi. Les montants sont convertis en posant 1 dollar = 1 euro, et la commission est celle de notre grille, au succès, appliquée au trop-perçu récupéré.`,
  },
  {
    type: "table",
    caption: `Effet du calendrier sur le remboursement de l'investisseur type (hypothèses ci-dessus)`,
    headers: [
      `Scénario`,
      `Date d'envoi`,
      `Versements perdus`,
      `Trop-perçu récupérable`,
      `Net après commission`,
      `Perdu par rapport à A`,
    ],
    rows: outcomeRows("fr"),
  },
  {
    type: "p",
    text: `Le message du tableau est brutal : ce n'est pas le prix du dossier qui compte, c'est le mois de départ. Un rejet unique coûte ${eur(LOSS_ONE_REJECT_NOW, "fr")} si l'on part aujourd'hui, et ${eur(LOSS_ONE_REJECT_LATE, "fr")} cumulés avec un départ le 1er mars, soit plus de ${Math.floor(LOSS_ONE_REJECT_LATE / ITIN_FEE)} fois le prix de l'ITIN. En visant la totalité du trop-perçu ouvert, notre commission serait de ${eur(FEE_FULL, "fr")} (${eur(FEE_FULL_AFTER_ITIN, "fr")} une fois les ${eur(ITIN_FEE, "fr")} de l'ITIN déduits), pour ${eur(openRefund - FEE_FULL, "fr")} nets. Chaque trimestre qui s'échappe retire environ ${eur(REFUND_PER_PAYMENT, "fr")} bruts. Le [vrai coût de ne rien faire](${articleHref("fr", TRUE_COST_SLUG.fr)}) détaille ce mécanisme sur d'autres pays.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Et si le dossier est rejeté ?`,
    text: `Nous n'avons pas trouvé sur irs.gov de règle précise sur la date de dépôt d'une déclaration renvoyée avec un W-7 rejeté. En pratique, comptez que votre dossier redémarre à zéro à la date du renvoi. C'est l'hypothèse prudente retenue dans les scénarios C et D, et elle est « à vérifier » : un professionnel américain peut défendre une position plus favorable, mais ne bâtissez pas votre calendrier dessus. Si vous manquez l'échéance malgré tout, [l'article sur la prescription dépassée](${articleHref("fr", MISSED_DEADLINE_SLUG.fr)}) explique ce qui reste possible.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quels sont les motifs de rejet les plus fréquents d'un W-7 ?` },
  {
    type: "p",
    text: `L'IRS ne publie pas de statistiques de rejet par motif, et nous n'en inventerons pas. Les instructions du W-7 listent en revanche, ici et là, des causes précises de refus ou de retard. Voici celles que nous avons relevées, avec leur source et le moyen de les éviter. Aucun ordre de fréquence n'est sous-entendu.`,
  },
  {
    type: "table",
    caption: `Motifs documentés de rejet ou de retard d'une demande d'ITIN (instructions du formulaire W-7 et pages de l'IRS, consultées le ${formatDate(REVIEW_DATE, "fr")})`,
    headers: [`Motif`, `Ce que dit l'IRS`, `Comment l'éviter`],
    rows: [
      [
        `Pas de déclaration ni d'exception`,
        `Le W-7 se joint à une déclaration, sauf cinq exceptions : sans l'un ou l'autre, pas d'ITIN`,
        `Préparer le ${us.refundForm.fr} avec les 1042-S avant d'envoyer, ou justifier l'exception avec la pièce exigée`,
      ],
      [
        `Pièce d'identité expirée`,
        `Les documents doivent être en cours de validité au moment du dépôt`,
        `Contrôler la date d'expiration du passeport avant toute chose ; renouveler avant de postuler`,
      ],
      [
        `Copie non certifiée`,
        `Seuls l'original ou une copie certifiée par l'autorité émettrice sont acceptés`,
        `Faire certifier la copie par l'autorité qui a délivré le document, ou passer par un agent certificateur`,
      ],
      [
        `Pièce floue ou abîmée`,
        `Un document peu lisible ou comportant des défauts est susceptible d'être jugé non valable`,
        `Envoyer une copie nette, intégrale, recto et verso si nécessaire`,
      ],
      [
        `Données incohérentes`,
        `Nom, date de naissance et nationalité doivent correspondre entre les pièces et les lignes 1a, 1b, 4 et 6a du W-7`,
        `Reporter le nom exactement comme sur le passeport, sans abréviation ni ordre inversé`,
      ],
      [
        `Rubriques laissées vides`,
        `Écrire « N/A » plutôt que laisser une rubrique blanche`,
        `Relire le W-7 ligne par ligne avant signature`,
      ],
      [
        `Adresse inadaptée`,
        `Une boîte postale ou une adresse « c/o » en ligne 2 peut causer un rejet quand seul le pays figure en ligne 3`,
        `Indiquer une adresse postale complète, avec ville et code postal, dans les lignes prévues`,
      ],
      [
        `Procuration non traduite`,
        `Une procuration non rédigée en anglais n'est pas valable sans traduction certifiée`,
        `Joindre une traduction certifiée si un mandataire signe ou reçoit le courrier`,
      ],
      [
        `Passeport sans date d'entrée`,
        `La page des demandes depuis l'étranger indique qu'un passeport sans date d'entrée n'est plus accepté (le contexte exact, notamment pour les personnes à charge, est à vérifier)`,
        `Lire cette page avant l'envoi et demander confirmation si vous êtes dans ce cas`,
      ],
      [
        `Exception 1(a) sans justificatif (depuis le 1er juin 2026)`,
        `Les agents certificateurs doivent joindre l'extrait du contrat de société quand le client invoque l'exception 1(a)`,
        `Concerne les associés de sociétés de personnes ; hors du champ d'un simple remboursement de dividendes`,
      ],
    ],
  },
  {
    type: "p",
    text: `Aucun de ces motifs n'est exotique. Presque tous relèvent d'une relecture soigneuse, et c'est pourquoi les rejets sont le plus souvent évitables. Ce sont les erreurs « d'une seule ligne » qui coûtent trois mois. L'article sur [les sept raisons de rejet d'une demande de remboursement](${articleHref("fr", REJECTION_SLUG.fr)}) traite l'autre moitié du sujet : les rejets de la déclaration elle-même, une fois l'ITIN en poche.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Combien coûte un rejet, en semaines et en euros ?` },
  {
    type: "p",
    text: `Un rejet coûte trois choses : du temps, de la prescription et parfois des honoraires. Le temps d'abord. Après un refus, vous recevez un courrier, vous corrigez, vous renvoyez, et l'IRS reprend l'instruction à son début. Dans notre hypothèse, l'attente avant la notification (${IRS_WEEKS_LONG_MAX} semaines au plus) puis ${RESUBMIT_DAYS} jours de correction et de courrier donnent environ ${Math.round((weeks(IRS_WEEKS_LONG_MAX) + RESUBMIT_DAYS) / 7)} semaines supplémentaires, avec une fourchette réaliste de douze à quatorze semaines selon la rapidité de la notification.`,
  },
  {
    type: "table",
    caption: `Ce que coûte un rejet unique, pour l'investisseur type (hypothèses ci-dessus)`,
    headers: [`Poste`, `Dossier lancé aujourd'hui`, `Dossier lancé le 1er mars 2027`],
    rows: [
      [
        `Semaines ajoutées`,
        `Environ ${Math.round((weeks(IRS_WEEKS_LONG_MAX) + RESUBMIT_DAYS) / 7)}`,
        `Environ ${Math.round((weeks(IRS_WEEKS_LONG_MAX) + RESUBMIT_DAYS) / 7)}`,
      ],
      [
        `Nouvelle date d'envoi`,
        formatDate(OUTCOMES[2].s.filed, "fr"),
        formatDate(OUTCOMES[3].s.filed, "fr"),
      ],
      [
        `Versements qui se prescrivent entre-temps`,
        String(OUTCOMES[2].lostCount),
        String(OUTCOMES[3].lostCount),
      ],
      [
        `Trop-perçu perdu (par rapport au scénario A)`,
        eur(LOSS_ONE_REJECT_NOW, "fr"),
        eur(LOSS_ONE_REJECT_LATE, "fr"),
      ],
      [
        `Prix de l'ITIN chez nous`,
        `${eur(ITIN_FEE, "fr")} (déduits de la commission en cas de récupération)`,
        `${eur(ITIN_FEE, "fr")} (idem)`,
      ],
    ],
  },
  {
    type: "p",
    text: `La conclusion pratique est contre-intuitive : sur ces dossiers, la meilleure assurance n'est pas un prestataire moins cher, c'est un envoi plus tôt et une relecture plus stricte. Demandez à tout prestataire, nous compris, ce qu'il fait des honoraires en cas de rejet, qui prépare la correction, et dans quel délai. Chez nous, le diagnostic gratuit calcule vos échéances avant toute commande, et le dossier est relu avant l'envoi. Nous ne pouvons pas, en revanche, promettre l'acceptation : la décision est celle de l'IRS.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Pourquoi le formulaire 1042-S manquant est-il le vrai piège ?` },
  {
    type: "p",
    text: `Parce qu'il se découvre tard, et qu'il ne dépend ni de vous ni de l'IRS. Le formulaire 1042-S est l'attestation annuelle de revenus et de retenue établie par l'intermédiaire qui a payé le dividende. La déclaration ${us.refundForm.fr} réclame une preuve de la retenue (voir les [instructions](${IRS_1040NR_INSTRUCTIONS_URL})), et pour un dividende, c'est ce document. Or beaucoup d'investisseurs européens n'en ont jamais reçu à leur nom : certains courtiers déclarent leurs clients à l'IRS de façon groupée, par compte omnibus, et ne délivrent aucun 1042-S individuel. Ce point relève des pratiques de chaque courtier ; nous ne l'affirmons pas pour un courtier particulier et il est à vérifier auprès du vôtre.`,
  },
  {
    type: "p",
    text: `Les conséquences se cumulent. Sans 1042-S, une déclaration ${us.refundForm.fr} a peu de chances d'aboutir, et l'ITIN, obtenu pour elle, ne sert plus à rien : vous avez dépensé du temps et ${eur(ITIN_FEE, "fr")} pour un numéro sans emploi. Pire, la demande au courtier peut elle-même prendre des semaines. C'est la raison pour laquelle notre première question, gratuite, est « pouvez-vous obtenir un 1042-S à votre nom pour chaque année concernée ? », avant même le W-7. Un courtier qui répond non ferme souvent la voie ITIN ; il faut alors regarder si le courtier peut encore régulariser ou si le dossier doit être abandonné, comme nous l'expliquons dans [la comparaison réduction à la source ou remboursement](${articleHref("fr", RELIEF_VS_REFUND_SLUG.fr)}).`,
  },
  {
    type: "ul",
    items: [
      `**Écrivez au courtier maintenant**, avant toute démarche d'ITIN, pour demander un 1042-S par année et par compte.`,
      `**Gardez la réponse écrite** : elle prouve ce que vous avez demandé et à quelle date, utile si la prescription vous menace.`,
      `**Conservez aussi vos relevés** de dividendes bruts et de retenue : ils ne remplacent pas le 1042-S, mais ils servent à recouper.`,
      `**Ne payez pas un prestataire** qui ne pose pas cette question avant de commander.`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Qu'est-ce qui change en 2026 pour les demandes d'ITIN ?` },
  {
    type: "p",
    text: `Deux séries d'évolutions méritent d'être connues, surtout si vous envisagez de passer par un agent certificateur (CAA). Elles figurent sur [la page de l'IRS consacrée au programme des agents d'acceptation](${IRS_AGENT_PROGRAM_URL}), mise à jour le 30 avril 2026.`,
  },
  {
    type: "table",
    caption: `Évolutions 2026 du programme d'agents d'acceptation de l'IRS (page de l'IRS mise à jour le 30 avril 2026, consultée le ${formatDate(REVIEW_DATE, "fr")})`,
    headers: [`Évolution`, `Ce que dit l'IRS`, `Effet pour un investisseur résidant en France`],
    rows: [
      [
        `Entretien en face à face`,
        `Les agents d'acceptation et agents certificateurs doivent mener un entretien avec chaque demandeur ; la visioconférence est admise pour l'entretien seulement`,
        `Une démarche à distance reste possible avec un CAA, mais il doit avoir sous les yeux l'original ou la copie certifiée`,
      ],
      [
        `Pièces authentifiables par un CAA`,
        `Un CAA peut authentifier tous les documents d'identité du demandeur principal et du conjoint, hors cartes militaires étrangères`,
        `Votre passeport original peut être contrôlé puis vous être rendu aussitôt, sans voyage vers les États-Unis`,
      ],
      [
        `Formulaire W-7 (COA)`,
        `Le CAA doit joindre un W-7 (COA) à chaque demande ; la version d'août 2025 a retiré les champs relatifs à la société de personnes`,
        `Une pièce de plus au dossier : elle est remplie par l'agent, pas par vous`,
      ],
      [
        `Exception 1(a), depuis le 1er juin 2026`,
        `Le CAA doit joindre l'extrait du contrat de société quand le client invoque l'exception 1(a)`,
        `Ne concerne pas un remboursement de dividendes de portefeuille`,
      ],
      [
        `Instruction des agréments`,
        `Le traitement électronique des demandes d'agrément de CAA passe de 120 à 60 jours`,
        `Plus de CAA agréés à terme, sans effet sur le délai de votre propre demande d'ITIN`,
      ],
    ],
  },
  {
    type: "p",
    text: `Retenez surtout ceci : ces changements concernent les agents et leur façon de travailler, pas les délais d'instruction de votre dossier. Ils rendent la voie « agent certificateur » plus encadrée, donc plus lente à organiser mais plus sûre pour votre passeport. Par ailleurs, la page de l'IRS consacrée aux demandes depuis l'étranger, mise à jour le 22 mai 2026, rappelle les options (courrier avec pièces certifiées, agent certificateur, ou rendez-vous dans un centre d'accueil, ce dernier cas seulement aux États-Unis). Ces textes évoluent : relisez-les le jour de votre envoi.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Nous ne sommes pas agent d'acceptation de l'IRS`,
    text: `FiscalPlace prépare votre dossier, contrôle les pièces et coordonne la déclaration. Nous n'authentifions pas votre passeport au nom de l'IRS et nous ne sommes pas agréés par elle. Si vous choisissez la voie de l'agent certificateur, c'est un tiers agréé qui effectue cette étape, à ses propres honoraires.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Un ITIN expire-t-il, et comment le renouveler ?` },
  {
    type: "p",
    text: `Oui. Selon les instructions du W-7, un ITIN qui n'apparaît sur aucune déclaration fédérale pendant ${ITIN_UNUSED_YEARS} années fiscales consécutives expire le 31 décembre de la troisième année. L'IRS prévoit aussi que les ITIN délivrés avant 2013 et jamais renouvelés doivent l'être avec la déclaration qui les utilise. Pour un investisseur qui réclame plusieurs années de retenues, la conséquence est simple : en déposant une déclaration par année réclamée, vous maintenez le numéro actif. Un numéro obtenu pour un remboursement ponctuel, puis oublié, expirera sans dommage.`,
  },
  {
    type: "ul",
    items: [
      `**Le renouvellement se fait avec un nouveau W-7**, en cochant la case de renouvellement dans le cadre « type de demande », avec la mention « Oui » en ligne 6e et l'ITIN et le nom d'origine en ligne 6f.`,
      `**Il s'accompagne en principe d'une déclaration américaine** qui utilise le numéro, sauf exception.`,
      `**Un ITIN qui ne sert que sur des formulaires d'information** n'a pas à être renouvelé pour l'instant, selon les instructions.`,
      `**Si vous avez perdu votre numéro**, retrouvez-le dans les courriers de l'IRS, ou dans les justificatifs de votre ancienne déclaration, avant de redemander : un doublon est refusé.`,
    ],
  },
  {
    type: "p",
    text: `Cas fréquent : vous avez obtenu un ITIN il y a quatre ans, pour une vente de bien, et vous voulez maintenant réclamer des dividendes. S'il n'a figuré sur aucune déclaration depuis, il est probablement expiré. La démarche est un renouvellement, pas une création ; elle exige la même rigueur et suit le même calendrier de ${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Quand ne faut-il pas demander d'ITIN ?` },
  {
    type: "p",
    text: `Nous vendons ce service, et nous le déconseillons dans plusieurs cas. Un ITIN ne se justifie que si trois conditions sont réunies : un trop-perçu réel, un courtier qui ne corrige plus, et un 1042-S à votre nom. Dès qu'une manque, passez votre chemin.`,
  },
  {
    type: "table",
    caption: `Situations où l'ITIN est inutile ou disproportionné`,
    headers: [`Situation`, `Pourquoi s'abstenir`, `Alternative`],
    rows: [
      [
        `Retenue au bon taux : votre W-8BEN est valide`,
        `Il n'y a rien à réclamer ; pour des actions cotées, le numéro fiscal français suffit sur le W-8BEN`,
        `[Vérifier votre W-8BEN](${href("fr", "w8benChecker")}) ; lire le [mode d'emploi](${articleHref("fr", W8BEN_GUIDE_SLUG.fr)})`,
      ],
      [
        `Retenue de l'année en cours, courtier joignable`,
        `Le courtier peut souvent corriger lui-même, sans passer par l'IRS`,
        `Demander la régularisation avant la clôture de ses déclarations`,
      ],
      [
        `Aucun 1042-S à votre nom, pour aucune année`,
        `La déclaration ne peut pas être étayée ; l'ITIN ne servirait à rien`,
        `Exiger le 1042-S ; à défaut, étudier d'autres voies avec un professionnel américain`,
      ],
      [
        `Trop-perçu de ${eur(SMALL_REFUND, "fr")}, soit ${usd(SMALL_ANNUAL_GROSS, "fr")} de dividendes bruts sur un an`,
        `Notre commission serait de ${eur(SMALL_FEE, "fr")} : le gain net, après ${eur(ITIN_FEE, "fr")} d'ITIN, est mince ou nul`,
        `Laisser faire, ou faire soi-même si le temps le permet`,
      ],
      [
        `REIT, société de personnes cotée ou immobilier américain`,
        `La retenue obéit à d'autres règles ([piège FIRPTA](${articleHref("fr", FIRPTA_SLUG.fr)})) et le dossier dépasse notre périmètre`,
        `Un fiscaliste américain (CPA ou Enrolled Agent)`,
      ],
      [
        `Dividendes d'ETF domiciliés en Irlande`,
        `La retenue américaine s'applique à l'intérieur du fonds, pas à votre niveau`,
        `Rien à réclamer à titre individuel`,
      ],
      [
        `Tout dividende déjà prescrit`,
        `Le délai ne se rattrape pas`,
        `Concentrer l'effort sur les années encore ouvertes`,
      ],
    ],
  },
  {
    type: "p",
    text: `Notre rôle consiste aussi à dire cela. Si l'ITIN ne se justifie pas, vous recevrez la réponse par écrit, sans facture. Le [guide d'achat](${articleHref("fr", BUYING_GUIDE_SLUG.fr)}) détaille les alternatives ; [notre service ITIN](${href("fr", "serviceItin")}) fixe son prix à ${eur(ITIN_FEE, "fr")}, et la [grille complète](${href("fr", "pricing")}) est publique.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Questions fréquentes sur le calendrier et les rejets d'un ITIN` },
  {
    type: "faq",
    items: [
      {
        question: `Combien de temps faut-il pour obtenir un ITIN depuis la France ?`,
        answer: `L'IRS annonce ${IRS_WEEKS_STANDARD} semaines dans le cas général et ${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines pour un dépôt depuis l'étranger ou entre le 15 janvier et le 30 avril. Avec la préparation et le courrier, comptez trois à quatre mois entre la décision et le numéro. Ces délais ne sont pas garantis.`,
      },
      {
        question: `L'attente de l'ITIN fait-elle courir la prescription ?`,
        answer: `En principe, la déclaration est déposée avec le W-7 joint : la date qui compte est celle de l'envoi, pas celle de l'attribution du numéro. C'est la préparation qui consomme votre délai. Ce point est à vérifier pour votre dossier, notamment si le W-7 est rejeté.`,
      },
      {
        question: `Que se passe-t-il si mon W-7 est rejeté ?`,
        answer: `Vous recevez un courrier de l'IRS, vous corrigez et vous renvoyez, et l'instruction repart. Dans l'exemple de cet article, un seul rejet fait perdre ${eur(LOSS_ONE_REJECT_NOW, "fr")} de remboursement si l'on part aujourd'hui, ${eur(LOSS_ONE_REJECT_LATE, "fr")} cumulés avec un départ en mars. Relisez donc le dossier avant l'envoi.`,
      },
      {
        question: `Quels sont les motifs de rejet les plus fréquents ?`,
        answer: `L'IRS ne publie pas de classement. Ses instructions citent notamment une pièce expirée, une copie non certifiée, des données qui ne correspondent pas entre les pièces et le W-7, des rubriques laissées vides, une adresse inadaptée, et l'absence de déclaration ou d'exception.`,
      },
      {
        question: `Mon courtier ne me donne pas de 1042-S. Puis-je quand même demander un ITIN ?`,
        answer: `Vous pouvez, mais ce n'est probablement pas utile : la déclaration ${us.refundForm.fr} exige une preuve de la retenue. Écrivez au courtier, gardez sa réponse, et ne commandez pas d'ITIN avant d'avoir clarifié ce point.`,
      },
      {
        question: `Mon ITIN a plus de trois ans : est-il toujours valable ?`,
        answer: `Pas forcément. Il expire s'il n'a figuré sur aucune déclaration fédérale pendant ${ITIN_UNUSED_YEARS} années fiscales consécutives. Il se renouvelle avec un nouveau W-7, en cochant la case de renouvellement.`,
      },
      {
        question: `Un agent certificateur est-il plus rapide ?`,
        answer: `Pas pour l'instruction de l'IRS. Il évite en revanche d'envoyer l'original du passeport : il le contrôle puis vous le rend. Le programme a été modifié le 30 avril 2026 (entretien avec chaque demandeur, W-7 (COA), pièces authentifiables). Nous ne sommes pas agent d'acceptation.`,
      },
      {
        question: `Puis-je déposer ma déclaration en ligne avec mon nouvel ITIN ?`,
        answer: `Pas dans l'année civile de son attribution : le dépôt électronique avec un ITIN n'est pas possible avant l'année suivante, selon les instructions du W-7. La première déclaration est donc un dossier papier.`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Ce qu'il faut retenir : le calendrier avant le prix` },
  {
    type: "p",
    text: `**Récapitulatif.** Un ITIN demande de trois à quatre mois entre la décision et le numéro : ${PREP_WEEKS} semaines de préparation, une semaine de courrier, ${IRS_WEEKS_LONG_MIN} à ${IRS_WEEKS_LONG_MAX} semaines pour l'IRS. Un rejet ajoute douze à quatorze semaines. Pendant ce temps, la prescription de ${us.sol.years} ans continue pour chaque dividende. Sur l'exemple chiffré, la différence entre partir aujourd'hui et partir en mars, avec un rejet, représente plusieurs centaines d'euros, plus que le prix du dossier.`,
  },
  {
    type: "p",
    text: `**Recommandation.** Vérifiez d'abord que vous pouvez obtenir un 1042-S à votre nom, puis calculez la date limite de votre plus ancien dividende avec le [calculateur](${href("fr", "solCalculator")}) et estimez votre trop-perçu avec le [simulateur](${href("fr", "simulator")}). Si les trois conditions sont réunies, lancez le dossier sans attendre et faites-le relire avant l'envoi. Sinon, ne demandez rien.`,
  },
  {
    type: "p",
    text: `**Risques et limites.** Les délais de l'IRS sont annoncés, pas garantis. Nous n'avons pas pu confirmer la date de dépôt en cas de rejet du W-7, ni le délai exact de réclamation d'une retenue : ces points sont à vérifier. Les exemples reposent sur des hypothèses illustratives. FiscalPlace n'est ni agent d'acceptation de l'IRS ni conseil fiscal réglementé.`,
  },
  {
    type: "p",
    text: `**Prochaine étape.** Pour le prix et les alternatives, lisez le [guide d'achat de l'ITIN](${articleHref("fr", BUYING_GUIDE_SLUG.fr)}). Pour une réponse sur votre cas, demandez le diagnostic gratuit : il porte sur le besoin réel, le 1042-S et vos échéances, et se conclut par un écrit, y compris quand il dit « ne demandez rien ».`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculer la date limite de mes dividendes américains`,
    note: `Gratuit, sans engagement. Résultat indicatif, à confirmer sur votre dossier.`,
  },
];

/* ================================================================== EN */

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In brief`,
    text: `An ITIN file takes **three to four months** in practice from decision to number: about ${PREP_WEEKS} weeks of preparation, a week in the post, then ${IRS_WEEKS_LONG_MIN} to ${IRS_WEEKS_LONG_MAX} weeks of IRS processing for a filing from France (${IRS_WEEKS_STANDARD} weeks in the general case, per the Form W-7 instructions). One rejection adds twelve to fourteen weeks. Meanwhile the US limitation period, ${us.sol.years} years in our country file, keeps running: in the worked example below, a single rejection costs ${eur(LOSS_ONE_REJECT_NOW, "en")} of refund if you start today, and ${eur(LOSS_ONE_REJECT_LATE, "en")} combined with a March start. Our ITIN service costs ${eur(ITIN_FEE, "en")}, deducted from the commission if you then hand us the recovery. And our first, free check covers what blocks files most often: a Form 1042-S in your name.`,
  },
  {
    type: "p",
    text: `You have decided, or been told, to apply for an ITIN to claim back excessive US withholding. You have read that the IRS takes "seven weeks". Nobody has told you what happens if the file comes back, or that your oldest dividend may become time-barred while you wait. That gap between the official calendar and the real one costs money, far more than the ${eur(ITIN_FEE, "en")} for the file.`,
  },
  {
    type: "p",
    text: `Take a typical case, composed for illustration and describing no real client. Marc has held US shares for several years with a foreign broker. His W-8BEN was never taken into account: his dividends were withheld at ${pct(us.statutoryRate, "en")} instead of ${pct(usTreaty, "en")}. In December he learns that his broker will correct nothing more and that the only remedy is a US return, hence an ITIN. He tells himself he has time: the period is three years. He has less than he thinks, because the procedure unfolds in several stages, only one of which is in his hands.`,
  },
  {
    type: "p",
    text: `This article does not explain how to pick a provider: [the ITIN buying guide](${articleHref("en", BUYING_GUIDE_SLUG.en)}) already does. It walks through the calendar week by week, puts a price on delay and rejection, lists the refusal grounds the IRS documents, and says when you are better off asking for nothing. The US rules cited were re-read on irs.gov on ${formatDate(REVIEW_DATE, "en")}; whatever we could not confirm is marked "to be verified".`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Illustrative examples, not personalised advice`,
    text: `FiscalPlace is an administrative and tax-paperwork service. We are neither a regulated tax adviser nor an IRS acceptance agent, and we claim no US accreditation. The amounts below rest on assumptions we spell out (dividends, dates, 1 dollar = 1 euro) and guarantee no refund.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `How long does an ITIN file really take, week by week?` },
  {
    type: "p",
    text: `The figure that circulates, seven weeks, measures one stage only: IRS processing. The table below rebuilds the whole chronology of a file started on ${formatDate(START_NOW, "en")}, with no hiccup. Dates are calculated from the durations the IRS announces; the preparation and postal times are our working assumptions.`,
  },
  {
    type: "table",
    caption: `Indicative chronology of a file started on ${formatDate(START_NOW, "en")} (Form W-7 instructions, consulted ${formatDate(REVIEW_DATE, "en")})`,
    headers: [`Stage`, `Date`, `What happens`],
    rows: timelineRows("en"),
  },
  {
    type: "p",
    text: `Two lessons. First, for a French resident the relevant range is ${IRS_WEEKS_LONG_MIN} to ${IRS_WEEKS_LONG_MAX} weeks, not ${IRS_WEEKS_STANDARD}: the [official instructions](${IRS_W7_INSTRUCTIONS_URL}) apply it to filings from abroad and to the period from 15 January to 30 April, which is also when the IRS is busiest. Second, those times are announced, never guaranteed. No provider can shorten them: the only room for manoeuvre lies before posting. Our priority handling at ${eur(PRIORITY_FEE, "en")} per claim speeds up our own preparation, not IRS processing.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `The passport travels too`,
    text: `If you post the original, it is away for the whole processing period. The IRS states that documents are returned to the address on the W-7 and invites you to call after ${IRS_DOCS_RETURN_DAYS} days without them. A copy certified by the authority that issued the passport is accepted, per [the IRS page on applying from abroad](${IRS_FROM_ABROAD_URL}); the [buying guide](${articleHref("en", BUYING_GUIDE_SLUG.en)}) compares the three routes. Do not plan travel outside the EU in the four months after posting.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What happens between the W-7 and the 1040-NR return?` },
  {
    type: "p",
    text: `The W-7 is not a stand-alone file. Under the IRS instructions it is attached to the front of the tax return, here the ${us.refundForm.en}, filed on or before that return's due date. The IRS assigns the number, then processes the return that uses it. In practice the return and the number request travel together. You do not wait for the ITIN before filing: you file in order to get it. That mechanism has three practical consequences.`,
  },
  {
    type: "ol",
    items: [
      `**The date that matters is the posting date, not the ITIN date.** In principle, filing dates from the moment the return, W-7 attached, reaches the IRS. The months of waiting after posting therefore do not eat into your limitation period. Preparation does. This reading is consistent with the instructions, but we did not find it spelled out for your situation: to be verified with the IRS or a US professional before you rely on it days from a deadline.`,
      `**E-filing is not possible in the first year.** The W-7 instructions bar electronic filing of a return with an ITIN in the calendar year it is assigned. Your first return is therefore a paper file, and each year claimed is a separate return with its own supporting documents.`,
      `**Withholding proof is attached to the return.** The [${us.refundForm.en} instructions](${IRS_1040NR_INSTRUCTIONS_URL}) require acceptable proof of the withholding. For dividends that proof is Form 1042-S, see below. Without it the return has nothing to stand on.`,
    ],
  },
  {
    type: "p",
    text: `Once the number is assigned, the return itself still has to be processed. That adds to ITIN processing, carries no time commitment we could confirm, and is counted in months. How a refund is paid to a non-resident without a US account is also changing: to be verified at filing. For the overall steps of a recovery, see [our recovery service](${href("en", "serviceRecovery")}) and the [United States country file](${countryHref("en", us.slug.en)}).`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Can the US limitation period run out during the process?` },
  {
    type: "p",
    text: `Yes, and it is the costliest risk in the file. Our country file uses ${us.sol.years} years from the withholding date for the United States (simplified rule; the exact computation depends on the filing date: to be verified for your case). Each dividend therefore has its own deadline, falling on a specific day, and the oldest disappears first. Here is a typical investor: ${usd(QUARTERLY_GROSS, "en")} of gross dividends per quarter since late 2023, withheld at ${pct(us.statutoryRate, "en")} when the treaty rate is ${pct(usTreaty, "en")}. Each quarter therefore leaves ${usd(REFUND_PER_PAYMENT, "en")} to claim. Payment dates and dividends are assumptions.`,
  },
  {
    type: "table",
    caption: `A typical investor's US dividends (assumptions): withholding, excess and limitation deadline as of ${formatDate(REVIEW_DATE, "en")}`,
    headers: [
      `Payment`,
      `Gross dividend`,
      `Withheld at ${pct(us.statutoryRate, "en")}`,
      `Treaty withholding`,
      `Excess`,
      `Deadline`,
      `Status`,
    ],
    rows: paymentRows("en"),
  },
  {
    type: "p",
    text: `On ${formatDate(REVIEW_DATE, "en")}, the first dividend in the table is already time-barred by a few days: ${usd(alreadyLost, "en")} of excess is gone for good, whatever is done. ${stillOpen.length} payments remain open, ${usd(openRefund, "en")} of excess. But they will not stay open for long: the next one, March 2024, expires on ${formatDate(deadlineOf(PAYMENT_DATES[1]), "en")}. You can compute your own deadlines with the [deadline calculator](${href("en", "solCalculator")}).`,
  },
  {
    type: "p",
    text: `Let us see what five calendars are worth. We assume a file posted ${PREP_WEEKS} weeks and ${POST_DAYS} days after it starts, one single rejection in scenarios C and D, with ${IRS_WEEKS_LONG_MAX} weeks of waiting before the notice and ${RESUBMIT_DAYS} days to correct and re-post. Any dividend whose deadline falls before the posting date counts as lost. Amounts are converted at 1 dollar = 1 euro, and the commission is that of our success-only grid applied to the excess recovered.`,
  },
  {
    type: "table",
    caption: `Effect of the calendar on the typical investor's refund (assumptions above)`,
    headers: [
      `Scenario`,
      `Posting date`,
      `Payments lost`,
      `Recoverable excess`,
      `Net after commission`,
      `Lost versus A`,
    ],
    rows: outcomeRows("en"),
  },
  {
    type: "p",
    text: `The table's message is blunt: the price of the file is not what counts, the starting month is. A single rejection costs ${eur(LOSS_ONE_REJECT_NOW, "en")} if you start today, and ${eur(LOSS_ONE_REJECT_LATE, "en")} combined with a start on 1 March, more than ${Math.floor(LOSS_ONE_REJECT_LATE / ITIN_FEE)} times the ITIN price. Going after the whole open excess, our commission would be ${eur(FEE_FULL, "en")} (${eur(FEE_FULL_AFTER_ITIN, "en")} once the ${eur(ITIN_FEE, "en")} ITIN fee is deducted), for ${eur(openRefund - FEE_FULL, "en")} net. Every quarter that slips away removes about ${eur(REFUND_PER_PAYMENT, "en")} gross. The [true cost of doing nothing](${articleHref("en", TRUE_COST_SLUG.en)}) details this mechanism for other countries.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `And if the file is rejected?`,
    text: `We found no precise rule on irs.gov on the filing date of a return sent back with a rejected W-7. In practice, assume your file restarts from zero on the re-posting date. That is the prudent assumption used in scenarios C and D, and it is "to be verified": a US professional may defend a more favourable position, but do not build your calendar on it. If you miss the deadline anyway, [the article on a missed limitation period](${articleHref("en", MISSED_DEADLINE_SLUG.en)}) explains what is still possible.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What are the most common reasons a W-7 is rejected?` },
  {
    type: "p",
    text: `The IRS publishes no rejection statistics by ground, and we will not invent any. The W-7 instructions do, however, list specific causes of refusal or delay here and there. Below are the ones we found, with their source and how to avoid them. No ranking by frequency is implied.`,
  },
  {
    type: "table",
    caption: `Documented grounds for rejecting or delaying an ITIN application (Form W-7 instructions and IRS pages, consulted ${formatDate(REVIEW_DATE, "en")})`,
    headers: [`Ground`, `What the IRS says`, `How to avoid it`],
    rows: [
      [
        `No return and no exception`,
        `The W-7 is attached to a return, save five exceptions: with neither, no ITIN`,
        `Prepare the ${us.refundForm.en} with the 1042-S forms before posting, or support the exception with the required document`,
      ],
      [
        `Expired identity document`,
        `Documents must be current when you submit`,
        `Check the passport's expiry date first; renew before applying`,
      ],
      [
        `Uncertified copy`,
        `Only originals or copies certified by the issuing agency are accepted`,
        `Have the copy certified by the issuing authority, or use a certifying agent`,
      ],
      [
        `Unclear or blemished document`,
        `A document that is unclear or has blemishes is likely to be treated as invalid`,
        `Send a sharp, complete copy, both sides where needed`,
      ],
      [
        `Inconsistent data`,
        `Name, date of birth and citizenship must match between the documents and W-7 lines 1a, 1b, 4 and 6a`,
        `Enter the name exactly as on the passport, with no abbreviation or reversed order`,
      ],
      [
        `Blank sections`,
        `Write "N/A" rather than leave a section blank`,
        `Read the W-7 line by line before signing`,
      ],
      [
        `Unsuitable address`,
        `A P.O. box or "c/o" address on line 2 can cause rejection when only a country is entered on line 3`,
        `Give a complete postal address, with city and postcode, in the lines provided`,
      ],
      [
        `Untranslated power of attorney`,
        `A power of attorney not in English is invalid without a certified translation`,
        `Attach a certified translation if an agent signs or receives the mail`,
      ],
      [
        `Passport without an entry date`,
        `The IRS page on applying from abroad says a passport without an entry date is no longer accepted (exact context, notably for dependents, to be verified)`,
        `Read that page before posting and ask for confirmation if it applies to you`,
      ],
      [
        `Exception 1(a) without support (from 1 June 2026)`,
        `Certifying agents must attach the partnership-agreement extract when the client invokes Exception 1(a)`,
        `Concerns partners in partnerships; outside a plain dividend refund`,
      ],
    ],
  },
  {
    type: "p",
    text: `None of these is exotic. Almost all call for a careful proofread, which is why rejections are mostly avoidable. It is the "single-line" mistakes that cost three months. The article on [the seven reasons refund claims are rejected](${articleHref("en", REJECTION_SLUG.en)}) covers the other half of the subject: rejections of the return itself, once you hold the ITIN.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `How much does a rejection cost, in weeks and in euros?` },
  {
    type: "p",
    text: `A rejection costs three things: time, limitation period and sometimes fees. Time first. After a refusal you receive a letter, correct, re-post, and the IRS restarts processing from the beginning. On our assumptions, the wait before the notice (${IRS_WEEKS_LONG_MAX} weeks at most) plus ${RESUBMIT_DAYS} days to correct and post comes to about ${Math.round((weeks(IRS_WEEKS_LONG_MAX) + RESUBMIT_DAYS) / 7)} extra weeks, with a realistic range of twelve to fourteen depending on how fast the notice arrives.`,
  },
  {
    type: "table",
    caption: `What a single rejection costs, for the typical investor (assumptions above)`,
    headers: [`Item`, `File started today`, `File started on 1 March 2027`],
    rows: [
      [
        `Weeks added`,
        `About ${Math.round((weeks(IRS_WEEKS_LONG_MAX) + RESUBMIT_DAYS) / 7)}`,
        `About ${Math.round((weeks(IRS_WEEKS_LONG_MAX) + RESUBMIT_DAYS) / 7)}`,
      ],
      [
        `New posting date`,
        formatDate(OUTCOMES[2].s.filed, "en"),
        formatDate(OUTCOMES[3].s.filed, "en"),
      ],
      [
        `Payments that expire meanwhile`,
        String(OUTCOMES[2].lostCount),
        String(OUTCOMES[3].lostCount),
      ],
      [
        `Excess lost (versus scenario A)`,
        eur(LOSS_ONE_REJECT_NOW, "en"),
        eur(LOSS_ONE_REJECT_LATE, "en"),
      ],
      [
        `Our ITIN price`,
        `${eur(ITIN_FEE, "en")} (deducted from the commission on recovery)`,
        `${eur(ITIN_FEE, "en")} (same)`,
      ],
    ],
  },
  {
    type: "p",
    text: `The practical conclusion is counter-intuitive: on these files the best insurance is not a cheaper provider, it is posting sooner and proofreading harder. Ask any provider, us included, what happens to its fee on a rejection, who prepares the correction, and how fast. With us, the free check calculates your deadlines before any order, and the file is proofread before posting. We cannot, however, promise acceptance: the decision is the IRS's.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Why is a missing Form 1042-S the real trap?` },
  {
    type: "p",
    text: `Because it is discovered late and depends on neither you nor the IRS. Form 1042-S is the annual income and withholding statement issued by the intermediary that paid the dividend. The ${us.refundForm.en} requires proof of the withholding (see the [instructions](${IRS_1040NR_INSTRUCTIONS_URL})), and for a dividend that is this document. Yet many European investors have never received one in their own name: some brokers report their clients to the IRS on a pooled, omnibus basis and issue no individual 1042-S. That is a matter of each broker's practice; we do not assert it for any particular broker and it is to be verified with yours.`,
  },
  {
    type: "p",
    text: `The consequences stack up. Without a 1042-S a ${us.refundForm.en} return has little chance of success, and the ITIN, obtained for it, serves no purpose: you will have spent time and ${eur(ITIN_FEE, "en")} on an idle number. Worse, the request to the broker can itself take weeks. That is why our first, free question is "can you obtain a 1042-S in your name for each year concerned?", before the W-7 even comes up. A broker that says no often closes the ITIN route; you then have to look at whether the broker can still correct, or whether the file should be dropped, as we explain in [the comparison of relief at source and refund](${articleHref("en", RELIEF_VS_REFUND_SLUG.en)}).`,
  },
  {
    type: "ul",
    items: [
      `**Write to the broker now**, before any ITIN step, asking for one 1042-S per year and per account.`,
      `**Keep the written reply**: it proves what you asked and when, useful if the limitation period threatens you.`,
      `**Keep your statements** of gross dividends and withholding too: they do not replace the 1042-S, but they allow cross-checking.`,
      `**Do not pay a provider** that does not ask this question before you order.`,
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What changes in 2026 for ITIN applications?` },
  {
    type: "p",
    text: `Two sets of changes are worth knowing, especially if you are considering a certifying acceptance agent (CAA). They appear on [the IRS page on the acceptance agent programme](${IRS_AGENT_PROGRAM_URL}), updated on 30 April 2026.`,
  },
  {
    type: "table",
    caption: `2026 changes to the IRS acceptance agent programme (IRS page updated 30 April 2026, consulted ${formatDate(REVIEW_DATE, "en")})`,
    headers: [`Change`, `What the IRS says`, `Effect for an investor resident in France`],
    rows: [
      [
        `Live interview`,
        `Acceptance agents and certifying agents must interview each applicant; video conferencing is allowed for the interview only`,
        `A remote route remains possible with a CAA, but the agent must have the original or the certified copy in view`,
      ],
      [
        `Documents a CAA can authenticate`,
        `A CAA can authenticate all identification documents of the primary and secondary applicant, excluding foreign military IDs`,
        `Your original passport can be checked and handed straight back, with no trip to the United States`,
      ],
      [
        `Form W-7 (COA)`,
        `The CAA must attach a W-7 (COA) to each application; the August 2025 version removed the partnership fields`,
        `One more sheet in the file: the agent completes it, not you`,
      ],
      [
        `Exception 1(a), from 1 June 2026`,
        `The CAA must attach the partnership-agreement extract when the client invokes Exception 1(a)`,
        `Not relevant to a portfolio-dividend refund`,
      ],
      [
        `Processing of agent applications`,
        `Electronic processing of CAA applications falls from 120 to 60 days`,
        `More approved agents over time; no effect on the timing of your own ITIN application`,
      ],
    ],
  },
  {
    type: "p",
    text: `Above all, remember that these changes concern agents and how they work, not the processing times for your file. They make the certifying-agent route more tightly supervised, therefore slower to arrange but safer for your passport. Separately, the IRS page on applying from abroad, updated on 22 May 2026, restates the options (mail with certified documents, a certifying agent, or an appointment at an assistance centre, the last only in the United States). These texts evolve: reread them on the day you post.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `We are not an IRS acceptance agent`,
    text: `FiscalPlace prepares your file, checks the documents and coordinates the return. We do not authenticate your passport on the IRS's behalf and we are not accredited by it. If you choose the certifying-agent route, an accredited third party performs that step, at its own fee.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Does an ITIN expire, and how do you renew it?` },
  {
    type: "p",
    text: `Yes. Under the W-7 instructions, an ITIN that does not appear on any federal return for ${ITIN_UNUSED_YEARS} consecutive tax years expires on 31 December of the third year. The IRS also provides that ITINs issued before 2013 and never renewed must be renewed with the return that uses them. For an investor claiming several years of withholding, the consequence is simple: by filing one return per year claimed, you keep the number active. A number obtained for a one-off refund and then forgotten will expire without harm.`,
  },
  {
    type: "ul",
    items: [
      `**Renewal uses a new W-7**, ticking the renewal box in the application-type section, with "Yes" on line 6e and the original ITIN and name on line 6f.`,
      `**It normally comes with a US return** that uses the number, save for exceptions.`,
      `**An ITIN used only on information returns** does not need renewing for now, per the instructions.`,
      `**If you have lost your number**, find it in IRS letters or in your earlier return before reapplying: a duplicate is refused.`,
    ],
  },
  {
    type: "p",
    text: `A common case: you obtained an ITIN four years ago for a property sale and now want to claim dividends. If it has appeared on no return since, it has probably expired. The step is a renewal, not a creation; it demands the same rigour and follows the same ${IRS_WEEKS_LONG_MIN}-to-${IRS_WEEKS_LONG_MAX}-week calendar.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `When should you not apply for an ITIN?` },
  {
    type: "p",
    text: `We sell this service, and we advise against it in several cases. An ITIN is justified only when three conditions are met: a real excess, a broker that no longer corrects, and a 1042-S in your name. As soon as one is missing, walk away.`,
  },
  {
    type: "table",
    caption: `Situations where an ITIN is pointless or disproportionate`,
    headers: [`Situation`, `Why hold back`, `Alternative`],
    rows: [
      [
        `Withholding at the right rate: your W-8BEN is valid`,
        `There is nothing to claim; for listed shares, your French tax number on the W-8BEN is enough`,
        `[Check your W-8BEN](${href("en", "w8benChecker")}); read the [explainer](${articleHref("en", W8BEN_GUIDE_SLUG.en)})`,
      ],
      [
        `Current-year withholding, broker reachable`,
        `The broker can often correct it itself, without going through the IRS`,
        `Ask for the correction before its annual reporting closes`,
      ],
      [
        `No 1042-S in your name, for any year`,
        `The return cannot be supported; the ITIN would serve no purpose`,
        `Demand the 1042-S; failing that, explore other routes with a US professional`,
      ],
      [
        `An excess of ${eur(SMALL_REFUND, "en")}, i.e. ${usd(SMALL_ANNUAL_GROSS, "en")} of gross dividends over a year`,
        `Our commission would be ${eur(SMALL_FEE, "en")}: the net gain, after the ${eur(ITIN_FEE, "en")} ITIN fee, is thin or nil`,
        `Let it go, or do it yourself if you have the time`,
      ],
      [
        `REITs, listed partnerships or US real estate`,
        `Withholding follows other rules ([FIRPTA trap](${articleHref("en", FIRPTA_SLUG.en)})) and the file is beyond our scope`,
        `A US tax professional (CPA or Enrolled Agent)`,
      ],
      [
        `Dividends from Ireland-domiciled ETFs`,
        `US withholding applies inside the fund, not at your level`,
        `Nothing to claim individually`,
      ],
      [
        `Any dividend already time-barred`,
        `The deadline cannot be recovered`,
        `Concentrate effort on the years still open`,
      ],
    ],
  },
  {
    type: "p",
    text: `Saying so is part of our job. If an ITIN is not justified, you will get that answer in writing, with no invoice. The [buying guide](${articleHref("en", BUYING_GUIDE_SLUG.en)}) details the alternatives; [our ITIN service](${href("en", "serviceItin")}) is priced at ${eur(ITIN_FEE, "en")}, and the [full price grid](${href("en", "pricing")}) is public.`,
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `Frequently asked questions about ITIN timing and rejections` },
  {
    type: "faq",
    items: [
      {
        question: `How long does it take to get an ITIN from France?`,
        answer: `The IRS announces ${IRS_WEEKS_STANDARD} weeks in the general case and ${IRS_WEEKS_LONG_MIN} to ${IRS_WEEKS_LONG_MAX} weeks for a filing from abroad or between 15 January and 30 April. With preparation and post, allow three to four months from decision to number. These times are not guaranteed.`,
      },
      {
        question: `Does waiting for the ITIN use up the limitation period?`,
        answer: `In principle the return is filed with the W-7 attached, so the date that counts is the posting date, not the date the number is assigned. Preparation is what consumes your time. To be verified for your file, notably if the W-7 is rejected.`,
      },
      {
        question: `What happens if my W-7 is rejected?`,
        answer: `You receive a letter from the IRS, correct and re-post, and processing restarts. In this article's example, a single rejection costs ${eur(LOSS_ONE_REJECT_NOW, "en")} of refund if you start today, ${eur(LOSS_ONE_REJECT_LATE, "en")} combined with a March start. So proofread the file before posting.`,
      },
      {
        question: `What are the most common grounds for rejection?`,
        answer: `The IRS publishes no ranking. Its instructions mention in particular an expired document, an uncertified copy, data that does not match between the documents and the W-7, blank sections, an unsuitable address, and the absence of a return or exception.`,
      },
      {
        question: `My broker will not give me a 1042-S. Can I still apply for an ITIN?`,
        answer: `You can, but it is probably pointless: the ${us.refundForm.en} requires proof of the withholding. Write to the broker, keep its reply, and do not order an ITIN until that point is clear.`,
      },
      {
        question: `My ITIN is over three years old: is it still valid?`,
        answer: `Not necessarily. It expires if it has appeared on no federal return for ${ITIN_UNUSED_YEARS} consecutive tax years. It is renewed with a new W-7, ticking the renewal box.`,
      },
      {
        question: `Is a certifying agent faster?`,
        answer: `Not for IRS processing. It does spare you from posting the original passport: the agent checks it and hands it back. The programme was changed on 30 April 2026 (interview with each applicant, W-7 (COA), authenticable documents). We are not an acceptance agent.`,
      },
      {
        question: `Can I e-file my return with my new ITIN?`,
        answer: `Not in the calendar year it is assigned: electronic filing with an ITIN is not possible until the following year, per the W-7 instructions. The first return is therefore a paper file.`,
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  { type: "h2", text: `What to remember: the calendar before the price` },
  {
    type: "p",
    text: `**Recap.** An ITIN takes three to four months from decision to number: ${PREP_WEEKS} weeks of preparation, a week in the post, ${IRS_WEEKS_LONG_MIN} to ${IRS_WEEKS_LONG_MAX} weeks at the IRS. A rejection adds twelve to fourteen weeks. Meanwhile the ${us.sol.years}-year limitation period keeps running for each dividend. In the worked example, the difference between starting today and starting in March, with one rejection, comes to several hundred euros, more than the price of the file.`,
  },
  {
    type: "p",
    text: `**Recommendation.** First check that you can obtain a 1042-S in your name, then work out the deadline for your oldest dividend with the [calculator](${href("en", "solCalculator")}) and estimate your excess with the [simulator](${href("en", "simulator")}). If all three conditions are met, start the file without delay and have it proofread before posting. If not, ask for nothing.`,
  },
  {
    type: "p",
    text: `**Risks and limits.** IRS times are announced, not guaranteed. We could not confirm the filing date if the W-7 is rejected, nor the exact time limit for claiming withheld tax: both are to be verified. The examples rest on illustrative assumptions. FiscalPlace is neither an IRS acceptance agent nor a regulated tax adviser.`,
  },
  {
    type: "p",
    text: `**Next step.** For price and alternatives, read the [ITIN buying guide](${articleHref("en", BUYING_GUIDE_SLUG.en)}). For an answer on your own case, ask for the free check: it covers the real need, the 1042-S and your deadlines, and ends with a written answer, including when it says "ask for nothing".`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculate the deadline for my US dividends`,
    note: `Free, no commitment. An indicative result, to be confirmed on your own file.`,
  },
];

export const itinTimelineRejections2026: Article = {
  id: "itin-timeline-rejections-2026",
  slug: {
    fr: "itin-calendrier-reel-rejets-cout-erreur-2026",
    en: "itin-real-timeline-rejections-cost-of-mistakes-2026",
  },
  category: "problems",
  title: {
    fr: `ITIN : le calendrier réel semaine après semaine, les motifs de rejet et le coût de l'erreur`,
    en: `ITIN: the real week-by-week timeline, rejection grounds and the cost of a mistake`,
  },
  description: {
    fr: `Un ITIN prend trois à quatre mois, un rejet douze à quatorze semaines de plus, pendant que la prescription américaine court. Chronologie, motifs de rejet, 1042-S manquant, actualité 2026.`,
    en: `An ITIN takes three to four months, a rejection another twelve to fourteen weeks, while the US limitation period keeps running. Timeline, rejection grounds, missing 1042-S, 2026 news.`,
  },
  updated: REVIEW_DATE,
  readingMinutes: 17,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["US"],
};
