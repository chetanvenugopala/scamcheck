import { isUrlShortenerHost } from "@/data/url-shorteners";
import type { Rule } from "../types";

export const urlShortenerRule: Rule = {
  id: "link.shortener",
  title: "Shortened link hides its destination",
  description:
    "Flags links on well-known URL shorteners because the real destination is hidden.",
  category: "link",
  run(input) {
    const shortLinks = input.links.filter((link) =>
      isUrlShortenerHost(link.hostname),
    );
    if (shortLinks.length === 0) return [];

    return [
      {
        ruleId: urlShortenerRule.id,
        title: urlShortenerRule.title,
        weight: 22,
        strong: false,
        reason:
          "The link uses a URL shortener, so you cannot see the real website before tapping it.",
        evidence: shortLinks
          .slice(0, 3)
          .map((link) => `Short link host: ${link.hostname}`),
      },
    ];
  },
};
