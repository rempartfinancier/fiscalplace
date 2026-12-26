"use client";

import { useId, useState } from "react";

import type { Locale, Localized } from "@/lib/i18n";
import { Badge, Button } from "@/components/ui/primitives";
import { CalWidget } from "@/components/site/CalWidget";

/**
 * Zone de question (direction D1) : la question d'abord, le courriel ensuite,
 * le contexte de page prérempli. Envoi vers /api/lead (name, email, subject,
 * message, source), puis proposition de réserver un échange via Cal.com.
 * Réponse signée au nom de l'équipe FiscalPlace, jamais d'une personne.
 */

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

interface QuestionBoxCopy {
  title: string;
  lede: string;
  question: { label: string; placeholder: string };
  email: { label: string; placeholder: string };
  name: { label: string; placeholder: string; fallback: string };
  promise: string;
  submit: string;
  sending: string;
  contextLabel: string;
  errors: { question: string; email: string };
  sent: { badge: string; title: string; body: string; bookCta: string; bookTitle: string };
  failed: { badge: string; title: string; body: string; back: string };
}

const copy: Localized<QuestionBoxCopy> = {
  fr: {
    title: "Une question sur votre situation ?",
    lede: "Écrivez-la comme vous la poseriez au téléphone. L'équipe FiscalPlace vous répond par écrit.",
    question: {
      label: "Votre question",
      placeholder: "Par exemple : j'ai perçu des dividendes étrangers en 2023 et 2024, puis-je encore les réclamer ?",
    },
    email: { label: "Votre courriel", placeholder: "vous@exemple.com" },
    name: { label: "Votre prénom (facultatif)", placeholder: "Prénom", fallback: "Visiteur du site" },
    promise: "Réponse écrite de l'équipe FiscalPlace sous 2 jours ouvrés.",
    submit: "Envoyer ma question",
    sending: "Envoi en cours…",
    contextLabel: "Page concernée",
    errors: {
      question: "Écrivez votre question en quelques mots au moins.",
      email: "Indiquez une adresse courriel valide : la réponse y sera envoyée.",
    },
    sent: {
      badge: "Question envoyée",
      title: "L'équipe FiscalPlace a bien reçu votre question",
      body: "Vous recevrez une réponse écrite sous 2 jours ouvrés. Si vous préférez en parler de vive voix, vous pouvez réserver un échange de 30 minutes.",
      bookCta: "Réserver un échange de 30 minutes",
      bookTitle: "Choisissez un créneau",
    },
    failed: {
      badge: "Échec de l'envoi",
      title: "Votre question n'a pas pu être transmise",
      body: "Une erreur technique a empêché l'envoi. Vous pouvez réessayer ou écrire à contact@fiscalplace.com.",
      back: "Revenir à ma question",
    },
  },
  en: {
    title: "A question about your situation?",
    lede: "Write it the way you would ask it over the phone. The FiscalPlace team replies in writing.",
    question: {
      label: "Your question",
      placeholder: "For example: I received foreign dividends in 2023 and 2024, can I still claim them back?",
    },
    email: { label: "Your email", placeholder: "you@example.com" },
    name: { label: "Your first name (optional)", placeholder: "First name", fallback: "Site visitor" },
    promise: "Written reply from the FiscalPlace team within 2 business days.",
    submit: "Send my question",
    sending: "Sending…",
    contextLabel: "Page",
    errors: {
      question: "Write your question in a few words at least.",
      email: "Enter a valid email address: the reply will be sent there.",
    },
    sent: {
      badge: "Question sent",
      title: "The FiscalPlace team has received your question",
      body: "You will get a written reply within 2 business days. If you would rather talk it through, you can book a 30-minute call.",
      bookCta: "Book a 30-minute call",
      bookTitle: "Pick a time slot",
    },
    failed: {
      badge: "Delivery failed",
      title: "Your question could not be sent",
      body: "A technical error prevented delivery. You can try again or email contact@fiscalplace.com.",
      back: "Back to my question",
    },
  },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function QuestionBox({
  locale,
  context,
  placeholder,
  variant = "card",
  title,
  lede,
}: {
  locale: Locale;
  /** Contexte de page, envoyé tel quel avec la question (ex. « Fiche pays : Suisse »). */
  context: string;
  placeholder?: string;
  variant?: "card" | "band";
  title?: string;
  lede?: string;
}) {
  const t = copy[locale];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [question, setQuestion] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [errors, setErrors] = useState<{ question?: string; email?: string }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [booking, setBooking] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: { question?: string; email?: string } = {};
    if (question.trim().length < 10) next.question = t.errors.question;
    if (!EMAIL_RE.test(email.trim())) next.email = t.errors.email;
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("sending");
    const path = typeof window !== "undefined" ? window.location.pathname : "";
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || t.name.fallback,
          email: email.trim(),
          subject: context,
          source: "question_box",
          message: `${question.trim()}\n\n${t.contextLabel} : ${context}${path ? ` (${path})` : ""}`,
        }),
      });
      if (res.ok) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "generate_lead", lead_source: "question_box" });
      }
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  const wrap =
    variant === "band"
      ? "border-y border-rule bg-white"
      : "rounded-[6px] border border-rule bg-white";
  const inner = variant === "band" ? "mx-auto w-full max-w-6xl px-4 py-8 sm:px-6" : "p-5 sm:p-7";
  const field = "w-full rounded-[6px] border border-rule bg-white px-3 py-2.5 text-base text-ink sm:text-[15px]";

  if (status === "sent") {
    return (
      <section className={wrap} aria-labelledby={`qb-${uid}-t`}>
        <div className={inner}>
          <div role="status" className="animate-stamp max-w-[68ch]">
            <Badge tone="gold">{t.sent.badge}</Badge>
            <h2 id={`qb-${uid}-t`} className="mt-3 font-display text-xl font-semibold text-ink sm:text-2xl">
              {t.sent.title}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-mine">{t.sent.body}</p>
            {!booking && (
              <div className="mt-4">
                <Button variant="secondary" onClick={() => setBooking(true)}>
                  {t.sent.bookCta}
                </Button>
              </div>
            )}
          </div>
          {booking && (
            <div className="mt-6">
              <p className="mb-3 font-display text-lg font-semibold text-ink">{t.sent.bookTitle}</p>
              <CalWidget
                locale={locale}
                containerId={`cal-qb-${uid}`}
                minHeight={620}
                name={name.trim() || undefined}
                email={email.trim()}
                notes={question.trim()}
              />
            </div>
          )}
        </div>
      </section>
    );
  }

  if (status === "failed") {
    return (
      <section className={wrap}>
        <div className={inner}>
          <div role="status" className="max-w-[68ch]">
            <Badge tone="red">{t.failed.badge}</Badge>
            <h2 className="mt-3 font-display text-xl font-semibold text-ink sm:text-2xl">{t.failed.title}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-mine">{t.failed.body}</p>
            <div className="mt-4">
              <Button variant="secondary" onClick={() => setStatus("idle")}>
                {t.failed.back}
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={wrap} aria-labelledby={`qb-${uid}-t`}>
      <div className={inner}>
        <div className={variant === "band" ? "grid gap-6 lg:grid-cols-[2fr_3fr] lg:items-start" : ""}>
          <div>
            <h2 id={`qb-${uid}-t`} className="font-display text-xl font-semibold text-ink sm:text-2xl">
              {title ?? t.title}
            </h2>
            <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-mine">{lede ?? t.lede}</p>
            <p className="mt-3 font-mono text-[12px] text-mine">
              {t.contextLabel} : {context}
            </p>
          </div>
          <form onSubmit={submit} noValidate className={variant === "band" ? "" : "mt-5"}>
            <label htmlFor={`qb-${uid}-q`} className="mb-1.5 block text-sm font-medium text-ink">
              {t.question.label}
            </label>
            <textarea
              id={`qb-${uid}-q`}
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={placeholder ?? t.question.placeholder}
              aria-invalid={errors.question ? true : undefined}
              aria-describedby={errors.question ? `qb-${uid}-qe` : undefined}
              className={field}
            />
            {errors.question && (
              <p id={`qb-${uid}-qe`} role="alert" className="mt-1.5 text-sm text-debit">
                {errors.question}
              </p>
            )}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`qb-${uid}-e`} className="mb-1.5 block text-sm font-medium text-ink">
                  {t.email.label}
                </label>
                <input
                  id={`qb-${uid}-e`}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  autoCapitalize="none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.email.placeholder}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? `qb-${uid}-ee` : undefined}
                  className={field}
                />
                {errors.email && (
                  <p id={`qb-${uid}-ee`} role="alert" className="mt-1.5 text-sm text-debit">
                    {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={`qb-${uid}-n`} className="mb-1.5 block text-sm font-medium text-ink">
                  {t.name.label}
                </label>
                <input
                  id={`qb-${uid}-n`}
                  type="text"
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.name.placeholder}
                  className={field}
                />
              </div>
            </div>
            <div className="mt-4 flex flex-col items-start gap-2">
              <Button type="submit" disabled={status === "sending"}>
                {status === "sending" ? t.sending : t.submit}
              </Button>
              <p className="text-[13px] text-mine">{t.promise}</p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
