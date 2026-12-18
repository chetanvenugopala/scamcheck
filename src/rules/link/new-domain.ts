import { isIpHostname } from "@/lib/domains";
import type { Rule, RuleFinding } from "../types";

export const VERY_NEW_DOMAIN_DAYS = 30;
export const RECENT_DOMAIN_DAYS = 90;

function formatAge(ageDays: number): string {
  if (ageDays <= 0) return "today";
  if (ageDays === 1) return "1 day ago";
  return `${ageDays} days ago`;
}

export const newDomainRule: Rule = {
  id: "link.new-domain",
  title: "Domain age (RDAP)",
  description:
    "Checks when a link's domain was registered using RDAP and flags domains younger than 90 days.",
  category: "domain",
  async run(input, context) {
    const domains = Array.from(
      new Set(
        input.links
          .filter((link) => !isIpHostname(link.hostname))
          .map((link) => link.registrableDomain),
      ),
    );
    if (domains.length === 0) return [];

    const lookups = await Promise.all(
      domains.map(async (domain) => ({
        domain,
        result: await context.lookupDomainAge(domain),
      })),
    );

    const findings: RuleFinding[] = [];
    for (const { domain, result } of lookups) {
      if (result.status !== "ok" || result.ageDays === undefined) continue;

      const registeredOn = (result.registeredAt ?? "").slice(0, 10);
      const dateNote = registeredOn ? ` (${registeredOn})` : "";

      if (result.ageDays <= VERY_NEW_DOMAIN_DAYS) {
        findings.push({
          ruleId: newDomainRule.id,
          title: "Very new domain",
          weight: 38,
          strong: true,
          reason:
            "The link's domain was registered in the last 30 days. Scam sites are often created just before a campaign.",
          evidence: [
            `${domain} was registered ${formatAge(result.ageDays)}${dateNote}.`,
          ],
        });
      } else if (result.ageDays <= RECENT_DOMAIN_DAYS) {
        findings.push({
          ruleId: newDomainRule.id,
          title: "Recently registered domain",
          weight: 18,
          strong: false,
          reason:
            "The link's domain is less than 90 days old, so it has little history to trust.",
          evidence: [
            `${domain} was registered ${formatAge(result.ageDays)}${dateNote}.`,
          ],
        });
      }
    }

    return findings;
  },
};
