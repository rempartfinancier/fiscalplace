/**
 * Choix du visiteur sur la mesure d'audience et publicitaire.
 * Seule la valeur "accepted" autorise le chargement de Google Tag Manager.
 * Les anciennes valeurs ("acknowledged", "essential-only") datent d'un bandeau qui
 * n'annonçait aucun traceur : elles ne valent pas accord, le bandeau est reposé.
 */
export const CONSENT_KEY = "fp-cookie-consent";
export type ConsentChoice = "accepted" | "refused";

export function readConsent(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "refused" ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice): void {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Stockage indisponible : le choix vaut pour la page en cours.
  }
}

const GTM_ID = "GTM-N84F9V97";

export function loadTagManager(): void {
  if (document.getElementById("gtm-script")) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = "gtm-script";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
}

/** Retrait : efface le choix et les cookies de mesure du domaine, puis recharge. */
export function resetConsent(): void {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    // Rien à effacer.
  }
  const domains = ["", `; domain=${location.hostname}`, `; domain=.${location.hostname.replace(/^www\./, "")}`];
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^(_ga|_gid|_gat|_fbp|_fbc)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
  location.reload();
}
