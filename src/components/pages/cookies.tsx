import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale, Localized } from "@/lib/i18n";
import { formatDate } from "@/lib/i18n";
import type { PageMeta } from "@/lib/page-registry";
import { href } from "@/lib/routes";
import { Card, Container } from "@/components/ui/primitives";
import { ConsentResetButton } from "@/components/site/ConsentResetButton";

/* ------------------------------------------------------------------ */
/* Legal-article scaffolding — duplicated in each of the five legal    */
/* page modules (foundation files are read-only and this mission only  */
/* owns the legal pages). Keep visually in sync with legalNotice,      */
/* termsOfUse, termsOfSale and privacy.                                */
/* ------------------------------------------------------------------ */

const UPDATED = "2026-12-25";
/** Same address as the contact page (src/components/site/ContactForm.tsx). */
const CONTACT_EMAIL = "contact@fiscalplace.com";

/**
 * The REAL storage inventory. These keys mirror, character for character,
 * what the code actually writes to localStorage:
 * - src/components/site/CookieBanner.tsx  → fp-cookie-consent
 * - src/components/portal/PortalContext.tsx → fp-demo-session, fp-demo-signed,
 *   fp-demo-notifs-read
 * If a key is added or removed in those files, this table must be updated.
 */
const STORAGE_KEYS = ["fp-cookie-consent", "fp-demo-session", "fp-demo-signed", "fp-demo-notifs-read"] as const;
type StorageKey = (typeof STORAGE_KEYS)[number];

function Sec({
  n,
  id,
  artLabel,
  title,
  children,
}: {
  n: number;
  id: string;
  artLabel: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 border-t border-rule pt-8">
      <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-mine">
        {artLabel} {String(n).padStart(2, "0")}
      </p>
      <h2 id={`${id}-title`} className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
        {title}
      </h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

function P({ children }: { children: ReactNode }) {
  return <p className="max-w-[72ch] text-[15px] leading-relaxed text-mine">{children}</p>;
}

function Ul({ items }: { items: string[] }) {
  return (
    <ul className="max-w-[72ch] list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-mine marker:text-brand">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Toc({ label, items }: { label: string; items: { id: string; title: string }[] }) {
  return (
    <Card as="section" className="p-5">
      <nav aria-label={label}>
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-mine">{label}</p>
        <ol className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {items.map((item, i) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="group inline-flex items-baseline gap-2 text-[15px] text-ink hover:text-brand"
              >
                <span className="font-mono text-xs text-mine group-hover:text-brand">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{item.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </Card>
  );
}

const TH_CLASS = "px-4 py-3 font-mono text-xs font-medium uppercase tracking-wide text-mine";

/* ------------------------------------------------------------------ */
/* Copy                                                                */
/* ------------------------------------------------------------------ */

interface CookiesCopy {
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  h1: string;
  updatedLabel: string;
  artLabel: string;
  lede: string;
  tocLabel: string;
  approach: { title: string; p: string[] };
  inventory: {
    title: string;
    intro: string;
    caption: string;
    colName: string;
    colPurpose: string;
    colDuration: string;
    purposes: Record<StorageKey, string>;
    duration: string;
    note: string;
  };
  notUsed: { title: string; intro: string; items: string[] };
  future: { title: string; p: string[] };
  clearing: { title: string; p: string[] };
  contact: {
    title: string;
    body: (privacy: ReactNode) => ReactNode;
    privacyLabel: string;
    emailIntro: string;
    formLink: string;
  };
}

const copy: Localized<CookiesCopy> = {
  fr: {
    metaTitle: "Politique de cookies",
    metaDescription:
      "L'inventaire exact de ce que fiscalplace.com stocke dans votre navigateur : les stockages nécessaires au site, et les cookies de mesure Google Analytics et Meta, déposés seulement avec votre accord.",
    kicker: "Légal",
    h1: "Politique de cookies",
    updatedLabel: "Dernière mise à jour",
    artLabel: "Art.",
    lede: "La version courte : aucun outil de mesure n'est chargé sans votre accord. La version longue tient sur cette page : ce que votre navigateur stocke quand vous utilisez fiscalplace.com.",
    tocLabel: "Sommaire",
    approach: {
      title: "Notre approche",
      p: [
        "Deux types de stockage existent sur ce site : ceux qui sont nécessaires à son fonctionnement, et les outils de mesure (Google Analytics et pixel Meta, chargés par Google Tag Manager), qui ne s'activent qu'avec votre accord.",
        "Tant que vous n'avez pas accepté, et si vous refusez, Google Tag Manager n'est pas chargé. Refuser ne ferme aucune page.",
      ],
    },
    inventory: {
      title: "L'inventaire exact",
      intro:
        "Sans votre accord, fiscalplace.com ne dépose aucun cookie. Pour fonctionner, il utilise quatre entrées de stockage local (localStorage), une technologie du navigateur soumise aux mêmes exigences de transparence que les cookies. Les voici, toutes :",
      caption: "Inventaire des stockages du navigateur : nom, finalité, durée",
      colName: "Nom",
      colPurpose: "Finalité",
      colDuration: "Durée",
      purposes: {
        "fp-cookie-consent":
          "Retient votre choix (accepter ou refuser la mesure) pour ne pas réafficher le bandeau à chaque visite.",
        "fp-demo-session":
          "Retient que vous avez ouvert l'espace client de démonstration, pour ne pas rejouer l'écran d'entrée.",
        "fp-demo-signed":
          "Retient les signatures de mandat simulées dans la démonstration — données entièrement fictives.",
        "fp-demo-notifs-read":
          "Retient que les notifications de démonstration ont été marquées comme lues.",
      },
      duration: "Jusqu'à suppression par vous — le stockage local n'expire pas de lui-même.",
      note: "Aucune de ces entrées ne contient de donnée permettant de vous identifier ; aucune de ces quatre entrées ne quitte votre navigateur.",
    },
    notUsed: {
      title: "Mesure d'audience et publicité, avec votre accord",
      intro: "Si vous acceptez, et seulement dans ce cas :",
      items: [
        "Google Analytics mesure la fréquentation du site (cookies _ga et _ga_GYZXPJ8ZJ9, conservés jusqu'à 2 ans) ;",
        "le pixel Meta mesure l'efficacité de nos publicités sur Facebook et Instagram (cookie _fbp, conservé 90 jours) ;",
        "Google et Meta reçoivent des données de navigation et peuvent les traiter hors de l'Union européenne.",
      ],
    },
    future: {
      title: "Changer d'avis",
      p: [
        "Vous pouvez revenir sur votre choix à tout moment avec le bouton ci-dessous : la page se recharge, les cookies de mesure du site sont effacés et le bandeau revient.",
      ],
    },
    clearing: {
      title: "Effacer ces stockages",
      p: [
        "Vous pouvez supprimer ces entrées à tout moment via les réglages de votre navigateur (« effacer les données de site »). Conséquences, honnêtement modestes : le bandeau réapparaîtra et l'état de la démonstration sera réinitialisé. Rien d'autre.",
      ],
    },
    contact: {
      title: "Contact",
      body: (privacy) => (
        <>
          Pour la vue d'ensemble des traitements de données — dossier fiscal, KYC, durées de
          conservation, droits RGPD — consultez la {privacy}.
        </>
      ),
      privacyLabel: "politique de confidentialité",
      emailIntro: "Pour toute question sur cette politique :",
      formLink: "Ou passez par la page contact",
    },
  },
  en: {
    metaTitle: "Cookie Policy",
    metaDescription:
      "The exact inventory of what fiscalplace.com stores in your browser: the storage the site needs, plus the Google Analytics and Meta measurement cookies, set only with your consent.",
    kicker: "Legal",
    h1: "Cookie Policy",
    updatedLabel: "Last updated",
    artLabel: "Art.",
    lede: "The short version: no measurement tool is loaded without your consent. The long version fits on this page: what your browser stores when you use fiscalplace.com.",
    tocLabel: "Contents",
    approach: {
      title: "Our approach",
      p: [
        "The site uses two kinds of storage: what it needs to work, and measurement tools (Google Analytics and the Meta pixel, loaded through Google Tag Manager), which are only activated with your consent.",
        "Until you accept, and if you refuse, Google Tag Manager is not loaded. Refusing does not close any page.",
      ],
    },
    inventory: {
      title: "The exact inventory",
      intro:
        "Without your consent, fiscalplace.com sets no cookies. To work, it uses four local-storage entries (localStorage), a browser technology subject to the same transparency requirements as cookies. Here they are, all of them:",
      caption: "Browser storage inventory: name, purpose, duration",
      colName: "Name",
      colPurpose: "Purpose",
      colDuration: "Duration",
      purposes: {
        "fp-cookie-consent":
          "Remembers your choice (accept or refuse measurement) so the banner is not shown again on every visit.",
        "fp-demo-session":
          "Remembers that you opened the demo client area, so the entry screen is not replayed.",
        "fp-demo-signed":
          "Remembers the mandate signatures simulated in the demo — entirely fictitious data.",
        "fp-demo-notifs-read": "Remembers that the demo notifications were marked as read.",
      },
      duration: "Until you delete it — local storage does not expire on its own.",
      note: "None of these entries contains data that could identify you; none of these four entries leaves your browser.",
    },
    notUsed: {
      title: "Audience and advertising measurement, with your consent",
      intro: "If you accept, and only then:",
      items: [
        "Google Analytics measures site traffic (_ga and _ga_GYZXPJ8ZJ9 cookies, kept for up to 2 years);",
        "the Meta pixel measures the performance of our ads on Facebook and Instagram (_fbp cookie, kept for 90 days);",
        "Google and Meta receive browsing data and may process it outside the European Union.",
      ],
    },
    future: {
      title: "Changing your mind",
      p: [
        "You can change your choice at any time with the button below: the page reloads, the site's measurement cookies are deleted and the banner comes back.",
      ],
    },
    clearing: {
      title: "Clearing this storage",
      p: [
        "You can delete these entries at any time through your browser settings (“clear site data”). The consequences, honestly modest: the banner will reappear and the demo state will reset. Nothing else.",
      ],
    },
    contact: {
      title: "Contact",
      body: (privacy) => (
        <>
          For the full picture of data processing — tax file, KYC, retention periods, GDPR rights —
          see the {privacy}.
        </>
      ),
      privacyLabel: "privacy policy",
      emailIntro: "For any question about this policy:",
      formLink: "Or use the contact page",
    },
  },
};

/* ------------------------------------------------------------------ */
/* Meta + page                                                         */
/* ------------------------------------------------------------------ */

export function getMeta(locale: Locale): PageMeta {
  const t = copy[locale];
  return { title: t.metaTitle, description: t.metaDescription };
}

export default function Page({ locale }: { locale: Locale }) {
  const t = copy[locale];

  const sections = [
    { id: "approach", title: t.approach.title },
    { id: "inventory", title: t.inventory.title },
    { id: "not-used", title: t.notUsed.title },
    { id: "future", title: t.future.title },
    { id: "clearing", title: t.clearing.title },
    { id: "contact", title: t.contact.title },
  ];

  const linkClass = "text-brand underline underline-offset-4 hover:text-brand-deep";

  return (
    <article>
      <Container className="py-12 sm:py-16">
        <div className="mx-auto max-w-[76ch]">
          <header>
            <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-mine">
              {t.kicker}
            </p>
            <h1 className="font-display text-3xl font-semibold text-ink text-balance sm:text-4xl">
              {t.h1}
            </h1>
            <p className="mt-3 font-mono text-[13px] text-mine">
              {t.updatedLabel} · {formatDate(UPDATED, locale)}
            </p>
            <p className="mt-5 max-w-[72ch] text-[16px] leading-relaxed text-mine">{t.lede}</p>
          </header>

          <div className="mt-8">
            <Toc label={t.tocLabel} items={sections} />
          </div>

          <div className="mt-10 space-y-10">
            <Sec n={1} id="approach" artLabel={t.artLabel} title={t.approach.title}>
              {t.approach.p.map((p) => (
                <P key={p}>{p}</P>
              ))}
            </Sec>

            <Sec n={2} id="inventory" artLabel={t.artLabel} title={t.inventory.title}>
              <P>{t.inventory.intro}</P>
              <div className="overflow-x-auto rounded-[6px] border border-rule">
                <table className="w-full min-w-[640px] border-collapse bg-white text-left text-[15px]">
                  <caption className="sr-only">{t.inventory.caption}</caption>
                  <thead>
                    <tr className="border-b border-rule">
                      <th scope="col" className={TH_CLASS}>
                        {t.inventory.colName}
                      </th>
                      <th scope="col" className={TH_CLASS}>
                        {t.inventory.colPurpose}
                      </th>
                      <th scope="col" className={TH_CLASS}>
                        {t.inventory.colDuration}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {STORAGE_KEYS.map((key) => (
                      <tr key={key} className="border-b border-rule last:border-b-0 align-top">
                        <th scope="row" className="px-4 py-3 font-mono text-[13px] font-normal text-ink">
                          {key}
                        </th>
                        <td className="px-4 py-3 text-[14px] text-mine">{t.inventory.purposes[key]}</td>
                        <td className="px-4 py-3 text-[14px] text-mine">{t.inventory.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <P>{t.inventory.note}</P>
            </Sec>

            <Sec n={3} id="not-used" artLabel={t.artLabel} title={t.notUsed.title}>
              <P>{t.notUsed.intro}</P>
              <Ul items={t.notUsed.items} />
            </Sec>

            <Sec n={4} id="future" artLabel={t.artLabel} title={t.future.title}>
              {t.future.p.map((p) => (
                <P key={p}>{p}</P>
              ))}
              <ConsentResetButton locale={locale} />
            </Sec>

            <Sec n={5} id="clearing" artLabel={t.artLabel} title={t.clearing.title}>
              {t.clearing.p.map((p) => (
                <P key={p}>{p}</P>
              ))}
            </Sec>

            <Sec n={6} id="contact" artLabel={t.artLabel} title={t.contact.title}>
              <P>
                {t.contact.body(
                  <Link href={href(locale, "privacy")} className={linkClass}>
                    {t.contact.privacyLabel}
                  </Link>,
                )}
              </P>
              <P>{t.contact.emailIntro}</P>
              <p>
                <a href={`mailto:${CONTACT_EMAIL}`} className={`font-mono text-[15px] ${linkClass}`}>
                  {CONTACT_EMAIL}
                </a>
              </p>
              <P>
                <Link
                  href={href(locale, "contact")}
                  className="font-medium text-brand hover:underline underline-offset-4"
                >
                  {t.contact.formLink} →
                </Link>
              </P>
            </Sec>
          </div>
        </div>
      </Container>
    </article>
  );
}
