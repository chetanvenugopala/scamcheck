import { extractLinksFromNormalized, normalizeText } from "@/lib/extract-links";
import type {
  DomainAgeLookupResult,
  LookupDomainAge,
  Rule,
  RuleContext,
  RuleFinding,
  RuleInput,
} from "@/rules/types";

export const FIXED_NOW = new Date("2026-12-17T10:00:00.000Z");

/** Builds the same RuleInput the analyzer builds. */
export function makeInput(text: string): RuleInput {
  const normalizedText = normalizeText(text);
  return {
    text,
    normalizedText,
    links: extractLinksFromNormalized(normalizedText),
  };
}

export function makeContext(lookup?: LookupDomainAge): RuleContext {
  return {
    now: FIXED_NOW,
    lookupDomainAge:
      lookup ??
      (async (domain) => ({
        status: "unavailable",
        domain,
        reason: "Lookup not configured in this test.",
      })),
  };
}

/** A lookup backed by a plain object, with a log of requested domains. */
export function fakeLookup(
  results: Record<string, Partial<DomainAgeLookupResult>> = {},
): { lookup: LookupDomainAge; calls: string[] } {
  const calls: string[] = [];
  const lookup: LookupDomainAge = async (domain) => {
    calls.push(domain);
    const preset = results[domain];
    if (!preset) return { status: "not-found", domain };
    return { domain, ...preset } as DomainAgeLookupResult;
  };
  return { lookup, calls };
}

export async function runRule(
  rule: Rule,
  text: string,
  context: RuleContext = makeContext(),
): Promise<RuleFinding[]> {
  return await rule.run(makeInput(text), context);
}

export function finding(overrides: Partial<RuleFinding> = {}): RuleFinding {
  return {
    ruleId: "test.rule",
    title: "Test finding",
    weight: 10,
    reason: "Test reason.",
    evidence: ["Test evidence"],
    strong: false,
    ...overrides,
  };
}
