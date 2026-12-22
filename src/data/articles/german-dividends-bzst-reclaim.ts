import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref } from "@/lib/routes";
import { getCountryById, recoveryGap, treatyRateFor } from "@/data/countries";
import { PRICING, computeCommission } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS / COST — German dividends: 26.375% withheld, 15% owed by a French
 * resident. Rates come from @/data/countries and fees from @/config/pricing;
 * nothing is restated by hand. Procedural details (BZSt portal, documents) are
 * worded cautiously: check the BZSt pages before filing.
 */

const de = getCountryById("DE")!;
const eur = (n: number, l: Locale) => formatCurrency(n, l, "EUR", 0);
const eur2 = (n: number, l: Locale) => formatCurrency(n, l, "EUR", 2);
const pct = (r: number, l: Locale) => formatPercent(r, l, 3);

const treaty = treatyRateFor(de, "FR");
const gap = recoveryGap(de, "FR");

/* Worked example: 1,000 EUR gross German dividend. */
const GROSS = 1_000;
const withheld = GROSS * de.statutoryRate;
const owed = GROSS * treaty;
const back = GROSS * gap;

/* Worked example: four years of German dividends, 6,000 EUR gross per year. */
const YEARLY = 6_000;
const YEARS = 4;
const totalBack = YEARLY * YEARS * gap;
const fee = computeCommission(totalBack);

const SLUG = {
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  diy: { fr: "faire-soi-meme-vs-deleguer-remboursement", en: "diy-vs-delegating-your-refund-claim" },
  sol: { fr: "classement-delais-prescription-par-pays", en: "statute-of-limitations-ranking-by-country" },
  cert: { fr: "certificat-residence-fiscale-formulaire-5000", en: "tax-residence-certificate-form-5000" },
  reject: { fr: "7-raisons-rejet-demande-remboursement", en: "7-reasons-withholding-refund-claims-get-rejected" },
  deadline: {
    fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
    en: "foreign-dividends-refund-deadlines-31-december-2026",
  },
  relief: {
    fr: "reduction-a-la-source-ou-remboursement-dividendes-etrangers",
    en: "relief-at-source-vs-refund-foreign-dividends",
  },
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `Sur un dividende allemand, votre courtier retient en général ${pct(de.statutoryRate, "fr")}. La convention franco-allemande ne vous en laisse devoir que ${pct(treaty, "fr")} : les ${pct(gap, "fr")} de différence peuvent être demandés au fisc allemand (BZSt) pendant ${de.sol.years} ans à compter de la fin de l'année du versement. Il faut un dossier documenté, de la patience (souvent plus d'un an) et un montant qui justifie l'effort. En dessous d'un certain seuil, le faire soi-même est la bonne décision ; au-dessus, déléguer à un prestataire rémunéré au succès coûte moins cher que de laisser l'argent en Allemagne.`,
  },
  {
    type: "p",
    text: `Vous détenez Allianz, SAP, Siemens, Mercedes-Benz ou BASF, directement ou à travers un compte-titres. Vous avez vu passer les dividendes, vous avez vu la retenue allemande sur l'avis d'opéré, et vous vous êtes dit que c'était le prix à payer pour investir à l'étranger. Pour une partie de la somme, ce n'est pas le cas : une fraction de cette retenue est un trop-perçu que la convention fiscale vous autorise à réclamer.`,
  },
  {
    type: "p",
    text: `Cet article répond à une question précise : combien pouvez-vous récupérer sur vos dividendes allemands, à quelles conditions, en combien de temps et pour quel coût ? Nous détaillons aussi les cas où cela ne vaut pas la peine, parce qu'un article qui ne dit pas cela ne sert pas le lecteur. Les chiffres viennent de notre base de données pays, relue le ${de.lastReviewed}. Ils sont indicatifs et ne remplacent ni les pages officielles du BZSt ni l'avis d'un professionnel pour votre situation.`,
  },

  { type: "h2", text: `Combien l'Allemagne retient-elle sur vos dividendes, et combien devez-vous vraiment ?` },
  {
    type: "p",
    text: `Le taux de ${pct(de.statutoryRate, "fr")} n'est pas arbitraire : il combine l'impôt de 25 % sur les revenus de capitaux et la contribution de solidarité de 5,5 % calculée sur cet impôt. C'est le taux appliqué par défaut aux non-résidents, et c'est donc celui que votre établissement allemand ou votre courtier retient à la source.`,
  },
  {
    type: "p",
    text: `La convention fiscale entre la France et l'Allemagne limite l'imposition des dividendes dans l'État de la source à ${pct(treaty, "fr")} pour un particulier français détenant des titres de portefeuille. La différence, ${pct(gap, "fr")} du dividende brut, est ce que l'on appelle le trop-perçu. Concrètement, pour 1 000 € de dividende brut :`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Retenue allemande (${pct(de.statutoryRate, "fr")})`,
    withheldAmount: eur2(withheld, "fr"),
    owedLabel: `Montant dû selon la convention (${pct(treaty, "fr")})`,
    owedAmount: eur2(owed, "fr"),
    treatyRef: `Convention France-Allemagne`,
    recoverLabel: `Trop-perçu récupérable`,
    recoverAmount: eur2(back, "fr"),
    footnote: `Exemple illustratif sur un dividende brut de ${eur(GROSS, "fr")}. Les ${eur2(owed, "fr")} restants ne sont pas perdus : ils ouvrent droit en France à un crédit d'impôt prévu par la convention, dans les conditions de votre déclaration. Seul l'excédent de ${pct(gap, "fr")} ne peut pas être imputé en France.`,
  },
  {
    type: "p",
    text: `Un point que beaucoup de lecteurs ratent : les ${pct(treaty, "fr")} ne sont pas une perte non plus. L'impôt français sur le dividende est calculé sur le montant brut, et l'impôt étranger payé dans la limite du taux conventionnel s'impute dans les conditions prévues par la convention. Seul l'excédent, c'est-à-dire la part retenue au-delà de ${pct(treaty, "fr")}, reste « orphelin » : ni imputable en France, ni remboursé automatiquement. C'est lui qu'il faut aller chercher en Allemagne.`,
  },

  { type: "h2", text: `Pourquoi mon courtier ne l'a-t-il pas évité à la source ?` },
  {
    type: "p",
    text: `Parce que l'Allemagne, pour un particulier non résident passant par un intermédiaire étranger, applique le taux plein au moment du paiement et renvoie la correction à une procédure de remboursement a posteriori. Notre base de données classe d'ailleurs l'Allemagne comme un pays sans réduction à la source accessible au particulier. La plupart des courtiers en ligne appliquent donc ${pct(de.statutoryRate, "fr")} et ne vous proposent aucune démarche de récupération.`,
  },
  {
    type: "p",
    text: `Ce n'est pas une faute de votre courtier : son rôle est de retenir ce que le pays source exige. Mais c'est une situation où se taire coûte cher au client. Nous avons détaillé ce mécanisme dans [notre analyse de ce que votre courtier ne vous dit pas](${articleHref("fr", "retenue-a-la-source-ce-que-votre-courtier-ne-dit-pas")}) et dans [la comparaison entre réduction à la source et remboursement](${articleHref("fr", SLUG.relief.fr)}).`,
  },

  { type: "h2", text: `Quel délai pour réclamer, et que se passe-t-il si je le dépasse ?` },
  {
    type: "p",
    text: `Le délai est fixé par l'article 50c, paragraphe 3, de la loi allemande sur l'impôt sur le revenu (EStG) : ${de.sol.years} ans, décomptés à partir de la fin de l'année civile au cours de laquelle le dividende a été perçu. Le texte prévoit aussi que ce délai ne peut pas expirer avant un certain temps après le paiement de l'impôt, ni avant un délai plus long que fixerait la convention, ce qui ne joue en pratique que pour des cas marginaux. Un dividende versé en mai 2023 devient donc, sauf règle particulière, irrécupérable à la fin de 2027. Les dividendes de 2022 expirent à la fin de 2026, c'est-à-dire dans quelques jours à la date de cet article.`,
  },
  {
    type: "table",
    caption: `Échéances indicatives pour les dividendes allemands (règle des ${de.sol.years} ans, fin d'année civile)`,
    headers: [`Année de versement`, `Dernière échéance indicative`, `Situation au 21 décembre 2026`],
    rows: [
      [`2022`, `31 décembre 2026`, `À déposer sans attendre, la marge est nulle`],
      [`2023`, `31 décembre 2027`, `Il reste un an`],
      [`2024`, `31 décembre 2028`, `Il reste deux ans`],
      [`2025`, `31 décembre 2029`, `Il reste trois ans`],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `Un délai qui ne s'arrête pas pendant l'instruction`,
    text: `Le délai court jusqu'au dépôt du dossier, pas jusqu'à son traitement. Mais un dossier incomplet ou déposé la dernière semaine est un dossier fragile : si la pièce manquante demande plusieurs semaines (certificat de résidence), la date peut passer. Vérifiez sur le site du BZSt la règle applicable à vos versements. [Les échéances de fin d'année 2026](${articleHref("fr", SLUG.deadline.fr)}) et [notre classement des délais de prescription](${articleHref("fr", SLUG.sol.fr)}) précisent la situation pays par pays.`,
  },
  {
    type: "p",
    text: `Si le délai est dépassé, il n'existe en règle générale plus de recours. Nous l'expliquons sans détour dans [notre article sur la prescription dépassée](${articleHref("fr", "delai-de-prescription-depasse-que-faire")}).`,
  },

  { type: "h2", text: `Comment se déroule concrètement la demande au BZSt ?` },
  {
    type: "p",
    text: `L'administration compétente est le Bundeszentralamt für Steuern (BZSt), l'office fédéral central des impôts. Depuis le 1er janvier 2023, la demande de remboursement doit en principe lui être transmise par voie électronique, via son portail en ligne (article 50c, paragraphe 5, EStG). Le dépôt papier sur formulaire officiel n'est plus admis que si le BZSt l'autorise, sur demande, pour éviter une difficulté excessive. Les décisions sont elles aussi notifiées par le portail. Les étapes sont les suivantes, dans cet ordre.`,
  },
  {
    type: "ol",
    items: [
      `**Faire l'inventaire des dividendes allemands** perçus par année, tous comptes-titres confondus, en mettant à part le PEA et l'assurance-vie (voir plus bas). Un seul oubli, et c'est une année de trop-perçu qui reste sur la table.`,
      `**Obtenir l'attestation de retenue** : la loi allemande subordonne le remboursement à la production du certificat de retenue sur revenus de capitaux (Kapitalertragsteuerbescheinigung, souvent appelé « tax voucher ») émis par le dépositaire, ou à la transmission électronique de ses données au BZSt. Un simple avis d'opéré ne suffit généralement pas. C'est souvent l'étape la plus lente, car beaucoup de courtiers étrangers ne produisent ce certificat que sur demande, parfois contre des frais.`,
      `**Demander l'attestation de résidence fiscale** auprès de votre service des impôts. C'est une pièce clé et qui prend du temps ; [nous détaillons la démarche dans notre article sur le formulaire 5000](${articleHref("fr", SLUG.cert.fr)}). Le BZSt exige une résidence confirmée par l'administration française : vérifiez sur son portail quel modèle d'attestation il accepte avant de solliciter votre service des impôts, pour ne pas devoir y retourner.`,
      `**Vérifier la chaîne de détention** : selon l'intermédiaire, le BZSt peut demander de quoi établir que vous déteniez bien les actions à la date du paiement et que vous en êtes le bénéficiaire effectif. Quand vos titres passent par plusieurs dépositaires, gardez les relevés qui permettent de le reconstituer.`,
      `**Déposer la demande en ligne** sur le portail du BZSt, avec le mandat de représentation si un tiers agit pour vous.`,
      `**Suivre l'instruction.** Notre base indique des délais qui dépassent fréquemment douze mois. Prévoyez donc un horizon d'un an et demi entre le dépôt et l'argent sur votre compte, sans garantie de calendrier.`,
    ],
  },
  {
    type: "p",
    text: `Les pièces exactes et leur format évoluent. Nous les relisons régulièrement, mais la seule source qui fait foi est celle du BZSt : consultez-la avant tout dépôt. Si l'une des pièces ci-dessus vous paraît incertaine, c'est le signe qu'il faut un second avis avant d'envoyer le dossier.`,
  },

  { type: "h2", text: `Quels sont les motifs de rejet les plus fréquents ?` },
  {
    type: "p",
    text: `Un dossier allemand est rarement rejeté sur le fond (le taux conventionnel n'est pas contestable). Il l'est sur la forme. Les causes que nous retenons comme les plus fréquentes, d'après nos lectures et les échanges avec des praticiens :`,
  },
  {
    type: "ul",
    items: [
      `Attestation de résidence non visée par l'administration ou trop ancienne.`,
      `Chaîne de détention incomplète : l'intermédiaire qui détenait les titres à la date de paiement n'est pas clairement documenté.`,
      `Montants du justificatif incohérents avec ceux de la demande, souvent à cause d'un arrondi ou d'un taux de change.`,
      `Dossier déposé en toute fin de délai, sans marge pour répondre à une demande de complément.`,
      `Mandat de représentation absent lorsqu'un tiers dépose pour vous.`,
    ],
  },
  {
    type: "p",
    text: `[Nos sept motifs de rejet d'une demande de remboursement](${articleHref("fr", SLUG.reject.fr)}) détaillent ces cas et la manière de les éviter.`,
  },

  { type: "h2", text: `Combien coûte la récupération, et quand vaut-elle la peine ?` },
  {
    type: "p",
    text: `C'est la question qui décide. Récupérer ${pct(gap, "fr")} d'un dividende, c'est peu par ligne mais cela s'additionne sur quatre ans de versements. Prenons un portefeuille qui perçoit ${eur(YEARLY, "fr")} de dividendes allemands bruts par an, sur les ${YEARS} années encore ouvertes :`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Trop-perçu sur ${YEARS} ans (${eur(YEARLY * YEARS, "fr")} bruts)`,
    withheldAmount: eur2(totalBack, "fr"),
    owedLabel: `Commission au succès (barème dégressif)`,
    owedAmount: eur2(fee.fee, "fr"),
    treatyRef: `Taux effectif : ${pct(fee.effectiveRate, "fr")}`,
    recoverLabel: `Net perçu si le dossier aboutit`,
    recoverAmount: eur2(fee.net, "fr"),
    footnote: `Exemple illustratif. Commission au succès uniquement : ${eur(PRICING.floorFee, "fr")} minimum par dossier abouti, jamais facturée si rien n'est récupéré, plafonnée à ${eur(PRICING.capFee, "fr")}. Le trop-perçu est ici calculé sur ${pct(gap, "fr")} du brut.`,
  },
  {
    type: "table",
    caption: `Trois façons de procéder, comparées honnêtement`,
    headers: [`Option`, `Coût pour vous`, `Votre temps`, `Risque principal`, `Convient surtout à`],
    rows: [
      [`Ne rien faire`, `0 € de frais, mais le trop-perçu est perdu`, `Aucun`, `Perte définitive à l'échéance`, `Personne, sauf montants dérisoires`],
      [`Faire soi-même`, `Aucun frais de prestataire`, `Plusieurs heures par année de dividendes, plus l'attente du certificat`, `Rejet pour un défaut de forme`, `Petits portefeuilles, un seul pays, personnes à l'aise avec les démarches`],
      [`Déléguer au succès`, `Commission sur le montant récupéré uniquement`, `Quelques échanges et la signature du mandat`, `Commission si le dossier aboutit`, `Montants moyens ou élevés, plusieurs années, plusieurs pays`],
    ],
  },
  {
    type: "p",
    text: `Notre position, sans détour : si vous ne détenez qu'une valeur allemande qui verse 200 € par an, le trop-perçu annuel est d'environ ${eur(200 * gap, "fr")}, et le faire soi-même est probablement le bon choix, voire de ne rien faire si le temps compte plus que la somme. Si vous cumulez plusieurs lignes et plusieurs années, l'équation s'inverse. Les barèmes complets et les seuils figurent dans [notre article sur le coût réel d'une récupération](${articleHref("fr", SLUG.cost.fr)}) et [le comparatif faire soi-même ou déléguer](${articleHref("fr", SLUG.diy.fr)}).`,
  },
  {
    type: "p",
    text: `Nous sommes juge et partie sur cette question : nous vendons ce service. Le diagnostic est donc gratuit et nous disons quand le dossier ne vaut pas la commission. Ce n'est pas de la générosité, c'est la condition pour que quelqu'un croie ce que nous écrivons.`,
  },

  { type: "h2", text: `Mes actions allemandes dans un PEA ou une assurance-vie sont-elles concernées ?` },
  {
    type: "p",
    text: `La question dépend de l'enveloppe. Dans un PEA, la retenue à la source étrangère s'applique aussi, mais la mécanique de récupération y est différente et souvent plus contrainte, parce que l'enveloppe a ses propres règles fiscales en France. Nous traitons ce sujet dans [PEA ou compte-titres pour des dividendes étrangers](${articleHref("fr", "pea-ou-compte-titres-dividendes-etrangers")}). Pour une assurance-vie, c'est l'assureur qui détient les titres : la retenue ne vous est pas facturée en votre nom, et la démarche, lorsqu'elle existe, relève de lui. Dans le doute, demandez à votre assureur comment il traite ces retenues.`,
  },
  {
    type: "p",
    text: `Les ETF capitalisants ou domiciliés en Irlande ou au Luxembourg posent un autre problème : la retenue est supportée au niveau du fonds, pas du porteur. Vous n'avez alors rien à réclamer à titre individuel. [Notre article sur la domiciliation des ETF](${articleHref("fr", "etf-domicile-irlande-ou-etats-unis")}) explique pourquoi.`,
  },

  { type: "h2", text: `Qu'a changé le portail en ligne du BZSt pour un investisseur français ?` },
  {
    type: "p",
    text: `Avant 2023, une demande allemande se montait sur papier et s'envoyait par la poste, avec les originaux des certificats de retenue. Le passage obligatoire au portail a modifié trois choses. D'abord, il faut un accès au portail : la création du compte et l'authentification prennent du temps et se font en allemand ou en anglais, ce qui décourage une partie des particuliers. Ensuite, les pièces sont téléversées : il faut donc des documents lisibles, complets et cohérents entre eux, car un écart d'un centime entre le certificat de retenue et la demande suffit à déclencher une question. Enfin, les échanges avec l'administration passent eux aussi par le portail : un dossier déposé puis oublié peut rester bloqué sur une demande de complément que personne n'a lue.`,
  },
  {
    type: "p",
    text: `Pour un particulier qui ne dépose qu'une fois, l'effort d'apprentissage est réel et ne se rentabilise que si le montant le justifie. Pour un prestataire qui dépose régulièrement, il est amorti. C'est l'une des raisons, avec la longueur de l'instruction, pour lesquelles le seuil à partir duquel déléguer devient intéressant est plus bas en Allemagne que dans des pays où un formulaire papier simple suffit.`,
  },

  { type: "h2", text: `Faut-il attendre la directive FASTER pour ne plus avoir à le faire ?` },
  {
    type: "p",
    text: `La directive européenne FASTER vise à simplifier la réduction de la retenue à la source au sein de l'Union. Elle ne s'applique pas encore, son calendrier court jusqu'en 2030, et elle ne rend pas rétroactivement récupérables les dividendes déjà versés. Attendre une réforme pour des sommes dont le délai court déjà revient à renoncer aux années les plus anciennes. [Nous détaillons la directive et ce qu'elle changera](${articleHref("fr", "directive-faster-retenue-a-la-source-2030")}).`,
  },

  { type: "h2", text: `Quelles questions poser avant de confier le dossier à un prestataire ?` },
  {
    type: "ul",
    items: [
      `Êtes-vous rémunéré uniquement au succès, et sur quel montant exactement (brut récupéré ou net de frais) ?`,
      `Quel est le tarif minimum si le montant est faible, et existe-t-il un plafond ?`,
      `Qui dépose le dossier auprès du BZSt, et quelles pièces doivent venir de moi ?`,
      `Que se passe-t-il si le BZSt rejette la demande ?`,
      `Comment mes documents sont-ils conservés et protégés ?`,
      `Pouvez-vous me dire, avant toute signature, que mon dossier ne vaut pas la peine si c'est le cas ?`,
    ],
  },
  {
    type: "p",
    text: `Un prestataire qui répond clairement à ces six questions mérite d'être regardé. Un qui élude la dernière doit vous faire hésiter. Pourquoi les tarifs sont rarement publics dans ce secteur est expliqué dans [notre article dédié](${articleHref("fr", "pourquoi-les-prestataires-cachent-leurs-tarifs")}).`,
  },

  { type: "h2", text: `À quoi ressemble le calendrier réaliste d'un dossier allemand ?` },
  {
    type: "p",
    text: `Pour fixer les idées, voici l'enchaînement tel que nous le décrivons à nos interlocuteurs, avec les réserves qui s'imposent puisque chaque administration fixe son propre rythme. La première à deux semaines sert à rassembler les relevés et à demander l'attestation de résidence. Le service des impôts met parfois plusieurs semaines à la délivrer, ce qui explique que nous conseillons de la demander avant de savoir si l'on dépose soi-même ou non : elle ne coûte rien et reste utile pour d'autres pays.`,
  },
  {
    type: "ul",
    items: [
      `**Semaines 1 à 4 :** inventaire des dividendes, demande des justificatifs au courtier, demande de l'attestation de résidence fiscale.`,
      `**Semaines 4 à 8 :** contrôle de cohérence des montants, constitution de la chaîne de détention, dépôt en ligne.`,
      `**Mois 3 à 15 ou plus :** instruction par le BZSt, éventuelles demandes de compléments, décision.`,
      `**Après la décision :** virement du remboursement, puis, de votre côté, vérification de la manière dont il s'articule avec votre déclaration de revenus.`,
    ],
  },
  {
    type: "p",
    text: `Deux conséquences pratiques. D'abord, un dossier à déposer pour les dividendes de 2022 doit l'être maintenant, car la durée d'instruction n'a aucun rapport avec la date limite de dépôt. Ensuite, regrouper plusieurs années dans une seule demande peut réduire le travail administratif, mais expose à un rejet global si une pièce manque pour une seule année. Nous préférons, quand les montants le permettent, séparer l'année la plus proche de l'échéance du reste, de sorte qu'un incident sur les années récentes ne compromette pas la plus fragile.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Ordre de grandeur à garder en tête`,
    text: `Un porteur de ${eur(YEARLY, "fr")} de dividendes allemands bruts par an récupère environ ${eur2(YEARLY * gap, "fr")} de trop-perçu annuel. Quatre ans de patience représentent donc ${eur2(totalBack, "fr")} avant commission : de quoi justifier le dossier, sans en faire une affaire spectaculaire. C'est un geste de bonne gestion, pas une martingale.`,
  },

  { type: "h2", text: `Vos questions sur les dividendes allemands` },
  {
    type: "faq",
    items: [
      {
        question: `Quel est le taux de retenue sur les dividendes allemands ?`,
        answer: `${pct(de.statutoryRate, "fr")} par défaut pour un non-résident : 25 % d'impôt auquel s'ajoutent 5,5 % de contribution de solidarité calculée sur cet impôt.`,
      },
      {
        question: `Quel taux me devrait-on retenir en tant que résident français ?`,
        answer: `${pct(treaty, "fr")} selon la convention franco-allemande pour un particulier détenant des titres de portefeuille. La différence est récupérable auprès du BZSt.`,
      },
      {
        question: `Combien de temps ai-je pour réclamer ?`,
        answer: `En règle générale ${de.sol.years} ans à compter de la fin de l'année civile du versement. Les dividendes de 2022 s'éteignent donc à la fin de 2026. Vérifiez la règle exacte auprès du BZSt.`,
      },
      {
        question: `Combien de temps faut-il pour être remboursé ?`,
        answer: `Les délais d'instruction dépassent fréquemment douze mois. Nous ne pouvons pas garantir de date : elle dépend du BZSt.`,
      },
      {
        question: `Puis-je tout faire moi-même ?`,
        answer: `Oui, c'est possible et parfois préférable. La difficulté tient à la qualité des pièces (attestation de résidence confirmée, certificat de retenue du dépositaire), pas au formulaire.`,
      },
      {
        question: `Le diagnostic coûte-t-il quelque chose ?`,
        answer: `Non. Il est gratuit et indique si l'ouverture d'un dossier est rentable. La commission n'est due qu'en cas de récupération.`,
      },
      {
        question: `Cette récupération est-elle imposable en France ?`,
        answer: `La question dépend de votre situation et de la manière dont vos dividendes ont été déclarés. Elle relève de votre déclaration de revenus ; interrogez votre expert-comptable ou un conseiller fiscal. Nous ne donnons pas de conseil personnalisé.`,
      },
    ],
  },

  { type: "h2", text: `Que retenir, et que faire maintenant ?` },
  {
    type: "p",
    text: `**Résolution.** Sur chaque dividende allemand, ${pct(gap, "fr")} du brut vous revient et peut être demandé au BZSt dans un délai d'environ ${de.sol.years} ans. La procédure est exigeante sur les pièces, longue, mais prévisible.`,
  },
  {
    type: "p",
    text: `**Rappel.** Ne rien faire a un coût : les dividendes de 2022 s'éteignent dans quelques jours, ceux de 2023 dans un an. Chaque année d'attente supprime une année de trop-perçu.`,
  },
  {
    type: "p",
    text: `**Étape suivante.** Faites l'inventaire de vos dividendes allemands par année, demandez votre attestation de résidence fiscale, puis chiffrez le trop-perçu avec notre simulateur. Si le montant est faible, déposez vous-même. S'il justifie de l'aide, nous pouvons nous en charger.`,
  },
  {
    type: "p",
    text: `**Notre rôle.** FiscalPlace prépare et dépose les dossiers de récupération, rémunéré uniquement si de l'argent est récupéré. Les éléments de cet article sont d'ordre informatif, ne constituent pas un conseil fiscal ou en investissement personnalisé, et les taux et délais peuvent évoluer : vérifiez-les auprès des sources officielles. Un investissement comporte un risque de perte en capital ; la récupération d'une retenue n'est pas un placement. Pour d'autres pays, voir [la fiche Allemagne](${countryHref("fr", de.slug.fr)}) et [le classement des meilleurs pays](${articleHref("fr", "meilleurs-pays-recuperation-resident-francais")}).`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Chiffrer mon trop-perçu allemand`,
    note: `Diagnostic gratuit, sans engagement.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In short`,
    text: `On a German dividend your broker typically withholds ${pct(de.statutoryRate, "en")}. The France-Germany treaty leaves you owing only ${pct(treaty, "en")}: the ${pct(gap, "en")} difference can be claimed from the German tax authority (BZSt) within ${de.sol.years} years of the end of the payment year. It takes a well-documented file, patience (often more than a year) and an amount that justifies the effort. Below a certain size, doing it yourself is the right call; above it, a success-fee provider costs less than leaving the money in Germany.`,
  },
  {
    type: "p",
    text: `You hold Allianz, SAP, Siemens, Mercedes-Benz or BASF, directly or through a securities account. You saw the dividends arrive, saw the German withholding on the statement, and assumed it was the price of investing abroad. For part of that amount it is not: a share of the withholding is an over-payment the tax treaty lets you claim back.`,
  },
  {
    type: "p",
    text: `This article answers one precise question: how much can you recover on German dividends, under which conditions, how fast and at what cost? It also covers the cases where it isn't worth it, because an article that omits that doesn't serve the reader. Figures come from our country database, reviewed on ${de.lastReviewed}. They are indicative and do not replace the official BZSt pages or advice on your own situation.`,
  },

  { type: "h2", text: `How much does Germany withhold on your dividends, and how much do you really owe?` },
  {
    type: "p",
    text: `The ${pct(de.statutoryRate, "en")} rate combines the 25% capital-income tax and the 5.5% solidarity surcharge computed on that tax. It is the default rate for non-residents, so it is what your German custodian or broker withholds.`,
  },
  {
    type: "p",
    text: `The France-Germany tax treaty caps source-country tax on dividends at ${pct(treaty, "en")} for a French individual holding portfolio shares. The difference, ${pct(gap, "en")} of the gross dividend, is the over-withholding. For a €1,000 gross dividend:`,
  },
  {
    type: "ledger-example",
    withheldLabel: `German withholding (${pct(de.statutoryRate, "en")})`,
    withheldAmount: eur2(withheld, "en"),
    owedLabel: `Owed under the treaty (${pct(treaty, "en")})`,
    owedAmount: eur2(owed, "en"),
    treatyRef: `France-Germany treaty`,
    recoverLabel: `Recoverable over-withholding`,
    recoverAmount: eur2(back, "en"),
    footnote: `Illustrative example on a ${eur(GROSS, "en")} gross dividend. The remaining ${eur2(owed, "en")} is not lost: the treaty gives rise to a French tax credit, subject to the terms of your return. Only the ${pct(gap, "en")} excess cannot be credited in France.`,
  },
  {
    type: "p",
    text: `The ${pct(treaty, "en")} is not a loss either. French tax on the dividend is computed on the gross amount, and foreign tax paid up to the treaty rate is credited as the treaty provides. Only the excess, the part withheld beyond ${pct(treaty, "en")}, stays orphaned: neither creditable in France nor automatically refunded. That is what you must go and collect in Germany.`,
  },

  { type: "h2", text: `Why didn't my broker avoid it at source?` },
  {
    type: "p",
    text: `Because for a non-resident individual using a foreign intermediary, Germany applies the full rate at payment and leaves the correction to an after-the-fact refund procedure. Our database classifies Germany as a country with no relief at source available to individuals. Most online brokers therefore apply ${pct(de.statutoryRate, "en")} and offer no recovery process.`,
  },
  {
    type: "p",
    text: `That is not your broker's fault: its job is to withhold what the source country demands. But it is a situation where silence is costly for the client. We explain the mechanism in [what your broker doesn't tell you](${articleHref("en", "withholding-tax-what-your-broker-wont-tell-you")}) and in [relief at source versus refund](${articleHref("en", SLUG.relief.en)}).`,
  },

  { type: "h2", text: `What is the deadline, and what if I miss it?` },
  {
    type: "p",
    text: `The deadline is set by section 50c(3) of the German Income Tax Act (EStG): ${de.sol.years} years from the end of the calendar year in which the dividend was received. The provision also says the period cannot end before a minimum time after the tax was paid, nor before any longer period a treaty might set, which in practice only matters in marginal cases. A dividend paid in May 2023 therefore becomes unrecoverable at the end of 2027, barring a specific rule. 2022 dividends expire at the end of 2026, a few days from the date of this article.`,
  },
  {
    type: "table",
    caption: `Indicative deadlines for German dividends (${de.sol.years}-year rule, calendar year-end)`,
    headers: [`Year of payment`, `Indicative last date`, `Situation on 21 December 2026`],
    rows: [
      [`2022`, `31 December 2026`, `File immediately, there is no margin`],
      [`2023`, `31 December 2027`, `One year left`],
      [`2024`, `31 December 2028`, `Two years left`],
      [`2025`, `31 December 2029`, `Three years left`],
    ],
  },
  {
    type: "callout",
    tone: "warning",
    title: `A deadline that doesn't pause during processing`,
    text: `The clock runs until the file is lodged, not until it is processed. A file submitted in the last week is fragile: if a missing document (the residence certificate) takes weeks, the date can pass. Check the BZSt rule that applies to your payments. [Year-end 2026 deadlines](${articleHref("en", SLUG.deadline.en)}) and [our statute-of-limitations ranking](${articleHref("en", SLUG.sol.en)}) give the country-by-country picture.`,
  },
  {
    type: "p",
    text: `Once the deadline has passed there is generally no recourse. We explain it plainly in [our article on missed deadlines](${articleHref("en", "missed-the-statute-of-limitations-what-now")}).`,
  },

  { type: "h2", text: `How does the BZSt claim work in practice?` },
  {
    type: "p",
    text: `The competent authority is the Bundeszentralamt für Steuern (BZSt), the Federal Central Tax Office. Since 1 January 2023, refund claims must in principle be submitted electronically through its online portal (section 50c(5) EStG). A paper claim on the official form is only accepted if the BZSt grants a waiver, on request, to avoid undue hardship. Decisions are also delivered through the portal. The steps, in order:`,
  },
  {
    type: "ol",
    items: [
      `**List your German dividends** by year across all securities accounts, setting aside any PEA or life insurance holdings (see below). One omission leaves a year of over-withholding on the table.`,
      `**Obtain the withholding certificate**: German law makes the refund conditional on the capital yields tax certificate (Kapitalertragsteuerbescheinigung, often called a "tax voucher") issued by the custodian, or on its data being transmitted electronically to the BZSt. A contract note alone is generally not enough. This is often the slowest step, since many foreign brokers only issue the certificate on request, sometimes for a fee.`,
      `**Request your tax residence certificate** from your tax office. It takes time; [see our article on form 5000](${articleHref("en", SLUG.cert.en)}). The BZSt requires residence confirmed by the French administration: check on its portal which certificate model it accepts before asking your tax office, so you don't have to go back.`,
      `**Check the chain of custody**: depending on the intermediary, the BZSt may ask for evidence that you held the shares on the payment date and are their beneficial owner. When your shares pass through several custodians, keep the statements that let you reconstruct it.`,
      `**Lodge the claim online** on the BZSt portal, with a representation mandate if a third party acts for you.`,
      `**Follow the processing.** Our database reports times that frequently exceed twelve months. Plan for a year and a half between filing and cash, with no guaranteed date.`,
    ],
  },
  {
    type: "p",
    text: `Exact documents and formats change. We review them regularly, but the BZSt is the only authoritative source: check it before filing. If any of the documents above seems uncertain in your case, that is the sign you need a second opinion before sending the file.`,
  },

  { type: "h2", text: `What are the most common reasons for rejection?` },
  {
    type: "p",
    text: `A German claim is rarely rejected on substance: the treaty rate is not in dispute. It is rejected on form. The causes we see as most frequent, from our reading and exchanges with practitioners:`,
  },
  {
    type: "ul",
    items: [
      `Residence certificate not stamped by the administration, or too old.`,
      `Incomplete chain of custody: the intermediary holding the shares at the payment date is not clearly documented.`,
      `Amounts on the voucher inconsistent with the claim, often due to rounding or exchange rates.`,
      `File lodged at the very end of the deadline, leaving no room to answer a request for more information.`,
      `Missing representation mandate when a third party files for you.`,
    ],
  },
  {
    type: "p",
    text: `[Our seven reasons refund claims are rejected](${articleHref("en", SLUG.reject.en)}) go through these cases and how to avoid them.`,
  },

  { type: "h2", text: `What does recovery cost, and when is it worth it?` },
  {
    type: "p",
    text: `That question decides everything. Recovering ${pct(gap, "en")} of one dividend is little, but it adds up over four years. Take a portfolio receiving ${eur(YEARLY, "en")} of gross German dividends per year, over the ${YEARS} years still open:`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Over-withholding over ${YEARS} years (${eur(YEARLY * YEARS, "en")} gross)`,
    withheldAmount: eur2(totalBack, "en"),
    owedLabel: `Success fee (degressive tiers)`,
    owedAmount: eur2(fee.fee, "en"),
    treatyRef: `Effective rate: ${pct(fee.effectiveRate, "en")}`,
    recoverLabel: `Net proceeds if the claim succeeds`,
    recoverAmount: eur2(fee.net, "en"),
    footnote: `Illustrative example. Success fee only: ${eur(PRICING.floorFee, "en")} minimum per successful file, never charged if nothing is recovered, capped at ${eur(PRICING.capFee, "en")}.`,
  },
  {
    type: "table",
    caption: `Three ways to proceed, compared honestly`,
    headers: [`Option`, `Cost to you`, `Your time`, `Main risk`, `Best suited to`],
    rows: [
      [`Do nothing`, `No fees, but the over-withholding is lost`, `None`, `Permanent loss at the deadline`, `Nobody, except trivial amounts`],
      [`Do it yourself`, `No provider fees`, `Several hours per dividend year, plus waiting for the certificate`, `Rejection on a formal defect`, `Small portfolios, one country, people comfortable with paperwork`],
      [`Delegate on success`, `Commission on the amount recovered only`, `A few exchanges and a signed mandate`, `Commission if the claim succeeds`, `Mid-size or larger amounts, several years or countries`],
    ],
  },
  {
    type: "p",
    text: `Our position, plainly: if you hold one German stock paying €200 a year, the annual over-withholding is about ${eur(200 * gap, "en")}, and doing it yourself is probably right, or even doing nothing if your time matters more than the sum. With several holdings and several years, the equation flips. Full scales and thresholds are in [the real cost of a recovery claim](${articleHref("en", SLUG.cost.en)}) and [the DIY versus delegate comparison](${articleHref("en", SLUG.diy.en)}).`,
  },
  {
    type: "p",
    text: `We are judge and party here: we sell this service. The diagnostic is therefore free and we say when a file isn't worth the fee. That isn't generosity, it is the condition for being believed.`,
  },

  { type: "h2", text: `Are German shares in a PEA or life insurance contract affected?` },
  {
    type: "p",
    text: `It depends on the wrapper. In a PEA, foreign withholding also applies, but recovery is different and often more constrained because the wrapper has its own French tax rules. See [PEA or securities account for foreign dividends](${articleHref("en", "pea-vs-brokerage-account-foreign-dividends")}). In life insurance, the insurer holds the securities: the withholding isn't charged in your name, and any recovery process is the insurer's. When in doubt, ask your insurer how it treats these withholdings.`,
  },
  {
    type: "p",
    text: `Accumulating ETFs domiciled in Ireland or Luxembourg are another matter: withholding is borne at fund level, not by the holder. You then have nothing to claim individually. [Our article on ETF domicile](${articleHref("en", "etf-domicile-ireland-or-united-states")}) explains why.`,
  },

  { type: "h2", text: `What did the BZSt online portal change for a French investor?` },
  {
    type: "p",
    text: `Before 2023, a German claim was assembled on paper and mailed, with the original withholding certificates. Mandatory filing through the portal changed three things. First, you need portal access: creating the account and setting up authentication takes time and works in German or English, which puts off some individuals. Second, documents are uploaded, so they must be legible, complete and consistent with each other: a one-cent gap between the withholding certificate and the claim is enough to trigger a query. Third, exchanges with the administration also go through the portal: a claim filed and then forgotten can stall on a request for more information that nobody has read.`,
  },
  {
    type: "p",
    text: `For an individual filing once, the learning effort is real and only pays off if the amount justifies it. For a provider filing regularly, it is absorbed. That is one reason, along with processing times, why the threshold above which delegating makes sense is lower for Germany than for countries where a simple paper form is enough.`,
  },

  { type: "h2", text: `Should I wait for the FASTER directive instead?` },
  {
    type: "p",
    text: `The EU FASTER directive aims to simplify withholding-tax relief across the Union. It is not yet in force, its timetable runs to 2030, and it does not retroactively make past dividends recoverable. Waiting for a reform on sums whose deadline is already running means giving up the oldest years. [We detail the directive and what it will change](${articleHref("en", "eu-faster-directive-withholding-tax-2030")}).`,
  },

  { type: "h2", text: `What should you ask a provider before handing over the file?` },
  {
    type: "ul",
    items: [
      `Are you paid on success only, and on exactly which amount (gross recovered or net of costs)?`,
      `What is the minimum fee on a small amount, and is there a cap?`,
      `Who files with the BZSt, and which documents must come from me?`,
      `What happens if the BZSt rejects the claim?`,
      `How are my documents stored and protected?`,
      `Will you tell me, before I sign, that my file isn't worth it if that is the case?`,
    ],
  },
  {
    type: "p",
    text: `A provider answering these six clearly deserves a look. One dodging the last should make you hesitate. Why prices are rarely public in this sector is covered in [our dedicated article](${articleHref("en", "why-providers-hide-their-pricing")}).`,
  },

  { type: "h2", text: `What does a realistic German claim timeline look like?` },
  {
    type: "p",
    text: `To fix ideas, here is the sequence as we describe it to clients, with the caveats that apply since each administration sets its own pace. The first two weeks go to gathering statements and requesting the residence certificate. The tax office sometimes takes several weeks to issue it, which is why we advise requesting it before deciding whether to file yourself: it costs nothing and remains useful for other countries.`,
  },
  {
    type: "ul",
    items: [
      `**Weeks 1 to 4:** inventory of dividends, evidence requested from the broker, residence certificate requested.`,
      `**Weeks 4 to 8:** consistency check of amounts, chain of custody assembled, online filing.`,
      `**Months 3 to 15 or more:** BZSt processing, possible requests for more documents, decision.`,
      `**After the decision:** refund transfer, then on your side, checking how it fits with your income tax return.`,
    ],
  },
  {
    type: "p",
    text: `Two practical consequences. First, a claim for 2022 dividends must be filed now, since processing time has no bearing on the filing deadline. Second, grouping several years into one claim can reduce paperwork but exposes the whole claim to rejection if one document is missing for a single year. Where amounts allow, we prefer to separate the year closest to its deadline from the rest, so that an incident on recent years does not jeopardise the most fragile one.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `An order of magnitude to keep in mind`,
    text: `A holder of ${eur(YEARLY, "en")} of gross German dividends per year recovers about ${eur2(YEARLY * gap, "en")} of over-withholding annually. Four years of patience therefore represent ${eur2(totalBack, "en")} before commission: enough to justify the file, without making it a windfall. It is good housekeeping, not a jackpot.`,
  },

  { type: "h2", text: `Your questions on German dividends` },
  {
    type: "faq",
    items: [
      {
        question: `What is the withholding rate on German dividends?`,
        answer: `${pct(de.statutoryRate, "en")} by default for a non-resident: 25% tax plus a 5.5% solidarity surcharge computed on that tax.`,
      },
      {
        question: `What rate should apply to me as a French resident?`,
        answer: `${pct(treaty, "en")} under the France-Germany treaty for an individual holding portfolio shares. The difference is recoverable from the BZSt.`,
      },
      {
        question: `How long do I have to claim?`,
        answer: `As a general rule ${de.sol.years} years from the end of the calendar year of payment. 2022 dividends therefore lapse at the end of 2026. Check the exact rule with the BZSt.`,
      },
      {
        question: `How long until I'm refunded?`,
        answer: `Processing times frequently exceed twelve months. We cannot guarantee a date: it depends on the BZSt.`,
      },
      {
        question: `Can I do it all myself?`,
        answer: `Yes, and it is sometimes preferable. The difficulty is document quality (confirmed residence certificate, the custodian's withholding certificate), not the form.`,
      },
      {
        question: `Does the diagnostic cost anything?`,
        answer: `No. It is free and tells you whether opening a file is worthwhile. A commission is due only if money is recovered.`,
      },
      {
        question: `Is the recovered amount taxable in France?`,
        answer: `It depends on your situation and how your dividends were declared. Ask your accountant or a tax adviser. We do not give personalised advice.`,
      },
    ],
  },

  { type: "h2", text: `What should you take away, and what next?` },
  {
    type: "p",
    text: `**Resolution.** On each German dividend, ${pct(gap, "en")} of the gross is yours and can be claimed from the BZSt within about ${de.sol.years} years. The procedure is demanding on documents and slow, but predictable.`,
  },
  {
    type: "p",
    text: `**Reminder.** Doing nothing has a cost: 2022 dividends lapse in days, 2023 in a year. Each year of delay removes a year of over-withholding.`,
  },
  {
    type: "p",
    text: `**Next step.** List your German dividends by year, request your tax residence certificate, then size the over-withholding with our simulator. If it is small, file yourself. If it justifies help, we can take it on.`,
  },
  {
    type: "p",
    text: `**Our role.** FiscalPlace prepares and files recovery claims, paid only if money is recovered. This article is informational, is not personalised tax or investment advice, and rates and deadlines can change: check them with official sources. Investing carries a risk of capital loss; recovering a withholding is not an investment. See also [the Germany page](${countryHref("en", de.slug.en)}) and [the ranking of best countries](${articleHref("en", "best-countries-for-recovery-french-resident")}).`,
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Size my German over-withholding`,
    note: `Free diagnostic, no commitment.`,
  },
];

export const germanDividendsBzstReclaim: Article = {
  id: "german-dividends-bzst-reclaim",
  slug: {
    fr: "dividendes-allemands-recuperer-retenue-26-375-bzst",
    en: "german-dividends-reclaim-26-375-withholding-bzst",
  },
  category: "problems",
  title: {
    fr: `Dividendes allemands : récupérer les ${pct(gap, "fr")} retenus en trop par le BZSt, démarche, délais et coût`,
    en: `German dividends: reclaiming the ${pct(gap, "en")} over-withheld by the BZSt, process, deadlines and cost`,
  },
  description: {
    fr: `L'Allemagne retient ${pct(de.statutoryRate, "fr")} sur vos dividendes, la convention n'en prévoit que ${pct(treaty, "fr")}. Combien récupérer, dans quel délai, avec quelles pièces et pour quel coût, faire soi-même ou déléguer.`,
    en: `Germany withholds ${pct(de.statutoryRate, "en")} on your dividends, the treaty allows only ${pct(treaty, "en")}. How much you can recover, by when, with which documents and at what cost, DIY or delegated.`,
  },
  updated: "2026-12-21",
  readingMinutes: 14,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["DE"],
};
