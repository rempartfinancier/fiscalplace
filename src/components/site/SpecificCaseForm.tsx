"use client";

import Link from "next/link";
import { useState } from "react";

import type { Locale, Localized } from "@/lib/i18n";
import { href } from "@/lib/routes";
import { Badge, Button, Card, TrustLine } from "@/components/ui/primitives";

/**
 * Qualification form of the "specific cases" page — grafted onto the existing
 * /api/lead pipeline (same endpoint and contract as ContactForm.tsx), with a
 * dedicated subject + source tag so the CRM and the internal notification can
 * tell these requests apart from ordinary contact messages.
 *
 * The structured answers are folded into the single `message` field the
 * endpoint accepts: no API change, no new storage, no document upload.
 */

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/** Dedicated subject / source tag — read by /api/lead, never shown to the visitor. */
const LEAD_SUBJECT = "dossier-specifique";
const LEAD_SOURCE = "dossier_specifique";

const CONTACT_EMAIL = "contact@fiscalplace.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type HolderKey = "company" | "structure" | "individual" | "other";
const HOLDER_KEYS: HolderKey[] = ["company", "structure", "individual", "other"];

/** Internal labels of the relayed message (read by the FiscalPlace team, not by visitors). */
const INTERNAL_HOLDER: Record<HolderKey, string> = {
  company: "Société",
  structure: "Holding ou structure de détention",
  individual: "Particulier, situation hors parcours standard",
  other: "Autre",
};

interface FormCopy {
  fields: {
    name: { label: string; placeholder: string };
    email: { label: string; placeholder: string };
    holder: { label: string; options: Record<HolderKey, string> };
    residence: { label: string; placeholder: string };
    sources: { label: string; placeholder: string };
    custodian: { label: string; placeholder: string };
    amounts: { label: string; placeholder: string };
    years: { label: string; placeholder: string };
    message: { label: string; placeholder: string; hint: string };
  };
  optional: string;
  errors: { name: string; email: string; message: string; summary: string };
  submit: string;
  sending: string;
  trust: string;
  privacyBefore: string;
  privacyLink: string;
  privacyAfter: string;
  sent: { badge: string; title: string; body: string; back: string };
  failed: {
    badge: string;
    title: string;
    body: string;
    fallbackBefore: string;
    fallbackAfter: string;
    back: string;
  };
}

const copy: Localized<FormCopy> = {
  fr: {
    fields: {
      name: { label: "Votre nom", placeholder: "Prénom et nom" },
      email: { label: "Votre email", placeholder: "vous@exemple.com" },
      holder: {
        label: "Qui détient les titres ?",
        options: {
          company: "Une société",
          structure: "Une holding ou une structure de détention",
          individual: "Un particulier, dans une situation hors parcours standard",
          other: "Autre",
        },
      },
      residence: {
        label: "Pays de résidence fiscale du détenteur",
        placeholder: "Par exemple : Espagne",
      },
      sources: {
        label: "Pays des sociétés qui versent les dividendes",
        placeholder: "Par exemple : Suisse, Italie",
      },
      custodian: {
        label: "Courtier ou dépositaire",
        placeholder: "Le nom de l'établissement suffit",
      },
      amounts: {
        label: "Ordre de grandeur des dividendes ou des retenues",
        placeholder: "Par exemple : environ 60 000 € de dividendes bruts par an",
      },
      years: { label: "Années concernées", placeholder: "Par exemple : 2023 à 2025" },
      message: {
        label: "Votre situation, en quelques lignes",
        placeholder:
          "Qui détient quoi, par l'intermédiaire de qui, et ce qui vous fait penser que la retenue prélevée dépasse ce qui était dû.",
        hint: "Ne joignez aucun document et n'indiquez ni numéro fiscal ni coordonnées bancaires : nous vous dirons quelles pièces transmettre, et par quel canal.",
      },
    },
    optional: "facultatif",
    errors: {
      name: "Indiquez votre nom pour que nous sachions à qui répondre.",
      email: "Indiquez une adresse email valide : c'est là que la réponse arrivera.",
      message: "Décrivez votre situation en une phrase au moins.",
      summary: "Le formulaire contient des erreurs : corrigez les champs signalés ci-dessus.",
    },
    submit: "Envoyer la description de mon dossier",
    sending: "Envoi en cours…",
    trust: "Aucun paiement sans devis accepté · Réponse écrite · FR / EN",
    privacyBefore: "Ces informations servent uniquement à répondre à votre demande. Voir notre",
    privacyLink: "politique de confidentialité",
    privacyAfter: ".",
    sent: {
      badge: "Demande envoyée",
      title: "Votre description nous est bien parvenue",
      body: "Nous la lisons et nous vous répondons par écrit : parcours standard, dossier spécifique avec devis, ou dossier que nous ne sommes pas en mesure de traiter. Rien n'est dû à ce stade.",
      back: "Revenir au formulaire",
    },
    failed: {
      badge: "Échec de l'envoi",
      title: "Cette demande n'a pas pu être transmise",
      body: "Une erreur technique a empêché l'envoi : rien ne nous est parvenu.",
      fallbackBefore: "Vous pouvez nous écrire directement à",
      fallbackAfter: "en reprenant les mêmes éléments.",
      back: "Revenir au formulaire",
    },
  },
  en: {
    fields: {
      name: { label: "Your name", placeholder: "First and last name" },
      email: { label: "Your email", placeholder: "you@example.com" },
      holder: {
        label: "Who holds the shares?",
        options: {
          company: "A company",
          structure: "A holding company or holding structure",
          individual: "An individual whose situation falls outside the standard route",
          other: "Other",
        },
      },
      residence: {
        label: "Holder's country of tax residence",
        placeholder: "For example: Spain",
      },
      sources: {
        label: "Countries of the companies paying the dividends",
        placeholder: "For example: Switzerland, Italy",
      },
      custodian: {
        label: "Broker or custodian",
        placeholder: "The name of the institution is enough",
      },
      amounts: {
        label: "Rough size of the dividends or of the tax withheld",
        placeholder: "For example: about €60,000 of gross dividends a year",
      },
      years: { label: "Years concerned", placeholder: "For example: 2023 to 2025" },
      message: {
        label: "Your situation, in a few lines",
        placeholder:
          "Who holds what, through whom, and why you believe more tax was withheld than was due.",
        hint: "Do not attach documents and do not give tax numbers or bank details: we will tell you which documents to send, and through which channel.",
      },
    },
    optional: "optional",
    errors: {
      name: "Tell us your name so we know who to reply to.",
      email: "Enter a valid email address: that is where the reply will land.",
      message: "Describe your situation in at least one sentence.",
      summary: "The form has errors: please fix the highlighted fields above.",
    },
    submit: "Send my case description",
    sending: "Sending…",
    trust: "No payment without an accepted quote · Written reply · FR / EN",
    privacyBefore: "This information is used only to answer your request. See our",
    privacyLink: "privacy policy",
    privacyAfter: ".",
    sent: {
      badge: "Request sent",
      title: "Your description has reached us",
      body: "We read it and reply in writing: standard route, complex claim with a quote, or a case we cannot handle. Nothing is due at this stage.",
      back: "Back to the form",
    },
    failed: {
      badge: "Delivery failed",
      title: "This request could not be sent",
      body: "A technical error prevented delivery: nothing reached us.",
      fallbackBefore: "You can email us directly at",
      fallbackAfter: "with the same details.",
      back: "Back to the form",
    },
  },
};

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const INPUT_CLASS =
  "w-full rounded-[6px] border border-rule bg-white px-3 py-2.5 text-base sm:text-[15px] text-ink";
const LABEL_CLASS = "mb-1.5 block text-sm font-medium text-ink";

export function SpecificCaseForm({ locale }: { locale: Locale }) {
  const t = copy[locale];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [holder, setHolder] = useState<HolderKey>("company");
  const [residence, setResidence] = useState("");
  const [sources, setSources] = useState("");
  const [custodian, setCustodian] = useState("");
  const [amounts, setAmounts] = useState("");
  const [years, setYears] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (name.trim().length === 0) next.name = t.errors.name;
    if (!EMAIL_RE.test(email.trim())) next.email = t.errors.email;
    if (message.trim().length < 10) next.message = t.errors.message;
    return next;
  }

  /** Folds the structured answers into the single message the endpoint relays. */
  function buildMessage(): string {
    const line = (label: string, value: string) =>
      value.trim() ? `${label} : ${value.trim()}` : null;
    return [
      `Détenteur : ${INTERNAL_HOLDER[holder]}`,
      line("Résidence fiscale du détenteur", residence),
      line("Pays sources", sources),
      line("Courtier / dépositaire", custodian),
      line("Ordre de grandeur", amounts),
      line("Années", years),
      `Langue du visiteur : ${locale}`,
      "",
      message.trim(),
    ]
      .filter((l): l is string => l !== null)
      .join("\n");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: LEAD_SUBJECT,
          source: LEAD_SOURCE,
          message: buildMessage(),
        }),
      });
      if (res.ok && typeof window !== "undefined") {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "generate_lead" });
      }
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  function reset() {
    setStatus("idle");
    setErrors({});
  }

  if (status === "sent" || status === "failed") {
    const c = status === "sent" ? t.sent : t.failed;
    return (
      <div role="status" className="animate-stamp rounded-[6px] border border-rule bg-white p-5 sm:p-8">
        <Badge tone={status === "sent" ? "gold" : "red"}>{c.badge}</Badge>
        <h3 className="mt-3 font-display text-2xl font-semibold text-ink">{c.title}</h3>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-mine">{c.body}</p>
        {status === "failed" && (
          <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-mine">
            {t.failed.fallbackBefore}{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-mono text-brand underline underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            {t.failed.fallbackAfter}
          </p>
        )}
        <div className="mt-5">
          <Button variant="secondary" onClick={reset}>
            {c.back}
          </Button>
        </div>
      </div>
    );
  }

  const hasErrors = Object.keys(errors).length > 0;
  const optional = <span className="font-normal text-mine"> ({t.optional})</span>;

  return (
    <Card className="p-5 sm:p-8">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="specific-name" className={LABEL_CLASS}>
              {t.fields.name.label}
            </label>
            <input
              id="specific-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.fields.name.placeholder}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "specific-name-error" : undefined}
              className={INPUT_CLASS}
            />
            {errors.name && (
              <p id="specific-name-error" role="alert" className="mt-1.5 text-sm text-debit">
                {errors.name}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="specific-email" className={LABEL_CLASS}>
              {t.fields.email.label}
            </label>
            <input
              id="specific-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.fields.email.placeholder}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "specific-email-error" : undefined}
              className={INPUT_CLASS}
            />
            {errors.email && (
              <p id="specific-email-error" role="alert" className="mt-1.5 text-sm text-debit">
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="specific-holder" className={LABEL_CLASS}>
            {t.fields.holder.label}
          </label>
          <select
            id="specific-holder"
            value={holder}
            onChange={(e) => setHolder(e.target.value as HolderKey)}
            className={INPUT_CLASS}
          >
            {HOLDER_KEYS.map((key) => (
              <option key={key} value={key}>
                {t.fields.holder.options[key]}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="specific-residence" className={LABEL_CLASS}>
              {t.fields.residence.label}
              {optional}
            </label>
            <input
              id="specific-residence"
              type="text"
              value={residence}
              onChange={(e) => setResidence(e.target.value)}
              placeholder={t.fields.residence.placeholder}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="specific-sources" className={LABEL_CLASS}>
              {t.fields.sources.label}
              {optional}
            </label>
            <input
              id="specific-sources"
              type="text"
              value={sources}
              onChange={(e) => setSources(e.target.value)}
              placeholder={t.fields.sources.placeholder}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="specific-custodian" className={LABEL_CLASS}>
              {t.fields.custodian.label}
              {optional}
            </label>
            <input
              id="specific-custodian"
              type="text"
              value={custodian}
              onChange={(e) => setCustodian(e.target.value)}
              placeholder={t.fields.custodian.placeholder}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="specific-years" className={LABEL_CLASS}>
              {t.fields.years.label}
              {optional}
            </label>
            <input
              id="specific-years"
              type="text"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              placeholder={t.fields.years.placeholder}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="specific-amounts" className={LABEL_CLASS}>
            {t.fields.amounts.label}
            {optional}
          </label>
          <input
            id="specific-amounts"
            type="text"
            value={amounts}
            onChange={(e) => setAmounts(e.target.value)}
            placeholder={t.fields.amounts.placeholder}
            className={INPUT_CLASS}
          />
        </div>

        <div className="mt-4">
          <label htmlFor="specific-message" className={LABEL_CLASS}>
            {t.fields.message.label}
          </label>
          <textarea
            id="specific-message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.fields.message.placeholder}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={
              errors.message
                ? "specific-message-error specific-message-hint"
                : "specific-message-hint"
            }
            className={INPUT_CLASS}
          />
          <p id="specific-message-hint" className="mt-1.5 text-xs text-mine">
            {t.fields.message.hint}
          </p>
          {errors.message && (
            <p id="specific-message-error" role="alert" className="mt-1.5 text-sm text-debit">
              {errors.message}
            </p>
          )}
        </div>

        {hasErrors && (
          <p role="alert" className="mt-4 text-sm text-debit">
            {t.errors.summary}
          </p>
        )}

        <div className="mt-5 flex flex-col items-start gap-2">
          <Button type="submit" disabled={status === "sending"}>
            {status === "sending" ? t.sending : t.submit}
          </Button>
          <TrustLine text={t.trust} />
          <p className="text-xs text-mine">
            {t.privacyBefore}{" "}
            <Link
              href={href(locale, "privacy")}
              className="text-brand underline underline-offset-4"
            >
              {t.privacyLink}
            </Link>
            {t.privacyAfter}
          </p>
        </div>
      </form>
    </Card>
  );
}
