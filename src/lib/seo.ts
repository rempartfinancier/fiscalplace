/**
 * Règles SEO communes : domaine canonique et longueur des titres.
 */
import type { Locale } from "@/lib/i18n";
import type { CountryTaxProfile } from "@/data/countries";

/** Domaine servi en production : le domaine nu redirige vers www. */
export const SITE_URL = "https://www.fiscalplace.com";

const SUFFIX = " · FiscalPlace";

/** Ajoute la marque (gabarit du layout) seulement si le titre reste sous 60 signes. */
export function fitTitle(title: string): string | { absolute: string } {
  return title.length + SUFFIX.length <= 60 ? title : { absolute: title };
}

/** Titre court d'une fiche pays, mot clé en tête après le nom du pays. */
export function countryTitle(locale: Locale, country: CountryTaxProfile): string {
  const name = country.name[locale];
  const toRecover = country.recoveryPotential !== "none" && country.recoveryPotential !== "low";
  if (locale === "fr") {
    return toRecover
      ? `${name} : retenue à la source sur dividendes`
      : `${name} : réclamer la retenue à la source ?`;
  }
  return toRecover
    ? `${name}: dividend withholding tax refund`
    : `${name}: claim dividend withholding tax back?`;
}
