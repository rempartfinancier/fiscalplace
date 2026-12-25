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

/**
 * Efface les cookies Google Analytics et Meta du domaine. Appelée au retrait et à
 * chaque chargement tant que le choix n'est pas un accord.
 */
export function purgeTrackers(): void {
  const host = location.hostname;
  const parent = host.split(".").slice(-2).join(".");
  const domains = ["", `; domain=${host}`, `; domain=.${parent}`];
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!/^(_ga|_gid|_gat|_gcl|_fbp|_fbc)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
}

/** Retrait : efface le choix et les cookies de mesure du domaine, puis recharge. */
export function resetConsent(): void {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    // Rien à effacer.
  }
  const w = window as unknown as Record<string, unknown> & { fbq?: (...a: unknown[]) => void };
  w["ga-disable-G-GYZXPJ8ZJ9"] = true; // aucun envoi GA pendant le déchargement
  w.fbq?.("consent", "revoke");
  purgeTrackers();
  location.reload();
}
