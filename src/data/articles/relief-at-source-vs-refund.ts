import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { COUNTRIES, GB_REIT_PID_RATE, getCountryById, recoveryGap, treatyRateFor } from "@/data/countries";
import type { Article, ArticleBlock } from "./types";

/**
 * COMPARISONS — "Relief at source or refund after the fact: which route for
 * each country?". Supports the /services/relief-at-source page.
 *
 * Rates and gaps come from @/data/countries. The `reliefAtSource` boolean of
 * the data layer has NOT been validated by a tax professional: the route
 * described for each country below was read on REVIEW_DATE on the official
 * pages listed in the URL constants (one administration per country), and the
 * wording stays cautious wherever the official page could not be read or does
 * not settle the point. Known gaps with the data layer are listed in
 * docs/validation-articles-2026-11-14.md.
 */

/** Real review date of this article. */
const REVIEW_DATE = "2026-11-15";

const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);
const eur = (n: number, locale: Locale) => formatCurrency(n, locale, "EUR", 0);
const date = (iso: string, locale: Locale) =>
  locale === "fr" ? formatDate(iso, locale).replace(/^1 /, "1er ") : formatDate(iso, locale);
/** Gap in percentage points for a French resident ("20", "11,375"…). */
const pts = (rate: number, locale: Locale) =>
  new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", { maximumFractionDigits: 3 }).format(
    rate * 100,
  );

const ch = getCountryById("CH")!;
const ie = getCountryById("IE")!;
const fi = getCountryById("FI")!;
const pt = getCountryById("PT")!;
const nl = getCountryById("NL")!;
const ca = getCountryById("CA")!;

const ptTreaty = treatyRateFor(pt, "FR");
const ptGap = recoveryGap(pt, "FR");

/** Illustrative example — hypothetical gross Portuguese dividends for one year. */
const EX_GROSS = 1_000;
const exWithheld = EX_GROSS * pt.statutoryRate;
const exOwed = EX_GROSS * ptTreaty;
const exRecover = EX_GROSS * ptGap;

/** Facts read on official pages (not parameters of the data layer). */
const FI_NOMINEE_RATE = 0.35;
const IE_V2A_VALIDITY_YEARS = 5;
const PT_21RFI_VALIDITY_YEARS = 1;
const NO_CERT_MAX_AGE_YEARS = 3;
const NO_SMALL_DIVIDEND_NOK = 10_000;
const IT_REFUND_MONTHS = 48;
const ES_CERT_VALIDITY_YEARS = 1;
const DE_ELECTRONIC_SINCE = "2023-01-01";

/** Official sources, read on REVIEW_DATE. */
const IRS_URL = "https://www.irs.gov/instructions/iw8ben";
const CRA_NR301_URL =
  "https://www.canada.ca/en/revenue-agency/services/forms-publications/information-on-forms-nr301-nr302-nr303.html";
const CRA_T4058_URL =
  "https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4058/non-residents-income-tax.html";
const IE_EXEMPTION_URL =
  "https://www.revenue.ie/en/companies-and-charities/dividend-withholding-tax/exemptions-for-non-residents.aspx";
const IE_REFUND_URL =
  "https://www.revenue.ie/en/companies-and-charities/dividend-withholding-tax/refunds-for-non-residents.aspx";
const PT_FORM_URL =
  "https://info.portaldasfinancas.gov.pt/pt/apoio_contribuinte/modelos_formularios/convencoes_dupla_trib_internacional/Documents/RFI_21_uk.pdf";
const PT_RULING_URL =
  "https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/informacoes_vinculativas/rendimento/DSRI/Documents/PIV_Modelo_21_RFI_validade.pdf";
const NO_FUTURE_URL =
  "https://www.skatteetaten.no/en/person/taxes/get-the-taxes-right/shares-and-securities/about-shares-and-securities/reduced-withholding-tax-on-dividends/future-dividends";
const NO_REFUND_URL =
  "https://www.skatteetaten.no/en/person/taxes/get-the-taxes-right/shares-and-securities/about-shares-and-securities/reduced-withholding-tax-on-dividends/refunds";
const JP_URL = "https://www.nta.go.jp/english/taxes/withholing/Information/13001.htm";
const AU_URL =
  "https://www.ato.gov.au/individuals-and-families/investments-and-assets/foreign-resident-investments/interest-unfranked-dividends-and-royalties";
const IT_URL =
  "https://www.agenziaentrate.gov.it/portale/web/guest/schede/rimborsi/convenzioni-contro-le-doppie-imposizioni/soggetti-non-residenti-in-italia";
const ES_URL =
  "https://sede.agenciatributaria.gob.es/Sede/no-residentes/irnr-sin-establecimiento-permanente/declaracion-irnr-sin-establecimiento-permanente/documentacion.html";
const FI_URL =
  "https://vero.fi/en/detailed-guidance/guidance/49133/payments-of-dividends-interest-and-royalties-to-nonresidents3/";
const SE_URL =
  "https://skatteverket.se/servicelankar/otherlanguages/inenglishengelska/individualsandemployees/declaringtaxesforindividuals/swedishwithholdingtaxondividends.106.7be5268414bea064694d3e5.html";
const AT_URL =
  "https://bmf.gv.at/themen/steuern/internationales-steuerrecht/rueckerstattung/rueckerstattung-oesterreichischer-abzugsteuer.html";
const DE_URL =
  "https://www.bzst.de/DE/Unternehmen/Kapitalertraege/Kapitalertragsteuerentlastung/Sonderkonstellation/Erstattungsverfahren_50c/erstattungsverfahren_50c_node.html";
const DE_EXEMPTION_URL =
  "https://www.bzst.de/DE/Unternehmen/Kapitalertraege/Kapitalertragsteuerentlastung/Sonderkonstellation/Freistellungsverfahren_50c/freistellungsverfahren_50c_node.html";
const AT_SOURCE_URL =
  "https://www.bmf.gv.at/themen/steuern/internationales-steuerrecht/rueckerstattung/entlastung-von-oesterreichischen-abzugsteuern-an-der-quelle.html";
const BE_NOTE_URL = "https://www.minfin.fgov.be/myminfin-rest/finform/public/pdf/2575";
const DK_URL = "https://skat.dk/data.aspx?oid=2244931";
const CH_URL = "https://www.estv.admin.ch/fr/remboursement-impot-anticipe";
const GB_URL = "https://www.gov.uk/hmrc-internal-manuals/investment-funds/ifm28220";

/** Canonical slugs of sibling articles referenced below. */
const W8BEN_2023_SLUG = {
  fr: "w-8ben-signe-en-2023-expire-31-decembre-2026",
  en: "w-8ben-signed-2023-expires-31-december-2026",
} as const;
const YEAR_END_SLUG = {
  fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
  en: "foreign-dividends-refund-deadlines-31-december-2026",
} as const;
const SWISS_SLUG = {
  fr: "impot-anticipe-suisse-35-recuperer-formulaire-83",
  en: "swiss-withholding-tax-35-refund-form-83",
} as const;
const FORMS_SLUG = {
  fr: "formulaires-remboursement-par-pays",
  en: "refund-forms-by-country",
} as const;
const RESIDENCE_CERT_SLUG = {
  fr: "certificat-residence-fiscale-formulaire-5000",
  en: "tax-residence-certificate-form-5000",
} as const;
const BROKER_SLUG = {
  fr: "retenue-a-la-source-ce-que-votre-courtier-ne-dit-pas",
  en: "withholding-tax-what-your-broker-wont-tell-you",
} as const;
const NOTHING_SLUG = {
  fr: "pays-ou-rien-a-recuperer",
  en: "countries-with-nothing-to-recover",
} as const;
const FRENCH_SHARES_SLUG = {
  fr: "actions-francaises-courtier-etranger-retenue",
  en: "french-shares-foreign-broker-withholding",
} as const;

type RouteStatus = "yes" | "depends" | "rare" | "no" | "na";

const STATUS_LABEL: Record<RouteStatus, Record<Locale, string>> = {
  yes: { fr: "Oui", en: "Yes" },
  depends: { fr: "Oui, selon l'intermédiaire", en: "Yes, depending on the intermediary" },
  rare: { fr: "Prévue par les textes, rare en pratique", en: "Provided for, rare in practice" },
  no: { fr: "Non", en: "No" },
  na: { fr: "Sans objet", en: "Not applicable" },
};

/**
 * One line per country of the data layer: preventive route, document, main
 * constraint. Text only: every rate shown in the table is computed from
 * @/data/countries. Order = from the most accessible route to "nothing to do".
 */
const ROUTES: {
  id: string;
  status: RouteStatus;
  how: Record<Locale, string>;
  constraint: Record<Locale, string>;
}[] = [
  {
    id: "US",
    status: "yes",
    how: {
      fr: `Formulaire W-8BEN remis à l'établissement qui tient le compte`,
      en: `Form W-8BEN given to the institution holding the account`,
    },
    constraint: {
      fr: `Expire à la fin de la troisième année civile qui suit la signature : à renouveler`,
      en: `Expires at the end of the third calendar year after signature: must be renewed`,
    },
  },
  {
    id: "CA",
    status: "yes",
    how: {
      fr: `Déclaration NR301, ou information équivalente, remise au payeur ou à l'intermédiaire (pas à l'administration)`,
      en: `Form NR301, or equivalent information, given to the payer or intermediary (not to the tax authority)`,
    },
    constraint: {
      fr: `Sans cette information, le payeur applique le taux plein ; à renouveler périodiquement et à chaque changement de situation`,
      en: `Without it the payer applies the full rate; to be renewed periodically and whenever your situation changes`,
    },
  },
  {
    id: "IE",
    status: "yes",
    how: {
      fr: `Déclaration d'exemption V2A, certifiée par l'administration fiscale française, remise à la société, à son agent ou à l'intermédiaire qualifié`,
      en: `Exemption declaration V2A, certified by the French tax authority, given to the company, its agent or the qualifying intermediary`,
    },
    constraint: {
      fr: `Valable jusqu'au 31 décembre de la cinquième année qui suit sa délivrance ; le visa français prend du temps`,
      en: `Valid until 31 December of the fifth year after it was issued; the French certification takes time`,
    },
  },
  {
    id: "PT",
    status: "yes",
    how: {
      fr: `Modelo 21-RFI accompagné d'une attestation de résidence fiscale, transmis par l'intermédiaire financier à l'entité qui retient l'impôt`,
      en: `Form 21-RFI with a tax residence certificate, forwarded by the financial intermediary to the entity withholding the tax`,
    },
    constraint: {
      fr: `Valable un an au plus ; doit arriver avant l'échéance de versement de l'impôt ; originaux exigés`,
      en: `Valid for one year at most; must arrive before the tax remittance date; originals required`,
    },
  },
  {
    id: "NO",
    status: "yes",
    how: {
      fr: `Déclaration de bénéficiaire effectif et attestation de résidence, remises au teneur de compte ou au dépositaire`,
      en: `Beneficial-owner self-declaration and certificate of residence, given to the account operator or custodian`,
    },
    constraint: {
      fr: `Avant le versement ; attestation de moins de trois ans ; sur un compte « nominee », tout dépend du dépositaire`,
      en: `Before payment; certificate less than three years old; on a nominee account everything depends on the custodian`,
    },
  },
  {
    id: "JP",
    status: "yes",
    how: {
      fr: `Formulaire 1 (« Application Form for Income Tax Convention »), déposé par l'intermédiaire du payeur`,
      en: `Form 1 ("Application Form for Income Tax Convention"), filed through the payer`,
    },
    constraint: {
      fr: `Au plus tard la veille du premier versement ; le circuit passe par l'agent payeur japonais`,
      en: `No later than the day before the first payment; the circuit runs through the Japanese paying agent`,
    },
  },
  {
    id: "AU",
    status: "yes",
    how: {
      fr: `Adresse de résidence à l'étranger communiquée au payeur ; pas de formulaire fiscal dédié à notre lecture`,
      en: `Overseas residential address notified to the payer; no dedicated tax form as far as we could read`,
    },
    constraint: {
      fr: `Ne concerne que la part « unfranked » ; les dividendes « fully franked » ne supportent aucune retenue`,
      en: `Only concerns the unfranked portion; fully franked dividends bear no withholding`,
    },
  },
  {
    id: "IT",
    status: "depends",
    how: {
      fr: `Demande d'application directe de la convention (Modello A et attestation de résidence) au substitut d'impôt italien`,
      en: `Request for direct application of the treaty (Form A and certificate of residence) to the Italian withholding agent`,
    },
    constraint: {
      fr: `Simple faculté : l'intermédiaire l'applique sous sa propre responsabilité, et peut refuser`,
      en: `An option, not a duty: the intermediary applies it at its own risk and may decline`,
    },
  },
  {
    id: "ES",
    status: "depends",
    how: {
      fr: `Certificat de résidence fiscale « au sens de la convention », transmis par la chaîne de dépositaires`,
      en: `Certificate of tax residence "within the meaning of the treaty", passed along the custody chain`,
    },
    constraint: {
      fr: `Certificat valable un an ; procédure entre établissements financiers, hors de la main de l'investisseur`,
      en: `Certificate valid for one year; a procedure between financial institutions, out of the investor's hands`,
    },
  },
  {
    id: "FI",
    status: "depends",
    how: {
      fr: `Identité complète et justificatif de résidence fournis au payeur ; pour des titres au « nominee », intermédiaire inscrit au registre finlandais`,
      en: `Full identification and proof of residence given to the payer; for nominee-registered shares, an intermediary on the Finnish register`,
    },
    constraint: {
      fr: `Sans identification du bénéficiaire, la retenue monte à ${pct(FI_NOMINEE_RATE, "fr")} sur les titres au « nominee »`,
      en: `Without identification of the beneficiary, withholding rises to ${pct(FI_NOMINEE_RATE, "en")} on nominee-registered shares`,
    },
  },
  {
    id: "SE",
    status: "depends",
    how: {
      fr: `Aucun formulaire propre à l'investisseur : l'agent payeur applique le bon taux s'il dispose des informations`,
      en: `No investor-side form: the paying agent applies the right rate if it holds the information`,
    },
    constraint: {
      fr: `L'administration suédoise renvoie vers l'établissement qui administre vos titres : à lui de dire si c'est possible`,
      en: `The Swedish Tax Agency refers you to the party administering your shareholding: it must say whether this is possible`,
    },
  },
  {
    id: "BE",
    status: "rare",
    how: {
      fr: `Formulaire 276 Div.-Aut., procédure simplifiée de réduction directe à la source, appliquée par la société distributrice sous sa responsabilité`,
      en: `Form 276 Div.-Aut., simplified procedure of reduction directly at source, applied by the distributing company at its own responsibility`,
    },
    constraint: {
      fr: `Selon la notice officielle, réservée aux actions nominatives (ou aux participations importantes) dont la société assure elle-même le service financier, formulaire visé reçu dans les dix jours du paiement ; pour des titres en compte-titres, la voie usuelle reste le remboursement, en règle générale`,
      en: `According to the official notes, limited to registered shares (or major holdings) for which the company itself provides the financial service, with the certified form received within ten days of payment; for shares in a securities account, the usual route remains the refund, as a general rule`,
    },
  },
  {
    id: "AT",
    status: "rare",
    how: {
      fr: `Dégrèvement à la source par la société distributrice, sous sa responsabilité`,
      en: `Relief at source by the distributing company, under its own liability`,
    },
    constraint: {
      fr: `Le ministère des Finances l'exclut notamment pour les revenus de capitaux versés par des banques (§ 5 de la DBA-Entlastungsverordnung) ; la voie documentée est le remboursement, avec pré-déclaration électronique, après la fin de l'année`,
      en: `The Ministry of Finance rules it out, among other cases, for investment income paid out by banks (section 5 of the DBA-Entlastungsverordnung); the documented route is the refund, with electronic pre-notification, after year-end`,
    },
  },
  {
    id: "CH",
    status: "no",
    how: {
      fr: `Aucune pour un particulier détenant des actions en portefeuille`,
      en: `None for an individual holding portfolio shares`,
    },
    constraint: {
      fr: `Remboursement par le formulaire 83, attesté par votre centre des finances publiques`,
      en: `Refund on Form 83, certified by your French tax office`,
    },
  },
  {
    id: "DE",
    status: "no",
    how: {
      fr: `Aucune pour un particulier : selon l'office fédéral, le certificat d'exonération est réservé à des sociétés étrangères détenant au moins 10 % du capital`,
      en: `None for an individual: according to the federal office, the exemption certificate is reserved for foreign companies holding at least 10% of the capital`,
    },
    constraint: {
      fr: `Remboursement à demander par voie électronique à l'office fédéral des impôts (BZSt)`,
      en: `Refund to be claimed electronically from the Federal Central Tax Office (BZSt)`,
    },
  },
  {
    id: "DK",
    status: "no",
    how: {
      fr: `Aucune voie préventive décrite par l'administration danoise`,
      en: `No preventive route described by the Danish tax authority`,
    },
    constraint: {
      fr: `Remboursement à demander en ligne ; dossier très documenté et instruction longue`,
      en: `Refund to be claimed online; heavily documented file and long processing`,
    },
  },
  {
    id: "GB",
    status: "na",
    how: {
      fr: `Pas de retenue sur les dividendes ordinaires : rien à demander`,
      en: `No withholding on ordinary dividends: nothing to request`,
    },
    constraint: {
      fr: `Exception : les distributions immobilières des REIT, payées sous déduction de ${pct(GB_REIT_PID_RATE, "fr")} ; l'excédent se réclame après coup`,
      en: `Exception: REIT property income distributions, paid under deduction of ${pct(GB_REIT_PID_RATE, "en")}; the excess is reclaimed afterwards`,
    },
  },
  {
    id: "NL",
    status: "na",
    how: {
      fr: `Le taux prélevé est déjà le taux conventionnel`,
      en: `The rate withheld is already the treaty rate`,
    },
    constraint: {
      fr: `Rien à réduire ni à réclamer dans le cas standard`,
      en: `Nothing to reduce or reclaim in the standard case`,
    },
  },
  {
    id: "FR",
    status: "na",
    how: {
      fr: `Un résident de France est imposé en France : la convention ne joue pas`,
      en: `A French resident is taxed in France: no treaty is involved`,
    },
    constraint: {
      fr: `Cas à part : actions françaises logées chez un courtier étranger`,
      en: `Special case: French shares held with a foreign broker`,
    },
  },
];

const routeRows = (locale: Locale): string[][] =>
  ROUTES.map((r) => {
    const c = getCountryById(r.id)!;
    const gap = recoveryGap(c, "FR");
    const rates =
      locale === "fr"
        ? `Retenue ${pct(c.statutoryRate, "fr")}, convention ${pct(treatyRateFor(c, "FR"), "fr")}`
        : `Withheld ${pct(c.statutoryRate, "en")}, treaty ${pct(treatyRateFor(c, "FR"), "en")}`;
    const gain =
      r.id === "FR"
        ? locale === "fr"
          ? `Sans objet pour un résident de France`
          : `Not applicable to a French resident`
        : `${rates} : ${pts(gap, locale)} ${locale === "fr" ? (gap * 100 >= 2 ? "points" : "point") : gap * 100 === 1 ? "point" : "points"}`;
    return [
      `[${c.name[locale]}](${countryHref(locale, c.slug[locale])})`,
      STATUS_LABEL[r.status][locale],
      r.how[locale],
      gain,
      r.constraint[locale],
    ];
  });

const countByStatus = (s: RouteStatus) => ROUTES.filter((r) => r.status === s).length;
const N_YES = countByStatus("yes");
const N_DEPENDS = countByStatus("depends");
const N_RARE = countByStatus("rare");
const N_NO = countByStatus("no");
const N_NA = countByStatus("na");

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `Deux voies, un même taux conventionnel`,
    text: `La **réduction à la source** (« relief at source ») fait appliquer le taux de la convention fiscale au moment où le dividende est versé ; le **remboursement** récupère après coup ce qui a été prélevé en trop. Sur les ${COUNTRIES.length} pays suivis par FiscalPlace, la voie préventive est ouverte à un particulier résident de France dans **${N_YES} pays**, dépend de l'intermédiaire dans **${N_DEPENDS}**, reste rare dans **${N_RARE}**, est fermée dans **${N_NO}** (Suisse, Allemagne, Danemark) et sans objet dans **${N_NA}**. Elle ne vaut jamais pour le passé. Pages officielles lues le ${date(REVIEW_DATE, "fr")}.`,
  },
  {
    type: "p",
    text: `Vous avez compris que vos dividendes étrangers supportent une retenue supérieure à ce que prévoit la convention fiscale. Reste la question pratique : faut-il courir après un remboursement chaque année, ou existe-t-il un papier à signer une fois pour que le bon taux s'applique tout seul ? Prenons un cas illustratif : Marc, résident fiscal de France, détient des actions américaines, suisses et portugaises. Pour les premières, un formulaire suffit. Pour les deuxièmes, aucun n'existe. Pour les troisièmes, tout dépend de la date à laquelle le formulaire arrive.`,
  },
  {
    type: "p",
    text: `Cet article compare les deux voies pays par pays : où la prévention est possible, avec quel document, pour quel gain, et à quelle condition. Chaque ligne a été relue sur la page de l'administration du pays concerné ; quand la page officielle ne tranche pas, nous l'écrivons.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Ce que cet article n'est pas`,
    text: `Une information générale, pas un avis sur votre situation ni une incitation à choisir tel établissement ou telle façon de détenir vos titres. Il vise un particulier résident fiscal de France qui détient des actions en direct. Les sociétés, les participations importantes, les fonds et les enveloppes (PEA, assurance-vie) suivent d'autres règles. Les procédures étrangères changent : vérifiez la page officielle le jour de votre démarche.`,
  },
  { type: "h2", text: `Réduction à la source (relief at source) : c'est quoi ?` },
  {
    type: "p",
    text: `La réduction à la source consiste à faire appliquer le taux plafonné par la convention fiscale dès le versement du dividende, au lieu du taux de droit commun du pays. Le trop-perçu n'existe alors jamais : il n'y a ni demande de remboursement, ni attente.`,
  },
  {
    type: "p",
    text: `Le mécanisme repose toujours sur la même idée : avant le versement, celui qui prélève l'impôt doit savoir qui vous êtes et où vous résidez. Selon le pays, cette preuve prend la forme d'un formulaire signé (le W-8BEN américain), d'une déclaration visée par l'administration fiscale française (la déclaration irlandaise V2A), d'une attestation de résidence, ou d'une simple adresse. Elle se remet presque toujours à un intermédiaire (votre établissement, le dépositaire, la société qui distribue), pas à l'administration étrangère.`,
  },
  {
    type: "p",
    text: `C'est aussi sa limite : la chaîne entière doit transmettre l'information. Si un seul maillon ne la relaie pas, le taux plein s'applique, même dans un pays où la voie existe. [Notre article sur ce que les courtiers ne disent pas](${articleHref("fr", BROKER_SLUG.fr)}) explique pourquoi cette transmission échoue souvent, et comment le vérifier sur un relevé.`,
  },
  { type: "h2", text: `Quelle différence entre réduction à la source et remboursement après coup ?` },
  {
    type: "p",
    text: `La réduction à la source agit avant le prélèvement et ne coûte que la préparation d'un document ; le remboursement agit après, auprès de l'administration étrangère, dans un délai limité. Les deux mènent au même taux final : celui de la convention.`,
  },
  {
    type: "table",
    caption: `Les deux voies vers le taux conventionnel, pour un particulier résident fiscal de France.`,
    headers: [`Critère`, `Réduction à la source`, `Remboursement après coup`],
    rows: [
      [`Moment`, `Avant le versement du dividende`, `Après le prélèvement, parfois seulement l'année suivante`],
      [`Interlocuteur`, `Votre intermédiaire, le dépositaire ou la société`, `L'administration fiscale du pays source`],
      [`Effet sur le passé`, `Aucun : elle ne vaut que pour les dividendes à venir`, `Rattrape les années encore ouvertes`],
      [`Trésorerie`, `Le bon montant arrive tout de suite`, `L'excédent est immobilisé pendant l'instruction, de quelques mois à plusieurs années selon le pays`],
      [`Risque principal`, `Document expiré ou non transmis : retour au taux plein, sans alerte`, `Délai de prescription dépassé : le droit est perdu`],
      [`Ce qui dépend de vous`, `Fournir le document à temps et le renouveler`, `Monter le dossier, avec les justificatifs de chaque dividende`],
      [`Ce qui ne dépend pas de vous`, `L'accord et la capacité de l'intermédiaire à transmettre`, `Le délai d'instruction de l'administration étrangère`],
    ],
  },
  {
    type: "p",
    text: `Les deux voies ne s'opposent pas : elles se complètent. La prévention protège les dividendes futurs ; le remboursement solde les années déjà prélevées, tant que [le délai de réclamation de chaque pays](${articleHref("fr", YEAR_END_SLUG.fr)}) n'est pas échu. C'est la lecture utile si vous avez des dividendes de 2022 à 2024 en attente.`,
  },
  { type: "h2", text: `Dans quels pays peut-on obtenir le taux réduit dès le versement ?` },
  {
    type: "p",
    text: `Sept pays offrent une voie préventive clairement documentée par leur administration : États-Unis, Canada, Irlande, Portugal, Norvège, Japon et Australie. Quatre autres la prévoient mais la laissent à la main de l'intermédiaire (Italie, Espagne, Finlande, Suède). La Suisse, l'Allemagne et le Danemark imposent le remboursement.`,
  },
  {
    type: "table",
    caption: `Voie préventive par pays pour un particulier résident fiscal de France détenant des actions en direct. Taux issus de la base FiscalPlace ; démarches lues sur les pages des administrations le ${date(REVIEW_DATE, "fr")}. Indications générales, à confirmer auprès de l'administration ou de votre intermédiaire avant toute démarche.`,
    headers: [`Pays`, `Voie préventive ?`, `Document ou démarche`, `Gain si elle fonctionne`, `Contrainte principale`],
    rows: routeRows("fr"),
  },
  {
    type: "p",
    text: `Trois lectures de ce tableau. D'abord, le gain n'a rien à voir avec la facilité : la [Finlande](${countryHref("fr", fi.slug.fr)}) (${pts(recoveryGap(fi, "FR"), "fr")} points) et l'[Irlande](${countryHref("fr", ie.slug.fr)}) (${pts(recoveryGap(ie, "FR"), "fr")} points) offrent les écarts les plus élevés, mais l'une dépend de l'intermédiaire et l'autre d'un visa de l'administration française. Ensuite, « oui » veut dire que le pays le permet, pas que votre établissement le fait : la réponse se lit sur votre relevé, ligne par ligne. Enfin, trois pays n'appellent aucune démarche, et [l'article sur les pays où il n'y a rien à récupérer](${articleHref("fr", NOTHING_SLUG.fr)}) détaille pourquoi.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce que nous n'avons pas pu confirmer`,
    text: `Pour la Belgique, les pages du Service public fédéral Finances n'ont pas pu être lues le ${date(REVIEW_DATE, "fr")} ; la ligne repose sur la notice explicative officielle du formulaire 276 Div.-Aut. (version 2014). Pour l'Autriche, le ministère des Finances exclut la réduction à la source dans plusieurs cas, dont les revenus versés par des banques, et documente surtout le remboursement. Pour l'Allemagne, la foire aux questions de l'office fédéral réserve le certificat d'exonération à des sociétés étrangères détenant au moins 10 % du capital. Les lignes belge et autrichienne sont à lire comme des règles générales.`,
  },
  { type: "h2", text: `Comment choisir entre les deux voies, dividende par dividende ?` },
  {
    type: "p",
    text: `La question se règle en cinq vérifications, dans cet ordre. Les trois premières dépendent du pays et du calendrier, les deux dernières de votre intermédiaire.`,
  },
  {
    type: "ol",
    items: [
      `**Le pays retient-il plus que le taux de la convention ?** Si non (${nl.name.fr}, dividendes britanniques ordinaires, dividendes australiens « fully franked »), il n'y a rien à faire. Si oui, continuez.`,
      `**Le dividende est-il déjà versé ?** Si oui, seule la voie du remboursement existe pour ce dividende : aucun formulaire préventif n'est rétroactif. Vérifiez le délai du pays, puis posez la question 3 pour les versements suivants.`,
      `**Le pays ouvre-t-il une voie préventive aux particuliers ?** Si non (Suisse, Allemagne, Danemark), le remboursement est le seul chemin : mieux vaut l'organiser une fois par an que le découvrir à la veille de la prescription.`,
      `**Votre intermédiaire accepte-t-il de recevoir et de transmettre le document ?** Posez-lui la question par écrit, pays par pays. Si la réponse est non ou reste vague, la voie préventive est fermée en pratique : prévoyez le remboursement.`,
      `**Le taux réduit apparaît-il sur le relevé du dividende suivant ?** C'est le seul contrôle qui compte. Si le taux plein revient, le document a expiré ou n'a pas suivi la chaîne : la différence se réclame après coup.`,
    ],
  },
  {
    type: "p",
    text: `Un document préventif n'est jamais acquis pour toujours. Le W-8BEN américain expire à la fin de la troisième année civile qui suit sa signature, la déclaration irlandaise V2A au 31 décembre de la ${IE_V2A_VALIDITY_YEARS}e année qui suit sa délivrance, le Modelo 21-RFI portugais au bout de ${PT_21RFI_VALIDITY_YEARS} an au plus, et l'attestation de résidence acceptée par la Norvège ne doit pas avoir plus de ${NO_CERT_MAX_AGE_YEARS} ans. Pour les titres américains, [l'article sur les W-8BEN signés en 2023](${articleHref("fr", W8BEN_2023_SLUG.fr)}) donne le calendrier d'expiration année par année.`,
  },
  { type: "h2", text: `Exemple : dividendes portugais, formulaire 21-RFI ou 22-RFI ?` },
  {
    type: "p",
    text: `Au [Portugal](${countryHref("fr", pt.slug.fr)}), le même droit passe par deux imprimés : le **Modelo 21-RFI** demande la dispense partielle de retenue avant le versement, le **Modelo 22-RFI** demande le remboursement après. Le premier ramène la retenue de ${pct(pt.statutoryRate, "fr")} à ${pct(ptTreaty, "fr")} ; le second rend les ${pts(ptGap, "fr")} points d'écart.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Hypothèse illustrative`,
    text: `Exemple chiffré pour ${eur(EX_GROSS, "fr")} de dividendes portugais bruts sur une année, montant choisi pour la lisibilité du calcul. Ce n'est ni une estimation de votre dossier, ni une promesse de remboursement, ni une indication sur un titre en particulier.`,
  },
  {
    type: "table",
    caption: `Même dividende portugais de ${eur(EX_GROSS, "fr")} bruts, selon que le Modelo 21-RFI est arrivé à temps ou non. Taux issus de la base FiscalPlace.`,
    headers: [`Étape`, `Avec le 21-RFI à temps`, `Sans le 21-RFI`],
    rows: [
      [`Retenue au versement`, eur(exOwed, "fr"), eur(exWithheld, "fr")],
      [`Impôt dû selon la convention`, eur(exOwed, "fr"), eur(exOwed, "fr")],
      [`Excédent à réclamer`, eur(0, "fr"), eur(exRecover, "fr")],
      [`Démarche restante`, `Aucune, hors renouvellement du formulaire`, `Modelo 22-RFI auprès de l'administration portugaise`],
    ],
  },
  {
    type: "ledger-example",
    withheldLabel: `Sans le 21-RFI : retenue portugaise (${pct(pt.statutoryRate, "fr")})`,
    withheldAmount: eur(exWithheld, "fr"),
    owedLabel: `Impôt dû selon la convention (${pct(ptTreaty, "fr")})`,
    owedAmount: eur(exOwed, "fr"),
    treatyRef: `Convention fiscale franco-portugaise, article sur les dividendes`,
    recoverLabel: `À réclamer par le Modelo 22-RFI (${pts(ptGap, "fr")} points)`,
    recoverAmount: eur(exRecover, "fr"),
    footnote: `Calcul : ${eur(EX_GROSS, "fr")} × (${pct(pt.statutoryRate, "fr")} − ${pct(ptTreaty, "fr")}). Avec un 21-RFI arrivé à temps, la retenue aurait été de ${eur(exOwed, "fr")} et cette ligne serait à zéro.`,
  },
  {
    type: "p",
    text: `Trois règles lues sur [les instructions officielles du Modelo 21-RFI](${PT_FORM_URL}) décident de tout. Le formulaire n'est valable qu'accompagné d'une attestation de résidence fiscale délivrée par l'administration française. Il est valable ${PT_21RFI_VALIDITY_YEARS} an au plus et expire le dernier jour de la période couverte par cette attestation. Il doit enfin parvenir à l'entité portugaise qui retient l'impôt au plus tard à l'échéance de versement de cet impôt ; pour des actions, c'est l'intermédiaire financier qui le transmet. Une [décision de l'administration portugaise](${PT_RULING_URL}) précise que l'entité payeuse doit détenir les originaux du formulaire et de l'attestation.`,
  },
  {
    type: "p",
    text: `Si l'une de ces conditions manque, la retenue passe à ${pct(pt.statutoryRate, "fr")} et le Modelo 22-RFI prend le relais. Le délai est court : en règle générale, ${pt.sol.years} ans à compter de la fin de l'année du dividende, ce qui fait du Portugal l'un des pays où le remboursement se perd le plus vite. Comme l'attestation de résidence conditionne les deux formulaires, [l'article sur le certificat de résidence fiscale](${articleHref("fr", RESIDENCE_CERT_SLUG.fr)}) est la suite logique : c'est la pièce qui prend le plus de temps à obtenir.`,
  },
  { type: "h2", text: `Que faire quand la réduction à la source n'existe pas ou n'a pas fonctionné ?` },
  {
    type: "p",
    text: `Il reste le remboursement, pays par pays, avec le formulaire de l'administration concernée et dans son délai. La prévention manquée ne fait perdre aucun droit : elle déplace seulement la démarche après le versement.`,
  },
  {
    type: "ul",
    items: [
      `**Suisse** : la retenue de ${pct(ch.statutoryRate, "fr")} se réclame avec le formulaire 83. [Le guide pas à pas de l'impôt anticipé suisse](${articleHref("fr", SWISS_SLUG.fr)}) détaille les pièces et le circuit, parce que c'est le pays où aucune alternative n'existe.`,
      `**Allemagne et Danemark** : la demande se fait en ligne, auprès de l'office fédéral allemand (voie électronique obligatoire depuis le ${date(DE_ELECTRONIC_SINCE, "fr")}) et de l'administration danoise.`,
      `**Pays où la prévention a échoué** : chaque administration prévoit un imprimé de rattrapage (22-RFI au Portugal, NR7-R au Canada, formulaire 11 au Japon, demande auprès de Revenue en Irlande, qui exige d'y joindre la déclaration d'exemption certifiée).`,
      `**Tous pays** : [le tableau des formulaires de remboursement par pays](${articleHref("fr", FORMS_SLUG.fr)}) donne l'imprimé à utiliser, ce qui évite de chercher sur dix sites d'administrations.`,
    ],
  },
  {
    type: "p",
    text: `Dans certains pays, une correction rapide existe avant le remboursement officiel : l'administration finlandaise indique que le payeur peut rectifier la retenue l'année même du versement, et l'administration norvégienne laisse au payeur un délai de correction avant d'accepter une demande. Demandez-le à votre intermédiaire avant de monter un dossier.`,
  },
  { type: "h2", text: `Quelles erreurs font perdre le bénéfice de la réduction à la source ?` },
  {
    type: "p",
    text: `Les échecs viennent presque toujours du calendrier ou de la chaîne de transmission, rarement du droit lui-même.`,
  },
  {
    type: "ul",
    items: [
      `**Croire que le formulaire vaut pour le passé.** Il ne s'applique qu'aux dividendes versés après sa prise en compte. Les années précédentes relèvent du remboursement.`,
      `**Laisser expirer le document.** Aucune administration ne prévient : le taux plein revient au premier dividende qui suit l'échéance.`,
      `**Remettre le document trop tard.** Au Japon, il doit être déposé au plus tard la veille du premier versement ; au Portugal, avant l'échéance de versement de l'impôt ; en Norvège, avant le versement.`,
      `**Supposer que tous les comptes transmettent.** Sur un compte où les titres sont regroupés sous le nom de l'établissement, votre identité peut ne pas remonter jusqu'au payeur. En Finlande, cela se paie par une retenue de ${pct(FI_NOMINEE_RATE, "fr")}.`,
      `**Confondre taux réduit et absence d'impôt.** Le taux conventionnel reste prélevé (sauf exonération, comme en Irlande ou en Finlande pour un résident de France) et le dividende reste à déclarer en France.`,
      `**Oublier un changement de situation.** Un déménagement à l'étranger, un changement d'établissement ou un transfert de titres remet le compteur à zéro : le document doit être refait.`,
    ],
  },
  { type: "h2", text: `Questions fréquentes sur la réduction à la source` },
  {
    type: "faq",
    items: [
      {
        question: `Relief at source, ça veut dire quoi en français ?`,
        answer: `C'est la réduction à la source : le taux prévu par la convention fiscale est appliqué au moment du versement du dividende, au lieu du taux de droit commun du pays. On parle aussi de dégrèvement à la source ou d'application directe de la convention. L'autre voie, le remboursement, récupère l'excédent après le prélèvement.`,
      },
      {
        question: `La réduction à la source rembourse-t-elle les retenues des années passées ?`,
        answer: `Non. Un formulaire préventif ne vaut que pour les dividendes versés après sa prise en compte par l'intermédiaire. Les retenues déjà prélevées en trop se réclament par la procédure de remboursement de chaque pays, tant que son délai n'est pas dépassé.`,
      },
      {
        question: `Est-ce que la réduction à la source est payante ?`,
        answer: `Les formulaires des administrations sont gratuits : W-8BEN, déclaration irlandaise V2A, Modelo 21-RFI portugais. Certains intermédiaires facturent en revanche le traitement de ces documents, et la préparation peut être confiée à un tiers contre rémunération. Demandez le tarif à votre établissement avant de commencer.`,
      },
      {
        question: `Mon courtier refuse de transmettre le formulaire : que puis-je faire ?`,
        answer: `La voie préventive est alors fermée en pratique pour ce compte, même si le pays la permet. Il reste le remboursement après coup auprès de l'administration du pays source, avec le formulaire et le délai propres à ce pays. Conservez la réponse écrite de votre établissement et les relevés de chaque dividende.`,
      },
      {
        question: `Pourquoi n'y a-t-il pas de réduction à la source pour les dividendes suisses ?`,
        answer: `Parce que la Suisse prélève d'abord son impôt anticipé de ${pct(ch.statutoryRate, "fr")}, puis rembourse l'excédent sur demande. Pour un particulier résident de France qui détient des actions en portefeuille, la procédure publiée par l'administration fédérale est le remboursement, par le formulaire 83.`,
      },
      {
        question: `Combien de temps un formulaire de réduction à la source reste-t-il valable ?`,
        answer: `Cela dépend du pays. Le W-8BEN américain expire à la fin de la troisième année civile qui suit sa signature. La déclaration irlandaise V2A vaut jusqu'au 31 décembre de la cinquième année qui suit sa délivrance. Le Modelo 21-RFI portugais vaut un an au plus. En Norvège, l'attestation de résidence ne doit pas avoir plus de trois ans.`,
      },
      {
        question: `Avec le taux réduit à la source, dois-je encore déclarer mes dividendes en France ?`,
        answer: `Oui. La réduction à la source ne concerne que l'impôt du pays étranger. Le dividende reste imposable en France et doit être déclaré ; l'impôt étranger resté à votre charge au taux conventionnel ouvre droit, en règle générale, à un crédit d'impôt.`,
      },
      {
        question: `Faut-il faire une démarche pour les petits dividendes norvégiens ?`,
        answer: `L'administration norvégienne indique qu'aucune attestation de résidence n'est exigée si les dividendes ordinaires attendus sur l'année restent inférieurs à ${new Intl.NumberFormat("fr-FR").format(NO_SMALL_DIVIDEND_NOK)} couronnes norvégiennes par société. La déclaration de bénéficiaire effectif reste demandée, et c'est l'intermédiaire qui applique le taux.`,
      },
    ],
  },
  { type: "h2", text: `Ce qu'il faut retenir` },
  {
    type: "p",
    text: `Les deux voies mènent au même taux, celui de la convention. La réduction à la source est la plus simple quand le pays la permet et que votre intermédiaire la transmet ; le remboursement est la seule qui rattrape le passé, et la seule tout court en Suisse, en Allemagne et au Danemark. Ne rien faire a un coût mesurable : chaque dividende versé au taux plein crée un excédent qu'il faudra réclamer, et chaque fin d'année en fait sortir une partie du délai, dès ${pt.sol.years} ans au Portugal et au ${ca.name.fr} en règle générale.`,
  },
  {
    type: "p",
    text: `La prochaine étape utile est de relever, pays par pays, le taux réellement appliqué sur vos derniers dividendes et de le comparer au taux conventionnel : [le simulateur](${href("fr", "simulator")}) donne l'écart en quelques secondes. Si vous préférez ne pas préparer seul les documents préventifs, [la page du service de réduction à la source](${href("fr", "serviceReliefAtSource")}) décrit ce qui est proposé, pour quels pays et à quelles conditions. Pour un cas voisin, celui des [actions françaises détenues chez un courtier étranger](${articleHref("fr", FRENCH_SHARES_SLUG.fr)}), un article séparé explique pourquoi une retenue apparaît alors qu'aucune convention ne devrait jouer.`,
  },
  {
    type: "ul",
    items: [
      `**Sources officielles, consultées le ${date(REVIEW_DATE, "fr")}.**`,
      `États-Unis : IRS, [Instructions for Form W-8BEN](${IRS_URL}).`,
      `Canada : Agence du revenu du Canada, [informations sur les formulaires NR301, NR302 et NR303](${CRA_NR301_URL}) et [guide T4058](${CRA_T4058_URL}) (remboursement NR7-R).`,
      `Irlande : Revenue, [Exemptions for non-residents](${IE_EXEMPTION_URL}) et [Refunds for non-residents](${IE_REFUND_URL}), pages publiées le 24 août 2026.`,
      `Portugal : Autoridade Tributária e Aduaneira, [Modelo 21-RFI et ses instructions](${PT_FORM_URL}) ; [fiche doctrinale n° 18800/2020](${PT_RULING_URL}).`,
      `Norvège : Skatteetaten, [Reduced withholding tax on future dividends](${NO_FUTURE_URL}) et [Refunds](${NO_REFUND_URL}).`,
      `Japon : National Tax Agency, [Procedures under income tax conventions](${JP_URL}).`,
      `Australie : Australian Taxation Office, [Interest, unfranked dividends and royalties](${AU_URL}).`,
      `Italie : Agenzia delle Entrate, [Soggetti non residenti in Italia](${IT_URL}) (délai de ${IT_REFUND_MONTHS} mois pour le remboursement).`,
      `Espagne : Agencia Tributaria, [documentation de la déclaration des non-résidents](${ES_URL}) (certificat valable ${ES_CERT_VALIDITY_YEARS} an).`,
      `Finlande : Verohallinto, [Payments of dividends, interest and royalties to non-residents](${FI_URL}).`,
      `Suède : Skatteverket, [Swedish withholding tax on dividends](${SE_URL}).`,
      `Belgique : Service public fédéral Finances, [notice explicative 276 Div. (Not.) (A), 2014](${BE_NOTE_URL}).`,
      `Autriche : ministère fédéral des Finances, [Rückerstattung österreichischer Abzugsteuer](${AT_URL}) et [Entlastung von österreichischen Abzugsteuern an der Quelle](${AT_SOURCE_URL}).`,
      `Allemagne : Bundeszentralamt für Steuern, [procédure de remboursement](${DE_URL}) et [procédure d'exonération](${DE_EXEMPTION_URL}).`,
      `Danemark : Skattestyrelsen, [Claiming refund of Danish dividend tax](${DK_URL}).`,
      `Suisse : Administration fédérale des contributions, [Remboursement de l'impôt anticipé](${CH_URL}).`,
      `Royaume-Uni : HMRC, [Investment Funds Manual, IFM28220](${GB_URL}).`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Mesurer l'écart sur mes dividendes étrangers`,
    note: `Gratuit, sans compte : le taux retenu comparé au taux de la convention, pays par pays.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In brief`,
    text: `**Relief at source** applies the tax-treaty rate at the moment the dividend is paid; a **refund** recovers afterwards what was withheld in excess. Across the ${COUNTRIES.length} countries FiscalPlace tracks, the preventive route is open to an individual French tax resident in **${N_YES} countries**, depends on the intermediary in **${N_DEPENDS}**, remains rare in **${N_RARE}**, is closed in **${N_NO}** (Switzerland, Germany, Denmark) and not applicable in **${N_NA}**. It never works for the past. Official pages read on ${date(REVIEW_DATE, "en")}.`,
  },
  {
    type: "p",
    text: `You have worked out that your foreign dividends bear more withholding than the tax treaty allows. The practical question follows: do you have to chase a refund every year, or is there a document to sign once so that the right rate simply applies? Take an illustrative case: Marc, a French tax resident, holds US, Swiss and Portuguese shares. For the first, one form is enough. For the second, none exists. For the third, everything depends on the date the form arrives.`,
  },
  {
    type: "p",
    text: `This article compares the two routes country by country: where prevention is possible, with which document, for what gain and on what condition. Each line was checked against the page of the relevant tax authority; where the official page does not settle the point, we say so.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `What this article is not`,
    text: `General information, not a view on your situation and not a prompt to choose a given institution or way of holding your securities. It addresses an individual French tax resident holding shares directly. Companies, substantial holdings, funds and wrappers (PEA, life insurance) follow other rules. Foreign procedures change: check the official page on the day you act.`,
  },
  { type: "h2", text: `What is relief at source?` },
  {
    type: "p",
    text: `Relief at source means having the rate capped by the tax treaty applied when the dividend is paid, instead of the country's default rate. The over-withholding then never exists: no refund claim, no waiting.`,
  },
  {
    type: "p",
    text: `The mechanism always rests on the same idea: before payment, whoever withholds the tax must know who you are and where you reside. Depending on the country, that proof is a signed form (the US W-8BEN), a declaration certified by the French tax authority (the Irish V2A), a certificate of residence, or simply an address. It almost always goes to an intermediary (your institution, the custodian, the distributing company), not to the foreign tax authority.`,
  },
  {
    type: "p",
    text: `That is also its limit: the whole chain has to pass the information on. If a single link does not relay it, the full rate applies, even in a country where the route exists. [Our article on what brokers do not tell you](${articleHref("en", BROKER_SLUG.en)}) explains why that transmission often fails, and how to check it on a statement.`,
  },
  { type: "h2", text: `What is the difference between relief at source and a refund?` },
  {
    type: "p",
    text: `Relief at source acts before the tax is taken and costs only the preparation of a document; a refund acts afterwards, with the foreign tax authority, within a limited period. Both lead to the same final rate: the treaty rate.`,
  },
  {
    type: "table",
    caption: `The two routes to the treaty rate, for an individual French tax resident.`,
    headers: [`Criterion`, `Relief at source`, `Refund after the fact`],
    rows: [
      [`Timing`, `Before the dividend is paid`, `After withholding, sometimes only the following year`],
      [`Counterparty`, `Your intermediary, the custodian or the company`, `The tax authority of the source country`],
      [`Effect on the past`, `None: it only covers future dividends`, `Catches up the years still open`],
      [`Cash flow`, `The right amount arrives immediately`, `The excess is tied up during processing, from a few months to several years depending on the country`],
      [`Main risk`, `Expired or untransmitted document: back to the full rate, with no warning`, `Limitation period missed: the right is lost`],
      [`What depends on you`, `Providing the document in time and renewing it`, `Building the file, with evidence for each dividend`],
      [`What does not`, `The intermediary's willingness and ability to transmit`, `The foreign authority's processing time`],
    ],
  },
  {
    type: "p",
    text: `The two routes are complementary, not rival. Prevention protects future dividends; a refund settles the years already withheld, as long as [each country's claim deadline](${articleHref("en", YEAR_END_SLUG.en)}) has not passed. That is the useful next read if you have 2022 to 2024 dividends outstanding.`,
  },
  { type: "h2", text: `In which countries can you get the reduced rate at payment?` },
  {
    type: "p",
    text: `Seven countries offer a preventive route clearly documented by their tax authority: the United States, Canada, Ireland, Portugal, Norway, Japan and Australia. Four more provide for it but leave it in the intermediary's hands (Italy, Spain, Finland, Sweden). Switzerland, Germany and Denmark require a refund.`,
  },
  {
    type: "table",
    caption: `Preventive route by country for an individual French tax resident holding shares directly. Rates from the FiscalPlace database; procedures read on the tax authorities' pages on ${date(REVIEW_DATE, "en")}. General indications, to be confirmed with the authority or your intermediary before acting.`,
    headers: [`Country`, `Preventive route?`, `Document or step`, `Gain if it works`, `Main constraint`],
    rows: routeRows("en"),
  },
  {
    type: "p",
    text: `Three ways to read this table. First, the gain has nothing to do with ease: [Finland](${countryHref("en", fi.slug.en)}) (${pts(recoveryGap(fi, "FR"), "en")} points) and [Ireland](${countryHref("en", ie.slug.en)}) (${pts(recoveryGap(ie, "FR"), "en")} points) show the widest gaps, yet one depends on the intermediary and the other on a certification by the French tax authority. Second, "yes" means the country allows it, not that your institution does it: the answer is on your statement, line by line. Third, three countries call for no action at all, and [the article on countries with nothing to recover](${articleHref("en", NOTHING_SLUG.en)}) explains why.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `What we could not confirm`,
    text: `For Belgium, the Federal Public Service Finance pages could not be read on ${date(REVIEW_DATE, "en")}; the line rests on the official explanatory notes to Form 276 Div.-Aut. (2014 version). For Austria, the Ministry of Finance rules out relief at source in several cases, including income paid out by banks, and mainly documents the refund. For Germany, the federal office's FAQ reserves the exemption certificate for foreign companies holding at least 10% of the capital. Read the Belgian and Austrian lines as general rules.`,
  },
  { type: "h2", text: `How do you choose between the two routes, dividend by dividend?` },
  {
    type: "p",
    text: `Five checks, in this order. The first three depend on the country and the calendar, the last two on your intermediary.`,
  },
  {
    type: "ol",
    items: [
      `**Does the country withhold more than the treaty rate?** If not (the ${nl.name.en}, ordinary UK dividends, fully franked Australian dividends), there is nothing to do. If so, carry on.`,
      `**Has the dividend already been paid?** If so, only the refund route exists for that dividend: no preventive form is retroactive. Check the country's deadline, then ask question 3 for the next payments.`,
      `**Does the country open a preventive route to individuals?** If not (Switzerland, Germany, Denmark), the refund is the only path: better to organise it once a year than to discover it on the eve of the limitation date.`,
      `**Will your intermediary accept and transmit the document?** Ask in writing, country by country. If the answer is no or stays vague, the preventive route is closed in practice: plan for a refund.`,
      `**Does the reduced rate show on the next dividend statement?** That is the only check that counts. If the full rate is back, the document has expired or did not travel up the chain: the difference is reclaimed afterwards.`,
    ],
  },
  {
    type: "p",
    text: `A preventive document is never good for ever. The US W-8BEN expires at the end of the third calendar year after signature, the Irish V2A declaration on 31 December of the ${IE_V2A_VALIDITY_YEARS}th year after it was issued, the Portuguese Form 21-RFI after ${PT_21RFI_VALIDITY_YEARS} year at most, and the certificate of residence accepted by Norway must be no more than ${NO_CERT_MAX_AGE_YEARS} years old. For US securities, [the article on W-8BENs signed in 2023](${articleHref("en", W8BEN_2023_SLUG.en)}) gives the expiry calendar year by year.`,
  },
  { type: "h2", text: `Example: Portuguese dividends, Form 21-RFI or Form 22-RFI?` },
  {
    type: "p",
    text: `In [Portugal](${countryHref("en", pt.slug.en)}), the same entitlement runs through two forms: **Form 21-RFI** claims partial exemption from withholding before payment, **Form 22-RFI** claims the refund afterwards. The first brings withholding down from ${pct(pt.statutoryRate, "en")} to ${pct(ptTreaty, "en")}; the second returns the ${pts(ptGap, "en")}-point gap.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Illustrative assumption`,
    text: `Worked example for ${eur(EX_GROSS, "en")} of gross Portuguese dividends over one year, an amount chosen to keep the arithmetic readable. It is not an estimate of your file, not a promise of refund, and not a pointer to any particular security.`,
  },
  {
    type: "table",
    caption: `The same Portuguese dividend of ${eur(EX_GROSS, "en")} gross, depending on whether Form 21-RFI arrived in time. Rates from the FiscalPlace database.`,
    headers: [`Step`, `With the 21-RFI in time`, `Without the 21-RFI`],
    rows: [
      [`Withheld at payment`, eur(exOwed, "en"), eur(exWithheld, "en")],
      [`Tax owed under the treaty`, eur(exOwed, "en"), eur(exOwed, "en")],
      [`Excess to reclaim`, eur(0, "en"), eur(exRecover, "en")],
      [`Remaining step`, `None, apart from renewing the form`, `Form 22-RFI with the Portuguese tax authority`],
    ],
  },
  {
    type: "ledger-example",
    withheldLabel: `Without the 21-RFI: Portuguese withholding (${pct(pt.statutoryRate, "en")})`,
    withheldAmount: eur(exWithheld, "en"),
    owedLabel: `Tax owed under the treaty (${pct(ptTreaty, "en")})`,
    owedAmount: eur(exOwed, "en"),
    treatyRef: `France–Portugal tax treaty, dividends article`,
    recoverLabel: `To reclaim on Form 22-RFI (${pts(ptGap, "en")} points)`,
    recoverAmount: eur(exRecover, "en"),
    footnote: `Calculation: ${eur(EX_GROSS, "en")} × (${pct(pt.statutoryRate, "en")} − ${pct(ptTreaty, "en")}). With a 21-RFI in time, withholding would have been ${eur(exOwed, "en")} and this line would be zero.`,
  },
  {
    type: "p",
    text: `Three rules read in [the official instructions for Form 21-RFI](${PT_FORM_URL}) decide everything. The form is only valid with a tax residence certificate issued by the French tax authority. It is valid for ${PT_21RFI_VALIDITY_YEARS} year at most and expires on the last day of the period covered by that certificate. And it must reach the Portuguese entity withholding the tax no later than the date that tax is due; for shares, the financial intermediary forwards it. A [ruling by the Portuguese tax authority](${PT_RULING_URL}) adds that the paying entity must hold the originals of the form and the certificate.`,
  },
  {
    type: "p",
    text: `If any of those conditions is missing, withholding goes to ${pct(pt.statutoryRate, "en")} and Form 22-RFI takes over. The window is short: as a general rule, ${pt.sol.years} years from the end of the year of the dividend, which makes Portugal one of the countries where refunds lapse fastest. Since the residence certificate conditions both forms, [the article on the French tax residence certificate](${articleHref("en", RESIDENCE_CERT_SLUG.en)}) is the logical next read: it is the document that takes longest to obtain.`,
  },
  { type: "h2", text: `What if relief at source does not exist or did not work?` },
  {
    type: "p",
    text: `The refund remains, country by country, on the relevant authority's form and within its deadline. Missing prevention loses no right: it only moves the step to after payment.`,
  },
  {
    type: "ul",
    items: [
      `**Switzerland**: the ${pct(ch.statutoryRate, "en")} withholding is reclaimed on Form 83. [The step-by-step guide to Swiss withholding tax](${articleHref("en", SWISS_SLUG.en)}) details the documents and the circuit, because it is the country where no alternative exists.`,
      `**Germany and Denmark**: the claim is filed online, with the German federal office (electronic filing mandatory since ${date(DE_ELECTRONIC_SINCE, "en")}) and the Danish tax authority.`,
      `**Countries where prevention failed**: each authority provides a catch-up form (22-RFI in Portugal, NR7-R in Canada, Form 11 in Japan, a claim to Revenue in Ireland, which requires the certified exemption declaration to be attached).`,
      `**All countries**: [the table of refund forms by country](${articleHref("en", FORMS_SLUG.en)}) gives the form to use, which saves searching ten tax-authority websites.`,
    ],
  },
  {
    type: "p",
    text: `In some countries a quick correction exists before the official refund: the Finnish Tax Administration says the payer can adjust the withholding in the year of payment, and the Norwegian Tax Administration gives the payer a correction window before it accepts a claim. Ask your intermediary before building a file.`,
  },
  { type: "h2", text: `Which mistakes lose the benefit of relief at source?` },
  {
    type: "p",
    text: `Failures nearly always come from timing or from the transmission chain, rarely from the entitlement itself.`,
  },
  {
    type: "ul",
    items: [
      `**Believing the form covers the past.** It only applies to dividends paid after it has been taken into account. Earlier years go through the refund.`,
      `**Letting the document expire.** No authority sends a reminder: the full rate returns on the first dividend after expiry.`,
      `**Handing the document in too late.** In Japan it must be filed no later than the day before the first payment; in Portugal, before the tax remittance date; in Norway, before payment.`,
      `**Assuming every account transmits.** On an account where securities are pooled under the institution's name, your identity may never reach the payer. In Finland that costs a ${pct(FI_NOMINEE_RATE, "en")} withholding.`,
      `**Confusing a reduced rate with no tax.** The treaty rate is still withheld (unless exempt, as in Ireland or Finland for a French resident) and the dividend must still be declared in France.`,
      `**Forgetting a change of circumstances.** Moving abroad, changing institution or transferring securities resets the clock: the document has to be redone.`,
    ],
  },
  { type: "h2", text: `Frequently asked questions about relief at source` },
  {
    type: "faq",
    items: [
      {
        question: `What does relief at source mean?`,
        answer: `It means the rate set by the tax treaty is applied when the dividend is paid, instead of the country's default rate. It is also called reduction at source or direct application of the treaty. The other route, the refund, recovers the excess after it has been withheld.`,
      },
      {
        question: `Does relief at source give back withholding from past years?`,
        answer: `No. A preventive form only covers dividends paid after the intermediary has taken it into account. Tax already over-withheld is reclaimed through each country's refund procedure, as long as its deadline has not passed.`,
      },
      {
        question: `Do you have to pay for relief at source?`,
        answer: `The tax authorities' forms are free: W-8BEN, Irish V2A declaration, Portuguese Form 21-RFI. Some intermediaries do charge for processing them, and preparation can be handed to a third party for a fee. Ask your institution for its price before you start.`,
      },
      {
        question: `My broker refuses to pass the form on: what can I do?`,
        answer: `The preventive route is then closed in practice for that account, even if the country allows it. What remains is a refund from the source country's tax authority, on that country's form and within its deadline. Keep your institution's written answer and the statement for each dividend.`,
      },
      {
        question: `Why is there no relief at source on Swiss dividends?`,
        answer: `Because Switzerland first withholds its ${pct(ch.statutoryRate, "en")} tax and then refunds the excess on request. For an individual French resident holding portfolio shares, the procedure published by the federal tax administration is the refund, on Form 83.`,
      },
      {
        question: `How long does a relief-at-source form stay valid?`,
        answer: `It depends on the country. The US W-8BEN expires at the end of the third calendar year after signature. The Irish V2A declaration runs until 31 December of the fifth year after it was issued. The Portuguese Form 21-RFI lasts one year at most. In Norway the certificate of residence must be no more than three years old.`,
      },
      {
        question: `With the reduced rate at source, do I still declare my dividends in France?`,
        answer: `Yes. Relief at source only concerns the foreign country's tax. The dividend remains taxable in France and must be declared; the foreign tax left at the treaty rate gives rise, as a general rule, to a tax credit.`,
      },
      {
        question: `Is any step needed for small Norwegian dividends?`,
        answer: `The Norwegian Tax Administration states that no certificate of residence is required if the ordinary dividends expected for the year stay below NOK ${new Intl.NumberFormat("en-GB").format(NO_SMALL_DIVIDEND_NOK)} per company. The beneficial-owner declaration is still requested, and it is the intermediary that applies the rate.`,
      },
    ],
  },
  { type: "h2", text: `Key takeaways` },
  {
    type: "p",
    text: `Both routes lead to the same rate, the treaty rate. Relief at source is the simplest when the country allows it and your intermediary transmits it; a refund is the only one that catches up the past, and the only one at all in Switzerland, Germany and Denmark. Doing nothing has a measurable cost: every dividend paid at the full rate creates an excess that will have to be claimed, and every year-end pushes part of it past the deadline, after as little as ${pt.sol.years} years in Portugal and ${ca.name.en} as a general rule.`,
  },
  {
    type: "p",
    text: `The useful next step is to note, country by country, the rate actually applied to your latest dividends and compare it with the treaty rate: [the simulator](${href("en", "simulator")}) shows the gap in seconds. If you would rather not prepare the preventive documents alone, [the relief-at-source service page](${href("en", "serviceReliefAtSource")}) describes what is offered, for which countries and on what terms. For a neighbouring case, [French shares held with a foreign broker](${articleHref("en", FRENCH_SHARES_SLUG.en)}), a separate article explains why withholding appears although no treaty should be involved.`,
  },
  {
    type: "ul",
    items: [
      `**Official sources, read on ${date(REVIEW_DATE, "en")}.**`,
      `United States: IRS, [Instructions for Form W-8BEN](${IRS_URL}).`,
      `Canada: Canada Revenue Agency, [information on Forms NR301, NR302 and NR303](${CRA_NR301_URL}) and [guide T4058](${CRA_T4058_URL}) (NR7-R refund).`,
      `Ireland: Revenue, [Exemptions for non-residents](${IE_EXEMPTION_URL}) and [Refunds for non-residents](${IE_REFUND_URL}), pages published 24 August 2026.`,
      `Portugal: Autoridade Tributária e Aduaneira, [Form 21-RFI and its instructions](${PT_FORM_URL}); [ruling no. 18800/2020](${PT_RULING_URL}).`,
      `Norway: Skatteetaten, [Reduced withholding tax on future dividends](${NO_FUTURE_URL}) and [Refunds](${NO_REFUND_URL}).`,
      `Japan: National Tax Agency, [Procedures under income tax conventions](${JP_URL}).`,
      `Australia: Australian Taxation Office, [Interest, unfranked dividends and royalties](${AU_URL}).`,
      `Italy: Agenzia delle Entrate, [Soggetti non residenti in Italia](${IT_URL}) (${IT_REFUND_MONTHS}-month refund deadline).`,
      `Spain: Agencia Tributaria, [non-resident return documentation](${ES_URL}) (certificate valid for ${ES_CERT_VALIDITY_YEARS} year).`,
      `Finland: Verohallinto, [Payments of dividends, interest and royalties to non-residents](${FI_URL}).`,
      `Sweden: Skatteverket, [Swedish withholding tax on dividends](${SE_URL}).`,
      `Belgium: Federal Public Service Finance, [explanatory note 276 Div. (Not.) (A), 2014](${BE_NOTE_URL}).`,
      `Austria: Federal Ministry of Finance, [Rückerstattung österreichischer Abzugsteuer](${AT_URL}) and [Entlastung von österreichischen Abzugsteuern an der Quelle](${AT_SOURCE_URL}).`,
      `Germany: Bundeszentralamt für Steuern, [refund procedure](${DE_URL}) and [exemption procedure](${DE_EXEMPTION_URL}).`,
      `Denmark: Skattestyrelsen, [Claiming refund of Danish dividend tax](${DK_URL}).`,
      `Switzerland: Federal Tax Administration, [refund of withholding tax](${CH_URL}).`,
      `United Kingdom: HMRC, [Investment Funds Manual, IFM28220](${GB_URL}).`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Measure the gap on my foreign dividends`,
    note: `Free, no account: the rate withheld compared with the treaty rate, country by country.`,
  },
];

export const reliefAtSourceVsRefund: Article = {
  id: "relief-at-source-vs-refund",
  slug: {
    fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
    en: "relief-at-source-vs-refund-foreign-dividends",
  },
  category: "comparisons",
  title: {
    fr: `Réduction à la source ou remboursement : pays par pays`,
    en: `Relief at source or refund: country by country`,
  },
  description: {
    fr: `Dividendes étrangers : où obtenir le taux conventionnel dès le versement, avec quel formulaire, et où seul le remboursement existe. ${COUNTRIES.length} pays comparés.`,
    en: `Foreign dividends: where to get the treaty rate at payment, with which form, and where only a refund exists. ${COUNTRIES.length} countries compared.`,
  },
  updated: REVIEW_DATE,
  readingMinutes: 14,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["PT", "US", "IE", "CH", "NO"],
};
