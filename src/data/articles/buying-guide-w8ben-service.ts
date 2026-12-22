import { formatCurrency, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, countryHref, href } from "@/lib/routes";
import { getCountryById, treatyRateFor } from "@/data/countries";
import { PRICING } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * COMPARISONS — buying guide for the W-8BEN / W-8BEN-E fixed-fee service.
 * Purchase angle only (do it yourself vs the broker's built-in path vs a paid
 * service vs a professional adviser). The line-by-line tutorial, the choice of
 * form and the expiry cohort live in three sibling articles, which this guide
 * links instead of repeating.
 *
 * Rates come from the data layer, prices from the pricing config. The US rules
 * quoted (validity, 30-day notice, signature, "do not send to the IRS",
 * electronic signature, FTIN on line 6a) were checked on 2026-12-22 against
 * the IRS pages listed at the end of each language version. Every time or
 * hourly-value figure in the cost tables is an explicitly labelled
 * illustrative assumption, not a measurement.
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
const pct0 = (rate: number, locale: Locale) => formatPercent(rate, locale, 0);

/** US rule: valid until the last day of the third calendar year after signature. */
const VALIDITY_YEARS = 3;
/** US rule: days to notify the payer after a change in circumstances. */
const CHANGE_NOTICE_DAYS = 30;
/** French consumer law, as restated in our terms of sale. */
const WITHDRAWAL_DAYS = 14;

/**
 * Break-even: gross US dividends per year above which ONE year of the avoided
 * rate gap exceeds the fixed fee. EUR and USD are treated at parity — a
 * simplification stated in the text wherever these figures appear.
 */
const roundUp10 = (n: number) => Math.ceil(n / 10) * 10;
const breakEvenIndividual = roundUp10(FIXED.w8ben / gapRate);
const breakEvenEntity = roundUp10(FIXED.w8benE / gapRate);

const DIVIDEND_SCENARIOS = [300, 1_000, 2_500, 5_000, 10_000];
const stakeRows = (locale: Locale) =>
  DIVIDEND_SCENARIOS.map((gross) => [
    usd(gross, locale),
    usd(gross * usTreaty, locale),
    usd(gross * us.statutoryRate, locale),
    usd(gross * gapRate, locale),
    usd(gross * gapRate * VALIDITY_YEARS, locale),
    pct0(FIXED.w8ben / (gross * gapRate * VALIDITY_YEARS), locale),
  ]);

/** ILLUSTRATIVE assumptions for the "real cost" table — not measurements. */
const HOURLY_VALUE = 40;
const DIY_HOURS_INDIVIDUAL = 1;
const DIY_HOURS_ENTITY = 4;
const SERVICE_HOURS = 0.25;

const IRS_W8BEN_URL = "https://www.irs.gov/forms-pubs/about-form-w-8-ben";
const IRS_W8BEN_INSTR_URL = "https://www.irs.gov/instructions/iw8ben";
const IRS_W8BENE_URL = "https://www.irs.gov/forms-pubs/about-form-w-8-ben-e";
const IRS_W8BENE_INSTR_URL = "https://www.irs.gov/instructions/iw8bene";
const IRS_REQUESTER_URL = "https://www.irs.gov/instructions/iw8";

/** Canonical slugs of the existing articles linked from the body. */
const S = {
  guide: { fr: "w-8ben-mode-demploi", en: "w-8ben-explained" },
  whichForm: { fr: "w-8ben-w-8ben-e-w-9-quel-formulaire", en: "w-8ben-vs-w-8ben-e-vs-w-9" },
  expiry: {
    fr: "w-8ben-signe-en-2023-expire-31-decembre-2026",
    en: "w-8ben-signed-2023-expires-31-december-2026",
  },
  brokers: { fr: "traitement-fiscal-par-courtier-compare", en: "broker-tax-handling-compared" },
  etfDomicile: { fr: "etf-domicile-irlande-ou-etats-unis", en: "etf-domicile-ireland-or-united-states" },
  reit: { fr: "reit-americains-piege-firpta", en: "us-reits-firpta-trap" },
  diy: { fr: "faire-soi-meme-vs-deleguer-remboursement", en: "diy-vs-delegating-your-refund-claim" },
  hiddenPricing: {
    fr: "pourquoi-les-prestataires-cachent-leurs-tarifs",
    en: "why-providers-hide-their-pricing",
  },
  doingNothing: {
    fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source",
    en: "true-cost-of-doing-nothing-withholding-tax",
  },
  pea: { fr: "pea-ou-compte-titres-dividendes-etrangers", en: "pea-vs-brokerage-account-foreign-dividends" },
} as const;

const a = (locale: Locale, key: keyof typeof S) => articleHref(locale, S[key][locale]);

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `En bref`,
    text: `Le formulaire W-8BEN est gratuit, tient sur une page et ne s'envoie jamais à l'administration américaine : vous le remettez à l'établissement qui détient vos titres. Si vous n'avez qu'un seul courtier et qu'il propose le formulaire dans son espace client, faites-le vous-même, vous n'avez besoin de personne. Un service payant comme notre forfait à ${eur(FIXED.w8ben, "fr")} (${eur(FIXED.w8benE, "fr")} pour une société, version W-8BEN-E) se justifie dans quatre cas : plusieurs établissements, une situation personnelle qui sort du cas simple, une entité, ou l'envie de ne plus surveiller la date d'expiration. L'enjeu est la différence entre ${pct(us.statutoryRate, "fr")} et ${pct(usTreaty, "fr")} de retenue sur chaque dividende américain, soit ${usd(1_000 * gapRate, "fr")} par an pour ${usd(1_000, "fr")} de dividendes bruts.`,
  },
  {
    type: "p",
    text: `Vous avez ouvert un relevé, et une ligne vous a arrêté : votre dividende américain a été amputé de ${pct(us.statutoryRate, "fr")}, alors que vous aviez lu partout que la convention fiscale entre la France et les États-Unis limitait la retenue à ${pct(usTreaty, "fr")}. Ou bien votre courtier vous réclame un « W-8BEN » avant le 31 décembre, avec un lien vers un document en anglais rempli de références au droit fiscal américain. Dans les deux cas, la même question se pose : faut-il s'en occuper seul, laisser faire le courtier, ou payer quelqu'un ?`,
  },
  {
    type: "p",
    text: `Prenons un cas illustratif, inventé pour les besoins de ce guide. Marc, résident fiscal français, détient des actions américaines dans trois établissements : une banque française, un courtier en ligne installé à l'étranger et un compte hérité de son père. Le premier ne lui a jamais rien demandé, le deuxième lui a fait signer un formulaire à l'ouverture en 2023, le troisième prélève ${pct(us.statutoryRate, "fr")} depuis toujours. Marc n'a pas un problème de formulaire, il en a trois, et chacun appelle une réponse différente. Ce guide est construit pour des situations comme la sienne.`,
  },
  {
    type: "p",
    text: `Le W-8BEN est le certificat par lequel une personne physique qui n'est pas américaine déclare son statut à l'établissement payeur et demande le taux de retenue prévu par la convention fiscale de son pays. Le W-8BEN-E joue le même rôle pour les sociétés et les autres entités. Nous vendons un service de préparation de ces deux formulaires : nous sommes donc juge et partie, et nous le disons. C'est pour cette raison que ce guide indique d'abord quand vous pouvez vous passer de nous, puis comment comparer les offres, la nôtre comprise, sur des critères que vous pouvez vérifier sans nous croire sur parole.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce que ce guide ne remplace pas`,
    text: `Si vous cherchez comment remplir le formulaire case par case, lisez notre [mode d'emploi du W-8BEN](${a("fr", "guide")}), qui le fait ligne par ligne. Si vous hésitez entre W-8BEN, W-8BEN-E et W-9, le [comparatif des trois formulaires](${a("fr", "whichForm")}) tranche en trente secondes. Si votre formulaire date de 2023, l'[article sur l'échéance du 31 décembre 2026](${a("fr", "expiry")}) donne les dates et les étapes du renouvellement. Le présent guide traite une autre question : par qui le faire faire, et à quel prix.`,
  },

  { type: "h2", text: `Avez-vous seulement besoin d'un service pour votre W-8BEN ?` },
  {
    type: "p",
    text: `Avant de comparer des offres, il faut savoir si vous êtes acheteur. Trois vérifications suffisent, et aucune ne coûte un euro.`,
  },
  {
    type: "ol",
    items: [
      `**Regardez le taux prélevé sur votre dernier dividende américain.** Si la retenue correspond à ${pct(usTreaty, "fr")} du montant brut, un certificat valide est déjà en place chez cet établissement : il vous reste seulement à connaître sa date d'expiration. Si elle correspond à ${pct(us.statutoryRate, "fr")}, il manque un formulaire, ou celui que vous aviez signé n'est plus valable.`,
      `**Cherchez le formulaire dans votre espace client.** Beaucoup de courtiers en ligne l'intègrent à l'ouverture de compte ou dans une rubrique « profil fiscal ». Dans ce cas, vous répondez à quelques questions, vous signez électroniquement, et c'est terminé. Notre [comparatif du traitement fiscal par courtier](${a("fr", "brokers")}) décrit trois mécanismes différents, sources à l'appui.`,
      `**Demandez à votre banque si elle a le statut d'intermédiaire qualifié.** Certains établissements ont conclu avec l'administration fiscale américaine (l'IRS) un accord dit « qualified intermediary ». Ils peuvent alors appliquer le taux conventionnel à partir de leur propre dossier client, sans vous faire signer de W-8BEN. Si c'est le cas du vôtre et que le taux prélevé est le bon, vous n'avez rien à acheter.`,
    ],
  },
  {
    type: "p",
    text: `Si ces trois vérifications vous donnent satisfaction, arrêtez-vous là : notre [vérificateur de W-8BEN](${href("fr", "w8benChecker")}) vous indiquera gratuitement la date d'expiration à noter dans votre agenda, et vous n'avez aucune raison de dépenser ${eur(FIXED.w8ben, "fr")}. La suite du guide s'adresse aux autres : ceux dont le relevé affiche ${pct(us.statutoryRate, "fr")}, ceux qui ont plusieurs comptes, ceux dont la situation n'entre pas dans les cases, et ceux qui détiennent leurs titres au travers d'une société.`,
  },
  {
    type: "table",
    caption: `Ce que l'absence de certificat valide coûte, selon le montant de vos dividendes américains bruts. Taux issus de notre base de données pour un résident fiscal français, à titre indicatif. Dernière colonne : poids du forfait à ${eur(FIXED.w8ben, "fr")} rapporté à l'écart cumulé, en assimilant un euro à un dollar par simplification.`,
    headers: [
      `Dividendes bruts par an`,
      `Retenue à ${pct(usTreaty, "fr")}`,
      `Retenue à ${pct(us.statutoryRate, "fr")}`,
      `Écart par an`,
      `Écart sur ${VALIDITY_YEARS} ans`,
      `Forfait / écart cumulé`,
    ],
    rows: stakeRows("fr"),
  },
  {
    type: "p",
    text: `Ce tableau ne dit pas que notre forfait vous fait gagner ces sommes : le même résultat s'obtient gratuitement si vous remplissez correctement le formulaire vous-même. Il indique seulement la taille de l'enjeu. En dessous d'environ ${usd(breakEvenIndividual, "fr")} de dividendes américains bruts par an, l'écart d'une année ne couvre même pas le prix du forfait : à ce niveau, faites-le seul, ou acceptez de prendre le temps de bien le faire.`,
  },

  { type: "h2", text: `Comment choisir un service de W-8BEN ou de W-8BEN-E ?` },
  {
    type: "p",
    text: `Un service de préparation de formulaire ne vend pas le formulaire, qui est public et gratuit sur le site de l'IRS. Il vend trois choses : du temps, une vérification, et un suivi. Les critères qui suivent sont classés du plus important au plus accessoire. Les trois premiers sont éliminatoires : un prestataire qui échoue sur l'un d'eux ne mérite pas d'être comparé sur les suivants.`,
  },
  { type: "h3", text: `Critère 1 : le prestataire décrit-il correctement ce qu'il fait ?` },
  {
    type: "p",
    text: `Les instructions officielles du formulaire sont sans ambiguïté : le W-8BEN ne s'envoie pas à l'IRS, il se remet à la personne qui vous le demande, c'est-à-dire à votre courtier ou à votre banque. Un prestataire qui promet un « dépôt auprès de l'IRS », un « enregistrement officiel » ou un « numéro de dossier américain » pour un W-8BEN décrit une démarche qui n'existe pas. Soit il se trompe, soit il vous trompe. Dans les deux cas, passez votre chemin. Nous employons nous-mêmes le mot « dépôt » par commodité, et il faut l'entendre ainsi : la remise du formulaire signé à chacun de vos établissements teneurs de compte.`,
  },
  { type: "h3", text: `Critère 2 : qui signe le formulaire ?` },
  {
    type: "p",
    text: `Vous, et vous seul. Le W-8BEN se signe sous peine de parjure, et les instructions de l'IRS exigent la signature du bénéficiaire effectif des revenus. Un mandataire ne peut signer à votre place qu'avec une procuration en bonne et due forme jointe au formulaire. Un service sérieux prépare, vérifie, explique, puis vous rend la main pour la signature. Méfiez-vous de toute offre qui propose de « signer pour vous » sans vous parler de procuration : elle vous fait porter la responsabilité d'une déclaration que vous n'avez pas lue. Sachez aussi que taper son nom dans la case de signature ne constitue pas une signature électronique valable : c'est l'établissement destinataire qui décide s'il accepte une signature électronique, et sous quelle forme.`,
  },
  { type: "h3", text: `Critère 3 : le prix est-il affiché, et complet ?` },
  {
    type: "p",
    text: `Un forfait de préparation de formulaire est une prestation simple, qui se prête à un prix public. Si vous devez demander un devis, remplir un formulaire de contact ou « réserver un appel découverte » pour connaître le tarif d'un W-8BEN, vous savez déjà quelque chose sur le prestataire. Nous avons consacré un article entier aux raisons pour lesquelles [certains prestataires cachent leurs tarifs](${a("fr", "hiddenPricing")}). Vérifiez aussi ce que le prix recouvre : un exemplaire par établissement est-il compris, ou chaque compte supplémentaire est-il facturé ? Le rappel avant expiration est-il inclus, ou vendu sous forme d'abonnement ? Notre [grille tarifaire](${href("fr", "pricing")}) répond à ces questions noir sur blanc : ${eur(FIXED.w8ben, "fr")} pour une personne physique, ${eur(FIXED.w8benE, "fr")} pour une entité, un exemplaire prêt à signer pour chacun de vos établissements dans le même forfait.`,
  },
  { type: "h3", text: `Critère 4 : la partie conventionnelle est-elle traitée, ou laissée à votre appréciation ?` },
  {
    type: "p",
    text: `La partie II du W-8BEN, celle où vous revendiquez le bénéfice de la convention fiscale, est celle qui déclenche le taux de ${pct(usTreaty, "fr")}. Si elle est vide ou incohérente, l'établissement applique ${pct(us.statutoryRate, "fr")}, et rien ne vous en avertit. Demandez au prestataire comment il traite cette partie : pays de résidence, cohérence avec l'adresse de la partie I, numéro fiscal étranger en ligne 6a, et, pour les rares situations qui l'exigent, la ligne 10 sur les taux et conditions particuliers. Un simple outil de saisie qui recopie vos réponses dans un PDF ne vérifie rien de tout cela.`,
  },
  { type: "h3", text: `Critère 5 : que se passe-t-il si votre courtier refuse le formulaire ?` },
  {
    type: "p",
    text: `Aucun prestataire ne peut vous garantir que votre établissement acceptera le document : c'est lui, et lui seul, qui décide. Certains imposent leur propre parcours en ligne et refusent tout PDF extérieur. D'autres exigent un original papier, d'autres encore une version de substitution à leur en-tête. La bonne question à poser avant d'acheter est donc : « que faites-vous si mon courtier demande une correction ou un autre format ? » La réponse attendue est un engagement écrit sur la façon dont le document sera repris. La réponse inquiétante est le silence.`,
  },
  { type: "h3", text: `Critère 6 : l'échéance est-elle suivie ?` },
  {
    type: "p",
    text: `Un W-8BEN reste valable jusqu'au dernier jour de la troisième année civile qui suit celle de sa signature. Un formulaire signé en mars 2024 expire donc le 31 décembre 2027. L'expiration ne produit aucun message : le taux plein revient au premier dividende de l'année suivante. Un service qui prépare le formulaire sans noter l'échéance ne règle que la moitié du problème. Notre forfait comprend un rappel avant l'expiration. Si vous préférez un suivi continu de plusieurs portefeuilles, il existe un [abonnement de suivi](${href("fr", "serviceMonitoring")}) distinct, dont le prix figure dans la même grille.`,
  },
  { type: "h3", text: `Critère 7 : vos données sont-elles traitées avec sérieux ?` },
  {
    type: "p",
    text: `Pour préparer un W-8BEN, il faut votre identité, votre date de naissance, votre adresse et votre numéro fiscal. Ce sont exactement les données qu'un fraudeur recherche. Avant de les confier à quiconque, vérifiez l'identité légale du prestataire dans ses mentions légales, l'existence d'une politique de confidentialité lisible et la finalité annoncée du traitement. Notre page [sécurité et confidentialité](${href("fr", "security")}) décrit notre pratique. Fuyez les sites qui imitent la présentation de l'IRS ou qui laissent croire à un caractère officiel : le seul site officiel est irs.gov, et le formulaire y est gratuit.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `La liste de contrôle à garder sous les yeux avant de payer`,
    text: `Le prestataire dit-il clairement que le formulaire va à votre courtier et non à l'IRS ? Signez-vous vous-même ? Le prix est-il public, et couvre-t-il tous vos comptes ? La partie conventionnelle est-elle vérifiée par quelqu'un ? Un engagement écrit précise-t-il ce qui se passe si le courtier demande une correction ? L'échéance est-elle notée et rappelée ? Les mentions légales identifient-elles une personne morale réelle ? Le droit de rétractation est-il mentionné ? Huit questions, huit réponses par oui ou par non. En dessous de six « oui », cherchez ailleurs, ou faites-le vous-même.`,
  },
  { type: "h3", text: `Les pièges que nous voyons le plus souvent` },
  {
    type: "ul",
    items: [
      `**L'ITIN vendu en supplément.** Un numéro fiscal américain (ITIN) n'est pas nécessaire pour remplir un W-8BEN lorsque vous indiquez votre numéro fiscal français en ligne 6a. Un prestataire qui vous en vend un « pour sécuriser le formulaire » facture une démarche inutile. L'ITIN sert dans certains cas précis de remboursement après coup, que décrit notre [page consacrée à l'ITIN](${href("fr", "serviceItin")}).`,
      `**L'abonnement déguisé.** Un prix d'appel bas, puis un prélèvement annuel « de maintien de validité ». Un W-8BEN n'a pas besoin d'être maintenu : il vaut jusqu'à son échéance, sauf changement de situation.`,
      `**La facturation par compte.** Les informations étant identiques d'un établissement à l'autre, préparer un deuxième exemplaire ne demande presque aucun travail. Un tarif multiplié par le nombre de comptes n'a pas de justification technique.`,
      `**La promesse de rétroactivité.** Un formulaire signé aujourd'hui ne corrige pas les retenues d'hier. Quiconque laisse entendre le contraire confond deux démarches : la prévention, qui passe par le W-8BEN, et la [récupération du trop-perçu](${href("fr", "serviceRecovery")}), qui est une procédure distincte, plus longue et à l'issue incertaine.`,
      `**Le mauvais formulaire.** Une personne née aux États-Unis ou titulaire d'une carte verte relève en principe du W-9, pas du W-8BEN. Un prestataire qui ne pose pas la question en tout premier vous expose à signer une déclaration inexacte.`,
    ],
  },

  { type: "h2", text: `Quel est le meilleur service pour remplir un W-8BEN ?` },
  {
    type: "p",
    text: `Il n'existe pas de meilleur service dans l'absolu, et quiconque publie un classement numéroté sur ce sujet vous vend quelque chose. La bonne solution dépend de quatre éléments : le nombre d'établissements concernés, la simplicité de votre situation fiscale, la nature du titulaire du compte (vous ou une société) et le temps que vous acceptez d'y passer. Nous distinguons six profils.`,
  },
  { type: "h3", text: `Profil 1 : un seul courtier, qui propose le formulaire en ligne` },
  {
    type: "p",
    text: `Le meilleur choix est le parcours de votre courtier. Il est gratuit, il produit un document que l'établissement accepte par construction, et il prend moins de dix minutes. Gardez notre [mode d'emploi](${a("fr", "guide")}) ouvert à côté pour comprendre ce que vous signez. Payer un service dans cette situation serait une dépense sans contrepartie, et nous vous le déconseillons.`,
  },
  { type: "h3", text: `Profil 2 : un seul établissement, qui demande un formulaire PDF ou papier` },
  {
    type: "p",
    text: `Faites-le vous-même si vous lisez l'anglais administratif sans difficulté et si votre situation est simple : une seule nationalité, une seule adresse, une résidence fiscale française stable. Comptez une heure la première fois, lecture des instructions comprise. Le forfait devient raisonnable si vous préférez qu'un tiers relise la partie conventionnelle, ou si vos dividendes américains dépassent nettement ${usd(breakEvenIndividual, "fr")} par an, parce qu'une erreur silencieuse coûterait alors plus que la vérification.`,
  },
  { type: "h3", text: `Profil 3 : plusieurs comptes dans plusieurs établissements` },
  {
    type: "p",
    text: `C'est le cas de Marc, et c'est le cas où un forfait unique a le plus de sens. Chaque établissement veut son exemplaire, chacun a son canal de remise, et les informations doivent être strictement identiques partout. Une adresse écrite de deux façons ou un numéro fiscal oublié sur un exemplaire suffit à créer une incohérence. Un service qui prépare l'ensemble à partir d'un seul dossier, avec la marche à suivre pour chaque établissement, fait gagner du temps et supprime ce risque. Vérifiez seulement que le prix couvre tous les exemplaires.`,
  },
  { type: "h3", text: `Profil 4 : une situation personnelle qui sort du cas simple` },
  {
    type: "p",
    text: `Vous avez changé de pays de résidence récemment, votre adresse postale diffère de votre adresse de résidence, vous vivez entre deux pays, un tiers gère votre compte sous mandat, ou vous êtes né aux États-Unis sans y avoir vécu. Dans ces situations, la difficulté tient à la qualification de votre situation, pas à la saisie du formulaire. Un service de préparation peut vous aider pour les quatre premières. La dernière peut relever du W-9 et d'obligations déclaratives américaines : elle sort du champ d'un forfait et appelle l'avis d'un avocat fiscaliste ou d'un expert-comptable qui connaît la fiscalité américaine. Nous vous le dirons si vous nous posez la question, et nous ne vous vendrons pas un formulaire inadapté.`,
  },
  { type: "h3", text: `Profil 5 : une société, une holding patrimoniale, une société civile` },
  {
    type: "p",
    text: `Le W-8BEN-E compte huit pages et une trentaine de statuts possibles au titre de la réglementation FATCA. L'entité doit se classer deux fois : une fois pour la retenue à la source, une fois pour FATCA. Pour bénéficier de la convention, elle doit en outre cocher la clause de limitation des avantages qui correspond à sa situation. Une holding qui ne détient que des titres n'a pas le même statut qu'une société commerciale en activité, et une société civile fiscalement translucide en France pose une question de qualification que le formulaire ne résout pas à votre place. Ici, l'accompagnement se justifie presque toujours : notre forfait à ${eur(FIXED.w8benE, "fr")} comprend le questionnaire de classification. Si votre structure est complexe (trust, société de personnes étrangère, chaîne de détention sur plusieurs pays), le bon interlocuteur est un conseil fiscal, et nous vous orienterons vers cette voie plutôt que de vous vendre un forfait qui n'y répond pas.`,
  },
  { type: "h3", text: `Profil 6 : vous ne voulez plus y penser` },
  {
    type: "p",
    text: `Votre situation est simple, vous sauriez le faire, mais vous savez aussi que vous oublierez l'échéance dans trois ans. C'est une raison parfaitement légitime de déléguer, et c'est souvent la vraie. Dans ce cas, comparez surtout le suivi : qui vous prévient, quand, et que se passe-t-il au renouvellement.`,
  },
  {
    type: "table",
    caption: `Quelle voie pour quel profil : notre appréciation, à adapter à votre situation.`,
    headers: [`Votre situation`, `Voie la plus adaptée`, `Un service payant se justifie-t-il ?`],
    rows: [
      [`Un courtier, formulaire intégré en ligne`, `Parcours du courtier`, `Non`],
      [`Un établissement, formulaire PDF, situation simple`, `Le faire soi-même avec un guide`, `Rarement, sauf montants élevés`],
      [`Plusieurs établissements`, `Forfait unique couvrant tous les exemplaires`, `Oui, le plus souvent`],
      [`Déménagement, double adresse, mandat de gestion`, `Forfait avec vérification humaine`, `Oui`],
      [`Naissance aux États-Unis, carte verte`, `Conseil fiscal (W-9 probable)`, `Non : ce n'est pas le bon formulaire`],
      [`Société, holding, société civile`, `Forfait W-8BEN-E ou conseil fiscal`, `Oui, presque toujours`],
      [`Trust, société de personnes, structure sur plusieurs pays`, `Avocat fiscaliste`, `Non : un forfait ne suffit pas`],
    ],
  },
  {
    type: "p",
    text: `Si vous comparez plusieurs prestataires pour un même profil, classez-les dans cet ordre : exactitude de la description de la démarche, prix complet et public, vérification humaine de la partie conventionnelle, sort du document en cas de refus du courtier, suivi de l'échéance, délai de préparation. Le délai vient en dernier, parce qu'un jour de plus ne change rien : seule compte la date du prochain dividende.`,
  },
  {
    type: "cta",
    routeKey: "w8benChecker",
    label: `Vérifier la date d'expiration de mon W-8BEN`,
    note: `Gratuit, sans compte : commencez par savoir si vous avez quelque chose à faire.`,
  },

  { type: "h2", text: `Quelle est la différence entre le faire soi-même, passer par son courtier et payer un service ?` },
  {
    type: "p",
    text: `Les quatre voies aboutissent au même document, signé par vous et remis au même destinataire. Elles se distinguent par celui qui porte le travail de qualification, par celui qui vérifie, et par ce qui se passe trois ans plus tard.`,
  },
  {
    type: "table",
    caption: `Les quatre façons d'obtenir un W-8BEN valide, comparées. Prix du forfait issus de notre grille publiée ; les honoraires d'un conseil dépendent de chaque cabinet et ne sont pas chiffrés ici.`,
    headers: [``, `Parcours intégré du courtier`, `PDF de l'IRS rempli seul`, `Service à forfait`, `Conseil fiscal (avocat, expert-comptable)`],
    rows: [
      [`Prix`, `Gratuit`, `Gratuit`, `${eur(FIXED.w8ben, "fr")} (particulier), ${eur(FIXED.w8benE, "fr")} (entité) chez FiscalPlace`, `Sur devis, au temps passé`],
      [`Qui qualifie votre situation ?`, `Vous, guidé par des questions fermées`, `Vous, avec les instructions de l'IRS`, `Le prestataire, à partir de vos réponses`, `Le conseil, qui engage sa responsabilité professionnelle`],
      [`Qui vérifie la partie conventionnelle ?`, `Le parcours la préremplit en général`, `Personne`, `Le prestataire`, `Le conseil`],
      [`Acceptation par l'établissement`, `Acquise par construction`, `Selon le format exigé`, `Selon le format exigé`, `Selon le format exigé`],
      [`Plusieurs comptes`, `Une démarche par courtier`, `Un exemplaire à refaire par établissement`, `Un dossier, un exemplaire par établissement`, `Possible, facturé au temps`],
      [`Suivi de l'échéance`, `Variable : certains relancent, d'autres non`, `À votre charge`, `Rappel avant expiration`, `Rarement proposé`],
      [`Conseil personnalisé`, `Non`, `Non`, `Non : démarche administrative`, `Oui`],
      [`Adapté aux entités`, `Parfois`, `Difficile`, `Oui, hors structures complexes`, `Oui, y compris structures complexes`],
    ],
  },
  { type: "h3", text: `Et la différence entre le W-8BEN, le W-8BEN-E et le W-9 ?` },
  {
    type: "p",
    text: `Le choix du formulaire précède le choix du prestataire, et il n'est pas libre : il découle de votre statut. Le tableau ci-dessous résume l'essentiel du point de vue de l'acheteur. Le détail figure dans notre [comparatif des trois formulaires](${a("fr", "whichForm")}).`,
  },
  {
    type: "table",
    caption: `Les trois certificats du point de vue de l'acheteur d'un service. Formulaires W-8BEN et W-8BEN-E : révision d'octobre 2021, en vigueur selon le site de l'IRS consulté le 22 décembre 2026.`,
    headers: [``, `W-8BEN`, `W-8BEN-E`, `W-9`],
    rows: [
      [`Titulaire du compte`, `Personne physique non américaine`, `Société ou entité non américaine`, `Personne américaine (citoyen, carte verte, résident fiscal)`],
      [`Longueur`, `1 page`, `8 pages`, `1 page`],
      [`Difficulté réelle`, `Faible, si la situation est simple`, `Élevée : double classification et clause de limitation des avantages`, `Faible, mais conséquences déclaratives lourdes`],
      [`Le faire seul est-il raisonnable ?`, `Oui, dans la majorité des cas`, `Seulement si vous connaissez le statut FATCA de l'entité`, `Oui, mais avec un conseil pour la suite`],
      [`Notre forfait`, `${eur(FIXED.w8ben, "fr")}`, `${eur(FIXED.w8benE, "fr")}`, `Non proposé`],
      [`Durée de validité`, `Fin de la 3e année civile suivant la signature`, `Même règle en général, avec des exceptions selon le statut`, `Sans échéance, sauf changement`],
    ],
  },
  {
    type: "p",
    text: `Un mot sur la différence de prix entre les deux forfaits. Elle tient au travail de qualification : pour une personne physique, la question se limite à « où êtes-vous résident fiscal ? ». Pour une entité, il faut établir sa nature, son activité, l'origine de ses revenus, parfois l'identité des personnes qui la contrôlent. Le questionnaire est plus long, et la relecture aussi.`,
  },

  { type: "h2", text: `Combien coûte réellement un W-8BEN, selon la voie choisie ?` },
  {
    type: "p",
    text: `Le formulaire est gratuit, mais votre temps ne l'est pas, et une erreur non plus. Le tableau suivant additionne le prix payé et une estimation du temps passé. Les durées et la valeur de l'heure sont des **hypothèses fictives**, choisies pour illustrer le raisonnement : ${eur(HOURLY_VALUE, "fr")} de l'heure, ${DIY_HOURS_INDIVIDUAL} heure pour un premier W-8BEN rempli seul, ${DIY_HOURS_ENTITY} heures pour un premier W-8BEN-E, un quart d'heure pour répondre à un questionnaire et signer. Remplacez ces chiffres par les vôtres : si vous lisez les instructions de l'IRS en vingt minutes, le calcul change.`,
  },
  {
    type: "table",
    caption: `Coût complet illustratif par voie. Hypothèses fictives : heure valorisée ${eur(HOURLY_VALUE, "fr")}, durées indiquées dans le texte. Aucune de ces durées n'est une mesure.`,
    headers: [`Voie`, `Prix payé`, `Temps estimé (hypothèse)`, `Temps valorisé`, `Coût complet illustratif`],
    rows: [
      [`W-8BEN par le parcours du courtier`, eur(0, "fr"), `10 minutes`, eur(Math.round(HOURLY_VALUE / 6), "fr"), eur(Math.round(HOURLY_VALUE / 6), "fr")],
      [`W-8BEN rempli seul (PDF)`, eur(0, "fr"), `${DIY_HOURS_INDIVIDUAL} heure`, eur(HOURLY_VALUE * DIY_HOURS_INDIVIDUAL, "fr"), eur(HOURLY_VALUE * DIY_HOURS_INDIVIDUAL, "fr")],
      [`W-8BEN par notre forfait`, eur(FIXED.w8ben, "fr"), `15 minutes`, eur(HOURLY_VALUE * SERVICE_HOURS, "fr"), eur(FIXED.w8ben + HOURLY_VALUE * SERVICE_HOURS, "fr")],
      [`W-8BEN-E rempli seul (PDF)`, eur(0, "fr"), `${DIY_HOURS_ENTITY} heures`, eur(HOURLY_VALUE * DIY_HOURS_ENTITY, "fr"), eur(HOURLY_VALUE * DIY_HOURS_ENTITY, "fr")],
      [`W-8BEN-E par notre forfait`, eur(FIXED.w8benE, "fr"), `30 minutes`, eur(HOURLY_VALUE / 2, "fr"), eur(FIXED.w8benE + HOURLY_VALUE / 2, "fr")],
      [`Conseil fiscal`, `Sur devis`, `Variable`, `Variable`, `À demander au cabinet`],
    ],
  },
  {
    type: "p",
    text: `La lecture honnête de ce tableau est la suivante. Pour un particulier, le forfait n'est pas moins cher que le faire seul : avec ces hypothèses, il coûte même un peu plus. Ce que vous achetez, c'est la vérification et le suivi, pas une économie. Pour une entité, le rapport s'inverse, parce que le temps d'apprentissage du W-8BEN-E est long et que le risque d'erreur de classification est réel. Dans tous les cas, le coût à comparer n'est pas le prix du formulaire : c'est ce prix rapporté à l'écart de retenue qu'un formulaire mal rempli ou expiré laisse courir, soit ${usd(1_000 * gapRate, "fr")} par an pour ${usd(1_000, "fr")} de dividendes bruts.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Retenue sans certificat valide (${pct(us.statutoryRate, "fr")})`,
    withheldAmount: usd(2_500 * us.statutoryRate, "fr"),
    owedLabel: `Retenue avec W-8BEN valide (${pct(usTreaty, "fr")})`,
    owedAmount: usd(2_500 * usTreaty, "fr"),
    treatyRef: `Convention France–États-Unis · dividendes de portefeuille`,
    recoverLabel: `Écart évité chaque année`,
    recoverAmount: usd(2_500 * gapRate, "fr"),
    footnote: `Exemple illustratif pour ${usd(2_500, "fr")} de dividendes américains bruts par an. Taux indicatifs issus de notre base de données.`,
  },
  {
    type: "p",
    text: `Quelques coûts annexes méritent d'être connus avant de choisir. Un [certificat de résidence fiscale](${href("fr", "serviceResidenceCert")}) n'est pas nécessaire pour un W-8BEN : ne le payez pas pour cette démarche. Un ITIN non plus, comme indiqué plus haut. L'[abonnement de suivi](${href("fr", "serviceMonitoring")}), à ${eur(PRICING.subscription.yearly, "fr")} par an ou ${eur(PRICING.subscription.monthly, "fr")} par mois dans notre grille, s'adresse à ceux qui veulent une surveillance continue de plusieurs portefeuilles et de plusieurs pays : pour un seul W-8BEN, le rappel compris dans le forfait suffit.`,
  },

  { type: "h2", text: `Quelles sont les alternatives à un service payant de W-8BEN ?` },
  {
    type: "p",
    text: `Les alternatives sont de deux ordres : d'autres façons d'obtenir le formulaire, et des façons de ne pas en avoir besoin. Nous les passons toutes en revue, y compris celles qui ne nous rapportent rien.`,
  },
  { type: "h3", text: `Remplir le formulaire soi-même` },
  {
    type: "p",
    text: `C'est l'alternative la plus évidente et, pour beaucoup de lecteurs, la meilleure. Le formulaire et ses instructions sont téléchargeables sur le site de l'IRS. **Avantages :** gratuité, maîtrise complète, aucune donnée personnelle confiée à un tiers. **Limites :** les instructions sont en anglais et renvoient au droit américain ; personne ne relit ; l'échéance reste à votre charge. Notre [mode d'emploi ligne par ligne](${a("fr", "guide")}) est écrit pour rendre cette voie praticable.`,
  },
  { type: "h3", text: `Utiliser le parcours intégré de votre courtier` },
  {
    type: "p",
    text: `**Avantages :** gratuit, rapide, accepté d'office. **Limites :** il ne vaut que pour ce courtier, il ne vous explique pas ce que vous signez, et tous les établissements n'en proposent pas. Certains relancent leurs clients avant l'expiration, d'autres laissent le taux plein revenir sans prévenir : renseignez-vous auprès du vôtre.`,
  },
  { type: "h3", text: `Détenir ses titres chez un intermédiaire qualifié` },
  {
    type: "p",
    text: `Un établissement qui a le statut d'intermédiaire qualifié peut appliquer le taux conventionnel sans W-8BEN signé par vous, à partir des justificatifs qu'il détient déjà. **Avantage :** aucune démarche. **Limites :** vous dépendez de la qualité du dossier tenu par l'établissement, et vous n'avez aucun moyen simple de le vérifier, hormis le taux réellement prélevé sur vos relevés. Changer d'établissement uniquement pour cette raison est rarement rationnel : comparez d'abord les frais de courtage et de tenue de compte.`,
  },
  { type: "h3", text: `Passer par des fonds domiciliés en Europe plutôt que par des titres américains en direct` },
  {
    type: "p",
    text: `Lorsque vous détenez un fonds indiciel domicilié en Irlande ou au Luxembourg, la retenue américaine est supportée par le fonds lui-même, selon la convention applicable à son pays de domiciliation, et vous ne remettez aucun W-8BEN pour ce fonds. La question du formulaire disparaît, mais elle est remplacée par d'autres : frais du fonds, fiscalité française des distributions, composition du portefeuille. Notre article sur [le domicile des ETF](${a("fr", "etfDomicile")}) compare les deux situations. Nous ne recommandons aucun placement : ce n'est ni notre métier ni l'objet de ce guide, et choisir un support d'investissement pour éviter un formulaire d'une page serait mettre la charrue avant les bœufs.`,
  },
  { type: "h3", text: `Ne rien faire et compter sur le crédit d'impôt français` },
  {
    type: "p",
    text: `C'est l'alternative la plus répandue, et la plus coûteuse. Beaucoup d'investisseurs pensent que la retenue américaine est intégralement compensée en France. En règle générale, le crédit d'impôt accordé par la France est limité au taux prévu par la convention, soit ${pct(usTreaty, "fr")}. La part prélevée au-delà n'est pas imputable sur votre impôt français : elle doit être réclamée aux États-Unis, ou elle est perdue. Notre article sur [le vrai coût de ne rien faire](${a("fr", "doingNothing")}) chiffre cette perte sur plusieurs années. Les règles exactes d'imputation dépendent de votre situation et de votre mode d'imposition : vérifiez-les avec votre conseil ou auprès de l'administration fiscale.`,
  },
  { type: "h3", text: `Laisser prélever, puis réclamer le trop-perçu` },
  {
    type: "p",
    text: `C'est possible, mais c'est la voie la plus longue. Pendant l'année du versement, votre courtier peut parfois régulariser de lui-même si vous lui remettez un formulaire valide : posez-lui la question, il n'y est pas tenu. Au-delà, la demande passe par une déclaration américaine de non-résident et suppose le plus souvent un ITIN. Les délais se comptent en mois, et l'issue n'est jamais acquise. La [page consacrée aux États-Unis](${countryHref("fr", us.slug.fr)}) décrit la procédure et le délai de prescription, qui est en règle générale de ${us.sol.years} ans. Notre service de récupération existe pour ces cas-là, et il est facturé uniquement au succès : mais ${eur(FIXED.w8ben, "fr")} de prévention coûtent presque toujours moins qu'une commission sur un remboursement.`,
  },
  { type: "h3", text: `Consulter un avocat fiscaliste ou un expert-comptable` },
  {
    type: "p",
    text: `**Avantages :** un conseil personnalisé, une responsabilité professionnelle engagée, une vision d'ensemble de votre situation. **Limites :** des honoraires au temps passé, sans commune mesure avec l'enjeu d'un W-8BEN de particulier, et peu de cabinets français pratiquent couramment les formulaires américains. C'est en revanche la bonne voie pour une structure complexe, pour une personne qui a des attaches avec les États-Unis, ou lorsque le formulaire n'est qu'un élément d'une question plus large.`,
  },
  { type: "h3", text: `Dans quels cas ne faut-il pas acheter ce service ?` },
  {
    type: "ul",
    items: [
      `Votre relevé affiche déjà ${pct(usTreaty, "fr")} et votre formulaire n'expire pas cette année : vous n'avez rien à faire.`,
      `Vous ne détenez aucun titre américain en direct, seulement des fonds domiciliés en Europe : le W-8BEN ne vous concerne pas pour ces fonds.`,
      `Vos titres américains sont logés dans une enveloppe où vous n'êtes pas le titulaire direct des titres, par exemple un contrat d'assurance-vie : c'est l'assureur qui traite la question, pas vous. Quant au plan d'épargne en actions (PEA), il n'accueille pas les actions américaines en direct ; notre [comparatif PEA et compte-titres](${a("fr", "pea")}) détaille ce point.`,
      `Vous êtes citoyen américain, titulaire d'une carte verte ou résident fiscal des États-Unis : le W-8BEN n'est pas votre formulaire.`,
      `Votre courtier propose un parcours en ligne et votre situation est simple : il fait le même travail gratuitement.`,
      `Vous attendez du formulaire qu'il vous rembourse des retenues passées : il ne le fera pas.`,
      `Vos dividendes proviennent surtout de sociétés foncières cotées américaines et vous vous interrogez sur leurs distributions de plus-values : le W-8BEN ne règle pas cette question, que traite notre article sur [les REIT américains et la règle FIRPTA](${a("fr", "reit")}).`,
    ],
  },

  { type: "h2", text: `Quelles sont les solutions du marché, et comment passer à l'acte ?` },
  {
    type: "p",
    text: `Le marché de la préparation des formulaires W-8 est peu structuré en France. On y trouve cinq familles d'acteurs, que nous décrivons sans citer de noms, parce que nous n'avons pas testé leurs offres une à une et que nous ne publions pas de jugement sur ce que nous n'avons pas vérifié.`,
  },
  {
    type: "table",
    caption: `Les familles d'acteurs qui peuvent vous aider à obtenir un W-8BEN ou un W-8BEN-E. Les prix des tiers ne sont pas indiqués : vérifiez-les à la source.`,
    headers: [`Famille d'acteurs`, `Ce qu'ils font`, `Prix`, `À qui ils conviennent`, `Point de vigilance`],
    rows: [
      [`Courtiers et banques`, `Formulaire intégré ou statut d'intermédiaire qualifié`, `Gratuit`, `Clients d'un seul établissement`, `Suivi de l'échéance inégal`],
      [`IRS (irs.gov)`, `Formulaire et instructions officiels`, `Gratuit`, `Lecteurs à l'aise en anglais`, `Aucune assistance individuelle`],
      [`Générateurs de formulaires en ligne`, `Saisie guidée et production d'un PDF`, `Variable, à vérifier`, `Situations simples`, `Aucune vérification humaine ; lire les conditions d'abonnement`],
      [`Services spécialisés à forfait, dont FiscalPlace`, `Questionnaire, préparation, vérification, remise guidée, rappel`, `${eur(FIXED.w8ben, "fr")} et ${eur(FIXED.w8benE, "fr")} chez FiscalPlace`, `Plusieurs comptes, situations particulières, entités`, `Démarche administrative, pas de conseil fiscal personnalisé`],
      [`Avocats fiscalistes, experts-comptables`, `Conseil et, parfois, préparation`, `Sur devis`, `Structures complexes, attaches américaines`, `Honoraires sans rapport avec un cas simple`],
    ],
  },
  { type: "h3", text: `Ce que comprend notre forfait, et ce qu'il ne comprend pas` },
  {
    type: "p",
    text: `Notre [service W-8BEN](${href("fr", "serviceW8ben")}) se déroule en quatre temps : un questionnaire d'environ cinq minutes en français courant, la préparation du formulaire ligne par ligne avec la partie conventionnelle, votre signature et la remise guidée à chacun de vos établissements, puis l'enregistrement de l'échéance avec un rappel avant l'expiration. Le délai de préparation annoncé sur la page du service est de deux jours ouvrés au plus, une fois vos réponses reçues.`,
  },
  {
    type: "p",
    text: `Le forfait ne comprend pas de conseil fiscal personnalisé : FiscalPlace est un service de démarches administratives et fiscales, pas un cabinet de conseil réglementé. Il ne comprend pas non plus de garantie d'acceptation par votre établissement, la récupération des retenues passées, ni le traitement des personnes américaines. Nous ne signons pas à votre place. L'exactitude des faits que vous déclarez reste la vôtre : nous vérifions la cohérence du formulaire, nous ne pouvons pas vérifier votre vie.`,
  },
  { type: "h3", text: `Les étapes, de la décision au premier dividende au bon taux` },
  {
    type: "ol",
    items: [
      `**Constatez.** Relevez, pour chaque établissement, le taux prélevé sur le dernier dividende américain et, si vous la connaissez, l'année de signature du formulaire en place.`,
      `**Choisissez la voie** à l'aide du tableau des profils ci-dessus. Si le parcours de votre courtier suffit, utilisez-le et arrêtez-vous là.`,
      `**Rassemblez les informations** : la liste figure au paragraphe suivant. Rien de plus n'est nécessaire.`,
      `**Faites préparer ou préparez le formulaire.** Chez nous, cela commence par le questionnaire. Seul, cela commence par la lecture des instructions officielles.`,
      `**Relisez et signez vous-même.** Lisez la déclaration de la partie III avant de signer : elle vous engage sous peine de parjure. Datez au format demandé par le formulaire, mois avant jour.`,
      `**Remettez un exemplaire à chaque établissement**, par le canal qu'il impose : téléversement dans l'espace client, messagerie sécurisée ou courrier. Conservez une copie datée.`,
      `**Contrôlez le dividende suivant.** C'est le seul test qui compte. Si la retenue est toujours de ${pct(us.statutoryRate, "fr")}, le formulaire n'a pas été enregistré ou a été refusé : relancez l'établissement, par écrit.`,
      `**Notez l'échéance** : le 31 décembre de la troisième année civile qui suit la signature. Et retenez la seconde règle : tout changement de situation qui rend le formulaire inexact, un déménagement à l'étranger par exemple, impose d'en remettre un nouveau dans les ${CHANGE_NOTICE_DAYS} jours.`,
    ],
  },
  { type: "h3", text: `Quels documents et quelles informations préparer ?` },
  {
    type: "p",
    text: `**Pour un W-8BEN (personne physique) :** vos nom et prénoms tels qu'ils figurent sur votre pièce d'identité, votre nationalité, votre adresse de résidence permanente (pas une boîte postale, pas l'adresse d'un tiers), votre adresse postale si elle diffère, votre numéro fiscal français de treize chiffres, qui figure sur votre avis d'imposition, votre date de naissance, et la liste des établissements concernés avec les références de compte. Aucune pièce justificative n'est jointe au formulaire lui-même, mais l'établissement peut vous demander de justifier votre adresse.`,
  },
  {
    type: "p",
    text: `**Pour un W-8BEN-E (entité) :** la dénomination exacte et le pays de constitution, la forme juridique, l'adresse du siège, le numéro d'identification fiscale de l'entité, la description de son activité et de la nature de ses revenus, afin de déterminer si elle est une entité active ou passive au sens de FATCA, l'identité des personnes qui la contrôlent si le statut retenu l'exige, le numéro GIIN si l'entité est une institution financière, et le nom du signataire habilité à l'engager. Munissez-vous des statuts et d'un extrait d'immatriculation récent : l'établissement les demandera presque toujours.`,
  },
  { type: "h3", text: `Quels délais prévoir ?` },
  {
    type: "ul",
    items: [
      `**Préparation :** dix minutes à une heure si vous le faites seul ; deux jours ouvrés au plus par notre forfait, une fois vos réponses reçues.`,
      `**Prise en compte par l'établissement :** elle dépend de chacun, de quelques jours à plusieurs semaines. Nous n'avons aucune prise sur ce délai, et aucun prestataire n'en a. Demandez-le à votre établissement avant une date de détachement importante.`,
      `**Effet :** le taux conventionnel s'applique aux versements postérieurs à l'enregistrement du formulaire. Les versements antérieurs ne sont pas corrigés par le formulaire.`,
      `**Avant le 31 décembre :** si votre formulaire arrive à échéance en fin d'année, n'attendez pas la dernière semaine. Les services des établissements sont chargés en décembre, et le premier dividende de janvier peut tomber avant le traitement.`,
    ],
  },
  { type: "h3", text: `Pouvez-vous vous rétracter après avoir payé ?` },
  {
    type: "p",
    text: `Oui. Si vous êtes consommateur et que vous contractez à distance, vous disposez d'un délai de rétractation de ${WITHDRAWAL_DAYS} jours à compter de la conclusion du contrat, sans motif ni pénalité. Une nuance compte pour une prestation aussi courte : si vous nous demandez expressément de commencer tout de suite et que le service est entièrement exécuté avant la fin du délai, avec votre accord et votre reconnaissance de la perte de ce droit, la rétractation ne peut plus être exercée. Le détail figure dans nos [conditions générales de vente](${href("fr", "termsOfSale")}). Posez la même question à tout autre prestataire : l'absence de mention du droit de rétractation sur un site qui vend à des particuliers en France est un mauvais signe.`,
  },
  { type: "h3", text: `Où poser une question avant de vous décider ?` },
  {
    type: "p",
    text: `Commencez par les outils gratuits : le [vérificateur de W-8BEN](${href("fr", "w8benChecker")}) pour la date d'expiration, et le [simulateur de récupération](${href("fr", "simulator")}) si vous avez déjà été prélevé au taux plein et voulez savoir ce qui reste récupérable. Si votre situation ne rentre dans aucun des profils décrits plus haut, écrivez-nous par la [page de contact](${href("fr", "contact")}) en décrivant le nombre d'établissements, le type de titulaire et ce que vous avez constaté sur vos relevés. Nous vous dirons si le forfait répond à votre cas, ou s'il vaut mieux vous adresser ailleurs. La page [comment nous sommes payés](${href("fr", "howWeGetPaid")}) explique pourquoi nous n'avons pas intérêt à vous vendre un forfait inutile.`,
  },
  {
    type: "cta",
    routeKey: "serviceW8ben",
    label: `Voir le service W-8BEN et W-8BEN-E`,
    note: `Prix affichés, forfait unique pour tous vos comptes, rappel avant expiration.`,
  },

  { type: "h2", text: `Quels sont les risques d'un service de W-8BEN, et ceux du formulaire lui-même ?` },
  {
    type: "p",
    text: `Un guide d'achat qui ne parlerait que des avantages ne vous servirait à rien. Les risques sont réels, et la plupart ne dépendent pas du prestataire choisi.`,
  },
  {
    type: "ul",
    items: [
      `**Le refus par l'établissement.** Format non accepté, signature électronique refusée, version de substitution exigée. Le risque est faible mais il existe, et il retarde l'application du bon taux.`,
      `**La déclaration inexacte.** Vous signez sous peine de parjure. Si vous déclarez une résidence fiscale qui n'est pas la vôtre, la responsabilité est la vôtre, quel que soit celui qui a préparé le document.`,
      `**Le changement de situation oublié.** Un départ à l'étranger, une acquisition de la nationalité américaine, un changement de forme de la société : le formulaire devient inexact, et vous avez ${CHANGE_NOTICE_DAYS} jours pour en remettre un nouveau.`,
      `**L'expiration silencieuse.** Elle reste le premier motif de retour au taux plein. Un rappel la prévient, à condition que votre adresse électronique soit toujours valable dans trois ans.`,
      `**La fausse sécurité.** Un W-8BEN valide règle la retenue sur les dividendes ordinaires. Il ne règle ni la fiscalité française de ces dividendes, ni les distributions particulières de certaines sociétés foncières, ni la question successorale américaine, ni les retenues d'autres pays, pour lesquelles il faut regarder le [taux réduit à la source pays par pays](${href("fr", "serviceReliefAtSource")}).`,
      `**La dépendance au prestataire.** Si le service disparaît, votre formulaire reste valable jusqu'à son échéance : il est chez votre courtier, pas chez nous. Vous perdez seulement le rappel. Notez donc la date de votre côté aussi.`,
      `**La confidentialité.** Confier un numéro fiscal et une date de naissance n'est jamais anodin. C'est une raison suffisante, pour certains lecteurs, de préférer le faire seuls, et nous la comprenons.`,
    ],
  },

  { type: "h2", text: `Vos questions avant de payer un service de W-8BEN` },
  {
    type: "faq",
    items: [
      {
        question: `Pourquoi payer pour un formulaire gratuit ?`,
        answer: `Vous ne payez pas le formulaire. Vous payez la vérification de la partie conventionnelle, la préparation d'un exemplaire par établissement et le rappel avant l'expiration. Si aucun de ces trois éléments ne vous est utile, ne payez pas : remplissez le formulaire vous-même.`,
      },
      {
        question: `Le forfait couvre-t-il tous mes comptes ?`,
        answer: `Oui. Le W-8BEN se remet à chaque établissement teneur de compte, et les informations sont identiques. Notre forfait à ${eur(FIXED.w8ben, "fr")} comprend un exemplaire prêt à signer pour chacun de vos établissements.`,
      },
      {
        question: `Mon couple a un compte joint. Faut-il un ou deux formulaires ?`,
        answer: `Chaque titulaire d'un compte joint remet en principe son propre W-8BEN, puisque le formulaire certifie le statut d'une personne. Demandez-nous, avant de commander, comment ce cas est traité dans le forfait, et demandez une réponse écrite.`,
      },
      {
        question: `Combien de temps faut-il pour que le taux de ${pct(usTreaty, "fr")} s'applique ?`,
        answer: `Le temps de préparer le formulaire, puis le délai de traitement de votre établissement, qui varie de quelques jours à plusieurs semaines. Le taux s'applique aux dividendes versés après l'enregistrement.`,
      },
      {
        question: `Faut-il un numéro fiscal américain ?`,
        answer: `Non, dans le cas général. Votre numéro fiscal français, indiqué en ligne 6a, suffit pour un portefeuille de titres cotés. Un ITIN ne devient utile que pour certaines demandes de remboursement déposées aux États-Unis.`,
      },
      {
        question: `Le W-8BEN signale-t-il mon compte à l'administration française ?`,
        answer: `Le formulaire reste chez votre établissement et ne s'envoie pas à l'IRS. Il ne crée par lui-même aucune déclaration en France. Vos obligations françaises, notamment la déclaration des comptes détenus à l'étranger et celle des dividendes perçus, existent indépendamment du formulaire.`,
      },
      {
        question: `Que se passe-t-il si mon courtier refuse le formulaire que vous avez préparé ?`,
        answer: `Transmettez-nous le motif du refus par la page de contact. Nos conditions publiées ne détaillent pas les modalités de reprise : demandez-nous de vous les confirmer par écrit avant de commander. Si l'établissement n'accepte que son propre parcours en ligne, l'objectif est de le remplir de façon cohérente avec vos autres exemplaires.`,
      },
      {
        question: `Ma société civile détient des actions américaines. W-8BEN ou W-8BEN-E ?`,
        answer: `Le compte étant ouvert au nom d'une entité, c'est en principe un formulaire de la famille « entités » qui s'applique. Le traitement d'une société fiscalement translucide en France appelle toutefois une qualification au cas par cas : c'est l'un des sujets du questionnaire de classification, et parfois une question pour votre conseil fiscal.`,
      },
      {
        question: `J'ai déjà été prélevé à ${pct(us.statutoryRate, "fr")} pendant plusieurs années. Le forfait règle-t-il cela ?`,
        answer: `Non. Le formulaire ne vaut que pour l'avenir. Pour le passé, il faut une demande de remboursement, possible en règle générale dans un délai de ${us.sol.years} ans. Le simulateur vous indique ce qui reste récupérable.`,
      },
      {
        question: `Puis-je commencer seul et vous demander seulement une relecture ?`,
        answer: `Notre offre est un forfait de préparation, pas une relecture à l'acte. Si vous avez déjà rempli votre formulaire, comparez-le à notre mode d'emploi ligne par ligne : c'est gratuit, et cela suffit dans la plupart des cas simples.`,
      },
    ],
  },

  { type: "h2", text: `Ce qu'il faut retenir avant de décider` },
  {
    type: "p",
    text: `Le W-8BEN est un formulaire gratuit d'une page, que la majorité des particuliers peuvent remplir seuls ou par le parcours de leur courtier. Un service payant a du sens lorsque vous avez plusieurs établissements, une situation qui sort du cas simple, une entité, ou le souhait de déléguer le suivi de l'échéance. Pour choisir entre plusieurs services, trois critères éliminent : une description exacte de la démarche, votre signature personnelle, un prix public et complet.`,
  },
  {
    type: "p",
    text: `Ne rien décider a un coût, et il se mesure : ${usd(1_000 * gapRate, "fr")} par an pour ${usd(1_000, "fr")} de dividendes américains bruts, tant qu'aucun certificat valide n'est en place, et sans aucun avertissement. Cette somme n'est pas rattrapée par le crédit d'impôt français au-delà du taux conventionnel, et la récupérer après coup est long et incertain. Ces taux sont indicatifs et issus de notre base de données ; votre situation peut différer.`,
  },
  {
    type: "p",
    text: `L'étape suivante ne coûte rien : ouvrez votre dernier relevé, regardez le taux prélevé sur un dividende américain, puis entrez l'année de signature de votre formulaire dans le [vérificateur](${href("fr", "w8benChecker")}). Si vous choisissez de le faire seul, le [mode d'emploi](${a("fr", "guide")}) vous accompagne case par case. Si vous hésitez encore entre faire et faire faire, notre article [faire soi-même ou déléguer](${a("fr", "diy")}) applique le même raisonnement aux demandes de remboursement.`,
  },
  {
    type: "p",
    text: `Et si vous préférez nous confier la préparation, le [forfait W-8BEN](${href("fr", "serviceW8ben")}) est à ${eur(FIXED.w8ben, "fr")} pour une personne physique et à ${eur(FIXED.w8benE, "fr")} pour une entité, prix issus de notre [grille publiée](${href("fr", "pricing")}). Nous préparons, vous signez, votre établissement applique, et nous vous prévenons avant l'échéance. Nous ne donnons pas de conseil fiscal personnalisé et nous ne recommandons aucun placement.`,
  },
  {
    type: "ul",
    items: [
      `**Sources officielles, consultées le 22 décembre 2026.**`,
      `IRS, [About Form W-8 BEN](${IRS_W8BEN_URL}) : révision en vigueur d'octobre 2021, aucun développement récent signalé.`,
      `IRS, [Instructions for Form W-8BEN](${IRS_W8BEN_INSTR_URL}) (rév. 10/2021) : durée de validité, changement de situation sous ${CHANGE_NOTICE_DAYS} jours, signature par le bénéficiaire effectif ou par un mandataire muni d'une procuration, signature électronique, numéro fiscal étranger en ligne 6a, mention « Do not send Form W-8BEN to the IRS ».`,
      `IRS, [About Form W-8 BEN-E](${IRS_W8BENE_URL}) et [Instructions for Form W-8BEN-E](${IRS_W8BENE_INSTR_URL}) (rév. 10/2021) : statuts au titre des chapitres 3 et 4, clause de limitation des avantages.`,
      `IRS, [Instructions for the Requester of Forms W-8](${IRS_REQUESTER_URL}) : obligations de l'établissement qui reçoit le formulaire, formulaires de substitution.`,
      `Prix et délais du service : [grille tarifaire](${href("fr", "pricing")}) et [conditions générales de vente](${href("fr", "termsOfSale")}) de FiscalPlace.`,
    ],
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Poser une question sur ma situation`,
    note: `Nous vous disons aussi quand le forfait ne vous est pas utile.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `In brief`,
    text: `Form W-8BEN is free, one page long and never sent to the US tax authorities: you hand it to the institution that holds your shares. If you have a single broker and it offers the form inside your client area, do it yourself; you need nobody. A paid service such as our ${eur(FIXED.w8ben, "en")} fixed fee (${eur(FIXED.w8benE, "en")} for a company, on Form W-8BEN-E) earns its price in four cases: several institutions, personal circumstances that are not straightforward, an entity, or a wish to stop watching the expiry date. What is at stake is the difference between ${pct(us.statutoryRate, "en")} and ${pct(usTreaty, "en")} withheld on every US dividend, which is ${usd(1_000 * gapRate, "en")} a year on ${usd(1_000, "en")} of gross dividends.`,
  },
  {
    type: "p",
    text: `You opened a statement and one line stopped you: your US dividend had lost ${pct(us.statutoryRate, "en")}, although everything you had read said the France–US tax treaty caps withholding at ${pct(usTreaty, "en")}. Or your broker is asking for a "W-8BEN" before 31 December, with a link to a document full of references to US tax law. Either way the question is the same: should you deal with it alone, leave it to the broker, or pay someone?`,
  },
  {
    type: "p",
    text: `Take an illustrative case, invented for this guide. Marc, a French tax resident, holds US shares with three institutions: a French bank, an online broker based abroad, and an account inherited from his father. The first has never asked him for anything, the second had him sign a form when he opened the account in 2023, and the third has always withheld ${pct(us.statutoryRate, "en")}. Marc does not have one form problem, he has three, and each calls for a different answer. This guide is written for situations like his.`,
  },
  {
    type: "p",
    text: `The W-8BEN is the certificate by which an individual who is not a US person declares their status to the paying institution and claims the withholding rate set by their country's tax treaty. The W-8BEN-E does the same job for companies and other entities. We sell a preparation service for both forms, so we have an interest in what you decide, and we would rather say so. That is why this guide first tells you when you can do without us, then how to compare offers, ours included, on criteria you can check without taking our word for it.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `What this guide does not replace`,
    text: `If you want to know how to complete the form box by box, read our [W-8BEN walkthrough](${a("en", "guide")}), which goes line by line. If you are unsure between W-8BEN, W-8BEN-E and W-9, the [comparison of the three forms](${a("en", "whichForm")}) settles it in thirty seconds. If your form dates from 2023, the [article on the 31 December 2026 expiry](${a("en", "expiry")}) gives the dates and the renewal steps. This guide answers a different question: who should prepare it, and at what price.`,
  },

  { type: "h2", text: `Do you need a W-8BEN service at all?` },
  {
    type: "p",
    text: `Before comparing offers, find out whether you are a buyer in the first place. Three checks are enough, and none of them costs anything.`,
  },
  {
    type: "ol",
    items: [
      `**Look at the rate withheld on your last US dividend.** If the tax taken equals ${pct(usTreaty, "en")} of the gross amount, a valid certificate is already on file with that institution, and all you need is its expiry date. If it equals ${pct(us.statutoryRate, "en")}, a form is missing, or the one you signed is no longer valid.`,
      `**Look for the form in your client area.** Many online brokers build it into account opening or a "tax profile" section. You answer a few questions, sign electronically, and you are done. Our [comparison of how brokers handle tax](${a("en", "brokers")}) describes three different mechanisms, with sources.`,
      `**Ask your bank whether it is a qualified intermediary.** Some institutions have signed a "qualified intermediary" agreement with the US tax authority, the IRS. They can then apply the treaty rate from their own client file, without asking you to sign a W-8BEN. If yours is one of them and the rate withheld is correct, you have nothing to buy.`,
    ],
  },
  {
    type: "p",
    text: `If those three checks come back clean, stop here: our [W-8BEN checker](${href("en", "w8benChecker")}) will give you, free of charge, the expiry date to put in your diary, and you have no reason to spend ${eur(FIXED.w8ben, "en")}. The rest of this guide is for everyone else: people whose statement shows ${pct(us.statutoryRate, "en")}, people with several accounts, people whose circumstances do not fit the boxes, and people who hold their shares through a company.`,
  },
  {
    type: "table",
    caption: `What the absence of a valid certificate costs, by level of gross US dividends. Rates come from our database for a French tax resident and are indicative. Last column: the ${eur(FIXED.w8ben, "en")} fixed fee as a share of the cumulative gap, treating one euro as one dollar for simplicity.`,
    headers: [
      `Gross dividends per year`,
      `Withheld at ${pct(usTreaty, "en")}`,
      `Withheld at ${pct(us.statutoryRate, "en")}`,
      `Gap per year`,
      `Gap over ${VALIDITY_YEARS} years`,
      `Fee / cumulative gap`,
    ],
    rows: stakeRows("en"),
  },
  {
    type: "p",
    text: `This table does not say that our fixed fee earns you these amounts: you get exactly the same result for free if you complete the form correctly yourself. It only shows the size of what is at stake. Below roughly ${usd(breakEvenIndividual, "en")} of gross US dividends a year, one year of the gap does not even cover the price of the service. At that level, do it yourself, or accept that doing it properly will take a little of your time.`,
  },

  { type: "h2", text: `How do you choose a W-8BEN or W-8BEN-E service?` },
  {
    type: "p",
    text: `A form-preparation service does not sell the form, which is public and free on the IRS website. It sells three things: time, a check, and follow-up. The criteria below run from most to least important. The first three are knock-out criteria: a provider that fails any one of them is not worth comparing on the rest.`,
  },
  { type: "h3", text: `Criterion 1: does the provider describe correctly what it does?` },
  {
    type: "p",
    text: `The official instructions leave no room for doubt: the W-8BEN is not sent to the IRS. You give it to the person who asks you for it, meaning your broker or your bank. A provider that promises "filing with the IRS", "official registration" or a "US case number" for a W-8BEN is describing a procedure that does not exist. Either it is mistaken or it is misleading you, and in both cases you should walk away. We use the word "filing" ourselves as shorthand, and this is what it means: handing the signed form to each institution that holds your accounts.`,
  },
  { type: "h3", text: `Criterion 2: who signs the form?` },
  {
    type: "p",
    text: `You do, and only you. The W-8BEN is signed under penalties of perjury, and the IRS instructions require the signature of the beneficial owner of the income. An agent may sign in your place only with a proper power of attorney attached to the form. A serious service prepares, checks and explains, then hands the pen back to you. Be wary of any offer to "sign for you" that never mentions a power of attorney: it leaves you answerable for a declaration you have not read. Note too that typing your name on the signature line is not a valid electronic signature. The receiving institution decides whether it accepts electronic signatures, and in what form.`,
  },
  { type: "h3", text: `Criterion 3: is the price published, and complete?` },
  {
    type: "p",
    text: `Preparing a form is a simple job that lends itself to a public price. If you have to request a quote, fill in a contact form or "book a discovery call" to learn what a W-8BEN costs, you have already learned something about the provider. We wrote a whole article on why [some providers hide their pricing](${a("en", "hiddenPricing")}). Check what the price covers as well: is one copy per institution included, or is each extra account charged? Is the reminder before expiry included, or sold as a subscription? Our [price list](${href("en", "pricing")}) answers in black and white: ${eur(FIXED.w8ben, "en")} for an individual, ${eur(FIXED.w8benE, "en")} for an entity, and a ready-to-sign copy for each of your institutions within the same fee.`,
  },
  { type: "h3", text: `Criterion 4: is the treaty section handled, or left to you?` },
  {
    type: "p",
    text: `Part II of the W-8BEN, where you claim treaty benefits, is what triggers the ${pct(usTreaty, "en")} rate. If it is empty or inconsistent, the institution applies ${pct(us.statutoryRate, "en")} and nothing tells you so. Ask the provider how it handles that part: country of residence, consistency with the address in Part I, the foreign tax identifying number on line 6a and, in the rare cases that require it, line 10 on special rates and conditions. A data-entry tool that simply copies your answers into a PDF checks none of this.`,
  },
  { type: "h3", text: `Criterion 5: what happens if your broker rejects the form?` },
  {
    type: "p",
    text: `No provider can guarantee that your institution will accept the document; that decision belongs to the institution alone. Some insist on their own online process and refuse any outside PDF. Others want a paper original, and others again a substitute version on their own letterhead. The right question before buying is therefore: "what do you do if my broker asks for a correction or a different format?" The answer you want is a commitment, in writing, on how the document gets redone. The worrying answer is silence.`,
  },
  { type: "h3", text: `Criterion 6: is the expiry date tracked?` },
  {
    type: "p",
    text: `A W-8BEN remains valid until the last day of the third calendar year after the year it was signed. A form signed in March 2024 therefore expires on 31 December 2027. Expiry generates no message: the full rate returns with the first dividend of the following year. A service that prepares the form without recording the deadline solves half the problem. Our fixed fee includes a reminder before expiry. If you would rather have continuous monitoring of several portfolios, there is a separate [monitoring subscription](${href("en", "serviceMonitoring")}), priced in the same list.`,
  },
  { type: "h3", text: `Criterion 7: is your data handled properly?` },
  {
    type: "p",
    text: `Preparing a W-8BEN takes your identity, your date of birth, your address and your tax number. That is precisely the data a fraudster is after. Before handing it to anyone, check the provider's legal identity in its legal notice, look for a readable privacy policy, and read the stated purpose of the processing. Our [security and privacy](${href("en", "security")}) page sets out our practice. Stay away from sites that imitate the look of the IRS or hint at official status: the only official site is irs.gov, and the form there is free.`,
  },
  {
    type: "callout",
    tone: "example",
    title: `A checklist to keep in front of you before you pay`,
    text: `Does the provider say plainly that the form goes to your broker and not to the IRS? Do you sign it yourself? Is the price public, and does it cover all your accounts? Does a person check the treaty section? Is there a written commitment on what happens if the broker asks for a correction? Is the expiry date recorded and flagged in advance? Does the legal notice name a real legal entity? Is the right of withdrawal mentioned? Eight questions, eight yes-or-no answers. With fewer than six yeses, look elsewhere, or do it yourself.`,
  },
  { type: "h3", text: `The traps we see most often` },
  {
    type: "ul",
    items: [
      `**An ITIN sold as an extra.** A US tax number (ITIN) is not needed to complete a W-8BEN when you give your home-country tax number on line 6a. A provider that sells you one "to secure the form" is charging for a pointless step. The ITIN is useful in specific after-the-fact refund cases, described on our [ITIN page](${href("en", "serviceItin")}).`,
      `**The disguised subscription.** A low headline price, then an annual charge "to keep the form valid". A W-8BEN does not need keeping valid: it runs to its expiry date unless your circumstances change.`,
      `**Charging per account.** Since the information is identical from one institution to the next, preparing a second copy takes almost no work. A price multiplied by the number of accounts has no technical justification.`,
      `**The promise of retroactivity.** A form signed today does not correct yesterday's withholding. Anyone who suggests otherwise is confusing two procedures: prevention, which is the W-8BEN, and [recovery of over-withheld tax](${href("en", "serviceRecovery")}), which is a separate, slower procedure with an uncertain outcome.`,
      `**The wrong form.** Someone born in the United States or holding a green card generally falls under Form W-9, not W-8BEN. A provider that does not ask that question first is exposing you to signing an inaccurate declaration.`,
    ],
  },

  { type: "h2", text: `Which is the best service for completing a W-8BEN?` },
  {
    type: "p",
    text: `There is no best service in the abstract, and anyone publishing a numbered ranking on this subject is selling something. The right solution depends on four things: how many institutions are involved, how simple your tax position is, who holds the account (you or a company), and how much time you are willing to give it. We distinguish six profiles.`,
  },
  { type: "h3", text: `Profile 1: one broker, which offers the form online` },
  {
    type: "p",
    text: `The best choice is your broker's own process. It is free, it produces a document the institution accepts by design, and it takes under ten minutes. Keep our [walkthrough](${a("en", "guide")}) open alongside so that you understand what you are signing. Paying for a service here would be money spent for nothing, and we advise against it.`,
  },
  { type: "h3", text: `Profile 2: one institution, which wants a PDF or paper form` },
  {
    type: "p",
    text: `Do it yourself if you read administrative English comfortably and your position is simple: one nationality, one address, stable French tax residence. Allow an hour the first time, instructions included. The fixed fee becomes reasonable if you would like a second pair of eyes on the treaty section, or if your US dividends are well above ${usd(breakEvenIndividual, "en")} a year, because a silent error would then cost more than the check.`,
  },
  { type: "h3", text: `Profile 3: several accounts with several institutions` },
  {
    type: "p",
    text: `This is Marc's case, and it is where a single fixed fee makes the most sense. Each institution wants its own copy, each has its own delivery channel, and the information must be strictly identical everywhere. An address written two different ways, or a tax number left off one copy, is enough to create an inconsistency. A service that prepares the whole set from one file, with instructions for each institution, saves time and removes that risk. Just check that the price covers every copy.`,
  },
  { type: "h3", text: `Profile 4: personal circumstances that are not straightforward` },
  {
    type: "p",
    text: `You recently changed your country of residence, your mailing address differs from your residence address, you live between two countries, a third party manages your account under a mandate, or you were born in the United States without ever living there. In these cases the difficulty lies in characterising your position, not in typing the form. A preparation service can help with the first four. The last may fall under Form W-9 and US reporting obligations: it is outside the scope of a fixed fee and calls for a tax lawyer or accountant who knows US tax. We will tell you so if you ask, and we will not sell you a form that does not fit.`,
  },
  { type: "h3", text: `Profile 5: a company, a family holding company, a French société civile` },
  {
    type: "p",
    text: `Form W-8BEN-E runs to eight pages and about thirty possible statuses under the FATCA rules. The entity has to classify itself twice: once for withholding purposes and once for FATCA. To claim treaty benefits it must also tick the limitation-on-benefits provision that matches its situation. A holding company that owns nothing but securities does not have the same status as an operating business, and a French société civile that is tax-transparent in France raises a characterisation question the form will not answer for you. Here, support is almost always justified: our ${eur(FIXED.w8benE, "en")} fixed fee includes the classification questionnaire. If your structure is complex (a trust, a foreign partnership, a chain of ownership across several countries), the right person is a tax adviser, and we will point you there rather than sell you a fixed fee that does not answer the question.`,
  },
  { type: "h3", text: `Profile 6: you simply do not want to think about it again` },
  {
    type: "p",
    text: `Your position is simple and you could do it, but you also know you will forget the deadline three years from now. That is a perfectly good reason to delegate, and it is often the real one. In that case, compare the follow-up above all: who warns you, when, and what happens at renewal.`,
  },
  {
    type: "table",
    caption: `Which route for which profile: our assessment, to be adapted to your own situation.`,
    headers: [`Your situation`, `Most suitable route`, `Is a paid service justified?`],
    rows: [
      [`One broker, form built in online`, `The broker's process`, `No`],
      [`One institution, PDF form, simple position`, `Do it yourself with a guide`, `Rarely, unless amounts are large`],
      [`Several institutions`, `A single fixed fee covering every copy`, `Yes, most of the time`],
      [`Recent move, two addresses, managed account`, `Fixed fee with a human check`, `Yes`],
      [`Born in the US, green card`, `Tax adviser (W-9 likely)`, `No: it is not the right form`],
      [`Company, holding company, société civile`, `W-8BEN-E fixed fee or tax adviser`, `Yes, almost always`],
      [`Trust, partnership, multi-country structure`, `Tax lawyer`, `No: a fixed fee is not enough`],
    ],
  },
  {
    type: "p",
    text: `If you are comparing several providers for the same profile, rank them in this order: accuracy in describing the procedure, a complete public price, a human check of the treaty section, what happens if the broker rejects the form, tracking of the expiry date, preparation time. Speed comes last, because one more day changes nothing: only the date of your next dividend matters.`,
  },
  {
    type: "cta",
    routeKey: "w8benChecker",
    label: `Check my W-8BEN expiry date`,
    note: `Free, no account: start by finding out whether you have anything to do.`,
  },

  { type: "h2", text: `What is the difference between doing it yourself, using your broker and paying a service?` },
  {
    type: "p",
    text: `All four routes end with the same document, signed by you and handed to the same recipient. They differ in who does the work of characterising your position, who checks it, and what happens three years later.`,
  },
  {
    type: "table",
    caption: `Four ways to obtain a valid W-8BEN, compared. Fixed-fee prices come from our published list; an adviser's fees depend on each firm and are not quantified here.`,
    headers: [``, `Broker's built-in process`, `IRS PDF completed alone`, `Fixed-fee service`, `Tax adviser (lawyer, accountant)`],
    rows: [
      [`Price`, `Free`, `Free`, `${eur(FIXED.w8ben, "en")} (individual), ${eur(FIXED.w8benE, "en")} (entity) at FiscalPlace`, `On quote, by time spent`],
      [`Who characterises your position?`, `You, guided by closed questions`, `You, with the IRS instructions`, `The provider, from your answers`, `The adviser, under professional liability`],
      [`Who checks the treaty section?`, `Usually pre-filled by the process`, `Nobody`, `The provider`, `The adviser`],
      [`Acceptance by the institution`, `Built in`, `Depends on the format required`, `Depends on the format required`, `Depends on the format required`],
      [`Several accounts`, `One process per broker`, `One copy to redo per institution`, `One file, one copy per institution`, `Possible, charged by time`],
      [`Expiry tracking`, `Varies: some brokers chase, others do not`, `Yours to manage`, `Reminder before expiry`, `Rarely offered`],
      [`Personal advice`, `No`, `No`, `No: an administrative service`, `Yes`],
      [`Suitable for entities`, `Sometimes`, `Difficult`, `Yes, except complex structures`, `Yes, complex structures included`],
    ],
  },
  { type: "h3", text: `And the difference between W-8BEN, W-8BEN-E and W-9?` },
  {
    type: "p",
    text: `The choice of form comes before the choice of provider, and it is not a free choice: it follows from your status. The table below sums up what matters from a buyer's point of view. The detail is in our [comparison of the three forms](${a("en", "whichForm")}).`,
  },
  {
    type: "table",
    caption: `The three certificates from the point of view of someone buying a service. Forms W-8BEN and W-8BEN-E: October 2021 revision, current according to the IRS website as consulted on 22 December 2026.`,
    headers: [``, `W-8BEN`, `W-8BEN-E`, `W-9`],
    rows: [
      [`Account holder`, `Non-US individual`, `Non-US company or entity`, `US person (citizen, green card, tax resident)`],
      [`Length`, `1 page`, `8 pages`, `1 page`],
      [`Real difficulty`, `Low, if your position is simple`, `High: double classification and limitation on benefits`, `Low, but heavy reporting consequences`],
      [`Is doing it alone reasonable?`, `Yes, in most cases`, `Only if you know the entity's FATCA status`, `Yes, but take advice on what follows`],
      [`Our fixed fee`, `${eur(FIXED.w8ben, "en")}`, `${eur(FIXED.w8benE, "en")}`, `Not offered`],
      [`Validity`, `End of the 3rd calendar year after signature`, `Generally the same rule, with exceptions by status`, `No expiry, unless circumstances change`],
    ],
  },
  {
    type: "p",
    text: `A word on the price difference between the two fees. It reflects the work of characterisation. For an individual, the question comes down to "where are you tax resident?". For an entity, you have to establish what it is, what it does, where its income comes from, and sometimes who controls it. The questionnaire is longer, and so is the review.`,
  },

  { type: "h2", text: `What does a W-8BEN really cost, depending on the route you choose?` },
  {
    type: "p",
    text: `The form is free, but your time is not, and neither is a mistake. The table below adds the price paid to an estimate of the time spent. The durations and the value of an hour are **fictional assumptions**, chosen to illustrate the reasoning: ${eur(HOURLY_VALUE, "en")} an hour, ${DIY_HOURS_INDIVIDUAL} hour for a first W-8BEN completed alone, ${DIY_HOURS_ENTITY} hours for a first W-8BEN-E, a quarter of an hour to answer a questionnaire and sign. Replace these figures with your own: if you get through the IRS instructions in twenty minutes, the sums change.`,
  },
  {
    type: "table",
    caption: `Illustrative all-in cost by route. Fictional assumptions: an hour valued at ${eur(HOURLY_VALUE, "en")}, durations as stated in the text. None of these durations is a measurement.`,
    headers: [`Route`, `Price paid`, `Estimated time (assumption)`, `Time valued`, `Illustrative all-in cost`],
    rows: [
      [`W-8BEN through the broker's process`, eur(0, "en"), `10 minutes`, eur(Math.round(HOURLY_VALUE / 6), "en"), eur(Math.round(HOURLY_VALUE / 6), "en")],
      [`W-8BEN completed alone (PDF)`, eur(0, "en"), `${DIY_HOURS_INDIVIDUAL} hour`, eur(HOURLY_VALUE * DIY_HOURS_INDIVIDUAL, "en"), eur(HOURLY_VALUE * DIY_HOURS_INDIVIDUAL, "en")],
      [`W-8BEN through our fixed fee`, eur(FIXED.w8ben, "en"), `15 minutes`, eur(HOURLY_VALUE * SERVICE_HOURS, "en"), eur(FIXED.w8ben + HOURLY_VALUE * SERVICE_HOURS, "en")],
      [`W-8BEN-E completed alone (PDF)`, eur(0, "en"), `${DIY_HOURS_ENTITY} hours`, eur(HOURLY_VALUE * DIY_HOURS_ENTITY, "en"), eur(HOURLY_VALUE * DIY_HOURS_ENTITY, "en")],
      [`W-8BEN-E through our fixed fee`, eur(FIXED.w8benE, "en"), `30 minutes`, eur(HOURLY_VALUE / 2, "en"), eur(FIXED.w8benE + HOURLY_VALUE / 2, "en")],
      [`Tax adviser`, `On quote`, `Varies`, `Varies`, `Ask the firm`],
    ],
  },
  {
    type: "p",
    text: `The honest reading of this table is as follows. For an individual, the fixed fee is not cheaper than doing it alone: on these assumptions it even costs a little more. What you are buying is the check and the follow-up, not a saving. For an entity the balance tips the other way, because the W-8BEN-E takes a long time to learn and the risk of misclassification is real. In every case, the cost to weigh is not the price of the form. It is that price set against the withholding gap that a badly completed or expired form leaves running, which is ${usd(1_000 * gapRate, "en")} a year on ${usd(1_000, "en")} of gross dividends.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Withheld without a valid certificate (${pct(us.statutoryRate, "en")})`,
    withheldAmount: usd(2_500 * us.statutoryRate, "en"),
    owedLabel: `Withheld with a valid W-8BEN (${pct(usTreaty, "en")})`,
    owedAmount: usd(2_500 * usTreaty, "en"),
    treatyRef: `France–US tax treaty · portfolio dividends`,
    recoverLabel: `Gap avoided each year`,
    recoverAmount: usd(2_500 * gapRate, "en"),
    footnote: `Illustrative example for ${usd(2_500, "en")} of gross US dividends a year. Indicative rates from our database.`,
  },
  {
    type: "p",
    text: `A few side costs are worth knowing before you choose. A [certificate of tax residence](${href("en", "serviceResidenceCert")}) is not needed for a W-8BEN, so do not pay for one for this purpose. Nor is an ITIN, as explained above. The [monitoring subscription](${href("en", "serviceMonitoring")}), at ${eur(PRICING.subscription.yearly, "en")} a year or ${eur(PRICING.subscription.monthly, "en")} a month in our list, is for people who want continuous oversight of several portfolios and several countries. For a single W-8BEN, the reminder included in the fixed fee is enough.`,
  },

  { type: "h2", text: `What are the alternatives to a paid W-8BEN service?` },
  {
    type: "p",
    text: `The alternatives fall into two groups: other ways of getting the form done, and ways of not needing it. We go through all of them, including the ones that earn us nothing.`,
  },
  { type: "h3", text: `Completing the form yourself` },
  {
    type: "p",
    text: `This is the most obvious alternative and, for many readers, the best. The form and its instructions can be downloaded from the IRS website. **Advantages:** it is free, you keep full control, and no personal data goes to a third party. **Limits:** the instructions refer to US law throughout, nobody reviews your work, and the expiry date is yours to remember. Our [line-by-line walkthrough](${a("en", "guide")}) is written to make this route workable.`,
  },
  { type: "h3", text: `Using your broker's built-in process` },
  {
    type: "p",
    text: `**Advantages:** free, fast, accepted automatically. **Limits:** it only covers that broker, it does not explain what you are signing, and not every institution offers one. Some brokers chase their clients before expiry, others let the full rate come back without warning: ask yours which it does.`,
  },
  { type: "h3", text: `Holding your shares with a qualified intermediary` },
  {
    type: "p",
    text: `An institution with qualified intermediary status can apply the treaty rate without a W-8BEN signed by you, relying on the documentation it already holds. **Advantage:** nothing to do. **Limits:** you depend on the quality of the file the institution keeps, and you have no simple way of checking it other than the rate actually withheld on your statements. Changing institution for this reason alone is rarely rational: compare dealing and custody charges first.`,
  },
  { type: "h3", text: `Investing through European-domiciled funds instead of US shares held directly` },
  {
    type: "p",
    text: `When you hold an index fund domiciled in Ireland or Luxembourg, US withholding tax is borne by the fund itself, under the treaty that applies to its country of domicile, and you hand over no W-8BEN for that fund. The form question disappears, but others take its place: fund charges, the French tax treatment of distributions, the make-up of the portfolio. Our article on [ETF domicile](${a("en", "etfDomicile")}) compares the two situations. We recommend no investment. That is neither our job nor the purpose of this guide, and choosing an investment vehicle in order to avoid a one-page form would be putting the cart before the horse.`,
  },
  { type: "h3", text: `Doing nothing and relying on the French tax credit` },
  {
    type: "p",
    text: `This is the most common alternative, and the most expensive. Many investors believe US withholding is fully offset in France. As a general rule, the tax credit France grants is limited to the treaty rate, which is ${pct(usTreaty, "en")}. Anything withheld above that cannot be set against your French tax: it has to be claimed back from the United States, or it is lost. Our article on [the true cost of doing nothing](${a("en", "doingNothing")}) puts a figure on that loss over several years. The exact credit rules depend on your position and on how your income is taxed, so check them with your adviser or with the French tax office.`,
  },
  { type: "h3", text: `Letting the tax be withheld, then claiming the excess back` },
  {
    type: "p",
    text: `It can be done, but it is the longest route. Within the year of payment, your broker can sometimes put things right itself if you give it a valid form: ask, because it is under no obligation. After that, the claim goes through a US non-resident tax return and usually requires an ITIN. It takes months, and the outcome is never certain. Our [United States page](${countryHref("en", us.slug.en)}) describes the procedure and the limitation period, which is generally ${us.sol.years} years. Our recovery service exists for these cases and is charged on success only, but ${eur(FIXED.w8ben, "en")} of prevention nearly always costs less than a commission on a refund.`,
  },
  { type: "h3", text: `Consulting a tax lawyer or an accountant` },
  {
    type: "p",
    text: `**Advantages:** personal advice, professional liability, an overall view of your position. **Limits:** fees charged by the hour, out of all proportion to what is at stake in an individual's W-8BEN, and few French firms deal with US forms routinely. It is, on the other hand, the right route for a complex structure, for someone with ties to the United States, or where the form is only one piece of a wider question.`,
  },
  { type: "h3", text: `When should you not buy this service?` },
  {
    type: "ul",
    items: [
      `Your statement already shows ${pct(usTreaty, "en")} and your form does not expire this year: there is nothing for you to do.`,
      `You hold no US shares directly, only European-domiciled funds: the W-8BEN does not concern you for those funds.`,
      `Your US shares sit inside a wrapper where you are not the direct holder of the securities, such as a life insurance contract: the insurer deals with the question, not you. As for the French PEA share savings plan, it does not accept directly held US shares; our [PEA versus brokerage account comparison](${a("en", "pea")}) covers that point.`,
      `You are a US citizen, a green card holder or a US tax resident: the W-8BEN is not your form.`,
      `Your broker offers an online process and your position is simple: it does the same job for free.`,
      `You expect the form to refund past withholding: it will not.`,
      `Your dividends come mainly from US listed property companies and you are wondering about their capital gain distributions: the W-8BEN does not settle that question, which our article on [US REITs and the FIRPTA rule](${a("en", "reit")}) addresses.`,
    ],
  },

  { type: "h2", text: `What solutions are on the market, and how do you go ahead?` },
  {
    type: "p",
    text: `The market for W-8 form preparation is loosely organised in France. It has five families of players, which we describe without naming names, because we have not tested their offers one by one and we do not publish opinions on what we have not checked.`,
  },
  {
    type: "table",
    caption: `The families of players that can help you obtain a W-8BEN or W-8BEN-E. Third-party prices are not shown: check them at source.`,
    headers: [`Family of players`, `What they do`, `Price`, `Who they suit`, `What to watch`],
    rows: [
      [`Brokers and banks`, `Built-in form or qualified intermediary status`, `Free`, `Clients of a single institution`, `Uneven expiry tracking`],
      [`IRS (irs.gov)`, `Official form and instructions`, `Free`, `Readers comfortable with US tax vocabulary`, `No individual assistance`],
      [`Online form generators`, `Guided entry and a PDF output`, `Varies, to be checked`, `Simple positions`, `No human check; read the subscription terms`],
      [`Specialist fixed-fee services, FiscalPlace among them`, `Questionnaire, preparation, check, guided delivery, reminder`, `${eur(FIXED.w8ben, "en")} and ${eur(FIXED.w8benE, "en")} at FiscalPlace`, `Several accounts, unusual circumstances, entities`, `Administrative service, no personal tax advice`],
      [`Tax lawyers, accountants`, `Advice and, sometimes, preparation`, `On quote`, `Complex structures, US ties`, `Fees out of proportion to a simple case`],
    ],
  },
  { type: "h3", text: `What our fixed fee includes, and what it does not` },
  {
    type: "p",
    text: `Our [W-8BEN service](${href("en", "serviceW8ben")}) runs in four stages: a questionnaire of about five minutes in plain language, preparation of the form line by line including the treaty section, your signature and guided delivery to each of your institutions, then a record of the expiry date with a reminder before it falls. The preparation time stated on the service page is two business days at most once we have your answers.`,
  },
  {
    type: "p",
    text: `The fixed fee does not include personal tax advice: FiscalPlace is an administrative and tax-formalities service, not a regulated advisory firm. Nor does it include any guarantee that your institution will accept the form, the recovery of past withholding, or the handling of US persons. We do not sign in your place. The accuracy of the facts you declare remains yours: we check that the form is consistent, we cannot check your life.`,
  },
  { type: "h3", text: `The steps, from decision to the first dividend at the right rate` },
  {
    type: "ol",
    items: [
      `**Take stock.** For each institution, note the rate withheld on the last US dividend and, if you know it, the year the current form was signed.`,
      `**Choose your route** using the profile table above. If your broker's process is enough, use it and stop there.`,
      `**Gather the information**: the list is in the next paragraph. Nothing more is needed.`,
      `**Have the form prepared, or prepare it.** With us, that starts with the questionnaire. Alone, it starts with reading the official instructions.`,
      `**Read it through and sign it yourself.** Read the declaration in Part III before signing: it binds you under penalties of perjury. Date it in the format the form asks for, month before day.`,
      `**Give a copy to each institution**, through the channel it requires: upload in the client area, secure message or post. Keep a dated copy.`,
      `**Check the next dividend.** It is the only test that counts. If the tax withheld is still ${pct(us.statutoryRate, "en")}, the form has not been recorded or has been rejected: follow up with the institution, in writing.`,
      `**Note the expiry date**: 31 December of the third calendar year after signature. And remember the second rule: any change in circumstances that makes the form incorrect, a move abroad for instance, means handing in a new one within ${CHANGE_NOTICE_DAYS} days.`,
    ],
  },
  { type: "h3", text: `Which documents and details should you have ready?` },
  {
    type: "p",
    text: `**For a W-8BEN (individual):** your full name as shown on your identity document, your citizenship, your permanent residence address (not a PO box, not someone else's address), your mailing address if different, your tax number in your country of residence (in France, the thirteen-digit number on your tax assessment notice), your date of birth, and the list of institutions concerned with the account references. No supporting document is attached to the form itself, but the institution may ask you for proof of address.`,
  },
  {
    type: "p",
    text: `**For a W-8BEN-E (entity):** the exact legal name and country of incorporation, the legal form, the registered office address, the entity's tax identification number, a description of its business and of the nature of its income, in order to determine whether it is an active or passive entity for FATCA purposes, the identity of its controlling persons if the chosen status requires it, the GIIN if the entity is a financial institution, and the name of the signatory authorised to bind it. Have the articles of association and a recent company registry extract to hand: the institution will almost always ask for them.`,
  },
  { type: "h3", text: `How long should you allow?` },
  {
    type: "ul",
    items: [
      `**Preparation:** ten minutes to an hour if you do it alone; two business days at most through our fixed fee, once we have your answers.`,
      `**Processing by the institution:** it depends on each one, from a few days to several weeks. We have no control over that, and no provider has. Ask your institution before an important ex-dividend date.`,
      `**Effect:** the treaty rate applies to payments made after the form has been recorded. Earlier payments are not corrected by the form.`,
      `**Before 31 December:** if your form expires at year end, do not wait for the last week. Institutions' back offices are busy in December, and the first January dividend may arrive before the form is processed.`,
    ],
  },
  { type: "h3", text: `Can you withdraw after paying?` },
  {
    type: "p",
    text: `Yes. If you are a consumer contracting at a distance, you have a ${WITHDRAWAL_DAYS}-day withdrawal period from the conclusion of the contract, with no reason or penalty required. One nuance matters for such a short service: if you expressly ask us to start straight away and the service is fully performed before the period ends, with your agreement and your acknowledgement that the right is lost, withdrawal can no longer be exercised. The detail is in our [terms of sale](${href("en", "termsOfSale")}). Put the same question to any other provider: a site selling to consumers in France that makes no mention of the right of withdrawal is a bad sign.`,
  },
  { type: "h3", text: `Where can you ask a question before deciding?` },
  {
    type: "p",
    text: `Start with the free tools: the [W-8BEN checker](${href("en", "w8benChecker")}) for the expiry date, and the [refund simulator](${href("en", "simulator")}) if you have already been taxed at the full rate and want to know what can still be recovered. If your situation fits none of the profiles above, write to us through the [contact page](${href("en", "contact")}), stating the number of institutions, the type of account holder and what you have seen on your statements. We will tell you whether the fixed fee fits your case or whether you would be better served elsewhere. The [how we get paid](${href("en", "howWeGetPaid")}) page explains why we have no interest in selling you a service you do not need.`,
  },
  {
    type: "cta",
    routeKey: "serviceW8ben",
    label: `See the W-8BEN and W-8BEN-E service`,
    note: `Published prices, one fee for all your accounts, a reminder before expiry.`,
  },

  { type: "h2", text: `What are the risks of a W-8BEN service, and of the form itself?` },
  {
    type: "p",
    text: `A buying guide that covered only the advantages would be of no use to you. The risks are real, and most of them do not depend on which provider you choose.`,
  },
  {
    type: "ul",
    items: [
      `**Rejection by the institution.** Format not accepted, electronic signature refused, substitute version required. The risk is small but it exists, and it delays the right rate.`,
      `**An inaccurate declaration.** You sign under penalties of perjury. If you declare a tax residence that is not yours, the responsibility is yours, whoever prepared the document.`,
      `**A forgotten change in circumstances.** A move abroad, acquiring US citizenship, a change in the company's legal form: the form becomes incorrect, and you have ${CHANGE_NOTICE_DAYS} days to hand in a new one.`,
      `**Silent expiry.** It remains the leading cause of a return to the full rate. A reminder prevents it, provided your email address still works three years from now.`,
      `**False comfort.** A valid W-8BEN settles withholding on ordinary dividends. It does not settle the French taxation of those dividends, the special distributions of some property companies, the US estate tax question, or withholding by other countries, for which you need to look at [relief at source country by country](${href("en", "serviceReliefAtSource")}).`,
      `**Dependence on the provider.** If the service disappears, your form remains valid until it expires: it sits with your broker, not with us. You lose only the reminder, so note the date yourself as well.`,
      `**Confidentiality.** Handing over a tax number and a date of birth is never trivial. For some readers that is reason enough to do it alone, and we understand it.`,
    ],
  },

  { type: "h2", text: `Your questions before paying for a W-8BEN service` },
  {
    type: "faq",
    items: [
      {
        question: `Why pay for a free form?`,
        answer: `You are not paying for the form. You are paying for a check of the treaty section, a copy prepared for each institution and a reminder before expiry. If none of those three is useful to you, do not pay: complete the form yourself.`,
      },
      {
        question: `Does the fixed fee cover all my accounts?`,
        answer: `Yes. The W-8BEN is given to each institution holding an account, and the information is identical. Our ${eur(FIXED.w8ben, "en")} fixed fee includes a ready-to-sign copy for each of your institutions.`,
      },
      {
        question: `We have a joint account. One form or two?`,
        answer: `Each holder of a joint account generally provides their own W-8BEN, since the form certifies one person's status. Ask us before ordering how this case is handled within the fixed fee, and get the answer in writing.`,
      },
      {
        question: `How long before the ${pct(usTreaty, "en")} rate applies?`,
        answer: `The time it takes to prepare the form, then your institution's processing time, which ranges from a few days to several weeks. The rate applies to dividends paid after the form is recorded.`,
      },
      {
        question: `Do I need a US tax number?`,
        answer: `Not in the general case. Your home-country tax number on line 6a is enough for a portfolio of listed shares. An ITIN only becomes useful for certain refund claims filed in the United States.`,
      },
      {
        question: `Does the W-8BEN report my account to the French tax authorities?`,
        answer: `The form stays with your institution and is not sent to the IRS. It creates no filing in France by itself. Your French obligations, in particular reporting accounts held abroad and declaring dividends received, exist independently of the form.`,
      },
      {
        question: `What happens if my broker rejects the form you prepared?`,
        answer: `Send us the reason for the rejection through the contact page. Our published terms do not spell out how a redo is handled, so ask us to confirm it in writing before you order. If the institution only accepts its own online process, the aim is to complete it consistently with your other copies.`,
      },
      {
        question: `My société civile holds US shares. W-8BEN or W-8BEN-E?`,
        answer: `Since the account is in the name of an entity, a form from the "entities" family applies in principle. The treatment of a company that is tax-transparent in France nevertheless needs case-by-case characterisation: it is one of the subjects of the classification questionnaire, and sometimes a question for your tax adviser.`,
      },
      {
        question: `I have been taxed at ${pct(us.statutoryRate, "en")} for several years. Does the fixed fee fix that?`,
        answer: `No. The form only works for the future. For the past you need a refund claim, generally possible within ${us.sol.years} years. The simulator tells you what can still be recovered.`,
      },
      {
        question: `Can I start alone and just ask you for a review?`,
        answer: `Our offer is a preparation fee, not a pay-per-review service. If you have already completed your form, compare it with our line-by-line walkthrough: it is free, and in most simple cases it is enough.`,
      },
    ],
  },

  { type: "h2", text: `What to remember before you decide` },
  {
    type: "p",
    text: `The W-8BEN is a free one-page form that most individuals can complete alone or through their broker's process. A paid service makes sense when you have several institutions, circumstances that are not straightforward, an entity, or a wish to delegate the tracking of the expiry date. To choose between services, three criteria knock providers out: an accurate description of the procedure, your own signature, and a complete public price.`,
  },
  {
    type: "p",
    text: `Deciding nothing has a cost, and it can be measured: ${usd(1_000 * gapRate, "en")} a year on ${usd(1_000, "en")} of gross US dividends for as long as no valid certificate is in place, with no warning at all. That amount is not made good by the French tax credit above the treaty rate, and recovering it afterwards is slow and uncertain. These rates are indicative and come from our database; your position may differ.`,
  },
  {
    type: "p",
    text: `The next step costs nothing: open your latest statement, look at the rate withheld on a US dividend, then enter the year your form was signed in the [checker](${href("en", "w8benChecker")}). If you choose to do it alone, the [walkthrough](${a("en", "guide")}) takes you through it box by box. If you are still weighing doing it against having it done, our article on [doing it yourself or delegating](${a("en", "diy")}) applies the same reasoning to refund claims.`,
  },
  {
    type: "p",
    text: `And if you would rather hand the preparation to us, the [W-8BEN fixed fee](${href("en", "serviceW8ben")}) is ${eur(FIXED.w8ben, "en")} for an individual and ${eur(FIXED.w8benE, "en")} for an entity, prices taken from our [published list](${href("en", "pricing")}). We prepare, you sign, your institution applies the rate, and we warn you before the deadline. We give no personal tax advice and recommend no investment.`,
  },
  {
    type: "ul",
    items: [
      `**Official sources, consulted on 22 December 2026.**`,
      `IRS, [About Form W-8 BEN](${IRS_W8BEN_URL}): current revision October 2021, no recent developments listed.`,
      `IRS, [Instructions for Form W-8BEN](${IRS_W8BEN_INSTR_URL}) (Rev. 10/2021): period of validity, change in circumstances within ${CHANGE_NOTICE_DAYS} days, signature by the beneficial owner or by an agent holding a power of attorney, electronic signature, foreign tax identifying number on line 6a, "Do not send Form W-8BEN to the IRS".`,
      `IRS, [About Form W-8 BEN-E](${IRS_W8BENE_URL}) and [Instructions for Form W-8BEN-E](${IRS_W8BENE_INSTR_URL}) (Rev. 10/2021): chapter 3 and chapter 4 statuses, limitation on benefits.`,
      `IRS, [Instructions for the Requester of Forms W-8](${IRS_REQUESTER_URL}): duties of the institution receiving the form, substitute forms.`,
      `Service prices and timing: FiscalPlace [price list](${href("en", "pricing")}) and [terms of sale](${href("en", "termsOfSale")}).`,
    ],
  },
  {
    type: "cta",
    routeKey: "contact",
    label: `Ask a question about my situation`,
    note: `We also tell you when the fixed fee is of no use to you.`,
  },
];

export const buyingGuideW8benService: Article = {
  id: "buying-guide-w8ben-service",
  slug: {
    fr: "guide-achat-service-w8ben",
    en: "buying-guide-w8ben-filing-service",
  },
  category: "comparisons",
  title: {
    fr: `Service W-8BEN : le guide d'achat pour choisir entre le faire seul, votre courtier et un forfait`,
    en: `W-8BEN filing service: a buying guide to DIY, your broker or a fixed fee`,
  },
  description: {
    fr: `Faut-il payer pour un W-8BEN ou un W-8BEN-E ? Critères de choix, profils, comparatif des voies, coût réel, alternatives, étapes et délais. Guide d'achat complet.`,
    en: `Should you pay for a W-8BEN or W-8BEN-E? Selection criteria, profiles, routes compared, real cost, alternatives, steps and timing. A complete buying guide.`,
  },
  updated: "2026-12-22",
  readingMinutes: 24,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["US"],
};
