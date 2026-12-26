import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById, treatyRateFor } from "@/data/countries";
import { PRICING } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS — what an invalid, missing or expired W-8BEN really costs.
 * Angle: line-by-line errors that make the form unusable, the cost per year
 * of dividends (1 / 3 / 5 years), the end-of-2026 cliff for forms signed in
 * 2023, individuals vs entities, timing, and when NOT to pay.
 *
 * Sources consulted on 2026-12-22 (all irs.gov):
 *  - Instructions for Form W-8BEN (Rev. 10/2021): validity (through the last
 *    day of the third succeeding calendar year; some forms valid indefinitely),
 *    change in circumstances (30 days), signature and date by the beneficial
 *    owner or an agent with power of attorney, line 3 (no PO box, no
 *    financial-institution or mailing-only address), line 6a / 6b, line 8
 *    MM-DD-YYYY, line 9, line 10, electronic signature (typing a name does
 *    not qualify), missing form => withholding at 30%.
 *  - Instructions for Form W-8BEN-E (Rev. 10/2021): validity, who uses it,
 *    line 4 / line 5 statuses, GIIN, foreign TIN (line 9b), line 14 treaty
 *    claim and limitation on benefits, hybrid entities. Only the first 100,000
 *    characters of the page were read: Part XXX (signature) and the detailed
 *    hybrid-entity section were NOT read => marked "to be verified" in text.
 * Not verified on the IRS pages: how presumption rules treat a defective
 * form, c/o addresses, broker processing times. Marked accordingly.
 * Rates from the data layer, prices from the pricing config. All dividend
 * amounts are illustrative assumptions.
 */

const us = getCountryById("US")!;
const usTreaty = treatyRateFor(us, "FR");
const gapRate = us.statutoryRate - usTreaty;
const FIXED = PRICING.fixedServices;

const eur = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "EUR", Number.isInteger(n) ? 0 : 2);
const usd = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "USD", Number.isInteger(n) ? 0 : 2);
const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);

const SIGNED_YEAR = 2023;
const VALIDITY_YEARS = 3;
const EXPIRY_YEAR = SIGNED_YEAR + VALIDITY_YEARS;
const CHANGE_NOTICE_DAYS = 30;
const CHECK_DATE = "22/12/2026";

const roundUp10 = (n: number) => Math.ceil(n / 10) * 10;
const breakEvenIndividual = roundUp10(FIXED.w8ben / gapRate);
const breakEvenEntity = roundUp10(FIXED.w8benE / gapRate);

const AMOUNTS = [500, 2_000, 5_000, 15_000];
const costRows = (locale: Locale) =>
  AMOUNTS.map((g) => [
    usd(g, locale),
    usd(g * gapRate, locale),
    usd(g * gapRate * 3, locale),
    usd(g * gapRate * 5, locale),
    usd(g * gapRate * Math.max(0, 5 - us.sol.years), locale),
  ]);

const ENTITY_AMOUNTS = [3_000, 10_000, 40_000];
const entityRows = (locale: Locale) =>
  ENTITY_AMOUNTS.map((g) => [
    usd(g, locale),
    usd(g * gapRate, locale),
    usd(g * gapRate * 3, locale),
    `${Math.round((FIXED.w8benE / (g * gapRate)) * 100)} %`,
  ]);

const IRS_W8BEN_URL = "https://www.irs.gov/forms-pubs/about-form-w-8-ben";
const IRS_W8BEN_INSTR_URL = "https://www.irs.gov/instructions/iw8ben";
const IRS_W8BENE_INSTR_URL = "https://www.irs.gov/instructions/iw8bene";

const S = {
  buying: { fr: "guide-achat-service-w8ben", en: "buying-guide-w8ben-filing-service" },
  guide: { fr: "w-8ben-mode-demploi", en: "w-8ben-explained" },
  whichForm: { fr: "w-8ben-w-8ben-e-w-9-quel-formulaire", en: "w-8ben-vs-w-8ben-e-vs-w-9" },
  expiry: {
    fr: "w-8ben-signe-en-2023-expire-31-decembre-2026",
    en: "w-8ben-signed-2023-expires-31-december-2026",
  },
  relief: {
    fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
    en: "relief-at-source-vs-refund-foreign-dividends",
  },
  missed: { fr: "delai-de-prescription-depasse-que-faire", en: "missed-the-statute-of-limitations-what-now" },
  yearEnd: {
    fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
    en: "foreign-dividends-refund-deadlines-31-december-2026",
  },
  brokers: { fr: "traitement-fiscal-par-courtier-compare", en: "broker-tax-handling-compared" },
  doingNothing: {
    fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source",
    en: "true-cost-of-doing-nothing-withholding-tax",
  },
  recoveryCost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
} as const;

const a = (locale: Locale, key: keyof typeof S) => articleHref(locale, S[key][locale]);

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `Ce que coûte un W-8BEN invalide`,
    text: `Pour votre courtier, un W-8BEN invalide ou expiré équivaut à un W-8BEN absent : il retient ${pct(us.statutoryRate, "fr")} au lieu de ${pct(usTreaty, "fr")} sur vos dividendes américains. Chaque année sans certificat utilisable vous coûte donc ${pct(gapRate, "fr")} du dividende brut, soit ${usd(2_000 * gapRate, "fr")} pour ${usd(2_000, "fr")} de dividendes, et ${usd(2_000 * gapRate * 3, "fr")} sur trois ans. Les erreurs qui invalident le formulaire sont peu nombreuses et se contrôlent en dix minutes. Notre forfait de préparation coûte ${eur(FIXED.w8ben, "fr")} pour une personne physique (${eur(FIXED.w8benE, "fr")} pour une entité, W-8BEN-E) ; il ne se justifie que si l'écart annuel dépasse ce prix ou si vous ne voulez pas courir le risque d'une erreur. Si le formulaire a été signé en ${SIGNED_YEAR}, il expire le 31 décembre ${EXPIRY_YEAR}.`,
  },
  {
    type: "p",
    text: `Vous avez signé un W-8BEN, vous êtes persuadé d'être en règle, et pourtant le dernier dividende de votre action américaine est arrivé amputé de ${pct(us.statutoryRate, "fr")}. Ou bien vous venez de recevoir un courriel de votre courtier qui vous demande de « mettre à jour votre certificat fiscal » avant la fin de l'année, sans plus d'explication. Vous craignez deux choses : une erreur que vous ne voyez pas, et une perte que personne ne vous a chiffrée. Cette inquiétude est fondée. Un W-8BEN ne produit aucun message d'erreur : s'il est inutilisable, le seul signal est une retenue trop élevée, constatée des mois plus tard.`,
  },
  {
    type: "p",
    text: `Prenons un cas illustratif, composé pour les besoins de cet article. Claire, résidente fiscale française, perçoit environ ${usd(2_000, "fr")} de dividendes américains par an depuis 2023 sur un compte-titres ouvert à l'étranger. Elle a signé un W-8BEN à l'ouverture, en ${SIGNED_YEAR}. Elle n'y a plus repensé. Le formulaire expire le 31 décembre ${EXPIRY_YEAR} : si rien n'est fait, ses dividendes de 2027 subiront ${pct(us.statutoryRate, "fr")}, soit ${usd(2_000 * gapRate, "fr")} perdus sur l'année, sans qu'aucun message ne l'ait prévenue. Cet article chiffre ce type de perte, liste les erreurs qui la provoquent et vous dit quand il est inutile de payer quelqu'un.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce que cet article ne répète pas`,
    text: `Le remplissage pas à pas figure dans notre [mode d'emploi du W-8BEN](${a("fr", "guide")}), le choix entre W-8BEN, W-8BEN-E et W-9 dans le [comparatif des trois formulaires](${a("fr", "whichForm")}), le calendrier de renouvellement dans l'[article sur l'échéance de fin ${EXPIRY_YEAR}](${a("fr", "expiry")}) et le choix d'un prestataire dans le [guide d'achat du service W-8BEN](${a("fr", "buying")}). Ici, l'angle est le coût de l'erreur.`,
  },

  { type: "h2", text: `Quelles erreurs rendent un W-8BEN invalide ou inopérant ?` },
  {
    type: "p",
    text: `Les instructions officielles de l'IRS (révision d'octobre 2021, consultées le ${CHECK_DATE}) définissent ce qu'un formulaire doit contenir. Le tableau suivant reprend les points qui, d'après ces instructions, font échouer un formulaire ou le rendent contestable. Il paraphrase les règles ; la dernière colonne précise ce qui relève du texte officiel et ce qui relève de la pratique des établissements, que nous ne pouvons pas garantir.`,
  },
  {
    type: "table",
    caption: `Erreurs fréquentes, ligne par ligne. Source : instructions IRS du formulaire W-8BEN, Rev. 10/2021, consultées le ${CHECK_DATE}.`,
    headers: [`Ligne`, `Erreur`, `Pourquoi c'est un problème`, `Statut de l'information`],
    rows: [
      [`Partie III`, `Formulaire non signé ou non daté`, `Il doit être signé et daté par le bénéficiaire effectif ou par un mandataire muni d'une procuration régulière, qui coche alors la case de sa qualité.`, `Règle IRS`],
      [`Partie III`, `Nom tapé à la place d'une signature`, `Saisir son nom n'est pas une signature électronique. L'établissement doit pouvoir démontrer qu'une personne autorisée a signé (horodatage, mention).`, `Règle IRS`],
      [`Ligne 3`, `Boîte postale ou adresse d'une institution financière`, `Il faut l'adresse de résidence permanente. Une boîte postale, l'adresse d'un établissement financier ou une adresse de simple courrier sont exclues. La ligne 4 sert à l'adresse postale distincte.`, `Règle IRS ; pour « c/o », à vérifier auprès de l'établissement`],
      [`Ligne 6a / 6b`, `Numéro fiscal étranger absent sans case 6b`, `Selon la situation (compte auprès d'un bureau américain d'une institution financière, revenus déclarés sur formulaire 1042-S), il est exigé, sauf exceptions. Votre établissement peut rejeter le formulaire.`, `Règle IRS ; application selon l'établissement`],
      [`Ligne 8`, `Date de naissance au format jour/mois/année`, `Le format demandé est MM-JJ-AAAA. Une date écrite 03-07-1980 pour le 3 juillet sera lue comme le 7 mars et crée une incohérence avec vos pièces d'identité.`, `Format IRS ; conséquence pratique, à vérifier`],
      [`Ligne 9`, `Pays de résidence au sens de la convention non renseigné ou différent de l'adresse`, `C'est la ligne qui fonde la demande du taux conventionnel. Sans elle, ou avec un pays incohérent avec la ligne 3, l'établissement n'a aucun motif d'appliquer ${pct(usTreaty, "fr")}.`, `Règle IRS`],
      [`Ligne 10`, `Rempli sans nécessité`, `Elle ne sert que si la demande repose sur des conditions au-delà de la ligne 9 (par exemple certains bénéfices d'entreprise ou statuts d'étudiant). Pour des dividendes de portefeuille, la laisser vide est le cas courant ; la remplir à tort rend le dossier illisible.`, `Règle IRS ; cas courant, à vérifier pour votre situation`],
      [`Ligne 2`, `Nationalité confondue avec la résidence`, `La ligne 2 vise la citoyenneté, la résidence fiscale est à la ligne 9. Un citoyen américain ne doit pas utiliser ce formulaire (W-9).`, `Règle IRS`],
      [`Tout le formulaire`, `Changement de situation non signalé`, `Après un changement qui rend le formulaire inexact, vous devez prévenir l'établissement sous ${CHANGE_NOTICE_DAYS} jours et fournir un nouveau formulaire. Un déménagement vers les États-Unis en est un ; un déménagement dans un autre pays étranger n'en est pas toujours un, notamment si vous quittez le pays de la convention revendiquée.`, `Règle IRS`],
    ],
  },
  {
    type: "p",
    text: `Deux points ne figurent pas dans les instructions que nous avons lues : la façon dont chaque établissement traite un formulaire défectueux, et le délai dans lequel il vous le signale. Certains écrivent, d'autres acceptent en silence un formulaire incomplet puis retiennent ${pct(us.statutoryRate, "fr")} sans prévenir. Ce comportement relève de leur organisation interne : à vérifier auprès de votre établissement. Le principe, en revanche, est écrit : si le formulaire demandé n'est pas fourni, l'agent payeur peut devoir retenir au taux plein.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Exemple illustratif : l'erreur sur la ligne 3`,
    text: `Thomas, résident fiscal français composé pour cet exemple, indique son adresse de domiciliation commerciale en ligne 3, parce qu'elle figure sur son avis d'impôt. L'établissement ne rejette pas le formulaire, mais ne l'enregistre pas non plus : ses dividendes de ${usd(5_000, "fr")} par an subissent ${pct(us.statutoryRate, "fr")}. Après trois ans, l'écart représente ${usd(5_000 * gapRate * 3, "fr")}, à comparer au quart d'heure qu'aurait pris la vérification. Hypothèse, non cas réel.`,
  },

  { type: "h2", text: `Combien coûte un W-8BEN absent ou expiré sur 1, 3 et 5 ans ?` },
  {
    type: "p",
    text: `Le calcul est simple : retenue à ${pct(us.statutoryRate, "fr")} moins retenue conventionnelle à ${pct(usTreaty, "fr")}, soit ${pct(gapRate, "fr")} du dividende brut chaque année. Le tableau l'applique à quatre niveaux de dividendes, avec un euro assimilé à un dollar par simplification. Les montants sont des hypothèses, pas la situation de qui que ce soit.`,
  },
  {
    type: "table",
    caption: `Surcoût de retenue (${pct(gapRate, "fr")}) pour un résident fiscal français sans certificat utilisable. Taux : base de données FiscalPlace, indicatifs. Dernière colonne : la part des cinq ans qui dépasse en principe le délai de réclamation de ${us.sol.years} ans (règle générale, calcul exact à vérifier).`,
    headers: [`Dividendes bruts par an`, `Perte sur 1 an`, `Perte sur 3 ans`, `Perte sur 5 ans`, `Dont au-delà de ${us.sol.years} ans`],
    rows: costRows("fr"),
  },
  {
    type: "p",
    text: `Deux lectures s'imposent. D'abord, la perte croît linéairement avec les années sans certificat : un dossier ignoré cinq ans coûte cinq fois ce qu'il coûte au bout d'un an. Ensuite, les dernières années de la colonne de droite sont les plus exposées : la réclamation auprès de l'IRS est enfermée, en règle générale, dans ${us.sol.years} ans à compter du prélèvement, et la dernière colonne chiffre ce qui peut devenir irrécupérable. Notre article sur le [coût de ne rien faire](${a("fr", "doingNothing")}) détaille ce mécanisme, et celui sur les [délais dépassés](${a("fr", "missed")}) explique ce qui reste possible quand la fenêtre est fermée.`,
  },
  {
    type: "p",
    text: `Rapportons ces chiffres au prix de la prévention. Le forfait à ${eur(FIXED.w8ben, "fr")} est amorti dès que votre écart annuel le dépasse, c'est-à-dire à partir d'environ ${usd(breakEvenIndividual, "fr")} de dividendes américains bruts par an, au taux de ${pct(gapRate, "fr")}. En dessous de ce niveau, le formulaire gratuit de l'IRS, rempli avec soin, suffit. Au-dessus, le forfait coûte moins qu'une seule année d'erreur ; il ne vous protège toutefois pas mieux qu'un formulaire correct rempli par vous.`,
  },
  {
    type: "p",
    text: `Un dernier élément pèse sur le chiffrage : le W-8BEN agit pour l'avenir. Il ne corrige pas les retenues déjà prélevées. Pour comprendre la différence entre ce qui s'évite à la source et ce qui se récupère après coup, voyez notre comparatif [réduction à la source ou remboursement](${a("fr", "relief")}).`,
  },

  { type: "h2", text: `Pourquoi la fin ${EXPIRY_YEAR} est-elle un piège pour les formulaires signés en ${SIGNED_YEAR} ?` },
  {
    type: "p",
    text: `La règle de l'IRS est claire : un W-8BEN reste valable de la date de signature jusqu'au dernier jour de la troisième année civile qui suit. Les exemples officiels l'illustrent : un formulaire signé le 30 septembre 2015 est valable jusqu'au 31 décembre 2018. Appliquée à ${SIGNED_YEAR}, la règle donne ${SIGNED_YEAR + 1}, ${SIGNED_YEAR + 2} et ${EXPIRY_YEAR} : un formulaire signé à n'importe quelle date de ${SIGNED_YEAR} expire le 31 décembre ${EXPIRY_YEAR}, que vous l'ayez signé en janvier ou en décembre. Nous sommes le 22 décembre ${EXPIRY_YEAR} : il reste neuf jours.`,
  },
  {
    type: "p",
    text: `Une nuance existe : certains formulaires, dans des conditions fixées par la réglementation américaine, restent valables sans limite de durée tant que rien ne change. Cela concerne des situations particulières que les instructions renvoient aux textes réglementaires. Un particulier qui a signé un W-8BEN pour percevoir des dividendes de portefeuille ne doit pas compter sur cette exception, sauf confirmation écrite de son établissement : à vérifier.`,
  },
  {
    type: "table",
    caption: `Date d'expiration selon l'année de signature (règle des trois années civiles suivantes, IRS).`,
    headers: [`Année de signature`, `Dernier jour de validité`, `Premier dividende au taux plein si rien n'est fait`],
    rows: [SIGNED_YEAR, SIGNED_YEAR + 1, SIGNED_YEAR + 2, SIGNED_YEAR + 3].map((y) => [
      String(y),
      `31/12/${y + VALIDITY_YEARS}`,
      `1er janvier ${y + VALIDITY_YEARS + 1}`,
    ]),
  },
  {
    type: "p",
    text: `Le piège tient à ce que rien ne bascule le 31 décembre : c'est le premier dividende versé en janvier, février ou mars qui sort au taux plein, parfois des semaines après. Beaucoup d'investisseurs le découvrent au relevé annuel. Les actions américaines qui versent des dividendes trimestriels exposent à quatre versements au taux plein dès la première année. Pour le calendrier détaillé, consultez l'[article sur l'échéance du 31 décembre ${EXPIRY_YEAR}](${a("fr", "expiry")}) et celui sur les [délais de réclamation de fin d'année](${a("fr", "yearEnd")}).`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Signer en décembre ou en janvier ?`,
    text: `Un nouveau formulaire signé avant la fin de l'année court jusqu'au 31 décembre ${EXPIRY_YEAR + 3}. Le même formulaire signé le 2 janvier ${EXPIRY_YEAR + 1} court jusqu'au 31 décembre ${EXPIRY_YEAR + 4}, soit un an de plus, mais votre ancien formulaire aura alors expiré et rien ne couvre l'intervalle si un dividende tombe entre-temps. La sécurité prime : signez avant l'expiration, et vérifiez auprès de votre courtier quel formulaire il enregistre.`,
  },

  { type: "h2", text: `W-8BEN ou W-8BEN-E : que coûte l'erreur de formulaire pour une SCI ou une holding ?` },
  {
    type: "p",
    text: `Le W-8BEN concerne les personnes physiques. Une société, une SCI ou une holding qui détient des actions américaines relève en principe du W-8BEN-E, bien plus long. Les instructions de l'IRS distinguent plusieurs statuts (classification au sens du droit fiscal américain en ligne 4, statut au titre du chapitre 4 en ligne 5), prévoient un numéro d'identification fiscal étranger en ligne 9b et, pour réclamer la convention, une attestation en ligne 14 portant notamment sur les clauses de limitation des avantages. L'entité doit cocher le test qui figure réellement dans la convention concernée ; la convention applicable doit être vérifiée.`,
  },
  {
    type: "p",
    text: `Le cas des sociétés translucides ou transparentes est délicat. Les instructions précisent que certaines entités transparentes ne remettent pas ce formulaire elles-mêmes : c'est leur propriétaire qui le fait, avec des exceptions pour les entités dites hybrides, qui peuvent revendiquer la convention en leur nom. Savoir si une SCI soumise à l'impôt sur le revenu entre dans l'une ou l'autre catégorie dépend de sa classification au regard du droit américain et de la convention : nous ne pouvons pas le trancher ici, et la section détaillée sur les entités hybrides n'a pas été relue pour cet article. À faire confirmer par votre courtier et, pour une situation complexe, par un conseil fiscal habilité.`,
  },
  {
    type: "table",
    caption: `Pour une entité sans certificat utilisable, surcoût annuel et sur trois ans au taux de ${pct(gapRate, "fr")}, rapporté au forfait W-8BEN-E à ${eur(FIXED.w8benE, "fr")}. Hypothèses illustratives ; dernière colonne : forfait en pourcentage de l'écart sur trois ans.`,
    headers: [`Dividendes bruts par an`, `Perte sur 1 an`, `Perte sur 3 ans`, `Forfait / perte sur 3 ans`],
    rows: entityRows("fr"),
  },
  {
    type: "p",
    text: `Le seuil de rentabilité d'un an de forfait est d'environ ${usd(breakEvenEntity, "fr")} de dividendes américains bruts par an. Le tableau montre aussi que, pour une entité, la question n'est pas le prix du formulaire mais son exactitude : un W-8BEN-E mal classé ou sans l'attestation de limitation des avantages n'ouvre pas le taux conventionnel. Les [prix de notre grille](${href("fr", "pricing")}) restent publics, et le [service W-8BEN / W-8BEN-E](${href("fr", "serviceW8ben")}) prépare le formulaire ; il ne qualifie pas votre structure, et nous ne sommes pas un conseil fiscal réglementé.`,
  },

  { type: "h2", text: `Combien de temps pour que le courtier prenne en compte le formulaire ?` },
  {
    type: "p",
    text: `Aucun délai n'est fixé par l'IRS pour votre établissement. Le délai dépend de chacun : de quelques jours à plusieurs semaines, selon qu'il traite le formulaire en ligne ou à la main, à vérifier auprès de lui. Ce qui compte, c'est la date de référence : le taux conventionnel s'applique aux dividendes versés après l'enregistrement du formulaire, pas à ceux qui tombent entre la signature et l'enregistrement. Notre forfait prépare le formulaire en un délai court, mais la prise en compte reste hors de notre contrôle.`,
  },
  {
    type: "ul",
    items: [
      `**Avant le détachement du dividende.** Demandez à votre courtier la date limite pour que le formulaire s'applique au prochain versement.`,
      `**Demandez une confirmation écrite** de l'enregistrement : un message dans l'espace client suffit souvent.`,
      `**Vérifiez le relevé** du premier dividende suivant : retenue de ${pct(usTreaty, "fr")}, et non de ${pct(us.statutoryRate, "fr")}.`,
    ],
  },
  {
    type: "p",
    text: `Pour comparer le traitement par établissement, voyez notre [comparatif du traitement fiscal par courtier](${a("fr", "brokers")}).`,
  },

  { type: "h2", text: `Que faire si une année a déjà été prélevée à ${pct(us.statutoryRate, "fr")} ?` },
  {
    type: "p",
    text: `Le nouveau formulaire ne répare pas le passé. D'abord, demandez à votre courtier s'il peut régulariser les versements récents lui-même : il n'y est pas tenu, mais certains le font pour l'année en cours. À défaut, la voie est une demande de remboursement auprès de l'IRS, qui dépend de la date de prélèvement et de la déclaration américaine à déposer (pour les États-Unis, le formulaire ${us.refundForm.fr}). Le délai de réclamation est en règle générale de ${us.sol.years} ans ; il dépend du calcul exact. Les pièces habituelles sont le formulaire valide, les relevés de dividendes et un certificat de résidence fiscale ; un ITIN est parfois nécessaire.`,
  },
  {
    type: "p",
    text: `Notre [service de récupération](${href("fr", "serviceRecovery")}) fonctionne au succès ; la grille et des exemples sont dans l'article sur le [coût d'une récupération](${a("fr", "recoveryCost")}). Le [simulateur de remboursement](${href("fr", "simulator")}) estime ce qui reste récupérable et le [calculateur de délais](${href("fr", "solCalculator")}) indique la date limite par versement. Pour les États-Unis en particulier, la [fiche pays](${countryHref("fr", us.slug.fr)}) résume les règles.`,
  },

  { type: "h2", text: `Quand ne faut-il surtout pas acheter ce service ?` },
  {
    type: "ul",
    items: [
      `**Votre courtier intègre le formulaire à l'ouverture** et vous avez simplement répondu aux questions : votre certificat existe déjà. Relevez sa date d'expiration et notez-la.`,
      `**Vos dividendes américains sont inférieurs à environ ${usd(breakEvenIndividual, "fr")} par an** : l'écart annuel ne couvre pas le forfait.`,
      `**Vous avez un seul courtier, la situation est simple** et vous avez une heure devant vous : le [mode d'emploi](${a("fr", "guide")}) suffit.`,
      `**Votre banque est intermédiaire qualifié** et applique ${pct(usTreaty, "fr")} sans formulaire de votre part : vérifiez le relevé.`,
      `**Votre problème est ancien** : le formulaire n'y change rien. Passez par le simulateur de remboursement.`,
    ],
  },
  {
    type: "p",
    text: `Pour décider entre le faire seul, passer par votre courtier ou payer un service, reportez-vous au [guide d'achat du service W-8BEN](${a("fr", "buying")}).`,
  },

  { type: "h2", text: `Vos questions sur les erreurs de W-8BEN` },
  {
    type: "faq",
    items: [
      {
        question: `Un W-8BEN peut-il être refusé après signature ?`,
        answer: `Oui, c'est l'établissement qui décide. Il peut demander des corrections ou un autre format. Aucun prestataire ne peut garantir l'acceptation.`,
      },
      {
        question: `Faut-il envoyer le W-8BEN à l'IRS ?`,
        answer: `Non. Le formulaire se remet à l'établissement qui vous verse les revenus. Toute offre de « dépôt auprès de l'IRS » décrit une démarche qui n'existe pas pour ce formulaire.`,
      },
      {
        question: `Mon W-8BEN signé en ${SIGNED_YEAR} est-il encore valable en 2027 ?`,
        answer: `En règle générale non : il expire le 31 décembre ${EXPIRY_YEAR}. Sauf exception réglementaire que votre établissement vous confirmerait par écrit, signez un nouveau formulaire avant cette date.`,
      },
      {
        question: `Combien perd-on sur ${usd(2_000, "fr")} de dividendes par an sans certificat ?`,
        answer: `${usd(2_000 * gapRate, "fr")} par an, soit ${usd(2_000 * gapRate * 3, "fr")} sur trois ans et ${usd(2_000 * gapRate * 5, "fr")} sur cinq, au taux de ${pct(gapRate, "fr")} d'écart. Hypothèse illustrative.`,
      },
      {
        question: `Puis-je récupérer la retenue de l'année passée ?`,
        answer: `Parfois. Selon la date, une demande de remboursement est possible en règle générale dans un délai de ${us.sol.years} ans. Le simulateur donne un ordre de grandeur.`,
      },
      {
        question: `Dois-je prévenir mon courtier si je déménage ?`,
        answer: `Oui, sous ${CHANGE_NOTICE_DAYS} jours, si le changement rend le formulaire inexact. Un déménagement aux États-Unis en est un ; ailleurs, cela dépend, et la sortie du pays de la convention revendiquée en est un.`,
      },
      {
        question: `Une SCI peut-elle utiliser le W-8BEN ?`,
        answer: `En principe non : une entité relève du W-8BEN-E, sauf cas d'entité transparente où l'associé remet son propre formulaire. À confirmer avec votre courtier.`,
      },
      {
        question: `Le forfait garantit-il le taux de ${pct(usTreaty, "fr")} ?`,
        answer: `Non. Nous préparons un formulaire correct ; c'est l'établissement qui l'accepte et l'applique. Aucun prestataire ne peut le promettre.`,
      },
    ],
  },

  { type: "h2", text: `Ce qu'il faut retenir sur le coût d'un W-8BEN défaillant` },
  {
    type: "ul",
    items: [
      `**Récapitulatif.** Un formulaire invalide, absent ou expiré fait retenir ${pct(us.statutoryRate, "fr")} au lieu de ${pct(usTreaty, "fr")}, soit ${pct(gapRate, "fr")} du dividende brut perdu chaque année, ${usd(2_000 * gapRate * 3, "fr")} sur trois ans pour ${usd(2_000, "fr")} annuels.`,
      `**Réponse claire.** Contrôlez la signature et la date, l'adresse de la ligne 3, le numéro fiscal des lignes 6a/6b, le pays de la ligne 9 et l'échéance. Si votre formulaire date de ${SIGNED_YEAR}, remplacez-le avant le 31 décembre ${EXPIRY_YEAR}. Payer ${eur(FIXED.w8ben, "fr")} n'a de sens qu'au-delà d'environ ${usd(breakEvenIndividual, "fr")} de dividendes par an, ou si vous ne voulez pas gérer l'échéance vous-même.`,
      `**Risques et limites.** Nous ne contrôlons ni l'acceptation par votre établissement, ni son délai. Les exemples sont illustratifs ; certains points sont à vérifier (traitement des formulaires défectueux, adresses « c/o », entités hybrides, Partie XXX du W-8BEN-E). Nous ne fournissons pas de conseil fiscal personnalisé réglementé.`,
      `**Réassurance et prochaine étape.** Commencez par le vérificateur gratuit : il donne la date d'expiration et signale les incohérences visibles.`,
    ],
  },
  {
    type: "p",
    text: `Sources : IRS, [formulaire W-8BEN](${IRS_W8BEN_URL}), [instructions du W-8BEN](${IRS_W8BEN_INSTR_URL}) et [instructions du W-8BEN-E](${IRS_W8BENE_INSTR_URL}) (Rev. 10/2021), consultés le ${CHECK_DATE}. La page du W-8BEN-E n'a été lue que partiellement.`,
  },
  {
    type: "cta",
    routeKey: "w8benChecker",
    label: `Vérifier mon W-8BEN gratuitement`,
    note: `Date d'expiration et incohérences visibles, sans achat.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `What an invalid W-8BEN costs`,
    text: `To your broker, an invalid or expired W-8BEN is the same as no W-8BEN: it withholds ${pct(us.statutoryRate, "en")} instead of ${pct(usTreaty, "en")} on your US dividends. Every year without a usable certificate therefore costs ${pct(gapRate, "en")} of the gross dividend: ${usd(2_000 * gapRate, "en")} on ${usd(2_000, "en")} of dividends, ${usd(2_000 * gapRate * 3, "en")} over three years. The errors that invalidate the form are few and can be checked in ten minutes. Our preparation fee is ${eur(FIXED.w8ben, "en")} for an individual (${eur(FIXED.w8benE, "en")} for an entity, W-8BEN-E); it only pays off if the yearly gap exceeds that price or if you do not want to risk a mistake. A form signed in ${SIGNED_YEAR} expires on 31 December ${EXPIRY_YEAR}.`,
  },
  {
    type: "p",
    text: `You signed a W-8BEN, you assume you are covered, and yet the latest dividend on your US shares arrived ${pct(us.statutoryRate, "en")} lighter. Or your broker has just emailed you to "update your tax certificate" before year-end, with no explanation. You worry about two things: a mistake you cannot see, and a loss nobody has put a figure on. The worry is justified. A W-8BEN never raises an error message: if it is unusable, the only signal is a withholding rate that is too high, noticed months later.`,
  },
  {
    type: "p",
    text: `Consider an illustrative case, composed for this article. Claire, a French tax resident, has received around ${usd(2_000, "en")} of US dividends a year since ${SIGNED_YEAR} on a brokerage account opened abroad. She signed a W-8BEN when she opened it, in ${SIGNED_YEAR}, and has not thought about it since. The form expires on 31 December ${EXPIRY_YEAR}: if nothing is done, her 2027 dividends will be taxed at ${pct(us.statutoryRate, "en")}, a loss of ${usd(2_000 * gapRate, "en")} for the year, without any message to warn her. This article prices that kind of loss, lists the mistakes that cause it and tells you when paying someone is pointless.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `What this article does not repeat`,
    text: `The step-by-step walkthrough is in our [W-8BEN explainer](${a("en", "guide")}), the choice between W-8BEN, W-8BEN-E and W-9 in the [three-form comparison](${a("en", "whichForm")}), the renewal calendar in the [article on the end-${EXPIRY_YEAR} expiry](${a("en", "expiry")}) and how to pick a provider in the [W-8BEN service buying guide](${a("en", "buying")}). Here the angle is the cost of the mistake.`,
  },

  { type: "h2", text: `Which mistakes make a W-8BEN invalid or ineffective?` },
  {
    type: "p",
    text: `The IRS instructions (October 2021 revision, consulted on ${CHECK_DATE}) set out what the form must contain. The table below takes the points that, according to those instructions, make a form fail or open it to challenge. It paraphrases the rules; the last column says which part is official text and which is institutional practice that we cannot guarantee.`,
  },
  {
    type: "table",
    caption: `Common mistakes, line by line. Source: IRS Instructions for Form W-8BEN, Rev. 10/2021, consulted on ${CHECK_DATE}.`,
    headers: [`Line`, `Mistake`, `Why it matters`, `Status of the information`],
    rows: [
      [`Part III`, `Form unsigned or undated`, `It must be signed and dated by the beneficial owner or by an agent holding a proper power of attorney, who ticks the box for the capacity in which they sign.`, `IRS rule`],
      [`Part III`, `Name typed instead of a signature`, `Typing your name is not a valid electronic signature. The institution must be able to show that an authorised person signed (timestamp, statement).`, `IRS rule`],
      [`Line 3`, `PO box or financial-institution address`, `The form needs your permanent residence address. A PO box, the address of a financial institution or a mailing-only address is not allowed. Line 4 is for a separate mailing address.`, `IRS rule; for "c/o", check with the institution`],
      [`Line 6a / 6b`, `Foreign tax ID missing and box 6b unticked`, `Depending on the case (an account at a US office of a financial institution, income reported on Form 1042-S), it is required, subject to exceptions. Your institution may reject the form.`, `IRS rule; application varies by institution`],
      [`Line 8`, `Date of birth in day/month/year order`, `The requested format is MM-DD-YYYY. A date written 03-07-1980 and read as 7 March instead of 3 July creates a mismatch with your ID.`, `IRS format; practical effect to be verified`],
      [`Line 9`, `Treaty country left blank or inconsistent with the address`, `This is the line that supports the treaty rate. Without it, or with a country that contradicts line 3, the institution has no reason to apply ${pct(usTreaty, "en")}.`, `IRS rule`],
      [`Line 10`, `Filled in without need`, `It is only for treaty claims that rest on conditions beyond line 9 (for example certain business profits or student status). For portfolio dividends, leaving it blank is the usual case; filling it wrongly muddies the file.`, `IRS rule; usual case, to be verified for your situation`],
      [`Line 2`, `Citizenship confused with residence`, `Line 2 is citizenship; tax residence is on line 9. A US citizen should not use this form (W-9).`, `IRS rule`],
      [`Whole form`, `Change of circumstances not reported`, `After a change that makes the form incorrect, you must notify the institution within ${CHANGE_NOTICE_DAYS} days and provide a new form. Moving to a US address is one; moving to another foreign country is not always one, in particular if you leave the treaty country you claim.`, `IRS rule`],
    ],
  },
  {
    type: "p",
    text: `Two points are not in the instructions we read: how each institution handles a defective form, and how quickly it tells you. Some write to you; others quietly accept an incomplete form and then withhold ${pct(us.statutoryRate, "en")} without warning. That depends on their internal procedures: to be verified with your institution. The principle, though, is written down: if the requested form is not provided, the paying agent may have to withhold at the full rate.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Illustrative example: the line 3 mistake`,
    text: `Thomas, a French tax resident composed for this example, enters his business domiciliation address on line 3 because it is the one on his tax notice. The institution does not reject the form, but does not register it either: his ${usd(5_000, "en")} of yearly dividends are taxed at ${pct(us.statutoryRate, "en")}. After three years the gap is ${usd(5_000 * gapRate * 3, "en")}, against the quarter of an hour a check would have taken. Assumption, not a real case.`,
  },

  { type: "h2", text: `How much does a missing or expired W-8BEN cost over 1, 3 and 5 years?` },
  {
    type: "p",
    text: `The arithmetic is simple: ${pct(us.statutoryRate, "en")} statutory withholding minus ${pct(usTreaty, "en")} at the treaty rate, so ${pct(gapRate, "en")} of the gross dividend each year. The table applies it to four dividend levels, treating one euro as one dollar for simplicity. The amounts are assumptions, not anyone's actual situation.`,
  },
  {
    type: "table",
    caption: `Extra withholding (${pct(gapRate, "en")}) for a French tax resident with no usable certificate. Rates: FiscalPlace database, indicative. Last column: the part of the five years that normally falls beyond the ${us.sol.years}-year claim window (general rule, exact computation to be verified).`,
    headers: [`Gross dividends per year`, `Loss over 1 year`, `Loss over 3 years`, `Loss over 5 years`, `Of which beyond ${us.sol.years} years`],
    rows: costRows("en"),
  },
  {
    type: "p",
    text: `Two readings follow. First, the loss grows in a straight line with the years without a certificate: a file ignored for five years costs five times what it costs after one. Second, the earliest years in the right-hand column are the most exposed: a refund claim to the IRS is, as a general rule, locked within ${us.sol.years} years of the withholding, and the last column prices what may become unrecoverable. Our article on the [cost of doing nothing](${a("en", "doingNothing")}) details the mechanism, and the one on [missed deadlines](${a("en", "missed")}) explains what remains possible once the window has closed.`,
  },
  {
    type: "p",
    text: `Put these figures next to the price of prevention. The ${eur(FIXED.w8ben, "en")} fee pays for itself as soon as your yearly gap exceeds it, that is from roughly ${usd(breakEvenIndividual, "en")} of gross US dividends a year at a ${pct(gapRate, "en")} gap. Below that, the free IRS form, completed carefully, is enough. Above it, the fee costs less than a single year of error; it does not, however, protect you better than a correct form completed by you.`,
  },
  {
    type: "p",
    text: `One last point affects the pricing: the W-8BEN works for the future. It does not fix tax already withheld. To understand the difference between what is avoided at source and what is recovered afterwards, see our comparison [relief at source or refund](${a("en", "relief")}).`,
  },

  { type: "h2", text: `Why is the end of ${EXPIRY_YEAR} a trap for forms signed in ${SIGNED_YEAR}?` },
  {
    type: "p",
    text: `The IRS rule is clear: a W-8BEN stays valid from the date of signature through the last day of the third succeeding calendar year. The official example shows it: a form signed on 30 September 2015 is valid through 31 December 2018. Applied to ${SIGNED_YEAR}, the rule gives ${SIGNED_YEAR + 1}, ${SIGNED_YEAR + 2} and ${EXPIRY_YEAR}: a form signed on any date in ${SIGNED_YEAR} expires on 31 December ${EXPIRY_YEAR}, whether you signed it in January or in December. Today is 22 December ${EXPIRY_YEAR}: nine days remain.`,
  },
  {
    type: "p",
    text: `One nuance exists: some forms, under conditions set in US regulations, remain valid indefinitely as long as nothing changes. The instructions point to the regulations for those situations. An individual who signed a W-8BEN to receive portfolio dividends should not count on that exception unless the institution confirms it in writing: to be verified.`,
  },
  {
    type: "table",
    caption: `Expiry date by year of signature (three succeeding calendar years rule, IRS).`,
    headers: [`Year signed`, `Last day of validity`, `First dividend at the full rate if nothing is done`],
    rows: [SIGNED_YEAR, SIGNED_YEAR + 1, SIGNED_YEAR + 2, SIGNED_YEAR + 3].map((y) => [
      String(y),
      `31/12/${y + VALIDITY_YEARS}`,
      `1 January ${y + VALIDITY_YEARS + 1}`,
    ]),
  },
  {
    type: "p",
    text: `The trap is that nothing flips on 31 December: it is the first dividend paid in January, February or March that comes through at the full rate, sometimes weeks later. Many investors only find out from the annual statement. US shares that pay quarterly dividends expose you to four full-rate payments in the first year. For the detailed calendar, see the [article on the 31 December ${EXPIRY_YEAR} expiry](${a("en", "expiry")}) and the one on [year-end refund deadlines](${a("en", "yearEnd")}).`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Sign in December or in January?`,
    text: `A new form signed before year-end runs through 31 December ${EXPIRY_YEAR + 3}. The same form signed on 2 January ${EXPIRY_YEAR + 1} runs through 31 December ${EXPIRY_YEAR + 4}, one year longer, but your old form will have expired and nothing covers the gap if a dividend lands in between. Safety comes first: sign before expiry, and check with your broker which form it registers.`,
  },

  { type: "h2", text: `W-8BEN or W-8BEN-E: what does the wrong form cost a property company or holding?` },
  {
    type: "p",
    text: `The W-8BEN is for individuals. A company, a French SCI or a holding that owns US shares generally falls under the W-8BEN-E, which is much longer. The IRS instructions distinguish several statuses (classification under US tax rules on line 4, chapter 4 status on line 5), call for a foreign tax identifying number on line 9b and, to claim a treaty, a certification on line 14 that covers, among other things, limitation-on-benefits clauses. The entity must tick the test that actually appears in the relevant treaty; the applicable treaty has to be checked.`,
  },
  {
    type: "p",
    text: `Transparent entities are a delicate case. The instructions say that some transparent entities do not submit this form themselves: their owner does, with exceptions for so-called hybrid entities, which can claim a treaty in their own name. Whether an SCI taxed under the income-tax regime falls on one side or the other depends on its classification under US law and the treaty. We cannot settle it here, and the detailed hybrid-entity section was not re-read for this article. Have your broker confirm it and, for a complex structure, a qualified tax adviser.`,
  },
  {
    type: "table",
    caption: `For an entity with no usable certificate, extra withholding per year and over three years at ${pct(gapRate, "en")}, against the ${eur(FIXED.w8benE, "en")} W-8BEN-E fee. Illustrative assumptions; last column: the fee as a percentage of the three-year gap.`,
    headers: [`Gross dividends per year`, `Loss over 1 year`, `Loss over 3 years`, `Fee / 3-year loss`],
    rows: entityRows("en"),
  },
  {
    type: "p",
    text: `The one-year break-even for the fee is about ${usd(breakEvenEntity, "en")} of gross US dividends a year. The table also shows that, for an entity, the question is not the price of the form but its accuracy: a W-8BEN-E with the wrong classification, or without the limitation-on-benefits certification, does not unlock the treaty rate. Our [prices](${href("en", "pricing")}) stay public, and the [W-8BEN / W-8BEN-E service](${href("en", "serviceW8ben")}) prepares the form; it does not classify your structure, and we are not a regulated tax adviser.`,
  },

  { type: "h2", text: `How long before the broker takes the form into account?` },
  {
    type: "p",
    text: `The IRS sets no deadline for your institution. The timing depends on each one: from a few days to several weeks, depending on whether it processes forms online or by hand, to be verified with it. What matters is the reference date: the treaty rate applies to dividends paid after the form is registered, not to those paid between signature and registration. Our fee prepares the form quickly, but registration is outside our control.`,
  },
  {
    type: "ul",
    items: [
      `**Before the ex-dividend date.** Ask your broker for the cut-off date for the form to apply to the next payment.`,
      `**Ask for written confirmation** of registration: a message in your client area is often enough.`,
      `**Check the statement** for the next dividend: ${pct(usTreaty, "en")} withheld, not ${pct(us.statutoryRate, "en")}.`,
    ],
  },
  {
    type: "p",
    text: `To compare how institutions handle this, see our [comparison of broker tax handling](${a("en", "brokers")}).`,
  },

  { type: "h2", text: `What if a year has already been withheld at ${pct(us.statutoryRate, "en")}?` },
  {
    type: "p",
    text: `The new form does not repair the past. First, ask your broker whether it can correct recent payments itself: it is not obliged to, but some do for the current year. Failing that, the route is a refund claim to the IRS, which depends on the withholding date and on the US return to be filed (for the United States, form ${us.refundForm.en}). The claim window is, as a general rule, ${us.sol.years} years; the exact computation matters. The usual documents are the valid form, dividend statements and a certificate of tax residence; an ITIN is sometimes needed.`,
  },
  {
    type: "p",
    text: `Our [recovery service](${href("en", "serviceRecovery")}) is success-based; the grid and examples are in the article on the [cost of recovery](${a("en", "recoveryCost")}). The [refund simulator](${href("en", "simulator")}) estimates what is still recoverable and the [deadline calculator](${href("en", "solCalculator")}) gives the cut-off date per payment. For the United States in particular, the [country page](${countryHref("en", us.slug.en)}) summarises the rules.`,
  },

  { type: "h2", text: `When should you definitely not buy this service?` },
  {
    type: "ul",
    items: [
      `**Your broker builds the form into account opening** and you simply answered the questions: your certificate already exists. Find its expiry date and note it.`,
      `**Your US dividends are below about ${usd(breakEvenIndividual, "en")} a year**: the yearly gap does not cover the fee.`,
      `**You have a single broker, a simple situation** and an hour to spare: the [explainer](${a("en", "guide")}) is enough.`,
      `**Your bank is a qualified intermediary** and applies ${pct(usTreaty, "en")} without a form from you: check the statement.`,
      `**Your problem is old**: the form changes nothing about it. Go through the refund simulator.`,
    ],
  },
  {
    type: "p",
    text: `To decide between doing it yourself, using your broker or paying for a service, see the [W-8BEN service buying guide](${a("en", "buying")}).`,
  },

  { type: "h2", text: `Your questions about W-8BEN mistakes` },
  {
    type: "faq",
    items: [
      {
        question: `Can a W-8BEN be rejected after signing?`,
        answer: `Yes, the institution decides. It may ask for corrections or another format. No provider can guarantee acceptance.`,
      },
      {
        question: `Do I send the W-8BEN to the IRS?`,
        answer: `No. The form goes to the institution that pays you. Any offer to "file with the IRS" describes a step that does not exist for this form.`,
      },
      {
        question: `Is my W-8BEN signed in ${SIGNED_YEAR} still valid in 2027?`,
        answer: `As a general rule no: it expires on 31 December ${EXPIRY_YEAR}. Unless a regulatory exception applies that your institution confirms in writing, sign a new form before that date.`,
      },
      {
        question: `How much is lost on ${usd(2_000, "en")} of dividends a year with no certificate?`,
        answer: `${usd(2_000 * gapRate, "en")} a year, so ${usd(2_000 * gapRate * 3, "en")} over three years and ${usd(2_000 * gapRate * 5, "en")} over five, at a ${pct(gapRate, "en")} gap. Illustrative assumption.`,
      },
      {
        question: `Can I recover last year's withholding?`,
        answer: `Sometimes. Depending on the date, a refund claim is generally possible within ${us.sol.years} years. The simulator gives an order of magnitude.`,
      },
      {
        question: `Must I tell my broker if I move?`,
        answer: `Yes, within ${CHANGE_NOTICE_DAYS} days, if the change makes the form incorrect. Moving to the United States is one; elsewhere it depends, and leaving the treaty country you claim counts.`,
      },
      {
        question: `Can an SCI use the W-8BEN?`,
        answer: `In principle no: an entity uses the W-8BEN-E, except where a transparent entity's owner submits their own form. Confirm with your broker.`,
      },
      {
        question: `Does the fee guarantee the ${pct(usTreaty, "en")} rate?`,
        answer: `No. We prepare a correct form; the institution accepts and applies it. No provider can promise otherwise.`,
      },
    ],
  },

  { type: "h2", text: `What to remember about the cost of a faulty W-8BEN` },
  {
    type: "ul",
    items: [
      `**Recap.** An invalid, missing or expired form means ${pct(us.statutoryRate, "en")} withheld instead of ${pct(usTreaty, "en")}, so ${pct(gapRate, "en")} of the gross dividend lost each year, ${usd(2_000 * gapRate * 3, "en")} over three years on ${usd(2_000, "en")} a year.`,
      `**Clear answer.** Check the signature and date, the line 3 address, the tax ID on lines 6a/6b, the line 9 country and the expiry date. If your form dates from ${SIGNED_YEAR}, replace it before 31 December ${EXPIRY_YEAR}. Paying ${eur(FIXED.w8ben, "en")} only makes sense above about ${usd(breakEvenIndividual, "en")} of dividends a year, or if you do not want to manage the expiry yourself.`,
      `**Risks and limits.** We control neither your institution's acceptance nor its timing. The examples are illustrative; some points are to be verified (handling of defective forms, "c/o" addresses, hybrid entities, Part XXX of the W-8BEN-E). We do not provide regulated personalised tax advice.`,
      `**Reassurance and next step.** Start with the free checker: it gives the expiry date and flags visible inconsistencies.`,
    ],
  },
  {
    type: "p",
    text: `Sources: IRS, [Form W-8BEN](${IRS_W8BEN_URL}), [W-8BEN instructions](${IRS_W8BEN_INSTR_URL}) and [W-8BEN-E instructions](${IRS_W8BENE_INSTR_URL}) (Rev. 10/2021), consulted on 22 December 2026. The W-8BEN-E page was only partly read.`,
  },
  {
    type: "cta",
    routeKey: "w8benChecker",
    label: `Check my W-8BEN for free`,
    note: `Expiry date and visible inconsistencies, no purchase needed.`,
  },
];

export const w8benErrorsRealCost: Article = {
  id: "w8ben-errors-real-cost",
  slug: {
    fr: "w-8ben-invalide-erreurs-cout-reel",
    en: "invalid-w-8ben-errors-real-cost",
  },
  category: "problems",
  title: {
    fr: `W-8BEN invalide ou mal rempli : ce que l'erreur vous coûte réellement`,
    en: `Invalid or badly completed W-8BEN: what the mistake really costs you`,
  },
  description: {
    fr: `Erreurs ligne par ligne qui rendent un W-8BEN inutilisable, coût sur 1, 3 et 5 ans de dividendes américains, piège de l'expiration fin 2026 et cas des entités.`,
    en: `Line-by-line mistakes that make a W-8BEN unusable, the cost over 1, 3 and 5 years of US dividends, the end-2026 expiry trap and the case of entities.`,
  },
  updated: "2026-12-22",
  readingMinutes: 15,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["US"],
};
