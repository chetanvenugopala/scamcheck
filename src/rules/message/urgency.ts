import { URGENCY_PATTERNS } from "@/data/message-signals";
import { asQuote, findPatternMatches } from "@/lib/rule-utils";
import type { Rule } from "../types";

export const urgencyRule: Rule = {
  id: "message.urgency",
  title: "Urgency and pressure",
  description:
    "Flags deadlines and threats that push the reader to act without checking.",
  category: "message",
  run(input) {
    const matches = findPatternMatches(input.normalizedText, URGENCY_PATTERNS, 3);
    if (matches.length === 0) return [];

    return [
      {
        ruleId: urgencyRule.id,
        title: urgencyRule.title,
        weight: 10,
        strong: false,
        reason:
          "Uses urgency or pressure to make you act before you can check the request.",
        evidence: matches.map(asQuote),
      },
    ];
  },
};
