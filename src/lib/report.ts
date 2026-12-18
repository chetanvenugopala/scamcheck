import type { RiskLevel, RiskReport } from "@/rules/types";

export function isRiskLevel(value: unknown): value is RiskLevel {
  return value === "low" || value === "medium" || value === "high";
}

/**
 * Runtime check for reports coming from /api/check or localStorage. It keeps
 * both the checker and the examples page from rendering an invalid shape.
 */
export function isRiskReport(value: unknown): value is RiskReport {
  if (typeof value !== "object" || value === null) return false;
  const report = value as Partial<RiskReport>;
  if (!isRiskLevel(report.risk)) return false;
  if (typeof report.score !== "number" || !Number.isFinite(report.score)) {
    return false;
  }
  if (typeof report.checkedAt !== "string") return false;
  if (!Array.isArray(report.findings)) return false;

  const validFindings = report.findings.every((finding) => {
    if (typeof finding !== "object" || finding === null) return false;
    const item = finding as unknown as Record<string, unknown>;
    return (
      typeof item.ruleId === "string" &&
      typeof item.title === "string" &&
      typeof item.weight === "number" &&
      typeof item.reason === "string" &&
      typeof item.strong === "boolean" &&
      Array.isArray(item.evidence) &&
      item.evidence.every((line) => typeof line === "string")
    );
  });
  if (!validFindings) return false;

  const meta = report.meta as Record<string, unknown> | undefined;
  if (typeof meta !== "object" || meta === null) return false;

  return (
    typeof meta.linksFound === "number" &&
    typeof meta.rulesRun === "number" &&
    typeof meta.domainsChecked === "number" &&
    typeof meta.domainsResolved === "number" &&
    typeof meta.domainsUnavailable === "number" &&
    Array.isArray(meta.failedRules) &&
    meta.failedRules.every((id) => typeof id === "string") &&
    Array.isArray(report.domainChecks)
  );
}
