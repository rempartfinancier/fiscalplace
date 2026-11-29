import Link from "next/link";
import type { Locale, Localized } from "@/lib/i18n";
import { formatCurrency, formatPercent } from "@/lib/i18n";
import type { PageMeta } from "@/lib/page-registry";
import { href } from "@/lib/routes";
import {
  PRICING,
  SPECIFIC_CASE_EXAMPLE_ESTIMATE,
  computeUpfront,
  settleHybridCommission,
} from "@/config/pricing";
import {
  Container,
  ButtonLink,
  Card,
  Badge,
  StatTile,
  SectionHeading,
  TrustLine,
} from "@/components/ui/primitives";
import { LedgerLine, DoubleRule } from "@/components/ui/ledger";
import { FAQAccordion, type FAQItem } from "@/components/ui/FAQAccordion";
import { SpecificCaseForm } from "@/components/site/SpecificCaseForm";

/**
 * "Specific cases" page — the hybrid model (upfront share of the commission +
 * success-based balance) for claims that cannot follow the standard route.
 *
 * Every figure comes from @/config/pricing (PRICING.upfrontShare,
 * computeUpfront, settleHybridCommission). Points that are not decided yet are
 * shown as `[… À COMPLÉTER]` placeholders — never as an invented rule. See
 * CHANGELOG §18 and docs/MISE-EN-PRODUCTION.md.
 */

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

interface Vars {
  share: string;
  rest: string;
  estimated: string;
  commission: string;
  upfront: string;
  balance: string;
  threshold: string;
}

interface SpecificCopy {
  metaTitle: string;
  metaDescription: string;
  hero: {
    kicker: string;
    h1: string;
    sub: (v: Vars) => string;
    cta: string;
    trust: string;
    tileUpfront: string;
    tileBalance: string;
    tileExtra: string;
  };
  who: {
    kicker: string;
    title: string;
    lede: string;
    cards: { title: string; body: string }[];
    criteriaBadge: string;
    criteriaIntro: string;
    criteriaPlaceholder: string;
    criteriaOutro: string;
    notForBadge: string;
    notForTitle: string;
    notForBody: string;
    notForLink: string;
  };
  study: {
    kicker: string;
    title: string;
    lede: string;
    steps: (v: Vars) => { title: string; body: string }[];
    exampleTag: (estimated: string) => string;
    scope: string;
  };
  covers: {
    kicker: string;
    title: string;
    lede: string;
    isLabel: string;
    isItems: (v: Vars) => string[];
    isNotLabel: string;
    isNotItems: string[];
  };
  example: {
    kicker: string;
    title: string;
    lede: (estimated: string) => string;
    quoteTitle: string;
    estimated: string;
    tierLine: (from: string, to: string, rate: string) => string;
    commission: string;
    upfront: (share: string) => string;
    balance: string;
    tableCaption: string;
    colLine: string;
    scenarios: [string, string, string];
    rowRecovered: string;
    rowFinal: string;
    rowUpfront: string;
    rowBalance: string;
    rowTotal: string;
    rowNet: string;
    failurePlaceholder: string;
    note: string;
  };
  limits: {
    kicker: string;
    title: string;
    lede: string;
    pendingBadge: string;
    items: { title: string; body: string; placeholder?: string }[];
  };
  alternative: {
    kicker: string;
    title: string;
    body: string[];
  };
  faq: { kicker: string; title: string; items: (v: Vars) => FAQItem[] };
  form: { kicker: string; title: string; lede: string };
  closing: {
    kicker: string;
    title: string;
    body: (v: Vars) => string[];
    pricingLink: string;
    paidLink: string;
    termsLink: string;
  };
}

const copy: Localized<SpecificCopy> = {
  fr: {
    metaTitle: "Dossiers spécifiques : sociétés, structures, cas hors parcours standard",
    metaDescription:
      "Société, holding ou situation hors parcours standard : étude préalable, précompte de commission, solde dû au succès. Le déroulé, le coût chiffré et les limites, avant de nous écrire.",
    hero: {
      kicker: "Dossiers spécifiques",
      h1: "Sociétés, structures, cas hors parcours standard : notre façon de travailler, et ce qu'elle coûte.",
      sub: (v) =>
        `Certains dossiers doivent être étudiés avant de pouvoir être déposés. Pour ceux-là, nous demandons un précompte de commission : ${v.share} de la commission estimée, versés avant le début du travail et déduits de la commission finale. Le reste de la commission n'est dû qu'au succès. Les dossiers standard ne changent pas : rien n'y est demandé d'avance.`,
      cta: "Décrire mon dossier",
      trust: "Aucun paiement sans devis accepté · Tarifs publics · FR / EN",
      tileUpfront: "de la commission estimée, demandés avant le début du travail",
      tileBalance: "de la commission estimée, dus seulement si l'argent revient",
      tileExtra: "dû tant que vous n'avez pas accepté un devis écrit",
    },
    who: {
      kicker: "Pour qui",
      title: "À qui cette page s'adresse-t-elle ?",
      lede: "Aux détenteurs dont le dossier ne peut pas suivre notre parcours standard tel quel. Le point commun de ces dossiers : il faut un travail préalable, sur pièces, avant de savoir si une demande de remboursement peut être déposée, et auprès de quelle administration.",
      cards: [
        {
          title: "Les titres sont détenus par une société",
          body: "Quand le bénéficiaire des dividendes est une société, son droit au taux réduit de la convention se démontre : résidence fiscale, qualité de bénéficiaire effectif, pièces exigées par l'administration du pays source. Ces points se vérifient sur documents, avant tout dépôt.",
        },
        {
          title: "Une structure s'intercale entre vous et les titres",
          body: "Holding, société de personnes, structure patrimoniale : il faut d'abord établir qui peut demander le remboursement, la structure ou ceux qui la détiennent. La réponse varie d'un pays source à l'autre.",
        },
        {
          title: "Votre situation sort du parcours standard",
          body: "Notre parcours standard repose sur des cas que nous savons traiter de bout en bout sans étude particulière. Si le vôtre n'y entre pas, nous préférons l'étudier sérieusement plutôt que de le forcer dans un moule qui ne lui convient pas.",
        },
      ],
      criteriaBadge: "Qualification",
      criteriaIntro:
        "C'est nous qui vous indiquons, par écrit et avant tout paiement, si votre dossier relève du parcours standard ou d'un dossier spécifique. Critères retenus :",
      criteriaPlaceholder: "[CRITÈRES EXACTS D'UN DOSSIER SPÉCIFIQUE À COMPLÉTER]",
      criteriaOutro:
        "Tant que vous n'avez pas accepté un devis, vous ne devez rien et rien ne vous engage.",
      notForBadge: "Parcours standard",
      notForTitle: "Dans quels cas cette page ne vous concerne-t-elle pas ?",
      notForBody:
        "Si vous êtes un particulier et que vous détenez vos actions en direct chez un courtier, vous relevez en principe du parcours standard : aucune somme à avancer, commission due uniquement sur ce qui est récupéré. Commencez par le simulateur, il vous donne un chiffre en deux minutes.",
      notForLink: "Ouvrir le simulateur",
    },
    study: {
      kicker: "Déroulé",
      title: "Comment se déroule l'étude préalable ?",
      lede: "En six étapes. Les deux premières ne vous coûtent rien ; le précompte n'intervient qu'à la troisième, une fois le devis accepté.",
      steps: (v) => [
        {
          title: "Vous décrivez votre situation",
          body: "Le formulaire en bas de page suffit : qui détient les titres, depuis quel pays, sur quels pays sources, pour quels ordres de grandeur. Aucun document n'est demandé à ce stade.",
        },
        {
          title: "Nous vous répondons par écrit",
          body: "Trois réponses sont possibles. Votre dossier relève du parcours standard, et rien n'est à avancer. Il s'agit d'un dossier spécifique, et nous vous adressons un devis. Ou nous ne sommes pas en mesure de le traiter, et nous vous le disons.",
        },
        {
          title: "Vous acceptez le devis et versez le précompte",
          body: `Le devis indique le montant récupérable estimé, la commission estimée selon la grille publique et le précompte, soit ${v.share} de cette commission. Le travail commence après son règlement.`,
        },
        {
          title: "Nous menons l'étude préalable",
          body: "Elle se fait sur pièces : documents de la société ou de la structure, attestations de résidence fiscale, relevés du dépositaire. Elle sert à réunir et à vérifier ce que l'administration du pays source exige pour instruire la demande : qui la présente, sur quel formulaire, avec quelles pièces.",
        },
        {
          title: "Nous déposons et suivons la demande",
          body: "Formulaires, dépôt, relances, réponses aux demandes de pièces : le suivi est le même que pour un dossier standard.",
        },
        {
          title: "Le remboursement arrive, nous facturons le solde",
          body: "La commission finale est calculée avec la grille publique sur le montant effectivement récupéré. Le précompte déjà versé en est déduit ; vous ne réglez que la différence.",
        },
      ],
      exampleTag: (estimated) => `Exemple : ${estimated} estimés`,
      scope:
        "L'étude préalable sert à monter votre dossier de remboursement. Elle ne constitue pas un conseil fiscal personnalisé : pour l'organisation d'ensemble de votre société ou de votre patrimoine, l'interlocuteur reste votre avocat fiscaliste ou votre expert-comptable.",
    },
    covers: {
      kicker: "Précompte",
      title: "Que couvre le précompte de commission ?",
      lede: "Le travail qui précède le dépôt. Sur un dossier standard, ce travail est assez court pour que nous en supportions seuls le risque. Sur un dossier spécifique, il représente une analyse importante, menée avant même de savoir si la demande est recevable : le précompte en finance une partie.",
      isLabel: "Ce qu'il est",
      isItems: (v) => [
        `Une avance sur notre commission : ${v.share} de la commission estimée, calculée avec la grille publique.`,
        "Une somme déduite de la commission finale, et non ajoutée à celle-ci.",
        "Un montant écrit dans le devis, que vous connaissez avant de vous engager.",
      ],
      isNotLabel: "Ce qu'il n'est pas",
      isNotItems: [
        "Un supplément : dès que la commission finale atteint le montant du précompte, le total payé est celui de la grille publique.",
        "Le prix d'une consultation fiscale ou d'un avis écrit sur votre situation.",
        "Une garantie de résultat : la décision appartient à l'administration étrangère.",
        "Une provision pour débours : traductions certifiées, apostilles et autres frais de tiers restent refacturés à prix coûtant, à part.",
      ],
    },
    example: {
      kicker: "Exemple chiffré",
      title: "Combien coûte un dossier spécifique ?",
      lede: (estimated) =>
        `Prenons un dossier dont le montant récupérable est estimé à ${estimated} à l'ouverture. Les chiffres ci-dessous sortent de la même fonction de calcul que la grille publique : rien n'est arrondi à notre avantage.`,
      quoteTitle: "Ce que dit le devis",
      estimated: "Montant récupérable estimé",
      tierLine: (from, to, rate) => `Tranche ${from} → ${to} × ${rate}`,
      commission: "Commission estimée (grille publique)",
      upfront: (share) => `Précompte : ${share} de la commission estimée`,
      balance: "Solde, dû seulement au succès",
      tableCaption: "Règlement final d'un dossier spécifique selon l'issue de la demande",
      colLine: "Ligne",
      scenarios: [
        "L'administration rembourse le montant estimé",
        "Elle rembourse moins que prévu",
        "Elle ne rembourse rien",
      ],
      rowRecovered: "Montant remboursé",
      rowFinal: "Commission finale (grille publique)",
      rowUpfront: "Précompte versé à l'acceptation du devis",
      rowBalance: "Solde facturé après remboursement",
      rowTotal: "Total versé à FiscalPlace",
      rowNet: "Net pour vous",
      failurePlaceholder: "[SORT DU PRÉCOMPTE EN CAS D'ÉCHEC À COMPLÉTER]",
      note: "Exemple illustratif, hors débours et hors taxes éventuelles. Le montant estimé est une hypothèse de travail, pas une promesse de remboursement.",
    },
    limits: {
      kicker: "Limites",
      title: "Quelles sont les limites à connaître avant de nous écrire ?",
      lede: "Avec un précompte, vous versez une somme avant de connaître l'issue de la demande. Mieux vaut en lire les limites ici que les découvrir dans un devis.",
      pendingBadge: "Règle applicable",
      items: [
        {
          title: "L'étude peut conclure qu'il n'y a rien à déposer",
          body: "C'est même l'une de ses raisons d'être : mieux vaut le savoir avant de mobiliser une administration étrangère pendant des mois. Dans ce cas, aucun solde n'est dû.",
          placeholder:
            "[SORT DU PRÉCOMPTE SI L'ÉTUDE CONCLUT QUE LA DEMANDE N'EST PAS RECEVABLE À COMPLÉTER]",
        },
        {
          title: "Un rejet reste possible après le dépôt",
          body: "L'administration étrangère décide seule. Si elle rejette définitivement la demande, le solde de la commission n'est pas dû.",
          placeholder: "[SORT DU PRÉCOMPTE EN CAS DE REJET DÉFINITIF À COMPLÉTER]",
        },
        {
          title: "Le montant estimé n'est pas le montant obtenu",
          body: "Le précompte est calculé sur une estimation ; la commission finale, sur ce qui est réellement remboursé. Si la commission finale dépasse le précompte, celui-ci est déduit en totalité.",
          placeholder:
            "[SORT DE L'EXCÉDENT SI LA COMMISSION FINALE EST INFÉRIEURE AU PRÉCOMPTE VERSÉ À COMPLÉTER]",
        },
        {
          title: "Comment se règle le précompte ?",
          body: "Le précompte se règle à l'acceptation du devis, avant le début de l'étude.",
          placeholder:
            "[MODE DE RÈGLEMENT, RÉGIME DE TVA ET CONDITIONS DE RÉTRACTATION DU PRÉCOMPTE À COMPLÉTER]",
        },
        {
          title: "Le précompte ne raccourcit pas les délais",
          body: "Une société ou une structure appelle souvent davantage de pièces qu'un particulier, et certaines administrations mettent plus de douze mois à répondre. Le précompte finance l'étude ; il n'accélère pas l'instruction.",
        },
      ],
    },
    alternative: {
      kicker: "Autre voie",
      title: "Pouvez-vous vous passer de nous ?",
      body: [
        "Oui, dans bien des cas. Les formulaires de remboursement sont publics, et une société qui dispose d'un service fiscal ou d'un expert-comptable habitué aux conventions peut déposer elle-même sa demande. Elle ne paiera alors ni précompte ni commission.",
        "Nous sommes utiles quand ce travail n'a pas sa place chez vous : plusieurs pays sources, des pièces à réunir auprès de plusieurs dépositaires, des relances à tenir sur plus d'un an. Si votre question porte sur la fiscalité d'ensemble de votre structure plutôt que sur un remboursement précis, adressez-vous d'abord à un avocat fiscaliste.",
      ],
    },
    faq: {
      kicker: "FAQ",
      title: "Vos questions sur les dossiers spécifiques",
      items: (v) => [
        {
          question:
            "Pourquoi demander un précompte alors que vos dossiers standard sont payés uniquement au succès ?",
          answer:
            "Parce que le travail n'est pas le même. Un dossier standard se prépare vite, et nous en supportons seuls le risque. Un dossier spécifique demande une étude sur pièces avant même de savoir si une demande est recevable. Le précompte finance une partie de cette étude ; il ne s'ajoute pas à la commission, il en est déduit.",
        },
        {
          question: "Combien coûte un dossier spécifique au total ?",
          answer: `Dès que la commission finale atteint le montant du précompte, le même prix qu'un dossier standard : la commission de la grille publique, calculée sur le montant effectivement récupéré. Ce qui change, c'est le moment du paiement. Pour ${v.estimated} estimés, la commission estimée est de ${v.commission} : ${v.upfront} sont versés à l'acceptation du devis, et le solde n'est dû qu'après le remboursement. Au-delà de ${v.threshold} récupérés, la commission est fixée par devis, et le précompte représente la même part de cette commission. Si la récupération est faible au point que la commission finale passe sous le précompte : [SORT DE L'EXCÉDENT SI LA COMMISSION FINALE EST INFÉRIEURE AU PRÉCOMPTE VERSÉ À COMPLÉTER]`,
        },
        {
          question: "Le précompte est-il remboursé si la demande échoue ?",
          answer: `[SORT DU PRÉCOMPTE EN CAS D'ÉCHEC À COMPLÉTER] Ce qui est acquis : le solde, c'est-à-dire la commission finale moins le précompte, n'est dû qu'en cas de remboursement, et la règle applicable au précompte figure dans le devis que vous acceptez avant tout paiement.`,
        },
        {
          question: "Comment savoir si mon dossier est standard ou spécifique ?",
          answer:
            "Décrivez-le dans le formulaire de cette page : nous vous répondons par écrit. Si vous êtes un particulier qui détient ses actions en direct, le simulateur suffit le plus souvent pour démarrer, sans rien avancer.",
        },
        {
          question: "Faut-il verser le précompte pour savoir si ma demande est recevable ?",
          answer:
            "Notre première réponse, fondée sur ce que vous écrivez dans le formulaire, ne vous coûte rien. Elle vous dit si le dossier mérite une étude, pas si la demande sera recevable : cela, seule l'étude sur pièces peut l'établir, et elle commence après le règlement du précompte.",
        },
        {
          question: "Les débours sont-ils compris dans le précompte ?",
          answer:
            "Non. Le précompte est une avance sur notre commission. Les frais facturés par des tiers, comme une traduction certifiée ou une apostille, restent refacturés à prix coûtant, sur justificatif, et vous sont annoncés avant d'être engagés.",
        },
      ],
    },
    form: {
      kicker: "Qualification",
      title: "Décrivez votre dossier",
      lede: "Quelques lignes suffisent pour une première réponse. Ce formulaire n'ouvre pas de dossier et ne déclenche aucun paiement.",
    },
    closing: {
      kicker: "À retenir",
      title: "L'essentiel avant de décider",
      body: (v) => [
        `Un dossier spécifique suit la même grille qu'un dossier standard. Ce qui change, c'est le moment du paiement : ${v.share} de la commission estimée sont versés avant l'étude, le reste après le remboursement. Le sort du précompte en cas d'échec figure dans votre devis.`,
        "Attendre a aussi un coût : chaque pays source fixe un délai au-delà duquel le trop-perçu n'est plus réclamable, et les années les plus anciennes sortent du délai les premières.",
        "La suite logique : relire la grille qui sert de base au calcul, puis décrire votre dossier. Nous vous dirons par écrit dans quel cas vous vous trouvez.",
      ],
      pricingLink: "La grille tarifaire complète",
      paidLink: "Comment nous sommes payés",
      termsLink: "Les conditions générales de vente",
    },
  },
  en: {
    metaTitle: "Complex claims: companies, holding structures, non-standard cases",
    metaDescription:
      "Company, holding structure or a case outside the standard route: preliminary review, upfront payment towards the fee, balance due on success. The process, the worked cost and the limits, before you write to us.",
    hero: {
      kicker: "Complex claims",
      h1: "Companies, holding structures, non-standard cases: how we work, and what it costs.",
      sub: (v) =>
        `Some claims have to be reviewed before they can be filed. For those, we ask for an upfront payment towards our fee: ${v.share} of the estimated fee, paid before the work starts and credited against the final fee. The rest of the fee is due on success only. Standard claims do not change: nothing is asked upfront on them.`,
      cta: "Describe my case",
      trust: "No payment without an accepted quote · Public pricing · FR / EN",
      tileUpfront: "of the estimated fee, asked before the work starts",
      tileBalance: "of the estimated fee, due only if the money comes back",
      tileExtra: "due until you have accepted a written quote",
    },
    who: {
      kicker: "Who it is for",
      title: "Who is this page for?",
      lede: "Holders whose claim cannot go through our standard route as it stands. What these cases have in common: preliminary work on documents is needed before anyone can say whether a refund claim can be filed, and with which administration.",
      cards: [
        {
          title: "The shares are held by a company",
          body: "When the recipient of the dividends is a company, its entitlement to the reduced treaty rate has to be evidenced: tax residence, beneficial ownership, the documents required by the source country's administration. That is checked on documents, before any filing.",
        },
        {
          title: "A structure sits between you and the shares",
          body: "Holding company, partnership, family holding structure: the first question is who can claim the refund, the structure or the people behind it. The answer differs from one source country to the next.",
        },
        {
          title: "Your situation falls outside the standard route",
          body: "Our standard route is built on cases we know how to handle end to end without a specific review. If yours does not fit, we would rather review it properly than force it into a mould that does not suit it.",
        },
      ],
      criteriaBadge: "Qualification",
      criteriaIntro:
        "We tell you, in writing and before any payment, whether your case goes through the standard route or is a complex claim. Criteria applied:",
      criteriaPlaceholder: "[EXACT CRITERIA FOR A COMPLEX CLAIM TO BE COMPLETED]",
      criteriaOutro: "Until you have accepted a quote, you owe nothing and are committed to nothing.",
      notForBadge: "Standard route",
      notForTitle: "When does this page not apply to you?",
      notForBody:
        "If you are an individual holding your shares directly with a broker, you are in principle on the standard route: nothing to pay upfront, a fee due only on what is recovered. Start with the simulator; it gives you a figure in two minutes.",
      notForLink: "Open the simulator",
    },
    study: {
      kicker: "Process",
      title: "How does the preliminary review work?",
      lede: "In six steps. The first two cost you nothing; the upfront payment only comes in at the third, once the quote is accepted.",
      steps: (v) => [
        {
          title: "You describe your situation",
          body: "The form at the bottom of this page is enough: who holds the shares, from which country, on which source countries, for roughly what amounts. No document is requested at this stage.",
        },
        {
          title: "We reply in writing",
          body: "There are three possible answers. Your case goes through the standard route, and nothing is paid upfront. It is a complex claim, and we send you a quote. Or we cannot handle it, and we tell you so.",
        },
        {
          title: "You accept the quote and make the upfront payment",
          body: `The quote states the estimated recoverable amount, the estimated fee under the public grid and the upfront payment, which is ${v.share} of that fee. Work starts once it is paid.`,
        },
        {
          title: "We carry out the preliminary review",
          body: "It is done on documents: the company's or structure's papers, certificates of tax residence, custodian statements. Its purpose is to gather and check what the source country's administration requires to process the claim: who files it, on which form, with which documents.",
        },
        {
          title: "We file and follow the claim",
          body: "Forms, filing, follow-ups, answers to requests for documents: the follow-up is the same as for a standard claim.",
        },
        {
          title: "The refund lands, we invoice the balance",
          body: "The final fee is computed with the public grid on the amount actually recovered. The upfront payment already made is credited against it; you pay only the difference.",
        },
      ],
      exampleTag: (estimated) => `Example: ${estimated} estimated`,
      scope:
        "The preliminary review exists to build your refund claim. It is not personalised tax advice: for the overall tax position of your company or your assets, your tax lawyer or accountant remains the right person.",
    },
    covers: {
      kicker: "Upfront payment",
      title: "What does the upfront payment cover?",
      lede: "The work that comes before filing. On a standard claim that work is short enough for us to carry the risk alone. On a complex claim it is a substantial piece of analysis, done before anyone knows whether the claim is admissible: the upfront payment funds part of it.",
      isLabel: "What it is",
      isItems: (v) => [
        `An advance on our fee: ${v.share} of the estimated fee, computed with the public grid.`,
        "An amount credited against the final fee, not added on top of it.",
        "A figure written in the quote, which you know before you commit.",
      ],
      isNotLabel: "What it is not",
      isNotItems: [
        "A surcharge: once the final fee reaches the amount of the upfront payment, the total you pay is the public-grid fee.",
        "The price of a tax consultation or of a written opinion on your situation.",
        "A guarantee of outcome: the decision belongs to the foreign administration.",
        "A retainer for disbursements: certified translations, apostilles and other third-party costs are still passed on at cost, separately.",
      ],
    },
    example: {
      kicker: "Worked example",
      title: "How much does a complex claim cost?",
      lede: (estimated) =>
        `Take a claim whose recoverable amount is estimated at ${estimated} when it is opened. The figures below come from the same calculation as the public grid: nothing is rounded in our favour.`,
      quoteTitle: "What the quote says",
      estimated: "Estimated recoverable amount",
      tierLine: (from, to, rate) => `Tranche ${from} → ${to} × ${rate}`,
      commission: "Estimated fee (public grid)",
      upfront: (share) => `Upfront payment: ${share} of the estimated fee`,
      balance: "Balance, due on success only",
      tableCaption: "Final settlement of a complex claim depending on the outcome",
      colLine: "Line",
      scenarios: [
        "The administration refunds the estimated amount",
        "It refunds less than expected",
        "It refunds nothing",
      ],
      rowRecovered: "Amount refunded",
      rowFinal: "Final fee (public grid)",
      rowUpfront: "Upfront payment made when the quote is accepted",
      rowBalance: "Balance invoiced after the refund",
      rowTotal: "Total paid to FiscalPlace",
      rowNet: "Net to you",
      failurePlaceholder: "[TREATMENT OF THE UPFRONT PAYMENT ON FAILURE TO BE COMPLETED]",
      note: "Illustrative example, excluding disbursements and any applicable taxes. The estimated amount is a working assumption, not a promise of refund.",
    },
    limits: {
      kicker: "Limits",
      title: "What should you know before writing to us?",
      lede: "With an upfront payment, you pay an amount before the outcome of the claim is known. Better to read the limits here than to find them in a quote.",
      pendingBadge: "Applicable rule",
      items: [
        {
          title: "The review may conclude there is nothing to file",
          body: "That is one of the reasons it exists: better to know before tying up a foreign administration for months. In that case no balance is due.",
          placeholder:
            "[TREATMENT OF THE UPFRONT PAYMENT IF THE REVIEW FINDS THE CLAIM INADMISSIBLE TO BE COMPLETED]",
        },
        {
          title: "A rejection is still possible after filing",
          body: "The foreign administration alone decides. If it rejects the claim for good, the balance of the fee is not due.",
          placeholder: "[TREATMENT OF THE UPFRONT PAYMENT ON A FINAL REJECTION TO BE COMPLETED]",
        },
        {
          title: "The estimated amount is not the amount obtained",
          body: "The upfront payment is computed on an estimate; the final fee, on what is actually refunded. If the final fee exceeds the upfront payment, the whole upfront payment is credited.",
          placeholder:
            "[TREATMENT OF THE EXCESS IF THE FINAL FEE IS LOWER THAN THE UPFRONT PAYMENT MADE TO BE COMPLETED]",
        },
        {
          title: "How is the upfront payment made?",
          body: "The upfront payment is made when the quote is accepted, before the review starts.",
          placeholder:
            "[PAYMENT METHOD, VAT TREATMENT AND WITHDRAWAL TERMS FOR THE UPFRONT PAYMENT TO BE COMPLETED]",
        },
        {
          title: "The upfront payment does not shorten timelines",
          body: "A company or a structure often calls for more documents than an individual, and some administrations take more than twelve months to answer. The upfront payment funds the review; it does not speed up processing.",
        },
      ],
    },
    alternative: {
      kicker: "The other route",
      title: "Can you do without us?",
      body: [
        "Yes, in many cases. Refund forms are public, and a company with an in-house tax team or an accountant used to tax treaties can file its own claim. It will then pay neither an upfront payment nor a fee.",
        "We are useful when that work has no natural home on your side: several source countries, documents to collect from several custodians, follow-ups to keep up for more than a year. If your question is about the overall tax position of your structure rather than a specific refund, see a tax lawyer first.",
      ],
    },
    faq: {
      kicker: "FAQ",
      title: "Your questions about complex claims",
      items: (v) => [
        {
          question:
            "Why ask for an upfront payment when your standard claims are paid on success only?",
          answer:
            "Because the work is not the same. A standard claim is quick to prepare, and we carry the risk alone. A complex claim needs a review on documents before anyone knows whether a claim is admissible. The upfront payment funds part of that review; it is not added to the fee, it is credited against it.",
        },
        {
          question: "How much does a complex claim cost in total?",
          answer: `Once the final fee reaches the amount of the upfront payment, the same price as a standard claim: the public-grid fee, computed on the amount actually recovered. What changes is when you pay. For ${v.estimated} estimated, the estimated fee is ${v.commission}: ${v.upfront} is paid when the quote is accepted, and the balance is due only after the refund. Above ${v.threshold} recovered, the fee is set by quote, and the upfront payment is the same share of that fee. If the recovery is so low that the final fee falls below the upfront payment: [TREATMENT OF THE EXCESS IF THE FINAL FEE IS LOWER THAN THE UPFRONT PAYMENT MADE TO BE COMPLETED]`,
        },
        {
          question: "Is the upfront payment refunded if the claim fails?",
          answer: `[TREATMENT OF THE UPFRONT PAYMENT ON FAILURE TO BE COMPLETED] What is settled: the balance, meaning the final fee less the upfront payment, is due only if a refund is paid, and the rule that applies to the upfront payment is written in the quote you accept before any payment.`,
        },
        {
          question: "How do I know whether my claim is standard or complex?",
          answer:
            "Describe it in the form on this page: we reply in writing. If you are an individual holding your shares directly, the simulator is usually enough to get started, with nothing to pay upfront.",
        },
        {
          question: "Do I have to make the upfront payment to find out whether my claim is admissible?",
          answer:
            "Our first reply, based on what you write in the form, costs you nothing. It tells you whether the case deserves a review, not whether the claim will be admissible: only the review on documents can establish that, and it starts once the upfront payment is made.",
        },
        {
          question: "Are disbursements included in the upfront payment?",
          answer:
            "No. The upfront payment is an advance on our fee. Costs charged by third parties, such as a certified translation or an apostille, are still passed on at cost, against receipts, and announced to you before they are incurred.",
        },
      ],
    },
    form: {
      kicker: "Qualification",
      title: "Describe your case",
      lede: "A few lines are enough for a first reply. This form does not open a claim and does not trigger any payment.",
    },
    closing: {
      kicker: "Key points",
      title: "What to remember before deciding",
      body: (v) => [
        `A complex claim follows the same grid as a standard claim. What changes is when you pay: ${v.share} of the estimated fee is paid before the review, the rest after the refund. What happens to the upfront payment on failure is written in your quote.`,
        "Waiting has a cost too: each source country sets a deadline after which over-withheld tax can no longer be claimed, and the oldest years become time-barred first.",
        "The logical next step: reread the grid the calculation is based on, then describe your case. We will tell you in writing which situation you are in.",
      ],
      pricingLink: "The full pricing grid",
      paidLink: "How we get paid",
      termsLink: "The terms of sale",
    },
  },
};

/* ------------------------------------------------------------------ */
/* Meta                                                                */
/* ------------------------------------------------------------------ */

export function getMeta(locale: Locale): PageMeta {
  const t = copy[locale];
  return { title: t.metaTitle, description: t.metaDescription };
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

/** Worked example fed to the pricing config — no amount is written in the copy. */
const EXAMPLE_ESTIMATED = SPECIFIC_CASE_EXAMPLE_ESTIMATE;
/** Second scenario: the administration refunds less than the estimate. */
const EXAMPLE_LOWER = 12_000;

const FORM_ANCHOR = "qualification";

export default function Page({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const fc = (n: number) => formatCurrency(n, locale, PRICING.currency);
  const fc2 = (n: number) =>
    formatCurrency(n, locale, PRICING.currency, Number.isInteger(n) ? 0 : 2);
  const pct = (r: number) => formatPercent(r, locale);

  const quote = computeUpfront(EXAMPLE_ESTIMATED);
  const scenarios = [EXAMPLE_ESTIMATED, EXAMPLE_LOWER, 0].map((recovered) => ({
    recovered,
    settlement: settleHybridCommission(recovered, quote.upfront),
  }));

  const v: Vars = {
    share: pct(quote.share),
    rest: pct(1 - quote.share),
    estimated: fc(EXAMPLE_ESTIMATED),
    commission: fc2(quote.estimatedCommission.fee),
    upfront: fc2(quote.upfront),
    balance: fc2(quote.balanceOnSuccess),
    threshold: fc(PRICING.institutionalThreshold),
  };

  const steps = t.study.steps(v);
  /** Amount shown next to each step: only the payments of the worked example. */
  const stepAmounts: (string | null)[] = [
    fc(0),
    fc(0),
    fc2(quote.upfront),
    null,
    null,
    fc2(quote.balanceOnSuccess),
  ];

  return (
    <>
      {/* ---------------------------------------------------------- */}
      {/* HERO                                                        */}
      {/* ---------------------------------------------------------- */}
      <section>
        <Container className="py-14 sm:py-16 lg:py-20">
          <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-mine">
            {t.hero.kicker}
          </p>
          <h1 className="max-w-[26ch] font-display text-3xl font-semibold leading-tight text-ink text-balance sm:text-4xl lg:text-[2.6rem]">
            {t.hero.h1}
          </h1>
          <p className="mt-5 max-w-[66ch] text-[17px] leading-relaxed text-mine">
            {t.hero.sub(v)}
          </p>
          <div className="mt-7">
            <ButtonLink href={`#${FORM_ANCHOR}`}>{t.hero.cta}</ButtonLink>
            <TrustLine text={t.hero.trust} className="mt-3" />
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <StatTile value={v.share} label={t.hero.tileUpfront} tone="gold" />
            <StatTile value={v.rest} label={t.hero.tileBalance} tone="brand" />
            <StatTile value={fc(0)} label={t.hero.tileExtra} />
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* WHO IT IS FOR                                               */}
      {/* ---------------------------------------------------------- */}
      <section className="border-y border-rule bg-white">
        <Container wide className="py-14 sm:py-16">
          <SectionHeading kicker={t.who.kicker} title={t.who.title} lede={t.who.lede} />
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {t.who.cards.map((card) => (
              <Card key={card.title} className="p-6">
                <h3 className="font-display text-xl font-semibold text-ink">{card.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-mine">{card.body}</p>
              </Card>
            ))}
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="p-6">
              <div>
                <Badge tone="gold">{t.who.criteriaBadge}</Badge>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-mine">{t.who.criteriaIntro}</p>
              <p className="mt-2 font-mono text-[13px] leading-relaxed text-gold-ink">
                {t.who.criteriaPlaceholder}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-mine">{t.who.criteriaOutro}</p>
            </Card>
            <Card className="p-6">
              <div>
                <Badge tone="green">{t.who.notForBadge}</Badge>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                {t.who.notForTitle}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mine">{t.who.notForBody}</p>
              <Link
                href={href(locale, "simulator")}
                className="mt-3 inline-block text-[15px] font-medium text-brand underline-offset-4 hover:underline"
              >
                {t.who.notForLink} →
              </Link>
            </Card>
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* PRELIMINARY STUDY — step by step                            */}
      {/* ---------------------------------------------------------- */}
      <section>
        <Container className="py-14 sm:py-16">
          <SectionHeading kicker={t.study.kicker} title={t.study.title} lede={t.study.lede} />
          <p className="mt-6 font-mono text-[11px] uppercase tracking-wide text-mine">
            {t.study.exampleTag(v.estimated)}
          </p>
          <ol className="relative mt-4 max-w-2xl border-l border-rule pl-6">
            {steps.map((step, i) => {
              const amount = stepAmounts[i];
              return (
                <li key={step.title} className="relative pb-8 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 top-0.5 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-rule bg-white font-mono text-[10px] text-mine"
                  >
                    {i + 1}
                  </span>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <h3 className="font-display text-lg font-semibold text-ink">{step.title}</h3>
                    {amount && (
                      <span className="font-mono text-[15px] font-medium text-ink">{amount}</span>
                    )}
                  </div>
                  <p className="mt-1.5 max-w-[64ch] text-[15px] leading-relaxed text-mine">
                    {step.body}
                  </p>
                </li>
              );
            })}
          </ol>
          <p className="mt-6 max-w-[75ch] text-[15px] leading-relaxed text-mine">{t.study.scope}</p>
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* WHAT THE UPFRONT PAYMENT COVERS                             */}
      {/* ---------------------------------------------------------- */}
      <section className="border-y border-rule bg-white">
        <Container wide className="py-14 sm:py-16">
          <SectionHeading kicker={t.covers.kicker} title={t.covers.title} lede={t.covers.lede} />
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <Card className="p-6">
              <div>
                <Badge tone="green">{t.covers.isLabel}</Badge>
              </div>
              <ul className="mt-4 flex flex-col gap-3">
                {t.covers.isItems(v).map((item) => (
                  <li key={item} className="text-[15px] leading-relaxed text-ink">
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-6">
              <div>
                <Badge tone="neutral">{t.covers.isNotLabel}</Badge>
              </div>
              <ul className="mt-4 flex flex-col gap-3">
                {t.covers.isNotItems.map((item) => (
                  <li key={item} className="text-[15px] leading-relaxed text-mine">
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* WORKED EXAMPLE — computed by @/config/pricing               */}
      {/* ---------------------------------------------------------- */}
      <section>
        <Container wide className="py-14 sm:py-16">
          <SectionHeading
            kicker={t.example.kicker}
            title={t.example.title}
            lede={t.example.lede(v.estimated)}
          />
          <div className="mt-8 max-w-2xl rounded-[6px] border border-rule bg-white p-5 sm:p-6">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-mine">
              {t.example.quoteTitle}
            </p>
            <LedgerLine label={t.example.estimated} amount={fc(EXAMPLE_ESTIMATED)} bold />
            {quote.estimatedCommission.breakdown.map((line) => (
              <LedgerLine
                key={line.from}
                label={t.example.tierLine(fc(line.from), fc(line.to), pct(line.rate))}
                amount={fc2(line.fee)}
                tone="mine"
              />
            ))}
            <div className="my-2 border-t border-rule" aria-hidden="true" />
            <LedgerLine
              label={t.example.commission}
              amount={fc2(quote.estimatedCommission.fee)}
              bold
            />
            <LedgerLine
              label={t.example.upfront(v.share)}
              amount={fc2(quote.upfront)}
              tone="gold"
              highlight
            />
            <LedgerLine
              label={t.example.balance}
              amount={fc2(quote.balanceOnSuccess)}
              tone="brand"
            />
            <DoubleRule className="mt-3" />
          </div>

          <div className="mt-6 overflow-x-auto rounded-[6px] border border-rule bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
              <caption className="sr-only">{t.example.tableCaption}</caption>
              <thead>
                <tr className="border-b border-rule">
                  <th
                    scope="col"
                    className="px-4 py-3 font-mono text-xs font-medium uppercase tracking-wide text-mine"
                  >
                    {t.example.colLine}
                  </th>
                  {t.example.scenarios.map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="px-4 py-3 text-right text-[13px] font-medium leading-snug text-ink"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-rule">
                  <th scope="row" className="px-4 py-3 font-normal text-ink">
                    {t.example.rowRecovered}
                  </th>
                  {scenarios.map((s) => (
                    <td key={s.recovered} className="px-4 py-3 text-right font-mono text-ink">
                      {fc(s.recovered)}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-rule">
                  <th scope="row" className="px-4 py-3 font-normal text-ink">
                    {t.example.rowFinal}
                  </th>
                  {scenarios.map((s) => (
                    <td key={s.recovered} className="px-4 py-3 text-right font-mono text-ink">
                      {fc2(s.settlement.finalCommission.fee)}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-rule">
                  <th scope="row" className="px-4 py-3 font-normal text-ink">
                    {t.example.rowUpfront}
                  </th>
                  {scenarios.map((s) => (
                    <td key={s.recovered} className="px-4 py-3 text-right font-mono text-gold-ink">
                      {fc2(s.settlement.upfrontPaid)}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-rule">
                  <th scope="row" className="px-4 py-3 font-normal text-ink">
                    {t.example.rowBalance}
                  </th>
                  {scenarios.map((s) => (
                    <td key={s.recovered} className="px-4 py-3 text-right font-mono text-ink">
                      {fc2(s.settlement.balanceDue)}
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-rule">
                  <th scope="row" className="px-4 py-3 font-medium text-ink">
                    {t.example.rowTotal}
                  </th>
                  {scenarios.map((s) =>
                    s.settlement.uncreditedUpfront > 0 ? (
                      <td
                        key={s.recovered}
                        rowSpan={2}
                        className="px-4 py-3 text-right align-middle font-mono text-[12px] leading-snug text-gold-ink"
                      >
                        {t.example.failurePlaceholder}
                      </td>
                    ) : (
                      <td
                        key={s.recovered}
                        className="px-4 py-3 text-right font-mono font-medium text-ink"
                      >
                        {fc2(s.settlement.upfrontPaid + s.settlement.balanceDue)}
                      </td>
                    ),
                  )}
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-medium text-ink">
                    {t.example.rowNet}
                  </th>
                  {scenarios
                    .filter((s) => s.settlement.uncreditedUpfront === 0)
                    .map((s) => (
                      <td
                        key={s.recovered}
                        className="px-4 py-3 text-right font-mono font-medium text-brand"
                      >
                        {fc2(s.settlement.finalCommission.net)}
                      </td>
                    ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-[75ch] text-[13px] leading-relaxed text-mine">{t.example.note}</p>
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* LIMITS — said before the quote                              */}
      {/* ---------------------------------------------------------- */}
      <section className="border-y border-rule bg-white">
        <Container wide className="py-14 sm:py-16">
          <SectionHeading kicker={t.limits.kicker} title={t.limits.title} lede={t.limits.lede} />
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {t.limits.items.map((item) => (
              <Card key={item.title} className="p-6">
                <h3 className="font-display text-lg font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mine">{item.body}</p>
                {item.placeholder && (
                  <div className="mt-4 border-t border-rule pt-3">
                    <Badge tone="gold">{t.limits.pendingBadge}</Badge>
                    <p className="mt-2 font-mono text-[13px] leading-relaxed text-gold-ink">
                      {item.placeholder}
                    </p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* HONEST ALTERNATIVE                                          */}
      {/* ---------------------------------------------------------- */}
      <section>
        <Container className="py-14 sm:py-16">
          <SectionHeading kicker={t.alternative.kicker} title={t.alternative.title} />
          {t.alternative.body.map((p) => (
            <p key={p} className="mt-4 max-w-[70ch] text-[16px] leading-relaxed text-mine">
              {p}
            </p>
          ))}
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* FAQ                                                         */}
      {/* ---------------------------------------------------------- */}
      <section className="border-y border-rule bg-white">
        <Container className="py-14 sm:py-16">
          <SectionHeading kicker={t.faq.kicker} title={t.faq.title} />
          <FAQAccordion items={t.faq.items(v)} className="mt-8" />
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* QUALIFICATION FORM                                          */}
      {/* ---------------------------------------------------------- */}
      <section id={FORM_ANCHOR} className="scroll-mt-24">
        <Container className="py-14 sm:py-16">
          <SectionHeading kicker={t.form.kicker} title={t.form.title} lede={t.form.lede} />
          <div className="mt-8 max-w-3xl">
            <SpecificCaseForm locale={locale} />
          </div>
        </Container>
      </section>

      {/* ---------------------------------------------------------- */}
      {/* CLOSING — what to remember, what to read next               */}
      {/* ---------------------------------------------------------- */}
      <section className="border-t border-rule bg-white">
        <Container className="py-14 sm:py-16">
          <SectionHeading kicker={t.closing.kicker} title={t.closing.title} />
          {t.closing.body(v).map((p) => (
            <p key={p} className="mt-4 max-w-[70ch] text-[16px] leading-relaxed text-mine">
              {p}
            </p>
          ))}
          <ul className="mt-6 flex flex-col gap-2">
            {(
              [
                ["pricing", t.closing.pricingLink],
                ["howWeGetPaid", t.closing.paidLink],
                ["termsOfSale", t.closing.termsLink],
              ] as const
            ).map(([key, label]) => (
              <li key={key}>
                <Link
                  href={href(locale, key)}
                  className="text-[15px] font-medium text-brand underline-offset-4 hover:underline"
                >
                  {label} →
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
