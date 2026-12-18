import { describe, expect, it, vi } from "vitest";
import { newDomainRule } from "@/rules/link/new-domain";
import { rawIpRule } from "@/rules/link/raw-ip";
import { suspiciousTldRule } from "@/rules/link/suspicious-tld";
import { urlShortenerRule } from "@/rules/link/url-shortener";
import { fakeLookup, makeContext, runRule } from "./helpers";

describe("rawIpRule", () => {
  it("flags a link that uses an IPv4 address", async () => {
    const findings = await runRule(
      rawIpRule,
      "Pay here now: http://192.168.10.20:8080/pay",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "link.raw-ip",
      weight: 34,
      strong: true,
    });
    expect(findings[0].evidence[0]).toContain("192.168.10.20/pay");
  });

  it("does not flag a named domain", async () => {
    expect(
      await runRule(rawIpRule, "Pay at https://paytm.com/pay"),
    ).toEqual([]);
  });
});

describe("urlShortenerRule", () => {
  it("flags known shorteners, including subdomains", async () => {
    const findings = await runRule(
      urlShortenerRule,
      "Open http://bit.ly/3xJobNow or https://www.tinyurl.com/abc",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "link.shortener",
      weight: 22,
      strong: false,
    });
    expect(findings[0].evidence).toContain("Short link host: bit.ly");
    expect(findings[0].evidence).toContain(
      "Short link host: www.tinyurl.com",
    );
  });

  it("does not flag a lookalike host that only ends with a shortener name", async () => {
    expect(
      await runRule(urlShortenerRule, "Visit http://bit.ly.evil.example/abc"),
    ).toEqual([]);
  });
});

describe("suspiciousTldRule", () => {
  it("flags suspicious endings once and lists the hosts", async () => {
    const findings = await runRule(
      suspiciousTldRule,
      "Check https://paytm-kyc-update.xyz/verify and http://claim.top/now",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "link.suspicious-tld",
      weight: 14,
      strong: false,
    });
    expect(findings[0].reason).toContain(".xyz, .top");
    expect(findings[0].evidence).toEqual([
      "paytm-kyc-update.xyz ends in .xyz",
      "claim.top ends in .top",
    ]);
  });

  it("does not flag .com, .in or .co.in", async () => {
    expect(
      await runRule(
        suspiciousTldRule,
        "https://example.com https://example.in https://example.co.in",
      ),
    ).toEqual([]);
  });
});

describe("newDomainRule", () => {
  it("flags very new domains as strong and recent domains as weak", async () => {
    const { lookup, calls } = fakeLookup({
      "young.xyz": {
        status: "ok",
        ageDays: 12,
        registeredAt: "2026-12-05T00:00:00.000Z",
      },
      "mid.co.in": {
        status: "ok",
        ageDays: 45,
        registeredAt: "2026-11-02T00:00:00.000Z",
      },
      "old.com": {
        status: "ok",
        ageDays: 4000,
        registeredAt: "2015-11-05T00:00:00.000Z",
      },
    });

    const findings = await runRule(
      newDomainRule,
      "Check http://young.xyz and http://mid.co.in and http://old.com",
      makeContext(lookup),
    );

    expect(calls).toEqual(["young.xyz", "mid.co.in", "old.com"]);
    expect(findings).toHaveLength(2);
    expect(findings[0]).toMatchObject({
      title: "Very new domain",
      weight: 38,
      strong: true,
    });
    expect(findings[0].evidence[0]).toContain("young.xyz was registered 12 days ago");
    expect(findings[0].evidence[0]).toContain("2026-12-05");
    expect(findings[1]).toMatchObject({
      title: "Recently registered domain",
      weight: 18,
      strong: false,
    });
    expect(findings[1].evidence[0]).toContain("mid.co.in");
  });

  it("uses 30 days and 90 days as inclusive boundaries", async () => {
    const domains = [
      ["d30.com", 30],
      ["d31.com", 31],
      ["d90.com", 90],
      ["d91.com", 91],
    ] as const;
    const { lookup } = fakeLookup(
      Object.fromEntries(
        domains.map(([domain, ageDays]) => [
          domain,
          { status: "ok", ageDays, registeredAt: "2026-01-01T00:00:00.000Z" },
        ]),
      ),
    );

    const findings = await runRule(
      newDomainRule,
      domains.map(([domain]) => `http://${domain}`).join(" "),
      makeContext(lookup),
    );

    expect(findings.map((item) => [item.weight, item.strong])).toEqual([
      [38, true],
      [18, false],
      [18, false],
    ]);
  });

  it("returns nothing when RDAP is unavailable or has no record", async () => {
    const lookup = vi.fn(async (domain: string) => ({
      status: domain === "a.com" ? ("unavailable" as const) : ("not-found" as const),
      domain,
      reason: "RDAP lookup timed out.",
    }));

    const findings = await runRule(
      newDomainRule,
      "http://a.com http://b.com",
      makeContext(lookup),
    );
    expect(findings).toEqual([]);
    expect(lookup).toHaveBeenCalledTimes(2);
  });

  it("skips IP hosts and checks each registrable domain once", async () => {
    const { lookup, calls } = fakeLookup({
      "dup.com": { status: "ok", ageDays: 500 },
    });

    const findings = await runRule(
      newDomainRule,
      "http://192.168.1.20/a http://dup.com/a http://www.dup.com/b",
      makeContext(lookup),
    );

    expect(calls).toEqual(["dup.com"]);
    expect(findings).toEqual([]);
  });
});
