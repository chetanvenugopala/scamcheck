import {
  FEE_PATTERNS,
  JOB_CONTEXT_PATTERNS,
  OTHER_FEE_CONTEXT_PATTERNS,
  PRIZE_CONTEXT_PATTERNS,
} from "@/data/message-signals";
import { asQuote, findPatternMatches } from "@/lib/rule-utils";
import type { Rule, RuleFinding } from "../types";

export const feeRequestRule: Rule = {
  id: "message.fee-request",
  title: "Fee or payment request",
  description:
    "Flags fee requests, with extra weight when the fee is tied to a job offer or a prize.",
  category: "message",
  run(input) {
    const text = input.normalizedText;
    const feeHits = findPatternMatches(text, FEE_PATTERNS, 3);
    if (feeHits.length === 0) return [];

    const jobHits = findPatternMatches(text, JOB_CONTEXT_PATTERNS, 1);
    const prizeHits = findPatternMatches(text, PRIZE_CONTEXT_PATTERNS, 1);
    const otherHits = findPatternMatches(text, OTHER_FEE_CONTEXT_PATTERNS, 1);

    const feeEvidence = feeHits.map(asQuote);

    if (jobHits.length > 0 || prizeHits.length > 0) {
      const isJob = jobHits.length > 0;
      const context = isJob ? jobHits[0] : prizeHits[0];
      return [
        {
          ruleId: feeRequestRule.id,
          title: isJob ? "Fee for a job offer" : "Fee to claim a prize",
          weight: 28,
          strong: true,
          reason: isJob
            ? "Asks for a fee or deposit in a job-related message. Real employers do not charge candidates to join."
            : "Asks for a fee or deposit before releasing a prize. Real prizes never need an upfront payment.",
          evidence: [...feeEvidence, `Context: ${asQuote(context)}`],
        },
      ];
    }

    if (otherHits.length > 0) {
      const finding: RuleFinding = {
        ruleId: feeRequestRule.id,
        title: "Fee with a delivery or refund claim",
        weight: 22,
        strong: false,
        reason:
          "Asks for a payment alongside a delivery, loan, refund or bill claim. Check it in the official app before paying.",
        evidence: [...feeEvidence, `Context: ${asQuote(otherHits[0])}`],
      };
      return [finding];
    }

    return [
      {
        ruleId: feeRequestRule.id,
        title: feeRequestRule.title,
        weight: 14,
        strong: false,
        reason:
          "Asks for a payment or mentions a fee. Confirm the request through an official channel before paying.",
        evidence: feeEvidence,
      },
    ];
  },
};
