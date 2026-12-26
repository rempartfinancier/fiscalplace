import { formatCurrency, formatDate, formatPercent, type Locale } from "@/lib/i18n";
import { articleHref, href } from "@/lib/routes";
import { getCountryById, treatyRateFor } from "@/data/countries";
import { PRICING } from "@/config/pricing";
import type { Article, ArticleBlock } from "./types";

/**
 * PROBLEMS — "Your W-8BEN signed in 2023 expires on 31 December 2026".
 * Dated-cohort companion to `w8ben-explained` (which states the general rule):
 * signature-year → expiry table, costed example of a missed renewal, 5-step
 * renewal checklist with no broker named and no broker interface described.
 *
 * Rates come from the data layer. The validity rule itself is US tax law, not
 * a per-country parameter — verified on 2026-11-14 against:
 *  - IRS, Instructions for Form W-8BEN (Rev. 10/2021), "Expiration of Form
 *    W-8BEN" and "Change in circumstances";
 *  - Treas. Reg. §1.1441-1(e)(4)(ii)(A) (three-year rule) and (B) (indefinite
 *    validity, which EXCLUDES the treaty-claim portion of the certificate);
 *  - IRS, Instructions for the Requester of Forms W-8 (Rev. 06/2022);
 *  - Treas. Reg. §1.1461-2(a) (optional adjustment of over-withholding) and
 *    IRS Instructions for Form 1042-S (15 March due date).
 */

const us = getCountryById("US")!;
const usTreaty = treatyRateFor(us, "FR");

const eur = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "EUR", Number.isInteger(n) ? 0 : 2);
const usd = (n: number, locale: Locale) =>
  formatCurrency(n, locale, "USD", Number.isInteger(n) ? 0 : 2);
const pct = (rate: number, locale: Locale) => formatPercent(rate, locale, 3);

/** Real review date of this article — drives every "as of" computation below. */
const REVIEW_DATE = "2026-11-14";
const REVIEW_YEAR = Number(REVIEW_DATE.slice(0, 4));

/** US rule: valid until the last day of the third calendar year after the signature year. */
const VALIDITY_CALENDAR_YEARS = 3;
/** US rule: days to notify the payer after a change in circumstances. */
const CHANGE_NOTICE_DAYS = 30;

const expiryIso = (signedYear: number) => `${signedYear + VALIDITY_CALENDAR_YEARS}-12-31`;
const expiry = (signedYear: number, locale: Locale) => formatDate(expiryIso(signedYear), locale);

/** The cohort this article is about: forms signed three calendar years ago. */
const COHORT_YEAR = REVIEW_YEAR - VALIDITY_CALENDAR_YEARS;
const daysLeft = Math.round(
  (Date.parse(`${expiryIso(COHORT_YEAR)}T12:00:00Z`) - Date.parse(`${REVIEW_DATE}T12:00:00Z`)) /
    86_400_000,
);

const SIGNATURE_YEARS = [COHORT_YEAR - 2, COHORT_YEAR - 1, COHORT_YEAR, COHORT_YEAR + 1, COHORT_YEAR + 2, REVIEW_YEAR];

function statusFor(signedYear: number, locale: Locale): string {
  const expiryYear = signedYear + VALIDITY_CALENDAR_YEARS;
  if (expiryYear < REVIEW_YEAR) {
    return locale === "fr" ? `Expiré : à refaire sans attendre` : `Expired: redo it now`;
  }
  if (expiryYear === REVIEW_YEAR) {
    return locale === "fr"
      ? `Expire dans ${daysLeft} jours : à renouveler maintenant`
      : `Expires in ${daysLeft} days: renew now`;
  }
  return locale === "fr" ? `Valide, sauf changement de situation` : `Valid, barring a change in circumstances`;
}

const expiryRows = (locale: Locale) =>
  SIGNATURE_YEARS.map((y) => [
    locale === "fr" ? `Signé en ${y}` : `Signed in ${y}`,
    expiry(y, locale),
    statusFor(y, locale),
  ]);

// Cost of a missed renewal, per year of gross US dividends.
const DIV_BASE = 1_000;
const gapRate = us.statutoryRate - usTreaty;
const withheldWithout = DIV_BASE * us.statutoryRate;
const withheldWith = DIV_BASE * usTreaty;
const gapPerBase = withheldWithout - withheldWith;
const gapPerQuarter = gapPerBase / 4;
const COST_SCENARIOS = [500, DIV_BASE, 2_500, 5_000];

const costRows = (locale: Locale) =>
  COST_SCENARIOS.map((gross) => [
    usd(gross, locale),
    usd(gross * usTreaty, locale),
    usd(gross * us.statutoryRate, locale),
    usd(gross * gapRate, locale),
  ]);

const IRS_INSTRUCTIONS_URL = "https://www.irs.gov/instructions/iw8ben";
const IRS_FORM_URL = "https://www.irs.gov/forms-pubs/about-form-w-8-ben";
const IRS_REQUESTER_URL = "https://www.irs.gov/instructions/iw8";
const REG_1441_URL = "https://www.law.cornell.edu/cfr/text/26/1.1441-1";
const REG_1461_URL = "https://www.law.cornell.edu/cfr/text/26/1.1461-2";

/** Canonical slugs of the existing articles linked from the body. */
const GUIDE_SLUG = { fr: "w-8ben-mode-demploi", en: "w-8ben-explained" } as const;
const WHICH_FORM_SLUG = {
  fr: "w-8ben-w-8ben-e-w-9-quel-formulaire",
  en: "w-8ben-vs-w-8ben-e-vs-w-9",
} as const;
const RESIDENCE_CERT_SLUG = {
  fr: "certificat-residence-fiscale-formulaire-5000",
  en: "tax-residence-certificate-form-5000",
} as const;
const NOTHING_TO_RECOVER_SLUG = {
  fr: "pays-ou-rien-a-recuperer",
  en: "countries-with-nothing-to-recover",
} as const;
const DOING_NOTHING_SLUG = {
  fr: "vrai-cout-de-ne-rien-faire-retenue-a-la-source",
  en: "true-cost-of-doing-nothing-withholding-tax",
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `Date d'expiration et conséquence`,
    text: `Un formulaire W-8BEN signé en ${COHORT_YEAR} cesse d'être valable le **${expiry(COHORT_YEAR, "fr")}**, quelle que soit la date de signature dans l'année. Sans nouveau formulaire, la retenue américaine sur vos dividendes repasse de ${pct(usTreaty, "fr")} à ${pct(us.statutoryRate, "fr")} dès le premier versement de ${REVIEW_YEAR + 1} : ${usd(gapPerBase, "fr")} de plus par tranche de ${usd(DIV_BASE, "fr")} de dividendes bruts. Le renouvellement est gratuit : un nouveau W-8BEN signé et remis à chaque établissement qui détient vos titres, avant la fin décembre. Règle vérifiée dans les instructions de l'IRS le 14 novembre 2026.`,
  },
  {
    type: "p",
    text: `Le piège de cette échéance, c'est qu'elle ne fait aucun bruit. Rien ne change sur votre compte le 1er janvier ; c'est seulement au dividende suivant qu'une ligne « retenue à la source » affiche ${pct(us.statutoryRate, "fr")} au lieu de ${pct(usTreaty, "fr")}, et beaucoup d'investisseurs ne s'en aperçoivent qu'en préparant leur déclaration de revenus, un an plus tard. Prenons un cas illustratif : Claire, résidente fiscale française, a ouvert un compte-titres chez un courtier étranger en mai ${COHORT_YEAR} et a signé son W-8BEN dans le parcours d'ouverture, sans y repenser depuis. Son formulaire fait partie de la cohorte qui s'éteint le ${expiry(COHORT_YEAR, "fr")}.`,
  },
  {
    type: "p",
    text: `Le W-8BEN est le certificat par lequel une personne physique non américaine déclare son statut à l'établissement qui lui verse des revenus de source américaine, et demande le taux prévu par la convention fiscale entre son pays et les États-Unis. Cet article répond à une seule question : que faire, concrètement, si le vôtre date de ${COHORT_YEAR}. Vous y trouverez la date d'expiration selon l'année de signature, le coût chiffré d'un oubli, les cinq étapes du renouvellement et ce qu'il reste possible une fois la retenue de ${pct(us.statutoryRate, "fr")} prélevée.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `Ce que cet article n'est pas`,
    text: `Une information générale sur une règle administrative américaine, pas une analyse de votre dossier. Il s'adresse aux personnes physiques résidentes fiscales de France qui ne sont pas des « US persons ». Si vous avez la nationalité américaine ou une green card, ou si le compte appartient à une société, le W-8BEN n'est pas votre formulaire.`,
  },
  { type: "h2", text: `Quand expire un W-8BEN signé en ${COHORT_YEAR} ?` },
  {
    type: "p",
    text: `Un W-8BEN signé en ${COHORT_YEAR} expire le ${expiry(COHORT_YEAR, "fr")}. [Les instructions officielles du formulaire](${IRS_INSTRUCTIONS_URL}) (révision d'octobre 2021, toujours en vigueur en novembre 2026) prévoient qu'il reste valable de la date de signature jusqu'au dernier jour de la troisième année civile suivante. Ce sont donc ${VALIDITY_CALENDAR_YEARS} années civiles pleines après l'année de signature, et non ${VALIDITY_CALENDAR_YEARS} ans de date à date : un formulaire signé le 5 janvier ${COHORT_YEAR} et un autre signé le 20 décembre ${COHORT_YEAR} expirent le même jour.`,
  },
  {
    type: "table",
    caption: `Date d'expiration d'un W-8BEN selon l'année de signature, situation au 14 novembre 2026. Règle : dernier jour de la troisième année civile suivant la signature (instructions IRS du formulaire W-8BEN, rév. 10/2021).`,
    headers: [`Année de signature`, `Expire le`, `Situation au 14 novembre 2026`],
    rows: expiryRows("fr"),
  },
  {
    type: "p",
    text: `Cette date est un maximum. Le formulaire devient caduc plus tôt si un changement de situation rend l'une de ses mentions inexacte : départ de France, adresse aux États-Unis, acquisition du statut de US person. Vous disposez alors de ${CHANGE_NOTICE_DAYS} jours pour prévenir l'établissement et lui remettre un formulaire à jour. Dernier point souvent ignoré : la date qui compte est celle de **chaque** formulaire. Si vous détenez des actions américaines chez deux établissements, vous avez signé deux W-8BEN, peut-être à deux années différentes.`,
  },
  { type: "h2", text: `Existe-t-il une exception à la règle des trois années civiles ?` },
  {
    type: "p",
    text: `Oui, mais elle ne protège pas le taux de ${pct(usTreaty, "fr")}. [La réglementation fiscale américaine](${REG_1441_URL}) (Treasury Regulations, § 1.1441-1(e)(4)(ii)) prévoit qu'un W-8BEN remis par un particulier avec une pièce justifiant son statut d'étranger, à ${CHANGE_NOTICE_DAYS} jours d'intervalle au plus, reste valable sans limite de durée tant qu'aucun changement de situation n'intervient, à condition notamment que l'établissement ne dispose pour ce client ni d'adresse ni de numéro de téléphone aux États-Unis. Le texte en exclut expressément la partie du formulaire qui demande le bénéfice d'une convention fiscale.`,
  },
  {
    type: "p",
    text: `Pour un résident français, la conséquence est simple. Le statut d'étranger peut rester acquis sans limite de durée chez certains établissements, mais la demande du taux conventionnel (ligne 9 du formulaire), elle, se périme au bout de trois années civiles dans tous les cas. Or c'est elle qui fait passer la retenue de ${pct(us.statutoryRate, "fr")} à ${pct(usTreaty, "fr")}. Indiquer un numéro fiscal, français en ligne 6a ou américain en ligne 5, n'y change rien : le numéro fiscal ne figure pas dans la liste des cas de validité illimitée.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `« Mon courtier me préviendra » : pas forcément`,
    text: `Aucun des textes de l'IRS que nous avons consultés n'impose à l'établissement de vous alerter avant l'échéance. Certains relancent leurs clients plusieurs semaines avant, d'autres non, et un courriel de relance se perd facilement. La seule date fiable est celle que vous notez vous-même.`,
  },
  { type: "h2", text: `Que se passe-t-il le 1er janvier ${REVIEW_YEAR + 1} si je ne fais rien ?` },
  {
    type: "p",
    text: `Votre établissement n'a plus de certificat valable pour appliquer la convention, et la retenue sur vos dividendes américains repasse au taux de droit commun de ${pct(us.statutoryRate, "fr")}. [Les instructions que l'IRS adresse aux établissements payeurs](${IRS_REQUESTER_URL}) (révision de juin 2022) sont explicites : sans formulaire valable, le payeur applique des règles de présomption et le taux de ${pct(us.statutoryRate, "fr")} ne peut pas être réduit.`,
  },
  {
    type: "p",
    text: `Vos titres ne sont ni vendus ni bloqués du seul fait de cette règle fiscale, et aucune pénalité ne s'ajoute pour un simple oubli. Les conditions propres à chaque établissement peuvent en revanche prévoir d'autres conséquences, comme une restriction d'achat sur les valeurs américaines : c'est à vérifier dans ses conditions générales, pas dans les textes de l'IRS.`,
  },
  { type: "h2", text: `Combien coûte un W-8BEN expiré sur ${usd(DIV_BASE, "fr")} de dividendes américains ?` },
  {
    type: "p",
    text: `${usd(gapPerBase, "fr")} par an et par tranche de ${usd(DIV_BASE, "fr")} de dividendes bruts : la retenue passe de ${usd(withheldWith, "fr")} à ${usd(withheldWithout, "fr")}. Pour un portefeuille qui distribue chaque trimestre, cela représente ${usd(gapPerQuarter, "fr")} de trop à chaque versement, dès le premier de ${REVIEW_YEAR + 1}.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Retenue appliquée avec un W-8BEN expiré (${pct(us.statutoryRate, "fr")})`,
    withheldAmount: usd(withheldWithout, "fr"),
    owedLabel: `Retenue prévue par la convention (${pct(usTreaty, "fr")})`,
    owedAmount: usd(withheldWith, "fr"),
    treatyRef: `Convention fiscale France - États-Unis, dividendes`,
    recoverLabel: `Prélevé en trop sur l'année`,
    recoverAmount: usd(gapPerBase, "fr"),
    footnote: `Exemple illustratif : ${usd(DIV_BASE, "fr")} de dividendes américains bruts perçus sur une année par un résident fiscal français, hors fiscalité française et hors effet de change. Taux lus dans nos données pays, revues en juin 2026.`,
  },
  {
    type: "table",
    caption: `Coût annuel d'un W-8BEN expiré selon le montant de dividendes américains bruts. Montants illustratifs, calculés avec les taux de ${pct(usTreaty, "fr")} et ${pct(us.statutoryRate, "fr")} de nos données pays (revues en juin 2026).`,
    headers: [
      `Dividendes US bruts par an`,
      `Retenue avec W-8BEN valide`,
      `Retenue avec W-8BEN expiré`,
      `Prélevé en trop`,
    ],
    rows: costRows("fr"),
  },
  {
    type: "p",
    text: `Ce surplus n'est pas compensé du côté français. En règle générale, le crédit d'impôt accordé en France pour l'impôt payé à l'étranger est limité au taux prévu par la convention, soit ${pct(usTreaty, "fr")} ici : les ${pct(gapRate, "fr")} prélevés au-delà restent à votre charge tant qu'ils ne sont pas réclamés aux États-Unis. Répété sur plusieurs années, l'écart finit par peser, comme le montre [notre calcul du coût de l'inaction](${articleHref("fr", DOING_NOTHING_SLUG.fr)}), qui applique le même raisonnement à l'ensemble d'un portefeuille de dividendes étrangers.`,
  },
  { type: "h2", text: `Comment renouveler son W-8BEN avant le ${expiry(COHORT_YEAR, "fr")} ?` },
  {
    type: "p",
    text: `Renouveler, c'est signer un nouveau W-8BEN et le remettre à chaque établissement qui détient vos titres américains : il n'existe pas de procédure de prolongation, et rien n'est à envoyer à l'IRS. Le formulaire est gratuit et reste celui d'octobre 2021 ([page officielle du W-8BEN sur irs.gov](${IRS_FORM_URL})). La méthode tient en cinq étapes.`,
  },
  {
    type: "ol",
    items: [
      `**Retrouvez la date de signature de chaque formulaire.** Un W-8BEN par établissement : relevez l'année de signature pour chacun, dans vos documents de compte ou en la demandant au service client. Notre [vérificateur de W-8BEN](${href("fr", "w8benChecker")}) convertit ensuite cette date en date d'expiration exacte.`,
      `**Vérifiez que votre situation n'a pas changé.** Adresse, pays de résidence fiscale, nationalité : si l'un de ces points a évolué depuis ${COHORT_YEAR}, le nouveau formulaire doit le refléter. Si vous êtes devenu US person, ou si le compte est passé au nom d'une société, commencez par vérifier [lequel des trois formulaires vous concerne](${articleHref("fr", WHICH_FORM_SLUG.fr)}) avant de signer quoi que ce soit.`,
      `**Remplissez un formulaire neuf, sans recopier l'ancien les yeux fermés.** Les deux lignes à contrôler sont la 6a (votre numéro fiscal français) et la 9 (« France » comme pays de résidence au sens de la convention). Pour le détail de chaque ligne et les erreurs de date au format américain, suivez [notre tutoriel ligne par ligne](${articleHref("fr", GUIDE_SLUG.fr)}).`,
      `**Signez et remettez-le avant la fin décembre, par le canal prévu par chaque établissement.** Prévoyez de la marge : le délai de prise en compte dépend de l'établissement et n'est pas fixé par l'IRS. Conservez une copie datée du formulaire et la preuve de sa remise.`,
      `**Contrôlez le premier dividende américain de ${REVIEW_YEAR + 1}.** La ligne de retenue doit afficher ${pct(usTreaty, "fr")}. Notez ensuite la prochaine échéance : un formulaire signé en ${REVIEW_YEAR} expire le ${expiry(REVIEW_YEAR, "fr")}.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `Signer en décembre ${REVIEW_YEAR} ou en janvier ${REVIEW_YEAR + 1} ?`,
    text: `Un formulaire signé en décembre ${REVIEW_YEAR} est valable jusqu'au ${expiry(REVIEW_YEAR, "fr")} ; signé en janvier ${REVIEW_YEAR + 1}, il le serait jusqu'au ${expiry(REVIEW_YEAR + 1, "fr")}. Attendre janvier fait donc gagner un an de validité, mais tout dividende versé entre le 1er janvier et la prise en compte du nouveau formulaire subit ${pct(us.statutoryRate, "fr")}. Un seul versement trimestriel de ${usd(DIV_BASE / 4, "fr")} dans l'intervalle coûte ${usd(gapPerQuarter, "fr")}, pour un formulaire qui se refait gratuitement en quelques minutes.`,
  },
  { type: "h2", text: `Peut-on récupérer la retenue de ${pct(us.statutoryRate, "fr")} prélevée après l'expiration ?` },
  {
    type: "p",
    text: `Parfois, mais ce n'est ni automatique ni rapide, et le nouveau W-8BEN ne vaut que pour l'avenir. Deux voies existent.`,
  },
  {
    type: "ul",
    items: [
      `**La régularisation par l'établissement payeur.** [La réglementation américaine](${REG_1461_URL}) (§ 1.1461-2) l'autorise à rembourser ou à compenser un trop-prélevé jusqu'à la date limite de dépôt du formulaire 1042-S, fixée au 15 mars de l'année suivante. C'est une faculté, pas une obligation : beaucoup d'établissements ne la proposent pas aux particuliers. La question mérite d'être posée par écrit dès que vous constatez l'erreur.`,
      `**La réclamation auprès de l'administration américaine.** À défaut, le trop-prélevé se réclame directement à l'IRS, au moyen du formulaire ${us.refundForm.fr}, dans un délai qui est en règle générale d'environ ${us.sol.years} ans (le calcul exact dépend de la date de dépôt de la déclaration). Cette voie suppose le plus souvent un identifiant fiscal américain (ITIN) et des justificatifs, dont une attestation de résidence fiscale : [notre article sur le certificat de résidence et le formulaire 5000](${articleHref("fr", RESIDENCE_CERT_SLUG.fr)}) explique comment l'obtenir auprès de l'administration française et pourquoi cette étape prend du temps.`,
    ],
  },
  {
    type: "p",
    text: `Pour quelques dizaines de dollars, la seconde voie coûte souvent plus d'efforts qu'elle ne rapporte ; d'où l'intérêt de renouveler à temps. Avant toute démarche, le [calculateur de délais de prescription](${href("fr", "solCalculator")}) vous indique si la période concernée est encore ouverte. Et si vos relevés affichent déjà ${pct(usTreaty, "fr")} sur toute la période, il n'y a rien à réclamer côté américain : [notre article sur les cas où il n'y a rien à récupérer](${articleHref("fr", NOTHING_TO_RECOVER_SLUG.fr)}) détaille les situations où le taux conventionnel est déjà appliqué et où une démarche serait inutile.`,
  },
  { type: "h2", text: `Quelles erreurs éviter au moment du renouvellement ?` },
  {
    type: "ul",
    items: [
      `**Ne renouveler que chez un seul établissement.** Chaque teneur de compte a son propre formulaire et sa propre date.`,
      `**Confondre trois ans et trois années civiles.** Un formulaire signé en mars ${COHORT_YEAR} n'expire pas en mars ${REVIEW_YEAR} mais le ${expiry(COHORT_YEAR, "fr")} ; à l'inverse, un formulaire signé en décembre ${COHORT_YEAR} n'est pas valable jusqu'en décembre ${REVIEW_YEAR + 1}.`,
      `**Laisser la ligne 9 vide.** Sans pays de résidence au sens de la convention, le formulaire établit votre statut d'étranger mais ne demande pas le taux de ${pct(usTreaty, "fr")}.`,
      `**Dater au format français.** Le formulaire attend le mois avant le jour (MM-JJ-AAAA).`,
      `**Croire que le formulaire a un effet rétroactif.** Il vaut pour les versements à venir ; ce qui a été prélevé à ${pct(us.statutoryRate, "fr")} relève des deux voies décrites plus haut.`,
      `**Signer un W-8BEN alors que votre situation a changé de nature.** US person ou compte de société : un autre formulaire s'applique, et une fausse certification est signée sous peine de parjure.`,
    ],
  },
  { type: "h2", text: `Vos questions sur l'expiration du W-8BEN fin ${REVIEW_YEAR}` },
  {
    type: "faq",
    items: [
      {
        question: `Comment savoir en quelle année j'ai signé mon W-8BEN ?`,
        answer: `Le formulaire porte une date de signature. Chez la plupart des établissements, il a été signé à l'ouverture du compte ou lors du premier achat d'un titre américain ; la date figure en général dans vos documents de compte, et le service client peut vous la confirmer. En cas de doute, le taux de votre dernier dividende américain renseigne sur l'état actuel (${pct(usTreaty, "fr")} : formulaire valable ; ${pct(us.statutoryRate, "fr")} : absent ou expiré), mais pas sur la date d'échéance.`,
      },
      {
        question: `Mon courtier va-t-il me prévenir avant l'expiration ?`,
        answer: `Peut-être, mais ne comptez pas dessus. Aucun des textes de l'IRS que nous avons consultés n'impose une alerte avant l'échéance, et la pratique varie d'un établissement à l'autre. Notez vous-même la date du ${expiry(COHORT_YEAR, "fr")}.`,
      },
      {
        question: `Puis-je renouveler mon W-8BEN avant qu'il expire ?`,
        answer: `Oui. Un nouveau formulaire remplace l'ancien dès sa prise en compte, et sa durée de validité se calcule à partir de sa propre année de signature : signé en ${REVIEW_YEAR}, il expire le ${expiry(REVIEW_YEAR, "fr")}.`,
      },
      {
        question: `Le renouvellement du W-8BEN est-il payant ?`,
        answer: `Non. Le formulaire est gratuit sur le site de l'IRS et sa remise à votre établissement ne donne lieu à aucune taxe américaine. Seule une aide extérieure, si vous choisissez d'y recourir, est payante.`,
      },
      {
        question: `Que se passe-t-il si je renouvelle seulement en janvier ${REVIEW_YEAR + 1} ?`,
        answer: `Le nouveau formulaire rétablit le taux de ${pct(usTreaty, "fr")} pour les versements postérieurs à sa prise en compte. Les dividendes payés entre le 1er janvier et cette date sont retenus à ${pct(us.statutoryRate, "fr")} ; leur régularisation dépend ensuite de votre établissement ou d'une réclamation auprès de l'IRS.`,
      },
      {
        question: `Mon numéro fiscal sur le formulaire le rend-il valable sans limite de durée ?`,
        answer: `Non. La réglementation américaine prévoit bien des cas de validité illimitée pour le statut d'étranger, mais elle en exclut la demande du taux conventionnel, qui expire au bout de trois années civiles. Le numéro fiscal, français ou américain, n'allonge pas ce délai.`,
      },
      {
        question: `Je n'ai que des ETF domiciliés en Irlande : suis-je concerné ?`,
        answer: `Pas pour ces ETF. Le W-8BEN porte sur les revenus de source américaine qui vous sont versés directement, comme les dividendes d'actions américaines détenues en direct. Pour un fonds domicilié en Irlande, la retenue américaine est supportée par le fonds, en amont, et votre formulaire personnel ne la modifie pas. Votre établissement peut toutefois vous demander un W-8BEN à jour pour maintenir l'accès aux valeurs américaines.`,
      },
    ],
  },
  { type: "h2", text: `Ce qu'il faut retenir avant le ${expiry(COHORT_YEAR, "fr")}` },
  {
    type: "p",
    text: `Un W-8BEN signé en ${COHORT_YEAR} expire le ${expiry(COHORT_YEAR, "fr")}, et le renouveler revient à signer un formulaire gratuit d'une page pour chaque établissement concerné. Ne rien faire coûte ${usd(gapPerBase, "fr")} par an pour ${usd(DIV_BASE, "fr")} de dividendes américains bruts, sans alerte, et le rattrapage a posteriori est incertain et long.`,
  },
  {
    type: "p",
    text: `La prochaine étape prend dix secondes : entrez votre date de signature dans le vérificateur ci-dessous pour connaître l'échéance exacte de chacun de vos formulaires. Si vous préférez ne pas gérer seul plusieurs comptes ou ne plus surveiller ces dates, notre [forfait W-8BEN](${href("fr", "serviceW8ben")}) (${eur(PRICING.fixedServices.w8ben, "fr")}, tarif indicatif de notre grille publiée) prépare et vérifie les formulaires, et l'[abonnement Suivi & Alertes](${href("fr", "serviceMonitoring")}) (${eur(PRICING.subscription.yearly, "fr")} par an et par portefeuille) suit les échéances. Dans le cas simple d'un seul compte, vous pouvez très bien le faire vous-même.`,
  },
  {
    type: "ul",
    items: [
      `**Sources officielles, consultées le 14 novembre 2026.**`,
      `IRS, [Instructions for Form W-8BEN](${IRS_INSTRUCTIONS_URL}) (rév. 10/2021), sections « Expiration of Form W-8BEN » et « Change in circumstances ».`,
      `IRS, [About Form W-8 BEN](${IRS_FORM_URL}) : révision en vigueur d'octobre 2021, aucun changement récent signalé.`,
      `IRS, [Instructions for the Requester of Forms W-8](${IRS_REQUESTER_URL}) (rév. 06/2022) : durée de validité et règles de présomption.`,
      `Treasury Regulations, [§ 1.1441-1(e)(4)(ii)](${REG_1441_URL}) (durée de validité, exclusion de la demande de convention) et [§ 1.1461-2(a)](${REG_1461_URL}) (régularisation d'un trop-prélevé).`,
    ],
  },
  {
    type: "cta",
    routeKey: "w8benChecker",
    label: `Vérifier la date d'expiration de mon W-8BEN`,
    note: `Gratuit, sans compte : la date exacte à partir de votre date de signature.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "callout",
    tone: "info",
    title: `Expiry date and what follows`,
    text: `A W-8BEN form signed in ${COHORT_YEAR} stops being valid on **${expiry(COHORT_YEAR, "en")}**, whatever the month it was signed. Without a new form, US withholding on your dividends goes back from ${pct(usTreaty, "en")} to ${pct(us.statutoryRate, "en")} from the first payment of ${REVIEW_YEAR + 1}: an extra ${usd(gapPerBase, "en")} per ${usd(DIV_BASE, "en")} of gross dividends. Renewal is free: a new signed W-8BEN handed to every institution holding your securities, before the end of December. Rule checked against the IRS instructions on 14 November 2026.`,
  },
  {
    type: "p",
    text: `The trap with this deadline is that it makes no noise. Nothing changes on your account on 1 January; only at the next dividend does the withholding line read ${pct(us.statutoryRate, "en")} instead of ${pct(usTreaty, "en")}, and many investors only notice a year later, when preparing their tax return. Take an illustrative case: Claire, a French tax resident, opened a brokerage account with a foreign broker in May ${COHORT_YEAR} and signed her W-8BEN during onboarding, never to think of it again. Her form belongs to the cohort that lapses on ${expiry(COHORT_YEAR, "en")}.`,
  },
  {
    type: "p",
    text: `The W-8BEN is the certificate by which a non-US individual states their status to the institution paying them US-source income, and claims the rate set by the tax treaty between their country and the United States. This article answers one question: what to do if yours dates from ${COHORT_YEAR}. It covers the expiry date by signature year, the cost of forgetting, the five renewal steps, and what remains possible once ${pct(us.statutoryRate, "en")} has been withheld.`,
  },
  {
    type: "callout",
    tone: "info",
    title: `What this article is not`,
    text: `General information about a US administrative rule, not a review of your file. It is written for individuals who are French tax residents and not US persons. If you hold US citizenship or a green card, or if the account belongs to a company, the W-8BEN is not your form.`,
  },
  { type: "h2", text: `When does a W-8BEN signed in ${COHORT_YEAR} expire?` },
  {
    type: "p",
    text: `A W-8BEN signed in ${COHORT_YEAR} expires on ${expiry(COHORT_YEAR, "en")}. [The official instructions for the form](${IRS_INSTRUCTIONS_URL}) (October 2021 revision, still current in November 2026) state that it stays in effect from the signature date until the last day of the third succeeding calendar year. That means ${VALIDITY_CALENDAR_YEARS} full calendar years after the signature year, not ${VALIDITY_CALENDAR_YEARS} years to the day: a form signed on 5 January ${COHORT_YEAR} and one signed on 20 December ${COHORT_YEAR} expire on the same day.`,
  },
  {
    type: "table",
    caption: `W-8BEN expiry date by signature year, as of 14 November 2026. Rule: last day of the third calendar year after signature (IRS Instructions for Form W-8BEN, Rev. 10/2021).`,
    headers: [`Signature year`, `Expires on`, `Status on 14 November 2026`],
    rows: expiryRows("en"),
  },
  {
    type: "p",
    text: `That date is a maximum. The form lapses earlier if a change in circumstances makes any statement on it incorrect: leaving France, a US address, becoming a US person. You then have ${CHANGE_NOTICE_DAYS} days to notify the institution and provide an updated form. One point is often missed: the date that matters is that of **each** form. If you hold US shares with two institutions, you signed two W-8BENs, possibly in two different years.`,
  },
  { type: "h2", text: `Is there an exception to the three-calendar-year rule?` },
  {
    type: "p",
    text: `Yes, but it does not protect the ${pct(usTreaty, "en")} rate. [US tax regulations](${REG_1441_URL}) (Treasury Regulations § 1.1441-1(e)(4)(ii)) provide that a W-8BEN supplied by an individual together with documentary evidence of foreign status, within ${CHANGE_NOTICE_DAYS} days of each other, remains valid indefinitely until a change in circumstances occurs, provided in particular that the institution holds no US address or US telephone number for that client. The text expressly excludes the part of the form that claims treaty benefits.`,
  },
  {
    type: "p",
    text: `For a French resident the consequence is simple. Foreign status may remain established indefinitely with some institutions, but the treaty claim (line 9 of the form) lapses after three calendar years in every case, and it is the treaty claim that brings withholding down from ${pct(us.statutoryRate, "en")} to ${pct(usTreaty, "en")}. Entering a tax number, French on line 6a or American on line 5, makes no difference: a tax number is not on the list of indefinite-validity cases.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `"My broker will warn me": not necessarily`,
    text: `None of the IRS texts we consulted requires the institution to alert you before the deadline. Some chase their clients weeks ahead, others do not, and a reminder email is easily missed. The only reliable date is the one you write down yourself.`,
  },
  { type: "h2", text: `What happens on 1 January ${REVIEW_YEAR + 1} if I do nothing?` },
  {
    type: "p",
    text: `Your institution no longer holds a valid certificate to apply the treaty, and withholding on your US dividends reverts to the default ${pct(us.statutoryRate, "en")}. [The instructions the IRS addresses to paying institutions](${IRS_REQUESTER_URL}) (June 2022 revision) are explicit: without a valid form, the payer applies presumption rules and the ${pct(us.statutoryRate, "en")} rate cannot be reduced.`,
  },
  {
    type: "p",
    text: `Your securities are neither sold nor frozen by this tax rule alone, and no penalty is added for a mere oversight. Each institution's own terms may provide for other consequences, such as a restriction on buying US securities: check its terms and conditions, not the IRS texts.`,
  },
  { type: "h2", text: `What does an expired W-8BEN cost on ${usd(DIV_BASE, "en")} of US dividends?` },
  {
    type: "p",
    text: `${usd(gapPerBase, "en")} a year per ${usd(DIV_BASE, "en")} of gross dividends: withholding rises from ${usd(withheldWith, "en")} to ${usd(withheldWithout, "en")}. For a portfolio paying quarterly, that is ${usd(gapPerQuarter, "en")} too much at each payment, starting with the first one of ${REVIEW_YEAR + 1}.`,
  },
  {
    type: "ledger-example",
    withheldLabel: `Withholding applied with an expired W-8BEN (${pct(us.statutoryRate, "en")})`,
    withheldAmount: usd(withheldWithout, "en"),
    owedLabel: `Withholding set by the treaty (${pct(usTreaty, "en")})`,
    owedAmount: usd(withheldWith, "en"),
    treatyRef: `France - United States tax treaty, dividends`,
    recoverLabel: `Over-withheld over the year`,
    recoverAmount: usd(gapPerBase, "en"),
    footnote: `Illustrative example: ${usd(DIV_BASE, "en")} of gross US dividends received over one year by a French tax resident, before French taxation and currency effects. Rates read from our country data, reviewed in June 2026.`,
  },
  {
    type: "table",
    caption: `Annual cost of an expired W-8BEN by amount of gross US dividends. Illustrative amounts, computed with the ${pct(usTreaty, "en")} and ${pct(us.statutoryRate, "en")} rates from our country data (reviewed in June 2026).`,
    headers: [
      `Gross US dividends per year`,
      `Withheld with a valid W-8BEN`,
      `Withheld with an expired W-8BEN`,
      `Over-withheld`,
    ],
    rows: costRows("en"),
  },
  {
    type: "p",
    text: `The excess is not offset on the French side. As a general rule, the French tax credit for foreign tax is capped at the treaty rate, ${pct(usTreaty, "en")} here: the ${pct(gapRate, "en")} withheld above it stays with you until it is claimed back in the United States. Repeated over several years the gap adds up, as shown in [our calculation of the cost of doing nothing](${articleHref("en", DOING_NOTHING_SLUG.en)}), which applies the same reasoning to a whole foreign-dividend portfolio.`,
  },
  { type: "h2", text: `How do you renew a W-8BEN before ${expiry(COHORT_YEAR, "en")}?` },
  {
    type: "p",
    text: `Renewing means signing a new W-8BEN and giving it to every institution holding your US securities: there is no extension procedure, and nothing is sent to the IRS. The form is free and is still the October 2021 revision ([official W-8BEN page on irs.gov](${IRS_FORM_URL})). The method takes five steps.`,
  },
  {
    type: "ol",
    items: [
      `**Find the signature date of each form.** One W-8BEN per institution: note the signature year for each, from your account documents or by asking client services. Our [W-8BEN checker](${href("en", "w8benChecker")}) then turns that date into the exact expiry date.`,
      `**Check that your circumstances have not changed.** Address, country of tax residence, citizenship: if any of these has moved since ${COHORT_YEAR}, the new form must reflect it. If you have become a US person, or the account is now in a company's name, first check [which of the three forms applies to you](${articleHref("en", WHICH_FORM_SLUG.en)}) before signing anything.`,
      `**Complete a fresh form rather than copying the old one blindly.** The two lines to check are 6a (your French tax number) and 9 ("France" as country of residence for treaty purposes). For each line and the US date-format mistakes, follow [our line-by-line tutorial](${articleHref("en", GUIDE_SLUG.en)}).`,
      `**Sign it and hand it in before the end of December, through the channel each institution provides.** Leave a margin: processing time depends on the institution and is not set by the IRS. Keep a dated copy of the form and proof that you submitted it.`,
      `**Check the first US dividend of ${REVIEW_YEAR + 1}.** The withholding line should read ${pct(usTreaty, "en")}. Then note the next deadline: a form signed in ${REVIEW_YEAR} expires on ${expiry(REVIEW_YEAR, "en")}.`,
    ],
  },
  {
    type: "callout",
    tone: "example",
    title: `Sign in December ${REVIEW_YEAR} or in January ${REVIEW_YEAR + 1}?`,
    text: `A form signed in December ${REVIEW_YEAR} is valid until ${expiry(REVIEW_YEAR, "en")}; signed in January ${REVIEW_YEAR + 1}, it would run until ${expiry(REVIEW_YEAR + 1, "en")}. Waiting for January therefore buys a year of validity, but any dividend paid between 1 January and the processing of the new form is withheld at ${pct(us.statutoryRate, "en")}. A single quarterly payment of ${usd(DIV_BASE / 4, "en")} in that gap costs ${usd(gapPerQuarter, "en")}, for a form that can be redone for free in minutes.`,
  },
  { type: "h2", text: `Can the ${pct(us.statutoryRate, "en")} withheld after expiry be recovered?` },
  {
    type: "p",
    text: `Sometimes, but it is neither automatic nor quick, and the new W-8BEN only works for the future. There are two routes.`,
  },
  {
    type: "ul",
    items: [
      `**Adjustment by the paying institution.** [US regulations](${REG_1461_URL}) (§ 1.1461-2) allow it to reimburse or set off over-withheld tax until the due date of Form 1042-S, which is 15 March of the following year. It is an option, not an obligation: many institutions do not offer it to individuals. It is worth asking in writing as soon as you spot the error.`,
      `**A claim with the US tax administration.** Otherwise the excess is claimed directly from the IRS, on Form ${us.refundForm.en}, within a window that is generally about ${us.sol.years} years (the exact computation depends on the return filing date). This route usually requires a US tax identifier (ITIN) and supporting documents, including a certificate of tax residence: [our article on the residence certificate and Form 5000](${articleHref("en", RESIDENCE_CERT_SLUG.en)}) explains how to obtain it from the French administration and why that step takes time.`,
    ],
  },
  {
    type: "p",
    text: `For a few dozen dollars, the second route often costs more effort than it returns, which is the case for renewing on time. Before any step, the [deadline calculator](${href("en", "solCalculator")}) tells you whether the period is still open. And if your statements already show ${pct(usTreaty, "en")} throughout, there is nothing to claim on the US side: [our article on cases with nothing to recover](${articleHref("en", NOTHING_TO_RECOVER_SLUG.en)}) details the situations where the treaty rate is already applied and a claim would be pointless.`,
  },
  { type: "h2", text: `Which mistakes should you avoid when renewing?` },
  {
    type: "ul",
    items: [
      `**Renewing with only one institution.** Each account keeper has its own form and its own date.`,
      `**Confusing three years with three calendar years.** A form signed in March ${COHORT_YEAR} does not expire in March ${REVIEW_YEAR} but on ${expiry(COHORT_YEAR, "en")}; conversely, a form signed in December ${COHORT_YEAR} is not valid until December ${REVIEW_YEAR + 1}.`,
      `**Leaving line 9 blank.** Without a country of residence for treaty purposes, the form establishes your foreign status but does not claim the ${pct(usTreaty, "en")} rate.`,
      `**Dating it the European way.** The form expects the month before the day (MM-DD-YYYY).`,
      `**Assuming the form works retroactively.** It applies to future payments; what was withheld at ${pct(us.statutoryRate, "en")} falls under the two routes above.`,
      `**Signing a W-8BEN when your situation has changed in kind.** US person or company account: another form applies, and the certification is signed under penalties of perjury.`,
    ],
  },
  { type: "h2", text: `Your questions about W-8BEN expiry at the end of ${REVIEW_YEAR}` },
  {
    type: "faq",
    items: [
      {
        question: `How do I find out which year I signed my W-8BEN?`,
        answer: `The form carries a signature date. With most institutions it was signed at account opening or with the first purchase of a US security; the date is usually in your account documents, and client services can confirm it. If in doubt, the rate on your last US dividend tells you the current state (${pct(usTreaty, "en")}: valid form; ${pct(us.statutoryRate, "en")}: missing or expired), but not the expiry date.`,
      },
      {
        question: `Will my broker warn me before it expires?`,
        answer: `Perhaps, but do not rely on it. None of the IRS texts we consulted requires an alert before the deadline, and practice varies from one institution to another. Write down ${expiry(COHORT_YEAR, "en")} yourself.`,
      },
      {
        question: `Can I renew my W-8BEN before it expires?`,
        answer: `Yes. A new form replaces the old one once processed, and its validity runs from its own signature year: signed in ${REVIEW_YEAR}, it expires on ${expiry(REVIEW_YEAR, "en")}.`,
      },
      {
        question: `Does renewing a W-8BEN cost anything?`,
        answer: `No. The form is free on the IRS website and handing it to your institution triggers no US charge. Only outside help, if you choose to use it, is paid for.`,
      },
      {
        question: `What if I only renew in January ${REVIEW_YEAR + 1}?`,
        answer: `The new form restores the ${pct(usTreaty, "en")} rate for payments made after it is processed. Dividends paid between 1 January and that date are withheld at ${pct(us.statutoryRate, "en")}; fixing them then depends on your institution or on a claim with the IRS.`,
      },
      {
        question: `Does putting my tax number on the form make it valid indefinitely?`,
        answer: `No. US regulations do provide for indefinite validity of foreign status in some cases, but they exclude the treaty claim, which lapses after three calendar years. A tax number, French or American, does not extend that period.`,
      },
      {
        question: `I only hold Irish-domiciled ETFs: does this concern me?`,
        answer: `Not for those ETFs. The W-8BEN covers US-source income paid to you directly, such as dividends on US shares you hold yourself. For a fund domiciled in Ireland, US withholding is borne by the fund, upstream, and your personal form does not change it. Your institution may still ask for an up-to-date W-8BEN to keep access to US securities.`,
      },
    ],
  },
  { type: "h2", text: `What to remember before ${expiry(COHORT_YEAR, "en")}` },
  {
    type: "p",
    text: `A W-8BEN signed in ${COHORT_YEAR} expires on ${expiry(COHORT_YEAR, "en")}, and renewing it means signing a free one-page form for each institution concerned. Doing nothing costs ${usd(gapPerBase, "en")} a year per ${usd(DIV_BASE, "en")} of gross US dividends, with no warning, and fixing it afterwards is slow and uncertain.`,
  },
  {
    type: "p",
    text: `The next step takes ten seconds: enter your signature date in the checker below to get the exact deadline for each of your forms. If you would rather not handle several accounts alone or keep watching these dates, our [W-8BEN fixed-fee service](${href("en", "serviceW8ben")}) (${eur(PRICING.fixedServices.w8ben, "en")}, indicative price from our published grid) prepares and checks the forms, and the [Monitoring & Alerts subscription](${href("en", "serviceMonitoring")}) (${eur(PRICING.subscription.yearly, "en")} per year, per portfolio) tracks the deadlines. In the simple single-account case, you can perfectly well do it yourself.`,
  },
  {
    type: "ul",
    items: [
      `**Official sources, consulted on 14 November 2026.**`,
      `IRS, [Instructions for Form W-8BEN](${IRS_INSTRUCTIONS_URL}) (Rev. 10/2021), sections "Expiration of Form W-8BEN" and "Change in circumstances".`,
      `IRS, [About Form W-8 BEN](${IRS_FORM_URL}): current revision October 2021, no recent developments listed.`,
      `IRS, [Instructions for the Requester of Forms W-8](${IRS_REQUESTER_URL}) (Rev. 06/2022): period of validity and presumption rules.`,
      `Treasury Regulations, [§ 1.1441-1(e)(4)(ii)](${REG_1441_URL}) (period of validity, treaty claim excluded) and [§ 1.1461-2(a)](${REG_1461_URL}) (adjustment of over-withholding).`,
    ],
  },
  {
    type: "cta",
    routeKey: "w8benChecker",
    label: `Check my W-8BEN expiry date`,
    note: `Free, no account: the exact date from your signature date.`,
  },
];

export const w8ben2023ExpiryRenewal: Article = {
  id: "w8ben-2023-expiry-renewal",
  slug: {
    fr: "w-8ben-signe-en-2023-expire-31-decembre-2026",
    en: "w-8ben-signed-2023-expires-31-december-2026",
  },
  category: "problems",
  title: {
    fr: `W-8BEN signé en 2023 : il expire le 31 décembre 2026`,
    en: `W-8BEN signed in 2023: it expires on 31 December 2026`,
  },
  description: {
    fr: `Un W-8BEN signé en 2023 expire le 31 décembre 2026. Dates par année de signature, coût de l'oubli sur 1 000 $ de dividendes, renouvellement en 5 étapes.`,
    en: `A W-8BEN signed in 2023 expires on 31 December 2026. Expiry dates by signature year, the cost of forgetting on $1,000 of dividends, renewal in 5 steps.`,
  },
  updated: REVIEW_DATE,
  readingMinutes: 11,
  content: { fr: frContent, en: enContent },
  relatedCountries: ["US"],
};
