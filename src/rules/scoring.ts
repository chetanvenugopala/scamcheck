import type { RiskLevel, RuleFinding } from "./types";

export const RISK_THRESHOLDS = {
  medium: 25,
  high: 60,
} as const;

export const MAX_SCORE = 100;

export interface ScoreResult {
  risk: RiskLevel;
  score: number;
  strongSignals: number;
  /** True when a strong signal raised a low score to medium. */
  floorApplied: boolean;
}

/**
 * Turns rule findings into one risk level.
 *
 * 1. Add the positive weights and cap the total at 100.
 * 2. 60+ is high, 25-59 is medium, below 25 is low.
 * 3. Hard rule: any finding marked `strong` keeps the result at medium or
 *    higher. A rule cannot make a result safer by lowering its own weight.
 *
 * This module never checks a rule id. New rules work through their weights
 * and the `strong` flag alone.
 */
export function scoreFindings(findings: readonly RuleFinding[]): ScoreResult {
  let total = 0;
  let strongSignals = 0;

  for (const finding of findings) {
    if (finding.strong) strongSignals += 1;
    if (Number.isFinite(finding.weight) && finding.weight > 0) {
      total += Math.round(finding.weight);
    }
  }

  const score = Math.min(MAX_SCORE, Math.max(0, total));

  let risk: RiskLevel = "low";
  if (score >= RISK_THRESHOLDS.high) risk = "high";
  else if (score >= RISK_THRESHOLDS.medium) risk = "medium";

  const floorApplied = strongSignals > 0 && risk === "low";
  if (floorApplied) risk = "medium";

  return { risk, score, strongSignals, floorApplied };
}
