import Link from "next/link";
import type { ReactNode } from "react";
import {
  formatCurrency,
  formatDate,
  formatPercent,
  type Locale,
  type Localized,
} from "@/lib/i18n";
import type { PageMeta } from "@/lib/page-registry";
import { articleHref, href } from "@/lib/routes";
import {
  COUNTRIES,
  RESIDENCES,
  RESIDENCE_LABELS,
  recoveryGap,
  treatyRateFor,
  type CountryTaxProfile,
  type RecoveryPotential,
} from "@/data/countries";
import { simulate } from "@/lib/simulator";
import { ARTICLES } from "@/data/articles";
import { CATEGORY_LABELS } from "@/data/articles/types";
import { getCommon } from "@/content/common";
import { QuestionBox } from "@/components/site/QuestionBox";
import { PRICING } from "@/config/pricing";
import {
  Badge,
  ButtonLink,
  Card,
  Container,
  SectionHeading,
  StatTile,
  TrustLine,
} from "@/components/ui/primitives";
import { LeadCaptureButton } from "@/components/site/LeadCaptureButton";
import { LedgerEntry, MicroGauge } from "@/components/ui/ledger";
import { FAQAccordion, type FAQItem } from "@/components/ui/FAQAccordion";

/**
 * Country page template — one honest technical file per source country.
 * Every figure comes from @/data/countries via simulate()/recoveryGap();
 * nothing is restated in the copy. For `none`/`low` potential countries the
 * page openly says there is usually nothing to recover (Endless Customers).
 */

/** All rates/amounts inside running text must be mono (brand contract). */
function Num({ children }: { children: ReactNode }) {
  return <span className="font-mono">{children}</span>;
}

/** Rate gap expressed in points, locale-formatted (e.g. "11,375"). */
function fmtPts(gap: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    maximumFractionDigits: 3,
  }).format(gap * 100);
}

const POTENTIAL_TONE: Record<RecoveryPotential, "green" | "gold" | "neutral"> = {
  high: "green",
  medium: "gold",
  low: "neutral",
  none: "neutral",
};

/** Gross dividend used for the hero worked example. */
const EXAMPLE_GROSS = 10_000;

/** Locale-aware ordinal ("3ᵉ" / "3rd"). English 11–13 correctly get "th". */
function ordinal(n: number, locale: Locale): string {
  if (locale === "fr") return n === 1 ? "1ᵉʳ" : `${n}ᵉ`;
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

/**
 * Per-country FAQ — five questions computed entirely from `country` and the
 * shared pricing config. No new facts are authored here: every answer
 * restates existing, already-reviewed data in a distinct phrasing from the
 * stat tiles / procedure card above, so it adds genuine on-page content and
 * FAQPage structured data without introducing anything unverified.
 */
function buildCountryFaq(country: CountryTaxProfile, locale: Locale): FAQItem[] {
  const name = country.name[locale];
  const gap = recoveryGap(country, "FR");
  const ptsStr = fmtPts(gap, locale);
  const floorStr = formatCurrency(PRICING.floorFee, locale);
  const rankedByGap = [...COUNTRIES].sort(
    (a, b) => recoveryGap(b, "FR") - recoveryGap(a, "FR"),
  );
  const rank = rankedByGap.findIndex((c) => c.id === country.id) + 1;
  const total = COUNTRIES.length;

  const deadlineAnswer =
    locale === "fr"
      ? `${country.sol.years} ${country.sol.years > 1 ? "ans" : "an"}, ${
          country.sol.rule === "calendar-year-end"
            ? "à compter de la fin de l'année civile au cours de laquelle le dividende a été versé"
            : "à compter de la date du versement"
        }. ${
          country.sol.verify
            ? "Cette durée mérite d'être reconfirmée au moment du dépôt : les règles de décompte diffèrent d'une administration à l'autre."
            : "Passé ce délai, le trop-perçu est définitivement perdu, sans exception possible."
        }`
      : `${country.sol.years} ${country.sol.years > 1 ? "years" : "year"}, ${
          country.sol.rule === "calendar-year-end"
            ? "from the end of the calendar year in which the dividend was paid"
            : "from the payment date"
        }. ${
          country.sol.verify
            ? "This figure is worth reconfirming at filing time: counting rules differ from one administration to another."
            : "Past that point, the over-withholding is permanently lost, with no exception."
        }`;

  const formAnswer =
    locale === "fr"
      ? `Le formulaire ${country.refundForm.fr}, à déposer auprès de ${country.authority.fr}. ${
          country.onlineFiling
            ? "Cette administration accepte le dépôt en ligne."
            : "Cette administration ne propose pas de télédéclaration pour ce type de demande : le dépôt se fait par courrier."
        }`
      : `Form ${country.refundForm.en}, filed with ${country.authority.en}. ${
          country.onlineFiling
            ? "This administration accepts online filing."
            : "This administration has no e-filing option for this type of claim: filing is done by post."
        }`;

  const rasAnswer =
    country.reliefAtSource && gap === 0
      ? locale === "fr"
        ? `La question se pose peu ici : sans écart entre le taux prélevé et le taux conventionnel, il n'y a rien à corriger dès le versement. La réduction à la source de ce pays sert surtout aux cas particuliers listés plus haut.`
        : `The question barely applies here: with no gap between the withheld rate and the treaty rate, there is nothing to correct at payment time. This country's relief at source mostly serves the specific exceptions covered above.`
      : country.reliefAtSource
        ? locale === "fr"
          ? `Oui, en théorie : ce pays rend la réduction à la source possible pour un particulier — de quoi éviter l'intégralité des ${ptsStr} points d'écart avant même le versement. En pratique, cela suppose que votre courtier transmette votre statut fiscal jusqu'au dépositaire local — vérifiez-le auprès de lui, faute de quoi le taux plein continue de s'appliquer malgré tout.`
          : `Yes, in theory: ${name} makes relief at source achievable for an individual — avoiding the entire ${ptsStr}-point gap before payment even happens. In practice it requires your broker to pass your tax status all the way to the local custodian — check with them, otherwise the full rate keeps applying regardless.`
        : locale === "fr"
          ? `Non : pour un particulier, la réduction à la source n'est pas praticable pour ce pays, malgré un écart de ${ptsStr} points. La récupération a posteriori, formulaire par formulaire, reste le seul chemin, quel que soit votre courtier.`
          : `No: for an individual, relief at source is not practically achievable on ${name}, despite a ${ptsStr}-point gap. After-the-fact recovery, form by form, remains the only route, whoever your broker is.`;

  const worthAnswer = (() => {
    if (country.recoveryPotential === "none") {
      return locale === "fr"
        ? `Non : ce pays ne prélève aucune retenue sur les dividendes ordinaires, donc il n'y a rien à déposer dans le cas général. Un prestataire qui vous facture quelque chose sur ce pays vous facture du vent.`
        : `No: ${name} levies no withholding on ordinary dividends, so there is nothing to file in the standard case. A provider charging you anything on this country is charging you for thin air.`;
    }
    if (country.recoveryPotential === "low") {
      return locale === "fr"
        ? `Rarement : la retenue prélevée par ce pays correspond déjà, dans le cas général, au taux conventionnel pour un résident de France — il n'y a pas de trop-perçu à réclamer.`
        : `Rarely: the tax ${name} withholds already matches, in the standard case, the treaty rate for a French resident — there is no over-withholding to claim.`;
    }
    return locale === "fr"
      ? `Ça dépend du montant : avec ${ptsStr} points d'écart ici, il faut assez peu de dividendes bruts pour dépasser notre commission plancher de ${floorStr} par dossier abouti. En dessous de quelques centaines d'euros de trop-perçu, la récupération devient marginale une fois cette commission déduite. Le simulateur vous dira en deux minutes si votre cas franchit ce seuil.`
      : `It depends on the amount: with a ${ptsStr}-point gap here, it doesn't take much in gross dividends to clear our ${floorStr} floor fee per successful claim. Below a few hundred euros of over-withholding, recovery becomes marginal once that fee is deducted. The simulator tells you in two minutes whether your case clears that bar.`;
  })();

  const rankAnswer =
    gap === 0
      ? locale === "fr"
        ? `Non : l'écart nul place ce pays parmi ceux où il n'y a rien à récupérer dans le cas général — voir le comparatif complet des ${total} pays couverts.`
        : `No: with a zero gap, ${name} is one of the countries where there is nothing to recover in the standard case — see the full comparison of all ${total} covered countries.`
      : locale === "fr"
        ? `Ce pays se classe ${ordinal(rank, locale)} sur les ${total} pays couverts pour un résident fiscal de France, avec un écart de ${ptsStr} points entre le taux prélevé et le taux conventionnel.`
        : `${name} ranks ${ordinal(rank, locale)} out of the ${total} countries covered for a French tax resident, with a ${ptsStr}-point gap between the withheld rate and the treaty rate.`;

  return locale === "fr"
    ? [
        {
          question: `${name} : combien de temps pour réclamer la retenue à la source ?`,
          answer: deadlineAnswer,
        },
        {
          question: `${name} : quel formulaire, et auprès de quelle administration ?`,
          answer: formAnswer,
        },
        {
          question: `${name} : peut-on obtenir le bon taux dès le versement plutôt que le réclamer après coup ?`,
          answer: rasAnswer,
        },
        {
          question: `${name} : une demande de remboursement vaut-elle le coup ?`,
          answer: worthAnswer,
        },
        {
          question: `${name} : quel classement parmi les ${total} pays couverts ?`,
          answer: rankAnswer,
        },
      ]
    : [
        {
          question: `How long do I have to reclaim the withholding tax on my ${name} dividends?`,
          answer: deadlineAnswer,
        },
        {
          question: `Which form do I need for ${name}, and who do I file it with?`,
          answer: formAnswer,
        },
        {
          question: `Can I avoid this withholding at payment time, rather than reclaiming it afterwards?`,
          answer: rasAnswer,
        },
        {
          question: `Is it worth filing a claim for ${name}?`,
          answer: worthAnswer,
        },
        {
          question: `Is ${name} one of the countries with the most to recover?`,
          answer: rankAnswer,
        },
      ];
}

interface CountryCopy {
  breadcrumbHub: string;
  kicker: (id: string) => string;
  potentialPrefix: string;
  potential: Record<RecoveryPotential, string>;
  h1Recover: (name: string) => string;
  h1Question: (name: string) => string;
  ledeRecover: (statutory: ReactNode, treaty: ReactNode, pts: ReactNode) => ReactNode;
  ledeNoWht: string;
  ledeTreatyEqual: (statutory: ReactNode) => ReactNode;
  treatyRef: (id: string, rate: string) => string;
  exampleFootnote: (amount: string) => string;
  exampleFootnoteZero: (amount: string) => string;
  ctaSimulatorCheck: string;
  ctaSol: string;
  fiche: { kicker: string; title: string; lede: string };
  statutoryHint: string;
  treatyHintDefault: string;
  treatyHintByResidence: string;
  gapLabel: string;
  gapHintZero: string;
  ptsUnit: string;
  yearsUnit: (years: number) => string;
  solRule: { calendarYearEnd: string; anniversary: string };
  solCard: { title: string; verifyBadge: string; cta: string };
  procedure: {
    title: string;
    form: string;
    authority: string;
    onlineFiling: string;
    reliefAtSource: string;
    yes: string;
    no: string;
    rasNote: string;
    rasLink: string;
  };
  byResidence: { title: string; note: string };
  honest: {
    kicker: string;
    title: string;
    bodyNone: string;
    bodyLow: string;
    reorientTitle: string;
    linkCountries: string;
    linkRas: string;
    linkSimulator: string;
  };
  specifics: { kicker: string; title: string };
  docs: { kicker: string; title: string; lede: string };
  faqSection: { kicker: string; title: string };
  articles: { kicker: string; title: string; minutes: (m: number) => string };
  finalCta: {
    titleRecover: string;
    ledeRecover: string;
    titleZero: string;
    ledeZero: string;
    secondary: string;
  };
  meta: {
    titleRecover: (name: string, pts: string) => string;
    descRecover: (statutory: string, treaty: string, years: number) => string;
    titleQuestion: (name: string) => string;
    descNone: string;
    descLow: (rate: string) => string;
  };
}

const copy: Localized<CountryCopy> = {
  fr: {
    breadcrumbHub: "Pays",
    kicker: (id) => `Fiche pays · ${id}`,
    potentialPrefix: "Potentiel",
    potential: { high: "élevé", medium: "moyen", low: "faible", none: "néant" },
    h1Recover: (name) => `${name} : récupérez la retenue à la source sur vos dividendes`,
    h1Question: (name) => `${name} : faut-il réclamer la retenue à la source ?`,
    ledeRecover: (statutory, treaty, pts) => (
      <>
        Sur chaque dividende versé depuis ce pays, {statutory}
        {" sont retenus à la source. La convention fiscale n'en autorise que "}
        {treaty}
        {" pour un résident de France. Les "}
        {pts}
        {" points d'écart ne sont pas perdus : ils se réclament — avec les bons formulaires, dans les délais."}
      </>
    ),
    ledeNoWht:
      "En général, non : ce pays ne prélève aucune retenue à la source sur les dividendes ordinaires, il n'y a donc rien à récupérer pour la plupart des investisseurs. Les exceptions réelles et les fausses alertes sont détaillées plus bas.",
    ledeTreatyEqual: (statutory) => (
      <>
        {"Pour un particulier résident de France, rarement : la retenue prélevée ("}
        {statutory}
        {") correspond déjà au taux prévu par la convention, il n'y a donc rien à réclamer dans le cas général. Les exceptions sont listées plus bas."}
      </>
    ),
    treatyRef: (id, rate) => `CDI FR–${id} · ${rate}`,
    exampleFootnote: (amount) =>
      `Exemple pour ${amount} de dividendes bruts, résident fiscal de France, avant honoraires au succès.`,
    exampleFootnoteZero: (amount) =>
      `Exemple pour ${amount} de dividendes bruts, résident fiscal de France : la ligne est déjà soldée — rien à réclamer dans le cas général.`,
    ctaSimulatorCheck: "Vérifier mon cas dans le simulateur",
    ctaSol: "Vérifier mes délais de prescription",
    fiche: {
      kicker: "Fiche technique",
      title: "Les chiffres qui comptent",
      lede: "Les deux taux, l'écart, le formulaire et le temps qu'il vous reste : tout ce qui détermine si un dossier vaut la peine d'être ouvert.",
    },
    statutoryHint: "prélevé par défaut aux non-résidents",
    treatyHintDefault: "pour un résident de France",
    treatyHintByResidence: "varie selon la résidence — détail ci-dessous",
    gapLabel: "Écart récupérable",
    gapHintZero: "rien à réclamer dans le cas général",
    ptsUnit: "pts",
    yearsUnit: (y) => (y > 1 ? "ans" : "an"),
    solRule: {
      calendarYearEnd: "à compter de la fin de l'année du versement",
      anniversary: "à compter de la date du versement",
    },
    solCard: {
      title: "Le délai pour agir",
      verifyBadge: "Donnée à confirmer",
      cta: "Calculer ma date limite exacte",
    },
    procedure: {
      title: "La procédure en pratique",
      form: "Formulaire",
      authority: "Autorité compétente",
      onlineFiling: "Dépôt en ligne",
      reliefAtSource: "Réduction à la source",
      yes: "Oui",
      no: "Non",
      rasNote:
        "La réduction à la source (relief at source) évite le trop-perçu avant qu'il n'existe : le bon taux est appliqué dès le versement.",
      rasLink: "Voir le service relief at source",
    },
    byResidence: {
      title: "Taux conventionnel selon votre résidence",
      note: "Le taux dû dépend de la convention entre ce pays et votre pays de résidence fiscale.",
    },
    honest: {
      kicker: "Transparence",
      title: "Pourquoi nous ne vous vendrons pas ce dossier",
      bodyNone:
        "Aucune retenue n'est prélevée sur les dividendes ordinaires : un dossier de récupération n'aurait tout simplement pas d'objet, et personne ne devrait vous facturer pour le découvrir. Si un prélèvement apparaît malgré tout sur votre relevé, il s'agit d'un cas particulier (type de titre, juridiction réelle de distribution) qui mérite un examen.",
      bodyLow:
        "La retenue prélevée correspond déjà, dans le cas général, au taux conventionnel : il n'y a pas de trop-perçu à réclamer pour un particulier. Notre diagnostic gratuit vous le dira tel quel — nous préférons vous voir partir informé que rester client d'un dossier qui ne rapportera rien.",
      reorientTitle: "Ce qui vaut la peine, en revanche :",
      linkCountries: "Comparer les pays où l'écart est réel",
      linkRas: "Prévenir plutôt que guérir : la réduction à la source",
      linkSimulator: "Vérifier votre cas précis dans le simulateur (gratuit)",
    },
    specifics: { kicker: "Spécificités", title: "Ce qu'il faut savoir sur ce pays" },
    docs: {
      kicker: "Pièces du dossier",
      title: "Les documents requis",
      lede: "Ce que nous rassemblons avec vous. La plupart de ces pièces se demandent en ligne ou se produisent à partir de vos relevés de courtage.",
    },
    faqSection: { kicker: "Questions fréquentes", title: "Vos questions sur ce pays" },
    articles: {
      kicker: "Ressources",
      title: "Pour aller plus loin",
      minutes: (m) => `${m} min de lecture`,
    },
    finalCta: {
      titleRecover: "Combien pouvez-vous récupérer ?",
      ledeRecover:
        "Deux minutes, sans inscription : le simulateur applique les taux ci-dessus à vos montants réels et affiche nos honoraires avant que vous ne décidiez quoi que ce soit.",
      titleZero: "Un doute sur votre situation ?",
      ledeZero:
        "Le simulateur vous donne la même réponse que cette page et vérifie aussi les autres pays de votre portefeuille.",
      secondary: "Calculer mes délais de prescription",
    },
    meta: {
      titleRecover: (name, pts) =>
        `${name} : récupérer ${pts} points de retenue à la source sur vos dividendes`,
      descRecover: (statutory, treaty, years) =>
        `${statutory} retenus à la source, ${treaty} dus par convention pour un résident de France. Procédure, formulaire, délai de ${years} ans et coût réel : la fiche complète, sans jargon ni surprise.`,
      titleQuestion: (name) => `${name} : faut-il réclamer la retenue à la source sur vos dividendes ?`,
      descNone:
        "Rien à récupérer dans le cas général : aucune retenue n'est prélevée sur les dividendes ordinaires. Les exceptions qui méritent un examen sont expliquées simplement.",
      descLow: (rate) =>
        `Le taux prélevé (${rate}) est déjà le taux conventionnel : rien à récupérer dans le cas général. Les exceptions qui méritent un examen sont expliquées simplement.`,
    },
  },
  en: {
    breadcrumbHub: "Countries",
    kicker: (id) => `Country file · ${id}`,
    potentialPrefix: "Potential",
    potential: { high: "high", medium: "medium", low: "low", none: "none" },
    h1Recover: (name) => `${name}: recover the withholding tax on your dividends`,
    h1Question: (name) => `${name}: is a withholding-tax claim worth filing?`,
    ledeRecover: (statutory, treaty, pts) => (
      <>
        {"Every dividend paid from this country loses "}
        {statutory}
        {" to withholding tax at source. The tax treaty caps it at "}
        {treaty}
        {" for a French resident. The "}
        {pts}
        {"-point gap is not lost money: it can be claimed back — with the right forms, within the deadline."}
      </>
    ),
    ledeNoWht:
      "Usually, no: this country levies no withholding tax on ordinary dividends, so for most investors there is nothing to recover. The genuine exceptions and the false alarms are covered below.",
    ledeTreatyEqual: (statutory) => (
      <>
        {"For an individual French resident, rarely: the "}
        {statutory}
        {" withheld already matches the treaty rate, so there is nothing to claim in the standard case. The exceptions are listed below."}
      </>
    ),
    treatyRef: (id, rate) => `FR–${id} tax treaty · ${rate}`,
    exampleFootnote: (amount) =>
      `Example for ${amount} of gross dividends, French tax resident, before our success fee.`,
    exampleFootnoteZero: (amount) =>
      `Example for ${amount} of gross dividends, French tax resident: the entry is already settled — nothing to claim in the standard case.`,
    ctaSimulatorCheck: "Check my case in the simulator",
    ctaSol: "Check my filing deadlines",
    fiche: {
      kicker: "Technical file",
      title: "The numbers that matter",
      lede: "Both rates, the gap, the form and the time you have left: everything that decides whether a claim is worth opening.",
    },
    statutoryHint: "withheld from non-residents by default",
    treatyHintDefault: "for a French resident",
    treatyHintByResidence: "varies with residence — detail below",
    gapLabel: "Recoverable gap",
    gapHintZero: "nothing to claim in the standard case",
    ptsUnit: "pts",
    yearsUnit: (y) => (y > 1 ? "years" : "year"),
    solRule: {
      calendarYearEnd: "from the end of the year of payment",
      anniversary: "from the payment date",
    },
    solCard: {
      title: "Your deadline to act",
      verifyBadge: "To be confirmed",
      cta: "Compute my exact deadline",
    },
    procedure: {
      title: "The procedure in practice",
      form: "Form",
      authority: "Competent authority",
      onlineFiling: "Online filing",
      reliefAtSource: "Relief at source",
      yes: "Yes",
      no: "No",
      rasNote:
        "Relief at source prevents the over-withholding before it exists: the correct rate is applied at payment time.",
      rasLink: "See the relief-at-source service",
    },
    byResidence: {
      title: "Treaty rate by country of residence",
      note: "The rate you owe depends on the treaty between this country and your country of tax residence.",
    },
    honest: {
      kicker: "Transparency",
      title: "Why we won't sell you this claim",
      bodyNone:
        "No withholding tax is levied on ordinary dividends: a recovery claim would simply have no object, and nobody should charge you to find that out. If a deduction does show up on your statement, it points to a specific situation (security type, actual distributing jurisdiction) that deserves a look.",
      bodyLow:
        "In the standard case, the tax withheld already matches the treaty rate: there is no over-withholding for an individual to claim. Our free diagnostic will tell you exactly that — we would rather see you leave informed than keep you as the client of a claim that will return nothing.",
      reorientTitle: "What is worth your time instead:",
      linkCountries: "Compare the countries where the gap is real",
      linkRas: "Prevent rather than cure: relief at source",
      linkSimulator: "Check your own case in the simulator (free)",
    },
    specifics: { kicker: "Specifics", title: "What you should know about this country" },
    docs: {
      kicker: "Claim documents",
      title: "The documents required",
      lede: "What we gather with you. Most of these can be requested online or produced from your brokerage statements.",
    },
    faqSection: { kicker: "Frequently asked", title: "Your questions about this country" },
    articles: {
      kicker: "Resources",
      title: "Go further",
      minutes: (m) => `${m} min read`,
    },
    finalCta: {
      titleRecover: "How much can you recover?",
      ledeRecover:
        "Two minutes, no sign-up: the simulator applies the rates above to your real amounts and shows our fee before you commit to anything.",
      titleZero: "Unsure about your own case?",
      ledeZero:
        "The simulator gives you the same answer as this page and also checks the other countries in your portfolio.",
      secondary: "Compute my filing deadlines",
    },
    meta: {
      titleRecover: (name, pts) => `${name}: recovering ${pts} points of dividend withholding tax`,
      descRecover: (statutory, treaty, years) =>
        `${statutory} withheld at source, ${treaty} owed under the treaty for a French resident. Procedure, form, ${years}-year deadline and real cost: the full country file, no jargon, no surprises.`,
      titleQuestion: (name) => `${name}: should you claim dividend withholding tax back?`,
      descNone:
        "In the standard case there is nothing to recover: no withholding is levied on ordinary dividends. The exceptions worth a look are explained simply.",
      descLow: (rate) =>
        `The ${rate} withheld already matches the treaty rate: nothing to recover in the standard case. The exceptions worth a look are explained simply.`,
    },
  },
};

const ASK_LABEL: Localized<{ button: string; subject: string }> = {
  fr: { button: "Poser ma question", subject: "Dividendes, pays source :" },
  en: { button: "Ask my question", subject: "Dividends, source country:" },
};

export function getCountryMeta(locale: Locale, country: CountryTaxProfile): PageMeta {
  const t = copy[locale];
  const gap = recoveryGap(country, "FR");
  const name = country.name[locale];
  if (country.recoveryPotential === "none") {
    return { title: t.meta.titleQuestion(name), description: t.meta.descNone };
  }
  if (country.recoveryPotential === "low") {
    return {
      title: t.meta.titleQuestion(name),
      description: t.meta.descLow(formatPercent(country.statutoryRate, locale, 3)),
    };
  }
  return {
    title: t.meta.titleRecover(name, fmtPts(gap, locale)),
    description: t.meta.descRecover(
      formatPercent(country.statutoryRate, locale, 3),
      formatPercent(treatyRateFor(country, "FR"), locale, 3),
      country.sol.years,
    ),
  };
}

export function CountryPage({ locale, country }: { locale: Locale; country: CountryTaxProfile }) {
  const t = copy[locale];
  const c = getCommon(locale);

  const sim = simulate({ country, residence: "FR", grossDividend: EXAMPLE_GROSS });
  const statStr = formatPercent(sim.statutoryRate, locale, 3);
  const treatyStr = formatPercent(sim.treatyRate, locale, 3);
  const ptsStr = fmtPts(sim.gap, locale);
  const grossStr = formatCurrency(EXAMPLE_GROSS, locale);
  const lowOrNone = country.recoveryPotential === "none" || country.recoveryPotential === "low";
  const simUrl = `${href(locale, "simulator")}?country=${country.id}`;
  const relatedArticles = ARTICLES.filter((a) => a.relatedCountries?.includes(country.id));

  const lede = lowOrNone
    ? country.statutoryRate === 0
      ? t.ledeNoWht
      : t.ledeTreatyEqual(<Num>{statStr}</Num>)
    : t.ledeRecover(<Num>{statStr}</Num>, <Num>{treatyStr}</Num>, <Num>{ptsStr}</Num>);

  return (
    <article>
      {/* ——— Hero: honest headline + worked example on €10,000 ——— */}
      <header className="border-b border-rule bg-white">
        <Container className="py-10 sm:py-14">
          <nav aria-label={c.a11y.breadcrumb} className="mb-8 font-mono text-xs text-mine">
            <ol className="flex items-center gap-2">
              <li>
                <Link href={href(locale, "countries")} className="hover:text-ink hover:underline">
                  {t.breadcrumbHub}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink">
                {country.name[locale]}
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl" aria-hidden="true">
                  {country.flag}
                </span>
                <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-mine">
                  {t.kicker(country.id)}
                </p>
                <Badge tone={POTENTIAL_TONE[country.recoveryPotential]}>
                  {t.potentialPrefix} · {t.potential[country.recoveryPotential]}
                </Badge>
              </div>
              <h1 className="mt-4 font-display text-3xl font-semibold text-ink text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
                {lowOrNone ? t.h1Question(country.name[locale]) : t.h1Recover(country.name[locale])}
              </h1>
              <p className="mt-5 max-w-[62ch] text-[17px] leading-relaxed text-mine">{lede}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href={simUrl}>
                  {lowOrNone ? t.ctaSimulatorCheck : c.cta.simulate}
                </ButtonLink>
                <ButtonLink href={href(locale, "solCalculator")} variant="secondary">
                  {t.ctaSol}
                </ButtonLink>
              </div>
              <TrustLine text={c.trustLine} className="mt-3" />
            </div>

            <LedgerEntry
              animate
              withheldLabel={c.labels.withheld}
              withheldAmount={formatCurrency(sim.withheld, locale)}
              owedLabel={c.labels.owedByTreaty}
              owedAmount={formatCurrency(sim.treatyDue, locale)}
              treatyRef={t.treatyRef(country.id, treatyStr)}
              recoverLabel={c.labels.overWithholding}
              recoverAmount={formatCurrency(sim.recoverable, locale)}
              footnote={`${
                sim.nothingToRecover ? t.exampleFootnoteZero(grossStr) : t.exampleFootnote(grossStr)
              } ${c.labels.illustrative}`}
            />
          </div>
        </Container>
      </header>

      {/* ——— Technical file: rates, gap, deadline, procedure ——— */}
      <section className="py-10 sm:py-14">
        <Container>
          <SectionHeading kicker={t.fiche.kicker} title={t.fiche.title} lede={t.fiche.lede} />

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatTile
              value={statStr}
              label={c.labels.statutoryRate}
              hint={t.statutoryHint}
              tone={country.statutoryRate > 0 ? "debit" : "ink"}
            />
            <StatTile
              value={treatyStr}
              label={c.labels.treatyRate}
              hint={country.treatyRate.byResidence ? t.treatyHintByResidence : t.treatyHintDefault}
              tone="brand"
            />
            <Card className="p-5">
              <p
                className={`font-mono text-2xl font-medium ${
                  sim.gap > 0 ? "text-gold-ink" : "text-ink"
                }`}
              >
                {ptsStr} {t.ptsUnit}
              </p>
              <p className="mt-1 text-sm text-mine">{t.gapLabel}</p>
              {country.statutoryRate > 0 && (
                <div className="mt-2">
                  <MicroGauge statutoryRate={sim.statutoryRate} treatyRate={sim.treatyRate} />
                </div>
              )}
              {sim.gap === 0 && <p className="mt-2 font-mono text-xs text-mine">{t.gapHintZero}</p>}
            </Card>
            <StatTile
              value={`${country.sol.years} ${t.yearsUnit(country.sol.years)}`}
              label={c.labels.solDeadline}
              hint={
                country.sol.rule === "calendar-year-end"
                  ? t.solRule.calendarYearEnd
                  : t.solRule.anniversary
              }
            />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Card className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-ink">{t.solCard.title}</h3>
                {country.sol.verify && <Badge tone="gold">{t.solCard.verifyBadge}</Badge>}
              </div>
              <p className="mt-3 font-mono text-3xl font-medium text-ink">
                {country.sol.years} {t.yearsUnit(country.sol.years)}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-mine">
                {country.sol.notes[locale]}
              </p>
              <Link
                href={href(locale, "solCalculator")}
                className="mt-4 inline-block text-[15px] font-medium text-brand hover:underline underline-offset-4"
              >
                {t.solCard.cta} →
              </Link>
            </Card>

            <Card className="p-6">
              <h3 className="font-display text-xl font-semibold text-ink">{t.procedure.title}</h3>
              <dl className="mt-4 divide-y divide-rule">
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-sm text-mine">{t.procedure.form}</dt>
                  <dd className="text-right font-mono text-sm text-ink">{country.refundForm[locale]}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="text-sm text-mine">{t.procedure.authority}</dt>
                  <dd className="text-right text-sm text-ink">{country.authority[locale]}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-sm text-mine">{t.procedure.onlineFiling}</dt>
                  <dd>
                    <Badge tone={country.onlineFiling ? "green" : "neutral"}>
                      {country.onlineFiling ? t.procedure.yes : t.procedure.no}
                    </Badge>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-sm text-mine">{t.procedure.reliefAtSource}</dt>
                  <dd>
                    <Badge tone={country.reliefAtSource ? "green" : "neutral"}>
                      {country.reliefAtSource ? t.procedure.yes : t.procedure.no}
                    </Badge>
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-[13px] leading-relaxed text-mine">
                {t.procedure.rasNote}{" "}
                <Link
                  href={href(locale, "serviceReliefAtSource")}
                  className="font-medium text-brand hover:underline underline-offset-4"
                >
                  {t.procedure.rasLink} →
                </Link>
              </p>
            </Card>

            {country.treatyRate.byResidence && (
              <Card className="p-6">
                <h3 className="font-display text-xl font-semibold text-ink">
                  {t.byResidence.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-mine">{t.byResidence.note}</p>
                <dl className="mt-4 divide-y divide-rule">
                  {RESIDENCES.map((r) => (
                    <div key={r} className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="text-sm text-mine">{RESIDENCE_LABELS[r][locale]}</dt>
                      <dd className="font-mono text-sm text-ink">
                        {formatPercent(treatyRateFor(country, r), locale, 3)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Card>
            )}
          </div>

          <p className="mt-8 font-mono text-xs text-mine">
            {c.labels.lastReviewed} {formatDate(country.lastReviewed, locale)} ·{" "}
            {c.labels.illustrative}
          </p>
        </Container>
      </section>

      {/* ——— Honest case: no false hope on none/low countries ——— */}
      {lowOrNone && (
        <section className="border-y border-rule bg-white py-10 sm:py-14">
          <Container>
            <div className="mx-auto max-w-3xl">
              <SectionHeading kicker={t.honest.kicker} title={t.honest.title} />
              <p className="mt-6 text-[17px] leading-relaxed text-mine">
                {country.recoveryPotential === "none" ? t.honest.bodyNone : t.honest.bodyLow}
              </p>
              <div className="mt-8 rounded-[6px] border border-rule bg-paper p-6">
                <p className="font-medium text-ink">{t.honest.reorientTitle}</p>
                <ul className="mt-3 space-y-2.5">
                  <li>
                    <Link
                      href={href(locale, "countries")}
                      className="text-[15px] font-medium text-brand hover:underline underline-offset-4"
                    >
                      {t.honest.linkCountries} →
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={href(locale, "serviceReliefAtSource")}
                      className="text-[15px] font-medium text-brand hover:underline underline-offset-4"
                    >
                      {t.honest.linkRas} →
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={simUrl}
                      className="text-[15px] font-medium text-brand hover:underline underline-offset-4"
                    >
                      {t.honest.linkSimulator} →
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* ——— Country specifics ——— */}
      <section className="py-10 sm:py-14">
        <Container>
          <SectionHeading kicker={t.specifics.kicker} title={t.specifics.title} />
          <Card className="mt-8 p-6 sm:p-8">
            <ul className="space-y-4">
              {country.specifics[locale].map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-mine">
                  <span aria-hidden="true" className="select-none font-mono text-mine">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </Container>
      </section>

      {/* ——— Required documents checklist ——— */}
      <section className="pb-10 sm:pb-14">
        <Container>
          <SectionHeading kicker={t.docs.kicker} title={t.docs.title} lede={t.docs.lede} />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {country.docsRequired[locale].map((doc) => (
              <Card as="li" key={doc} className="flex gap-3 p-4">
                <svg
                  viewBox="0 0 16 16"
                  className="mt-1 h-4 w-4 shrink-0 text-brand"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-[15px] leading-relaxed text-ink">{doc}</span>
              </Card>
            ))}
          </ul>
        </Container>
      </section>

      {/* ——— Country FAQ (computed from country data — see buildCountryFaq) ——— */}
      <section className="pb-10 sm:pb-14">
        <Container>
          <SectionHeading kicker={t.faqSection.kicker} title={t.faqSection.title} />
          <FAQAccordion items={buildCountryFaq(country, locale)} className="mt-8 max-w-[68ch]" />
        </Container>
      </section>

      {/* ——— Related articles ——— */}
      {relatedArticles.length > 0 && (
        <section className="pb-10 sm:pb-14">
          <Container>
            <SectionHeading kicker={t.articles.kicker} title={t.articles.title} />
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {relatedArticles.map((a) => (
                <li key={a.id}>
                  <Link href={articleHref(locale, a.slug[locale])} className="group block h-full">
                    <Card className="flex h-full flex-col p-5 transition-colors group-hover:border-ink">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">{CATEGORY_LABELS[a.category][locale]}</Badge>
                        <span className="font-mono text-xs text-mine">
                          {t.articles.minutes(a.readingMinutes)}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-semibold text-ink group-hover:underline">
                        {a.title[locale]}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-mine">
                        {a.description[locale]}
                      </p>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* ——— Question box (contexte : pays) ——— */}
      <section className="border-t border-rule py-10 sm:py-14">
        <Container>
          <QuestionBox
            locale={locale}
            context={`${locale === "fr" ? "Fiche pays" : "Country page"} : ${country.name[locale]}`}
          />
        </Container>
      </section>

      {/* ——— Final CTA ——— */}
      <section className="border-t border-rule bg-white py-10 sm:py-14">
        <Container className="text-center">
          <SectionHeading
            center
            title={lowOrNone ? t.finalCta.titleZero : t.finalCta.titleRecover}
            lede={lowOrNone ? t.finalCta.ledeZero : t.finalCta.ledeRecover}
          />
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <ButtonLink href={simUrl}>
              {lowOrNone ? t.ctaSimulatorCheck : c.cta.simulate}
            </ButtonLink>
            <ButtonLink href={href(locale, "solCalculator")} variant="secondary">
              {t.finalCta.secondary}
            </ButtonLink>
            <LeadCaptureButton
              variant="ghost"
              serviceLabel={`${ASK_LABEL[locale].subject} ${country.name[locale]}`}
            >
              {ASK_LABEL[locale].button}
            </LeadCaptureButton>
          </div>
          <TrustLine text={c.trustLine} className="mt-4" />
        </Container>
      </section>
    </article>
  );
}
