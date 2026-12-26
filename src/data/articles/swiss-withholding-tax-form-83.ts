import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById, recoveryGap, solDeadline, treatyRateFor } from "@/data/countries";
import { PRICING } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS — "Swiss dividends: reclaiming the 35% withholding tax step by
 * step (Form 83)". Procedural guide for French tax residents.
 *
 * Rates, gap and deadlines come from @/data/countries (CH). The procedure
 * itself (three copies, French tax office attestation, postal address, tax
 * voucher, one claim a year, CHF amounts, ordinary IBAN) is not a parameter
 * of the data layer: it was read on 2026-11-14 on the official pages listed
 * in the URL constants below (Swiss FTA, French BOFiP, Conseil d'État).
 */

/** Real review date of this article. */
const REVIEW_DATE = "2026-11-14";
const REVIEW_YEAR = Number(REVIEW_DATE.slice(0, 4));

const ch = getCountryById("CH")!;
const chTreaty = treatyRateFor(ch, "FR");
const chGap = recoveryGap(ch, "FR");

const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);
const chf = (n: number, locale: Locale) => formatCurrency(n, locale, "CHF", 0);
const eur = (n: number, locale: Locale) => formatCurrency(n, locale, "EUR", 0);
/** French typography: "1er avril", not "1 avril". */
const date = (iso: string, locale: Locale) =>
  locale === "fr" ? formatDate(iso, locale).replace(/^1 /, "1er ") : formatDate(iso, locale);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);

/** Deadline of a dividend that fell due during `year` (calendar-year-end rule). */
const deadlineIso = (year: number) => isoOf(solDeadline(ch, `${year}-06-30`));
/** Dividend year whose window closes at the end of the review year. */
const cliffYear = REVIEW_YEAR - ch.sol.years;
const cliffIso = deadlineIso(cliffYear);

/** Illustrative example — hypothetical gross Swiss dividends for one year, in CHF. */
const EX_GROSS = 2_000;
const exWithheld = EX_GROSS * ch.statutoryRate;
const exOwed = EX_GROSS * chTreaty;
const exRecover = EX_GROSS * chGap;

/** Facts read on the official form and pages (not in the data layer). */
const FORM_COPIES = 3;
const TAX_VOUCHER_SINCE = "2008-04-01";
const FORM_VERSION_DATE = "2026-09-07";
const TREATY_DATE = "1966-09-09";
const CE_DECISION_DATE = "2025-06-02";
const CE_DECISION_NUMBER = "491270";
const FTA_ADDRESS = "Eigerstrasse 65, CH-3003 Berne";

/** Official sources, read on REVIEW_DATE. */
const FTA_REFUND_URL = "https://www.estv.admin.ch/fr/remboursement-impot-anticipe";
const FTA_FRANCE_URL = "https://www.estv.admin.ch/fr/france";
const FTA_FOREIGN_FORMS_URL =
  "https://www.estv.admin.ch/fr/formulaires-remboursement-impot-anticipe-residence-a-etranger";
const FTA_DEADLINES_URL =
  "https://www.estv.admin.ch/fr/delais-de-prescription-remboursement-de-impot-anticipe";
const BOFIP_PROCEDURE_URL =
  "https://bofip.impots.gouv.fr/bofip/3243-PGP.html/identifiant=BOI-INT-CVB-CHE-10-20-30-20150812";
const BOFIP_FORM_URL =
  "https://bofip.impots.gouv.fr/bofip/3256-PGP.html/identifiant=BOI-FORM-000075-20150812";
const CE_URL = "https://www.conseil-etat.fr/fr/arianeweb/CE/analyse/2025-06-02/491270";

/** Canonical slugs of sibling articles referenced below. */
const YEAR_END_SLUG = {
  fr: "dividendes-etrangers-delais-reclamation-31-decembre-2026",
  en: "foreign-dividends-refund-deadlines-31-december-2026",
} as const;
const RESIDENCE_CERT_SLUG = {
  fr: "certificat-residence-fiscale-formulaire-5000",
  en: "tax-residence-certificate-form-5000",
} as const;
const REJECTION_SLUG = {
  fr: "7-raisons-rejet-demande-remboursement",
  en: "7-reasons-withholding-refund-claims-get-rejected",
} as const;
const DIY_SLUG = {
  fr: "faire-soi-meme-vs-deleguer-remboursement",
  en: "diy-vs-delegating-your-refund-claim",
} as const;
const FORMS_SLUG = {
  fr: "formulaires-remboursement-par-pays",
  en: "refund-forms-by-country",
} as const;

const STATUS = {
  fr: { expired: "Expiré", cliff: "Dernière ligne droite", open: "Ouvert" },
  en: { expired: "Expired", cliff: "Final stretch", open: "Open" },
} as const;

/** Calendar rows: dividend year → last day for the claim to reach the FTA → status at REVIEW_DATE. */
const calendarRows = (locale: Locale): string[][] =>
  [cliffYear - 1, cliffYear, cliffYear + 1, cliffYear + 2, REVIEW_YEAR].map((year) => {
    const iso = deadlineIso(year);
    const status =
      iso < REVIEW_DATE
        ? STATUS[locale].expired
        : iso === cliffIso
          ? STATUS[locale].cliff
          : STATUS[locale].open;
    return locale === "fr"
      ? [`Dividendes échus en ${year}`, `Jusqu'au ${date(iso, "fr")}`, status]
      : [`Dividends due in ${year}`, `Until ${date(iso, "en")}`, status];
  });

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `Impôt anticipé suisse et formulaire 83`,
    text: `La Suisse prélève un impôt anticipé de **${pct(ch.statutoryRate, "fr")}** sur les dividendes, alors que la convention franco-suisse limite l'impôt à **${pct(chTreaty, "fr")}** pour un résident fiscal de France. Les **${pct(chGap, "fr")}** de différence se réclament à l'Administration fédérale des contributions (AFC) avec le **formulaire 83**, que votre centre des finances publiques doit d'abord attester. La demande doit parvenir à Berne dans les **${ch.sol.years} ans** qui suivent la fin de l'année civile du dividende : jusqu'au ${date(cliffIso, "fr")} pour les dividendes de ${cliffYear}. Données vérifiées le ${date(REVIEW_DATE, "fr")}.`,
  },
  {
    type: "p",
    text: `Vous regardez votre relevé : sur un dividende suisse de 100, il en arrive 65. Votre courtier n'a rien signalé, et personne ne vous a dit qu'une partie de cette retenue vous revenait. Prenons un cas illustratif : Claire, résidente fiscale de France, détient trois actions suisses sur un compte-titres. Elle découvre que l'impôt anticipé, l'impôt que la Suisse retient à la source sur les dividendes de ses sociétés, dépasse de ${pct(chGap, "fr")} du dividende brut ce que la convention permet à la Suisse de garder. Cet excédent est récupérable, mais pas automatiquement.`,
  },
  {
    type: "p",
    text: `Ce guide décrit la démarche dans l'ordre où elle se déroule : ce qui est récupérable, les pièces à réunir, les sept étapes du formulaire 83, le calendrier année par année et les erreurs qui coûtent un dossier. Chaque règle renvoie à la page officielle où elle a été lue.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Ce que cet article n'est pas`,
    text: `Un guide d'information générale, pas un avis sur votre situation personnelle. Il traite des dividendes d'actions suisses détenues en direct par un particulier résident fiscal de France. Les sociétés, les participations importantes, les parts de fonds de placement suisses et les successions suivent des règles ou des formulaires différents.`,
  },
  { type: "h2", text: `Combien peut-on récupérer sur l'impôt anticipé suisse de ${pct(ch.statutoryRate, "fr")} ?` },
  {
    type: "p",
    text: `Un résident fiscal de France peut récupérer ${pct(chGap, "fr")} du dividende brut : la Suisse retient ${pct(ch.statutoryRate, "fr")}, la convention fiscale franco-suisse du ${date(TREATY_DATE, "fr")} plafonne son impôt à ${pct(chTreaty, "fr")} du montant brut. Le formulaire 83 le dit lui-même : sa colonne 6 est intitulée « dividendes bruts avec droit au remboursement de ${pct(chGap, "fr")} ».`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Hypothèse illustrative`,
    text: `Exemple chiffré pour ${chf(EX_GROSS, "fr")} de dividendes suisses bruts encaissés sur une année, montant choisi pour la lisibilité du calcul. Les montants sont en francs suisses, comme l'exige le formulaire. Ce n'est ni une estimation de votre dossier ni une promesse de remboursement.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Impôt anticipé prélevé par la Suisse (${pct(ch.statutoryRate, "fr")})`,
    withheldAmount: chf(exWithheld, "fr"),
    owedLabel: `Impôt dû selon la convention (${pct(chTreaty, "fr")})`,
    owedAmount: chf(exOwed, "fr"),
    treatyRef: `Convention franco-suisse du ${date(TREATY_DATE, "fr")}, article 11`,
    recoverLabel: `À réclamer à l'AFC (${pct(chGap, "fr")})`,
    recoverAmount: chf(exRecover, "fr"),
    footnote: `Calcul : ${chf(EX_GROSS, "fr")} × (${pct(ch.statutoryRate, "fr")} − ${pct(chTreaty, "fr")}). Le remboursement est versé en francs suisses sur le compte indiqué dans la demande.`,
  },
  {
    type: "p",
    text: `Les ${pct(chTreaty, "fr")} restants ne sont pas remboursés par la Suisse. Ils ouvrent droit en France, en règle générale, à un crédit d'impôt à déclarer avec vos revenus de source étrangère : c'est une autre démarche, auprès de l'administration française. Pour une estimation rapide sur vos propres montants, [le simulateur](${href("fr", "simulator")}) applique les mêmes taux, et [la fiche Suisse](${countryHref("fr", ch.slug.fr)}) résume les données du pays.`,
  },
  { type: "h2", text: `Qui peut demander le remboursement, et avec quel formulaire ?` },
  {
    type: "p",
    text: `Toute personne domiciliée à l'étranger peut demander le remboursement à l'AFC si son pays a signé une convention contre les doubles impositions avec la Suisse. Pour un résident de France, le formulaire est le **modèle n° 83**, téléchargeable gratuitement sur [la page France de l'AFC](${FTA_FRANCE_URL}).`,
  },
  {
    type: "p",
    text: `Trois conditions ressortent du questionnaire au verso du formulaire. Vous étiez résident de France à la date de chaque dividende. Vous êtes le bénéficiaire effectif des titres : vous les détenez et encaissez les revenus pour votre propre compte. Enfin, ces revenus sont imposables en France. Le fichier proposé par l'AFC est au format .qdf : il s'ouvre et se remplit avec le logiciel gratuit Snapform Viewer, puis s'imprime. La version en ligne le ${date(REVIEW_DATE, "fr")} était datée du ${date(FORM_VERSION_DATE, "fr")}.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `En ligne ou par courrier ?`,
    text: `[La page générale de l'AFC](${FTA_REFUND_URL}) indique que le remboursement se demande « soit directement en ligne, soit par voie postale ». Pour la France, la page officielle ne propose au ${date(REVIEW_DATE, "fr")} que le formulaire 83 à remplir, imprimer et faire attester, et nous n'y avons trouvé aucune obligation de dépôt en ligne pour les résidents de France. Le circuit documenté reste donc le papier. Vérifiez la page le jour de votre envoi : les procédures de l'AFC évoluent.`,
  },
  { type: "h2", text: `Quelles pièces faut-il réunir avant de remplir le formulaire 83 ?` },
  {
    type: "p",
    text: `Il faut le formulaire 83 en ${FORM_COPIES} exemplaires, les justificatifs de chaque dividende et un relevé d'identité bancaire. L'attestation de résidence ne se demande pas à part : elle est apposée par votre centre des finances publiques directement au verso du formulaire.`,
  },
  {
    type: "table",
    caption: `Pièces d'une demande de remboursement de l'impôt anticipé suisse pour un particulier résident de France. Source : directives du formulaire 83 et doctrine fiscale française, lues le ${date(REVIEW_DATE, "fr")}.`,
    headers: [`Pièce`, `Qui la fournit`, `Point d'attention`],
    rows: [
      [
        `Formulaire 83, en ${FORM_COPIES} exemplaires`,
        `Vous (fichier de l'AFC)`,
        `Formulaire officiel uniquement, version en vigueur ; un exemplaire pour Berne, un pour votre centre des finances publiques, une copie pour vous`,
      ],
      [
        `Attestation de résidence`,
        `Votre centre des finances publiques`,
        `Cachet et signature dans le cadre « Attestation » au verso ; c'est la pièce qui dépend d'un tiers`,
      ],
      [
        `Décomptes de coupons`,
        `Votre banque ou votre courtier`,
        `Nom du titre, nombre d'actions, dividende brut, date d'échéance, impôt anticipé déduit, en francs suisses`,
      ],
      [
        `Tax voucher (bon fiscal)`,
        `La banque dépositaire`,
        `Exigé en plus des décomptes depuis le ${date(TAX_VOUCHER_SINCE, "fr")}, selon les directives du formulaire`,
      ],
      [
        `Coordonnées bancaires`,
        `Vous`,
        `IBAN ordinaire, code BIC, nom du titulaire ; l'AFC indique ne pas payer sur un QR-IBAN`,
      ],
      [
        `Procuration`,
        `Vous, si un tiers signe`,
        `Inutile si le représentant est la banque, en France ou en Suisse, qui a les titres en dépôt`,
      ],
    ],
  },
  {
    type: "p",
    text: `Le tax voucher est la pièce qui manque le plus souvent : tous les intermédiaires ne le délivrent pas spontanément, et certains le facturent. Demandez-le dès maintenant pour chaque année concernée. Si vous préparez plusieurs pays à la fois, [notre guide « Dossier prêt en 60 minutes »](${href("fr", "guide")}) liste les pièces communes à la Suisse, aux États-Unis et à l'Allemagne, ce qui évite de les demander deux fois.`,
  },
  { type: "h2", text: `Comment remplir et envoyer le formulaire 83, étape par étape ?` },
  {
    type: "p",
    text: `La démarche tient en sept étapes : trier, justifier, remplir, signer, faire attester, envoyer, suivre. Le circuit est décrit par [la doctrine fiscale française](${BOFIP_PROCEDURE_URL}) et par les directives imprimées à la fin du formulaire.`,
  },
  {
    type: "ol",
    items: [
      `**Trier vos dividendes suisses par année civile.** Une demande regroupe tous les dividendes échus la même année ; le formulaire admet aussi plusieurs années sur une seule demande. Commencez par ${cliffYear}, l'année dont le délai se ferme le ${date(cliffIso, "fr")}.`,
      `**Réunir les justificatifs.** Un décompte de coupon et un tax voucher par dividende. Sans eux, l'AFC ne peut pas rapprocher votre demande de l'impôt qu'elle a perçu.`,
      `**Télécharger le formulaire 83** sur la page France de l'AFC et l'ouvrir avec Snapform Viewer. Les directives du formulaire interdisent les copies et reproductions : n'utilisez pas une ancienne version retrouvée ailleurs.`,
      `**Remplir le recto, en francs suisses.** Une ligne par titre : désignation, nombre d'actions, date d'échéance, dividende brut dans la colonne 6. La date d'acquisition n'est demandée que si l'achat a eu lieu dans les douze mois précédant le dividende. Le formulaire calcule ${pct(chGap, "fr")} du total.`,
      `**Répondre à toutes les questions du verso, dater et signer** les ${FORM_COPIES} exemplaires. Une question laissée sans réponse est un motif de retour du dossier.`,
      `**Faire attester par votre centre des finances publiques.** Vous lui remettez les deux premiers exemplaires. Le service atteste votre résidence au bas du verso, vous rend l'exemplaire destiné à Berne et conserve le sien pour s'assurer que les revenus sont imposés en France.`,
      `**Envoyer l'exemplaire attesté à l'AFC**, ${FTA_ADDRESS}, avec les justificatifs, par courrier international suivi. Gardez une copie complète : l'AFC précise qu'elle n'accuse pas réception des demandes.`,
    ],
  },
  {
    type: "p",
    text: `Après l'envoi, l'AFC vérifie la demande, peut réclamer des preuves supplémentaires, puis notifie sa décision par écrit et verse le montant sur le compte indiqué. Le numéro de dossier reçu avec le premier paiement est à reporter sur vos demandes suivantes. Côté délai de traitement, [l'AFC écrit seulement](${FTA_FOREIGN_FORMS_URL}) qu'il « peut prendre plusieurs mois » selon la quantité et la qualité des demandes : aucune durée n'est garantie.`,
  },
  { type: "h2", text: `Jusqu'à quand peut-on réclamer l'impôt anticipé suisse ?` },
  {
    type: "p",
    text: `Le droit au remboursement s'éteint si la demande n'est pas présentée dans les ${ch.sol.years} ans qui suivent la fin de l'année civile au cours de laquelle le dividende est échu. Un dividende versé en ${cliffYear} se réclame donc jusqu'au ${date(cliffIso, "fr")}, quel que soit le mois du versement.`,
  },
  {
    type: "table",
    caption: `Calendrier calculé le ${date(REVIEW_DATE, "fr")} à partir de la règle des ${ch.sol.years} ans, fin d'année civile. Source de la règle : AFC, délais de prescription du remboursement de l'impôt anticipé.`,
    headers: [`Année du dividende`, `Demande à faire parvenir à l'AFC`, `Situation au ${date(REVIEW_DATE, "fr")}`],
    rows: calendarRows("fr"),
  },
  {
    type: "p",
    text: `La doctrine française précise que la demande « doit parvenir » à l'AFC dans ce délai : c'est la réception à Berne qui compte, pas le cachet de la poste. Or l'attestation de votre centre des finances publiques s'obtient avant l'envoi et son délai ne dépend pas de vous. Pour les dividendes de ${cliffYear}, le dépôt au centre des finances publiques se fait donc maintenant, pas à Noël. Si vous détenez aussi des actions d'autres pays, [notre calendrier des délais de fin ${REVIEW_YEAR}](${articleHref("fr", YEAR_END_SLUG.fr)}) donne les années qui se ferment à la même date ailleurs.`,
  },
  { type: "h2", text: `Peut-on déposer plusieurs demandes par an ?` },
  {
    type: "p",
    text: `En règle générale, non : sur sa page consacrée au remboursement, l'AFC rappelle qu'un même ayant droit ne peut présenter qu'une seule demande par année, en application de l'ordonnance suisse sur l'impôt anticipé. Elle invite à regrouper les revenus et à ne les soumettre qu'une fois. La bonne pratique est donc une demande annuelle, déposée une fois l'année civile terminée et tous les justificatifs reçus, plutôt qu'un envoi après chaque dividende.`,
  },
  { type: "h2", text: `Que faire si le centre des impôts tarde à attester le formulaire ?` },
  {
    type: "p",
    text: `Relancez par écrit, en rappelant la date limite suisse, et gardez la preuve de la date à laquelle vous avez remis le formulaire. Le risque est réel : sans attestation, l'exemplaire destiné à Berne ne peut pas partir, et le délai suisse continue de courir.`,
  },
  {
    type: "p",
    text: `Le Conseil d'État s'est prononcé sur une situation de ce type dans [une décision du ${date(CE_DECISION_DATE, "fr")}, n° ${CE_DECISION_NUMBER}](${CE_URL}), mentionnée aux tables du recueil Lebon. D'après l'analyse publiée par la juridiction, une action demandant à l'État de réparer le préjudice né du paiement d'un impôt étranger resté à la charge du contribuable, du fait d'une faute de l'administration fiscale française, est recevable. Cette décision ne rouvre pas le délai suisse et ne garantit aucune indemnisation : elle rappelle surtout qu'un dépôt tardif auprès du centre des finances publiques est un risque que vous pouvez éviter. Sur le certificat de résidence demandé par les autres pays, [notre article sur le formulaire 5000](${articleHref("fr", RESIDENCE_CERT_SLUG.fr)}) explique quoi demander et à quel service.`,
  },
  { type: "h2", text: `Quelles erreurs font échouer une demande de remboursement suisse ?` },
  {
    type: "p",
    text: `Les échecs viennent rarement du calcul, presque toujours du dossier : une pièce absente, un formulaire périmé, une demande arrivée trop tard. Les erreurs ci-dessous sont à écarter avant l'envoi.`,
  },
  {
    type: "ul",
    items: [
      `**Compter sur la date d'envoi.** La demande doit être parvenue à l'AFC avant la fin de la troisième année civile.`,
      `**Envoyer sans tax voucher.** Les décomptes de coupons seuls ne suffisent plus depuis le ${date(TAX_VOUCHER_SINCE, "fr")}.`,
      `**Écrire les montants en euros.** Le formulaire exige des francs suisses dans les colonnes 6 à 8.`,
      `**Utiliser une copie ou une ancienne version du formulaire.** Les directives réservent le traitement aux formulaires officiels.`,
      `**Indiquer un QR-IBAN** ou un compte dont vous n'êtes pas titulaire.`,
      `**Envoyer une demande après chaque dividende** au lieu d'une demande annuelle regroupée.`,
      `**Oublier le prêt de titres.** Le questionnaire demande si vos actions étaient prêtées à la date du dividende : seul celui qui reçoit le vrai dividende, et non un paiement de compensation, peut prétendre au remboursement. Vérifiez les conditions de votre compte.`,
      `**Réclamer des revenus non déclarés en France.** Votre centre des finances publiques conserve un exemplaire précisément pour s'assurer de leur imposition.`,
    ],
  },
  {
    type: "p",
    text: `Ces erreurs ne sont pas propres à la Suisse : [notre article sur les motifs de rejet](${articleHref("fr", REJECTION_SLUG.fr)}) les replace dans le panorama des autres pays, utile si votre portefeuille en compte plusieurs.`,
  },
  { type: "h2", text: `Faut-il faire la démarche soi-même ou la déléguer ?` },
  {
    type: "p",
    text: `Pour un seul pays et quelques lignes de dividendes, la démarche suisse se fait très bien seul : le formulaire est gratuit et la procédure est stable. Le temps se concentre sur trois points : obtenir les tax vouchers, passer au centre des finances publiques et suivre un dossier que l'AFC n'accuse pas à réception.`,
  },
  {
    type: "p",
    text: `La délégation prend son sens quand les années et les pays s'additionnent, ou quand une échéance approche. Chez FiscalPlace, la rémunération est une commission au succès selon [une grille publiée](${href("fr", "pricing")}), avec un minimum de ${eur(PRICING.floorFee, "fr")} par dossier abouti : sur un petit trop-perçu, faire seul reste souvent plus rationnel, et [notre comparatif entre faire soi-même et déléguer](${articleHref("fr", DIY_SLUG.fr)}) donne les seuils pour en juger.`,
  },
  { type: "h2", text: `Questions fréquentes sur l'impôt anticipé suisse` },
  {
    type: "faq",
    items: [
      {
        question: `Mon courtier peut-il récupérer l'impôt anticipé suisse à ma place ?`,
        answer: `Rarement de lui-même. La Suisse n'offre pas aux particuliers de réduction à la source : l'impôt de ${pct(ch.statutoryRate, "fr")} est prélevé d'abord, puis l'excédent se réclame après coup. Certains établissements proposent un service de récupération, souvent payant. Demandez au vôtre s'il le fait et, dans tous les cas, s'il délivre le tax voucher.`,
      },
      {
        question: `Combien de temps faut-il pour être remboursé ?`,
        answer: `L'AFC indique que le traitement peut prendre plusieurs mois, selon la quantité et la qualité des demandes reçues, et qu'elle n'accuse pas réception. Aucun délai n'est garanti. Ajoutez le temps nécessaire à l'attestation de votre centre des finances publiques, avant l'envoi.`,
      },
      {
        question: `Le formulaire 83 est-il payant ?`,
        answer: `Non. Il se télécharge gratuitement sur le site de l'Administration fédérale des contributions, et l'attestation du centre des finances publiques est gratuite elle aussi. Les seuls coûts possibles sont l'envoi postal suivi et, selon votre établissement, la délivrance du tax voucher.`,
      },
      {
        question: `Puis-je réclamer plusieurs années sur un seul formulaire ?`,
        answer: `Oui. Les directives du formulaire prévoient qu'une demande contient tous les revenus échus pendant une même année et autorisent une seule demande pour plusieurs années. La doctrine française évoque une, deux ou trois années sur une même demande.`,
      },
      {
        question: `J'ai reçu des dividendes suisses en ${cliffYear} : est-il trop tard ?`,
        answer: `Pas encore. Les dividendes échus en ${cliffYear} se réclament jusqu'au ${date(cliffIso, "fr")}, à condition que la demande soit parvenue à l'AFC à cette date. Les dividendes de ${cliffYear - 1} sont prescrits depuis le ${date(deadlineIso(cliffYear - 1), "fr")}.`,
      },
      {
        question: `Que deviennent les ${pct(chTreaty, "fr")} que la Suisse garde ?`,
        answer: `Ils restent acquis à la Suisse : c'est le taux prévu par la convention. En France, ils ouvrent droit en règle générale à un crédit d'impôt, à déclarer avec vos revenus de source étrangère. Cette partie se traite dans votre déclaration de revenus française, pas avec le formulaire 83.`,
      },
      {
        question: `Mes actions suisses sont chez un courtier étranger : la démarche change-t-elle ?`,
        answer: `Le formulaire et le circuit sont les mêmes, puisqu'ils dépendent de votre résidence fiscale, pas du pays de votre courtier. La différence est pratique : obtenir le tax voucher peut demander plus d'insistance, et il faut vérifier si vos titres sont prêtés par défaut.`,
      },
    ],
  },
  { type: "h2", text: `Ce qu'il faut retenir` },
  {
    type: "p",
    text: `L'excédent d'impôt anticipé suisse n'est pas perdu : ${pct(chGap, "fr")} du dividende brut reviennent au résident de France qui dépose un formulaire 83 complet, attesté et arrivé à temps. Ne rien faire a un coût précis : chaque 31 décembre, une année entière de dividendes sort du délai, sans avertissement, et celle de ${cliffYear} sort le ${date(cliffIso, "fr")}.`,
  },
  {
    type: "p",
    text: `La prochaine étape utile est de chiffrer ce qui est en jeu, année par année, puis de demander vos tax vouchers. Si vous préférez ne pas mener la démarche seul, [notre service de récupération](${href("fr", "serviceRecovery")}) décrit l'accompagnement proposé et ses conditions, avec une commission due uniquement en cas de remboursement. Pour les autres pays de votre portefeuille, [le tableau des formulaires par pays](${articleHref("fr", FORMS_SLUG.fr)}) indique le bon imprimé.`,
  },
  {
    type: "ul",
    items: [
      `**Sources officielles, consultées le ${date(REVIEW_DATE, "fr")}.**`,
      `Administration fédérale des contributions (Suisse), [Remboursement de l'impôt anticipé](${FTA_REFUND_URL}) : demande en ligne ou par voie postale, délai de ${ch.sol.years} ans, une demande par année.`,
      `Administration fédérale des contributions, [page France](${FTA_FRANCE_URL}) : formulaire 83, version du ${date(FORM_VERSION_DATE, "fr")}.`,
      `Administration fédérale des contributions, [Demandes en remboursement de l'impôt anticipé à l'étranger](${FTA_FOREIGN_FORMS_URL}) : absence d'accusé de réception, durée de traitement, QR-IBAN.`,
      `Administration fédérale des contributions, [Délais de prescription du remboursement de l'impôt anticipé](${FTA_DEADLINES_URL}).`,
      `Direction générale des finances publiques, Bulletin officiel des finances publiques, [BOI-INT-CVB-CHE-10-20-30](${BOFIP_PROCEDURE_URL}), paragraphes 190 à 220 : circuit du formulaire 83, attestation, envoi à Berne.`,
      `Bulletin officiel des finances publiques, [BOI-FORM-000075](${BOFIP_FORM_URL}) : modèle du formulaire 83 et ses directives (version reproduite : 2005 ; le formulaire en vigueur est celui du site de l'AFC).`,
      `Conseil d'État, [décision du ${date(CE_DECISION_DATE, "fr")}, n° ${CE_DECISION_NUMBER}](${CE_URL}), analyse publiée par la juridiction.`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Estimer mon trop-perçu suisse`,
    note: `Gratuit, sans compte : le montant récupérable sur vos dividendes suisses, année par année.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `Swiss withholding tax and Form 83`,
    text: `Switzerland deducts a **${pct(ch.statutoryRate, "en")}** withholding tax (Verrechnungssteuer, "impôt anticipé") on dividends, while the France–Switzerland tax treaty caps the tax at **${pct(chTreaty, "en")}** for a French tax resident. The **${pct(chGap, "en")}** difference is reclaimed from the Swiss Federal Tax Administration (FTA) on **Form 83**, which your French tax office must certify first. The claim must reach Bern within **${ch.sol.years} years** of the end of the calendar year of the dividend: by ${date(cliffIso, "en")} for ${cliffYear} dividends. Checked on ${date(REVIEW_DATE, "en")}.`,
  },
  {
    type: "p",
    text: `You look at your statement: out of a Swiss dividend of 100, 65 arrives. Your broker flagged nothing, and nobody told you part of that deduction was yours to claim back. Take an illustrative case: Claire, a French tax resident, holds three Swiss stocks in a brokerage account. She finds out that the Swiss withholding tax exceeds, by ${pct(chGap, "en")} of the gross dividend, what the treaty lets Switzerland keep. That excess is recoverable, but never automatically.`,
  },
  {
    type: "p",
    text: `This guide follows the process in the order it happens: what is recoverable, the documents to gather, the seven steps of Form 83, the year-by-year calendar and the mistakes that sink a claim. Each rule points to the official page where we read it.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `What this article is not`,
    text: `General information, not an opinion on your personal situation. It covers dividends on Swiss shares held directly by an individual who is tax resident in France. Companies, substantial holdings, units in Swiss investment funds and estates follow different rules or forms.`,
  },
  { type: "h2", text: `How much of the ${pct(ch.statutoryRate, "en")} Swiss withholding tax can you get back?` },
  {
    type: "p",
    text: `A French tax resident can recover ${pct(chGap, "en")} of the gross dividend: Switzerland withholds ${pct(ch.statutoryRate, "en")}, and the France–Switzerland tax treaty of ${date(TREATY_DATE, "en")} caps its tax at ${pct(chTreaty, "en")} of the gross amount. Form 83 says so itself: column 6 is headed gross dividends "with a right to a refund of ${pct(chGap, "en")}".`,
  },
  {
    type: "callout",
    tone: "example",
    title: `Illustrative assumption`,
    text: `Worked example for ${chf(EX_GROSS, "en")} of gross Swiss dividends received over one year, a figure chosen to keep the arithmetic readable. Amounts are in Swiss francs, as the form requires. This is neither an estimate of your claim nor a promise of refund.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Withholding tax deducted by Switzerland (${pct(ch.statutoryRate, "en")})`,
    withheldAmount: chf(exWithheld, "en"),
    owedLabel: `Tax due under the treaty (${pct(chTreaty, "en")})`,
    owedAmount: chf(exOwed, "en"),
    treatyRef: `France–Switzerland treaty of ${date(TREATY_DATE, "en")}, Article 11`,
    recoverLabel: `To reclaim from the FTA (${pct(chGap, "en")})`,
    recoverAmount: chf(exRecover, "en"),
    footnote: `Calculation: ${chf(EX_GROSS, "en")} × (${pct(ch.statutoryRate, "en")} − ${pct(chTreaty, "en")}). The refund is paid in Swiss francs to the account named in the claim.`,
  },
  {
    type: "p",
    text: `The remaining ${pct(chTreaty, "en")} is not refunded by Switzerland. In France it gives rise, as a general rule, to a tax credit reported with your foreign-source income: a separate step, with the French tax authorities. For a quick estimate on your own amounts, [the simulator](${href("en", "simulator")}) applies the same rates, and [the Switzerland page](${countryHref("en", ch.slug.en)}) sums up the country data.`,
  },
  { type: "h2", text: `Who can claim the refund, and on which form?` },
  {
    type: "p",
    text: `Anyone domiciled abroad can claim a refund from the FTA if their country has a double taxation treaty with Switzerland. For a French resident the form is **Form 83**, free to download from [the FTA's France page](${FTA_FRANCE_URL}).`,
  },
  {
    type: "p",
    text: `Three conditions emerge from the questionnaire on the back of the form. You were resident in France on each dividend date. You are the beneficial owner of the shares: you hold them and collect the income for your own account. And the income is taxable in France. The FTA's file is in .qdf format: you open and complete it with the free Snapform Viewer software, then print it. The version online on ${date(REVIEW_DATE, "en")} was dated ${date(FORM_VERSION_DATE, "en")}.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Online or by post?`,
    text: `[The FTA's general page](${FTA_REFUND_URL}) says a refund can be requested either directly online or by post. For France, the official page offered on ${date(REVIEW_DATE, "en")} only Form 83 to complete, print and have certified, and we found no online-filing requirement there for French residents. The documented route is therefore paper. Check the page on the day you send: FTA procedures do change.`,
  },
  { type: "h2", text: `Which documents do you need before filling in Form 83?` },
  {
    type: "p",
    text: `You need Form 83 in ${FORM_COPIES} copies, evidence for each dividend and your bank details. The residence certificate is not a separate document: your French tax office stamps it directly on the back of the form.`,
  },
  {
    type: "table",
    caption: `Documents for a Swiss withholding tax refund claim by an individual resident in France. Source: Form 83 guidelines and French official tax guidance, read on ${date(REVIEW_DATE, "en")}.`,
    headers: [`Document`, `Who provides it`, `Watch out for`],
    rows: [
      [
        `Form 83, in ${FORM_COPIES} copies`,
        `You (FTA file)`,
        `Official form only, current version; one copy for Bern, one for your French tax office, one for you`,
      ],
      [
        `Residence certification`,
        `Your French tax office`,
        `Stamp and signature in the "Attestation" box on the back; the one item that depends on a third party`,
      ],
      [
        `Dividend statements`,
        `Your bank or broker`,
        `Security name, number of shares, gross dividend, due date, withholding tax deducted, in Swiss francs`,
      ],
      [
        `Tax voucher`,
        `The custodian bank`,
        `Required on top of the statements since ${date(TAX_VOUCHER_SINCE, "en")}, per the form guidelines`,
      ],
      [
        `Bank details`,
        `You`,
        `Ordinary IBAN, BIC, account holder's name; the FTA states it does not pay to a QR-IBAN`,
      ],
      [
        `Power of attorney`,
        `You, if someone else signs`,
        `Not needed when the representative is the bank, in France or Switzerland, holding the shares in custody`,
      ],
    ],
  },
  {
    type: "p",
    text: `The tax voucher is the item most often missing: not every intermediary issues it unprompted, and some charge for it. Ask for it now for each year concerned. If you are preparing several countries at once, [our "File ready in 60 minutes" guide](${href("en", "guide")}) lists the documents shared by Switzerland, the United States and Germany, so you only request them once.`,
  },
  { type: "h2", text: `How do you complete and send Form 83, step by step?` },
  {
    type: "p",
    text: `The process comes down to seven steps: sort, document, complete, sign, certify, send, follow up. The circuit is described in [French official tax guidance](${BOFIP_PROCEDURE_URL}) and in the guidelines printed at the end of the form.`,
  },
  {
    type: "ol",
    items: [
      `**Sort your Swiss dividends by calendar year.** One claim covers all dividends due in the same year; the form also allows several years on a single claim. Start with ${cliffYear}, the year whose window closes on ${date(cliffIso, "en")}.`,
      `**Gather the evidence.** One dividend statement and one tax voucher per dividend. Without them the FTA cannot match your claim to the tax it collected.`,
      `**Download Form 83** from the FTA's France page and open it with Snapform Viewer. The form guidelines prohibit copies and reproductions: do not reuse an old version found elsewhere.`,
      `**Complete the front, in Swiss francs.** One line per security: name, number of shares, due date, gross dividend in column 6. The purchase date is only required if you bought within the twelve months before the dividend. The form computes ${pct(chGap, "en")} of the total.`,
      `**Answer every question on the back, then date and sign** all ${FORM_COPIES} copies. An unanswered question is a reason for the file to be sent back.`,
      `**Have it certified by your French tax office** (centre des finances publiques). You hand in the first two copies. The office certifies your residence at the foot of the back page, returns the copy meant for Bern and keeps its own, to make sure the income is taxed in France.`,
      `**Send the certified copy to the FTA**, ${FTA_ADDRESS}, with the evidence, by tracked international post. Keep a full copy: the FTA states that it does not acknowledge receipt of claims.`,
    ],
  },
  {
    type: "p",
    text: `After sending, the FTA checks the claim, may ask for further evidence, then notifies its decision in writing and pays the amount to the account you named. The file number received with the first payment goes on your later claims. On processing time, [the FTA only says](${FTA_FOREIGN_FORMS_URL}) that it "may take several months" depending on the volume and quality of claims: no duration is guaranteed.`,
  },
  { type: "h2", text: `How long do you have to reclaim Swiss withholding tax?` },
  {
    type: "p",
    text: `The right to a refund lapses if the claim is not submitted within ${ch.sol.years} years of the end of the calendar year in which the dividend fell due. A dividend paid in ${cliffYear} can therefore be reclaimed until ${date(cliffIso, "en")}, whatever the month of payment.`,
  },
  {
    type: "table",
    caption: `Calendar computed on ${date(REVIEW_DATE, "en")} from the ${ch.sol.years}-year, calendar-year-end rule. Source of the rule: FTA, limitation periods for withholding tax refunds.`,
    headers: [`Dividend year`, `Claim must reach the FTA`, `Status on ${date(REVIEW_DATE, "en")}`],
    rows: calendarRows("en"),
  },
  {
    type: "p",
    text: `French guidance specifies that the claim "must reach" the FTA within that period: receipt in Bern is what counts, not the postmark. And the certification from your French tax office comes before sending, on a timetable you do not control. For ${cliffYear} dividends, the form goes to the tax office now, not at Christmas. If you also hold shares from other countries, [our end-of-${REVIEW_YEAR} deadline calendar](${articleHref("en", YEAR_END_SLUG.en)}) lists the years closing on the same date elsewhere.`,
  },
  { type: "h2", text: `Can you file several claims a year?` },
  {
    type: "p",
    text: `As a general rule, no: on its refund page, the FTA points out that the same claimant may submit only one claim per year, under the Swiss Withholding Tax Ordinance. It asks claimants to bundle their income and submit it once. Good practice is one annual claim, filed once the calendar year is over and all the evidence is in, rather than a mailing after each dividend.`,
  },
  { type: "h2", text: `What if the French tax office is slow to certify the form?` },
  {
    type: "p",
    text: `Chase in writing, quoting the Swiss deadline, and keep proof of the date you handed the form in. The risk is real: without certification the copy meant for Bern cannot leave, and the Swiss clock keeps running.`,
  },
  {
    type: "p",
    text: `France's Conseil d'État ruled on a situation of this kind in [a decision of ${date(CE_DECISION_DATE, "en")}, no. ${CE_DECISION_NUMBER}](${CE_URL}), reported in the Lebon tables. According to the analysis published by the court, an action asking the State to compensate the loss arising from a foreign tax left with the taxpayer because of a fault of the French tax administration is admissible. The decision does not reopen the Swiss deadline and guarantees no compensation: above all it is a reminder that handing the form in late is a risk you can avoid. On the residence certificate other countries ask for, [our article on Form 5000](${articleHref("en", RESIDENCE_CERT_SLUG.en)}) explains what to request and from which office.`,
  },
  { type: "h2", text: `Which mistakes sink a Swiss refund claim?` },
  {
    type: "p",
    text: `Failures rarely come from the arithmetic and almost always from the file: a missing document, an outdated form, a claim that arrived too late. These are the mistakes to rule out before sending.`,
  },
  {
    type: "ul",
    items: [
      `**Relying on the sending date.** The claim must have reached the FTA before the end of the third calendar year.`,
      `**Sending without a tax voucher.** Dividend statements alone have not been enough since ${date(TAX_VOUCHER_SINCE, "en")}.`,
      `**Writing amounts in euros.** The form requires Swiss francs in columns 6 to 8.`,
      `**Using a copy or an old version of the form.** The guidelines reserve processing for official forms.`,
      `**Giving a QR-IBAN** or an account you do not hold.`,
      `**Sending a claim after each dividend** instead of one bundled annual claim.`,
      `**Overlooking securities lending.** The questionnaire asks whether your shares were on loan on the dividend date: only the person receiving the real dividend, not a compensation payment, can claim the refund. Check your account terms.`,
      `**Claiming on income not declared in France.** Your French tax office keeps a copy precisely to make sure it is taxed.`,
    ],
  },
  {
    type: "p",
    text: `These mistakes are not specific to Switzerland: [our article on rejection reasons](${articleHref("en", REJECTION_SLUG.en)}) sets them against the other countries, which helps if your portfolio spans several.`,
  },
  { type: "h2", text: `Should you do it yourself or delegate?` },
  {
    type: "p",
    text: `For one country and a few dividend lines, the Swiss claim is perfectly doable on your own: the form is free and the procedure is stable. The time goes into three things: obtaining tax vouchers, visiting the tax office and following a file the FTA does not acknowledge.`,
  },
  {
    type: "p",
    text: `Delegating makes sense when years and countries add up, or when a deadline is close. At FiscalPlace the fee is a success commission on [a published grid](${href("en", "pricing")}), with a minimum of ${eur(PRICING.floorFee, "en")} per successful claim: on a small over-withholding, doing it yourself is often the more rational choice, and [our DIY versus delegating comparison](${articleHref("en", DIY_SLUG.en)}) gives the thresholds to judge by.`,
  },
  { type: "h2", text: `Frequently asked questions about Swiss withholding tax` },
  {
    type: "faq",
    items: [
      {
        question: `Can my broker reclaim Swiss withholding tax for me?`,
        answer: `Rarely on its own initiative. Switzerland offers individuals no relief at source: the ${pct(ch.statutoryRate, "en")} tax is deducted first, and the excess is reclaimed afterwards. Some institutions offer a reclaim service, often for a fee. Ask yours whether it does and, in any case, whether it issues the tax voucher.`,
      },
      {
        question: `How long does the refund take?`,
        answer: `The FTA says processing may take several months, depending on the volume and quality of the claims received, and that it does not acknowledge receipt. No timeframe is guaranteed. Add the time your French tax office needs to certify the form before you send it.`,
      },
      {
        question: `Do I have to pay for Form 83?`,
        answer: `No. It is a free download from the Swiss Federal Tax Administration's website, and the French tax office's certification is free as well. The only possible costs are tracked postage and, depending on your institution, the tax voucher.`,
      },
      {
        question: `Can I claim several years on one form?`,
        answer: `Yes. The form guidelines say a claim should contain all income due in the same year and allow a single claim for several years. French guidance mentions one, two or three years on the same claim.`,
      },
      {
        question: `I received Swiss dividends in ${cliffYear}: is it too late?`,
        answer: `Not yet. Dividends due in ${cliffYear} can be reclaimed until ${date(cliffIso, "en")}, provided the claim has reached the FTA by then. ${cliffYear - 1} dividends have been time-barred since ${date(deadlineIso(cliffYear - 1), "en")}.`,
      },
      {
        question: `What happens to the ${pct(chTreaty, "en")} Switzerland keeps?`,
        answer: `It stays with Switzerland: that is the treaty rate. In France it gives rise, as a general rule, to a tax credit reported with your foreign-source income. That part is handled in your French income tax return, not on Form 83.`,
      },
      {
        question: `My Swiss shares are with a foreign broker: does the process change?`,
        answer: `The form and the circuit are the same, because they depend on your tax residence, not on your broker's country. The difference is practical: getting the tax voucher may take more persistence, and you should check whether your shares are lent out by default.`,
      },
    ],
  },
  { type: "h2", text: `Key takeaways` },
  {
    type: "p",
    text: `Excess Swiss withholding tax is not lost: ${pct(chGap, "en")} of the gross dividend comes back to the French resident who files a complete Form 83, certified and received in time. Doing nothing has a precise cost: every 31 December a full year of dividends drops out of the window, without warning, and ${cliffYear} drops out on ${date(cliffIso, "en")}.`,
  },
  {
    type: "p",
    text: `The useful next step is to put a figure on what is at stake, year by year, then request your tax vouchers. If you would rather not run the process alone, [our recovery service](${href("en", "serviceRecovery")}) describes the support offered and its terms, with a commission due only if a refund is paid. For the other countries in your portfolio, [the table of forms by country](${articleHref("en", FORMS_SLUG.en)}) shows the right form.`,
  },
  {
    type: "ul",
    items: [
      `**Official sources, read on ${date(REVIEW_DATE, "en")}.**`,
      `Swiss Federal Tax Administration, [Refund of withholding tax](${FTA_REFUND_URL}) (in French): online or postal filing, ${ch.sol.years}-year deadline, one claim per year.`,
      `Swiss Federal Tax Administration, [France page](${FTA_FRANCE_URL}): Form 83, version of ${date(FORM_VERSION_DATE, "en")}.`,
      `Swiss Federal Tax Administration, [Withholding tax refund claims from abroad](${FTA_FOREIGN_FORMS_URL}): no acknowledgement of receipt, processing time, QR-IBAN.`,
      `Swiss Federal Tax Administration, [Limitation periods for withholding tax refunds](${FTA_DEADLINES_URL}).`,
      `French tax administration, official tax bulletin (BOFiP), [BOI-INT-CVB-CHE-10-20-30](${BOFIP_PROCEDURE_URL}), paragraphs 190 to 220: Form 83 circuit, certification, sending to Bern.`,
      `BOFiP, [BOI-FORM-000075](${BOFIP_FORM_URL}): Form 83 template and guidelines (version reproduced: 2005; the form in force is the one on the FTA's site).`,
      `Conseil d'État, [decision of ${date(CE_DECISION_DATE, "en")}, no. ${CE_DECISION_NUMBER}](${CE_URL}), analysis published by the court.`,
    ],
  },
  {
    type: "cta",
    routeKey: "simulator",
    label: `Estimate my Swiss over-withholding`,
    note: `Free, no account: the recoverable amount on your Swiss dividends, year by year.`,
  },
];

export const swissWithholdingTaxForm83: Article = {
  id: "swiss-withholding-tax-form-83",
  slug: {
    fr: "impot-anticipe-suisse-35-recuperer-formulaire-83",
    en: "swiss-withholding-tax-35-refund-form-83",
  },
  category: "problems",
  title: {
    fr: `Impôt anticipé suisse de ${pct(ch.statutoryRate, "fr")} : le récupérer pas à pas`,
    en: `Swiss ${pct(ch.statutoryRate, "en")} withholding tax: how to reclaim it`,
  },
  description: {
    fr: `Dividendes suisses : comment un résident français récupère ${pct(chGap, "fr")} sur les ${pct(ch.statutoryRate, "fr")} d'impôt anticipé. Formulaire 83, attestation, pièces, délai de ${ch.sol.years} ans, pièges.`,
    en: `Swiss dividends: how a French resident reclaims ${pct(chGap, "en")} of the ${pct(ch.statutoryRate, "en")} withholding tax. Form 83, tax office certification, documents, ${ch.sol.years}-year deadline, pitfalls.`,
  },
  updated: REVIEW_DATE,
  readingMinutes: 11,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["CH"],
};
