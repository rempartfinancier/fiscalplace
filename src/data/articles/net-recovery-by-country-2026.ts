import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById, recoveryGap, solDeadline, treatyRateFor, DATA_VERSION, type CountryTaxProfile } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * COST — "How much will you really keep?" Net amount after the success fee,
 * country by country, for a French tax resident, with real timelines and the
 * traps that destroy the net.
 *
 * Sources consulted on 22/12/2026:
 *  - Swiss Federal Tax Administration (estv.admin.ch, "délais de prescription,
 *    remboursement de l'impôt anticipé"): claim must be filed within 3 years
 *    of the end of the calendar year in which the taxable payment fell due;
 *    not extendable in principle. Matches countries.ts (CH).
 *  - German EStG §50c (gesetze-im-internet.de): refund claim period is four
 *    years from the end of the calendar year of the income. Matches countries.ts (DE).
 *  - Other countries (CA, SE, IT, ES): figures come from @/data/countries
 *    (reviewed 2026-06/07) and the official pages already read for
 *    year-end-2026-refund-deadlines on 2026-11-14; not re-read today, hence
 *    the "to be verified" wording in the text. Processing times are observed
 *    ranges only, never a commitment.
 * Every rate, deadline and price is computed from @/data/countries and
 * @/config/pricing. All amounts are illustrative hypotheses, no client case.
 */

const REVIEW_DATE = "2026-12-22";
const CLIFF_ISO = "2026-12-31";
const daysLeft = Math.round(
  (Date.parse(`${CLIFF_ISO}T12:00:00Z`) - Date.parse(`${REVIEW_DATE}T12:00:00Z`)) / 86_400_000,
);

const ch = getCountryById("CH")!;
const de = getCountryById("DE")!;
const ca = getCountryById("CA")!;
const se = getCountryById("SE")!;
const it = getCountryById("IT")!;
const es = getCountryById("ES")!;
const gb = getCountryById("GB")!;
const nl = getCountryById("NL")!;

const eur = (n: number, locale: Locale) => {
  const v = Math.round(n * 100) / 100;
  return formatCurrency(v, locale, "EUR", Number.isInteger(v) ? 0 : 2);
};
const pct = (r: number, locale: Locale) => formatPercent(r, locale, 3);
const pct1 = (r: number, locale: Locale) => formatPercent(r, locale, 1);
const date = (iso: string, locale: Locale) => formatDate(iso, locale);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);

const [tier1, tier2, tier3] = PRICING.successFeeTiers;
const FLOOR = PRICING.floorFee;
const CAP = PRICING.capFee;
const PRIORITY = PRICING.fixedServices.priorityHandling;
const CERT = PRICING.fixedServices.residenceCertificate;
/** Recoverable amount above which the floor no longer applies. */
const floorBreakEven = Math.round(FLOOR / tier1.rate);

const gap = (c: CountryTaxProfile) => recoveryGap(c, "FR");

/** Illustrative gross dividends, cumulated over the claimable years, one claim per country. */
const CASES: { c: CountryTaxProfile; gross: number }[] = [
  { c: ch, gross: 6_000 },
  { c: de, gross: 4_000 },
  { c: se, gross: 3_000 },
  { c: it, gross: 2_000 },
  { c: ca, gross: 1_500 },
  { c: es, gross: 1_200 },
];
const calc = (c: CountryTaxProfile, gross: number) => {
  const recoverable = gross * gap(c);
  const k = computeCommission(recoverable);
  return { gross, recoverable, fee: k.fee, net: k.net, eff: k.effectiveRate, floor: k.floorApplied, withheld: gross * c.statutoryRate };
};
const R = Object.fromEntries(CASES.map(({ c, gross }) => [c.id, calc(c, gross)])) as Record<string, ReturnType<typeof calc>>;

const years = (c: CountryTaxProfile, l: Locale) => (l === "fr" ? `${c.sol.years} ans` : `${c.sol.years} years`);

function netRows(l: Locale): string[][] {
  return CASES.map(({ c }) => {
    const r = R[c.id];
    return [
      `[${c.name[l]}](${countryHref(l, c.slug[l])})`,
      eur(r.gross, l),
      `${pct(c.statutoryRate, l)} → ${pct(treatyRateFor(c, "FR"), l)}`,
      eur(r.recoverable, l),
      `${eur(r.fee, l)}${r.floor ? (l === "fr" ? " (plancher)" : " (floor)") : ""}`,
      eur(r.net, l),
      pct1(r.net / r.recoverable, l),
    ];
  });
}

/** Gross dividend below which the net is zero (recoverable <= floor) and below which the floor still applies. */
function thresholdRows(l: Locale): string[][] {
  return CASES.map(({ c }) => [
    c.name[l],
    pct(gap(c), l),
    eur(FLOOR / gap(c), l),
    eur(floorBreakEven / gap(c), l),
    eur((FLOOR * 2) / gap(c), l),
  ]);
}

const GRID_AMOUNTS = [50, 200, 450, 1_200, 5_000, 20_000];
function gridRows(l: Locale): string[][] {
  return GRID_AMOUNTS.map((a) => {
    const k = computeCommission(a);
    return [
      eur(a, l),
      `${eur(k.fee, l)}${k.floorApplied ? (l === "fr" ? " (plancher)" : " (floor)") : ""}`,
      pct1(k.effectiveRate, l),
      eur(k.net, l),
    ];
  });
}

// Bundling example: Spain, 400 € gross per year over three years.
const esYear = 400;
const esOneYear = calc(es, esYear);
const esThree = calc(es, esYear * 3);
const esThreeSeparate = esOneYear.net * 3;

// Priority handling & certificate effect on a mid-size claim (Canada case).
const caNetAfterExtras = R.CA.net - PRIORITY;
const chNetAfterCert = R.CH.net - CERT;

// DIY break-even: fee / hourly value.
const hours = (fee: number, hourly: number) => Math.round(fee / hourly);

/** Last dividend year still claimable after 31/12/2026 for calendar-year-end countries. */
const lastYear = (c: CountryTaxProfile) => 2026 - c.sol.years;
const itOldest = (l: Locale) => {
  // dividend paid on this date would expire exactly today under the anniversary rule
  const d = new Date(`${REVIEW_DATE}T12:00:00`);
  d.setFullYear(d.getFullYear() - it.sol.years);
  return date(isoOf(d), l);
};
const itExample = isoOf(solDeadline(it, "2023-03-15"));

const S = {
  guide: { fr: "guide-achat-recuperation-retenue-a-la-source", en: "buying-guide-withholding-tax-recovery-service" },
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  nothingDone: { fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source", en: "true-cost-of-doing-nothing-withholding-tax" },
  sol: { fr: "classement-delais-prescription-par-pays", en: "statute-of-limitations-ranking-by-country" },
  best: { fr: "meilleurs-pays-recuperation-resident-francais", en: "best-countries-for-recovery-french-resident" },
  diy: { fr: "faire-soi-meme-vs-deleguer-remboursement", en: "diy-vs-delegating-your-refund-claim" },
  rejections: { fr: "7-raisons-rejet-demande-remboursement", en: "7-reasons-withholding-refund-claims-get-rejected" },
  missed: { fr: "delai-de-prescription-depasse-que-faire", en: "missed-the-statute-of-limitations-what-now" },
  nothing: { fr: "pays-ou-rien-a-recuperer", en: "countries-with-nothing-to-recover" },
  yearEnd: { fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026", en: "foreign-dividends-refund-deadlines-31-december-2026" },
  forms: { fr: "formulaires-remboursement-par-pays", en: "refund-forms-by-country" },
} as const;

const SLUG = {
  fr: "net-apres-commission-recuperation-retenue-par-pays-2026",
  en: "net-after-fee-withholding-tax-recovery-by-country-2026",
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: "Le net, pas le montant récupérable",
    text: `Sur une récupération de retenue à la source, ce qui compte n'est pas le montant « récupérable » mais le **net** qui arrive sur votre compte. Dans nos six cas illustratifs, il va de ${eur(R.ES.net, "fr")} (Espagne, petit dossier : le plancher de ${eur(FLOOR, "fr")} absorbe presque tout) à ${eur(R.CH.net, "fr")} (Suisse, ${eur(R.CH.recoverable, "fr")} récupérables, commission de ${eur(R.CH.fee, "fr")}). La commission est marginale par tranche (${pct(tier1.rate, "fr")} jusqu'à ${eur(tier1.upTo, "fr")}, puis ${pct(tier2.rate, "fr")}, ${pct(tier3.rate, "fr")}…), avec un plancher de ${eur(FLOOR, "fr")} et un plafond de ${eur(CAP, "fr")} par dossier, et rien si la demande échoue. Règle pratique : sous environ ${eur(floorBreakEven, "fr")} de trop-perçu, le plancher pèse plus lourd que le pourcentage ; sous ${eur(FLOOR, "fr")}, le net est nul. Et nous sommes le **${date(REVIEW_DATE, "fr")}** : il reste ${daysLeft} jours avant l'échéance du ${date(CLIFF_ISO, "fr")} pour plusieurs pays.`,
  },
  {
    type: "p",
    text: `Vous avez lu votre relevé : ${pct(ch.statutoryRate, "fr")} retenus sur un dividende suisse, ${pct(de.statutoryRate, "fr")} sur un allemand, alors que la convention n'en demande que ${pct(treatyRateFor(ch, "FR"), "fr")}. Sur le papier, la différence vous revient. Mais entre le « sur le papier » et le virement, il y a une commission, parfois un certificat à faire viser, des pièces à réunir et une administration étrangère qui prend son temps. La vraie question d'un lecteur prêt à commander n'est donc pas « combien peut-on récupérer ? » mais « combien me restera-t-il, et quand ? ».`,
  },
  {
    type: "p",
    text: `Cet article répond à cette question avec des calculs, pas des slogans. Nous prenons six pays, nous appliquons la grille publique à chacun, nous montrons où le plancher mange tout, nous comparons avec le faire-soi-même et nous listons les pièges qui font perdre le net. Si vous cherchez plutôt comment choisir un prestataire, lisez [le guide d'achat du service de récupération](${articleHref("fr", S.guide.fr)}) ; ici, on compte.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: "Hypothèses et limites",
    text: `Tous les montants de dividendes ci-dessous sont des **hypothèses illustratives** ; aucun ne décrit un client réel. Les taux viennent de notre base pays (version ${DATA_VERSION}), pour un particulier résident fiscal de France détenant des actions en compte-titres ; les tarifs viennent de la grille publique. Les délais d'instruction sont des fourchettes constatées, jamais un engagement. FiscalPlace réalise des démarches administratives et fiscales : ce texte n'est ni un conseil fiscal personnalisé ni une recommandation d'investissement. Ce que nous n'avons pas pu reconfirmer aujourd'hui est signalé « à vérifier ».`,
  },

  { type: "h2", text: `Combien vous reste-t-il après commission, pays par pays ?` },
  {
    type: "p",
    text: `Le calcul est toujours le même : trop-perçu récupérable = dividendes bruts × (taux prélevé − taux conventionnel). Puis la grille marginale s'applique à ce trop-perçu, avec le plancher et le plafond. Le tableau suppose un seul dossier par pays, regroupant les dividendes des années encore réclamables.`,
  },
  {
    type: "table",
    caption: `Net après commission, résident fiscal de France, hypothèses illustratives. Dernière colonne : part du trop-perçu qui vous reste. Taux indicatifs issus de notre base pays ; chaque dossier est vérifié avant dépôt.`,
    headers: [`Pays`, `Dividendes bruts`, `Prélevé → dû`, `Trop-perçu`, `Commission`, `Net pour vous`, `Part conservée`],
    rows: netRows("fr"),
  },
  {
    type: "p",
    text: `Trois enseignements. D'abord, le pourcentage de commission ne dit pas tout : le Canada, avec ${eur(R.CA.recoverable, "fr")} de trop-perçu, paie ${eur(R.CA.fee, "fr")} de plancher, soit ${pct1(R.CA.eff, "fr")} effectifs, plus que les ${pct(tier1.rate, "fr")} de la première tranche. Ensuite, c'est l'écart de taux qui fait le dossier : la [Suisse](${countryHref("fr", ch.slug.fr)}) rend ${pct(gap(ch), "fr")} du dividende brut, l'[Espagne](${countryHref("fr", es.slug.fr)}) seulement ${pct(gap(es), "fr")}. Enfin, la taille compte plus que le pays : un gros portefeuille espagnol peut valoir mieux qu'un petit portefeuille suisse.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Prélevé en Suisse (${pct(ch.statutoryRate, "fr")}) sur ${eur(R.CH.gross, "fr")} de dividendes bruts`,
    withheldAmount: eur(R.CH.withheld, "fr"),
    owedLabel: `Dû selon la convention (${pct(treatyRateFor(ch, "FR"), "fr")})`,
    owedAmount: eur(R.CH.gross * treatyRateFor(ch, "FR"), "fr"),
    recoverLabel: `Trop-perçu récupérable`,
    recoverAmount: eur(R.CH.recoverable, "fr"),
    footnote: `Exemple illustratif. Commission sur ce trop-perçu : ${eur(R.CH.fee, "fr")} (${pct1(R.CH.eff, "fr")}), soit ${eur(R.CH.net, "fr")} nets pour vous, hors débours éventuels.`,
  },

  { type: "h2", text: `Comment la grille mord-elle sur un petit dossier ?` },
  {
    type: "p",
    text: `La grille est marginale, comme un barème d'impôt : chaque tranche du trop-perçu porte son propre taux. Ce qui trompe, c'est le plancher de ${eur(FLOOR, "fr")} : en dessous de ${eur(floorBreakEven, "fr")} de trop-perçu, ${pct(tier1.rate, "fr")} donneraient moins de ${eur(FLOOR, "fr")}, donc le plancher s'applique et le taux effectif grimpe.`,
  },
  {
    type: "table",
    caption: `Grille appliquée à différents trop-perçus (tranches : ${pct(tier1.rate, "fr")} jusqu'à ${eur(tier1.upTo, "fr")}, ${pct(tier2.rate, "fr")} jusqu'à ${eur(tier2.upTo, "fr")}, ${pct(tier3.rate, "fr")} jusqu'à ${eur(tier3.upTo, "fr")}, puis ${pct(PRICING.successFeeTiers[3].rate, "fr")} ; plafond ${eur(CAP, "fr")}).`,
    headers: [`Trop-perçu récupéré`, `Commission`, `Taux effectif`, `Net`],
    rows: gridRows("fr"),
  },
  {
    type: "p",
    text: `Pour savoir si votre cas est exposé, regardez le dividende brut minimal par pays. Le tableau ci-dessous donne le seuil sous lequel le net est nul, celui à partir duquel le plancher cesse de jouer, et celui où le net dépasse la commission de deux fois le plancher. À partir de ces repères, vous pouvez évaluer votre position sans simulateur ; le [simulateur](${href("fr", "simulator")}) le fait avec vos chiffres.`,
  },
  {
    type: "table",
    caption: `Dividendes bruts cumulés (un dossier par pays) pour un résident fiscal de France.`,
    headers: [`Pays`, `Écart récupérable`, `Net nul en dessous de`, `Le plancher cesse à partir de`, `Net ≥ 1× plancher à partir de`],
    rows: thresholdRows("fr"),
  },
  {
    type: "callout",
    tone: "warning",
    title: "Quand le plancher mange tout",
    text: `Avec ${eur(esYear, "fr")} de dividendes espagnols bruts par an, le trop-perçu annuel est de ${eur(esOneYear.recoverable, "fr")} : la commission calculée par la grille est de ${eur(esOneYear.fee, "fr")}, et le net tombe à ${eur(esOneYear.net, "fr")}. Ce n'est pas un dossier à ouvrir. Notre diagnostic le dit avant tout dépôt, gratuitement : vous ne payez jamais une commission sur un dossier que nous vous avons déconseillé.`,
  },
  {
    type: "p",
    text: `Le remède est le regroupement. Si les mêmes ${eur(esYear, "fr")} par an s'accumulent sur trois années encore réclamables, un dossier unique porte ${eur(esThree.recoverable, "fr")} de trop-perçu, une commission de ${eur(esThree.fee, "fr")} et ${eur(esThree.net, "fr")} nets, contre ${eur(esThreeSeparate, "fr")} cumulés si l'on déposait trois dossiers annuels séparés. La façon dont les années se regroupent dépend des règles de chaque administration ; elle est confirmée au diagnostic (à vérifier selon le pays). Le regroupement ne doit jamais vous faire dépasser une prescription : une année qui expire cette semaine ne peut pas attendre les suivantes.`,
  },

  { type: "h2", text: `Pays par pays : que reste-t-il, et en combien de temps ?` },
  {
    type: "p",
    text: `Les délais d'instruction ci-dessous sont des ordres de grandeur issus de notre base pays et de nos pages officielles ; ils varient selon l'année, la saison et la qualité du dossier. Ils ne sont jamais garantis.`,
  },
  { type: "h3", text: `Suisse : le plus gros net, un visa à prévoir` },
  {
    type: "p",
    text: `Sur ${eur(R.CH.gross, "fr")} de dividendes suisses bruts, il vous reste ${eur(R.CH.net, "fr")} après ${eur(R.CH.fee, "fr")} de commission. C'est le meilleur rapport du panel parce que l'écart est de ${pct(gap(ch), "fr")}. Le dépôt est électronique depuis 2025 ; la demande doit parvenir à l'administration fédérale des contributions dans les ${years(ch, "fr")} suivant la fin de l'année civile de l'échéance du dividende, délai que l'AFC indique ne pas pouvoir être prolongé en principe (page consultée le ${date(REVIEW_DATE, "fr")}). Le goulot d'étranglement n'est pas la Suisse : c'est le visa du formulaire par l'administration fiscale française, que vous faites viser vous-même. Nous préparons le formulaire avant et le contrôlons après. Voir [le guide complet du formulaire 83](${articleHref("fr", "impot-anticipe-suisse-35-recuperer-formulaire-83")}).`,
  },
  { type: "h3", text: `Allemagne : un net correct, mais de la patience` },
  {
    type: "p",
    text: `Pour ${eur(R.DE.gross, "fr")} de dividendes bruts, le trop-perçu est de ${eur(R.DE.recoverable, "fr")}, la commission de ${eur(R.DE.fee, "fr")}, le net de ${eur(R.DE.net, "fr")}. Le délai est de ${years(de, "fr")} à compter de la fin de l'année civile du revenu (§ 50c EStG, consulté le ${date(REVIEW_DATE, "fr")}), mais l'instruction du BZSt dépasse fréquemment douze mois. Le BZSt exige une chaîne de détention précise : attestation de dépôt et justificatifs d'origine. Prévoyez que votre net arrive l'année suivant le dépôt, pas le trimestre suivant. [Détail du dossier allemand](${articleHref("fr", "dividendes-allemands-recuperer-retenue-26-375-bzst")}).`,
  },
  { type: "h3", text: `Suède : un bon ratio, un courrier postal` },
  {
    type: "p",
    text: `${eur(R.SE.gross, "fr")} bruts donnent ${eur(R.SE.recoverable, "fr")} de trop-perçu et ${eur(R.SE.net, "fr")} nets après ${eur(R.SE.fee, "fr")}. Le Skatteverket accepte la demande pendant ${years(se, "fr")} après l'année du versement et passe pour relativement rapide. Piège : le formulaire SKV 3740 s'envoie signé par courrier postal, sans téléprocédure à ce jour (à vérifier) ; un envoi égaré se découvre tard.`,
  },
  { type: "h3", text: `Italie : un net réel, mais lointain` },
  {
    type: "p",
    text: `${eur(R.IT.gross, "fr")} bruts donnent ${eur(R.IT.recoverable, "fr")} de trop-perçu, ${eur(R.IT.fee, "fr")} de commission et ${eur(R.IT.net, "fr")} nets. L'instruction italienne est la plus lente de notre panel : plusieurs années ne sont pas rares, avec des intérêts moratoires parfois dus sur les remboursements tardifs (à vérifier). Le délai de ${years(it, "fr")} se compte ligne par ligne, à partir de la date du prélèvement : un dividende payé le 15 mars 2023 expire le ${date(itExample, "fr")}. Aujourd'hui, les dividendes italiens antérieurs au ${itOldest("fr")} ne sont plus réclamables. C'est un dossier où l'argent arrive tard : à ouvrir si vous pouvez attendre.`,
  },
  { type: "h3", text: `Canada : le délai le plus court, un plancher lourd` },
  {
    type: "p",
    text: `Pour ${eur(R.CA.gross, "fr")} bruts, ${eur(R.CA.recoverable, "fr")} de trop-perçu : la commission est au plancher (${eur(R.CA.fee, "fr")}), le net de ${eur(R.CA.net, "fr")}. Le délai est de ${years(ca, "fr")} seulement après la fin de l'année civile du prélèvement, par formulaire papier NR7-R. Ajoutez le traitement prioritaire (${eur(PRIORITY, "fr")}) pour un dossier proche de l'échéance et le net tombe à ${eur(caNetAfterExtras, "fr")} : à ce niveau, le prioritaire n'a de sens que si l'année concernée serait perdue sans lui.`,
  },
  { type: "h3", text: `Espagne : le cas limite` },
  {
    type: "p",
    text: `Avec ${eur(R.ES.gross, "fr")} bruts cumulés, le trop-perçu est de ${eur(R.ES.recoverable, "fr")} et la commission, plancher inclus, de ${eur(R.ES.fee, "fr")} : net ${eur(R.ES.net, "fr")}. Le point de friction est l'identifiant fiscal exigé pour déposer le Modelo 210 ; les grandes valeurs servent souvent un scrip dividend, dont la part en actions n'est pas retenue : le trop-perçu réel est donc plus petit que votre estimation brute. Sur ce pays, le dossier ne vaut la peine qu'au-delà de quelques milliers d'euros cumulés.`,
  },
  {
    type: "table",
    caption: `Dernière année de dividendes encore réclamable après le ${date(CLIFF_ISO, "fr")}, selon la règle de calcul de notre base (à vérifier pour le cas précis ; date de dépôt ou de réception selon l'administration).`,
    headers: [`Pays`, `Règle`, `Délai`, `Dernière année réclamable`],
    rows: [ch, de, se, ca, es].map((c) => [
      c.name.fr,
      `Fin d'année civile`,
      years(c, "fr"),
      `Dividendes versés en ${lastYear(c)}`,
    ]).concat([[it.name.fr, `Date anniversaire du prélèvement`, years(it, "fr"), `Dividendes versés après le ${itOldest("fr")}`]]),
  },

  { type: "h2", text: `Faire soi-même ou déléguer : où est le point d'équilibre ?` },
  {
    type: "p",
    text: `La commission est le prix d'un temps et d'un risque. Un dossier fait seul ne coûte rien en honoraires ; il coûte des heures et le risque d'un rejet. Le temps que votre commission « achète » dépend de la valeur que vous donnez à votre heure (hypothèses illustratives) :`,
  },
  {
    type: "table",
    caption: `Heures équivalentes à la commission (commission ÷ valeur d'une heure).`,
    headers: [`Pays`, `Commission`, `Si votre heure vaut 30 €`, `Si votre heure vaut 60 €`],
    rows: CASES.map(({ c }) => [
      c.name.fr,
      eur(R[c.id].fee, "fr"),
      `${hours(R[c.id].fee, 30)} h`,
      `${hours(R[c.id].fee, 60)} h`,
    ]),
  },
  {
    type: "p",
    text: `Lecture : sur le dossier suisse, la commission de ${eur(R.CH.fee, "fr")} équivaut à ${hours(R.CH.fee, 60)} heures à 60 € de l'heure. Un premier dossier, à l'étranger, avec un certificat de résidence à faire viser, prend facilement davantage. Sur le dossier canadien, ${hours(R.CA.fee, 60)} h suffisent à rendre la délégation moins évidente. Pour un seul pays, une seule année et un montant modeste, faire soi-même est un choix raisonnable. Voir [faire soi-même ou déléguer](${articleHref("fr", S.diy.fr)}) pour le détail.`,
  },

  { type: "h2", text: `Quels pièges font perdre le net ?` },
  {
    type: "ol",
    items: [
      `**Les pièces manquantes.** Les tax vouchers, l'attestation de détention (Depotbestätigung en Allemagne) et les relevés détaillés sont la première cause de blocage. Demandez-les à votre courtier avant tout : leur délai d'obtention est souvent plus long que celui de l'instruction. Voir les [raisons de rejet](${articleHref("fr", S.rejections.fr)}).`,
      `**L'attestation de résidence.** Un résident de France utilise le formulaire du pays étranger quand il existe (par exemple le formulaire 83 pour la Suisse) ; à défaut, le certificat n°731 pour un particulier. Vous faites viser le document par votre administration fiscale ; nous le préparons avant et le contrôlons après. Si vous commandez ce service à part (${eur(CERT, "fr")}), le net suisse passe de ${eur(R.CH.net, "fr")} à ${eur(chNetAfterCert, "fr")} sur la première demande. À vérifier : si vous avez déjà une attestation valide, elle peut resservir ; le diagnostic le dit. Voir [le service de certificat de résidence](${href("fr", "serviceResidenceCert")}).`,
      `**La prescription.** Chaque année de dividendes a sa date de mort. Une demande déposée à temps peut être instruite après l'échéance, mais un dossier incomplet déposé « pour la date » risque d'être rejeté. Voir [que faire si le délai est dépassé](${articleHref("fr", S.missed.fr)}).`,
      `**Le dossier sous le plancher.** Ouvrir un dossier où le trop-perçu approche ${eur(FLOOR, "fr")} transforme votre temps en commission pour un net presque nul.`,
      `**Les débours.** Certificats émis par une administration, apostilles, frais de virement international sont refacturés à prix coûtant, annoncés avant d'être engagés, et restent dus même si la demande échoue puisqu'ils vont à des tiers.`,
      `**Le mauvais taux de référence.** Un dividende « récupérable » peut ne l'être qu'en partie : scrip dividend en Espagne, distribution immobilière particulière ailleurs. Seul le diagnostic ligne à ligne fixe le trop-perçu réel.`,
    ],
  },

  { type: "h2", text: `Que faire avant le ${date(CLIFF_ISO, "fr")} ?` },
  {
    type: "p",
    text: `Nous sommes le ${date(REVIEW_DATE, "fr")} : il reste ${daysLeft} jours. Pour la Suisse, ${lastYear(ch)} est la dernière année de dividendes que vous pouvez encore réclamer après le 31 décembre ; pour l'Allemagne, ${lastYear(de)} ; pour le Canada, ${lastYear(ca)} ; pour la Suède, ${lastYear(se)}. Selon l'administration, c'est la date d'envoi ou de réception qui compte (à vérifier, voir [les échéances de fin 2026](${articleHref("fr", S.yearEnd.fr)})). En pratique, une demande qui nécessite un visa de l'administration française ne se boucle pas en neuf jours sans que vous la lanciez immédiatement.`,
  },
  {
    type: "ul",
    items: [
      `Lancez le [calculateur de délais](${href("fr", "solCalculator")}) avec vos dates de versement : il classe vos lignes par urgence.`,
      `Priorisez le plus ancien et le plus gros : une ligne qui expire cette année ne vaut plus rien l'an prochain.`,
      `Demandez à votre courtier vos relevés fiscaux annuels dès aujourd'hui.`,
      `Si une année est menacée, le traitement prioritaire (${eur(PRIORITY, "fr")}) place votre dossier en tête de notre file ; il n'accélère pas l'administration étrangère et ne rouvre pas un délai écoulé.`,
    ],
  },

  { type: "h2", text: `Quand ne faut-il pas commander ce service ?` },
  {
    type: "ul",
    items: [
      `**Rien à récupérer.** Le [Royaume-Uni](${countryHref("fr", gb.slug.fr)}) ne retient rien sur les dividendes ordinaires ; aux [Pays-Bas](${countryHref("fr", nl.slug.fr)}), ${pct(nl.statutoryRate, "fr")} est déjà le taux conventionnel d'un particulier français. Voir [les pays où il n'y a rien à récupérer](${articleHref("fr", S.nothing.fr)}).`,
      `**Trop-perçu sous ${eur(FLOOR, "fr")} sur l'ensemble des années réclamables.** Le net est nul.`,
      `**Un seul pays simple, un seul dossier, du temps.** Faites-le vous-même.`,
      `**Délai déjà écoulé.** Aucune commission ne ressuscite un droit éteint.`,
      `**Votre courtier a déjà appliqué le taux réduit.** Vérifiez le relevé : il n'y a alors pas de surtaxe.`,
    ],
  },

  { type: "h2", text: `Vos questions sur le net après commission` },
  {
    type: "faq",
    items: [
      {
        question: `Combien me reste-t-il en moyenne ?`,
        answer: `Il n'y a pas de moyenne utile. Dans nos six cas illustratifs, vous conservez de ${pct1(R.ES.net / R.ES.recoverable, "fr")} (Espagne, plancher) à ${pct1(R.CH.net / R.CH.recoverable, "fr")} (Suisse) du trop-perçu. Le simulateur calcule votre cas.`,
      },
      {
        question: `Que se passe-t-il si la demande est rejetée ?`,
        answer: `Aucune commission. Les débours déjà payés à des tiers restent dus. Nous nous engageons sur la qualité du dossier, jamais sur l'issue.`,
      },
      {
        question: `Le plancher de ${eur(FLOOR, "fr")} s'ajoute-t-il au pourcentage ?`,
        answer: `Non : il le remplace quand le pourcentage donnerait moins. Au-delà de ${eur(floorBreakEven, "fr")} de trop-perçu, il ne joue plus.`,
      },
      {
        question: `Combien de temps avant de recevoir mon net ?`,
        answer: `Cela dépend du pays : plusieurs mois, parfois plus d'un an en Allemagne, plusieurs années en Italie. Ce sont des fourchettes constatées, pas des engagements.`,
      },
      {
        question: `Dois-je obtenir l'attestation de résidence moi-même ?`,
        answer: `Le document est visé par votre administration fiscale à votre demande. Nous le préparons avant et le contrôlons après. Le service de certificat est facturé ${eur(CERT, "fr")} s'il est commandé à part.`,
      },
      {
        question: `Un dossier peut-il valoir la peine malgré un petit montant ?`,
        answer: `Oui s'il regroupe plusieurs années : le plancher n'est dû qu'une fois par dossier. Au-delà de ${eur(floorBreakEven, "fr")} de trop-perçu, il n'intervient plus.`,
      },
      {
        question: `Puis-je réclamer des dividendes de 2021 ou 2022 ?`,
        answer: `Cela dépend du pays : après le ${date(CLIFF_ISO, "fr")}, 2022 n'est plus réclamable en Allemagne ni en Espagne, et 2021 plus en Suède, selon notre base (à vérifier). Utilisez le calculateur de délais.`,
      },
    ],
  },

  { type: "h2", text: `Ce qu'il faut retenir : le net, pas le brut` },
  {
    type: "p",
    text: `**Récapitulatif.** Le net dépend de l'écart de taux, de la taille du dossier et de la grille marginale : de ${eur(R.ES.net, "fr")} à ${eur(R.CH.net, "fr")} dans nos cas. **Recommandation.** Commandez un diagnostic gratuit si vous avez des dividendes dans des pays à écart élevé (Suisse, Allemagne, Suède) ou plusieurs années à regrouper ; faites-le vous-même pour un pays simple. **Risques et limites.** Nos chiffres sont illustratifs, les délais d'instruction ne sont pas garantis, et une échéance expirée ne se rattrape pas. **Prochaine étape.** Lancez le [simulateur](${href("fr", "simulator")}) avec vos montants, consultez [nos tarifs](${href("fr", "pricing")}) et le [service de récupération](${href("fr", "serviceRecovery")}). Pour comparer les pays, voir [le classement](${articleHref("fr", S.best.fr)}), [les délais](${articleHref("fr", S.sol.fr)}) et [le coût de l'inaction](${articleHref("fr", S.nothingDone.fr)}) ; pour les coûts détaillés, [combien coûte la récupération](${articleHref("fr", S.cost.fr)}).`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Calculer mon net après commission`,
    note: `Diagnostic gratuit ; aucune commission si la demande échoue.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: "The net, not the recoverable amount",
    text: `On a withholding tax recovery, what counts is not the "recoverable" amount but the **net** that lands in your account. In our six illustrative cases it runs from ${eur(R.ES.net, "en")} (Spain, small claim: the ${eur(FLOOR, "en")} floor absorbs almost everything) to ${eur(R.CH.net, "en")} (Switzerland, ${eur(R.CH.recoverable, "en")} recoverable, ${eur(R.CH.fee, "en")} fee). The fee is marginal by band (${pct(tier1.rate, "en")} up to ${eur(tier1.upTo, "en")}, then ${pct(tier2.rate, "en")}, ${pct(tier3.rate, "en")}…), with a ${eur(FLOOR, "en")} floor and a ${eur(CAP, "en")} cap per claim, and nothing if the claim fails. Rule of thumb: below about ${eur(floorBreakEven, "en")} of over-withholding the floor weighs more than the percentage; below ${eur(FLOOR, "en")} the net is zero. And today is **${date(REVIEW_DATE, "en")}**: ${daysLeft} days remain before the ${date(CLIFF_ISO, "en")} cut-off for several countries.`,
  },
  {
    type: "p",
    text: `You have read your statement: ${pct(ch.statutoryRate, "en")} withheld on a Swiss dividend, ${pct(de.statutoryRate, "en")} on a German one, while the treaty asks for only ${pct(treatyRateFor(ch, "FR"), "en")}. On paper the difference is yours. Between "on paper" and the bank transfer, though, sit a fee, sometimes a certificate to have stamped, documents to gather and a foreign tax office that takes its time. A reader ready to order is not really asking "how much can be recovered?" but "how much will I keep, and when?".`,
  },
  {
    type: "p",
    text: `This article answers with arithmetic, not slogans. We take six countries, apply the public grid to each, show where the floor eats everything, compare with doing it yourself and list the traps that destroy the net. If you want to know how to choose a provider instead, read [the buying guide for the recovery service](${articleHref("en", S.guide.en)}); here, we count.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: "Assumptions and limits",
    text: `Every dividend amount below is an **illustrative assumption**; none describes a real client. Rates come from our country database (version ${DATA_VERSION}), for an individual French tax resident holding shares in a brokerage account; prices come from the public grid. Processing times are observed ranges, never a commitment. FiscalPlace carries out administrative and tax formalities: this text is neither personalised tax advice nor an investment recommendation. Whatever we could not reconfirm today is marked "to be verified".`,
  },

  { type: "h2", text: `How much do you keep after the fee, country by country?` },
  {
    type: "p",
    text: `The arithmetic never changes: recoverable over-withholding = gross dividends × (rate withheld − treaty rate). The marginal grid then applies to that amount, with the floor and the cap. The table assumes one claim per country, bundling the dividend years that can still be claimed.`,
  },
  {
    type: "table",
    caption: `Net after fee, French tax resident, illustrative assumptions. Last column: share of the over-withholding you keep. Indicative rates from our country database; each file is checked before filing.`,
    headers: [`Country`, `Gross dividends`, `Withheld → owed`, `Over-withholding`, `Fee`, `Net to you`, `Share kept`],
    rows: netRows("en"),
  },
  {
    type: "p",
    text: `Three lessons. First, the fee percentage does not tell the whole story: Canada, with ${eur(R.CA.recoverable, "en")} of over-withholding, pays the ${eur(R.CA.fee, "en")} floor, an effective ${pct1(R.CA.eff, "en")}, more than the ${pct(tier1.rate, "en")} of the first band. Second, the rate gap makes the claim: [Switzerland](${countryHref("en", ch.slug.en)}) returns ${pct(gap(ch), "en")} of gross dividends, [Spain](${countryHref("en", es.slug.en)}) only ${pct(gap(es), "en")}. Third, size matters more than country: a large Spanish portfolio can beat a small Swiss one.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Withheld in Switzerland (${pct(ch.statutoryRate, "en")}) on ${eur(R.CH.gross, "en")} of gross dividends`,
    withheldAmount: eur(R.CH.withheld, "en"),
    owedLabel: `Owed under the treaty (${pct(treatyRateFor(ch, "FR"), "en")})`,
    owedAmount: eur(R.CH.gross * treatyRateFor(ch, "FR"), "en"),
    recoverLabel: `Recoverable over-withholding`,
    recoverAmount: eur(R.CH.recoverable, "en"),
    footnote: `Illustrative example. Fee on this amount: ${eur(R.CH.fee, "en")} (${pct1(R.CH.eff, "en")}), leaving ${eur(R.CH.net, "en")} net to you, before any disbursements.`,
  },

  { type: "h2", text: `How hard does the grid bite on a small claim?` },
  {
    type: "p",
    text: `The grid is marginal, like an income-tax scale: each band of the over-withholding carries its own rate. What misleads is the ${eur(FLOOR, "en")} floor: below ${eur(floorBreakEven, "en")} of over-withholding, ${pct(tier1.rate, "en")} would give less than ${eur(FLOOR, "en")}, so the floor applies and the effective rate climbs.`,
  },
  {
    type: "table",
    caption: `Grid applied to various amounts (bands: ${pct(tier1.rate, "en")} up to ${eur(tier1.upTo, "en")}, ${pct(tier2.rate, "en")} up to ${eur(tier2.upTo, "en")}, ${pct(tier3.rate, "en")} up to ${eur(tier3.upTo, "en")}, then ${pct(PRICING.successFeeTiers[3].rate, "en")}; cap ${eur(CAP, "en")}).`,
    headers: [`Amount recovered`, `Fee`, `Effective rate`, `Net`],
    rows: gridRows("en"),
  },
  {
    type: "p",
    text: `To see whether your case is exposed, check the minimum gross dividend per country. The table gives the threshold below which the net is zero, the one from which the floor stops applying, and the one where the net exceeds the fee by twice the floor. With these markers you can size up your position without a tool; the [simulator](${href("en", "simulator")}) does it with your figures.`,
  },
  {
    type: "table",
    caption: `Cumulated gross dividends (one claim per country) for a French tax resident.`,
    headers: [`Country`, `Recoverable gap`, `Net is zero below`, `Floor stops applying from`, `Net ≥ 1× floor from`],
    rows: thresholdRows("en"),
  },
  {
    type: "callout",
    tone: "warning",
    title: "When the floor eats everything",
    text: `With ${eur(esYear, "en")} of gross Spanish dividends a year, the yearly over-withholding is ${eur(esOneYear.recoverable, "en")}: the grid's fee is ${eur(esOneYear.fee, "en")} and the net falls to ${eur(esOneYear.net, "en")}. This is not a claim to open. Our diagnosis tells you so before any filing, for free: you never pay a fee on a claim we advised against.`,
  },
  {
    type: "p",
    text: `The remedy is bundling. If the same ${eur(esYear, "en")} a year builds up over three claimable years, a single claim carries ${eur(esThree.recoverable, "en")} of over-withholding, a ${eur(esThree.fee, "en")} fee and ${eur(esThree.net, "en")} net, against ${eur(esThreeSeparate, "en")} in total if three separate yearly claims were filed. How years can be grouped depends on each tax office's rules; it is confirmed at diagnosis (to be verified per country). Bundling must never make you miss a deadline: a year that expires this week cannot wait for the following ones.`,
  },

  { type: "h2", text: `Country by country: what is left, and how long does it take?` },
  {
    type: "p",
    text: `The processing times below are orders of magnitude drawn from our country database and official pages; they vary with the year, the season and the quality of the file. They are never guaranteed.`,
  },
  { type: "h3", text: `Switzerland: the biggest net, a stamp to plan for` },
  {
    type: "p",
    text: `On ${eur(R.CH.gross, "en")} of gross Swiss dividends you keep ${eur(R.CH.net, "en")} after a ${eur(R.CH.fee, "en")} fee. It is the best ratio in the panel because the gap is ${pct(gap(ch), "en")}. Filing has been electronic since 2025; the claim must reach the Federal Tax Administration within ${years(ch, "en")} of the end of the calendar year in which the dividend fell due, a period the FTA says cannot in principle be extended (page read on ${date(REVIEW_DATE, "en")}). The bottleneck is not Switzerland: it is the French tax office's stamp on the form, which you obtain yourself. We prepare the form beforehand and check it afterwards. See [the full Form 83 guide](${articleHref("en", "swiss-withholding-tax-35-refund-form-83")}).`,
  },
  { type: "h3", text: `Germany: a decent net, but patience` },
  {
    type: "p",
    text: `For ${eur(R.DE.gross, "en")} of gross dividends, over-withholding is ${eur(R.DE.recoverable, "en")}, the fee ${eur(R.DE.fee, "en")} and the net ${eur(R.DE.net, "en")}. The period is ${years(de, "en")} from the end of the calendar year of the income (§ 50c EStG, read on ${date(REVIEW_DATE, "en")}), but BZSt processing often exceeds twelve months. The BZSt demands a precise chain of custody: custody confirmation and original vouchers. Expect your net the year after filing, not the next quarter. [Details of the German claim](${articleHref("en", "german-dividends-reclaim-26-375-withholding-bzst")}).`,
  },
  { type: "h3", text: `Sweden: a good ratio, a postal envelope` },
  {
    type: "p",
    text: `${eur(R.SE.gross, "en")} gross gives ${eur(R.SE.recoverable, "en")} of over-withholding and ${eur(R.SE.net, "en")} net after ${eur(R.SE.fee, "en")}. Skatteverket accepts claims for ${years(se, "en")} after the payment year and is reputed relatively quick. Trap: form SKV 3740 is mailed signed, with no online procedure at present (to be verified); a lost envelope is discovered late.`,
  },
  { type: "h3", text: `Italy: a real net, but a distant one` },
  {
    type: "p",
    text: `${eur(R.IT.gross, "en")} gross gives ${eur(R.IT.recoverable, "en")} of over-withholding, a ${eur(R.IT.fee, "en")} fee and ${eur(R.IT.net, "en")} net. Italian processing is the slowest in our panel: several years are not unusual, with late-payment interest sometimes added to belated refunds (to be verified). The ${years(it, "en")} period is counted line by line from the withholding date: a dividend paid on 15 March 2023 expires on ${date(itExample, "en")}. Today, Italian dividends withheld before ${itOldest("en")} can no longer be claimed. The money arrives late: open it if you can wait.`,
  },
  { type: "h3", text: `Canada: the shortest window, a heavy floor` },
  {
    type: "p",
    text: `For ${eur(R.CA.gross, "en")} gross, ${eur(R.CA.recoverable, "en")} of over-withholding: the fee sits at the floor (${eur(R.CA.fee, "en")}), the net is ${eur(R.CA.net, "en")}. The window is only ${years(ca, "en")} after the end of the calendar year of withholding, on the paper form NR7-R. Add priority handling (${eur(PRIORITY, "en")}) for a file close to expiry and the net drops to ${eur(caNetAfterExtras, "en")}: at that level priority only makes sense if the year would otherwise be lost.`,
  },
  { type: "h3", text: `Spain: the borderline case` },
  {
    type: "p",
    text: `With ${eur(R.ES.gross, "en")} cumulated gross, over-withholding is ${eur(R.ES.recoverable, "en")} and the fee, floor included, ${eur(R.ES.fee, "en")}: net ${eur(R.ES.net, "en")}. The friction point is the tax identifier required to file Modelo 210; large Spanish stocks often pay a scrip dividend, whose share-based part is not withheld: the real over-withholding is therefore smaller than your gross estimate. In Spain a claim is only worth it beyond a few thousand euros cumulated.`,
  },
  {
    type: "table",
    caption: `Last dividend year still claimable after ${date(CLIFF_ISO, "en")}, under the rule used in our database (to be verified for your case; filing or receipt date depending on the tax office).`,
    headers: [`Country`, `Rule`, `Period`, `Last claimable year`],
    rows: [ch, de, se, ca, es].map((c) => [
      c.name.en,
      `Calendar-year end`,
      years(c, "en"),
      `Dividends paid in ${lastYear(c)}`,
    ]).concat([[it.name.en, `Anniversary of the withholding date`, years(it, "en"), `Dividends withheld after ${itOldest("en")}`]]),
  },

  { type: "h2", text: `Do it yourself or delegate: where is the break-even?` },
  {
    type: "p",
    text: `The fee is the price of time and risk. A file done alone costs nothing in fees; it costs hours and the risk of a rejection. The time your fee "buys" depends on what you value an hour at (illustrative assumptions):`,
  },
  {
    type: "table",
    caption: `Hours equivalent to the fee (fee ÷ value of one hour).`,
    headers: [`Country`, `Fee`, `If your hour is worth €30`, `If your hour is worth €60`],
    rows: CASES.map(({ c }) => [
      c.name.en,
      eur(R[c.id].fee, "en"),
      `${hours(R[c.id].fee, 30)} h`,
      `${hours(R[c.id].fee, 60)} h`,
    ]),
  },
  {
    type: "p",
    text: `Reading: on the Swiss claim, the ${eur(R.CH.fee, "en")} fee equals ${hours(R.CH.fee, 60)} hours at €60 an hour. A first foreign claim, with a residence certificate to have stamped, easily takes more. On the Canadian claim, ${hours(R.CA.fee, 60)} h makes delegation less obvious. For a single country, a single year and a modest amount, doing it yourself is a reasonable choice. See [DIY or delegate](${articleHref("en", S.diy.en)}) for the detail.`,
  },

  { type: "h2", text: `Which traps destroy the net?` },
  {
    type: "ol",
    items: [
      `**Missing documents.** Tax vouchers, custody confirmation (Depotbestätigung in Germany) and detailed statements are the first cause of blockage. Ask your broker first: their turnaround is often longer than the tax office's. See the [rejection reasons](${articleHref("en", S.rejections.en)}).`,
      `**The residence certificate.** A French resident uses the foreign country's form where one exists (for example Form 83 for Switzerland); otherwise the n°731 certificate for an individual. You have the document stamped by your tax office; we prepare it beforehand and check it afterwards. If you order that service separately (${eur(CERT, "en")}), the Swiss net goes from ${eur(R.CH.net, "en")} to ${eur(chNetAfterCert, "en")} on the first claim. To be verified: an existing valid certificate may be reusable; the diagnosis will say. See [the residence certificate service](${href("en", "serviceResidenceCert")}).`,
      `**The limitation period.** Each dividend year has its own date of death. A claim filed in time can be processed after the deadline, but an incomplete file filed "for the date" risks rejection. See [what to do if the deadline has passed](${articleHref("en", S.missed.en)}).`,
      `**The claim below the floor.** Opening a claim where over-withholding approaches ${eur(FLOOR, "en")} turns your time into a fee for a near-zero net.`,
      `**Disbursements.** Certificates issued by a tax office, apostilles and international transfer fees are re-invoiced at cost, announced before being incurred, and remain due even if the claim fails, since they go to third parties.`,
      `**The wrong reference rate.** A "recoverable" dividend may be only partly so: scrip dividend in Spain, special real-estate distribution elsewhere. Only the line-by-line diagnosis fixes the real over-withholding.`,
    ],
  },

  { type: "h2", text: `What should you do before ${date(CLIFF_ISO, "en")}?` },
  {
    type: "p",
    text: `Today is ${date(REVIEW_DATE, "en")}: ${daysLeft} days remain. For Switzerland, ${lastYear(ch)} is the last dividend year you can still claim after 31 December; for Germany, ${lastYear(de)}; for Canada, ${lastYear(ca)}; for Sweden, ${lastYear(se)}. Depending on the tax office, either the sending or the receipt date counts (to be verified, see [the end-of-2026 deadlines](${articleHref("en", S.yearEnd.en)})). In practice, a claim needing a French tax-office stamp cannot be closed in nine days unless you start immediately.`,
  },
  {
    type: "ul",
    items: [
      `Run the [deadline calculator](${href("en", "solCalculator")}) with your payment dates: it ranks your lines by urgency.`,
      `Prioritise the oldest and the largest: a line that expires this year is worth nothing next year.`,
      `Ask your broker for your annual tax statements today.`,
      `If a year is at risk, priority handling (${eur(PRIORITY, "en")}) puts your file at the head of our queue; it does not speed up the foreign tax office and does not reopen an elapsed period.`,
    ],
  },

  { type: "h2", text: `When should you not order this service?` },
  {
    type: "ul",
    items: [
      `**Nothing to recover.** The [United Kingdom](${countryHref("en", gb.slug.en)}) withholds nothing on ordinary dividends; in the [Netherlands](${countryHref("en", nl.slug.en)}), ${pct(nl.statutoryRate, "en")} is already the treaty rate for a French individual. See [the countries with nothing to recover](${articleHref("en", S.nothing.en)}).`,
      `**Over-withholding below ${eur(FLOOR, "en")} across all claimable years.** The net is zero.`,
      `**One simple country, one claim, time on your hands.** Do it yourself.`,
      `**Deadline already past.** No fee can resurrect an extinguished right.`,
      `**Your broker already applied the reduced rate.** Check your statement: then there is no excess.`,
    ],
  },

  { type: "h2", text: `Your questions about the net after fee` },
  {
    type: "faq",
    items: [
      {
        question: `How much do I keep on average?`,
        answer: `There is no useful average. In our six illustrative cases you keep from ${pct1(R.ES.net / R.ES.recoverable, "en")} (Spain, floor) to ${pct1(R.CH.net / R.CH.recoverable, "en")} (Switzerland) of the over-withholding. The simulator computes your case.`,
      },
      {
        question: `What happens if the claim is rejected?`,
        answer: `No fee. Disbursements already paid to third parties remain due. We commit to the quality of the file, never to the outcome.`,
      },
      {
        question: `Is the ${eur(FLOOR, "en")} floor added to the percentage?`,
        answer: `No: it replaces it when the percentage would give less. Beyond ${eur(floorBreakEven, "en")} of over-withholding it no longer applies.`,
      },
      {
        question: `How long before I receive my net?`,
        answer: `It depends on the country: several months, sometimes over a year in Germany, several years in Italy. These are observed ranges, not commitments.`,
      },
      {
        question: `Must I obtain the residence certificate myself?`,
        answer: `The document is stamped by your tax office at your request. We prepare it beforehand and check it afterwards. The certificate service costs ${eur(CERT, "en")} if ordered separately.`,
      },
      {
        question: `Can a claim be worthwhile despite a small amount?`,
        answer: `Yes if it bundles several years: the floor is due once per claim. Beyond ${eur(floorBreakEven, "en")} of over-withholding it no longer applies.`,
      },
      {
        question: `Can I still claim dividends from 2021 or 2022?`,
        answer: `It depends on the country: after ${date(CLIFF_ISO, "en")}, 2022 can no longer be claimed in Germany or Spain, nor 2021 in Sweden, according to our database (to be verified). Use the deadline calculator.`,
      },
    ],
  },

  { type: "h2", text: `What to remember: the net, not the gross` },
  {
    type: "p",
    text: `**Recap.** The net depends on the rate gap, the size of the claim and the marginal grid: from ${eur(R.ES.net, "en")} to ${eur(R.CH.net, "en")} in our cases. **Recommendation.** Order a free diagnosis if you hold dividends in high-gap countries (Switzerland, Germany, Sweden) or several years to bundle; do it yourself for one simple country. **Risks and limits.** Our figures are illustrative, processing times are not guaranteed, and an expired deadline cannot be recovered. **Next step.** Run the [simulator](${href("en", "simulator")}) with your amounts, check [our pricing](${href("en", "pricing")}) and the [recovery service](${href("en", "serviceRecovery")}). To compare countries see [the ranking](${articleHref("en", S.best.en)}), [the deadlines](${articleHref("en", S.sol.en)}) and [the cost of doing nothing](${articleHref("en", S.nothingDone.en)}); for detailed costs, [what recovery costs](${articleHref("en", S.cost.en)}).`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Calculate my net after fee`,
    note: `Free diagnosis; no fee if the claim fails.`,
  },
];

export const netRecoveryByCountry2026: Article = {
  id: "net-recovery-by-country-2026",
  slug: SLUG,
  category: "cost",
  title: {
    fr: `Récupération de retenue à la source : combien vous restera-t-il vraiment, pays par pays ?`,
    en: `Withholding tax recovery: how much will you really keep, country by country?`,
  },
  description: {
    fr: `Le net après commission pour six pays (Suisse, Allemagne, Suède, Italie, Canada, Espagne), où le plancher mange tout, les délais, les échéances de fin 2026 et quand ne pas commander.`,
    en: `The net after fee for six countries (Switzerland, Germany, Sweden, Italy, Canada, Spain), where the floor eats everything, timelines, end-2026 deadlines and when not to order.`,
  },
  updated: "2026-12-22",
  readingMinutes: 16,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["CH", "DE", "SE", "IT", "CA", "ES"],
};
