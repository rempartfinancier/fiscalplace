"use client";

import type { Locale } from "@/lib/i18n";
import { resetConsent } from "@/lib/consent";
import { Button } from "@/components/ui/primitives";

const LABEL = { fr: "Modifier mon choix", en: "Change my choice" } as const;

export function ConsentResetButton({ locale }: { locale: Locale }) {
  return (
    <Button variant="secondary" onClick={resetConsent}>
      {LABEL[locale]}
    </Button>
  );
}
