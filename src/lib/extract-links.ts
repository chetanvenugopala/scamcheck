import { getRegistrableDomain, isIpHostname, normalizeHostname } from "./domains";
import type { ExtractedLink } from "@/rules/types";

export const MAX_EXTRACTED_LINKS = 10;

// Full URLs first, then bare domains such as "paytm-kyc.xyz/verify" or "www.amazon.in".
const CANDIDATE_PATTERN =
  /(?:https?:\/\/|www\.)[^\s<>"'`]+|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,24}|xn--[a-z0-9-]{2,59})(?::\d{2,5})?(?:\/[^\s<>"'`]*)?/gi;

const TRAILING_PUNCTUATION = /[.,;:!?)\]}>'"”’]+$/;

/**
 * Cleans common "defanging" tricks so links can be parsed:
 *   hxxps://paytm-kyc[.]xyz  ->  https://paytm-kyc.xyz
 * Also removes zero-width characters.
 */
export function normalizeText(text: string): string {
  return text
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\bhxxp(s?)(?=\[?:\/\/)/gi, (_match, secure: string) =>
      secure ? "https" : "http",
    )
    .replace(/\[:\]/g, ":")
    .replace(/\[\/\]/g, "/")
    .replace(/\[(?:\.|dot)\]|\((?:\.|dot)\)|\{\.\}/gi, ".");
}

function toLink(candidate: string): ExtractedLink | null {
  let absolute = candidate;
  if (/^www\./i.test(absolute)) absolute = `https://${absolute}`;
  else if (!/^https?:\/\//i.test(absolute)) absolute = `https://${absolute}`;

  let url: URL;
  try {
    url = new URL(absolute);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const hostname = normalizeHostname(url.hostname);
  if (!hostname) return null;

  const ip = isIpHostname(hostname);
  if (!ip && !hostname.includes(".")) return null;

  return {
    raw: candidate,
    href: url.toString(),
    hostname,
    registrableDomain: getRegistrableDomain(hostname),
    path: `${url.pathname}${url.search}`,
  };
}

/**
 * Extracts unique http(s) links from text that has already been normalized.
 * Email addresses are skipped. The last punctuation mark of a sentence is
 * not treated as part of the link.
 */
export function extractLinksFromNormalized(text: string): ExtractedLink[] {
  const links: ExtractedLink[] = [];
  const seen = new Set<string>();

  CANDIDATE_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = CANDIDATE_PATTERN.exec(text)) !== null) {
    if (links.length >= MAX_EXTRACTED_LINKS) break;

    const start = match.index;
    const before = start > 0 ? text[start - 1] : "";
    // Skip "name@example.com".
    if (before === "@") continue;

    // Skip bare domains that are part of an unsupported scheme, such as
    // "ftp://example.com/file". Full http(s) URLs start at the scheme itself.
    const beforeWindow = text.slice(Math.max(0, start - 16), start);
    if (/[a-z][a-z0-9+.-]*:\/\/$/i.test(beforeWindow)) continue;

    const candidate = match[0].replace(TRAILING_PUNCTUATION, "");
    if (!candidate) continue;

    const link = toLink(candidate);
    if (!link || seen.has(link.href)) continue;

    seen.add(link.href);
    links.push(link);
  }

  return links;
}

export function extractLinks(text: string): ExtractedLink[] {
  return extractLinksFromNormalized(normalizeText(text));
}
