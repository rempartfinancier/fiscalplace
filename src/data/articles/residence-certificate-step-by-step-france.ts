import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { PRICING, computeCommission } from "@/config/pricing";
import { COUNTRIES, getCountryById, solDeadline, treatyRateFor, type CountryTaxProfile } from "@/data/countries";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS / HOW-TO — obtaining a tax residence certificate as a French
 * resident, step by step. Angle: the taxpayer-side procedure, the mistakes that
 * get the visa refused, per-country requirements, the real cost of the fixed
 * fee × (countries × years) against a full claim, and the effect of the visa
 * lead time on limitation periods. Companion of the buying guide
 * `buying-guide-residence-certificate` (decision to buy) — not repeated here.
 *
 * SOURCES (consulted 2026-12-22):
 * - DGFiP, "Certificat de résidence fiscale pour les particuliers",
 *   formulaire n° 731-FR-GB-ES-DE (Cerfa n° 16221*01), notice printed on the
 *   form (PDF signed 2022-07-27, impots.gouv.fr). Read directly: send to the
 *   competent service des impôts des particuliers; the SIP returns the signed
 *   document and the taxpayer forwards it to the foreign administration; keep a
 *   copy; fields to fill: beneficiary, address, source state, income nature,
 *   calendar year of receipt; "les demandes ... comportant des erreurs ou des
 *   omissions ne seront pas signées"; professionals use form n° 730; non-
 *   residents of France use n° 5000 (+5001/5002/5003).
 * - NOT confirmed on an official page (fetch of the impots.gouv.fr help page
 *   failed): the secure-messaging channel and its subject line, the processing
 *   times, any validity duration. They are worded "à vérifier"/"to be verified"
 *   in the text; the DGFiP publishes no official processing time for
 *   individuals as far as we could verify.
 *
 * Prices, rates, limitation periods and document lists come exclusively from
 * @/config/pricing and @/data/countries. Amounts in examples are fictitious.
 */

const eur = (n: number, l: Locale) => formatCurrency(n, l, "EUR", 0);
const pct = (r: number, l: Locale) => formatPercent(r, l, 3);

const PRICE = PRICING.fixedServices.residenceCertificate;
const FIRST_TIER = PRICING.successFeeTiers[0];
const BREAK_EVEN = Math.round(PRICE / FIRST_TIER.rate);

const ch = getCountryById("CH")!;
const de = getCountryById("DE")!;
const it = getCountryById("IT")!;
const be = getCountryById("BE")!;
const ca = getCountryById("CA")!;
const gb = getCountryById("GB")!;
const us = getCountryById("US")!;
const nl = getCountryById("NL")!;

const SLUG = {
  guide: { fr: "guide-achat-certificat-residence-fiscale", en: "buying-guide-tax-residence-certificate-service" },
  cert: { fr: "certificat-residence-fiscale-formulaire-5000", en: "tax-residence-certificate-form-5000" },
  forms: { fr: "formulaires-remboursement-par-pays", en: "refund-forms-by-country" },
  reject: {
    fr: "7-raisons-rejet-demande-remboursement",
    en: "7-reasons-withholding-refund-claims-get-rejected",
  },
  missed: { fr: "delai-de-prescription-depasse-que-faire", en: "missed-the-statute-of-limitations-what-now" },
  sol: { fr: "classement-delais-prescription-par-pays", en: "statute-of-limitations-ranking-by-country" },
  nothing: { fr: "pays-ou-rien-a-recuperer", en: "countries-with-nothing-to-recover" },
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  w8: { fr: "w-8ben-mode-demploi", en: "w-8ben-explained" },
} as const;
const art = (l: Locale, k: keyof typeof SLUG) => articleHref(l, SLUG[k][l]);

/* ---------- Worked case (all amounts fictitious) ---------- */
interface Line {
  country: CountryTaxProfile;
  dividends: number; // gross dividends per year
}
const YEARS = 2;
const LINES: Line[] = [
  { country: ch, dividends: 4_000 },
  { country: de, dividends: 3_000 },
  { country: it, dividends: 2_000 },
];
const gapAmount = (ln: Line) => ln.dividends * (ln.country.statutoryRate - treatyRateFor(ln.country, "FR"));
const recoverablePerYear = LINES.reduce((s, ln) => s + gapAmount(ln), 0);
const recoverableTotal = recoverablePerYear * YEARS;
const CERTS = LINES.length * YEARS;
const CERTS_COST = CERTS * PRICE;
const FULL_FEE = computeCommission(recoverableTotal).fee;
const NET_FIXED = recoverableTotal - CERTS_COST;
const NET_FULL = recoverableTotal - FULL_FEE;

/** Small-dossier counter-example: one country, one year. */
const SMALL = { country: ch, dividends: 1_200 };
const SMALL_RECOVER = SMALL.dividends * (ch.statutoryRate - treatyRateFor(ch, "FR"));

/** Deadline case: Canadian dividend paid 20 Dec 2024, "today" is 22 Dec 2026. */
const CA_PAYMENT = "2024-12-20";
const TODAY = new Date("2026-12-22T12:00:00");
const CA_DEADLINE = solDeadline(ca, CA_PAYMENT);
const CA_DEADLINE_ISO = `${CA_DEADLINE.getFullYear()}-${String(CA_DEADLINE.getMonth() + 1).padStart(2, "0")}-${String(CA_DEADLINE.getDate()).padStart(2, "0")}`;
const CA_DAYS_LEFT = Math.round((CA_DEADLINE.getTime() - TODAY.getTime()) / 86_400_000);

/** Fixed fee × (countries × years) vs full claim, same recovered amount. */
const GRID: { c: number; y: number; recovered: number }[] = [
  { c: 1, y: 1, recovered: 300 },
  { c: 1, y: 3, recovered: 900 },
  { c: 2, y: 2, recovered: 1_200 },
  { c: 3, y: 3, recovered: 4_500 },
  { c: 1, y: 1, recovered: 6_000 },
];

const gridRows = (l: Locale): string[][] =>
  GRID.map((g) => {
    const certs = g.c * g.y;
    const fixed = certs * PRICE;
    const full = computeCommission(g.recovered).fee;
    const verdict =
      fixed < full
        ? l === "fr"
          ? "Forfaits moins chers (si vous déposez seul)"
          : "Fixed fees cheaper (if you file yourself)"
        : l === "fr"
          ? "Dossier complet moins cher"
          : "Full claim cheaper";
    return [
      l === "fr"
        ? `${g.c} pays × ${g.y} an${g.y > 1 ? "s" : ""} = ${certs} certificat${certs > 1 ? "s" : ""}`
        : `${g.c} ${g.c > 1 ? "countries" : "country"} × ${g.y} year${g.y > 1 ? "s" : ""} = ${certs} certificate${certs > 1 ? "s" : ""}`,
      eur(g.recovered, l),
      eur(fixed, l),
      eur(full, l),
      verdict,
    ];
  });

/** Residence-proof line of each country, straight from the data module. */
const PROOF_PATTERN: Record<Locale, RegExp> = {
  fr: /certificat de résidence|attestation de résidence|résidence fiscale|visé/i,
  en: /certificate of (tax )?residence|residence certification|residence attestation|stamped/i,
};
const proofLine = (c: CountryTaxProfile, l: Locale) =>
  c.docsRequired[l].find((d) => PROOF_PATTERN[l].test(d)) ?? "—";

const TABLE_IDS = ["CH", "DE", "IT", "BE", "AT", "ES", "SE", "CA", "PT", "NL", "US", "GB"];
const countryRows = (l: Locale): string[][] =>
  TABLE_IDS.map((id) => getCountryById(id)!).map((c) => [
    `${c.flag} ${c.name[l]}`,
    c.refundForm[l],
    proofLine(c, l),
    l === "fr" ? `${c.sol.years} ans` : `${c.sol.years} years`,
  ]);

const DGFIP_731 =
  "https://www.impots.gouv.fr/sites/default/files/formulaires/731-fr-gb-es-de/2022/731-fr-gb-es-de_3989.pdf";

/* ------------------------------------------------------------------ */
/* FR                                                                  */
/* ------------------------------------------------------------------ */

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `La démarche résumée`,
    text: `Pour obtenir un certificat de résidence fiscale en France, vous remplissez vous-même un formulaire (celui du pays étranger s'il en existe un, sinon le [n° 731](${DGFIP_731}), Cerfa n° 16221*01), vous l'adressez à votre service des impôts des particuliers (SIP), puis vous transmettez l'exemplaire signé à l'administration étrangère. C'est gratuit ; le SIP « ne signe que ce que vous avez rempli sans erreur ni omission ». Aucun délai officiel de traitement n'est publié pour les particuliers à notre connaissance : comptez des semaines, pas des jours (à vérifier auprès de votre SIP). Le forfait FiscalPlace coûte ${eur(PRICE, "fr")} par certificat, soit un par pays et par année : vous faites viser vous-même, nous préparons avant et nous contrôlons après. Pour trois pays sur deux ans, cela fait ${CERTS} certificats et ${eur(CERTS_COST, "fr")} ; le dossier complet coûte moins cher dès que les montants sont modestes.`,
  },
  {
    type: "p",
    text: `Vous avez calculé ce que le fisc étranger vous a pris de trop. Vous avez le formulaire du pays concerné sous les yeux, et il vous réclame une « attestation de résidence visée par votre administration ». Vous écrivez au centre des impôts. Trois semaines plus tard, rien. Ou pire : un retour avec la mention « formulaire incomplet », et une échéance qui se rapproche. C'est le scénario le plus fréquent de ce genre de dossier, et il se joue sur des détails que personne ne vous a donnés au départ.`,
  },
  {
    type: "p",
    text: `Cet article déroule la démarche telle qu'un contribuable la mène, dans l'ordre, avec les erreurs qui provoquent un refus, ce que le document exige pays par pays, ce que coûtent réellement plusieurs certificats, et l'effet du délai du visa sur vos délais de prescription. Il complète le [guide d'achat du certificat de résidence fiscale](${art("fr", "guide")}), qui sert à choisir entre faire seul, forfait et dossier complet : ici, on ne discute pas du choix, on regarde l'exécution. Les exemples chiffrés sont des hypothèses illustratives ; les taux, délais de prescription et prix sont lus dans nos bases et peuvent évoluer.`,
  },

  { type: "h2", text: `Quel document demander en tant que résident de France ?` },
  {
    type: "p",
    text: `Un résident de France n'a pas un document unique. La notice du formulaire n° 731 pose la règle : les bénéficiaires de revenus de source étrangère domiciliés en France « doivent utiliser en principe les formulaires conventionnels mis à disposition par l'État étranger ». Le formulaire français n° 731 n'intervient que lorsque l'État étranger ne prévoit pas de formulaire, ou accepte ou demande un document signé par l'administration française.`,
  },
  {
    type: "table",
    caption: `Le bon support selon votre situation (notices DGFiP consultées le 22 décembre 2026)`,
    headers: [`Situation`, `Document`, `Qui le vise`],
    rows: [
      [
        `Particulier résident de France, le pays source a son formulaire (cadre d'attestation intégré)`,
        `Formulaire étranger, par exemple le formulaire 83 suisse, le Modello A italien ou le 276 Div.-Aut. belge`,
        `Votre SIP`,
      ],
      [
        `Particulier résident de France, formulaire étranger absent ou attestation française acceptée`,
        `Certificat n° 731 (Cerfa n° 16221*01), quatre langues`,
        `Votre SIP`,
      ],
      [
        `Société ou professionnel résident de France`,
        `Formulaire n° 730`,
        `Le service des impôts compétent pour l'entreprise`,
      ],
      [
        `Personne qui ne réside pas en France et perçoit des dividendes français`,
        `Formulaire n° 5000 (+ annexe 5001, 5002 ou 5003)`,
        `L'administration de son pays de résidence, pas la DGFiP`,
      ],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Le formulaire 5000 n'est pas pour vous`,
    text: `Beaucoup de pages, y compris l'une de nos anciennes explications, présentent le formulaire n° 5000 comme le document d'un résident de France. La notice du 731 dit le contraire : le 5000 s'adresse aux bénéficiaires qui n'ont pas leur résidence fiscale en France. Si vous résidez en France, vous utilisez le formulaire étranger ou le 731 (le 730 pour une société). Notre article sur [ce qui bloque autour du formulaire 5000](${art("fr", "cert")}) décrit les blocages de l'étape ; lisez-le avec cette précision en tête.`,
  },

  { type: "h2", text: `Comment obtenir son certificat de résidence fiscale, étape par étape ?` },
  {
    type: "p",
    text: `L'enchaînement ci-dessous limite les allers-retours. Les étapes 1 à 4 reposent sur la notice officielle ; ce qui est incertain est signalé « à vérifier ».`,
  },
  {
    type: "ol",
    items: [
      `**Identifiez le document exigé par le pays source.** Ouvrez la liste de pièces de la procédure étrangère : formulaire local avec cadre d'attestation, ou certificat français. Notre [tableau des formulaires par pays](${art("fr", "forms")}) donne le point de départ. Notez si l'original est demandé.`,
      `**Fixez le pays et l'année.** La notice demande « l'année civile au cours de laquelle les revenus sont perçus ». Un dividende encaissé en 2024 appelle une attestation 2024, pas celle de l'année en cours. Autant de pays, autant de certificats ; autant d'années, autant de certificats.`,
      `**Remplissez tous les cadres grisés vous-même.** Nom, prénom, profession, adresse complète du domicile (elle doit correspondre à celle de votre dernière déclaration de revenus, à vérifier auprès de votre SIP), État source, nature des revenus (dividendes, intérêts, redevances), année. Cochez la bonne demande : « attestation de résidence pour revenus taxables à résidence » ou « application du taux conventionnel ». Le texte de l'administration en bas du formulaire reste à signer par elle.`,
      `**Adressez le document à votre SIP.** La notice indique que le document « devra être adressé au service des impôts des particuliers compétent ». Beaucoup de contribuables utilisent la messagerie sécurisée de leur espace particulier sur impots.gouv.fr, en joignant le formulaire (canal et libellé de motif à vérifier sur votre espace, car nous n'avons pas pu les confirmer sur une page officielle). Le guichet ou le courrier restent possibles.`,
      `**Attendez le retour signé.** Le SIP vérifie votre domiciliation fiscale, puis « retourne le document signé ». Aucun délai officiel n'est publié pour les particuliers à notre connaissance ; les guides tiers parlent de quelques jours à quelques semaines, avec un allongement en période de déclaration. Comptez large et relancez par le même canal, en citant votre premier message.`,
      `**Contrôlez avant d'envoyer.** Année, pays, nature du revenu, date, signature, tampon lisible, nom correspondant à celui du dossier étranger. La notice recommande de « conserver une copie de l'attestation avant de l'adresser à l'autorité étrangère ».`,
      `**Transmettez-le à l'administration étrangère.** « Il vous appartient de le transmettre » : le SIP ne l'envoie pas à votre place. Selon le pays, un original par la poste ou un dépôt en ligne.`,
    ],
  },
  {
    type: "p",
    text: `Durée de validité : la notice française ne fixe pas de durée ; le document se rapporte à une année civile. Certaines administrations étrangères réclament en plus un document « récent » (l'Espagne, selon notre base), d'autres un exemplaire pour chaque année. Ces exigences viennent de l'État source : vérifiez-les dans la notice de sa procédure. FiscalPlace ne fait pas viser à votre place : c'est vous qui adressez la demande à votre SIP, nous préparons le formulaire avant et nous contrôlons le retour.`,
  },

  { type: "h2", text: `Quelles erreurs font refuser ou retarder le visa ?` },
  {
    type: "p",
    text: `Le refus ne vient presque jamais d'un cas de fond : il vient de la forme. La notice est explicite : l'administration ne délivre l'attestation qu'« au vu des seules informations servies dans l'imprimé par vos soins », et les demandes comportant des erreurs ou des omissions ne seront pas signées. Voici les erreurs que nous voyons le plus souvent.`,
  },
  {
    type: "ul",
    items: [
      `**Mauvaise année.** On remplit l'année de la demande au lieu de l'année de perception des revenus. Le dossier étranger est alors rejeté, souvent des mois plus tard.`,
      `**Formulaire non rempli par vos soins.** Un tiers qui remplit à votre place, sans que vous ayez relu ni validé chaque case, expose à une erreur que personne ne détecte ; et la notice demande bien des informations « servies par vos soins ».`,
      `**Omission d'un cadre.** Pays source, nature du revenu ou profession laissés vides : la demande n'est pas signée.`,
      `**Mauvais support.** Un 731 pour un pays qui exige son formulaire propre, ou le formulaire 5000 pris pour le vôtre (c'est celui d'un non-résident).`,
      `**Adresse qui ne correspond pas à votre dernière déclaration.** Vous avez déménagé, ou vous écrivez une adresse de résidence secondaire (à vérifier auprès de votre SIP : le point est relayé par des guides tiers, pas par la notice).`,
      `**Signature ou tampon illisible, document scanné trop flou.** L'administration étrangère rejette un tampon qu'elle ne peut pas lire.`,
      `**Un seul exemplaire pour plusieurs pays.** Chacun veut le sien, souvent en original.`,
      `**Aucune copie conservée.** Si le courrier se perd, vous recommencez, et le compteur de la prescription continue.`,
    ],
  },
  {
    type: "p",
    text: `Les rejets côté étranger, eux, relèvent d'autres causes que le visa ; nous les détaillons dans [les sept raisons de rejet d'une demande de remboursement](${art("fr", "reject")}).`,
  },

  { type: "h2", text: `Que demande chaque pays pour prouver votre résidence ?` },
  {
    type: "p",
    text: `Le tableau reprend, pour douze pays, la ligne « preuve de résidence » de nos listes de pièces et le délai de prescription pour réclamer. Les listes sont des synthèses indicatives ; la notice officielle de l'État source fait foi.`,
  },
  {
    type: "table",
    caption: `Preuve de résidence demandée et délai de prescription (données FiscalPlace, indicatives)`,
    headers: [`Pays`, `Procédure`, `Preuve de résidence demandée`, `Prescription`],
    rows: countryRows("fr"),
  },
  {
    type: "p",
    text: `Deux lectures utiles. Pour la ${ch.name.fr}, l'${de.name.fr}, l'${it.name.fr} ou la ${be.name.fr}, la preuve passe par le formulaire du pays lui-même : un 731 ne le remplace pas. Pour le ${gb.name.fr} (ordinaires), aucun dossier n'est nécessaire parce qu'il n'y a rien à récupérer : voir [les pays où rien n'est à récupérer](${art("fr", "nothing")}). Pour les ${us.name.fr}, le W-8BEN suffit en général et le certificat ne sert que dans des cas de remboursement après coup : voir plus bas.`,
  },
  {
    type: "p",
    text: `Pour chaque pays, nos fiches détaillent les pièces à joindre : [${ch.name.fr}](${countryHref("fr", ch.slug.fr)}), [${de.name.fr}](${countryHref("fr", de.slug.fr)}), [${it.name.fr}](${countryHref("fr", it.slug.fr)}), [${ca.name.fr}](${countryHref("fr", ca.slug.fr)}).`,
  },

  { type: "h2", text: `Combien coûtent vraiment plusieurs certificats ?` },
  {
    type: "p",
    text: `Un certificat vaut pour un pays et une année. Le forfait FiscalPlace est de ${eur(PRICE, "fr")} par certificat : la facture croît donc avec le produit pays × années. La grille de commission d'un dossier complet est marginale : ${pct(FIRST_TIER.rate, "fr")} sur la première tranche, puis des taux dégressifs ; elle inclut les certificats, le dépôt et le suivi. Au taux de la première tranche, un forfait unique égale la commission pour un montant récupéré d'environ ${eur(BREAK_EVEN, "fr")} : en dessous, le dossier complet coûte moins cher.`,
  },
  {
    type: "table",
    caption: `Forfaits certificats (${eur(PRICE, "fr")} l'unité) contre commission d'un dossier complet, sur le même montant (hypothèses illustratives)`,
    headers: [`Situation`, `Montant récupéré`, `Forfaits`, `Dossier complet`, `Le moins cher`],
    rows: gridRows("fr"),
  },
  {
    type: "p",
    text: `Lecture honnête : le forfait ne gagne que si le montant en jeu est élevé par certificat et que vous déposez vous-même à l'étranger. Il n'inclut ni le formulaire local, ni le dépôt, ni le suivi. Sur plusieurs pays et plusieurs années, la multiplication des certificats fait vite basculer l'avantage vers le dossier complet. Pour la grille entière, voir [le coût d'une récupération de retenue](${art("fr", "cost")}) et la [page des tarifs](${href("fr", "pricing")}).`,
  },

  { type: "h2", text: `Un cas chiffré : trois pays, deux années` },
  {
    type: "callout",
    tone: "example",
    title: `Exemple illustratif (montants fictifs)`,
    text: `Un investisseur résident de France a perçu chaque année des dividendes de ${eur(LINES[0].dividends, "fr")} en ${ch.name.fr}, ${eur(LINES[1].dividends, "fr")} en ${de.name.fr} et ${eur(LINES[2].dividends, "fr")} en ${it.name.fr}, sur ${YEARS} années. Le fisc de chaque pays a prélevé son taux de droit commun (${pct(ch.statutoryRate, "fr")}, ${pct(de.statutoryRate, "fr")}, ${pct(it.statutoryRate, "fr")}) ; la convention prévoit respectivement ${pct(treatyRateFor(ch, "FR"), "fr")}, ${pct(treatyRateFor(de, "FR"), "fr")} et ${pct(treatyRateFor(it, "FR"), "fr")}.`,
  },
  {
    type: "table",
    caption: `Excédent de retenue par pays et par an (calcul : dividendes × écart entre taux de droit commun et taux conventionnel)`,
    headers: [`Pays`, `Dividendes par an`, `Écart de taux`, `Excédent par an`],
    rows: LINES.map((ln) => [
      `${ln.country.flag} ${ln.country.name.fr}`,
      eur(ln.dividends, "fr"),
      pct(ln.country.statutoryRate - treatyRateFor(ln.country, "FR"), "fr"),
      eur(gapAmount(ln), "fr"),
    ]),
  },
  {
    type: "p",
    text: `Excédent total sur ${YEARS} ans : **${eur(recoverableTotal, "fr")}**. Il faut ${CERTS} certificats (3 pays × ${YEARS} années), soit ${eur(CERTS_COST, "fr")} en forfaits, après quoi vous restez seul pour les trois formulaires locaux, les dépôts et les relances. Net après forfaits : ${eur(NET_FIXED, "fr")}. Avec le dossier complet, la commission est de ${eur(FULL_FEE, "fr")} et le net revient à ${eur(NET_FULL, "fr")}, démarches comprises.`,
  },
  {
    type: "p",
    text: `Dans ce cas, les forfaits ${CERTS_COST < FULL_FEE ? "restent moins chers" : "coûtent plus que la commission"} ; le vrai critère est ailleurs : avez-vous le temps et l'envie de remplir et déposer trois dossiers dans trois langues et trois procédures ? Contre-exemple : un seul pays (${ch.name.fr}) et une seule année, avec ${eur(SMALL.dividends, "fr")} de dividendes, soit ${eur(SMALL_RECOVER, "fr")} récupérables. Un forfait de ${eur(PRICE, "fr")} absorbe alors ${pct(PRICE / SMALL_RECOVER, "fr")} du montant. Faites vos propres calculs avec le [simulateur](${href("fr", "simulator")}).`,
  },

  { type: "h2", text: `Le délai du visa peut-il vous faire perdre une année ?` },
  {
    type: "p",
    text: `Oui, et c'est le risque le moins visible. Les délais de prescription sont fixés par chaque pays source ; le visa de votre SIP s'ajoute avant le dépôt. Le formulaire doit en général être déposé dans le délai, avec le certificat ; certaines administrations acceptent un dépôt puis un complément, d'autres non (à vérifier procédure par procédure). Si votre SIP met plusieurs semaines et que la poste en prend autant, une échéance à quelques jours devient intenable.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Cas illustratif : une échéance canadienne`,
    text: `Un dividende canadien a été versé le ${formatDate(CA_PAYMENT, "fr")}. Le ${ca.name.fr} laisse ${ca.sol.years} ans, en fin d'année civile : l'échéance calculée est le ${formatDate(CA_DEADLINE_ISO, "fr")}. Au 22 décembre 2026, il reste ${CA_DAYS_LEFT} jours. Si vous attendez une signature du SIP dont le délai n'est pas garanti, vous pouvez dépasser la date sans que personne n'ait commis de faute. Dans ce cas, déposer ce qui est déposable et compléter ensuite, quand la procédure l'admet, est préférable à attendre un dossier parfait.`,
  },
  {
    type: "p",
    text: `Le réflexe est de calculer chaque échéance avant de demander quoi que ce soit : le [calculateur de délais](${href("fr", "solCalculator")}) le fait en quelques secondes, et le [classement des délais par pays](${art("fr", "sol")}) montre quels pays sont les plus serrés. Si une année est déjà dépassée, lisez [que faire après une prescription dépassée](${art("fr", "missed")}) : les années suivantes restent souvent récupérables.`,
  },

  { type: "h2", text: `Quand ne faut-il pas acheter de certificat ?` },
  {
    type: "ul",
    items: [
      `**Dividendes américains via un courtier.** Le W-8BEN repose sur votre déclaration signée et applique le taux conventionnel à la source : pas de certificat visé en général ([W-8BEN, mode d'emploi](${art("fr", "w8")})).`,
      `**Dividendes britanniques ordinaires.** Le taux de retenue y est nul pour ces revenus : il n'y a rien à récupérer, donc rien à prouver.`,
      `**Pays « néerlandais ».** Aux ${nl.name.fr}, l'écart récupérable est mince dans la plupart des cas ; calculez avant de payer.`,
      `**Un montant inférieur à ${eur(BREAK_EVEN, "fr")} par certificat.** Au-dessous, le certificat seul coûte autant que la commission au succès.`,
      `**Vous êtes à l'aise avec les formulaires et il vous reste du temps.** La démarche est gratuite et entièrement accessible ; notre forfait n'apporte alors qu'un contrôle.`,
    ],
  },

  { type: "h2", text: `Vos questions sur le certificat de résidence fiscale` },
  {
    type: "faq",
    items: [
      {
        question: `Le certificat de résidence fiscale est-il gratuit ?`,
        answer: `Oui : c'est votre administration qui le signe, et la démarche ne donne lieu à aucun frais à notre connaissance. Ce que FiscalPlace facture (${eur(PRICE, "fr")} par certificat) est la préparation avant et le contrôle après, pas le visa.`,
      },
      {
        question: `Combien de temps faut-il pour l'obtenir ?`,
        answer: `Aucun délai officiel n'est publié pour les particuliers à notre connaissance. Des guides tiers évoquent de quelques jours à quelques semaines, davantage en période de déclaration. Comptez plusieurs semaines et vérifiez auprès de votre SIP.`,
      },
      {
        question: `Combien de temps le certificat est-il valable ?`,
        answer: `La notice n° 731 ne fixe pas de durée : le document concerne une année civile, celle où vous avez perçu les revenus. L'administration étrangère peut exiger un document récent ou un exemplaire par année ; vérifiez-le dans sa procédure.`,
      },
      {
        question: `Quelle différence entre les formulaires 731, 730 et 5000 ?`,
        answer: `Le n° 731 sert aux particuliers résidents de France, le n° 730 aux professionnels. Le n° 5000 est destiné aux personnes qui ne résident pas en France et perçoivent des revenus de source française : ce n'est pas le document d'un résident de France.`,
      },
      {
        question: `FiscalPlace obtient-il le certificat à ma place ?`,
        answer: `Non. C'est vous qui adressez la demande à votre SIP et qui recevez le document signé. Nous préparons le formulaire avant, avec vous, et nous contrôlons le résultat avant son envoi à l'étranger.`,
      },
      {
        question: `Faut-il un certificat par pays et par année ?`,
        answer: `Oui, en règle générale : un pays source, une année civile de perception. Pour trois pays et deux années, comptez six certificats. Le calcul est présenté plus haut.`,
      },
      {
        question: `Que faire si le SIP refuse de signer ?`,
        answer: `Relisez la notice : les demandes avec erreur ou omission ne sont pas signées. Corrigez l'année, les cadres vides ou le support, puis renvoyez par le même canal en citant votre premier message. Si l'échéance étrangère approche, contactez-nous avant qu'elle ne soit dépassée.`,
      },
      {
        question: `Un certificat est-il nécessaire pour mes dividendes américains ?`,
        answer: `En général non : le W-8BEN applique le taux conventionnel à la source. Un certificat peut intervenir dans un remboursement après coup, selon la procédure suivie : vérifiez avant d'acheter.`,
      },
    ],
  },

  { type: "h2", text: `Ce qu'il faut retenir et la suite` },
  {
    type: "p",
    text: `**Récapitulatif.** Vous remplissez vous-même le formulaire du pays étranger ou le n° 731, vous l'adressez à votre SIP, puis vous transmettez l'exemplaire signé à l'étranger. Un certificat vaut un pays et une année. L'administration refuse de signer si une case manque ou si l'année est fausse.`,
  },
  {
    type: "p",
    text: `**Notre recommandation.** Vérifiez d'abord qu'il y a quelque chose à récupérer et que l'année n'est pas prescrite. Si le montant par certificat dépasse nettement ${eur(BREAK_EVEN, "fr")} et que vous savez déposer vous-même, le [forfait certificat](${href("fr", "serviceResidenceCert")}) peut convenir ; si vous multipliez les pays et les années, préférez le dossier complet. Le [guide d'achat](${art("fr", "guide")}) détaille la comparaison.`,
  },
  {
    type: "p",
    text: `**Limites et risques.** Aucun service ne peut garantir le délai de votre SIP ni l'acceptation du dossier par l'administration étrangère. Les taux et les délais de nos bases sont indicatifs et à confirmer ; FiscalPlace n'est pas un cabinet de conseil fiscal réglementé et ne donne aucune recommandation d'investissement.`,
  },
  {
    type: "p",
    text: `**Prochaine étape.** Calculez vos échéances, puis le montant en jeu ; si un doute subsiste, écrivez-nous le pays et les années : nous vous dirons si le certificat est utile avant toute commande.`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculer mes délais de prescription`,
    note: `Gratuit, sans inscription : à faire avant de demander un certificat.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Demander si j'ai besoin d'un certificat`,
    note: `Indiquez pays et années : réponse avant toute commande.`,
  },
];

/* ------------------------------------------------------------------ */
/* EN                                                                  */
/* ------------------------------------------------------------------ */

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `The process summarised`,
    text: `To obtain a tax residence certificate as a French resident, you fill in a form yourself (the foreign country's own form if there is one, otherwise [form 731](${DGFIP_731}), Cerfa 16221*01), send it to your local tax office for individuals (SIP), then pass the signed copy to the foreign tax authority. It is free, and the SIP will not sign anything with errors or omissions. As far as we could verify, no official processing time is published for individuals: plan on weeks, not days (to be verified with your SIP). FiscalPlace's fixed fee is ${eur(PRICE, "en")} per certificate, one per country and per year: you get it stamped yourself, we prepare beforehand and check afterwards. For three countries over two years that is ${CERTS} certificates and ${eur(CERTS_COST, "en")}; the full claim costs less as soon as the amounts are modest.`,
  },
  {
    type: "p",
    text: `You have worked out what a foreign tax authority withheld in excess. You have the country's refund form in front of you, and it asks for a "residence certification stamped by your tax administration". You write to your tax office. Three weeks later, nothing. Or worse: a reply saying "incomplete form", and a deadline getting closer. It is the most common way this type of claim stalls, and it turns on details nobody gave you at the start.`,
  },
  {
    type: "p",
    text: `This article walks through the procedure as a taxpayer actually carries it out, in order: the mistakes that get the stamp refused, what each country asks for, what several certificates really cost, and how the lead time of the stamp interacts with limitation periods. It complements our [buying guide to the tax residence certificate](${art("en", "guide")}), which helps you choose between doing it yourself, the fixed fee and the full claim. Here we do not debate the choice; we look at the execution. Worked examples are illustrative assumptions; rates, limitation periods and prices come from our databases and may change.`,
  },

  { type: "h2", text: `Which document should a French resident request?` },
  {
    type: "p",
    text: `There is no single document. The notice to form 731 sets the rule: recipients of foreign-source income who are tax-domiciled in France "should in principle use the treaty forms provided by the foreign state". French form 731 only comes into play when the foreign state has no such form, or requests or accepts a document signed by the French administration.`,
  },
  {
    type: "table",
    caption: `The right document for your situation (DGFiP notices consulted on 22 December 2026)`,
    headers: [`Situation`, `Document`, `Who stamps it`],
    rows: [
      [
        `Individual resident in France, source country has its own form (built-in attestation box)`,
        `The foreign form, for example the Swiss form 83, the Italian Modello A or the Belgian 276 Div.-Aut.`,
        `Your SIP`,
      ],
      [
        `Individual resident in France, no foreign form or a French attestation is accepted`,
        `Certificate form 731 (Cerfa 16221*01), four languages`,
        `Your SIP`,
      ],
      [
        `Company or business resident in France`,
        `Form 730`,
        `The tax office competent for the business`,
      ],
      [
        `Person not resident in France receiving French dividends`,
        `Form 5000 (+ annex 5001, 5002 or 5003)`,
        `The tax administration of their country of residence, not the DGFiP`,
      ],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Form 5000 is not your form`,
    text: `Many pages, including one of our own earlier explanations, present form 5000 as the document of a French resident. The 731 notice says the opposite: form 5000 is for recipients who are not tax-resident in France. If you live in France, you use the foreign country's form or the 731 (the 730 for a company). Our article on [what stalls around form 5000](${art("en", "cert")}) describes the bottlenecks of this step; read it with that correction in mind.`,
  },

  { type: "h2", text: `How do you get a tax residence certificate, step by step?` },
  {
    type: "p",
    text: `This is the sequence that minimizes back-and-forth. Steps 1 to 4 rest on the official notice; whatever we could not confirm is marked "to be verified".`,
  },
  {
    type: "ol",
    items: [
      `**Identify the document the source country requires.** Open the document list of the foreign procedure: a local form with an attestation box, or a French certificate. Our [table of forms by country](${art("en", "forms")}) is a starting point. Note whether an original is required.`,
      `**Fix the country and the year.** The notice asks for "the calendar year in which the income is received". A dividend collected in 2024 calls for a 2024 certificate, not the current year's. One certificate per country, and one per year.`,
      `**Fill in every shaded box yourself.** Name, occupation, full home address (it should match your latest income tax return, to be verified with your SIP), source state, nature of income (dividends, interest, royalties), year. Tick the right request: "certificate of tax residence for income taxable at residence" or "application of the treaty rate". The declaration box at the bottom is for the administration to complete.`,
      `**Send it to your SIP.** The notice says the form "must be sent to the competent service des impôts des particuliers". Many taxpayers use the secure messaging of their personal account on impots.gouv.fr and attach the form (channel and subject line to be verified in your account, as we could not confirm them on an official page). Counter or post remain possible.`,
      `**Wait for the signed return.** The SIP checks your tax domicile and "returns the signed document". No official time is published for individuals as far as we could verify; third-party guides mention a few days to a few weeks, longer during the filing season. Allow generously and chase through the same channel, quoting your first message.`,
      `**Check before sending.** Year, country, income type, date, signature, legible stamp, name identical to the foreign file. The notice recommends keeping "a copy of the certificate before sending it to the foreign authority".`,
      `**Forward it to the foreign tax authority.** "It is up to you to forward it": the SIP does not send it for you. Depending on the country, a paper original by post or an online upload.`,
    ],
  },
  {
    type: "p",
    text: `Validity: the French notice sets no duration; the document relates to one calendar year. Some foreign administrations also ask for a "recent" document (Spain, according to our database) and others want one per year. These requirements come from the source state: check them in its procedure notice. FiscalPlace does not have the document stamped on your behalf: you send the request to your SIP; we prepare the form before and check what comes back.`,
  },

  { type: "h2", text: `Which mistakes get the stamp refused or delayed?` },
  {
    type: "p",
    text: `Refusals almost never come from the substance; they come from the form. The notice is explicit: the administration issues the certificate only "on the basis of the information you have entered on the form yourself", and requests containing errors or omissions will not be signed. These are the mistakes we see most often.`,
  },
  {
    type: "ul",
    items: [
      `**Wrong year.** The year of the request is written instead of the year the income was received. The foreign file is then rejected, often months later.`,
      `**Form not completed by you.** If someone else fills it in and you have not read and validated every box, an error goes undetected; and the notice asks for information entered by the taxpayer.`,
      `**An omitted box.** Source country, income type or occupation left blank: the request is not signed.`,
      `**Wrong document.** A 731 for a country that requires its own form, or form 5000 taken for yours (it is the form of a non-resident).`,
      `**Address that does not match your latest return.** You moved, or you wrote a second-home address (to be verified with your SIP: the point is relayed by third-party guides, not by the notice).`,
      `**Illegible signature or stamp, blurry scan.** The foreign administration rejects a stamp it cannot read.`,
      `**One copy for several countries.** Each wants its own, often an original.`,
      `**No copy kept.** If the post is lost you start again, and the limitation clock keeps running.`,
    ],
  },
  {
    type: "p",
    text: `Rejections on the foreign side have other causes than the stamp; we detail them in [the seven reasons withholding refund claims get rejected](${art("en", "reject")}).`,
  },

  { type: "h2", text: `What does each country ask for as proof of your residence?` },
  {
    type: "p",
    text: `The table gives, for twelve countries, the "proof of residence" line of our document lists and the limitation period to claim. The lists are indicative summaries; the source state's official notice prevails.`,
  },
  {
    type: "table",
    caption: `Proof of residence requested and limitation period (FiscalPlace data, indicative)`,
    headers: [`Country`, `Procedure`, `Proof of residence requested`, `Limitation`],
    rows: countryRows("en"),
  },
  {
    type: "p",
    text: `Two useful readings. For ${ch.name.en}, ${de.name.en}, ${it.name.en} or ${be.name.en}, the proof goes through the country's own form: a 731 does not replace it. For ordinary ${gb.name.en} dividends no claim is needed because there is nothing to recover: see [countries with nothing to recover](${art("en", "nothing")}). For the ${us.name.en}, the W-8BEN is generally enough and a certificate only matters in some after-the-fact refund cases: see below.`,
  },
  {
    type: "p",
    text: `Our country pages detail the documents for each: [${ch.name.en}](${countryHref("en", ch.slug.en)}), [${de.name.en}](${countryHref("en", de.slug.en)}), [${it.name.en}](${countryHref("en", it.slug.en)}), [${ca.name.en}](${countryHref("en", ca.slug.en)}).`,
  },

  { type: "h2", text: `What do several certificates really cost?` },
  {
    type: "p",
    text: `One certificate covers one country and one year. FiscalPlace's fixed fee is ${eur(PRICE, "en")} per certificate, so the bill grows with countries × years. The full-claim commission grid is marginal: ${pct(FIRST_TIER.rate, "en")} on the first band, then lower rates; it includes the certificates, the filing and the follow-up. At the first-band rate, one fixed fee equals the commission on about ${eur(BREAK_EVEN, "en")} recovered: below that, the full claim costs less.`,
  },
  {
    type: "table",
    caption: `Certificate fixed fees (${eur(PRICE, "en")} each) against the full-claim commission on the same amount (illustrative assumptions)`,
    headers: [`Situation`, `Amount recovered`, `Fixed fees`, `Full claim`, `Cheaper`],
    rows: gridRows("en"),
  },
  {
    type: "p",
    text: `Honest reading: the fixed fee wins only if the amount per certificate is high and you file abroad yourself. It includes neither the local form, nor the filing, nor the follow-up. Across several countries and years, the multiplication of certificates quickly tips the balance toward the full claim. For the whole grid, see [the cost of a withholding tax recovery](${art("en", "cost")}) and the [pricing page](${href("en", "pricing")}).`,
  },

  { type: "h2", text: `A worked case: three countries, two years` },
  {
    type: "callout",
    tone: "example",
    title: `Illustrative example (fictitious amounts)`,
    text: `An investor resident in France received, each year, ${eur(LINES[0].dividends, "en")} of dividends in ${ch.name.en}, ${eur(LINES[1].dividends, "en")} in ${de.name.en} and ${eur(LINES[2].dividends, "en")} in ${it.name.en}, over ${YEARS} years. Each country withheld its standard rate (${pct(ch.statutoryRate, "en")}, ${pct(de.statutoryRate, "en")}, ${pct(it.statutoryRate, "en")}); the treaty provides ${pct(treatyRateFor(ch, "FR"), "en")}, ${pct(treatyRateFor(de, "FR"), "en")} and ${pct(treatyRateFor(it, "FR"), "en")} respectively.`,
  },
  {
    type: "table",
    caption: `Excess withholding per country per year (calculation: dividends × gap between statutory and treaty rate)`,
    headers: [`Country`, `Dividends per year`, `Rate gap`, `Excess per year`],
    rows: LINES.map((ln) => [
      `${ln.country.flag} ${ln.country.name.en}`,
      eur(ln.dividends, "en"),
      pct(ln.country.statutoryRate - treatyRateFor(ln.country, "FR"), "en"),
      eur(gapAmount(ln), "en"),
    ]),
  },
  {
    type: "p",
    text: `Total excess over ${YEARS} years: **${eur(recoverableTotal, "en")}**. You need ${CERTS} certificates (3 countries × ${YEARS} years), that is ${eur(CERTS_COST, "en")} in fixed fees, after which you are on your own for three local forms, the filings and the chasing. Net after fixed fees: ${eur(NET_FIXED, "en")}. With the full claim, the commission is ${eur(FULL_FEE, "en")} and the net is ${eur(NET_FULL, "en")}, paperwork included.`,
  },
  {
    type: "p",
    text: `In this case the fixed fees ${CERTS_COST < FULL_FEE ? "stay cheaper" : "cost more than the commission"}; the real criterion lies elsewhere: do you have the time and appetite to complete and file three claims in three languages under three procedures? Counter-example: one country (${ch.name.en}) and one year, with ${eur(SMALL.dividends, "en")} of dividends, i.e. ${eur(SMALL_RECOVER, "en")} recoverable. A ${eur(PRICE, "en")} fixed fee then absorbs ${pct(PRICE / SMALL_RECOVER, "en")} of the amount. Run your own numbers with the [simulator](${href("en", "simulator")}).`,
  },

  { type: "h2", text: `Can the stamp's lead time cost you a year?` },
  {
    type: "p",
    text: `Yes, and it is the least visible risk. Limitation periods are set by each source country; your SIP's stamp comes on top, before filing. The form generally has to be filed within the period, with the certificate; some administrations accept a filing followed by a supplement, others do not (to be verified procedure by procedure). If your SIP takes several weeks and the post as many, a deadline a few days away becomes unreachable.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Illustrative case: a Canadian deadline`,
    text: `A Canadian dividend was paid on ${formatDate(CA_PAYMENT, "en")}. ${ca.name.en} allows ${ca.sol.years} years, to the end of the calendar year: the computed deadline is ${formatDate(CA_DEADLINE_ISO, "en")}. On 22 December 2026, ${CA_DAYS_LEFT} days remain. If you wait for a SIP signature whose lead time is not guaranteed, you can miss the date without anyone having made a mistake. In that situation, filing what can be filed and completing afterwards, where the procedure allows it, beats waiting for a perfect file.`,
  },
  {
    type: "p",
    text: `The reflex is to compute each deadline before asking for anything: the [deadline calculator](${href("en", "solCalculator")}) does it in seconds, and the [ranking of limitation periods by country](${art("en", "sol")}) shows which countries are the tightest. If a year is already past, read [what to do after a missed limitation period](${art("en", "missed")}): later years often remain recoverable.`,
  },

  { type: "h2", text: `When should you not buy a certificate?` },
  {
    type: "ul",
    items: [
      `**US dividends through a broker.** The W-8BEN rests on your signed declaration and applies the treaty rate at source: generally no stamped certificate ([W-8BEN explained](${art("en", "w8")})).`,
      `**Ordinary UK dividends.** The withholding rate on that income is nil: nothing to recover, so nothing to prove.`,
      `**Netherlands.** In ${nl.name.en} the recoverable gap is thin in most cases; calculate before you pay.`,
      `**An amount below ${eur(BREAK_EVEN, "en")} per certificate.** Below that, the certificate alone costs as much as the success-fee commission.`,
      `**You are comfortable with forms and have time.** The procedure is free and entirely within reach; our fixed fee then adds only a check.`,
    ],
  },

  { type: "h2", text: `Your questions about the tax residence certificate` },
  {
    type: "faq",
    items: [
      {
        question: `Is the tax residence certificate free?`,
        answer: `Yes: your own administration signs it, and as far as we know the procedure carries no charge. What FiscalPlace bills (${eur(PRICE, "en")} per certificate) is the preparation beforehand and the check afterwards, not the stamp.`,
      },
      {
        question: `How long does it take?`,
        answer: `No official processing time is published for individuals as far as we could verify. Third-party guides mention a few days to a few weeks, longer in the filing season. Plan on several weeks and check with your SIP.`,
      },
      {
        question: `How long is the certificate valid?`,
        answer: `The 731 notice sets no duration: the document relates to one calendar year, the one in which you received the income. The foreign administration may require a recent document or one per year; check its procedure.`,
      },
      {
        question: `What is the difference between forms 731, 730 and 5000?`,
        answer: `Form 731 is for individuals resident in France, form 730 for businesses. Form 5000 is meant for people who do not reside in France and receive French-source income: it is not a French resident's document.`,
      },
      {
        question: `Does FiscalPlace obtain the certificate for me?`,
        answer: `No. You send the request to your SIP and receive the signed document. We prepare the form beforehand with you, and we check the result before it goes abroad.`,
      },
      {
        question: `Do I need one certificate per country and per year?`,
        answer: `Generally yes: one source country, one calendar year of receipt. For three countries and two years, count six certificates. The calculation is shown above.`,
      },
      {
        question: `What if the SIP refuses to sign?`,
        answer: `Reread the notice: requests with errors or omissions are not signed. Fix the year, the blank boxes or the document type, then resend through the same channel quoting your first message. If a foreign deadline is close, contact us before it passes.`,
      },
      {
        question: `Do I need a certificate for my US dividends?`,
        answer: `Generally not: the W-8BEN applies the treaty rate at source. A certificate can come into play in an after-the-fact refund, depending on the procedure followed: check before buying.`,
      },
    ],
  },

  { type: "h2", text: `What to remember and what to do next` },
  {
    type: "p",
    text: `**Recap.** You complete the foreign country's form or form 731 yourself, send it to your SIP, then forward the signed copy abroad. One certificate covers one country and one year. The administration will not sign if a box is missing or the year is wrong.`,
  },
  {
    type: "p",
    text: `**Our recommendation.** First check that there is something to recover and that the year is not time-barred. If the amount per certificate is well above ${eur(BREAK_EVEN, "en")} and you can file yourself, the [certificate fixed fee](${href("en", "serviceResidenceCert")}) may suit you; if you are multiplying countries and years, prefer the full claim. The [buying guide](${art("en", "guide")}) sets out the comparison.`,
  },
  {
    type: "p",
    text: `**Limits and risks.** No service can guarantee your SIP's lead time or the foreign administration's acceptance of the file. Rates and periods in our databases are indicative and need confirming; FiscalPlace is not a regulated tax advisory firm and gives no investment recommendation.`,
  },
  {
    type: "p",
    text: `**Next step.** Compute your deadlines, then the amount at stake; if in doubt, send us the country and the years and we will tell you whether the certificate is useful before any order.`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Calculate my limitation deadlines`,
    note: `Free, no sign-up: do this before requesting a certificate.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Ask whether I need a certificate`,
    note: `Tell us the countries and years: we answer before any order.`,
  },
];

export const residenceCertificateStepByStep: Article = {
  id: "residence-certificate-step-by-step",
  slug: {
    fr: "certificat-residence-fiscale-france-pas-a-pas",
    en: "tax-residence-certificate-france-step-by-step",
  },
  category: "problems",
  title: {
    fr: `Obtenir son certificat de résidence fiscale en France, pas à pas : délais, erreurs et cas par pays`,
    en: `Getting your French tax residence certificate, step by step: lead times, mistakes and country-by-country cases`,
  },
  description: {
    fr: `La démarche réelle pour faire viser un certificat de résidence fiscale en France : formulaire 731 ou formulaire étranger, SIP, erreurs de visa, exigences par pays, coût de plusieurs certificats et effet du délai sur la prescription.`,
    en: `The real procedure for getting a tax residence certificate stamped in France: form 731 or the foreign form, the SIP, stamp mistakes, requirements by country, the cost of several certificates and the effect of lead time on limitation periods.`,
  },
  updated: "2026-12-22",
  readingMinutes: 16,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["CH", "DE", "IT", "BE", "CA"],
};
