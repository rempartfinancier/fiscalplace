import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById, recoveryGap, solDeadline, treatyRateFor } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * COST / CASE STUDY — "What monitoring would have prevented".
 * Companion to buying-guide-monitoring (how to choose), sol-ranking-by-country
 * (timeless ranking), missed-deadline (after expiry), year-end-2026-refund-deadlines
 * (the 31 Dec cliff) and faster-directive-eu-withholding-tax.
 *
 * Every price, rate and deadline is computed at module load from
 * @/config/pricing and @/data/countries. Dividend amounts and payment dates are
 * ILLUSTRATIVE hypotheses, stated as such in the text.
 *
 * External sources: consulted on 2026-12-22. canada.ca NR7-R page: fetched,
 * does not state the time limit (so the 2-year rule is carried "to be verified").
 * irs.gov refund-claim page: HTTP 404 on fetch, so the US deadline is carried
 * "to be verified" (the data layer itself calls it a simplified rule). FASTER
 * (Directive (EU) 2025/50) is taken from the existing faster-directive article,
 * itself to be re-checked on EUR-Lex. No other external figure is used.
 */

const TODAY = "2026-12-22";
const CLIFF = "2026-12-31";

const us = getCountryById("US")!;
const ch = getCountryById("CH")!;
const ca = getCountryById("CA")!;
const de = getCountryById("DE")!;
const it = getCountryById("IT")!;
const pt = getCountryById("PT")!;

const eur = (n: number, locale: Locale) => {
  const c = Math.round(n * 100) / 100;
  return formatCurrency(c, locale, "EUR", Number.isInteger(c) ? 0 : 2);
};
const pct = (r: number, locale: Locale) => formatPercent(r, locale, 3);
const isoOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dl = (c: typeof us, pay: string) => isoOf(solDeadline(c, pay));
const fd = (iso: string, locale: Locale) => formatDate(iso, locale);
const daysTo = (iso: string) =>
  Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${TODAY}T12:00:00Z`)) / 86_400_000);

const monthly = PRICING.subscription.monthly;
const yearly = PRICING.subscription.yearly;
const monthlyYear = monthly * 12;
const saving = monthlyYear - yearly;

/* ---- Illustrative portfolio: one line per country (fictional) ---- */
interface Line {
  c: typeof us;
  pay: string;
  gross: number;
}
const LINES: Record<"DE" | "CH" | "CA" | "US", Line> = {
  DE: { c: de, pay: "2022-04-28", gross: 2_500 },
  CH: { c: ch, pay: "2023-05-10", gross: 4_000 },
  CA: { c: ca, pay: "2024-06-14", gross: 3_000 },
  US: { c: us, pay: "2023-12-15", gross: 5_000 },
};
const gapOf = (l: Line) => recoveryGap(l.c, "FR");
const lossOf = (l: Line) => Math.round(l.gross * gapOf(l) * 100) / 100;
const deadlineOf = (l: Line) => dl(l.c, l.pay);

const SCEN = [
  { keys: ["CA"] as const },
  { keys: ["CA", "CH", "DE"] as const },
  { keys: ["CA", "CH", "DE", "US"] as const },
];
function scen(i: number) {
  const loss = Math.round(SCEN[i].keys.reduce((s, k) => s + lossOf(LINES[k]), 0) * 100) / 100;
  const fee = Math.round(computeCommission(loss).fee * 100) / 100;
  return {
    loss,
    fee,
    netViaUs: Math.round((loss - fee - yearly) * 100) / 100,
    netSelf: Math.round((loss - yearly) * 100) / 100,
    ratio: Math.round((loss / yearly) * 10) / 10,
  };
}
const s1 = scen(0);
const s2 = scen(1);
const s3 = scen(2);

/* ---- Break-even ---- */
let beRecovered = 1;
while (beRecovered - computeCommission(beRecovered).fee < yearly) beRecovered += 1;
const caGrossBE = Math.ceil(yearly / recoveryGap(ca, "FR") / 10) * 10;
const chGrossBE = Math.ceil(beRecovered / recoveryGap(ch, "FR") / 10) * 10;
const monthsOfMonthlyEqYearly = Math.ceil(yearly / monthly);

/* ---- Calendar table: payment on 15 June of each year, 6 countries ---- */
const CAL_YEARS = [2022, 2023, 2024, 2025];
const CAL_COUNTRIES = [ca, ch, us, de, it, pt];
function calRows(locale: Locale): string[][] {
  return CAL_COUNTRIES.map((c) => {
    const rule =
      c.sol.rule === "calendar-year-end"
        ? locale === "fr"
          ? `${c.sol.years} ans, fin d'année civile`
          : `${c.sol.years} years, calendar-year end`
        : locale === "fr"
          ? `${c.sol.years} ans, date anniversaire`
          : `${c.sol.years} years, anniversary`;
    const cells = CAL_YEARS.map((y) => {
      const iso = dl(c, `${y}-06-15`);
      const d = daysTo(iso);
      const tag =
        d < 0
          ? locale === "fr"
            ? "expiré"
            : "expired"
          : locale === "fr"
            ? `dans ${d} j`
            : `in ${d} d`;
      return `${fd(iso, locale)} (${tag})`;
    });
    return [c.name[locale] + (c.sol.verify ? (locale === "fr" ? " *" : " *") : ""), rule, ...cells];
  });
}

const SLUGS = {
  guide: {
    fr: "guide-achat-suivi-alertes-retenues",
    en: "buying-guide-withholding-tax-monitoring-subscription",
  },
  solRanking: {
    fr: "classement-delais-prescription-par-pays",
    en: "statute-of-limitations-ranking-by-country",
  },
  missed: {
    fr: "delai-de-prescription-depasse-que-faire",
    en: "missed-the-statute-of-limitations-what-now",
  },
  yearEnd: {
    fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
    en: "foreign-dividends-refund-deadlines-31-december-2026",
  },
  faster: {
    fr: "directive-faster-retenue-a-la-source-2030",
    en: "eu-faster-directive-withholding-tax-2030",
  },
  doingNothing: {
    fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source",
    en: "true-cost-of-doing-nothing-withholding-tax",
  },
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  rejections: {
    fr: "7-raisons-rejet-demande-remboursement",
    en: "7-reasons-withholding-refund-claims-get-rejected",
  },
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `Un abonnement de suivi ne récupère rien : il évite qu'un remboursement se perde parce qu'une date a passé sans que personne la regarde. Il coûte ${eur(monthly, "fr")} par mois (${eur(monthlyYear, "fr")} sur douze mois) ou ${eur(yearly, "fr")} par an, par portefeuille. Dans les trois scénarios fictifs ci-dessous, l'oubli coûte ${eur(s1.loss, "fr")}, ${eur(s2.loss, "fr")} et ${eur(s3.loss, "fr")} de retenues perdues, contre ${eur(yearly, "fr")} d'abonnement annuel. Il est rentable dès que vous risquez de laisser passer environ ${eur(beRecovered, "fr")} de trop-perçu, et il ne sert à rien si vous suivez déjà vos échéances sans faille.`,
  },
  {
    type: "p",
    text: `Vous avez un compte-titres en France, un courtier à l'étranger, peut-être une holding. Les dividendes tombent toute l'année, de Suisse, du Canada, d'Allemagne, des États-Unis, et chacun a été amputé d'une retenue que la convention fiscale ne justifiait qu'en partie. Vous savez que la différence se réclame. Vous vous dites que vous le ferez « en fin d'année ». Puis la fin d'année arrive, et vous découvrez que, pour certains versements, elle est déjà passée.`,
  },
  {
    type: "p",
    text: `Voici le cas que nous allons suivre, composé pour l'illustration : aucun client réel, aucun chiffre observé. Un investisseur résident de France détient des actions dans quatre pays. Il a perçu un dividende allemand en avril 2022, un dividende suisse en mai 2023, un dividende américain en décembre 2023 et un dividende canadien en juin 2024. Chacun a subi la retenue de droit commun du pays. Aucun n'a été réclamé. Nous sommes le ${fd(TODAY, "fr")}. Que lui reste-t-il à sauver, et que lui aurait épargné une veille ? C'est la question de cet article, qui complète le [guide d'achat du suivi et des alertes](${articleHref("fr", SLUGS.guide.fr)}) en partant des montants perdus plutôt que des critères de choix.`,
  },

  { type: "h2", text: `Quel est le calendrier réel des prescriptions pour un portefeuille multi-pays ?` },
  {
    type: "p",
    text: `Le piège tient en une phrase : il n'y a pas une échéance, il y en a une par versement et par pays. Les pays comptent le délai de deux façons, jusqu'à la fin d'une année civile ou de date à date, et la durée varie de ${ca.sol.years} à ${de.sol.years} ans dans les six pays du tableau. Deux dividendes versés le même jour dans deux pays n'expirent donc pas le même jour. Le tableau suppose un versement le 15 juin de chaque année ; les dates sont calculées par notre base, puis comparées à aujourd'hui.`,
  },
  {
    type: "table",
    caption: `Échéance de réclamation d'un dividende versé le 15 juin, par année et par pays, au ${fd(TODAY, "fr")}. Dates indicatives calculées par notre base ; l'astérisque signale un délai à confirmer auprès de l'administration avant tout dépôt.`,
    headers: [`Pays`, `Règle de décompte`, ...CAL_YEARS.map((y) => `Versé en ${y}`)],
    rows: calRows("fr"),
  },
  {
    type: "p",
    text: `Lisez la colonne 2024. Un dividende canadien versé en juin 2024 expire le ${fd(dl(ca, "2024-06-15"), "fr")}, soit dans ${daysTo(dl(ca, "2024-06-15"))} jours. Son équivalent suisse court jusqu'au ${fd(dl(ch, "2024-06-15"), "fr")} et son équivalent allemand jusqu'au ${fd(dl(de, "2024-06-15"), "fr")}. Le dividende américain, lui, suit la règle de date à date de notre base : celui de juin 2023 est déjà échu depuis le ${fd(dl(us, "2023-06-15"), "fr")}. Ce n'est pas un détail de calendrier : c'est la raison pour laquelle un tableur tenu « à peu près » finit par perdre des lignes. Notre [classement des délais par pays](${articleHref("fr", SLUGS.solRanking.fr)}) détaille chaque règle, et le [calculateur de délais](${href("fr", "solCalculator")}) donne la date d'un versement précis.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Attention aux règles simplifiées`,
    text: `Notre base retient pour les États-Unis une règle simplifiée de ${us.sol.years} ans à compter de la retenue ; le délai réel dépend de la situation de dépôt et est à vérifier sur le site de l'IRS, que nous n'avons pas pu consulter au moment de la rédaction (page introuvable). Pour le Canada, le délai de ${ca.sol.years} ans pour le formulaire NR7-R est également à vérifier auprès de la CRA, dont la page du formulaire n'indique pas la durée. Ne déposez jamais « à la date limite » : visez plusieurs semaines de marge.`,
  },

  { type: "h2", text: `Combien perd un investisseur qui laisse expirer des retenues dans trois ou quatre pays ?` },
  {
    type: "p",
    text: `Reprenons notre portefeuille illustratif. Pour chaque ligne, le montant récupérable est le dividende brut multiplié par l'écart entre la retenue de droit commun et le taux conventionnel applicable à un résident de France. Les hypothèses sont fictives ; les taux viennent de notre base.`,
  },
  {
    type: "table",
    caption: `Les quatre lignes du portefeuille illustratif. Dividendes bruts et dates de versement fictifs ; taux et échéances calculés par notre base.`,
    headers: [`Pays`, `Versement`, `Brut`, `Retenue appliquée`, `Taux conventionnel`, `Récupérable`, `Dernier jour pour réclamer`],
    rows: (["DE", "CH", "US", "CA"] as const).map((k) => {
      const l = LINES[k];
      return [
        l.c.name.fr,
        fd(l.pay, "fr"),
        eur(l.gross, "fr"),
        pct(l.c.statutoryRate, "fr"),
        pct(treatyRateFor(l.c, "FR"), "fr"),
        eur(lossOf(l), "fr"),
        `${fd(deadlineOf(l), "fr")} (${daysTo(deadlineOf(l)) < 0 ? "expiré" : `dans ${daysTo(deadlineOf(l))} j`})`,
      ];
    }),
  },
  {
    type: "p",
    text: `La ligne américaine est déjà échue d'après notre règle simplifiée : ${eur(lossOf(LINES.US), "fr")} sont probablement perdus. Les trois autres tombent le ${fd(CLIFF, "fr")}, dans ${daysTo(CLIFF)} jours : c'est la falaise de fin d'année que décrit [notre point sur les échéances du 31 décembre 2026](${articleHref("fr", SLUGS.yearEnd.fr)}). Voici ce que coûte l'oubli selon le nombre de lignes laissées expirer, et ce que représente l'abonnement en regard.`,
  },
  {
    type: "table",
    caption: `Trois scénarios fictifs d'oubli, comparés au coût de l'abonnement. « Net si récupéré » = récupérable moins la commission au succès (grille publique) moins un an d'abonnement annuel.`,
    headers: [
      `Scénario`,
      `Perdu`,
      `Abonnement 12 × mensuel`,
      `Abonnement annuel`,
      `Perdu / abonnement annuel`,
      `Net si récupéré par FiscalPlace`,
      `Net si déposé par vous`,
    ],
    rows: [
      [`1. Un oubli : le Canada`, eur(s1.loss, "fr"), eur(monthlyYear, "fr"), eur(yearly, "fr"), `${s1.ratio} ×`, eur(s1.netViaUs, "fr"), eur(s1.netSelf, "fr")],
      [`2. Fin d'année chargée : Canada, Suisse, Allemagne`, eur(s2.loss, "fr"), eur(monthlyYear, "fr"), eur(yearly, "fr"), `${s2.ratio} ×`, eur(s2.netViaUs, "fr"), eur(s2.netSelf, "fr")],
      [`3. Quatre pays : s'y ajoutent les États-Unis`, eur(s3.loss, "fr"), eur(monthlyYear, "fr"), eur(yearly, "fr"), `${s3.ratio} ×`, eur(s3.netViaUs, "fr"), eur(s3.netSelf, "fr")],
    ],
  },
  {
    type: "p",
    text: `Trois lectures s'imposent. D'abord, le scénario 1 est le plus instructif : un seul versement canadien oublié coûte ${eur(s1.loss, "fr")}, soit ${s1.ratio} fois l'abonnement annuel, mais la récupération par un tiers laisse ${eur(s1.netViaUs, "fr")} net après commission et abonnement. L'abonnement n'est pas gratuit même quand il « sauve » une ligne. Ensuite, le net est plus élevé quand vous déposez vous-même : le suivi seul suffit alors, et c'est un argument pour ne pas confier la récupération si vous en avez le temps. Enfin, le scénario 3 montre l'effet cumulé : ${eur(s3.loss, "fr")} perdus, ${eur(s3.loss - yearly, "fr")} de plus que le prix de l'abonnement, sans qu'aucun dividende n'ait été exceptionnel.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Exemple entièrement fictif`,
    text: `Ces trois scénarios supposent que les administrations acceptent les demandes déposées à temps, que les pièces sont complètes et qu'aucune ligne n'est contestée. Rien de tout cela n'est garanti. Les montants ne reflètent aucun dossier réel et ne constituent pas une promesse de résultat. Notre [simulateur](${href("fr", "simulator")}) chiffre votre propre situation.`,
  },

  { type: "h2", text: `À partir de quel seuil l'abonnement est-il rentable, mensuel ou annuel ?` },
  {
    type: "p",
    text: `Le seuil de rentabilité dépend de ce que vous faites après l'alerte. Si vous déposez vous-même, il suffit que le suivi vous fasse récupérer ${eur(yearly, "fr")} que vous auriez laissés prescrire : un dividende canadien brut d'environ ${eur(caGrossBE, "fr")} y suffit, l'écart récupérable étant de ${pct(recoveryGap(ca, "FR"), "fr")}. Si vous nous confiez la récupération, il faut ${eur(beRecovered, "fr")} récupérés pour que le net, après commission, couvre un an d'abonnement, soit environ ${eur(chGrossBE, "fr")} de dividendes suisses bruts (écart de ${pct(recoveryGap(ch, "FR"), "fr")}).`,
  },
  {
    type: "table",
    caption: `Coût de la veille sur une année selon la formule. Montants calculés à partir de la grille publique.`,
    headers: [`Formule`, `Coût d'un an`, `Coût par mois`, `Commentaire`],
    rows: [
      [`Mensuelle, sans engagement`, eur(monthlyYear, "fr"), eur(monthly, "fr"), `Pour tester ou pour un besoin ponctuel`],
      [`Annuelle`, eur(yearly, "fr"), eur(Math.round((yearly / 12) * 100) / 100, "fr"), `${eur(saving, "fr")} de moins sur douze mois`],
      [`Mensuelle pendant ${monthsOfMonthlyEqYearly} mois`, eur(monthly * monthsOfMonthlyEqYearly, "fr"), eur(monthly, "fr"), `Point où le mensuel dépasse l'annuel`],
    ],
  },
  {
    type: "p",
    text: `La formule mensuelle se justifie pour un inventaire ponctuel : vous prenez un ou deux mois, vous découvrez ce qui expire, vous agissez, puis vous reprenez le suivi à la main. L'annuelle est la bonne formule dès que le besoin est durable, car les délais se comptent en années. Les tarifs de récupération, séparés de l'abonnement, sont détaillés sur la [page des tarifs](${href("fr", "pricing")}) et dans [notre article sur le coût de la récupération](${articleHref("fr", SLUGS.cost.fr)}).`,
  },

  { type: "h2", text: `Que détecte le suivi, et que ne détecte-t-il pas ?` },
  {
    type: "p",
    text: `Un service de veille honnête commence par ses limites. Voici ce que fait l'[abonnement de suivi](${href("fr", "serviceMonitoring")}), d'après la description de notre [guide d'achat](${articleHref("fr", SLUGS.guide.fr)}) : il compare chaque versement figurant sur vos relevés au taux conventionnel, chiffre le trop-perçu ligne par ligne, calcule la date limite de chaque réclamation pays par pays, suit la validité de vos formulaires et rassemble le tout dans un tableau consolidé par entité. Les alertes arrivent dans votre espace client et par courriel ; une alerte par SMS est une option.`,
  },
  {
    type: "table",
    caption: `Ce que le suivi couvre et ce qu'il laisse de côté.`,
    headers: [`Situation`, `Détectée ?`, `Pourquoi`],
    rows: [
      [`Dividende dont le trop-perçu approche de sa date limite`, `Oui`, `Date calculée à partir de la date de versement et de la règle du pays`],
      [`W-8BEN qui arrive à expiration`, `Oui`, `La validité des formulaires fait partie du suivi`],
      [`Compte dont les relevés ne nous parviennent pas`, `Non, mais l'angle mort est signalé`, `La veille repose sur les relevés que vous fournissez ; elle ne se connecte pas à vos comptes`],
      [`Ligne déjà prescrite à la souscription`, `Détectée, mais non récupérable`, `Le suivi constate la perte ; il ne la répare pas`],
      [`Demande rejetée par l'administration étrangère`, `Non`, `La décision appartient au fisc étranger ; voir les [motifs de rejet](${articleHref("fr", SLUGS.rejections.fr)})`],
      [`Dépôt de la demande`, `Non, jamais sans votre accord`, `L'alerte prépare la décision ; elle ne la prend pas`],
      [`Délai à confirmer auprès de l'administration`, `Signalé comme tel`, `Plusieurs pays portent un délai « à confirmer » dans notre base`],
    ],
  },
  {
    type: "p",
    text: `Deux conséquences pratiques. Premièrement, un suivi n'est aussi bon que les relevés qu'on lui donne : si vous oubliez le compte ouvert il y a dix ans chez un courtier que vous n'utilisez plus, c'est souvent là que dorment les plus vieilles retenues. Deuxièmement, une alerte sans décision ne vaut rien. Ce qui sauve de l'argent, c'est le geste qui suit : réunir les pièces, faire viser l'attestation de résidence par l'administration fiscale française à votre demande, puis déposer. Lorsque la ligne est déjà perdue, l'article sur [le délai dépassé](${articleHref("fr", SLUGS.missed.fr)}) explique les rares recours qui existent.`,
  },

  { type: "h2", text: `Quelle est l'actualité 2026 : échéances de fin d'année et directive FASTER ?` },
  {
    type: "p",
    text: `Deux faits dominent. Le premier est calendaire : au ${fd(CLIFF, "fr")}, tous les délais comptés en fin d'année civile tombent le même jour. Dans notre portefeuille, trois lignes sur quatre sont concernées, dont ${eur(s2.loss, "fr")} récupérables au total. À neuf jours de l'échéance, la question n'est plus « abonnement ou pas » mais « quelles lignes puis-je encore déposer ? ». Notre [article sur la falaise du 31 décembre](${articleHref("fr", SLUGS.yearEnd.fr)}) précise aussi si c'est la date d'envoi ou la date de réception qui compte pays par pays : ne l'ignorez pas, car un dépôt envoyé le 30 décembre peut arriver trop tard.`,
  },
  {
    type: "p",
    text: `Le second fait est réglementaire. La directive (UE) 2025/50, dite FASTER, doit harmoniser et accélérer les procédures de réduction de la retenue à la source entre États membres de l'Union, avec une application attendue à l'horizon 2030 d'après notre [article dédié](${articleHref("fr", SLUGS.faster.fr)}) ; ce calendrier est à vérifier sur les textes officiels de l'Union européenne. Elle n'a aucun effet rétroactif, ne modifie aucun délai de prescription en cours et ne concerne ni la Suisse, ni les États-Unis, ni le Canada. Autrement dit : attendre FASTER ne sauve aucune des lignes de notre tableau, et le suivi conserve son utilité tant que des pays hors du champ de la directive figurent dans votre portefeuille.`,
  },

  { type: "h2", text: `Comment mettre le suivi en place en pratique ?` },
  {
    type: "p",
    text: `La procédure décrite par notre guide d'achat tient en six étapes. Vous décrivez votre périmètre (portefeuilles, pays, volumes) par la [page de contact](${href("fr", "contact")}) ; nous vous disons aussi si l'abonnement n'est pas adapté. Vous choisissez la formule, mensuelle ou annuelle. Vous créez vos entités, une par périmètre suivi. Vous envoyez vos relevés, compte par compte. Nous dressons l'inventaire initial : lignes, pays, taux réellement appliqués, délais en cours. Ensuite, chaque nouveau relevé est contrôlé et chaque échéance recalculée.`,
  },
  {
    type: "ul",
    items: [
      `**Les relevés** de comptes-titres ou avis d'opéré sur la période la plus longue possible, idéalement ${de.sol.years} ans, voire davantage si vous détenez des titres d'un pays au délai plus long.`,
      `**La liste de tous vos comptes**, y compris les comptes dormants et ceux tenus à l'étranger.`,
      `**Les formulaires déjà signés** (W-8BEN, attestations de résidence) avec leurs dates.`,
      `**Les demandes déjà déposées** et leurs accusés de réception, pour éviter les doublons.`,
    ],
  },
  {
    type: "p",
    text: `Sur la fréquence et l'avance des alertes, nous ne promettons pas ici de chiffre : cela dépend du pays et des pièces exigées, et notre guide d'achat renvoie cette précision à l'échange initial. Retenez simplement qu'une alerte utile arrive assez tôt pour réunir une attestation de résidence et des relevés, pas la veille de la date limite. Si vous découvrez que seule une ligne approche de sa date, le [calculateur de délais](${href("fr", "solCalculator")}) suffit pour la traiter sans abonnement.`,
  },

  { type: "h2", text: `Dans quels cas ne faut-il pas s'abonner ?` },
  {
    type: "ul",
    items: [
      `**Un seul courtier, quelques lignes américaines et un W-8BEN valide.** Un rappel dans votre agenda et nos outils gratuits suffisent ; le seul suivi utile est la date du formulaire.`,
      `**Un trop-perçu annuel très faible.** En dessous d'environ ${eur(beRecovered, "fr")} récupérables, si vous nous confiez la récupération, le net ne couvre pas l'abonnement.`,
      `**Un portefeuille sans écart récupérable.** Les actions britanniques ou les fonds capitalisants ne génèrent rien à réclamer à votre niveau : voyez [la fiche du Royaume-Uni](${countryHref("fr", getCountryById("GB")!.slug.fr)}).`,
      `**Un tableur déjà tenu à jour.** Si vous le consultez réellement chaque trimestre, ne payez pas pour ce que vous faites bien.`,
      `**Des relevés que vous ne voulez ou ne pouvez pas fournir.** Sans données, il n'y a pas de veille.`,
    ],
  },
  {
    type: "p",
    text: `Pour un cabinet qui suit de nombreux clients, l'[offre marque blanche](${href("fr", "whiteLabel")}) est mieux dimensionnée que l'abonnement à l'unité. Les fiches par pays, par exemple [la Suisse](${countryHref("fr", ch.slug.fr)}) ou [le Canada](${countryHref("fr", ca.slug.fr)}), détaillent chaque procédure.`,
  },

  { type: "h2", text: `Vos questions sur le suivi des retenues à la source` },
  {
    type: "faq",
    items: [
      {
        question: `Le suivi récupère-t-il mes retenues à ma place ?`,
        answer: `Non. Il détecte, chiffre et alerte. Aucune demande ne part sans votre accord. La récupération est un service distinct, facturé au succès selon [le barème public](${href("fr", "pricing")}).`,
      },
      {
        question: `Combien coûte l'abonnement de suivi ?`,
        answer: `${eur(monthly, "fr")} par mois ou ${eur(yearly, "fr")} par an, par portefeuille suivi. Sur douze mois, la formule mensuelle revient à ${eur(monthlyYear, "fr")}, soit ${eur(saving, "fr")} de plus que l'annuelle.`,
      },
      {
        question: `Que se passe-t-il si une ligne est déjà prescrite quand je m'abonne ?`,
        answer: `Elle est identifiée comme perdue, mais le suivi ne peut pas la rétablir. Seules les lignes encore dans le délai se réclament. Voyez l'article sur [le délai dépassé](${articleHref("fr", SLUGS.missed.fr)}).`,
      },
      {
        question: `Le suivi se connecte-t-il à mes comptes ?`,
        answer: `Non. La veille repose sur les relevés que vous fournissez. Un compte dont les relevés ne nous parviennent pas n'est pas suivi, et l'angle mort est signalé.`,
      },
      {
        question: `La directive FASTER rend-elle le suivi inutile ?`,
        answer: `Pas avant l'horizon indiqué (2030, à vérifier), pas pour les pays hors Union comme la Suisse, les États-Unis ou le Canada, et pas pour les années passées. Voir [notre article sur FASTER](${articleHref("fr", SLUGS.faster.fr)}).`,
      },
      {
        question: `Puis-je déposer moi-même après une alerte ?`,
        answer: `Oui. Vous restez libre de déposer seul, de confier la demande à un autre prestataire ou de renoncer. Déposer vous-même évite la commission au succès.`,
      },
      {
        question: `Puis-je résilier à tout moment ?`,
        answer: `La formule mensuelle se résilie à tout moment, avec effet à la fin de la période en cours ; consultez les [conditions générales de vente](${href("fr", "termsOfSale")}) pour la formule annuelle.`,
      },
      {
        question: `Mes dates sont-elles garanties exactes ?`,
        answer: `Non. Elles sont indicatives, calculées par notre base, et plusieurs pays portent un délai « à confirmer ». Confirmez la date auprès de l'administration avant tout dépôt proche de l'échéance.`,
      },
    ],
  },

  { type: "h2", text: `Ce qu'il faut retenir : la conclusion en quatre points` },
  {
    type: "p",
    text: `**Récapitulatif.** Un portefeuille multi-pays produit une échéance par versement et par pays. Dans notre cas fictif, l'oubli coûte de ${eur(s1.loss, "fr")} à ${eur(s3.loss, "fr")} selon le nombre de lignes, contre ${eur(yearly, "fr")} par an pour l'abonnement annuel.`,
  },
  {
    type: "p",
    text: `**Recommandation.** Abonnez-vous si vous avez plusieurs comptes ou plusieurs pays et que vous ne savez pas dire aujourd'hui quelle ligne expire en premier. Prenez l'annuel dès que le besoin dépasse ${monthsOfMonthlyEqYearly - 1} mois. Sinon, le tableur et nos outils gratuits suffisent.`,
  },
  {
    type: "p",
    text: `**Risques et limites.** Le suivi n'agit pas à votre place, ne voit que les relevés fournis, ne garantit aucun remboursement et ne rattrape pas les lignes déjà prescrites. Les dates sont indicatives. FiscalPlace est un service de démarches administratives et fiscales, pas un conseil fiscal réglementé ni un conseil en placement.`,
  },
  {
    type: "p",
    text: `**Prochaine étape.** Calculez gratuitement les échéances de vos propres versements, repérez ce qui tombe le ${fd(CLIFF, "fr")}, puis décidez si une veille continue vaut ${eur(yearly, "fr")} pour vous.`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculer mes échéances gratuitement`,
    note: `Sans compte. Pays par pays, la date limite de chaque dividende.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In short`,
    text: `A monitoring subscription recovers nothing: it stops a refund from being lost because a date passed unnoticed. It costs ${eur(monthly, "en")} a month (${eur(monthlyYear, "en")} over twelve months) or ${eur(yearly, "en")} a year, per portfolio. In the three fictional scenarios below, letting lines lapse costs ${eur(s1.loss, "en")}, ${eur(s2.loss, "en")} and ${eur(s3.loss, "en")} of lost withholding, against ${eur(yearly, "en")} for the yearly plan. It pays for itself once you risk letting about ${eur(beRecovered, "en")} of over-withholding lapse, and it is pointless if you already track your deadlines reliably.`,
  },
  {
    type: "p",
    text: `You hold a securities account in France, a broker abroad, perhaps a holding company. Dividends arrive all year from Switzerland, Canada, Germany and the United States, and each lost a slice to withholding that the tax treaty only partly justified. You know the difference can be reclaimed. You tell yourself you will do it "at year-end". Then year-end arrives, and you find that for some payments it has already passed.`,
  },
  {
    type: "p",
    text: `Here is the case we will follow, composed for illustration: no real client, no observed figures. A French-resident investor holds shares in four countries. He received a German dividend in April 2022, a Swiss one in May 2023, a US one in December 2023 and a Canadian one in June 2024. Each was hit by the country's standard withholding. None has been reclaimed. Today is ${fd(TODAY, "en")}. What can still be saved, and what would monitoring have spared him? That is the question here, and it complements the [monitoring buying guide](${articleHref("en", SLUGS.guide.en)}) by starting from the amounts lost rather than from selection criteria.`,
  },

  { type: "h2", text: `What does the real limitation calendar look like for a multi-country portfolio?` },
  {
    type: "p",
    text: `The trap fits in one sentence: there is not one deadline, there is one per payment and per country. Countries count the period in two ways, to the end of a calendar year or from date to date, and the length runs from ${ca.sol.years} to ${de.sol.years} years across the six countries in the table. Two dividends paid on the same day in two countries therefore do not expire on the same day. The table assumes a payment on 15 June of each year; the dates are calculated by our database, then compared with today.`,
  },
  {
    type: "table",
    caption: `Claim deadline for a dividend paid on 15 June, by year and country, as of ${fd(TODAY, "en")}. Indicative dates calculated by our database; an asterisk flags a period to be confirmed with the administration before any filing.`,
    headers: [`Country`, `Counting rule`, ...CAL_YEARS.map((y) => `Paid in ${y}`)],
    rows: calRows("en"),
  },
  {
    type: "p",
    text: `Read the 2024 column. A Canadian dividend paid in June 2024 expires on ${fd(dl(ca, "2024-06-15"), "en")}, in ${daysTo(dl(ca, "2024-06-15"))} days. Its Swiss counterpart runs to ${fd(dl(ch, "2024-06-15"), "en")} and its German one to ${fd(dl(de, "2024-06-15"), "en")}. The US dividend follows our database's date-to-date rule: the June 2023 one lapsed on ${fd(dl(us, "2023-06-15"), "en")}. This is no calendar footnote: it is why a spreadsheet kept "roughly" ends up losing lines. Our [ranking of limitation periods by country](${articleHref("en", SLUGS.solRanking.en)}) details each rule, and the [deadline calculator](${href("en", "solCalculator")}) dates a specific payment.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Beware of simplified rules`,
    text: `For the United States our database uses a simplified ${us.sol.years}-year rule counted from the withholding; the real period depends on the filing situation and is to be verified on the IRS website, which we could not consult when writing (page not found). For Canada, the ${ca.sol.years}-year period for form NR7-R is also to be verified with the CRA, whose form page does not state the duration. Never file "on the deadline": aim for several weeks of margin.`,
  },

  { type: "h2", text: `How much does an investor lose by letting withholding lapse in three or four countries?` },
  {
    type: "p",
    text: `Back to our illustrative portfolio. For each line, the recoverable amount is the gross dividend multiplied by the gap between the standard withholding and the treaty rate for a French resident. The assumptions are fictional; the rates come from our database.`,
  },
  {
    type: "table",
    caption: `The four lines of the illustrative portfolio. Gross dividends and payment dates are fictional; rates and deadlines are calculated by our database.`,
    headers: [`Country`, `Paid`, `Gross`, `Withheld`, `Treaty rate`, `Recoverable`, `Last day to claim`],
    rows: (["DE", "CH", "US", "CA"] as const).map((k) => {
      const l = LINES[k];
      return [
        l.c.name.en,
        fd(l.pay, "en"),
        eur(l.gross, "en"),
        pct(l.c.statutoryRate, "en"),
        pct(treatyRateFor(l.c, "FR"), "en"),
        eur(lossOf(l), "en"),
        `${fd(deadlineOf(l), "en")} (${daysTo(deadlineOf(l)) < 0 ? "expired" : `in ${daysTo(deadlineOf(l))} d`})`,
      ];
    }),
  },
  {
    type: "p",
    text: `The US line has already lapsed under our simplified rule: ${eur(lossOf(LINES.US), "en")} is probably lost. The other three fall on ${fd(CLIFF, "en")}, in ${daysTo(CLIFF)} days: the year-end cliff described in [our note on the 31 December 2026 deadlines](${articleHref("en", SLUGS.yearEnd.en)}). Here is what lapsing costs depending on how many lines are left to expire, and what the subscription represents next to it.`,
  },
  {
    type: "table",
    caption: `Three fictional lapse scenarios against the cost of the subscription. "Net if recovered" = recoverable minus the success fee (public grid) minus one yearly subscription.`,
    headers: [
      `Scenario`,
      `Lost`,
      `12 × monthly plan`,
      `Yearly plan`,
      `Lost / yearly plan`,
      `Net if recovered by FiscalPlace`,
      `Net if you file yourself`,
    ],
    rows: [
      [`1. One lapse: Canada`, eur(s1.loss, "en"), eur(monthlyYear, "en"), eur(yearly, "en"), `${s1.ratio} ×`, eur(s1.netViaUs, "en"), eur(s1.netSelf, "en")],
      [`2. Busy year-end: Canada, Switzerland, Germany`, eur(s2.loss, "en"), eur(monthlyYear, "en"), eur(yearly, "en"), `${s2.ratio} ×`, eur(s2.netViaUs, "en"), eur(s2.netSelf, "en")],
      [`3. Four countries: the United States added`, eur(s3.loss, "en"), eur(monthlyYear, "en"), eur(yearly, "en"), `${s3.ratio} ×`, eur(s3.netViaUs, "en"), eur(s3.netSelf, "en")],
    ],
  },
  {
    type: "p",
    text: `Three readings stand out. First, scenario 1 is the most instructive: a single forgotten Canadian payment costs ${eur(s1.loss, "en")}, ${s1.ratio} times the yearly plan, yet recovery through a third party leaves ${eur(s1.netViaUs, "en")} net after fee and subscription. The subscription is not free even when it "saves" a line. Second, the net is higher when you file yourself: monitoring alone is then enough, which is an argument against outsourcing recovery if you have the time. Third, scenario 3 shows the cumulative effect: ${eur(s3.loss, "en")} lost, ${eur(s3.loss - yearly, "en")} more than the price of the subscription, without a single exceptional dividend.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Entirely fictional example`,
    text: `These scenarios assume the administrations accept claims filed in time, that the documents are complete and that no line is challenged. None of that is guaranteed. The amounts reflect no real file and promise no result. Our [simulator](${href("en", "simulator")}) sizes your own situation.`,
  },

  { type: "h2", text: `At what threshold does the subscription pay off, monthly or yearly?` },
  {
    type: "p",
    text: `The break-even depends on what you do after the alert. If you file yourself, monitoring only has to make you recover ${eur(yearly, "en")} you would otherwise have let lapse: a gross Canadian dividend of about ${eur(caGrossBE, "en")} is enough, given a recoverable gap of ${pct(recoveryGap(ca, "FR"), "en")}. If you entrust recovery to us, ${eur(beRecovered, "en")} must be recovered for the net, after fee, to cover one year of subscription, which is roughly ${eur(chGrossBE, "en")} of gross Swiss dividends (gap of ${pct(recoveryGap(ch, "FR"), "en")}).`,
  },
  {
    type: "table",
    caption: `Cost of the watch over one year by plan. Amounts calculated from the public grid.`,
    headers: [`Plan`, `Cost over one year`, `Cost per month`, `Comment`],
    rows: [
      [`Monthly, no commitment`, eur(monthlyYear, "en"), eur(monthly, "en"), `To test, or for a one-off need`],
      [`Yearly`, eur(yearly, "en"), eur(Math.round((yearly / 12) * 100) / 100, "en"), `${eur(saving, "en")} less over twelve months`],
      [`Monthly for ${monthsOfMonthlyEqYearly} months`, eur(monthly * monthsOfMonthlyEqYearly, "en"), eur(monthly, "en"), `The point where monthly overtakes yearly`],
    ],
  },
  {
    type: "p",
    text: `The monthly plan makes sense for a one-off inventory: take a month or two, find out what is expiring, act, then go back to tracking by hand. The yearly plan is right as soon as the need is lasting, because limitation periods are counted in years. Recovery fees, separate from the subscription, are detailed on the [pricing page](${href("en", "pricing")}) and in [our article on the cost of recovery](${articleHref("en", SLUGS.cost.en)}).`,
  },

  { type: "h2", text: `What does monitoring detect, and what does it not?` },
  {
    type: "p",
    text: `An honest watch service starts with its limits. Here is what the [monitoring subscription](${href("en", "serviceMonitoring")}) does, per the description in our [buying guide](${articleHref("en", SLUGS.guide.en)}): it compares every payment on your statements with the treaty rate, sizes the over-withholding line by line, calculates each claim's deadline country by country, tracks the validity of your forms and gathers everything in a consolidated table by entity. Alerts arrive in your client area and by email; an SMS alert is an option.`,
  },
  {
    type: "table",
    caption: `What monitoring covers and what it leaves out.`,
    headers: [`Situation`, `Detected?`, `Why`],
    rows: [
      [`Dividend whose over-withholding nears its deadline`, `Yes`, `Date calculated from the payment date and the country's rule`],
      [`W-8BEN about to expire`, `Yes`, `Form validity is part of the monitoring`],
      [`Account whose statements never reach us`, `No, but the blind spot is flagged`, `The watch relies on the statements you supply; it does not connect to your accounts`],
      [`Line already time-barred at sign-up`, `Detected, but not recoverable`, `Monitoring records the loss; it does not repair it`],
      [`Claim rejected by the foreign administration`, `No`, `The decision belongs to the foreign tax authority; see the [rejection reasons](${articleHref("en", SLUGS.rejections.en)})`],
      [`Filing of the claim`, `No, never without your approval`, `The alert prepares the decision; it does not take it`],
      [`Period to be confirmed with the administration`, `Flagged as such`, `Several countries carry a "to be confirmed" period in our database`],
    ],
  },
  {
    type: "p",
    text: `Two practical consequences. First, monitoring is only as good as the statements you give it: forget the account opened ten years ago with a broker you no longer use, and that is often where the oldest withholdings sleep. Second, an alert without a decision is worth nothing. What saves money is the step that follows: gathering the documents, having the residence certificate stamped by the French tax administration at your request, then filing. When a line is already lost, the article on [missed deadlines](${articleHref("en", SLUGS.missed.en)}) explains the few remedies that exist.`,
  },

  { type: "h2", text: `What is new in 2026: year-end deadlines and the FASTER directive?` },
  {
    type: "p",
    text: `Two facts dominate. The first is calendar-driven: on ${fd(CLIFF, "en")}, every period counted to the end of a calendar year falls on the same day. In our portfolio, three lines out of four are affected, ${eur(s2.loss, "en")} recoverable in total. Nine days from the deadline, the question is no longer "subscribe or not" but "which lines can I still file?". Our [article on the 31 December cliff](${articleHref("en", SLUGS.yearEnd.en)}) also sets out whether sending date or receipt date counts, country by country: do not skip it, since a claim posted on 30 December may arrive too late.`,
  },
  {
    type: "p",
    text: `The second is regulatory. Directive (EU) 2025/50, known as FASTER, is meant to harmonise and speed up withholding-tax relief procedures between EU member states, with application expected around 2030 according to our [dedicated article](${articleHref("en", SLUGS.faster.en)}); that timetable is to be verified against the official EU texts. It has no retroactive effect, changes no running limitation period and does not cover Switzerland, the United States or Canada. In other words, waiting for FASTER saves none of the lines in our table, and monitoring stays useful as long as countries outside the directive's scope sit in your portfolio.`,
  },

  { type: "h2", text: `How do you set up monitoring in practice?` },
  {
    type: "p",
    text: `The procedure described in our buying guide runs in six steps. You describe your perimeter (portfolios, countries, volumes) through the [contact page](${href("en", "contact")}); we also tell you if the subscription is a poor fit. You choose the plan, monthly or yearly. You create your entities, one per monitored perimeter. You send your statements, account by account. We draw up the initial inventory: lines, countries, rates actually applied, running deadlines. After that, each new statement is checked and each deadline recalculated.`,
  },
  {
    type: "ul",
    items: [
      `**Statements** or contract notes covering the longest period possible, ideally ${de.sol.years} years, more if you hold securities from a country with a longer period.`,
      `**The list of all your accounts**, including dormant ones and those held abroad.`,
      `**Forms already signed** (W-8BEN, residence certificates) with their dates.`,
      `**Claims already filed** and their acknowledgements of receipt, to avoid duplicates.`,
    ],
  },
  {
    type: "p",
    text: `On alert frequency and lead time, we promise no figure here: it depends on the country and the documents required, and our buying guide leaves that detail to the first conversation. Remember only that a useful alert arrives early enough to gather a residence certificate and statements, not the day before the deadline. If you find that only one line is nearing its date, the [deadline calculator](${href("en", "solCalculator")}) is enough to handle it without a subscription.`,
  },

  { type: "h2", text: `When should you not subscribe?` },
  {
    type: "ul",
    items: [
      `**One broker, a few US lines and a valid W-8BEN.** A calendar reminder and our free tools are enough; the only date worth tracking is the form's.`,
      `**Very small annual over-withholding.** Below about ${eur(beRecovered, "en")} recoverable, if you entrust recovery to us, the net does not cover the subscription.`,
      `**A portfolio with no recoverable gap.** UK shares or accumulating funds generate nothing for you to reclaim: see [the United Kingdom page](${countryHref("en", getCountryById("GB")!.slug.en)}).`,
      `**A spreadsheet already kept up to date.** If you really open it every quarter, do not pay for what you do well.`,
      `**Statements you cannot or will not provide.** No data, no watch.`,
    ],
  },
  {
    type: "p",
    text: `For a firm tracking many clients, the [white-label offer](${href("en", "whiteLabel")}) is better sized than the per-unit subscription. Country pages, such as [Switzerland](${countryHref("en", ch.slug.en)}) or [Canada](${countryHref("en", ca.slug.en)}), detail each procedure.`,
  },

  { type: "h2", text: `Your questions about withholding-tax monitoring` },
  {
    type: "faq",
    items: [
      {
        question: `Does monitoring recover my withholding for me?`,
        answer: `No. It detects, sizes and alerts. No claim is filed without your approval. Recovery is a separate service, charged on success under [the public grid](${href("en", "pricing")}).`,
      },
      {
        question: `How much does the monitoring subscription cost?`,
        answer: `${eur(monthly, "en")} a month or ${eur(yearly, "en")} a year, per monitored portfolio. Over twelve months the monthly plan comes to ${eur(monthlyYear, "en")}, which is ${eur(saving, "en")} more than the yearly one.`,
      },
      {
        question: `What happens if a line is already time-barred when I subscribe?`,
        answer: `It is identified as lost, but monitoring cannot reinstate it. Only lines still within the period can be claimed. See the article on [missed deadlines](${articleHref("en", SLUGS.missed.en)}).`,
      },
      {
        question: `Does monitoring connect to my accounts?`,
        answer: `No. The watch relies on the statements you supply. An account whose statements do not reach us is not monitored, and the blind spot is flagged.`,
      },
      {
        question: `Does the FASTER directive make monitoring pointless?`,
        answer: `Not before the indicated horizon (2030, to be verified), not for non-EU countries such as Switzerland, the United States or Canada, and not for past years. See [our article on FASTER](${articleHref("en", SLUGS.faster.en)}).`,
      },
      {
        question: `Can I file myself after an alert?`,
        answer: `Yes. You remain free to file alone, to hand the claim to another provider or to give up. Filing yourself avoids the success fee.`,
      },
      {
        question: `Can I cancel at any time?`,
        answer: `The monthly plan can be cancelled at any time, effective at the end of the current period; see the [terms of sale](${href("en", "termsOfSale")}) for the yearly plan.`,
      },
      {
        question: `Are the dates guaranteed accurate?`,
        answer: `No. They are indicative, calculated by our database, and several countries carry a "to be confirmed" period. Confirm the date with the administration before any filing close to the deadline.`,
      },
    ],
  },

  { type: "h2", text: `What to take away: the conclusion in four points` },
  {
    type: "p",
    text: `**Recap.** A multi-country portfolio produces one deadline per payment and per country. In our fictional case, lapsing costs ${eur(s1.loss, "en")} to ${eur(s3.loss, "en")} depending on the number of lines, against ${eur(yearly, "en")} a year for the yearly plan.`,
  },
  {
    type: "p",
    text: `**Recommendation.** Subscribe if you have several accounts or countries and cannot say today which line expires first. Take the yearly plan once the need exceeds ${monthsOfMonthlyEqYearly - 1} months. Otherwise a spreadsheet and our free tools are enough.`,
  },
  {
    type: "p",
    text: `**Risks and limits.** Monitoring does not act for you, sees only the statements supplied, guarantees no refund and cannot rescue lines already time-barred. Dates are indicative. FiscalPlace is an administrative and tax-filing service, not regulated tax advice or investment advice.`,
  },
  {
    type: "p",
    text: `**Next step.** Calculate your own payments' deadlines for free, spot what falls on ${fd(CLIFF, "en")}, then decide whether a continuous watch is worth ${eur(yearly, "en")} to you.`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculate my deadlines for free`,
    note: `No account needed. The deadline of each dividend, country by country.`,
  },
];

export const monitoringMissedDeadlines: Article = {
  id: "monitoring-missed-deadlines",
  slug: {
    fr: "ce-que-le-suivi-des-retenues-aurait-evite-echeances-ratees",
    en: "what-withholding-tax-monitoring-would-have-prevented-missed-deadlines",
  },
  category: "cost",
  title: {
    fr: `Ce que le suivi des retenues aurait évité : le coût des échéances ratées par pays`,
    en: `What withholding-tax monitoring would have prevented: the cost of missed deadlines by country`,
  },
  description: {
    fr: `Calendrier des prescriptions pays par pays, trois scénarios chiffrés d'oubli (${eur(s1.loss, "fr")} à ${eur(s3.loss, "fr")}), seuil de rentabilité de l'abonnement et cas où ne pas s'abonner.`,
    en: `Limitation calendar country by country, three costed lapse scenarios (${eur(s1.loss, "en")} to ${eur(s3.loss, "en")}), subscription break-even and when not to subscribe.`,
  },
  updated: "2026-12-22",
  readingMinutes: 14,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["CA", "CH", "DE", "US"],
};
