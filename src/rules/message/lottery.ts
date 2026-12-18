import { LOTTERY_PATTERNS } from "@/data/message-signals";
import { asQuote, findPatternMatches } from "@/lib/rule-utils";
import type { Rule } from "../types";

export const lotteryPrizeRule: Rule = {
  id: "message.lottery-prize",
  title: "Prize, lottery or gift claim",
  description:
    "Flags messages that claim the reader has won a lottery, prize or gift.",
  category: "message",
  run(input) {
    const matches = findPatternMatches(
      input.normalizedText,
      LOTTERY_PATTERNS,
      3,
    );
    if (matches.length === 0) return [];

    return [
      {
        ruleId: lotteryPrizeRule.id,
        title: lotteryPrizeRule.title,
        weight: 30,
        strong: true,
        reason:
          "Claims you have won a prize, lottery or gift. Real lotteries do not ask winners to act by message.",
        evidence: matches.map(asQuote),
      },
    ];
  },
};
