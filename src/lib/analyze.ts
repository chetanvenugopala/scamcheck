import { getEnabledRules } from "@/rules/registry";
import { scoreFindings } from "@/rules/scoring";
import type {
  DomainAgeLookupResult,
  DomainCheckSummary,
  LookupDomainAge,
  RiskReport,
  Rule,
  RuleContext,
  RuleFinding,
  RuleInput,
} from "@/rules/types";
import { extractLinksFromNormalized, normalizeText } from "./extract-links";
import { defaultLookupDomainAge } from "./rdap";

export interface AnalyzeOptions {
  now?: Date;
  /** Override the RDAP lookup, for tests or other data sources. */
  lookupDomainAge?: LookupDomainAge;
  /** Override the rule list, for tests or feature flags. */
  rules?: Rule[];
}

/**
 * Runs every enabled rule against one message, then turns the findings into a
 * risk level. This is the only place that knows about both rules and scoring.
 */
export async function analyzeMessage(
  text: string,
  options: AnalyzeOptions = {},
): Promise<RiskReport> {
  const trimmed = text.trim();
  const normalizedText = normalizeText(trimmed);
  const links = extractLinksFromNormalized(normalizedText);
  const now = options.now ?? new Date();
  const baseLookup = options.lookupDomainAge ?? defaultLookupDomainAge;

  // Share one lookup per domain between rules. A lookup that throws becomes
  // an "unavailable" result instead of failing the whole check.
  const lookupPromises = new Map<string, Promise<DomainAgeLookupResult>>();
  const lookupDomainAge: LookupDomainAge = (domain) => {
    const key = domain.toLowerCase();
    let pending = lookupPromises.get(key);
    if (!pending) {
      pending = Promise.resolve()
        .then(() => baseLookup(key))
        .catch((): DomainAgeLookupResult => ({
          status: "unavailable",
          domain: key,
          reason: "Domain age lookup failed.",
        }));
      lookupPromises.set(key, pending);
    }
    return pending;
  };

  const context: RuleContext = { now, lookupDomainAge };
  const input: RuleInput = { text: trimmed, normalizedText, links };
  const rules = (options.rules ?? getEnabledRules()).filter(
    (rule) => rule.enabled !== false,
  );

  // Rules run in parallel and are isolated: one broken rule cannot stop others.
  const outcomes = await Promise.all(
    rules.map(async (rule) => {
      try {
        const findings = await rule.run(input, context);
        return {
          ruleId: rule.id,
          findings: Array.isArray(findings) ? findings : [],
          failed: false,
        };
      } catch {
        return { ruleId: rule.id, findings: [] as RuleFinding[], failed: true };
      }
    }),
  );

  const findings = outcomes.flatMap((outcome) => outcome.findings);
  const failedRules = outcomes
    .filter((outcome) => outcome.failed)
    .map((outcome) => outcome.ruleId);

  const domainChecks: DomainCheckSummary[] = await Promise.all(
    Array.from(lookupPromises.entries()).map(async ([domain, pending]) => {
      const result = await pending;
      const summary: DomainCheckSummary = {
        domain: result.domain || domain,
        status: result.status,
      };
      if (result.ageDays !== undefined) summary.ageDays = result.ageDays;
      if (result.registeredAt) summary.registeredAt = result.registeredAt;
      if (result.reason) summary.reason = result.reason;
      return summary;
    }),
  );

  const scored = scoreFindings(findings);
  const sortedFindings = [...findings].sort(
    (a, b) =>
      b.weight - a.weight ||
      a.ruleId.localeCompare(b.ruleId) ||
      a.title.localeCompare(b.title),
  );

  return {
    risk: scored.risk,
    score: scored.score,
    checkedAt: now.toISOString(),
    findings: sortedFindings,
    domainChecks,
    meta: {
      linksFound: links.length,
      rulesRun: rules.length,
      domainsChecked: domainChecks.length,
      domainsResolved: domainChecks.filter((item) => item.status === "ok")
        .length,
      domainsUnavailable: domainChecks.filter(
        (item) => item.status === "unavailable",
      ).length,
      failedRules,
    },
  };
}
