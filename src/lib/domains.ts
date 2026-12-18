/**
 * Small, dependency-free domain helpers.
 * This is not a full public-suffix list, but it covers the suffixes Indian
 * sites and the brand list use.
 */

const MULTI_PART_SUFFIXES = new Set([
  "co.in",
  "org.in",
  "net.in",
  "ac.in",
  "gov.in",
  "res.in",
  "edu.in",
  "firm.in",
  "gen.in",
  "ind.in",
  "co.uk",
  "org.uk",
  "ac.uk",
  "gov.uk",
  "com.au",
  "net.au",
  "org.au",
  "co.jp",
  "com.br",
  "com.sg",
  "com.my",
  "com.pk",
  "com.bd",
  "com.np",
  "co.za",
  "com.ae",
  "co.nz",
  "com.mx",
  "com.tr",
  "com.cn",
  "com.hk",
]);

const IPV4_PATTERN = /^(?:\d{1,3}\.){3}\d{1,3}$/;

export function normalizeHostname(hostname: string): string {
  return hostname.trim().toLowerCase().replace(/\.+$/, "");
}

export function isIpHostname(hostname: string): boolean {
  const host = normalizeHostname(hostname);
  if (IPV4_PATTERN.test(host)) return true;
  const withoutBrackets =
    host.startsWith("[") && host.endsWith("]") ? host.slice(1, -1) : host;
  return withoutBrackets.includes(":");
}

/** Returns true when host equals base or is a real subdomain of base. */
export function isHostOrSubdomain(host: string, base: string): boolean {
  const normalizedHost = normalizeHostname(host);
  const normalizedBase = normalizeHostname(base);
  return (
    normalizedHost === normalizedBase ||
    normalizedHost.endsWith(`.${normalizedBase}`)
  );
}

/**
 * "www.Paytm-kyc.co.in" -> "paytm-kyc.co.in"
 * "paytm-kyc.xyz" -> "paytm-kyc.xyz"
 */
export function getRegistrableDomain(hostname: string): string {
  const host = normalizeHostname(hostname);
  if (!host || isIpHostname(host)) return host;

  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return parts.join(".");

  const lastTwo = parts.slice(-2).join(".");
  if (MULTI_PART_SUFFIXES.has(lastTwo)) {
    return parts.slice(-3).join(".");
  }
  return lastTwo;
}

/** The brand-owned label of a registrable domain ("paytm" in paytm.co.in). */
export function getMainLabel(registrableDomain: string): string {
  if (!registrableDomain || isIpHostname(registrableDomain)) return "";
  return registrableDomain.split(".")[0] ?? "";
}
