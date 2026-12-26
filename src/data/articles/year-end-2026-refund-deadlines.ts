import { formatCurrency, formatDate, formatPercent, type Locale, type Localized } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import {
  COUNTRIES,
  getCountryById,
  recoveryGap,
  solDeadline,
  treatyRateFor,
  type CountryTaxProfile,
} from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * BEST — "Foreign dividends: the refund deadlines of 31 December 2026".
 * Dated companion to `sol-ranking-by-country` (timeless ranking) and
 * `missed-deadline` (what happens after expiry): which dividend years stop
 * being claimable at the end of the review year, country by country.
 *
 * Every deadline, cohort, rate and price is computed at module load from
 * @/data/countries (solDeadline, recoveryGap) and @/config/pricing. Nothing
 * is restated by hand. The "filed or received" wording of each administration
 * is not a per-country parameter of the data layer; it was read on
 * 2026-11-14 on the official pages listed in the SOURCES constants below.
 */

/** Real review date of this article — drives every "as of" computation below. */
const REVIEW_DATE = "2026-11-14";
const REVIEW_YEAR = Number(REVIEW_DATE.slice(0, 4));
const CLIFF_ISO = `${REVIEW_YEAR}-12-31`;
/** Editorial target used in the checklist: leave two weeks of margin before the cliff. */
const FILING_TARGET_ISO = `${REVIEW_YEAR}-12-15`;

const isoOf = (d: Date) => d.toISOString().slice(0, 10);
const daysBetween = (fromIso: string, toIso: string) =>
  Math.round((Date.parse(`${toIso}T12:00:00Z`) - Date.parse(`${fromIso}T12:00:00Z`)) / 86_400_000);
const daysToCliff = daysBetween(REVIEW_DATE, CLIFF_ISO);
const daysToTarget = daysBetween(REVIEW_DATE, FILING_TARGET_ISO);
const cliffWeekday = (locale: Locale) =>
  new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { weekday: "long" }).format(
    new Date(`${CLIFF_ISO}T12:00:00`),
  );

const eur = (n: number, locale: Locale) => {
  const cents = Math.round(n * 100) / 100;
  return formatCurrency(cents, locale, "EUR", Number.isInteger(cents) ? 0 : 2);
};
const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);
const date = (iso: string, locale: Locale) => formatDate(iso, locale);

const us = getCountryById("US")!;
const ch = getCountryById("CH")!;
const ca = getCountryById("CA")!;
const se = getCountryById("SE")!;
const fi = getCountryById("FI")!;
const de = getCountryById("DE")!;
const es = getCountryById("ES")!;
const be = getCountryById("BE")!;
const at = getCountryById("AT")!;
const dk = getCountryById("DK")!;

const gapFr = (c: CountryTaxProfile) => recoveryGap(c, "FR");
/** Deadline of a dividend paid mid-year, as computed by the public calculator. */
const deadlineIsoForYear = (c: CountryTaxProfile, year: number) =>
  isoOf(solDeadline(c, `${year}-06-30`));

/** Payment year whose window closes on 31 December of the review year (calendar-year-end rule only). */
function cohortYear(c: CountryTaxProfile): number | null {
  if (c.sol.rule !== "calendar-year-end") return null;
  for (let y = REVIEW_YEAR - 10; y <= REVIEW_YEAR; y++) {
    if (deadlineIsoForYear(c, y) === CLIFF_ISO) return y;
  }
  return null;
}

const calendarCountries = COUNTRIES.filter((c) => cohortYear(c) !== null);
/** Countries where a French resident typically has something to claim back. */
const cliffCountries = calendarCountries
  .filter((c) => gapFr(c) > 0)
  .sort((a, b) => cohortYear(b)! - cohortYear(a)! || gapFr(b) - gapFr(a));
const nothingToClaim = calendarCountries.filter((c) => gapFr(c) === 0);
const anniversaryCountries = COUNTRIES.filter((c) => c.sol.rule === "anniversary" && gapFr(c) > 0);
const verifyCountries = COUNTRIES.filter((c) => c.sol.verify);

const names = (list: CountryTaxProfile[], locale: Locale) => list.map((c) => c.name[locale]).join(", ");

/** "2024 (Canada, Portugal) ; 2023 (…)" — built from the data, newest dividend year first. */
function cohortSummary(locale: Locale): string {
  const years = [...new Set(cliffCountries.map((c) => cohortYear(c)!))].sort((a, b) => b - a);
  return years
    .map((y) => `**${y}** (${names(cliffCountries.filter((c) => cohortYear(c) === y), locale)})`)
    .join(locale === "fr" ? " ; " : "; ");
}
const cohortYears = [...new Set(cliffCountries.map((c) => cohortYear(c)!))].sort((a, b) => a - b);
const oldestCohort = cohortYears[0];
const newestCohort = cohortYears[cohortYears.length - 1];
/** Countries whose closing year is older than the two most recent cohorts. */
const olderCohortCount = cliffCountries.filter((c) => cohortYear(c)! < cohortYears[cohortYears.length - 2]).length;

/** Illustrative base for the "what lapses" column. */
const BASE_GROSS = 1_000;

/**
 * What each administration says about meeting the deadline, and the practical
 * constraint that follows. Read on the official pages on 2026-11-14.
 */
const CLIFF_NOTES: Record<string, Localized<string>> = {
  CA: {
    fr: `Le fisc canadien doit avoir reçu le formulaire ${ca.refundForm.fr} ; le délai se compte depuis l'année où l'impôt lui a été versé`,
    en: `The Canadian tax agency must have received form ${ca.refundForm.en}; the period runs from the year the tax was remitted to it`,
  },
  PT: {
    fr: `Délai parmi les plus courts ; point de départ à confirmer selon votre cas`,
    en: `Among the shortest windows; starting point to be confirmed for your case`,
  },
  CH: {
    fr: `Le formulaire passe par un visa du fisc français avant la Suisse : prévoir ce délai supplémentaire`,
    en: `The form needs a French tax office stamp before going to Switzerland: allow for that extra time`,
  },
  FI: {
    fr: `La demande doit être parvenue à l'administration finlandaise ; dépôt en ligne possible`,
    en: `The claim must have reached the Finnish Tax Administration; online filing available`,
  },
  DE: {
    fr: `Transmission électronique en règle générale ; instruction longue, sans effet sur le respect du délai`,
    en: `Electronic transmission as a rule; slow processing, which does not affect meeting the deadline`,
  },
  IE: {
    fr: `Délai appliqué sans dérogation possible par l'administration irlandaise`,
    en: `A time limit the Irish administration applies with no discretion`,
  },
  ES: {
    fr: `Le décompte officiel part de la fin de la période de déclaration de la retenue : la date réelle peut tomber bien avant le 31 décembre, voire être déjà passée`,
    en: `The official count starts at the end of the withholding filing period: the real date can fall well before 31 December, or may already have passed`,
  },
  BE: {
    fr: `Décompte depuis le 1er janvier de l'année du précompte ; envoi postal`,
    en: `Counted from 1 January of the withholding year; sent by post`,
  },
  AU: {
    fr: `Année fiscale close le 30 juin : décompte décalé ; seule la part non « franked » est concernée`,
    en: `Tax year ends 30 June, which shifts the count; only the unfranked part is concerned`,
  },
  AT: {
    fr: `Pré-déclaration en ligne obligatoire, puis envoi postal du formulaire ${at.refundForm.fr.split(" ")[0]}`,
    en: `Mandatory online pre-registration, then form ${at.refundForm.en.split(" ")[0]} sent by post`,
  },
  SE: {
    fr: `Le fisc suédois doit avoir reçu le formulaire ${se.refundForm.fr}, envoyé par courrier`,
    en: `The Swedish Tax Agency must have received form ${se.refundForm.en}, sent by post`,
  },
  NO: {
    fr: `Demande en ligne ; un envoi par e-mail n'est pas traité`,
    en: `Online application; a claim sent by email is not processed`,
  },
};

const ruleLabel = (c: CountryTaxProfile, locale: Locale) =>
  (locale === "fr"
    ? `Fin d'année civile + ${c.sol.years} ans`
    : `Calendar-year end + ${c.sol.years} years`) + (c.sol.verify ? " *" : "");

const cliffRows = (locale: Locale): string[][] =>
  cliffCountries.map((c) => [
    `${c.flag} [${c.name[locale]}](${countryHref(locale, c.slug[locale])})`,
    locale === "fr" ? `Dividendes de ${cohortYear(c)}` : `Dividends paid in ${cohortYear(c)}`,
    ruleLabel(c, locale),
    eur(BASE_GROSS * gapFr(c), locale),
    CLIFF_NOTES[c.id]?.[locale] ?? "",
  ]);

/* Matrix: deadline of each dividend year, per country (answers "until when for my 2023 / 2024 dividends"). */
const MATRIX_YEARS = [REVIEW_YEAR - 5, REVIEW_YEAR - 4, REVIEW_YEAR - 3, REVIEW_YEAR - 2];
function matrixCell(c: CountryTaxProfile, year: number, locale: Locale): string {
  const iso = deadlineIsoForYear(c, year);
  const y = iso.slice(0, 4);
  if (iso < REVIEW_DATE) return locale === "fr" ? `Expiré fin ${y}` : `Expired end of ${y}`;
  const label = locale === "fr" ? `Fin ${y}` : `End of ${y}`;
  return iso === CLIFF_ISO ? `**${label}**` : label;
}
const matrixRows = (locale: Locale): string[][] =>
  [...cliffCountries]
    .sort((a, b) => a.sol.years - b.sol.years || a.name[locale].localeCompare(b.name[locale]))
    .map((c) => [
      `${c.flag} ${c.name[locale]}${c.sol.verify ? " *" : ""}`,
      ...MATRIX_YEARS.map((y) => matrixCell(c, y, locale)),
    ]);

/* Anniversary-rule countries: one worked example per country, same payment day. */
const exampleFor = (c: CountryTaxProfile) => {
  const paidIso = `${REVIEW_YEAR - c.sol.years}-12-10`;
  return { paidIso, deadlineIso: isoOf(solDeadline(c, paidIso)) };
};
/**
 * Denmark: the data layer keeps the cautious 3-year figure (flagged `verify`).
 * The Danish Tax Agency's page "Claiming refund of Danish dividend tax" now
 * states 5 years from the withholding date, following a Supreme Court ruling
 * of June 2026 (read on 2026-11-14).
 */
const DK_PUBLISHED_YEARS = 5;
const ANNIVERSARY_NOTES: Record<string, Localized<string>> = {
  US: {
    fr: `Règle simplifiée : le calcul exact dépend aussi de la date de dépôt de la déclaration américaine`,
    en: `Simplified rule: the exact computation also depends on the US return filing date`,
  },
  DK: {
    fr: `Calcul prudent ; l'administration danoise indique désormais ${DK_PUBLISHED_YEARS} ans à compter du prélèvement`,
    en: `Cautious figure; the Danish administration now states ${DK_PUBLISHED_YEARS} years from the withholding date`,
  },
  IT: {
    fr: `Chaque ligne a sa date ; le point de départ exact (prélèvement ou versement au fisc) se vérifie au cas par cas`,
    en: `Each line has its own date; the exact starting point (withholding or payment to the tax office) is checked case by case`,
  },
  JP: {
    fr: `Décompte depuis le lendemain du versement ; procédure par l'agent payeur`,
    en: `Counted from the day after payment; procedure through the paying agent`,
  },
};
const anniversaryRows = (locale: Locale): string[][] =>
  anniversaryCountries.map((c) => {
    const ex = exampleFor(c);
    return [
      `${c.flag} [${c.name[locale]}](${countryHref(locale, c.slug[locale])})`,
      (locale === "fr" ? `Date à date, ${c.sol.years} ans` : `Date to date, ${c.sol.years} years`) +
        (c.sol.verify ? " *" : ""),
      locale === "fr" ? `Versé le ${date(ex.paidIso, "fr")}` : `Paid on ${date(ex.paidIso, "en")}`,
      locale === "fr" ? `Jusqu'au ${date(ex.deadlineIso, "fr")}` : `Until ${date(ex.deadlineIso, "en")}`,
      ANNIVERSARY_NOTES[c.id]?.[locale] ?? "",
    ];
  });
const usExample = exampleFor(us);

/* Worked example: Swiss dividends of the cohort year (illustrative scenario constants). */
const EX_GROSS = 2_000;
const chTreaty = treatyRateFor(ch, "FR");
const exWithheld = EX_GROSS * ch.statutoryRate;
const exOwed = EX_GROSS * chTreaty;
const exRecover = EX_GROSS * gapFr(ch);
const exFee = computeCommission(exRecover).fee;
const priorityFee = PRICING.fixedServices.priorityHandling;
const exNet = exRecover - exFee;
const exNetPriority = exNet - priorityFee;
const chCohort = cohortYear(ch)!;
/** Form name without the parenthetical of the data layer. */
const CH_FORM: Localized<string> = {
  fr: ch.refundForm.fr.split(" (")[0].toLowerCase(),
  en: ch.refundForm.en.split(" (")[0],
};
const caCohort = cohortYear(ca)!;

/* Official pages read on 2026-11-14. */
const CRA_URL: Localized<string> = {
  fr: "https://www.canada.ca/fr/agence-revenu/services/impot/impot-international-non-residents/paiements-faits-a-non-residents/impot-partie-xiii-nr4/versements-retenues-partie-xiii/demande-remboursement-impot-paye-trop.html",
  en: "https://www.canada.ca/en/revenue-agency/services/tax/international-non-residents/payments-non-residents/nr4-part-xiii-tax/remitting-part-xiii-deductions/applying-a-refund-tax-overpayments.html",
};
const ESTV_URL = "https://www.estv.admin.ch/fr/delais-de-prescription-remboursement-de-impot-anticipe";
const SKV_URL =
  "https://skatteverket.se/servicelankar/otherlanguages/inenglishengelska/individualsandemployees/declaringtaxesforindividuals/swedishwithholdingtaxondividends.106.7be5268414bea064694d3e5.html";
const VERO_URL =
  "https://www.vero.fi/en/About-us/contact-us/forms/filling-instructions/form_6164e__enclosure_6167e_application2/";
const AEAT_URL =
  "https://sede.agenciatributaria.gob.es/Sede/no-residentes/irnr-sin-establecimiento-permanente/declaracion-irnr-sin-establecimiento-permanente/modelo-plazo-declaracion.html";
const DE_LAW_URL = "https://www.gesetze-im-internet.de/estg/__50c.html";
const NO_URL =
  "https://www.skatteetaten.no/en/person/taxes/get-the-taxes-right/shares-and-securities/about-shares-and-securities/reduced-withholding-tax-on-dividends/refunds";
const DK_URL =
  "https://skat.dk/en-us/businesses/companies-and-foundations/companies-and-foundations/declaring-and-paying-dividends-and-dividend-tax/claiming-refund-of-danish-dividend-tax";
const AT_URL =
  "https://bmf.gv.at/themen/steuern/internationales-steuerrecht/rueckerstattung/rueckerstattung-oesterreichischer-abzugsteuer.html";
const BE_URL: Localized<string> = {
  fr: "https://fin.belgium.be/fr/particuliers/international/remboursement-precompte-mobilier-non-resident",
  en: "https://finance.belgium.be/en/private-individuals/international/reimbursement-withholding-tax-movable-property",
};

/** Canonical slugs of the existing articles linked from the body. */
const RANKING_SLUG = {
  fr: "classement-delais-prescription-par-pays",
  en: "statute-of-limitations-ranking-by-country",
} as const;
const MISSED_SLUG = {
  fr: "delai-de-prescription-depasse-que-faire",
  en: "missed-the-statute-of-limitations-what-now",
} as const;
const RESIDENCE_CERT_SLUG = {
  fr: "certificat-residence-fiscale-formulaire-5000",
  en: "tax-residence-certificate-form-5000",
} as const;
const FORMS_SLUG = {
  fr: "formulaires-remboursement-par-pays",
  en: "refund-forms-by-country",
} as const;
const REJECTION_SLUG = {
  fr: "7-raisons-rejet-demande-remboursement",
  en: "7-reasons-withholding-refund-claims-get-rejected",
} as const;
const W8BEN_2023_SLUG = {
  fr: "w-8ben-signe-en-2023-expire-31-decembre-2026",
  en: "w-8ben-signed-2023-expires-31-december-2026",
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `L'échéance de fin d'année`,
    text: `Au **${date(CLIFF_ISO, "fr")}**, le droit de réclamer la retenue à la source prélevée en trop s'éteint, en règle générale, pour les dividendes de ${cohortSummary("fr")}. Il reste ${daysToCliff} jours au ${date(REVIEW_DATE, "fr")}. Plusieurs administrations exigent que la demande leur soit **parvenue** à cette date, et non simplement postée : visez un dépôt avant le ${date(FILING_TARGET_ISO, "fr")}. Aux États-Unis, en Italie, au Danemark et au Japon, il n'y a pas de couperet de fin d'année : chaque dividende expire à sa date anniversaire.`,
  },
  {
    type: "p",
    text: `Une retenue prescrite ne se signale pas. Aucun courrier, aucune ligne sur votre relevé : le 1er janvier ${REVIEW_YEAR + 1}, la somme que vous pouviez encore réclamer la veille n'existe simplement plus. Prenons un cas illustratif. Thomas, résident fiscal de France, détient des actions suisses et canadiennes sur un compte-titres depuis ${oldestCohort}. Il découvre en novembre que ses dividendes suisses ont été retenus à ${pct(ch.statutoryRate, "fr")} alors que la convention franco-suisse limite l'impôt à ${pct(chTreaty, "fr")}. Sa question est celle de beaucoup d'investisseurs à cette période : jusqu'à quand peut-il réclamer, et pour quelles années ?`,
  },
  {
    type: "p",
    text: `Le délai de prescription est la période pendant laquelle un non-résident peut demander au pays d'où vient le dividende de lui rembourser la part d'impôt qui dépasse le taux prévu par la convention fiscale. Cet article donne, pays par pays, les années de dividendes qui cessent d'être réclamables fin ${REVIEW_YEAR}, la date limite de vos dividendes ${chCohort} et ${caCohort}, ce que chaque administration entend par « dans le délai », puis une marche à suivre pour déposer à temps. Tous les délais sont calculés à partir de nos données pays, avec la même fonction que notre [calculateur de prescription](${href("fr", "solCalculator")}).`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Ce que cet article n'est pas`,
    text: `Une information générale sur des règles administratives étrangères, pas une analyse de votre dossier. Il concerne les dividendes étrangers perçus par un résident fiscal de France, c'est-à-dire les réclamations adressées au pays de la société qui verse le dividende. Les réclamations de non-résidents auprès du fisc français obéissent à d'autres textes et ne sont pas traitées ici. Les délais marqués d'un astérisque sont des règles générales que nous n'avons pas pu confirmer pour tous les cas : ils sont à vérifier pour votre situation avant de renoncer ou d'attendre.`,
  },
  { type: "h2", text: `Quels dividendes étrangers ne seront plus récupérables après le ${date(CLIFF_ISO, "fr")} ?` },
  {
    type: "p",
    text: `En règle générale, ${cliffCountries.length} pays de notre panel ferment une année entière de dividendes le ${date(CLIFF_ISO, "fr")} : de l'année ${newestCohort} pour les délais les plus courts à l'année ${oldestCohort} pour les plus longs. Ces pays comptent leur délai à partir de la fin de l'année civile du versement, si bien qu'un dividende de janvier et un dividende de décembre d'une même année expirent le même jour.`,
  },
  {
    type: "table",
    caption: `Années de dividendes dont la fenêtre de réclamation se ferme le ${date(CLIFF_ISO, "fr")}, pour un résident fiscal de France. Calcul du ${date(REVIEW_DATE, "fr")} à partir de nos données pays (revues mi-${REVIEW_YEAR}). * : règle générale, à confirmer selon votre cas. Dernière colonne chiffrée : trop-perçu type pour ${eur(BASE_GROSS, "fr")} de dividendes bruts, montant illustratif.`,
    headers: [
      `Pays source`,
      `Année qui s'éteint`,
      `Règle de délai`,
      `Trop-perçu pour ${eur(BASE_GROSS, "fr")} bruts`,
      `Ce qui compte pour être dans le délai`,
    ],
    rows: cliffRows("fr"),
  },
  {
    type: "p",
    text: `Trois pays suivent la même mécanique de fin d'année sans rien changer pour la plupart des particuliers résidents de France, parce que la retenue appliquée y correspond déjà au taux dû (${names(nothingToClaim, "fr")}). Le classement complet des ${COUNTRIES.length} pays, du délai le plus court au plus long, se trouve dans [notre classement des délais de prescription](${articleHref("fr", RANKING_SLUG.fr)}) : c'est la référence à consulter quand la question n'est plus « que se passe-t-il fin ${REVIEW_YEAR} » mais « combien de temps ai-je en général ».`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Espagne : la date réelle peut tomber avant le 31 décembre`,
    text: `Notre calcul simplifie l'Espagne en fin d'année civile. L'[administration fiscale espagnole](${AEAT_URL}) compte en réalité ${es.sol.years} ans à partir de la fin de la période pendant laquelle la société a déclaré et reversé la retenue, ce qui donne une date propre à chaque dividende, qui peut être bien antérieure au ${date(CLIFF_ISO, "fr")}. Une partie de vos dividendes espagnols de ${cohortYear(es)} peut donc être déjà hors délai au ${date(REVIEW_DATE, "fr")} : ne vous fiez pas à la date de fin d'année et faites vérifier chaque ligne maintenant.`,
  },
  {
    type: "h2",
    text: `Jusqu'à quand réclamer la retenue à la source sur mes dividendes ${chCohort} et ${caCohort} ?`,
  },
  {
    type: "p",
    text: `Cela dépend du pays : pour des dividendes de ${caCohort}, la date limite est le ${date(CLIFF_ISO, "fr")} au Canada et, en règle générale, au Portugal, mais plus tard partout ailleurs. Pour des dividendes de ${chCohort}, elle tombe le ${date(CLIFF_ISO, "fr")} en Suisse et en Finlande. Le tableau ci-dessous donne la fin de fenêtre de chaque année de versement ; les mentions en gras sont celles qui se ferment dans ${daysToCliff} jours.`,
  },
  {
    type: "table",
    caption: `Fin de la fenêtre de réclamation selon l'année de versement du dividende, pays à décompte « fin d'année civile ». Situation au ${date(REVIEW_DATE, "fr")}, calculée à partir de nos données pays. * : règle générale, à confirmer selon votre cas.`,
    headers: [`Pays source`, ...MATRIX_YEARS.map((y) => `Dividendes ${y}`)],
    rows: matrixRows("fr"),
  },
  {
    type: "p",
    text: `Ce tableau se lit aussi à l'envers. Les cases « Expiré » sont définitives : aucun prestataire ne peut rouvrir une année prescrite, comme l'explique [notre article sur ce qui se passe une fois le délai dépassé](${articleHref("fr", MISSED_SLUG.fr)}), utile si vous découvrez qu'une partie de votre historique est déjà perdue. Les cases « Fin ${REVIEW_YEAR + 1} » sont le prochain rendez-vous : les dossiers préparés au calme en début d'année évitent la course de décembre.`,
  },
  {
    type: "h2",
    text: `États-Unis, Italie, Danemark, Japon : y a-t-il aussi une échéance au ${date(CLIFF_ISO, "fr")} ?`,
  },
  {
    type: "p",
    text: `Non. Ces ${anniversaryCountries.length} pays comptent de date à date, à partir du prélèvement ou du versement : il n'y a pas de couperet commun de fin d'année, mais une échéance par dividende, tous les jours de l'année. Un dividende américain versé le ${date(usExample.paidIso, "fr")} se réclame, selon la règle simplifiée, jusqu'aux alentours du ${date(usExample.deadlineIso, "fr")}.`,
  },
  {
    type: "table",
    caption: `Pays à décompte « date anniversaire » : exemple calculé pour un même jour de versement. Situation au ${date(REVIEW_DATE, "fr")}, données pays revues mi-${REVIEW_YEAR}. * : règle générale, à confirmer selon votre cas.`,
    headers: [`Pays source`, `Règle de délai`, `Exemple de versement`, `Date limite calculée`, `À savoir`],
    rows: anniversaryRows("fr"),
  },
  {
    type: "p",
    text: `Deux précisions. Aux États-Unis, la plupart des particuliers n'ont rien à réclamer si leur formulaire W-8BEN est valide, puisque le taux conventionnel s'applique dès le versement ; or les formulaires signés en ${REVIEW_YEAR - 3} expirent eux aussi en fin d'année, une autre échéance détaillée dans [notre article sur le W-8BEN signé en ${REVIEW_YEAR - 3}](${articleHref("fr", W8BEN_2023_SLUG.fr)}). Au Danemark, nos données retiennent encore, par prudence, un délai de ${dk.sol.years} ans. L'[administration fiscale danoise](${DK_URL}) indique désormais un délai de ${DK_PUBLISHED_YEARS} ans à compter du prélèvement, à la suite d'une décision de la Cour suprême danoise de juin ${REVIEW_YEAR}. Un dividende danois que notre calcul donne pour expiré peut donc être encore réclamable : faites-le vérifier avant d'y renoncer.`,
  },
  { type: "h2", text: `Est-ce la date d'envoi ou la date de réception de la demande qui compte ?` },
  {
    type: "p",
    text: `Considérez que c'est la date de réception. Trois administrations l'écrivent en toutes lettres : le Canada, la Suède et la Finlande exigent que la demande leur soit parvenue avant la date limite. Les autres parlent de demande « présentée » ou « déposée » dans le délai, sans préciser si le cachet de la poste suffit ; dans le doute, un envoi posté le 30 décembre est un pari.`,
  },
  {
    type: "table",
    caption: `Ce que disent les pages officielles des administrations, lues le ${date(REVIEW_DATE, "fr")}. Formulations résumées, non traduites mot à mot.`,
    headers: [`Pays`, `Ce que dit l'administration`, `Conséquence pratique`],
    rows: [
      [
        `${ca.flag} ${ca.name.fr}`,
        `[L'Agence du revenu du Canada](${CRA_URL.fr}) doit recevoir le formulaire ${ca.refundForm.fr} au plus tard ${ca.sol.years} ans après la fin de l'année civile où l'impôt lui a été versé`,
        `Procédure papier : compter le délai postal international`,
      ],
      [
        `${se.flag} ${se.name.fr}`,
        `[Le fisc suédois](${SKV_URL}) doit avoir reçu la demande avant la fin de la ${se.sol.years}e année suivant le versement`,
        `Formulaire envoyé par courrier : même précaution`,
      ],
      [
        `${fi.flag} ${fi.name.fr}`,
        `[L'administration fiscale finlandaise](${VERO_URL}) demande que la demande lui soit parvenue dans les ${fi.sol.years} années civiles suivant celle de la retenue ; si le dernier jour est férié ou tombe un week-end, l'échéance passe au jour ouvrable suivant`,
        `Dépôt en ligne possible : c'est la voie la plus sûre en décembre`,
      ],
      [
        `${ch.flag} ${ch.name.fr}`,
        `[L'Administration fédérale des contributions](${ESTV_URL}) indique que le droit s'éteint si la demande n'est pas présentée dans les ${ch.sol.years} ans suivant la fin de l'année civile d'échéance du dividende`,
        `La doctrine fiscale française (BOFiP) précise que la demande doit parvenir à l'administration suisse dans ce délai ; le visa français préalable allonge le circuit`,
      ],
      [
        `${de.flag} ${de.name.fr}`,
        `[La loi allemande](${DE_LAW_URL}) fixe ${de.sol.years} ans à compter de la fin de l'année civile de perception, et prévoit une transmission électronique des demandes`,
        `Une transmission électronique est datée du jour même`,
      ],
      [
        `${es.flag} ${es.name.fr}`,
        `[L'administration espagnole](${AEAT_URL}) fixe ${es.sol.years} ans à compter de la fin de la période de déclaration de la retenue`,
        `Date propre à chaque dividende, à calculer ligne par ligne`,
      ],
    ],
  },
  {
    type: "p",
    text: `Cette année, le ${date(CLIFF_ISO, "fr")} tombe un ${cliffWeekday("fr")} : aucun report lié à un week-end n'est à attendre. La Belgique ([SPF Finances](${BE_URL.fr})) demande un envoi postal et compte ${be.sol.years + 1} ans à partir du 1er janvier de l'année du précompte. L'Autriche ([ministère des Finances](${AT_URL})) impose une pré-déclaration en ligne suivie d'un envoi postal, et n'accepte pas le fax. La Norvège ([Skatteetaten](${NO_URL})) privilégie la demande en ligne et ne traite pas les demandes reçues par e-mail. Dans tous les cas, c'est la date de la demande qui compte et non celle de la décision : une instruction qui dure un an ne vous fait pas perdre votre droit, à condition que le dossier ait été déposé à temps et qu'il soit recevable.`,
  },
  { type: "h2", text: `Combien perd-on si la date passe ?` },
  {
    type: "p",
    text: `On perd la totalité du trop-perçu de l'année concernée, sans contrepartie en France : en règle générale, le crédit d'impôt français est limité au taux prévu par la convention, et la part retenue au-delà n'est compensée nulle part. Pour ${eur(BASE_GROSS, "fr")} de dividendes bruts, cela représente de ${eur(BASE_GROSS * Math.min(...cliffCountries.map(gapFr)), "fr")} à ${eur(BASE_GROSS * Math.max(...cliffCountries.map(gapFr)), "fr")} selon le pays, d'après la quatrième colonne du premier tableau.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Impôt anticipé suisse prélevé en ${chCohort} (${pct(ch.statutoryRate, "fr")})`,
    withheldAmount: eur(exWithheld, "fr"),
    owedLabel: `Dû selon la convention (${pct(chTreaty, "fr")})`,
    owedAmount: eur(exOwed, "fr"),
    treatyRef: `Convention fiscale France - Suisse, dividendes`,
    recoverLabel: `Réclamable jusqu'au ${date(CLIFF_ISO, "fr")}, perdu ensuite`,
    recoverAmount: eur(exRecover, "fr"),
    footnote: `Exemple illustratif : ${eur(EX_GROSS, "fr")} de dividendes suisses bruts perçus en ${chCohort} par un résident fiscal de France, contre-valeur en euros, avant imposition française. Taux lus dans nos données pays, revues mi-${REVIEW_YEAR}.`,
  },
  {
    type: "p",
    text: `Dans le cas de Thomas, les ${eur(exRecover, "fr")} de ${chCohort} sont réclamables pendant encore ${daysToCliff} jours. S'il confie le dossier, la commission au succès de [notre grille publiée](${href("fr", "pricing")}) serait de ${eur(exFee, "fr")}, soit ${eur(exNet, "fr")} nets ; avec l'option de traitement prioritaire (${eur(priorityFee, "fr")} par dossier proche de la prescription), il resterait ${eur(exNetPriority, "fr")}. Ces montants sont indicatifs et rien n'oblige à déléguer : la démarche peut se faire seul. En dessous d'un certain trop-perçu, le dépôt ne vaut d'ailleurs pas l'effort, et le [simulateur](${href("fr", "simulator")}) fait ce calcul avant tout engagement.`,
  },
  { type: "h2", text: `Comment déposer une demande avant le ${date(FILING_TARGET_ISO, "fr")} ?` },
  {
    type: "p",
    text: `En traitant d'abord ce qui prend le plus de temps : l'attestation de résidence fiscale et les envois postaux. Il reste ${daysToTarget} jours avant le ${date(FILING_TARGET_ISO, "fr")}, date que nous retenons comme repère pour garder deux semaines de marge. La méthode tient en six étapes : Trier, Chiffrer, Attester, Justifier, Envoyer, Noter.`,
  },
  {
    type: "ol",
    items: [
      `**Trier vos dividendes par pays et par année.** Relevés de compte ou imprimé fiscal unique : repérez les lignes des années ${cohortYears.join(", ")} et les pays du premier tableau. Passez chaque ligne au [calculateur de prescription](${href("fr", "solCalculator")}) pour obtenir sa date limite.`,
      `**Chiffrer ce qui est en jeu.** Trop-perçu = dividende brut × (taux retenu − taux de la convention). Commencez par les montants les plus élevés et les délais les plus courts.`,
      `**Demander tout de suite l'attestation de résidence fiscale.** C'est la pièce qui dépend d'un tiers, votre service des impôts, et celle qui retarde le plus souvent un dossier de fin d'année. [Notre article sur le certificat de résidence et le formulaire 5000](${articleHref("fr", RESIDENCE_CERT_SLUG.fr)}) explique quoi demander et à qui.`,
      `**Réunir les justificatifs de retenue.** Avis d'opéré ou relevé mentionnant le dividende brut, la retenue et la date de paiement, et le formulaire propre à chaque pays : [notre tableau des formulaires par pays](${articleHref("fr", FORMS_SLUG.fr)}) évite de chercher le bon imprimé.`,
      `**Envoyer par la voie la plus rapide admise, avec une preuve.** En ligne quand le pays le permet ; sinon par courrier international suivi, en gardant une copie complète et la preuve de dépôt. Pour le Canada et la Suède, c'est la réception qui compte.`,
      `**Noter les échéances de ${REVIEW_YEAR + 1}.** Les colonnes « Fin ${REVIEW_YEAR + 1} » du deuxième tableau sont votre prochaine liste de travail.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `Suisse : le visa français est sur le chemin critique`,
    text: `Pour un résident de France, la demande suisse (${CH_FORM.fr}) doit être visée par l'administration fiscale française avant d'être adressée à la Suisse. Ce visa n'est pas instantané. Le Conseil d'État a d'ailleurs jugé, le 2 juin 2025 (décision n° 491270), qu'est recevable l'action demandant à l'État de réparer le préjudice né d'un impôt étranger resté à la charge du contribuable du fait d'une faute de l'administration fiscale française : une telle action ne rouvre pas le délai suisse et ne garantit aucune indemnisation. Si vos dividendes suisses de ${chCohort} sont en jeu, c'est la première démarche à lancer.`,
  },
  { type: "h2", text: `Quelles erreurs font perdre une année de dividendes ?` },
  {
    type: "ul",
    items: [
      `**Compter de date à date dans un pays de fin d'année civile**, ou l'inverse. Un dividende canadien de mars ${caCohort} n'expire pas en mars ${REVIEW_YEAR} mais le ${date(CLIFF_ISO, "fr")} ; un dividende italien, lui, a sa propre date.`,
      `**Poster le dossier la dernière semaine de décembre** vers un pays qui exige la réception.`,
      `**Attendre l'attestation de résidence pour commencer.** Les autres pièces se préparent en parallèle.`,
      `**Déposer un dossier incomplet en pensant « prendre date ».** Selon les pays, une demande irrecevable peut être rejetée sans que le délai soit préservé ; les motifs les plus courants sont décrits dans [notre article sur les rejets de demandes](${articleHref("fr", REJECTION_SLUG.fr)}).`,
      `**Renoncer aux années ouvertes parce que les plus anciennes sont perdues.** Chaque année a sa propre échéance.`,
      `**Se fier à une date générale pour un pays marqué d'un astérisque** (${names(verifyCountries, "fr")}) sans vérification du cas précis.`,
    ],
  },
  { type: "h2", text: `Vos questions sur les délais de fin ${REVIEW_YEAR}` },
  {
    type: "faq",
    items: [
      {
        question: `Jusqu'à quand puis-je réclamer la retenue sur mes dividendes de ${chCohort} ?`,
        answer: `Cela dépend du pays d'origine. Pour la Suisse et la Finlande, la fenêtre se ferme le ${date(CLIFF_ISO, "fr")}. Pour l'Allemagne, l'Irlande ou la Belgique, les dividendes de ${chCohort} restent en règle générale réclamables jusqu'à fin ${Number(deadlineIsoForYear(de, chCohort).slice(0, 4))}. Pour le Canada et le Portugal, ils sont déjà hors délai depuis fin ${Number(deadlineIsoForYear(ca, chCohort).slice(0, 4))}.`,
      },
      {
        question: `Et pour mes dividendes de ${caCohort} ?`,
        answer: `Seuls le Canada et, en règle générale, le Portugal ferment l'année ${caCohort} le ${date(CLIFF_ISO, "fr")}. Dans les autres pays du panel, les dividendes de ${caCohort} restent réclamables au moins jusqu'à fin ${Number(deadlineIsoForYear(ch, caCohort).slice(0, 4))}.`,
      },
      {
        question: `Le cachet de la poste fait-il foi ?`,
        answer: `Ne comptez pas dessus. Le Canada, la Suède et la Finlande demandent que la demande leur soit parvenue avant la date limite. Les autres administrations ne précisent pas ce point sur leurs pages officielles. La seule approche prudente est de faire arriver le dossier avant le ${date(CLIFF_ISO, "fr")}.`,
      },
      {
        question: `Puis-je déposer une demande incomplète pour prendre date, puis la compléter ?`,
        answer: `C'est risqué. Les règles de recevabilité varient d'un pays à l'autre et une demande à laquelle il manque une pièce essentielle peut être rejetée. Mieux vaut un dossier complet envoyé mi-décembre qu'un dossier partiel envoyé plus tôt.`,
      },
      {
        question: `Mon courtier ou ma banque s'en occupe-t-il pour moi ?`,
        answer: `En général non. Sauf service spécifique souscrit auprès de votre établissement, la réclamation d'une retenue étrangère déjà prélevée reste à votre initiative : ne comptez pas sur un rappel d'échéance.`,
      },
      {
        question: `Que se passe-t-il si ma demande arrive après le ${date(CLIFF_ISO, "fr")} ?`,
        answer: `Pour les pays et les années concernés, le droit au remboursement est éteint et la demande est rejetée comme tardive. En règle générale, les administrations appliquent ces délais sans marge d'appréciation. Les années plus récentes restent réclamables.`,
      },
      {
        question: `Est-il encore temps de déléguer un dossier à ${daysToCliff} jours de l'échéance ?`,
        answer: `Cela dépend surtout de la rapidité avec laquelle les pièces peuvent être réunies, l'attestation de résidence fiscale en premier. Notre option de traitement prioritaire (${eur(priorityFee, "fr")} par dossier, tarif indicatif de notre grille) existe pour ces cas, mais aucun intervenant ne peut garantir qu'un dossier commencé tard arrivera à temps.`,
      },
    ],
  },
  { type: "h2", text: `Ce qu'il faut retenir avant le ${date(CLIFF_ISO, "fr")}` },
  {
    type: "p",
    text: `Le ${date(CLIFF_ISO, "fr")} ferme, en règle générale, les dividendes de ${newestCohort} au Canada et au Portugal, de ${chCohort} en Suisse et en Finlande, et des années plus anciennes dans ${olderCohortCount} autres pays ; les pays à date anniversaire suivent leur propre calendrier. Laisser passer la date coûte l'intégralité du trop-perçu de l'année, sans rattrapage possible ni compensation en France.`,
  },
  {
    type: "p",
    text: `La prochaine étape prend deux minutes : passez vos lignes de dividendes au calculateur ci-dessous pour savoir lesquelles expirent fin ${REVIEW_YEAR}, puis lancez aujourd'hui la demande d'attestation de résidence. Si vous préférez ne pas mener seul un dépôt de fin d'année, [notre grille publiée](${href("fr", "pricing")}) décrit l'accompagnement proposé, sa rémunération au succès et l'option de traitement prioritaire pour les dossiers proches de leur date limite. Pour un seul pays et un montant modeste, vous pouvez très bien le faire vous-même.`,
  },
  {
    type: "ul",
    items: [
      `**Sources officielles, consultées le ${date(REVIEW_DATE, "fr")}.**`,
      `Agence du revenu du Canada, [Demande de remboursement de l'impôt payé en trop](${CRA_URL.fr}) : réception du formulaire ${ca.refundForm.fr} et point de départ du délai.`,
      `Administration fédérale des contributions (Suisse), [Délais de prescription, remboursement de l'impôt anticipé](${ESTV_URL}), page actualisée le 5 novembre ${REVIEW_YEAR}.`,
      `Skatteverket (Suède), [Swedish withholding tax on dividends](${SKV_URL}) : réception avant la fin de la ${se.sol.years}e année.`,
      `Vero (Finlande), [instructions du formulaire 6164e](${VERO_URL}), page mise à jour le 27 octobre ${REVIEW_YEAR}.`,
      `Agencia Tributaria (Espagne), [Modelo 210, plazo de declaración](${AEAT_URL}) : point de départ du délai de ${es.sol.years} ans.`,
      `Allemagne, [§ 50c de la loi relative à l'impôt sur le revenu (EStG)](${DE_LAW_URL}), alinéas 3 et 5.`,
      `Skatteetaten (Norvège), [Refunds of withholding tax on dividends for foreign shareholders](${NO_URL}).`,
      `Skattestyrelsen (Danemark), [Claiming refund of Danish dividend tax](${DK_URL}) : passage du délai à ${DK_PUBLISHED_YEARS} ans.`,
      `Ministère fédéral des Finances (Autriche), [Rückerstattung österreichischer Abzugsteuer](${AT_URL}) ; SPF Finances (Belgique), [Remboursement du précompte mobilier en tant que non-résident](${BE_URL.fr}).`,
    ],
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculer la date limite de mes dividendes`,
    note: `Gratuit, sans compte : la date limite de chaque ligne, pays par pays.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `The year-end deadline`,
    text: `On **${date(CLIFF_ISO, "en")}**, the right to reclaim over-withheld tax lapses, as a general rule, for dividends paid in ${cohortSummary("en")}. As of ${date(REVIEW_DATE, "en")}, ${daysToCliff} days remain. Several administrations require the claim to have **reached** them by that date, not merely to have been posted: aim to file before ${date(FILING_TARGET_ISO, "en")}. The United States, Italy, Denmark and Japan have no year-end cliff: each dividend expires on its own anniversary date.`,
  },
  {
    type: "p",
    text: `A time-barred refund gives no warning. No letter, no line on your statement: on ${date(`${REVIEW_YEAR + 1}-01-01`, "en")}, the amount you could still claim the day before is simply gone. Take an illustrative case. Thomas, a French tax resident, has held Swiss and Canadian shares in a brokerage account since ${oldestCohort}. In November he finds out that his Swiss dividends were taxed at ${pct(ch.statutoryRate, "en")} when the France-Switzerland treaty caps the tax at ${pct(chTreaty, "en")}. His question is the one many investors ask at this time of year: until when can he claim, and for which years?`,
  },
  {
    type: "p",
    text: `The limitation period is the window during which a non-resident can ask the country the dividend comes from to refund the tax withheld above the treaty rate. This article sets out, country by country, the dividend years that stop being claimable at the end of ${REVIEW_YEAR}, the deadline for your ${chCohort} and ${caCohort} dividends, what each administration means by "in time", and a method for filing on schedule. Every deadline is computed from our country data, with the same function as our [deadline calculator](${href("en", "solCalculator")}).`,
  },
  {
    type: "callout",
    tone: "info",
    title: `What this article is not`,
    text: `General information on foreign administrative rules, not an analysis of your file. It covers foreign dividends received by a French tax resident, meaning claims addressed to the country of the company paying the dividend. Claims by non-residents against the French tax authorities follow other rules and are not covered here. Deadlines marked with an asterisk are general rules we could not confirm for every case: have them checked for your situation before giving up or waiting.`,
  },
  { type: "h2", text: `Which foreign dividends can no longer be reclaimed after ${date(CLIFF_ISO, "en")}?` },
  {
    type: "p",
    text: `As a general rule, ${cliffCountries.length} countries in our panel close a full year of dividends on ${date(CLIFF_ISO, "en")}: from ${newestCohort} for the shortest windows back to ${oldestCohort} for the longest. These countries count from the end of the calendar year of payment, so a January dividend and a December dividend of the same year expire on the same day.`,
  },
  {
    type: "table",
    caption: `Dividend years whose claim window closes on ${date(CLIFF_ISO, "en")}, for a French tax resident. Computed on ${date(REVIEW_DATE, "en")} from our country data (reviewed mid-${REVIEW_YEAR}). *: general rule, to be confirmed for your case. Amount column: typical over-withholding per ${eur(BASE_GROSS, "en")} of gross dividends, illustrative.`,
    headers: [
      `Source country`,
      `Year that lapses`,
      `Deadline rule`,
      `Over-withheld per ${eur(BASE_GROSS, "en")} gross`,
      `What counts for being in time`,
    ],
    rows: cliffRows("en"),
  },
  {
    type: "p",
    text: `Three countries follow the same year-end mechanics without changing anything for most individual French residents, because the tax withheld already matches the rate due (${names(nothingToClaim, "en")}). The full ranking of all ${COUNTRIES.length} countries, shortest window first, is in [our statute-of-limitations ranking](${articleHref("en", RANKING_SLUG.en)}): the reference to use when the question is no longer "what happens at the end of ${REVIEW_YEAR}" but "how long do I have in general".`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Spain: the real date can fall before 31 December`,
    text: `Our computation simplifies Spain to a calendar-year end. The [Spanish tax agency](${AEAT_URL}) actually counts ${es.sol.years} years from the end of the period in which the company declared and paid over the withholding, which gives each dividend its own date, possibly well before ${date(CLIFF_ISO, "en")}. Some of your ${cohortYear(es)} Spanish dividends may therefore already be out of time as of ${date(REVIEW_DATE, "en")}: do not rely on the year-end date and have each line checked now.`,
  },
  {
    type: "h2",
    text: `Until when can I reclaim withholding tax on my ${chCohort} and ${caCohort} dividends?`,
  },
  {
    type: "p",
    text: `It depends on the country: for ${caCohort} dividends, the deadline is ${date(CLIFF_ISO, "en")} in Canada and, as a general rule, in Portugal, but later everywhere else. For ${chCohort} dividends, it falls on ${date(CLIFF_ISO, "en")} in Switzerland and Finland. The table below gives the end of the window for each payment year; entries in bold close in ${daysToCliff} days.`,
  },
  {
    type: "table",
    caption: `End of the claim window by dividend payment year, countries counting from the calendar-year end. Position as of ${date(REVIEW_DATE, "en")}, computed from our country data. *: general rule, to be confirmed for your case.`,
    headers: [`Source country`, ...MATRIX_YEARS.map((y) => `${y} dividends`)],
    rows: matrixRows("en"),
  },
  {
    type: "p",
    text: `The table also reads the other way. "Expired" cells are final: no provider can reopen a time-barred year, as explained in [our article on what happens once the deadline has passed](${articleHref("en", MISSED_SLUG.en)}), useful if part of your history turns out to be lost already. "End of ${REVIEW_YEAR + 1}" cells are the next appointment: claims prepared calmly early in the year avoid the December rush.`,
  },
  {
    type: "h2",
    text: `United States, Italy, Denmark, Japan: is there also a deadline on ${date(CLIFF_ISO, "en")}?`,
  },
  {
    type: "p",
    text: `No. These ${anniversaryCountries.length} countries count date to date, from the withholding or the payment: there is no shared year-end cliff, but one deadline per dividend, on any day of the year. A US dividend paid on ${date(usExample.paidIso, "en")} can be claimed, under the simplified rule, until around ${date(usExample.deadlineIso, "en")}.`,
  },
  {
    type: "table",
    caption: `Countries counting from the anniversary date: example computed for the same payment day. Position as of ${date(REVIEW_DATE, "en")}, country data reviewed mid-${REVIEW_YEAR}. *: general rule, to be confirmed for your case.`,
    headers: [`Source country`, `Deadline rule`, `Example payment`, `Computed deadline`, `Good to know`],
    rows: anniversaryRows("en"),
  },
  {
    type: "p",
    text: `Two clarifications. In the United States, most individuals have nothing to reclaim if their W-8BEN is valid, since the treaty rate applies at payment; but forms signed in ${REVIEW_YEAR - 3} also expire at year end, a separate deadline covered in [our article on W-8BENs signed in ${REVIEW_YEAR - 3}](${articleHref("en", W8BEN_2023_SLUG.en)}). In Denmark, our data still uses a cautious ${dk.sol.years}-year window. The [Danish tax administration](${DK_URL}) now states ${DK_PUBLISHED_YEARS} years from the withholding date, following a Danish Supreme Court ruling of June ${REVIEW_YEAR}. A Danish dividend our computation shows as expired may therefore still be claimable: have it checked before giving up on it.`,
  },
  { type: "h2", text: `Is it the sending date or the receipt date of the claim that counts?` },
  {
    type: "p",
    text: `Assume it is the receipt date. Three administrations say so in plain terms: Canada, Sweden and Finland require the claim to have reached them before the deadline. The others refer to a claim "submitted" or "filed" in time, without saying whether a postmark is enough; when in doubt, a claim posted on 30 December is a gamble.`,
  },
  {
    type: "table",
    caption: `What the administrations' official pages say, read on ${date(REVIEW_DATE, "en")}. Wording summarised, not quoted.`,
    headers: [`Country`, `What the administration says`, `Practical consequence`],
    rows: [
      [
        `${ca.flag} ${ca.name.en}`,
        `[The Canada Revenue Agency](${CRA_URL.en}) has to receive form ${ca.refundForm.en} no later than ${ca.sol.years} years after the end of the calendar year in which the tax was remitted to it`,
        `Paper procedure: allow for international post`,
      ],
      [
        `${se.flag} ${se.name.en}`,
        `[The Swedish Tax Agency](${SKV_URL}) must have received the claim before the end of year ${se.sol.years} after the payment`,
        `Form sent by post: same precaution`,
      ],
      [
        `${fi.flag} ${fi.name.en}`,
        `[The Finnish Tax Administration](${VERO_URL}) requires the claim to have arrived within the ${fi.sol.years} calendar years following the year of withholding; if the last day is a weekend or public holiday, the deadline moves to the next business day`,
        `Online filing available: the safest route in December`,
      ],
      [
        `${ch.flag} ${ch.name.en}`,
        `[The Swiss Federal Tax Administration](${ESTV_URL}) states that the right lapses if the claim is not submitted within ${ch.sol.years} years of the end of the calendar year in which the dividend fell due`,
        `French official tax guidance (BOFiP) states that the claim must reach the Swiss administration within that period; the prior French stamp lengthens the circuit`,
      ],
      [
        `${de.flag} ${de.name.en}`,
        `[German law](${DE_LAW_URL}) sets ${de.sol.years} years from the end of the calendar year of receipt, and provides for electronic transmission of claims`,
        `An electronic transmission is dated the same day`,
      ],
      [
        `${es.flag} ${es.name.en}`,
        `[The Spanish administration](${AEAT_URL}) sets ${es.sol.years} years from the end of the withholding filing period`,
        `A date specific to each dividend, computed line by line`,
      ],
    ],
  },
  {
    type: "p",
    text: `This year, ${date(CLIFF_ISO, "en")} falls on a ${cliffWeekday("en")}: no weekend extension is to be expected. Belgium ([FPS Finance](${BE_URL.en})) asks for claims by post and counts ${be.sol.years + 1} years from 1 January of the withholding year. Austria ([Ministry of Finance](${AT_URL})) requires online pre-registration followed by a postal submission, and does not accept fax. Norway ([Skatteetaten](${NO_URL})) favours the online application and does not process claims received by email. In every case it is the date of the claim that counts, not the date of the decision: a year of processing does not cost you your right, provided the file was lodged in time and is admissible.`,
  },
  { type: "h2", text: `How much is lost if the date passes?` },
  {
    type: "p",
    text: `The whole over-withheld amount for the year concerned, with nothing to offset it in France: as a general rule, the French tax credit is capped at the treaty rate, and tax withheld above it is not compensated anywhere. Per ${eur(BASE_GROSS, "en")} of gross dividends, that is between ${eur(BASE_GROSS * Math.min(...cliffCountries.map(gapFr)), "en")} and ${eur(BASE_GROSS * Math.max(...cliffCountries.map(gapFr)), "en")} depending on the country, as shown in the fourth column of the first table.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Swiss withholding tax deducted in ${chCohort} (${pct(ch.statutoryRate, "en")})`,
    withheldAmount: eur(exWithheld, "en"),
    owedLabel: `Due under the treaty (${pct(chTreaty, "en")})`,
    owedAmount: eur(exOwed, "en"),
    treatyRef: `France - Switzerland tax treaty, dividends`,
    recoverLabel: `Claimable until ${date(CLIFF_ISO, "en")}, lost afterwards`,
    recoverAmount: eur(exRecover, "en"),
    footnote: `Illustrative example: ${eur(EX_GROSS, "en")} of gross Swiss dividends received in ${chCohort} by a French tax resident, euro equivalent, before French taxation. Rates read from our country data, reviewed mid-${REVIEW_YEAR}.`,
  },
  {
    type: "p",
    text: `In Thomas's case, the ${eur(exRecover, "en")} from ${chCohort} can be claimed for another ${daysToCliff} days. If he delegates the file, the success fee under [our published grid](${href("en", "pricing")}) would be ${eur(exFee, "en")}, leaving ${eur(exNet, "en")} net; with the priority-handling option (${eur(priorityFee, "en")} per claim close to its deadline), ${eur(exNetPriority, "en")} would remain. These figures are indicative and nothing requires delegating: the procedure can be done alone. Below a certain amount, filing is not worth the effort anyway, and the [simulator](${href("en", "simulator")}) runs that calculation before any commitment.`,
  },
  { type: "h2", text: `How do you file a claim before ${date(FILING_TARGET_ISO, "en")}?` },
  {
    type: "p",
    text: `By starting with what takes longest: the certificate of tax residence and postal submissions. ${daysToTarget} days remain before ${date(FILING_TARGET_ISO, "en")}, the marker we use to keep two weeks of margin. The method has six steps: Sort, Size, Certify, Document, Send, Note.`,
  },
  {
    type: "ol",
    items: [
      `**Sort your dividends by country and year.** Account statements or the French annual tax form: find the lines for ${cohortYears.join(", ")} and the countries in the first table. Run each line through the [deadline calculator](${href("en", "solCalculator")}) to get its deadline.`,
      `**Size what is at stake.** Over-withheld tax = gross dividend × (rate withheld − treaty rate). Start with the largest amounts and the shortest windows.`,
      `**Request the certificate of tax residence straight away.** It is the document that depends on a third party, your tax office, and the one that most often delays a year-end file. [Our article on the residence certificate and Form 5000](${articleHref("en", RESIDENCE_CERT_SLUG.en)}) explains what to ask for and from whom.`,
      `**Gather proof of withholding.** A dividend advice or statement showing the gross dividend, the tax withheld and the payment date, plus each country's own form: [our table of refund forms by country](${articleHref("en", FORMS_SLUG.en)}) saves hunting for the right one.`,
      `**Send by the fastest accepted channel, with proof.** Online where the country allows it; otherwise by tracked international post, keeping a full copy and proof of submission. For Canada and Sweden, receipt is what counts.`,
      `**Note the ${REVIEW_YEAR + 1} deadlines.** The "End of ${REVIEW_YEAR + 1}" cells of the second table are your next to-do list.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `Switzerland: the French stamp is on the critical path`,
    text: `For a French resident, the Swiss claim (${CH_FORM.en}) must be stamped by the French tax administration before it goes to Switzerland. That stamp is not instant. France's Conseil d'État held on 2 June 2025 (decision no. 491270) that an action asking the State to compensate the loss arising from a foreign tax left with the taxpayer because of a fault of the French tax administration is admissible: such an action does not reopen the Swiss deadline and guarantees no compensation. If your ${chCohort} Swiss dividends are at stake, this is the first step to start.`,
  },
  { type: "h2", text: `Which mistakes cost a year of dividends?` },
  {
    type: "ul",
    items: [
      `**Counting date to date in a calendar-year-end country**, or the reverse. A Canadian dividend from March ${caCohort} does not expire in March ${REVIEW_YEAR} but on ${date(CLIFF_ISO, "en")}; an Italian dividend has its own date.`,
      `**Posting the file in the last week of December** to a country that requires receipt.`,
      `**Waiting for the residence certificate before starting.** The other documents can be prepared in parallel.`,
      `**Filing an incomplete claim "to stop the clock".** Depending on the country, an inadmissible claim can be rejected without preserving the deadline; the most common grounds are described in [our article on rejected claims](${articleHref("en", REJECTION_SLUG.en)}).`,
      `**Giving up on open years because the oldest ones are lost.** Each year has its own deadline.`,
      `**Relying on a general date for a country marked with an asterisk** (${names(verifyCountries, "en")}) without checking the specific case.`,
    ],
  },
  { type: "h2", text: `Your questions about the end-of-${REVIEW_YEAR} deadlines` },
  {
    type: "faq",
    items: [
      {
        question: `Until when can I reclaim withholding tax on my ${chCohort} dividends?`,
        answer: `It depends on the source country. For Switzerland and Finland, the window closes on ${date(CLIFF_ISO, "en")}. For Germany, Ireland or Belgium, ${chCohort} dividends generally remain claimable until the end of ${Number(deadlineIsoForYear(de, chCohort).slice(0, 4))}. For Canada and Portugal, they have been out of time since the end of ${Number(deadlineIsoForYear(ca, chCohort).slice(0, 4))}.`,
      },
      {
        question: `And for my ${caCohort} dividends?`,
        answer: `Only Canada and, as a general rule, Portugal close the ${caCohort} year on ${date(CLIFF_ISO, "en")}. In the other countries of the panel, ${caCohort} dividends remain claimable at least until the end of ${Number(deadlineIsoForYear(ch, caCohort).slice(0, 4))}.`,
      },
      {
        question: `Does the postmark count?`,
        answer: `Do not rely on it. Canada, Sweden and Finland require the claim to have reached them before the deadline. The other administrations do not address the point on their official pages. The only cautious approach is to have the file arrive before ${date(CLIFF_ISO, "en")}.`,
      },
      {
        question: `Can I file an incomplete claim to stop the clock, then complete it?`,
        answer: `It is risky. Admissibility rules vary from country to country, and a claim missing an essential document can be rejected. A complete file sent in mid-December is better than a partial one sent earlier.`,
      },
      {
        question: `Does my broker or bank handle this for me?`,
        answer: `Generally not. Unless you have subscribed to a specific service with your institution, reclaiming foreign tax already withheld is up to you: do not count on a deadline reminder.`,
      },
      {
        question: `What happens if my claim arrives after ${date(CLIFF_ISO, "en")}?`,
        answer: `For the countries and years concerned, the right to a refund has lapsed and the claim is rejected as late. As a general rule, administrations apply these time limits with no discretion. More recent years remain claimable.`,
      },
      {
        question: `Is there still time to delegate a file ${daysToCliff} days before the deadline?`,
        answer: `It mostly depends on how fast the documents can be gathered, the certificate of tax residence first. Our priority-handling option (${eur(priorityFee, "en")} per claim, indicative price from our grid) exists for these cases, but no one can guarantee that a claim started late will arrive in time.`,
      },
    ],
  },
  { type: "h2", text: `What to remember before ${date(CLIFF_ISO, "en")}` },
  {
    type: "p",
    text: `As a general rule, ${date(CLIFF_ISO, "en")} closes ${newestCohort} dividends in Canada and Portugal, ${chCohort} dividends in Switzerland and Finland, and older years in ${olderCohortCount} other countries; anniversary-date countries follow their own calendar. Letting the date pass costs the whole over-withheld amount for the year, with no way back and no offset in France.`,
  },
  {
    type: "p",
    text: `The next step takes two minutes: run your dividend lines through the calculator below to see which ones expire at the end of ${REVIEW_YEAR}, then request your residence certificate today. If you would rather not handle a year-end filing alone, [our published grid](${href("en", "pricing")}) describes the support offered, its success-based fee and the priority-handling option for claims close to their deadline. For a single country and a modest amount, you can perfectly well do it yourself.`,
  },
  {
    type: "ul",
    items: [
      `**Official sources, consulted on ${date(REVIEW_DATE, "en")}.**`,
      `Canada Revenue Agency, [Applying for a refund of tax overpayments](${CRA_URL.en}): receipt of form ${ca.refundForm.en} and starting point of the period.`,
      `Swiss Federal Tax Administration, [limitation periods for withholding tax refunds](${ESTV_URL}) (in French), page updated on 5 November ${REVIEW_YEAR}.`,
      `Skatteverket (Sweden), [Swedish withholding tax on dividends](${SKV_URL}): receipt before the end of year ${se.sol.years}.`,
      `Vero (Finland), [instructions for form 6164e](${VERO_URL}), page updated on 27 October ${REVIEW_YEAR}.`,
      `Agencia Tributaria (Spain), [Modelo 210, filing period](${AEAT_URL}): starting point of the ${es.sol.years}-year period.`,
      `Germany, [section 50c of the Income Tax Act (EStG)](${DE_LAW_URL}), paragraphs 3 and 5.`,
      `Skatteetaten (Norway), [Refunds of withholding tax on dividends for foreign shareholders](${NO_URL}).`,
      `Skattestyrelsen (Denmark), [Claiming refund of Danish dividend tax](${DK_URL}): period extended to ${DK_PUBLISHED_YEARS} years.`,
      `Federal Ministry of Finance (Austria), [refund of Austrian withholding tax](${AT_URL}) (in German); FPS Finance (Belgium), [Reimbursement of the withholding tax on movable property](${BE_URL.en}).`,
    ],
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Compute my dividends' deadlines`,
    note: `Free, no account: the deadline for each line, country by country.`,
  },
];

export const yearEnd2026RefundDeadlines: Article = {
  id: "year-end-2026-refund-deadlines",
  slug: {
    fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
    en: "foreign-dividends-refund-deadlines-31-december-2026",
  },
  category: "best",
  title: {
    fr: `Dividendes étrangers : les délais du 31 décembre 2026`,
    en: `Foreign dividends: what expires on 31 December 2026`,
  },
  description: {
    fr: `Retenue à la source sur dividendes étrangers : les années qui ne seront plus réclamables après le 31 décembre 2026, pays par pays, et comment déposer.`,
    en: `Withholding tax on foreign dividends: the years that can no longer be reclaimed after 31 December 2026, country by country, and how to file in time.`,
  },
  updated: REVIEW_DATE,
  readingMinutes: 15,
  content: { fr: frContent, en: enContent },
  relatedCountries: cliffCountries.map((c) => c.id),
};
