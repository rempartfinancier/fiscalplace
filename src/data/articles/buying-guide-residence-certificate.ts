import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { PRICING, computeCommission } from "@/config/pricing";
import { COUNTRIES, getCountryById, treatyRateFor, type CountryTaxProfile } from "@/data/countries";
import type { Article, ArticleBlock } from "./types";

/**
 * COMPARISONS / BUYING GUIDE — the fixed-fee residence-certificate service
 * (PRICING.fixedServices.residenceCertificate). Purchase angle: how to choose,
 * which option is best for which profile, differences, alternatives, market
 * solutions and how to order. The companion article
 * `residence-certificate-form-5000` covers why the step stalls; this one is
 * linked to it rather than repeating it.
 *
 * Every price, rate and time limit is read from @/config/pricing and
 * @/data/countries. Form references for French residents (n° 731 for
 * individuals, n° 730 for businesses; n° 5000 reserved for NON-residents of
 * France receiving French-source income) come from the DGFiP notices printed on
 * the forms themselves (checked 2026-12-22).
 */

const eur = (n: number, l: Locale) => formatCurrency(n, l, "EUR", 0);
const pct = (r: number, l: Locale) => formatPercent(r, l, 3);

const PRICE = PRICING.fixedServices.residenceCertificate;
const FIRST_TIER = PRICING.successFeeTiers[0];
/** Recovered amount at which the success fee equals ONE fixed-fee certificate. */
const BREAK_EVEN = Math.round(PRICE / FIRST_TIER.rate);

const ch = getCountryById("CH")!;
const de = getCountryById("DE")!;
const it = getCountryById("IT")!;
const be = getCountryById("BE")!;
const ca = getCountryById("CA")!;
const pt = getCountryById("PT")!;
const us = getCountryById("US")!;
const gb = getCountryById("GB")!;
const nl = getCountryById("NL")!;
const fr = getCountryById("FR")!;

/** Illustrative scenarios (fictitious amounts): certificates needed vs success fee on the same claim. */
interface Scenario {
  countries: number;
  years: number;
  recovered: number;
}
const SCENARIOS: Scenario[] = [
  { countries: 1, years: 1, recovered: 300 },
  { countries: 1, years: 3, recovered: 900 },
  { countries: 3, years: 2, recovered: 1_500 },
  { countries: 1, years: 1, recovered: 6_000 },
];
const certCount = (s: Scenario) => s.countries * s.years;
const certCost = (s: Scenario) => certCount(s) * PRICE;
const fullFee = (s: Scenario) => computeCommission(s.recovered).fee;

const SLUG = {
  cert: { fr: "certificat-residence-fiscale-formulaire-5000", en: "tax-residence-certificate-form-5000" },
  forms: { fr: "formulaires-remboursement-par-pays", en: "refund-forms-by-country" },
  diy: { fr: "faire-soi-meme-vs-deleguer-remboursement", en: "diy-vs-delegating-your-refund-claim" },
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  reject: {
    fr: "7-raisons-rejet-demande-remboursement",
    en: "7-reasons-withholding-refund-claims-get-rejected",
  },
  sol: { fr: "classement-delais-prescription-par-pays", en: "statute-of-limitations-ranking-by-country" },
  nothing: { fr: "pays-ou-rien-a-recuperer", en: "countries-with-nothing-to-recover" },
  relief: {
    fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
    en: "relief-at-source-vs-refund-foreign-dividends",
  },
  swiss: {
    fr: "impot-anticipe-suisse-35-recuperer-formulaire-83",
    en: "swiss-withholding-tax-35-refund-form-83",
  },
  german: {
    fr: "dividendes-allemands-recuperer-retenue-26-375-bzst",
    en: "german-dividends-reclaim-26-375-withholding-bzst",
  },
  italian: {
    fr: "dividendes-italiens-recuperer-retenue-26-pourcent-pescara",
    en: "italian-dividends-reclaim-26-percent-withholding-pescara",
  },
  hidden: { fr: "pourquoi-les-prestataires-cachent-leurs-tarifs", en: "why-providers-hide-their-pricing" },
  w8: { fr: "w-8ben-mode-demploi", en: "w-8ben-explained" },
  broker: { fr: "fiscalplace-vs-courtier-depositaire", en: "fiscalplace-vs-your-broker-or-custodian" },
  recoveryGuide: {
    fr: "guide-achat-recuperation-retenue-a-la-source",
    en: "buying-guide-withholding-tax-recovery-service",
  },
} as const;
const art = (l: Locale, k: keyof typeof SLUG) => articleHref(l, SLUG[k][l]);

/** The residence-proof line of each country's document list, straight from the data module. */
const PROOF_PATTERN: Record<Locale, RegExp> = {
  fr: /certificat de résidence|attestation de résidence|résidence fiscale|visé/i,
  en: /certificate of (tax )?residence|residence certification|residence attestation|stamped/i,
};
const proofLine = (c: CountryTaxProfile, l: Locale) =>
  c.docsRequired[l].find((d) => PROOF_PATTERN[l].test(d)) ?? "—";

const countryRows = (l: Locale): string[][] =>
  COUNTRIES.filter((c) => c.id !== "FR").map((c) => [
    `${c.flag} ${c.name[l]}`,
    c.refundForm[l],
    proofLine(c, l),
    l === "fr" ? `${c.sol.years} ans` : `${c.sol.years} years`,
    c.onlineFiling ? (l === "fr" ? "Oui" : "Yes") : l === "fr" ? "Non" : "No",
  ]);

const scenarioRows = (l: Locale): string[][] =>
  SCENARIOS.map((s) => {
    const cheaper =
      certCost(s) < fullFee(s)
        ? l === "fr"
          ? "Le forfait, si vous savez déposer seul"
          : "The fixed fee, if you can file on your own"
        : l === "fr"
          ? "Le dossier complet (dépôt et suivi compris)"
          : "The full claim (filing and follow-up included)";
    return [
      l === "fr"
        ? `${s.countries} pays × ${s.years} année${s.years > 1 ? "s" : ""}`
        : `${s.countries} ${s.countries > 1 ? "countries" : "country"} × ${s.years} year${s.years > 1 ? "s" : ""}`,
      eur(s.recovered, l),
      `${certCount(s)} × ${eur(PRICE, l)} = ${eur(certCost(s), l)}`,
      eur(fullFee(s), l),
      cheaper,
    ];
  });

const tierList = (l: Locale) =>
  PRICING.successFeeTiers
    .map((t, i) => {
      const from = i === 0 ? 0 : PRICING.successFeeTiers[i - 1].upTo;
      const range =
        t.upTo === Infinity
          ? l === "fr"
            ? `au-delà de ${eur(from, l)}`
            : `above ${eur(from, l)}`
          : l === "fr"
            ? `de ${eur(from, l)} à ${eur(t.upTo, l)}`
            : `from ${eur(from, l)} to ${eur(t.upTo, l)}`;
      return `${pct(t.rate, l)} ${range}`;
    })
    .join(l === "fr" ? " ; " : "; ");

const DGFIP_731 =
  "https://www.impots.gouv.fr/sites/default/files/formulaires/731-fr-gb-es-de/2022/731-fr-gb-es-de_3989.pdf";
const DGFIP_5000 =
  "https://www.impots.gouv.fr/international-particulier/questions/comment-obtenir-un-justificatif-de-residence-pour-beneficier-dun";

/* ------------------------------------------------------------------ */
/* FR                                                                  */
/* ------------------------------------------------------------------ */

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `Le certificat de résidence fiscale est gratuit : c'est votre propre administration qui le signe. Ce qui s'achète, c'est la préparation — le bon support pour le bon pays, la bonne année, le bon nombre d'exemplaires — et le contrôle au retour. Chez FiscalPlace, cette préparation coûte ${eur(PRICE, "fr")} par certificat (un par pays et par année réclamée). Elle se justifie surtout si vous déposez vous-même votre demande à l'étranger et que le montant en jeu dépasse nettement ${eur(BREAK_EVEN, "fr")} par certificat. En dessous, ou si vous ne voulez pas gérer le dépôt, le dossier de récupération complet, qui inclut les certificats, revient souvent moins cher. Et si vous avez du temps, un seul pays et une seule année, vous pouvez tout faire seul sans rien payer.`,
  },
  {
    type: "p",
    text: `Vous avez repéré sur votre relevé une retenue étrangère supérieure à ce que prévoit la convention fiscale. Vous avez trouvé le formulaire de remboursement du pays concerné. Et vous butez sur une ligne : « attestation de résidence visée par l'administration fiscale de l'État de résidence ». Quel document demander ? À quel service ? Pour quelle année ? En combien d'exemplaires ? Votre centre des impôts acceptera-t-il de tamponner un formulaire rédigé en allemand ou en italien ?`,
  },
  {
    type: "p",
    text: `C'est à ce moment précis que la plupart des investisseurs hésitent entre trois voies : se débrouiller seul, payer un forfait pour cette seule pièce, ou confier tout le dossier à un prestataire. Nous vendons deux de ces trois options, nous sommes donc juge et partie. Raison de plus pour poser les chiffres sur la table, y compris ceux qui montrent quand notre forfait n'est pas le bon choix.`,
  },
  {
    type: "p",
    text: `Un certificat de résidence fiscale est le document par lequel l'administration de votre pays atteste que vous y étiez résident fiscal pour une année donnée. Les conventions fiscales réservent leurs taux réduits aux résidents des États signataires : sans cette preuve, le fisc étranger applique son taux plein et ne rembourse rien. Ce guide répond aux cinq questions qui précèdent un achat : comment choisir, quelle est la meilleure option selon votre profil, en quoi les formules diffèrent, quelles sont les alternatives, et comment passer à l'acte.`,
  },

  { type: "h2", text: `De quel document parle-t-on exactement, et lequel vous faut-il ?` },
  {
    type: "p",
    text: `« Certificat de résidence fiscale » désigne en pratique quatre documents différents. Les confondre est la première cause de temps perdu, et c'est le premier point sur lequel un service payant doit vous éviter une erreur.`,
  },
  {
    type: "table",
    caption: `Quel support pour quelle situation (formulaires français vérifiés sur les notices de la DGFiP le 22 décembre 2026)`,
    headers: [`Votre situation`, `Document à faire viser`, `Qui le vise`],
    rows: [
      [
        `Particulier résident de France, le pays étranger impose son propre formulaire`,
        `Le formulaire du pays étranger, qui comporte un cadre « attestation de l'État de résidence » (cas de la ${ch.name.fr}, de l'${de.name.fr}, de l'${it.name.fr}, de la ${be.name.fr}…)`,
        `Votre service des impôts des particuliers (SIP)`,
      ],
      [
        `Particulier résident de France, le pays étranger accepte une attestation française`,
        `Le certificat de résidence fiscale pour les particuliers, formulaire n° 731-FR-GB-ES-DE (Cerfa n° 16221*01), en quatre langues`,
        `Votre SIP`,
      ],
      [
        `Société ou structure résidente de France`,
        `Le certificat de résidence fiscale pour les professionnels, formulaire n° 730 (versions bilingues, Cerfa n° 13800*04)`,
        `Le service des impôts des entreprises (SIE), ou la direction des grandes entreprises`,
      ],
      [
        `Résident d'un autre pays (Belgique, Luxembourg, Suisse…) qui perçoit des dividendes français`,
        `Le formulaire n° 5000 (attestation de résidence), accompagné de l'annexe n° 5001 pour les dividendes`,
        `L'administration fiscale de votre pays de résidence`,
      ],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Le formulaire 5000 n'est pas celui d'un résident de France`,
    text: `On lit souvent qu'un résident de France doit faire viser un « formulaire 5000 » pour récupérer une retenue étrangère. Les notices officielles disent autre chose. Le [formulaire n° 5000](${DGFIP_5000}) sert aux personnes qui ne résident pas en France et veulent le taux conventionnel sur des revenus de source française : c'est leur administration, à l'étranger, qui le vise. Un particulier résident de France utilise, lui, le formulaire du pays étranger quand il existe et, à défaut, le [certificat n° 731](${DGFIP_731}). La notice du 731 le précise : les bénéficiaires de revenus de source étrangère domiciliés en France « doivent utiliser en principe les formulaires conventionnels » de l'État étranger. Si un prestataire vous propose un « 5000 » pour vos dividendes suisses ou allemands, posez-lui la question.`,
  },
  {
    type: "p",
    text: `Trois caractéristiques s'appliquent à tous ces supports. Le certificat vaut pour une année : la notice française demande d'indiquer « l'année civile au cours de laquelle les revenus sont perçus ». Il vaut pour un pays : chaque administration étrangère veut son exemplaire, souvent un original. Et l'administration ne signe que ce que vous avez rempli vous-même sans faute : la notice prévient que « les demandes d'attestation comportant des erreurs ou des omissions ne seront pas signées ». Notre article sur [les raisons pour lesquelles cette étape traîne ou échoue](${art("fr", "cert")}) détaille ces blocages ; le présent guide s'occupe de la décision d'achat.`,
  },

  { type: "h2", text: `Comment choisir un service de certificat de résidence fiscale ?` },
  {
    type: "p",
    text: `Un service de ce type vend peu de chose en apparence : un formulaire rempli. La différence entre un bon et un mauvais prestataire se joue sur ce qu'il vérifie avant de remplir, et sur ce qu'il vous dit quand vous n'avez pas besoin de lui. Les critères ci-dessous sont classés par ordre d'importance.`,
  },
  { type: "h3", text: `Les six critères, du plus important au moins important` },
  {
    type: "ol",
    items: [
      `**Le prestataire identifie-t-il le bon support avant de vous faire payer ?** Formulaire étranger avec cadre d'attestation, certificat français n° 731, ou formulaire n° 5000 si vous ne résidez pas en France : la réponse dépend du pays de la source, de votre pays de résidence et de la procédure visée. Un service qui vend « un certificat » sans vous demander le pays et la procédure vend un document générique, et c'est vous qui porterez le risque du refus.`,
      `**Vérifie-t-il le millésime ?** Des dividendes versés en 2024 se justifient par une attestation portant sur 2024. Pour réclamer trois années, il faut trois certificats. Un prestataire sérieux vous le dit avant la commande, pas après le premier rejet.`,
      `**Dit-il clairement qui obtient le visa ?** Aucun prestataire privé ne délivre un certificat de résidence : seule votre administration le signe. Selon les offres, c'est vous qui portez le document au guichet ou l'envoyez par votre messagerie sécurisée, ou bien le prestataire agit sur mandat. Chez FiscalPlace, dans le forfait, c'est vous qui le faites viser, avec une notice de dépôt ; nous préparons avant et nous contrôlons après. Si cette étape vous rebute, le forfait n'est pas la bonne formule.`,
      `**Le prix est-il public, fixe et rapporté à l'unité ?** L'unité pertinente est le certificat, c'est-à-dire un pays et une année. Un prix « à partir de » ou un devis obligatoire pour une pièce aussi standard est un mauvais signe. Nous expliquons dans un article séparé [pourquoi beaucoup de prestataires ne publient pas leurs tarifs](${art("fr", "hidden")}).`,
      `**Que se passe-t-il au retour ?** Un tampon illisible, une année mal reportée ou une case oubliée par l'agent suffisent à faire rejeter la demande à l'étranger. Le contrôle du document visé, avant son envoi, est la partie du service qui évite le plus de mois perdus.`,
      `**Le délai annoncé distingue-t-il ce qui dépend du prestataire de ce qui dépend du fisc ?** La préparation se compte en jours ouvrés ; le visa du centre des impôts se compte, selon le service et la période, en jours ou en semaines. Un prestataire qui promet « votre certificat en 48 heures » promet une chose qui ne dépend pas de lui.`,
    ],
  },
  { type: "h3", text: `La liste de contrôle avant de commander` },
  {
    type: "ul",
    items: [
      `J'ai vérifié qu'il y a bien quelque chose à récupérer dans ce pays : [certains pays n'offrent rien](${art("fr", "nothing")}), et un certificat n'y change rien.`,
      `Je connais le pays de la source, les années concernées et le type de revenu (dividendes, intérêts, redevances).`,
      `J'ai vérifié que ces années ne sont pas prescrites, avec le [calculateur de délais](${href("fr", "solCalculator")}).`,
      `Je sais si je vise un remboursement après coup ou un taux réduit dès le versement : la pièce demandée n'est pas toujours la même ([comparaison des deux voies](${art("fr", "relief")})).`,
      `Je sais qui déposera la demande à l'étranger : moi, mon dépositaire ou un prestataire.`,
      `J'ai compté le nombre de certificats : pays × années, et le nombre d'originaux nécessaires.`,
      `J'ai comparé le coût total des certificats à la commission d'un dossier complet sur le même montant.`,
    ],
  },
  { type: "h3", text: `Les pièges les plus courants à l'achat` },
  {
    type: "ul",
    items: [
      `**Acheter un certificat pour une procédure qui n'en demande pas.** Le formulaire américain W-8BEN repose sur votre propre déclaration signée : il ne nécessite en général aucun certificat visé. Voir [le mode d'emploi du W-8BEN](${art("fr", "w8")}).`,
      `**Acheter un seul certificat pour plusieurs pays.** Chaque administration veut le sien, et plusieurs exigent un original.`,
      `**Payer le forfait puis confier quand même le dossier complet.** Dans un dossier de récupération, la préparation des certificats est incluse : vous paieriez deux fois.`,
      `**Commander trop tard.** Le ${ca.name.fr} ne laisse que ${ca.sol.years} ans pour agir, le ${pt.name.fr} ${pt.sol.years} ans : quand il reste quelques semaines, le délai du centre des impôts devient le vrai risque.`,
      `**Croire qu'un certificat vaut remboursement.** C'est une condition d'entrée. Relevés, justificatifs de retenue et formulaire local doivent suivre.`,
    ],
  },

  { type: "h2", text: `Quel est le meilleur service pour obtenir son certificat de résidence fiscale ?` },
  {
    type: "p",
    text: `Il n'existe pas de meilleur service dans l'absolu, et tout classement qui prétendrait le contraire serait malhonnête. La bonne formule dépend de quatre données : le montant à récupérer, le nombre de certificats nécessaires, votre aisance avec les formulaires étrangers et le temps qui reste avant la prescription. Le tableau ci-dessous classe les options selon le profil.`,
  },
  {
    type: "table",
    caption: `Quelle option pour quel profil (appréciation générale, sans valeur de conseil personnalisé)`,
    headers: [`Votre profil`, `Option la plus cohérente`, `Pourquoi`],
    rows: [
      [
        `Un pays, une année, du temps devant vous, à l'aise avec l'administration`,
        `Tout faire seul`,
        `Le visa est gratuit et la démarche reste à votre portée. Payer n'apporte qu'un gain de temps.`,
      ],
      [
        `Un ou deux pays, montant important, vous déposez vous-même à l'étranger`,
        `Le forfait certificat`,
        `Le coût est fixe et faible au regard du montant ; vous gardez la totalité du remboursement.`,
      ],
      [
        `Plusieurs pays et plusieurs années, montants modestes`,
        `Le dossier de récupération complet`,
        `Les forfaits s'additionnent vite ; la commission au succès inclut les certificats, le dépôt et le suivi.`,
      ],
      [
        `Vous ne voulez gérer ni le formulaire étranger ni les relances`,
        `Le dossier de récupération complet`,
        `Le certificat n'est qu'une pièce ; le forfait ne dépose rien à l'étranger.`,
      ],
      [
        `Une échéance de prescription dans les prochaines semaines`,
        `Demander d'abord un avis, puis décider`,
        `Le délai du centre des impôts peut dépasser le temps restant ; il faut parfois déposer puis compléter.`,
      ],
      [
        `Société, holding ou fonds`,
        `Vérifier d'abord la voie en ligne de votre espace professionnel`,
        `Le certificat n° 730 relève du service des impôts des entreprises ; la situation des fonds obéit à des règles propres à chaque convention.`,
      ],
      [
        `Dividendes américains seulement, via un courtier qui gère le W-8BEN`,
        `Aucun certificat`,
        `Le taux conventionnel s'applique à la source sur la base du W-8BEN.`,
      ],
    ],
  },
  { type: "h3", text: `Sur quels critères classer deux offres concurrentes ?` },
  {
    type: "p",
    text: `Si vous comparez notre forfait à celui d'un autre prestataire, à un cabinet d'expertise comptable ou au service de votre banque, retenez cinq critères et notez chaque offre sur chacun : l'exactitude du support proposé pour votre cas ; le prix total pour l'ensemble des certificats nécessaires, et non le prix d'appel ; la présence d'un contrôle au retour ; la clarté sur la personne qui obtient le visa ; et ce qui se passe en cas de refus du guichet ou de rejet à l'étranger. Un service moins cher qui ne contrôle rien au retour vous coûtera davantage qu'un service plus cher qui évite un rejet, parce qu'un rejet se paie en mois, et parfois en années prescrites.`,
  },
  {
    type: "p",
    text: `Un dernier critère, moins visible : le prestataire vous dit-il quand ne pas acheter ? Nous refusons de vendre un certificat pour des dividendes britanniques ordinaires ou pour un simple W-8BEN, parce qu'il n'y servirait à rien. Un vendeur qui ne refuse jamais rien mérite une question de plus.`,
  },

  {
    type: "h2",
    text: `Quelle est la différence entre le forfait certificat, le dossier complet et la démarche en solo ?`,
  },
  {
    type: "p",
    text: `Les trois formules aboutissent au même document visé. Elles diffèrent par ce que vous payez, par ce que vous faites vous-même et par celui qui supporte le risque d'erreur.`,
  },
  {
    type: "table",
    caption: `Trois façons d'obtenir le même certificat`,
    headers: [`Critère`, `Seul`, `Forfait certificat FiscalPlace`, `Dossier de récupération complet`],
    rows: [
      [`Prix`, `0 €`, `${eur(PRICE, "fr")} par certificat, payable quel que soit le résultat`, `Commission au succès, due seulement sur les sommes récupérées`],
      [`Choix du support`, `Vous`, `FiscalPlace`, `FiscalPlace`],
      [`Remplissage, millésime, nombre d'exemplaires`, `Vous`, `FiscalPlace`, `FiscalPlace`],
      [`Démarche auprès du centre des impôts`, `Vous`, `Vous, avec une notice de dépôt`, `Vous signez et faites viser ce qui doit l'être ; le reste est pris en charge`],
      [`Contrôle du document visé`, `Vous`, `FiscalPlace`, `FiscalPlace`],
      [`Dépôt de la demande à l'étranger`, `Vous`, `Vous`, `FiscalPlace, sur mandat`],
      [`Relances et réponses à l'administration étrangère`, `Vous`, `Vous`, `FiscalPlace`],
      [`Si la demande échoue`, `Vous avez perdu du temps`, `Le forfait reste dû : il rémunère la préparation`, `Aucune commission`],
      [`Formule adaptée`, `Un dossier simple et du temps`, `Vous déposez vous-même, montant significatif`, `Plusieurs pays ou années, ou envie de déléguer`],
    ],
  },
  {
    type: "p",
    text: `La ligne la plus importante est l'avant-dernière. Le forfait est une prestation de moyens : vous payez un travail de préparation, que l'administration étrangère rembourse ou non. Le dossier complet est rémunéré au résultat : ${tierList("fr")}, calculés par tranche comme un barème d'impôt, avec un minimum de ${eur(PRICING.floorFee, "fr")} par dossier abouti. Le détail figure sur [la page des tarifs](${href("fr", "pricing")}), dans notre article sur [le coût réel d'une récupération](${art("fr", "cost")}) et dans [le guide d'achat du service de récupération](${art("fr", "recoveryGuide")}), qui applique la même méthode au dossier complet.`,
  },
  { type: "h3", text: `Certificat générique ou formulaire national : quelle différence ?` },
  {
    type: "p",
    text: `C'est l'autre différence qui compte à l'achat. Certains pays se contentent d'une attestation établie par votre administration sur son propre modèle : pour un particulier résident de France, c'est le certificat n° 731, sur lequel vous cochez la demande d'application du taux conventionnel, indiquez la convention concernée et la nature des revenus. D'autres pays intègrent l'attestation à leur propre formulaire de remboursement : votre centre des impôts tamponne alors un document étranger. La ${ch.name.fr} (${ch.refundForm.fr}), l'${it.name.fr} (${it.refundForm.fr}) et la ${be.name.fr} (${be.refundForm.fr}) fonctionnent ainsi, et l'${de.name.fr} exige son propre modèle de certificat. Envoyer un 731 là où un formulaire national est attendu, c'est repartir de zéro.`,
  },
  {
    type: "p",
    text: `Pour chaque pays, [notre tableau des formulaires de remboursement](${art("fr", "forms")}) indique le support attendu. Les guides détaillés de la [Suisse](${art("fr", "swiss")}), de l'[Allemagne](${art("fr", "german")}) et de l'[Italie](${art("fr", "italian")}) montrent où se place l'attestation dans chaque procédure.`,
  },

  { type: "h2", text: `Combien coûte réellement un certificat de résidence fiscale ?` },
  {
    type: "p",
    text: `Le visa de l'administration ne coûte rien. Le coût réel se compose donc de votre temps, si vous faites seul, ou du prix du service. Chez FiscalPlace, le forfait est de ${eur(PRICE, "fr")} par certificat, et un certificat correspond à un pays et à une année de revenus. Le nombre de certificats est le produit des deux : trois pays sur deux ans, six certificats.`,
  },
  {
    type: "p",
    text: `La comparaison utile oppose le total des forfaits à la commission que nous prendrions sur le même dossier si vous nous le confiiez en entier. Les montants ci-dessous sont fictifs : ils servent à montrer le mécanisme, pas à prédire votre remboursement.`,
  },
  {
    type: "table",
    caption: `Forfaits ou dossier complet : quatre cas fictifs, calculés avec la grille publique`,
    headers: [
      `Dossier`,
      `Montant récupéré (hypothèse)`,
      `Coût des certificats au forfait`,
      `Commission du dossier complet`,
      `Formule la moins coûteuse`,
    ],
    rows: scenarioRows("fr"),
  },
  {
    type: "callout",
    tone: "example",
    title: `Comment lire ce tableau`,
    text: `Les montants récupérés sont des hypothèses choisies pour illustrer quatre situations courantes ; aucun n'est une estimation de votre dossier. La commission est calculée par la fonction de tarification du site, à partir de la grille en vigueur. Le forfait ne comprend ni le dépôt à l'étranger ni le suivi : quand les deux coûts sont proches, le dossier complet apporte davantage de travail pour le même prix. Repère simple : sur la première tranche de la grille, la commission égale le prix d'un certificat quand le remboursement atteint environ ${eur(BREAK_EVEN, "fr")}. Si vous récupérez moins que cela par certificat, les forfaits coûtent plus cher que la commission.`,
  },
  {
    type: "p",
    text: `Deux coûts n'apparaissent pas dans ce tableau. Le premier est votre temps : remplir un formulaire étranger, écrire au centre des impôts, relancer, vérifier. Pour un premier dossier, comptez plusieurs heures réparties sur plusieurs semaines. Le second est le coût de l'erreur : un certificat au mauvais millésime ne se rattrape pas toujours avant la prescription, et la somme en jeu est alors perdue. Pour mesurer ce que représente votre propre dossier, le [simulateur de récupération](${href("fr", "simulator")}) donne un ordre de grandeur à partir de vos dividendes, pays par pays.`,
  },
  {
    type: "p",
    text: `Un mot sur les autres prestations à prix fixe, pour situer celle-ci : la préparation d'un W-8BEN coûte ${eur(PRICING.fixedServices.w8ben, "fr")}, et le traitement prioritaire d'un dossier proche de sa prescription ${eur(PRICING.fixedServices.priorityHandling, "fr")}. Ces prix sont ceux de la grille publique ; les conditions de facturation, notamment la TVA, figurent dans les [conditions générales de vente](${href("fr", "termsOfSale")}).`,
  },

  { type: "h2", text: `Quelles sont les alternatives à un service payant de certificat de résidence ?` },
  {
    type: "p",
    text: `Il en existe cinq. Aucune n'est mauvaise en soi ; chacune convient à une situation différente.`,
  },
  { type: "h3", text: `Faire la démarche vous-même` },
  {
    type: "p",
    text: `C'est l'alternative la plus évidente, et elle fonctionne. Vous téléchargez le formulaire du pays étranger, ou le certificat n° 731 si le pays accepte une attestation française. Vous remplissez tous les cadres, y compris, pour le 731, la partie intitulée « Déclaration de l'administration fiscale française » : l'administration signe ce que vous avez préparé. Vous l'adressez à votre service des impôts des particuliers, qui vérifie votre domiciliation et vous retourne le document signé. Vous le transmettez ensuite à l'administration étrangère, en gardant une copie.`,
  },
  {
    type: "p",
    text: `Avantages : aucun coût, et vous comprenez votre dossier. Limites : le guichet connaît rarement les formulaires étrangers, les réponses par messagerie sécurisée peuvent tarder, et vous ne saurez qu'à la réponse du fisc étranger si le support était le bon. Notre comparaison [faire soi-même ou déléguer](${art("fr", "diy")}) précise dans quels cas la démarche en solo reste raisonnable.`,
  },
  { type: "h3", text: `Passer par votre courtier ou votre banque dépositaire` },
  {
    type: "p",
    text: `Quelques établissements proposent un service de récupération fiscale, le plus souvent réservé à leur clientèle de gestion privée et facturé par ligne de dividende. La plupart des courtiers en ligne ne font rien au-delà du W-8BEN américain. Avantage : le dépositaire détient déjà les justificatifs de paiement. Limites : l'offre est rare, souvent chère pour de petits montants, et le certificat reste à obtenir par vous. Notre comparaison avec [les courtiers et dépositaires](${art("fr", "broker")}) donne les questions à poser au vôtre.`,
  },
  { type: "h3", text: `Passer par un expert-comptable ou un avocat fiscaliste` },
  {
    type: "p",
    text: `C'est la bonne porte quand la difficulté n'est pas administrative mais juridique : résidence fiscale contestée ou partagée entre deux pays, départ ou retour en cours d'année, structure interposée, fonds d'investissement. Ces professionnels peuvent donner un conseil personnalisé, ce que nous ne faisons pas. Limite : une facturation au temps passé, disproportionnée pour un certificat standard.`,
  },
  { type: "h3", text: `Confier le dossier de récupération en entier` },
  {
    type: "p",
    text: `Si le certificat n'est qu'une étape vers un remboursement que vous ne voulez pas gérer, c'est l'alternative la plus logique : la préparation des certificats est comprise dans le [service de récupération](${href("fr", "serviceRecovery")}) et rémunérée par la commission au succès. Limite : sur un gros montant que vous sauriez déposer seul, la commission dépasse largement le prix des forfaits.`,
  },
  { type: "h3", text: `Obtenir le bon taux à la source, pour ne plus avoir à réclamer` },
  {
    type: "p",
    text: `Dans quelques pays, une déclaration préalable auprès de l'établissement payeur permet d'appliquer le taux conventionnel dès le versement : il n'y a alors plus rien à récupérer les années suivantes. Cette voie ne supprime pas toujours la preuve de résidence, mais elle évite de la refaire chaque année pour un remboursement. La page [taux réduit à la source](${href("fr", "serviceReliefAtSource")}) indique où ce mécanisme existe pour un particulier.`,
  },
  { type: "h3", text: `Dans quels cas vaut-il mieux ne rien acheter ?` },
  {
    type: "ul",
    items: [
      `**Il n'y a rien à récupérer.** Pour les dividendes ordinaires du ${gb.name.fr} ou des ${nl.name.fr}, la retenue n'excède pas le taux conventionnel : aucun certificat ne fera revenir de l'argent.`,
      `**Vos seuls dividendes étrangers sont américains** et votre courtier applique déjà ${pct(treatyRateFor(us, "FR"), "fr")} grâce au W-8BEN.`,
      `**Les années sont prescrites.** Un certificat ne rouvre pas un délai éteint.`,
      `**Le montant est inférieur au prix du certificat.** Récupérer 40 € en payant ${eur(PRICE, "fr")} n'a pas de sens ; faites seul ou renoncez.`,
      `**Vos titres sont logés dans une enveloppe qui ne permet pas la réclamation en votre nom**, par exemple un contrat d'assurance vie ou un fonds : c'est le porteur juridique des titres, non vous, qui peut agir.`,
      `**Votre résidence fiscale est incertaine.** Réglez d'abord cette question avec un conseil : l'administration ne certifiera pas une situation qu'elle conteste.`,
    ],
  },

  { type: "h2", text: `Quelles sont les solutions du marché, et comment passer à l'acte ?` },
  { type: "h3", text: `Les quatre familles d'acteurs` },
  {
    type: "table",
    caption: `Qui peut vous aider à obtenir un certificat de résidence fiscale`,
    headers: [`Type d'acteur`, `Ce qu'il fait`, `Mode de rémunération habituel`, `Limite principale`],
    rows: [
      [
        `Votre administration fiscale`,
        `Délivre et signe le certificat : elle seule en a le pouvoir`,
        `Gratuit`,
        `Ne vous dit pas quel support attend le pays étranger`,
      ],
      [
        `Services de démarches à prix fixe (dont FiscalPlace)`,
        `Identifient le support, pré-remplissent, guident le dépôt, contrôlent au retour`,
        `Forfait par certificat`,
        `Le visa et le dépôt à l'étranger restent à votre charge`,
      ],
      [
        `Prestataires de récupération au succès (dont FiscalPlace)`,
        `Prennent en charge tout le dossier, certificats compris`,
        `Pourcentage des sommes récupérées`,
        `Coûteux sur un gros montant simple`,
      ],
      [
        `Banques dépositaires, experts-comptables, avocats`,
        `Traitent le certificat comme une pièce d'une mission plus large`,
        `Frais par ligne ou honoraires au temps passé`,
        `Offre rare ou disproportionnée pour un particulier`,
      ],
    ],
  },
  {
    type: "p",
    text: `Nous ne citons pas de noms ni de prix de concurrents : la plupart ne publient pas de tarif pour cette prestation, et un chiffre que nous ne pourrions pas vérifier n'a pas sa place ici. Demandez à chaque prestataire son prix par certificat, par écrit, avant de vous engager.`,
  },
  { type: "h3", text: `Les étapes de la commande chez FiscalPlace : identifier, préparer, faire viser, contrôler` },
  {
    type: "ol",
    items: [
      `**Vous indiquez le pays de la source, les années et le type de revenu**, depuis [la page du service](${href("fr", "serviceResidenceCert")}) ou [le formulaire de contact](${href("fr", "contact")}). Si le certificat ne vous sert à rien, nous vous le disons à ce stade.`,
      `**Nous identifions le support** : formulaire national du pays étranger, certificat français, ou formulaire n° 5000 si vous résidez hors de France et percevez des dividendes français.`,
      `**Nous pré-remplissons l'ensemble** : identité, adresse fiscale, année de revenus, convention invoquée, nature des revenus, dans la langue attendue. Notre délai de préparation est de deux jours ouvrés au plus.`,
      `**Vous faites viser le document** par votre centre des impôts, en suivant la notice de dépôt : à quel service l'adresser, par quel canal, avec quelle formulation.`,
      `**Nous contrôlons le document revenu** : signature, cachet, année, concordance avec les montants que vous allez réclamer.`,
      `**Vous déposez votre demande à l'étranger**, ou vous nous confiez la suite.`,
    ],
  },
  { type: "h3", text: `Les documents à préparer` },
  {
    type: "ul",
    items: [
      `Votre identité et votre adresse fiscale, telles qu'elles figurent sur votre avis d'imposition.`,
      `Votre numéro fiscal.`,
      `La liste des pays et des années de revenus concernés.`,
      `Les relevés de dividendes de ces années, pour faire concorder l'attestation et la demande.`,
      `Si vous résidez hors de France : le nom de l'établissement payeur des dividendes français, car le formulaire n° 5000 se dépose par type de revenu et par établissement payeur.`,
    ],
  },
  { type: "h3", text: `Les délais à prévoir` },
  {
    type: "p",
    text: `Trois délais s'additionnent. Notre préparation : deux jours ouvrés au plus. Le visa de votre centre des impôts : de quelques jours à plusieurs semaines selon le service et la période, les campagnes déclaratives et les congés allongeant nettement l'attente. Puis le traitement par l'administration étrangère, qui se compte en mois et ne dépend ni de vous ni de nous. Seul le premier est entre nos mains. C'est pourquoi la date qui compte n'est pas celle de la commande mais celle de la prescription : le [classement des délais par pays](${art("fr", "sol")}) montre lesquels sont les plus courts.`,
  },
  { type: "h3", text: `Le droit de rétractation` },
  {
    type: "p",
    text: `Si vous commandez à distance en tant que consommateur, vous disposez de 14 jours pour vous rétracter, sans motif. Une préparation en deux jours est le plus souvent achevée avant la fin de ce délai : si vous nous demandez expressément de commencer tout de suite, par exemple parce qu'une prescription approche, le prix du travail déjà exécuté reste dû, et le droit de rétractation ne peut plus être exercé une fois la prestation entièrement exécutée avec votre accord. Les termes exacts figurent dans les [conditions générales de vente](${href("fr", "termsOfSale")}).`,
  },
  { type: "h3", text: `Où demander un avis avant de décider ?` },
  {
    type: "p",
    text: `Trois outils gratuits permettent de décider sans parler à personne : le [simulateur](${href("fr", "simulator")}) pour savoir combien vous pouvez récupérer, le [calculateur de prescription](${href("fr", "solCalculator")}) pour savoir combien de temps il vous reste, et les [fiches pays](${href("fr", "countries")}) pour connaître les pièces exigées. Si un doute subsiste sur la formule adaptée, écrivez-nous par [le formulaire de contact](${href("fr", "contact")}) en indiquant les pays et les années : nous répondons sur l'utilité du certificat avant toute commande. Nous n'émettons pas d'avis sur votre situation fiscale personnelle ; pour cela, adressez-vous à un avocat fiscaliste ou à un expert-comptable.`,
  },

  { type: "h2", text: `Quels sont les risques, même avec un service ?` },
  {
    type: "ul",
    items: [
      `**Le refus de guichet.** Certains agents hésitent à tamponner un formulaire étranger qu'ils ne connaissent pas. La notice de dépôt réduit ce risque ; elle ne le supprime pas. La voie écrite auprès du service reste le recours.`,
      `**Le délai du centre des impôts.** Personne ne peut l'accélérer. Sur un dossier proche de la prescription, il peut suffire à faire échouer la demande.`,
      `**Le refus de certifier.** Si l'administration estime que vous n'étiez pas résident pour l'année demandée, elle ne signera pas, et aucun prestataire n'y changera rien.`,
      `**Le rejet à l'étranger pour une autre raison.** Justificatifs incomplets, formulaire local mal rempli, chaîne de détention non prouvée : le certificat était bon, la demande échoue quand même. Voir [les sept motifs de rejet les plus fréquents](${art("fr", "reject")}).`,
      `**Le changement de procédure.** Les administrations modifient leurs formulaires et dématérialisent leurs circuits. Une information exacte aujourd'hui peut ne plus l'être dans un an : vérifiez toujours la version en vigueur sur le site de l'administration concernée.`,
      `**Le forfait payé pour rien.** Si vous abandonnez ensuite la demande, ou si elle est rejetée, le forfait reste dû : il rémunère un travail, pas un résultat.`,
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce que ce guide ne remplace pas`,
    text: `FiscalPlace est un service de démarches administratives et fiscales. Ce guide donne une information générale, exacte à la date de mise à jour indiquée ; il ne constitue ni un conseil fiscal personnalisé ni une recommandation d'investissement. Les taux et délais cités proviennent de notre base pays, tenue à titre indicatif : vérifiez-les auprès de l'administration concernée avant d'agir.`,
  },

  { type: "h2", text: `Pays par pays : quelle preuve de résidence est demandée ?` },
  {
    type: "p",
    text: `Ce tableau est généré à partir de notre base pays, celle qui alimente le simulateur et les fiches. Il indique, pour un remboursement de retenue sur dividendes, le formulaire local, la preuve de résidence attendue, le délai général pour agir et l'existence d'un dépôt en ligne. Ces données sont indicatives et datées ; chaque [fiche pays](${href("fr", "countries")}) précise la date de dernière vérification.`,
  },
  {
    type: "table",
    caption: `Preuve de résidence demandée par pays de la source (données indicatives)`,
    headers: [`Pays de la source`, `Formulaire de remboursement`, `Preuve de résidence attendue`, `Délai pour agir`, `Dépôt en ligne`],
    rows: countryRows("fr"),
  },
  {
    type: "p",
    text: `Pour les dividendes de source française perçus par un résident d'un autre pays, la pièce attendue est la suivante : ${fr.docsRequired.fr[0]}. Le délai pour réclamer est de ${fr.sol.years} ans dans notre base. La [fiche France](${countryHref("fr", fr.slug.fr)}) décrit ce cas, qui concerne notamment les résidents belges, luxembourgeois et suisses.`,
  },

  { type: "h2", text: `Vos questions avant de commander` },
  {
    type: "faq",
    items: [
      {
        question: `Le certificat de résidence fiscale est-il payant ?`,
        answer: `Non. Votre administration fiscale le délivre gratuitement. Ce que facture un prestataire, c'est la préparation du document et son contrôle : ${eur(PRICE, "fr")} par certificat chez FiscalPlace.`,
      },
      {
        question: `FiscalPlace peut-il obtenir le certificat à ma place ?`,
        answer: `Dans le forfait, non : nous préparons le formulaire et la notice de dépôt, vous le faites viser par votre centre des impôts, puis nous contrôlons le document revenu. Aucun prestataire privé ne peut délivrer lui-même une attestation de résidence.`,
      },
      {
        question: `Combien de certificats me faut-il ?`,
        answer: `Un par pays et par année de revenus réclamée. Deux pays sur trois ans, six certificats. Certaines administrations exigent en outre un original : prévoyez autant d'exemplaires visés que de destinataires.`,
      },
      {
        question: `Quel formulaire un résident de France doit-il utiliser ?`,
        answer: `En principe le formulaire du pays étranger, s'il comporte un cadre d'attestation. À défaut, le certificat de résidence fiscale pour les particuliers, n° 731, ou le n° 730 pour une société. Le formulaire n° 5000 concerne les personnes qui ne résident pas en France et perçoivent des revenus de source française.`,
      },
      {
        question: `Le forfait est-il déduit si je vous confie ensuite la récupération ?`,
        answer: `La grille tarifaire ne prévoit pas de déduction pour ce forfait. Si vous pensez confier le dossier entier, ne commandez pas le forfait : dans un dossier de récupération, la préparation des certificats est comprise dans la commission au succès.`,
      },
      {
        question: `Combien de temps faut-il pour l'obtenir ?`,
        answer: `Notre préparation prend deux jours ouvrés au plus. Le visa de votre centre des impôts s'y ajoute : de quelques jours à plusieurs semaines, selon le service et la période de l'année.`,
      },
      {
        question: `Que se passe-t-il si mon centre des impôts refuse de signer ?`,
        answer: `Si le refus vient d'une méconnaissance du formulaire, nous reformulons la demande avec vous par la voie écrite. Si l'administration conteste votre résidence pour l'année demandée, la question relève d'un conseil fiscal, et le certificat ne pourra pas être délivré tant qu'elle n'est pas réglée.`,
      },
      {
        question: `Un certificat est-il nécessaire pour mes actions américaines ?`,
        answer: `En général non. Le taux conventionnel s'applique à la source sur la base du W-8BEN, que vous signez vous-même. Un certificat peut être demandé dans le cas, plus rare, d'une demande de remboursement après coup auprès de l'administration américaine.`,
      },
      {
        question: `Puis-je utiliser une attestation obtenue pour un autre usage ?`,
        answer: `Rarement. Une attestation générale de résidence ne mentionne ni la convention invoquée ni la nature des revenus, et plusieurs pays imposent leur propre formulaire. Vérifiez la pièce exacte demandée avant de la joindre.`,
      },
      {
        question: `Je réside en Belgique, au Luxembourg ou en Suisse : le service me concerne-t-il ?`,
        answer: `Oui, pour vos dividendes français : nous préparons le formulaire n° 5000 et son annexe, que votre administration de résidence doit viser. Les modalités de ce visa dépendent de votre administration ; vérifiez-les auprès d'elle.`,
      },
    ],
  },

  { type: "h2", text: `Ce qu'il faut retenir avant de décider` },
  {
    type: "p",
    text: `Le certificat de résidence fiscale ne s'achète pas : il se demande, gratuitement, à votre administration. Ce qui se paie, c'est la certitude de présenter le bon support, pour la bonne année, en nombre suffisant, et de le vérifier avant qu'il parte. À ${eur(PRICE, "fr")} l'unité, ce service est rentable quand vous déposez vous-même un dossier d'un montant significatif. Il ne l'est pas pour de petits montants répartis sur plusieurs pays et plusieurs années, où le dossier complet coûte moins et fait davantage. Et il est inutile pour un W-8BEN ou pour un pays où il n'y a rien à récupérer.`,
  },
  {
    type: "p",
    text: `Ne rien faire a aussi un prix. Chaque année qui passe rapproche une échéance de prescription, et une retenue non réclamée à temps est définitivement perdue : sur un dividende suisse, l'écart entre les ${pct(ch.statutoryRate, "fr")} prélevés et les ${pct(treatyRateFor(ch, "FR"), "fr")} prévus par la convention ne revient jamais de lui-même.`,
  },
  {
    type: "p",
    text: `La suite logique tient en deux gestes. Vérifiez d'abord vos échéances avec le calculateur de prescription : c'est lui qui dit si vous avez le temps de faire seul. Estimez ensuite le montant avec le simulateur : c'est lui qui dit si le forfait ou le dossier complet est le plus avantageux. Si, après cela, vous savez de quels certificats vous avez besoin, [la page du service](${href("fr", "serviceResidenceCert")}) permet de les commander ; si vous hésitez encore, écrivez-nous les pays et les années, et nous vous dirons lequel des trois chemins nous prendrions à votre place, y compris quand la réponse est « faites-le vous-même ».`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Vérifier mes délais de prescription`,
    note: `Gratuit, sans inscription : la première chose à savoir avant de commander un certificat.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Demander si j'ai besoin d'un certificat`,
    note: `Indiquez les pays et les années : nous répondons sur l'utilité du certificat avant toute commande.`,
  },
];

/* ------------------------------------------------------------------ */
/* EN                                                                  */
/* ------------------------------------------------------------------ */

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In short`,
    text: `A certificate of tax residence is free: your own tax administration signs it. What you can buy is the preparation — the right document for the right country, the right year and the right number of copies — and a check once it comes back. At FiscalPlace that preparation costs ${eur(PRICE, "en")} per certificate (one per country and per income year claimed). It mostly makes sense if you file the foreign claim yourself and the amount at stake is well above ${eur(BREAK_EVEN, "en")} per certificate. Below that, or if you would rather not handle the filing, the full recovery service, which includes the certificates, often works out cheaper. And if you have time, one country and one year, you can do the whole thing yourself for nothing.`,
  },
  {
    type: "p",
    text: `You have spotted a foreign withholding on your statement that is higher than the tax treaty allows. You have found the refund form for the country concerned. And you are stuck on one line: "certificate of residence stamped by the tax administration of the state of residence". Which document do you ask for? From which office? For which year? How many copies? Will your tax office agree to stamp a form written in German or Italian?`,
  },
  {
    type: "p",
    text: `This is the point at which most investors hesitate between three routes: manage alone, pay a fixed fee for this one document, or hand the whole claim to a provider. We sell two of those three options, so we are not neutral. All the more reason to put the numbers on the table, including the ones showing when our fixed fee is the wrong choice.`,
  },
  {
    type: "p",
    text: `A certificate of tax residence is the document in which your country's tax administration confirms that you were tax resident there for a given year. Tax treaties reserve their reduced rates for residents of the signatory states: without that proof, the foreign tax authority applies its full rate and refunds nothing. This guide answers the five questions that come before a purchase: how to choose, which option is best for your profile, how the options differ, what the alternatives are, and how to go ahead.`,
  },

  { type: "h2", text: `Which document are we talking about, and which one do you need?` },
  {
    type: "p",
    text: `In practice, "certificate of tax residence" covers four different documents. Mixing them up is the leading cause of wasted time, and it is the first mistake a paid service should spare you.`,
  },
  {
    type: "table",
    caption: `Which document for which situation (French forms checked against the DGFiP's own notices on 22 December 2026)`,
    headers: [`Your situation`, `Document to have stamped`, `Who stamps it`],
    rows: [
      [
        `Individual resident in France; the foreign country imposes its own form`,
        `The foreign country's form, which contains a "certification by the state of residence" box (as in ${ch.name.en}, ${de.name.en}, ${it.name.en}, ${be.name.en} and others)`,
        `Your local personal tax office (SIP)`,
      ],
      [
        `Individual resident in France; the foreign country accepts a French attestation`,
        `The certificate of residence for individuals, form no. 731-FR-GB-ES-DE (Cerfa no. 16221*01), printed in four languages`,
        `Your SIP`,
      ],
      [
        `Company or other entity resident in France`,
        `The certificate of residence for professionals, form no. 730 (bilingual versions, Cerfa no. 13800*04)`,
        `The business tax office (SIE), or the large-business directorate`,
      ],
      [
        `Resident of another country (Belgium, Luxembourg, Switzerland and so on) receiving French dividends`,
        `Form 5000 (residence attestation), together with schedule 5001 for dividends`,
        `The tax administration of your country of residence`,
      ],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Form 5000 is not the form for a French resident`,
    text: `You will often read that a French resident must have a "Form 5000" stamped to reclaim a foreign withholding. The official notices say otherwise. [Form 5000](${DGFIP_5000}) is for people who do not live in France and want the treaty rate on French-source income: their own administration, abroad, stamps it. An individual resident in France uses the foreign country's form where one exists and, failing that, [certificate no. 731](${DGFIP_731}). The notice printed on form 731 states that French-domiciled recipients of foreign-source income must "in principle" use the treaty forms supplied by the foreign state. If a provider offers you a "5000" for your Swiss or German dividends, ask why.`,
  },
  {
    type: "p",
    text: `Three features apply to all of these documents. A certificate covers one year: the French notice asks for "the calendar year in which the income is received". It covers one country: each foreign administration wants its own copy, often an original. And the administration only signs what you have completed yourself, without error: the notice warns that requests containing mistakes or omissions will not be signed. Our article on [why this step so often stalls or fails](${art("en", "cert")}) goes through those blockages; this guide deals with the buying decision.`,
  },

  { type: "h2", text: `How do you choose a tax residence certificate service?` },
  {
    type: "p",
    text: `On the face of it, a service like this sells very little: a completed form. The difference between a good provider and a poor one lies in what it checks before filling anything in, and in what it tells you when you do not need it at all. The criteria below are ranked by importance.`,
  },
  { type: "h3", text: `Six criteria, most important first` },
  {
    type: "ol",
    items: [
      `**Does the provider identify the right document before taking your money?** A foreign form with a certification box, French certificate no. 731, or Form 5000 if you live outside France: the answer depends on the source country, your country of residence and the procedure you are using. A service that sells "a certificate" without asking for the country and the procedure is selling a generic document, and you will carry the risk of rejection.`,
      `**Does it check the year?** Dividends paid in 2024 need an attestation covering 2024. Claiming three years means three certificates. A serious provider tells you that before you order, not after the first rejection.`,
      `**Is it clear about who obtains the stamp?** No private provider can issue a certificate of residence: only your tax administration signs it. Depending on the offer, either you take the document to the counter or send it through your secure online account, or the provider acts under a mandate. With the FiscalPlace fixed fee, you get it stamped, following a filing note; we prepare beforehand and check afterwards. If that step puts you off, the fixed fee is not the right option.`,
      `**Is the price public, fixed and quoted per unit?** The relevant unit is the certificate, meaning one country and one year. A "from" price, or a compulsory quote for something this standard, is a bad sign. We explain in a separate article [why many providers do not publish their prices](${art("en", "hidden")}).`,
      `**What happens when the document comes back?** An illegible stamp, a year copied wrongly or a box the officer forgot is enough to get the claim rejected abroad. Checking the stamped document before it is sent is the part of the service that saves the most months.`,
      `**Does the quoted turnaround separate what the provider controls from what the tax office controls?** Preparation takes working days; the tax office's stamp takes days or weeks depending on the office and the time of year. A provider promising "your certificate in 48 hours" is promising something it does not control.`,
    ],
  },
  { type: "h3", text: `A checklist before you order` },
  {
    type: "ul",
    items: [
      `I have checked that there is something to recover in this country: [some countries offer nothing](${art("en", "nothing")}), and a certificate will not change that.`,
      `I know the source country, the years concerned and the type of income (dividends, interest, royalties).`,
      `I have checked that those years are not time-barred, using the [deadline calculator](${href("en", "solCalculator")}).`,
      `I know whether I am after a refund afterwards or a reduced rate at the time of payment: the document required is not always the same ([the two routes compared](${art("en", "relief")})).`,
      `I know who will file the claim abroad: me, my custodian or a provider.`,
      `I have counted the certificates: countries × years, plus the number of originals needed.`,
      `I have compared the total cost of the certificates with the success fee on a full claim for the same amount.`,
    ],
  },
  { type: "h3", text: `The most common buying mistakes` },
  {
    type: "ul",
    items: [
      `**Buying a certificate for a procedure that does not require one.** The US W-8BEN rests on your own signed declaration: as a rule it needs no stamped certificate. See [the W-8BEN explained](${art("en", "w8")}).`,
      `**Buying a single certificate for several countries.** Each administration wants its own, and several insist on an original.`,
      `**Paying the fixed fee and then handing over the full claim anyway.** In a recovery claim, preparing the certificates is included: you would pay twice.`,
      `**Ordering too late.** ${ca.name.en} allows only ${ca.sol.years} years to act, ${pt.name.en} ${pt.sol.years} years: when a few weeks remain, the tax office's turnaround becomes the real risk.`,
      `**Assuming a certificate means a refund.** It is an entry condition. Statements, proof of withholding and the local form still have to follow.`,
    ],
  },

  { type: "h2", text: `Which is the best service for getting a tax residence certificate?` },
  {
    type: "p",
    text: `There is no best service in absolute terms, and any ranking claiming otherwise would be dishonest. The right option depends on four things: the amount to recover, the number of certificates needed, how comfortable you are with foreign forms, and how much time is left before the claim becomes time-barred. The table below ranks the options by profile.`,
  },
  {
    type: "table",
    caption: `Which option for which profile (a general view, not personalised advice)`,
    headers: [`Your profile`, `Most coherent option`, `Why`],
    rows: [
      [
        `One country, one year, time on your side, comfortable with paperwork`,
        `Do it all yourself`,
        `The stamp is free and the process is within your reach. Paying only buys you time.`,
      ],
      [
        `One or two countries, a large amount, you file abroad yourself`,
        `The fixed-fee certificate`,
        `The cost is fixed and small relative to the amount; you keep the whole refund.`,
      ],
      [
        `Several countries and several years, modest amounts`,
        `The full recovery service`,
        `Fixed fees add up quickly; the success fee includes the certificates, the filing and the follow-up.`,
      ],
      [
        `You want to handle neither the foreign form nor the chasing`,
        `The full recovery service`,
        `The certificate is only one document; the fixed fee files nothing abroad.`,
      ],
      [
        `A limitation deadline within the next few weeks`,
        `Ask for a view first, then decide`,
        `The tax office's turnaround may exceed the time left; sometimes you must file first and complete later.`,
      ],
      [
        `Company, holding company or fund`,
        `Check the online route in your business tax account first`,
        `Certificate no. 730 is handled by the business tax office; funds are subject to rules specific to each treaty.`,
      ],
      [
        `US dividends only, through a broker that handles the W-8BEN`,
        `No certificate at all`,
        `The treaty rate is applied at source on the strength of the W-8BEN.`,
      ],
    ],
  },
  { type: "h3", text: `How should you rank two competing offers?` },
  {
    type: "p",
    text: `If you are comparing our fixed fee with another provider's, with an accountancy firm or with your bank's service, use five criteria and score each offer on each one: whether the document proposed is the right one for your case; the total price for all the certificates you need, not the headline price; whether there is a check on return; clarity about who obtains the stamp; and what happens if the counter refuses or the foreign authority rejects the claim. A cheaper service that checks nothing on return will cost you more than a dearer one that prevents a rejection, because a rejection is paid for in months, and sometimes in years lost to the limitation period.`,
  },
  {
    type: "p",
    text: `One last, less visible criterion: does the provider tell you when not to buy? We decline to sell a certificate for ordinary UK dividends or for a plain W-8BEN, because it would serve no purpose. A seller who never turns anything down deserves one more question.`,
  },

  {
    type: "h2",
    text: `What is the difference between the fixed-fee certificate, the full claim and doing it yourself?`,
  },
  {
    type: "p",
    text: `All three end with the same stamped document. They differ in what you pay, what you do yourself and who bears the risk of error.`,
  },
  {
    type: "table",
    caption: `Three ways of obtaining the same certificate`,
    headers: [`Criterion`, `On your own`, `FiscalPlace fixed-fee certificate`, `Full recovery service`],
    rows: [
      [`Price`, `€0`, `${eur(PRICE, "en")} per certificate, payable whatever the outcome`, `Success fee, due only on amounts actually recovered`],
      [`Choosing the document`, `You`, `FiscalPlace`, `FiscalPlace`],
      [`Completing it, the year, the number of copies`, `You`, `FiscalPlace`, `FiscalPlace`],
      [`Dealing with the tax office`, `You`, `You, with a filing note`, `You sign and have stamped whatever requires it; the rest is handled`],
      [`Checking the stamped document`, `You`, `FiscalPlace`, `FiscalPlace`],
      [`Filing the claim abroad`, `You`, `You`, `FiscalPlace, under a mandate`],
      [`Chasing and replying to the foreign authority`, `You`, `You`, `FiscalPlace`],
      [`If the claim fails`, `You have lost time`, `The fixed fee remains due: it pays for the preparation`, `No fee`],
      [`Best suited to`, `A simple claim and time to spare`, `You file yourself, significant amount`, `Several countries or years, or a wish to delegate`],
    ],
  },
  {
    type: "p",
    text: `The line that matters most is the second to last. The fixed fee pays for work done: you pay for the preparation whether or not the foreign authority refunds you. The full service is paid by results: ${tierList("en")}, calculated band by band like income tax brackets, with a minimum of ${eur(PRICING.floorFee, "en")} per successful claim. The detail is on [the pricing page](${href("en", "pricing")}), in our article on [the real cost of a recovery](${art("en", "cost")}) and in [the buying guide to the recovery service](${art("en", "recoveryGuide")}), which applies the same method to the full claim.`,
  },
  { type: "h3", text: `Generic certificate or national form: what is the difference?` },
  {
    type: "p",
    text: `This is the other distinction that matters when buying. Some countries are content with an attestation drawn up by your administration on its own template: for an individual resident in France, that is certificate no. 731, on which you tick the request for the treaty rate and state the treaty concerned and the type of income. Other countries build the attestation into their own refund form, so your tax office stamps a foreign document. ${ch.name.en} (${ch.refundForm.en}), ${it.name.en} (${it.refundForm.en}) and ${be.name.en} (${be.refundForm.en}) work that way, and ${de.name.en} requires its own certificate template. Sending a 731 where a national form is expected means starting again from scratch.`,
  },
  {
    type: "p",
    text: `For each country, [our table of refund forms](${art("en", "forms")}) shows the document expected. The detailed guides for [Switzerland](${art("en", "swiss")}), [Germany](${art("en", "german")}) and [Italy](${art("en", "italian")}) show where the attestation sits in each procedure.`,
  },

  { type: "h2", text: `What does a tax residence certificate really cost?` },
  {
    type: "p",
    text: `The administration's stamp costs nothing. The real cost is therefore your time, if you do it yourself, or the price of the service. At FiscalPlace the fixed fee is ${eur(PRICE, "en")} per certificate, and one certificate means one country and one income year. The number of certificates is the product of the two: three countries over two years makes six.`,
  },
  {
    type: "p",
    text: `The useful comparison sets the total of the fixed fees against the success fee we would charge on the same claim if you handed it to us in full. The amounts below are fictitious: they show the mechanism, not a forecast of your refund.`,
  },
  {
    type: "table",
    caption: `Fixed fees or full claim: four fictitious cases, calculated from the public fee grid`,
    headers: [
      `Claim`,
      `Amount recovered (assumption)`,
      `Cost of certificates at the fixed fee`,
      `Success fee on the full claim`,
      `Cheapest option`,
    ],
    rows: scenarioRows("en"),
  },
  {
    type: "callout",
    tone: "example",
    title: `How to read this table`,
    text: `The recovered amounts are assumptions chosen to illustrate four common situations; none is an estimate of your own claim. The success fee is calculated by the site's pricing function from the current grid. The fixed fee covers neither the filing abroad nor the follow-up: when the two costs are close, the full claim delivers more work for the same money. A simple rule of thumb: in the first band of the grid, the success fee equals the price of one certificate when the refund reaches roughly ${eur(BREAK_EVEN, "en")}. If you recover less than that per certificate, the fixed fees cost more than the success fee.`,
  },
  {
    type: "p",
    text: `Two costs do not appear in the table. The first is your time: completing a foreign form, writing to the tax office, chasing, checking. For a first claim, allow several hours spread over several weeks. The second is the cost of a mistake: a certificate for the wrong year cannot always be put right before the limitation period runs out, and the sum at stake is then lost. To gauge what your own claim is worth, the [refund simulator](${href("en", "simulator")}) gives an order of magnitude from your dividends, country by country.`,
  },
  {
    type: "p",
    text: `A word on the other fixed-price services, to put this one in context: preparing a W-8BEN costs ${eur(PRICING.fixedServices.w8ben, "en")}, and priority handling of a claim close to its limitation deadline costs ${eur(PRICING.fixedServices.priorityHandling, "en")}. Those are the prices on the public grid; invoicing terms, VAT in particular, are set out in the [terms of sale](${href("en", "termsOfSale")}).`,
  },

  { type: "h2", text: `What are the alternatives to a paid certificate service?` },
  {
    type: "p",
    text: `There are five. None is bad in itself; each suits a different situation.`,
  },
  { type: "h3", text: `Doing it yourself` },
  {
    type: "p",
    text: `This is the obvious alternative, and it works. You download the foreign country's form, or certificate no. 731 if the country accepts a French attestation. You complete every box, including, on the 731, the section headed "Declaration of French tax authority": the administration signs what you have prepared. You send it to your personal tax office, which checks that you are domiciled in France and returns the signed document. You then pass it on to the foreign administration, keeping a copy.`,
  },
  {
    type: "p",
    text: `Advantages: no cost, and you understand your own file. Limits: the counter rarely knows foreign forms, replies through the secure messaging service can be slow, and you will only find out from the foreign authority's answer whether the document was the right one. Our comparison of [doing it yourself versus delegating](${art("en", "diy")}) sets out when going it alone remains reasonable.`,
  },
  { type: "h3", text: `Going through your broker or custodian bank` },
  {
    type: "p",
    text: `A few institutions offer a tax reclaim service, usually reserved for private-banking clients and charged per dividend line. Most online brokers do nothing beyond the US W-8BEN. Advantage: the custodian already holds the payment evidence. Limits: the offer is rare, often expensive for small amounts, and the certificate is still yours to obtain. Our comparison with [brokers and custodians](${art("en", "broker")}) lists the questions to put to yours.`,
  },
  { type: "h3", text: `Going through an accountant or a tax lawyer` },
  {
    type: "p",
    text: `This is the right door when the difficulty is legal rather than administrative: residence that is disputed or split between two countries, a move in or out during the year, an interposed structure, an investment fund. These professionals can give personalised advice, which we do not. The limit: billing by the hour, out of proportion for a standard certificate.`,
  },
  { type: "h3", text: `Handing over the whole recovery claim` },
  {
    type: "p",
    text: `If the certificate is only a step towards a refund you do not want to manage, this is the most logical alternative: preparing the certificates is part of the [recovery service](${href("en", "serviceRecovery")}) and paid for by the success fee. The limit: on a large amount you could file yourself, the success fee far exceeds the price of the fixed fees.`,
  },
  { type: "h3", text: `Getting the right rate at source, so there is nothing left to reclaim` },
  {
    type: "p",
    text: `In a few countries, a declaration lodged in advance with the paying agent lets the treaty rate apply at the time of payment: there is then nothing to reclaim in later years. This route does not always remove the need for proof of residence, but it saves you redoing it every year for a refund. The [relief at source](${href("en", "serviceReliefAtSource")}) page shows where the mechanism exists for an individual.`,
  },
  { type: "h3", text: `When is it better to buy nothing?` },
  {
    type: "ul",
    items: [
      `**There is nothing to recover.** For ordinary dividends from the ${gb.name.en} or the ${nl.name.en}, the withholding does not exceed the treaty rate: no certificate will bring money back.`,
      `**Your only foreign dividends are American** and your broker already applies ${pct(treatyRateFor(us, "FR"), "en")} thanks to the W-8BEN.`,
      `**The years are time-barred.** A certificate does not reopen an expired deadline.`,
      `**The amount is lower than the price of the certificate.** Recovering €40 by paying ${eur(PRICE, "en")} makes no sense; do it yourself or let it go.`,
      `**Your shares sit in a wrapper that does not allow a claim in your name**, such as a life insurance policy or a fund: the legal holder of the shares, not you, is the one who can act.`,
      `**Your tax residence is uncertain.** Settle that question with an adviser first: the administration will not certify a position it disputes.`,
    ],
  },

  { type: "h2", text: `What solutions are on the market, and how do you go ahead?` },
  { type: "h3", text: `The four families of providers` },
  {
    type: "table",
    caption: `Who can help you obtain a certificate of tax residence`,
    headers: [`Type of provider`, `What it does`, `Usual form of payment`, `Main limit`],
    rows: [
      [
        `Your tax administration`,
        `Issues and signs the certificate: it alone has the power to`,
        `Free`,
        `Does not tell you which document the foreign country expects`,
      ],
      [
        `Fixed-price filing services (FiscalPlace among them)`,
        `Identify the document, pre-complete it, guide the filing, check it on return`,
        `Fixed fee per certificate`,
        `The stamp and the filing abroad remain yours to do`,
      ],
      [
        `Success-fee recovery providers (FiscalPlace among them)`,
        `Handle the whole claim, certificates included`,
        `Percentage of the amounts recovered`,
        `Expensive on a large, simple amount`,
      ],
      [
        `Custodian banks, accountants, lawyers`,
        `Treat the certificate as one item within a wider engagement`,
        `Per-line charges or hourly fees`,
        `Rare, or out of proportion for a private investor`,
      ],
    ],
  },
  {
    type: "p",
    text: `We name no competitors and quote none of their prices: most publish no price for this service, and a figure we could not verify has no place here. Ask each provider for its price per certificate, in writing, before committing.`,
  },
  { type: "h3", text: `Ordering from FiscalPlace: identify, prepare, get it stamped, check` },
  {
    type: "ol",
    items: [
      `**You tell us the source country, the years and the type of income**, from [the service page](${href("en", "serviceResidenceCert")}) or [the contact form](${href("en", "contact")}). If the certificate is of no use to you, we say so at this stage.`,
      `**We identify the document**: the foreign country's national form, the French certificate, or Form 5000 if you live outside France and receive French dividends.`,
      `**We pre-complete everything**: identity, tax address, income year, treaty relied on, type of income, in the language expected. Our preparation time is two working days at most.`,
      `**You have the document stamped** by your tax office, following the filing note: which office to address, through which channel, in what words.`,
      `**We check the returned document**: signature, stamp, year, consistency with the amounts you are about to claim.`,
      `**You file your claim abroad**, or you hand the rest over to us.`,
    ],
  },
  { type: "h3", text: `Documents to have ready` },
  {
    type: "ul",
    items: [
      `Your identity and tax address, as shown on your tax assessment notice.`,
      `Your tax identification number.`,
      `The list of countries and income years concerned.`,
      `The dividend statements for those years, so that the attestation and the claim match.`,
      `If you live outside France: the name of the paying agent for the French dividends, because Form 5000 is filed per type of income and per paying agent.`,
    ],
  },
  { type: "h3", text: `Timescales to allow for` },
  {
    type: "p",
    text: `Three delays add up. Our preparation: two working days at most. Your tax office's stamp: from a few days to several weeks depending on the office and the season, with filing campaigns and holidays lengthening the wait considerably. Then processing by the foreign administration, which runs to months and depends on neither you nor us. Only the first is in our hands. That is why the date that matters is not the order date but the limitation date: the [ranking of deadlines by country](${art("en", "sol")}) shows which are the shortest.`,
  },
  { type: "h3", text: `Your right of withdrawal` },
  {
    type: "p",
    text: `If you order at a distance as a consumer, you have 14 days to withdraw, without giving a reason. A two-day preparation is usually finished before that period ends: if you expressly ask us to start straight away, for instance because a limitation deadline is close, the price of the work already done remains due, and the right of withdrawal can no longer be exercised once the service has been fully performed with your agreement. The exact wording is in the [terms of sale](${href("en", "termsOfSale")}).`,
  },
  { type: "h3", text: `Where can you get a view before deciding?` },
  {
    type: "p",
    text: `Three free tools let you decide without speaking to anyone: the [simulator](${href("en", "simulator")}) to see how much you could recover, the [deadline calculator](${href("en", "solCalculator")}) to see how much time you have left, and the [country profiles](${href("en", "countries")}) to see which documents are required. If you are still unsure which option fits, write to us through [the contact form](${href("en", "contact")}) with the countries and the years: we answer on whether the certificate is useful before any order. We give no opinion on your personal tax position; for that, see a tax lawyer or an accountant.`,
  },

  { type: "h2", text: `What are the risks, even with a service?` },
  {
    type: "ul",
    items: [
      `**Refusal at the counter.** Some officers hesitate to stamp a foreign form they do not recognise. The filing note reduces that risk; it does not remove it. Writing to the office remains the fallback.`,
      `**The tax office's turnaround.** Nobody can speed it up. On a claim close to its limitation date, it can be enough to sink the claim.`,
      `**Refusal to certify.** If the administration considers that you were not resident for the year requested, it will not sign, and no provider can change that.`,
      `**Rejection abroad for another reason.** Incomplete evidence, a local form filled in wrongly, an unproven chain of ownership: the certificate was fine and the claim fails anyway. See [the seven most common reasons for rejection](${art("en", "reject")}).`,
      `**A change of procedure.** Administrations revise their forms and move their processes online. Information that is correct today may not be in a year: always check the current version on the website of the administration concerned.`,
      `**A fixed fee paid for nothing.** If you later abandon the claim, or it is rejected, the fixed fee remains due: it pays for work, not for a result.`,
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `What this guide does not replace`,
    text: `FiscalPlace is an administrative and tax filing service. This guide gives general information, accurate at the update date shown; it is neither personalised tax advice nor an investment recommendation. The rates and deadlines quoted come from our country database, which is kept for guidance: check them with the administration concerned before acting.`,
  },

  { type: "h2", text: `Country by country: what proof of residence is required?` },
  {
    type: "p",
    text: `This table is generated from our country database, the one behind the simulator and the country profiles. For a refund of withholding tax on dividends, it shows the local form, the proof of residence expected, the general time limit for acting and whether online filing exists. The data is indicative and dated; each [country profile](${href("en", "countries")}) states when it was last reviewed.`,
  },
  {
    type: "table",
    caption: `Proof of residence required by source country (indicative data)`,
    headers: [`Source country`, `Refund form`, `Proof of residence expected`, `Time limit`, `Online filing`],
    rows: countryRows("en"),
  },
  {
    type: "p",
    text: `For French-source dividends received by a resident of another country, the document expected is: ${fr.docsRequired.en[0]}. The time limit for claiming is ${fr.sol.years} years in our database. The [France profile](${countryHref("en", fr.slug.en)}) describes this case, which concerns Belgian, Luxembourg and Swiss residents in particular.`,
  },

  { type: "h2", text: `Your questions before ordering` },
  {
    type: "faq",
    items: [
      {
        question: `Do you have to pay for a certificate of tax residence?`,
        answer: `No. Your tax administration issues it free of charge. What a provider charges for is preparing the document and checking it: ${eur(PRICE, "en")} per certificate at FiscalPlace.`,
      },
      {
        question: `Can FiscalPlace obtain the certificate for me?`,
        answer: `Not under the fixed fee: we prepare the form and the filing note, you have it stamped by your tax office, and we then check the returned document. No private provider can issue a residence attestation itself.`,
      },
      {
        question: `How many certificates do I need?`,
        answer: `One per country and per income year claimed. Two countries over three years makes six certificates. Some administrations also insist on an original: allow as many stamped copies as there are recipients.`,
      },
      {
        question: `Which form should a French resident use?`,
        answer: `In principle the foreign country's form, if it has a certification box. Failing that, the certificate of residence for individuals, no. 731, or no. 730 for a company. Form 5000 is for people who do not live in France and receive French-source income.`,
      },
      {
        question: `Is the fixed fee deducted if I later hand you the recovery?`,
        answer: `The fee grid provides for no deduction for this fixed fee. If you expect to hand over the whole claim, do not order the fixed fee: in a recovery claim, preparing the certificates is covered by the success fee.`,
      },
      {
        question: `How long does it take?`,
        answer: `Our preparation takes two working days at most. Your tax office's stamp comes on top: from a few days to several weeks, depending on the office and the time of year.`,
      },
      {
        question: `What if my tax office refuses to sign?`,
        answer: `If the refusal comes from unfamiliarity with the form, we reword the request with you and put it in writing. If the administration disputes your residence for the year requested, that is a matter for a tax adviser, and the certificate cannot be issued until it is resolved.`,
      },
      {
        question: `Do I need a certificate for my US shares?`,
        answer: `Generally not. The treaty rate is applied at source on the strength of the W-8BEN, which you sign yourself. A certificate may be requested in the rarer case of a refund claim made afterwards to the US tax authority.`,
      },
      {
        question: `Can I reuse an attestation obtained for another purpose?`,
        answer: `Rarely. A general residence attestation mentions neither the treaty relied on nor the type of income, and several countries impose their own form. Check exactly which document is required before attaching it.`,
      },
      {
        question: `I live in Belgium, Luxembourg or Switzerland: is the service relevant to me?`,
        answer: `Yes, for your French dividends: we prepare Form 5000 and its schedule, which your home tax administration must stamp. How that stamp is obtained depends on your administration; check with it.`,
      },
    ],
  },

  { type: "h2", text: `What to remember before you decide` },
  {
    type: "p",
    text: `You do not buy a certificate of tax residence: you ask your tax administration for it, free of charge. What you pay for is the assurance of presenting the right document, for the right year, in sufficient numbers, and of having it checked before it leaves. At ${eur(PRICE, "en")} apiece, the service pays for itself when you are filing a claim of a significant amount on your own. It does not for small amounts spread over several countries and years, where the full claim costs less and does more. And it is pointless for a W-8BEN or for a country where there is nothing to recover.`,
  },
  {
    type: "p",
    text: `Doing nothing has a price too. Every passing year brings a limitation deadline closer, and a withholding not claimed in time is lost for good: on a Swiss dividend, the gap between the ${pct(ch.statutoryRate, "en")} withheld and the ${pct(treatyRateFor(ch, "FR"), "en")} the treaty provides for never comes back by itself.`,
  },
  {
    type: "p",
    text: `The logical next step comes down to two actions. First check your deadlines with the deadline calculator: it tells you whether you have time to do it yourself. Then estimate the amount with the simulator: it tells you whether the fixed fee or the full claim is the better deal. If, after that, you know which certificates you need, [the service page](${href("en", "serviceResidenceCert")}) lets you order them; if you are still hesitating, send us the countries and the years, and we will tell you which of the three routes we would take in your place, including when the answer is "do it yourself".`,
  },
  {
    type: "cta",
    routeKey: "solCalculator",
    label: `Check my limitation deadlines`,
    note: `Free, no sign-up: the first thing to know before ordering a certificate.`,
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Ask whether I need a certificate`,
    note: `Tell us the countries and the years: we answer on whether the certificate is useful before any order.`,
  },
];

export const buyingGuideResidenceCertificate: Article = {
  id: "buying-guide-residence-certificate",
  slug: {
    fr: "guide-achat-certificat-residence-fiscale",
    en: "buying-guide-tax-residence-certificate-service",
  },
  category: "comparisons",
  title: {
    fr: `Certificat de résidence fiscale : guide d'achat pour choisir entre le faire seul, le forfait et le dossier complet`,
    en: `Tax residence certificate: a buying guide to choosing between doing it yourself, the fixed fee and the full claim`,
  },
  description: {
    fr: `Comment choisir un service de certificat de résidence fiscale, quelle formule convient à quel profil, ce que cela coûte réellement, les alternatives gratuites et les étapes pour commander. Avec les cas où il vaut mieux ne rien acheter.`,
    en: `How to choose a tax residence certificate service, which option suits which profile, what it really costs, the free alternatives and how to order. Including the cases where you should buy nothing.`,
  },
  updated: "2026-12-22",
  readingMinutes: 24,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["CH", "DE", "IT", "BE", "FR"],
};
