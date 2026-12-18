import { isIpHostname } from "@/lib/domains";
import { cleanSnippet } from "@/lib/rule-utils";
import type { Rule } from "../types";

export const rawIpRule: Rule = {
  id: "link.raw-ip",
  title: "Link uses a raw IP address",
  description:
    "Flags links whose host is an IP address instead of a named website.",
  category: "link",
  run(input) {
    const ipLinks = input.links.filter((link) =>
      isIpHostname(link.hostname),
    );
    if (ipLinks.length === 0) return [];

    return [
      {
        ruleId: rawIpRule.id,
        title: rawIpRule.title,
        weight: 34,
        strong: true,
        reason:
          "The link points to a raw IP address instead of a named website. Real companies normally use their own domain name.",
        evidence: ipLinks
          .slice(0, 3)
          .map((link) =>
            cleanSnippet(`${link.hostname}${link.path === "/" ? "" : link.path}`),
          ),
      },
    ];
  },
};
