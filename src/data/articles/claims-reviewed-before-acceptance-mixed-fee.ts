import { articleHref, href } from "@/lib/routes";
import type { Article, ArticleBlock } from "./types";

/**
 * COST — why some files are reviewed before acceptance, and what a mixed fee
 * (part upfront, rest on success) means. Deliberately contains NO figure, NO
 * percentage and NO price: the rate lives on the pricing page, which another
 * workstream maintains. All links go through routes.ts helpers.
 */

const REVIEW_DATE = "2026-11-29";

const SLUG = {
  cost: { fr: "combien-coute-recuperation-withholding-tax", en: "cost-of-withholding-tax-recovery" },
  hidden: { fr: "pourquoi-les-prestataires-cachent-leurs-tarifs", en: "why-providers-hide-their-pricing" },
  company: {
    fr: "societe-recuperer-retenue-a-la-source-dividendes",
    en: "company-reclaiming-withholding-tax-on-dividends",
  },
  reject: { fr: "7-raisons-rejet-demande-remboursement", en: "7-reasons-withholding-refund-claims-get-rejected" },
} as const;

const frContent: ArticleBlock[] = [
  {
    type: "p",
    text: `Pour un dossier de récupération ordinaire (un particulier, un compte-titres, des dividendes de quelques pays), le travail est connu et le risque de refus se mesure vite. Pour une société, une structure ou un dossier à plusieurs pays et plusieurs années, ce n'est pas le cas : avant de dire oui, il faut étudier le dossier. Et la rémunération peut alors être mixte : une part demandée en amont, le reste seulement au succès. Cet article explique pourquoi, ce que cela change pour vous, et les questions à poser avant de signer, chez nous comme ailleurs. Il ne donne ni pourcentage ni prix : ils sont sur [la page tarifs](${href("fr", "pricing")}).`,
  },
  { type: "h2", text: `Pourquoi certains dossiers sont étudiés avant d'être acceptés` },
  {
    type: "p",
    text: `Un dossier au succès pur suppose que celui qui le prend en charge accepte de travailler sans être payé s'il n'aboutit pas. Il a donc besoin de savoir, avant, s'il a des chances d'aboutir. Pour un dossier standard, le [simulateur](${href("fr", "simulator")}) et la grille publique suffisent. Pour un dossier complexe, plusieurs choses doivent être regardées d'abord :`,
  },
  {
    type: "ul",
    items: [
      `**Qui est le bénéficiaire réel des dividendes**, notamment pour une société ou une structure : l'administration allemande, par exemple, examine le lien entre le revenu et l'activité propre de la société (voir [l'article sur les sociétés](${articleHref("fr", SLUG.company.fr)})).`,
      `**Les justificatifs existent-ils ?** Une attestation de résidence qui couvre la bonne date, une preuve de retenue émise par un établissement payeur reconnu : sans eux, la demande n'ira pas loin (voir [les motifs de rejet](${articleHref("fr", SLUG.reject.fr)})).`,
      `**Les délais** : chaque année de dividendes a sa propre échéance, certaines proches.`,
      `**Les pays et les procédures** : certains se déposent en ligne, d'autres exigent un représentant habilité par le droit local. Nos statuts de représentation sont à compléter [… À COMPLÉTER] et nous ne disons pas pouvoir représenter un contribuable dans un pays donné sans l'indiquer.`,
      `**Le temps probable** : certaines administrations annoncent des délais de traitement très longs ; un dossier peut être juste, sans que le jeu en vaille la peine.`,
    ],
  },
  {
    type: "p",
    text: `Cette étude répond à une question : acceptons-nous le dossier, et dans quel mode de rémunération ? La réponse peut aussi être « non », ou « pas dans cette structure » : nous préférons vous le dire avant qu'un mandat soit signé.`,
  },
  { type: "h2", text: `Ce que veut dire une rémunération mixte` },
  {
    type: "p",
    text: `Une rémunération mixte combine deux parts. L'une est demandée en amont, pour couvrir l'étude et la préparation du dossier. L'autre n'est due qu'en cas de succès, sur le montant effectivement récupéré. Comparée à un contrat au succès pur, la différence est simple : **une partie du risque d'échec est supportée par vous**, puisque la part en amont est due même si rien n'est récupéré, sauf dispositions contraires du contrat.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `Ce que cela change concrètement`,
    text: `Avec un contrat au succès pur, vous ne payez rien si rien n'est récupéré. Avec une rémunération mixte, la part en amont est engagée avant le résultat. C'est la raison pour laquelle le mode doit être écrit clairement, dossier par dossier, avant toute signature, et pas deviné.`,
  },
  { type: "h2", text: `Pourquoi une part en amont peut se justifier, et ses limites` },
  {
    type: "p",
    text: `Pour le prestataire, l'étude d'un dossier complexe est un travail réel, effectué avant tout recouvrement : analyse de structure, vérification des pièces, échanges avec les administrations. Facturer cette part permet d'accepter des dossiers qu'un contrat purement au succès ferait refuser. Pour vous, la limite est évidente : vous payez avant de savoir. Une part en amont n'est donc raisonnable que si elle est proportionnée, et si les conditions sont transparentes, c'est-à-dire écrites et comparables.`,
  },
  { type: "h2", text: `Les questions à poser avant de signer, chez nous comme ailleurs` },
  {
    type: "ol",
    items: [
      `**Quelle part est demandée en amont, et à quoi correspond-elle exactement** (étude, préparation, dépôt) ?`,
      `**Est-elle déduite de la commission finale** en cas de succès, ou s'y ajoute-t-elle ?`,
      `**Que devient-elle si le dossier est refusé** après acceptation, ou si l'administration ne répond jamais ?`,
      `**Que se passe-t-il si vous renoncez** ou si le dossier est refusé à l'étude ?`,
      `**Quels frais de tiers** (attestations, justificatifs du courtier) s'ajoutent, et sont-ils refacturés à prix coûtant, justificatifs à l'appui ?`,
      `**Qui dépose** : vous, ou un représentant habilité dans le pays concerné ?`,
      `**Le mode de rémunération est-il écrit par dossier**, et non seulement dans une brochure ?`,
    ],
  },
  {
    type: "p",
    text: `Les réponses sont attendues sur la [page tarifs](${href("fr", "pricing")}) et dans la page [comment nous sommes payés](${href("fr", "howWeGetPaid")}). Si l'une d'elles n'y figure pas à la date où vous lisez, ne la supposez pas : demandez-la par écrit. Sur la logique d'ensemble des prix publiés, voir [pourquoi certains prestataires cachent leurs tarifs](${articleHref("fr", SLUG.hidden.fr)}) et [le coût complet d'une récupération](${articleHref("fr", SLUG.cost.fr)}).`,
  },
  { type: "h2", text: `Questions fréquentes` },
  {
    type: "faq",
    items: [
      {
        question: `Mon dossier sera-t-il forcément étudié avant d'être accepté ?`,
        answer: `Pas nécessairement. Les dossiers standards peuvent passer par le simulateur et la grille publique. Les dossiers de sociétés, de structures ou à plusieurs pays et années sont ceux qui appellent une étude préalable.`,
      },
      {
        question: `Une rémunération mixte est-elle plus chère qu'un contrat au succès ?`,
        answer: `On ne peut pas répondre sans les conditions : cela dépend de la part en amont, de la commission au succès et de la façon dont elles s'articulent. Comparez les deux montants totaux sur un cas chiffré, par écrit.`,
      },
      {
        question: `La part en amont est-elle remboursée en cas d'échec ?`,
        answer: `C'est exactement une question à poser et à obtenir par écrit avant de signer. Cet article ne la tranche pas : la réponse figure, ou doit figurer, sur la page tarifs et dans le contrat.`,
      },
      {
        question: `Puis-je refuser le mode mixte ?`,
        answer: `Vous pouvez toujours refuser un mandat, ou déposer vous-même si le pays le permet. Voir l'article sur le choix entre faire soi-même et déléguer.`,
      },
    ],
  },
  {
    type: "cta",
    routeKey: "pricing",
    label: `Consulter la page tarifs`,
    note: `Le mode de rémunération applicable à chaque type de dossier y est précisé.`,
  },
];

const enContent: ArticleBlock[] = [
  {
    type: "p",
    text: `For an ordinary recovery file (one individual, one securities account, dividends from a few countries) the work is well known and the risk of refusal can be gauged quickly. For a company, a structure, or a file spanning several countries and years, it cannot: before saying yes, the file has to be studied. And the fee can then be mixed: a part asked upfront, the rest only on success. This article explains why, what it changes for you, and which questions to ask before signing, with us or anyone else. It gives no percentage and no price: those are on [the pricing page](${href("en", "pricing")}).`,
  },
  { type: "h2", text: `Why some files are studied before being accepted` },
  {
    type: "p",
    text: `A pure success-fee file means the provider agrees to work unpaid if it fails. It therefore needs to know, beforehand, whether it has a chance of succeeding. For a standard file, the [simulator](${href("en", "simulator")}) and the public grid are enough. For a complex file, several things must be looked at first:`,
  },
  {
    type: "ul",
    items: [
      `**Who is the beneficial owner of the dividends**, especially for a company or a structure: the German tax office, for instance, examines the link between the income and the company's own activity (see [the article on companies](${articleHref("en", SLUG.company.en)})).`,
      `**Does the evidence exist?** A residence certificate covering the right date, proof of withholding issued by a recognised paying agent: without them the claim will not get far (see [rejection reasons](${articleHref("en", SLUG.reject.en)})).`,
      `**Deadlines**: each year of dividends has its own deadline, some close.`,
      `**Countries and procedures**: some can be filed online, others require a representative authorised under local law. Our representation status is still to be completed [… À COMPLÉTER], and we do not claim to be able to represent a taxpayer in any given country without saying so.`,
      `**Likely duration**: some administrations announce very long processing times; a file can be sound without being worth the wait.`,
    ],
  },
  {
    type: "p",
    text: `That study answers one question: do we accept the file, and under which fee mode? The answer can also be "no", or "not in this structure": we would rather tell you before a mandate is signed.`,
  },
  { type: "h2", text: `What a mixed fee means` },
  {
    type: "p",
    text: `A mixed fee combines two parts. One is asked upfront, to cover the study and preparation of the file. The other is due only on success, on the amount actually recovered. Compared with a pure success-fee contract the difference is simple: **part of the risk of failure is borne by you**, since the upfront part is due even if nothing is recovered, unless the contract says otherwise.`,
  },
  {
    type: "callout",
    tone: "warning",
    title: `What this changes in practice`,
    text: `With a pure success-fee contract you pay nothing if nothing is recovered. With a mixed fee, the upfront part is committed before the result. That is why the mode must be written clearly, file by file, before any signature, and not guessed.`,
  },
  { type: "h2", text: `Why an upfront part can be justified, and its limits` },
  {
    type: "p",
    text: `For the provider, studying a complex file is real work done before any recovery: structure analysis, checking documents, exchanges with tax offices. Charging for that part allows accepting files that a pure success contract would have to refuse. For you, the limit is obvious: you pay before you know. An upfront part is therefore only reasonable if it is proportionate and the terms are transparent, meaning written and comparable.`,
  },
  { type: "h2", text: `Questions to ask before signing, with us or anyone else` },
  {
    type: "ol",
    items: [
      `**What part is asked upfront, and what exactly does it cover** (study, preparation, filing)?`,
      `**Is it deducted from the final fee** on success, or added to it?`,
      `**What happens to it if the claim is refused** after acceptance, or if the tax office never replies?`,
      `**What happens if you withdraw**, or if the file is declined at the study stage?`,
      `**What third-party costs** (certificates, broker vouchers) are added, and are they passed on at cost with receipts?`,
      `**Who files**: you, or a representative authorised in the country concerned?`,
      `**Is the fee mode written per file**, and not only in a brochure?`,
    ],
  },
  {
    type: "p",
    text: `The answers are expected on the [pricing page](${href("en", "pricing")}) and on [how we get paid](${href("en", "howWeGetPaid")}). If one of them is missing on the date you read it, do not assume it: ask in writing. For the overall logic of published prices, see [why some providers hide their pricing](${articleHref("en", SLUG.hidden.en)}) and [the full cost of a recovery](${articleHref("en", SLUG.cost.en)}).`,
  },
  { type: "h2", text: `Frequently asked questions` },
  {
    type: "faq",
    items: [
      {
        question: `Will my file necessarily be studied before acceptance?`,
        answer: `Not necessarily. Standard files can go through the simulator and the public grid. Files for companies, structures, or several countries and years are the ones that call for a prior study.`,
      },
      {
        question: `Is a mixed fee more expensive than a success fee?`,
        answer: `It cannot be answered without the terms: it depends on the upfront part, the success commission and how they fit together. Compare the two total amounts on a worked case, in writing.`,
      },
      {
        question: `Is the upfront part refunded if the claim fails?`,
        answer: `That is exactly a question to ask and get in writing before signing. This article does not settle it: the answer is, or should be, on the pricing page and in the contract.`,
      },
      {
        question: `Can I decline the mixed mode?`,
        answer: `You can always decline a mandate, or file yourself where the country allows it. See the article on choosing between doing it yourself and delegating.`,
      },
    ],
  },
  {
    type: "cta",
    routeKey: "pricing",
    label: `See the pricing page`,
    note: `The fee mode that applies to each type of file is set out there.`,
  },
];

export const claimsReviewedBeforeAcceptanceMixedFee: Article = {
  id: "claims-reviewed-before-acceptance-mixed-fee",
  slug: {
    fr: "dossiers-etudies-avant-acceptation-remuneration-mixte",
    en: "claims-reviewed-before-acceptance-mixed-fee",
  },
  category: "cost",
  title: {
    fr: "Pourquoi certains dossiers sont étudiés avant d'être acceptés, et ce que veut dire une rémunération mixte",
    en: "Why some claims are reviewed before acceptance, and what a mixed fee means",
  },
  description: {
    fr: "Dossiers de sociétés, de structures ou multi-pays : pourquoi une étude préalable, ce que change une part demandée en amont et le reste au succès, et les questions à poser avant de signer.",
    en: "Company, structure or multi-country files: why a prior study, what an upfront part plus a success part changes, and the questions to ask before signing.",
  },
  updated: REVIEW_DATE,
  readingMinutes: 6,
  content: { fr: frContent, en: enContent },
};
