export type RiskLevel = "low" | "medium" | "high";

export type RuleCategory = "link" | "domain" | "brand" | "message";

/**
 * One concrete signal found by a rule. The UI only renders these fields, so a
 * new rule never needs a matching UI change.
 */
export interface RuleFinding {
  ruleId: string;
  title: string;
  /** Points added to the risk score. */
  weight: number;
  /** Plain-English explanation shown to the user. */
  reason: string;
  /** Short facts that support the reason. */
  evidence: string[];
  /**
   * A strong signal sets a hard floor of "medium" risk, even when the total
   * weight is below the medium threshold.
   */
  strong: boolean;
}

export interface ExtractedLink {
  /** The link as it appeared after light text normalization. */
  raw: string;
  /** Normalized absolute URL. */
  href: string;
  /** Lowercase hostname, without a port. */
  hostname: string;
  /** Registrable domain used for RDAP and brand checks. */
  registrableDomain: string;
  /** Path and query string. */
  path: string;
}

export interface RuleInput {
  /** Original message, trimmed. */
  text: string;
  /** Message after defanging cleanup (hxxp, [.], etc.). */
  normalizedText: string;
  /** Unique http(s) links found in the message. */
  links: ExtractedLink[];
}

export interface DomainAgeLookupResult {
  status: "ok" | "not-found" | "unavailable";
  domain: string;
  registeredAt?: string;
  ageDays?: number;
  reason?: string;
}

export type LookupDomainAge = (
  domain: string,
) => Promise<DomainAgeLookupResult>;

export interface RuleContext {
  now: Date;
  lookupDomainAge: LookupDomainAge;
}

/**
 * The single interface every detection rule implements.
 *
 * To add a rule: create a file that exports a Rule, then add it to the array
 * in src/rules/registry.ts. Scoring and UI pick it up automatically.
 */
export interface Rule {
  id: string;
  title: string;
  description: string;
  category: RuleCategory;
  /** Defaults to true when omitted. */
  enabled?: boolean;
  run(
    input: RuleInput,
    context: RuleContext,
  ): Promise<RuleFinding[]> | RuleFinding[];
}

export interface DomainCheckSummary {
  domain: string;
  status: DomainAgeLookupResult["status"];
  ageDays?: number;
  registeredAt?: string;
  reason?: string;
}

export interface RiskMeta {
  linksFound: number;
  rulesRun: number;
  domainsChecked: number;
  domainsResolved: number;
  domainsUnavailable: number;
  failedRules: string[];
}

/** Shape returned by /api/check and saved with each browser history entry. */
export interface RiskReport {
  risk: RiskLevel;
  score: number;
  checkedAt: string;
  findings: RuleFinding[];
  domainChecks: DomainCheckSummary[];
  meta: RiskMeta;
}
