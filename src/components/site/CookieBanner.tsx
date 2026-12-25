"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { href } from "@/lib/routes";
import { Button } from "@/components/ui/primitives";
import {
  loadTagManager,
  purgeTrackers,
  readConsent,
  saveConsent,
  type ConsentChoice,
} from "@/lib/consent";

const COPY = {
  fr: {
    text: "Avec votre accord, Google Analytics et le pixel Meta mesurent nos visites et nos publicités. Sinon, rien n'est chargé.",
    accept: "Accepter",
    refuse: "Refuser",
    more: "En savoir plus",
  },
  en: {
    text: "With your consent, Google Analytics and the Meta pixel measure our visits and ads. Otherwise, nothing is loaded.",
    accept: "Accept",
    refuse: "Refuse",
    more: "Learn more",
  },
} as const;

export function CookieBanner({ locale }: { locale: Locale }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const choice = readConsent();
    if (choice === "accepted") loadTagManager();
    else purgeTrackers();
    if (choice === null) setVisible(true);
  }, []);
  if (!visible) return null;
  const t = COPY[locale];
  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    if (choice === "accepted") loadTagManager();
    setVisible(false);
  };
  return (
    <div
      role="region"
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-rule bg-white px-4 py-3 shadow-float"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p className="max-w-[80ch] text-[13px] leading-snug text-mine sm:text-sm">
          {t.text}{" "}
          <Link href={href(locale, "cookies")} className="text-brand underline underline-offset-2">
            {t.more}
          </Link>
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => choose("refused")}>
            {t.refuse}
          </Button>
          <Button variant="secondary" onClick={() => choose("accepted")}>
            {t.accept}
          </Button>
        </div>
      </div>
    </div>
  );
}
