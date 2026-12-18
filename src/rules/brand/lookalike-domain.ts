import { BRANDS, type BrandDefinition } from "@/data/brands";
import { editDistance } from "@/lib/distance";
import {
  getMainLabel,
  isHostOrSubdomain,
  isIpHostname,
} from "@/lib/domains";
import type { ExtractedLink, Rule, RuleFinding } from "../types";

function compact(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalizeLeet(value: string): string {
  const map: Record<string, string> = {
    "0": "o",
    "1": "i",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
    "8": "b",
  };
  return value.replace(/[0134578]/g, (digit) => map[digit] ?? digit);
}

function tokenMatches(
  compactHost: string,
  segments: string[],
  token: string,
): boolean {
  const target = compact(token);
  if (!target) return false;

  // Very short tokens ("sbi", "dhl", "lic") must be their own label part, so
  // words such as "public" or "license" never match.
  if (target.length <= 3) return segments.includes(target);

  // Four-letter tokens must start a label ("hdfcbank", "gpay-rewards", "uberpromo").
  // This avoids matching words like "kubernetes" for the token "uber".
  if (target.length === 4) {
    return segments.some(
      (segment) => segment === target || segment.startsWith(target),
    );
  }

  return compactHost.includes(target);
}

function maxTypoDistance(target: string): number {
  if (target.length >= 6) return 2;
  if (target.length >= 4) return 1;
  return 0;
}

interface TypoMatch {
  target: string;
  distance: number;
}

function findTypoMatch(mainLabel: string, brand: BrandDefinition): TypoMatch | null {
  if (!mainLabel) return null;

  // Check the whole label and each hyphen/underscore part, so
  // "amaz0n-offers" and "flipkrt-sale" are compared word by word.
  const candidates = Array.from(
    new Set([mainLabel, ...mainLabel.split(/[^a-z0-9]+/).filter(Boolean)]),
  );

  let best: TypoMatch | null = null;
  for (const candidate of candidates) {
    const normalized = normalizeLeet(compact(candidate));
    if (!normalized) continue;

    for (const target of brand.typoTargets) {
      const maxDistance = maxTypoDistance(target);
      if (Math.abs(normalized.length - target.length) > maxDistance) continue;

      const distance = editDistance(normalized, target);
      if (distance <= maxDistance && (!best || distance < best.distance)) {
        best = { target, distance };
      }
    }
  }
  return best;
}

function evidenceForToken(
  hostname: string,
  brand: BrandDefinition,
  token: string,
): string[] {
  return [
    `Link host: ${hostname}`,
    `Official ${brand.name} domain: ${brand.domains[0]}`,
    `Brand name found in the domain: "${token}"`,
  ];
}

function evidenceForTypo(
  hostname: string,
  brand: BrandDefinition,
  mainLabel: string,
  typo: TypoMatch,
): string[] {
  const comparison =
    typo.distance === 0
      ? `matches "${typo.target}" exactly`
      : `is ${typo.distance} edit${typo.distance === 1 ? "" : "s"} away from "${typo.target}"`;
  return [
    `Link host: ${hostname}`,
    `Official ${brand.name} domain: ${brand.domains[0]}`,
    `Domain label "${mainLabel}" ${comparison}`,
  ];
}

function isOfficialForAnyBrand(hostname: string): boolean {
  return BRANDS.some((brand) =>
    brand.domains.some((domain) => isHostOrSubdomain(hostname, domain)),
  );
}

function checkLink(link: ExtractedLink): RuleFinding | null {
  const hostname = link.hostname;
  if (isIpHostname(hostname)) return null;
  if (isOfficialForAnyBrand(hostname)) return null;

  // Punycode can hide lookalike letters (for example a Cyrillic "a").
  if (hostname.split(".").some((label) => label.startsWith("xn--"))) {
    return {
      ruleId: lookalikeDomainRule.id,
      title: "Encoded lookalike domain",
      weight: 34,
      strong: true,
      reason:
        "The link uses a punycode (encoded) domain name. Encoded names can display as a different brand in some apps.",
      evidence: [`Link host: ${hostname}`],
    };
  }

  const compactHost = compact(hostname);
  const segments = hostname.split(/[^a-z0-9]+/).filter(Boolean);
  const mainLabel = getMainLabel(link.registrableDomain);

  for (const brand of BRANDS) {
    const token = brand.tokens.find((item) =>
      tokenMatches(compactHost, segments, item),
    );
    if (token) {
      return {
        ruleId: lookalikeDomainRule.id,
        title: `${brand.name} lookalike domain`,
        weight: 40,
        strong: true,
        reason: `${hostname} imitates ${brand.name}, but it is not an official ${brand.name} domain.`,
        evidence: evidenceForToken(hostname, brand, token),
      };
    }

    const typo = findTypoMatch(mainLabel, brand);
    if (typo) {
      return {
        ruleId: lookalikeDomainRule.id,
        title: `${brand.name} lookalike domain`,
        weight: 40,
        strong: true,
        reason: `${hostname} is a near-match for ${brand.name}, but it is not an official ${brand.name} domain.`,
        evidence: evidenceForTypo(hostname, brand, mainLabel, typo),
      };
    }
  }

  return null;
}

export const lookalikeDomainRule: Rule = {
  id: "brand.lookalike",
  title: "Lookalike brand domain",
  description:
    "Flags domains that contain a protected brand name or sit one or two edits away from an official brand domain.",
  category: "brand",
  run(input) {
    const findings: RuleFinding[] = [];
    for (const link of input.links) {
      const finding = checkLink(link);
      if (finding) findings.push(finding);
    }
    return findings;
  },
};
