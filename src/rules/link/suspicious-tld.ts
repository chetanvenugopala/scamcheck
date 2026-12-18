import { SUSPICIOUS_TLD_SET } from "@/data/suspicious-tlds";
import type { Rule } from "../types";

export const suspiciousTldRule: Rule = {
  id: "link.suspicious-tld",
  title: "Suspicious web address ending",
  description:
    "Flags top-level domains such as .xyz or .top that are common in scam links.",
  category: "link",
  run(input) {
    const matchingLinks = input.links.filter((link) => {
      const tld = link.hostname.split(".").pop() ?? "";
      return SUSPICIOUS_TLD_SET.has(tld);
    });
    if (matchingLinks.length === 0) return [];

    const tlds = Array.from(
      new Set(matchingLinks.map((link) => link.hostname.split(".").pop() ?? "")),
    );

    return [
      {
        ruleId: suspiciousTldRule.id,
        title: suspiciousTldRule.title,
        weight: 14,
        strong: false,
        reason: `The link uses a web address ending often seen in scam links (${tlds
          .map((tld) => `.${tld}`)
          .join(", ")}).`,
        evidence: matchingLinks
          .slice(0, 3)
          .map((link) => `${link.hostname} ends in .${link.hostname.split(".").pop()}`),
      },
    ];
  },
};
