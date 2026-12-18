import { describe, expect, it, vi } from "vitest";
import { EXAMPLES } from "@/data/examples";
import { analyzeMessage } from "@/lib/analyze";
import { rules, getEnabledRules } from "@/rules/registry";
import type {
  DomainAgeLookupResult,
  LookupDomainAge,
  RiskLevel,
  Rule,
} from "@/rules/types";
import { FIXED_NOW, fakeLookup, finding } from "./helpers";

const unavailableLookup: LookupDomainAge = async (domain) => ({
  status: "unavailable",
  domain,
  reason: "RDAP is offline in this test.",
});

function customRule(
  id: string,
  run: Rule["run"],
  extra: Partial<Rule> = {},
): Rule {
  return {
    id,
    title: `Rule ${id}`,
    description: "Test rule",
    category: "message",
    run,
    ...extra,
  };
}

const expectedExamples: Record<string, RiskLevel> = {
  "scam-hdfc-kyc": "high",
  "scam-indiapost-fee": "high",
  "scam-job-fee": "medium",
  "scam-lottery": "high",
  "scam-apk": "high",
  "scam-otp-link": "medium",
  "normal-bank-otp": "low",
  "normal-amazon-delivery": "low",
  "normal-interview": "low",
  "normal-office-urgent": "low",
  "normal-indiapost-tracking": "low",
  "normal-irctc": "low",
  "normal-upi-credit": "low",
  "normal-kyc-done": "low",
  "normal-app-store": "low",
};

describe("rule registry", () => {
  it("has 11 enabled rules with unique ids and the shared interface", () => {
    expect(rules).toHaveLength(11);
    expect(getEnabledRules()).toHaveLength(11);
    expect(new Set(rules.map((rule) => rule.id)).size).toBe(rules.length);

    for (const rule of rules) {
      expect(typeof rule.id).toBe("string");
      expect(typeof rule.title).toBe("string");
      expect(typeof rule.description).toBe("string");
      expect(typeof rule.run).toBe("function");
      expect(["link", "domain", "brand", "message"]).toContain(rule.category);
    }
  });
});

describe("analyzeMessage", () => {
  it("returns a full, sorted report for the fake HDFC KYC message", async () => {
    const report = await analyzeMessage(
      "Dear customer, your HDFC Bank account will be blocked today. Update your KYC immediately at http://hdfcbank-kyc-update.xyz/verify",
      { lookupDomainAge: unavailableLookup, now: FIXED_NOW },
    );

    expect(report.risk).toBe("high");
    expect(report.score).toBe(78);
    expect(report.checkedAt).toBe(FIXED_NOW.toISOString());
    expect(report.findings.map((item) => item.ruleId)).toEqual([
      "brand.lookalike",
      "link.suspicious-tld",
      "message.kyc-expiry",
      "message.urgency",
    ]);
    expect(report.meta).toEqual({
      linksFound: 1,
      rulesRun: 11,
      domainsChecked: 1,
      domainsResolved: 0,
      domainsUnavailable: 1,
      failedRules: [],
    });
    expect(report.domainChecks).toEqual([
      {
        domain: "hdfcbank-kyc-update.xyz",
        status: "unavailable",
        reason: "RDAP is offline in this test.",
      },
    ]);
  });

  it("uses RDAP domain age when a domain is very new", async () => {
    const { lookup } = fakeLookup({
      "fresh-site.com": {
        status: "ok",
        ageDays: 3,
        registeredAt: "2026-12-14T00:00:00.000Z",
      },
    });

    const report = await analyzeMessage(
      "Check this link: http://fresh-site.com/login",
      { lookupDomainAge: lookup, now: FIXED_NOW },
    );

    expect(report.findings).toHaveLength(1);
    expect(report.findings[0]).toMatchObject({
      ruleId: "link.new-domain",
      title: "Very new domain",
      weight: 38,
      strong: true,
    });
    expect(report.score).toBe(38);
    expect(report.risk).toBe("medium");
    expect(report.meta.domainsResolved).toBe(1);
  });

  it("treats a clean message as low risk with no findings", async () => {
    const report = await analyzeMessage(
      "482913 is your OTP for a purchase of INR 1,250 on SBI Card. Do not share it with anyone.",
      { lookupDomainAge: unavailableLookup, now: FIXED_NOW },
    );

    expect(report.risk).toBe("low");
    expect(report.score).toBe(0);
    expect(report.findings).toEqual([]);
    expect(report.domainChecks).toEqual([]);
    expect(report.meta.linksFound).toBe(0);
  });

  it("shares one lookup per domain across rules", async () => {
    const baseLookup = vi.fn(async (domain: string) => ({
      status: "not-found" as const,
      domain,
    }));

    const ruleA = customRule("test.a", async (_input, context) => {
      await context.lookupDomainAge("example.com");
      await context.lookupDomainAge("example.com");
      return [];
    });
    const ruleB = customRule("test.b", async (_input, context) => {
      await context.lookupDomainAge("EXAMPLE.com");
      return [finding({ ruleId: "test.b", weight: 10 })];
    });

    const report = await analyzeMessage("hello", {
      rules: [ruleA, ruleB],
      lookupDomainAge: baseLookup,
      now: FIXED_NOW,
    });

    expect(baseLookup).toHaveBeenCalledTimes(1);
    expect(report.meta.domainsChecked).toBe(1);
    expect(report.domainChecks).toHaveLength(1);
    expect(report.score).toBe(10);
  });

  it("isolates a rule that throws and keeps the other findings", async () => {
    const broken = customRule("test.broken", () => {
      throw new Error("boom");
    });
    const good = customRule("test.good", async () => [
      finding({
        ruleId: "test.good",
        title: "Good rule",
        weight: 40,
        strong: true,
      }),
    ]);

    const report = await analyzeMessage("hello", {
      rules: [broken, good],
      lookupDomainAge: unavailableLookup,
      now: FIXED_NOW,
    });

    expect(report.meta.failedRules).toEqual(["test.broken"]);
    expect(report.meta.rulesRun).toBe(2);
    expect(report.findings).toHaveLength(1);
    expect(report.risk).toBe("medium");
    expect(report.score).toBe(40);
  });

  it("turns a throwing lookup into an unavailable domain check", async () => {
    const lookupRule = customRule("test.lookup", async (_input, context) => {
      const result = await context.lookupDomainAge("example.com");
      return result.status === "unavailable"
        ? [finding({ ruleId: "test.lookup", weight: 10 })]
        : [];
    });
    const throwingLookup: LookupDomainAge = async () => {
      throw new Error("RDAP exploded");
    };

    const report = await analyzeMessage("hello", {
      rules: [lookupRule],
      lookupDomainAge: throwingLookup,
      now: FIXED_NOW,
    });

    expect(report.risk).toBe("low");
    expect(report.score).toBe(10);
    expect(report.findings).toHaveLength(1);
    expect(report.domainChecks).toEqual([
      {
        domain: "example.com",
        status: "unavailable",
        reason: "Domain age lookup failed.",
      },
    ]);
    expect(report.meta.domainsUnavailable).toBe(1);
    expect(report.meta.failedRules).toEqual([]);
  });

  it("skips rules with enabled: false", async () => {
    const disabled = customRule(
      "test.disabled",
      () => [finding({ ruleId: "test.disabled", weight: 90 })],
      { enabled: false },
    );
    const enabled = customRule("test.enabled", () => [
      finding({ ruleId: "test.enabled", weight: 10 }),
    ]);

    const report = await analyzeMessage("hello", {
      rules: [disabled, enabled],
      lookupDomainAge: unavailableLookup,
      now: FIXED_NOW,
    });

    expect(report.meta.rulesRun).toBe(1);
    expect(report.findings.map((item) => item.ruleId)).toEqual(["test.enabled"]);
    expect(report.score).toBe(10);
  });

  it("supports a brand-new rule without any scoring change", async () => {
    const custom = customRule("custom.strong", () => [
      finding({
        ruleId: "custom.strong",
        title: "Custom strong signal",
        weight: 4,
        strong: true,
        reason: "A custom rule says so.",
      }),
    ]);

    const report = await analyzeMessage("hello", {
      rules: [custom],
      lookupDomainAge: unavailableLookup,
      now: FIXED_NOW,
    });

    expect(report.score).toBe(4);
    expect(report.risk).toBe("medium");
    expect(report.findings[0].title).toBe("Custom strong signal");
  });
});

describe("the 15 examples", () => {
  it("contains 15 messages: 6 scam and 9 normal", () => {
    expect(EXAMPLES).toHaveLength(15);
    expect(EXAMPLES.filter((example) => example.kind === "scam")).toHaveLength(6);
    expect(EXAMPLES.filter((example) => example.kind === "normal")).toHaveLength(9);
    expect(new Set(EXAMPLES.map((example) => example.id)).size).toBe(15);
    expect(Object.keys(expectedExamples)).toHaveLength(15);
  });

  it("gives the expected verdict to every example with a quiet RDAP lookup", async () => {
    for (const example of EXAMPLES) {
      const report = await analyzeMessage(example.message, {
        lookupDomainAge: async (domain): Promise<DomainAgeLookupResult> => ({
          status: "not-found",
          domain,
        }),
        now: FIXED_NOW,
      });
      const summary = report.findings
        .map((item) => `${item.ruleId}:${item.weight}`)
        .join(", ");
      expect(
        report.risk,
        `${example.id} scored ${report.score} (${summary})`,
      ).toBe(expectedExamples[example.id]);
    }
  });
});
