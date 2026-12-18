import { KYC_EXPIRY_PATTERNS } from "@/data/message-signals";
import { asQuote, findPatternMatches } from "@/lib/rule-utils";
import type { Rule } from "../types";

export const kycExpiryRule: Rule = {
  id: "message.kyc-expiry",
  title: "KYC or account-expiry language",
  description:
    "Flags messages that ask the reader to update KYC or claim an account, SIM or card is about to expire or be blocked.",
  category: "message",
  run(input) {
    const matches = findPatternMatches(
      input.normalizedText,
      KYC_EXPIRY_PATTERNS,
      3,
    );
    if (matches.length === 0) return [];

    return [
      {
        ruleId: kycExpiryRule.id,
        title: kycExpiryRule.title,
        weight: 14,
        strong: false,
        reason:
          "Mentions KYC, account expiry or deactivation. Banks and services do not ask you to update KYC through a message link.",
        evidence: matches.map(asQuote),
      },
    ];
  },
};
