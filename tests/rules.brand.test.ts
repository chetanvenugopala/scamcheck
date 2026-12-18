import { describe, expect, it } from "vitest";
import { lookalikeDomainRule } from "@/rules/brand/lookalike-domain";
import { runRule } from "./helpers";

describe("lookalikeDomainRule", () => {
  it("flags a brand name inside a different domain as a strong signal", async () => {
    const findings = await runRule(
      lookalikeDomainRule,
      "Dear customer, update KYC at http://paytm-kyc-update.xyz/verify",
    );

    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      ruleId: "brand.lookalike",
      title: "Paytm lookalike domain",
      weight: 40,
      strong: true,
    });
    expect(findings[0].reason).toContain("imitates Paytm");
    expect(findings[0].evidence).toContain(
      "Link host: paytm-kyc-update.xyz",
    );
    expect(findings[0].evidence).toContain("Official Paytm domain: paytm.com");
  });

  it.each([
    ["hdfcbank-kyc-update.xyz", "HDFC Bank"],
    ["indiapost-redelivery.top", "India Post"],
    ["paytm.com.evil.xyz", "Paytm"],
    ["sbi-kyc.online", "SBI"],
    ["gpay-rewards.xyz", "Google Pay"],
    ["incometax-refund.xyz", "Income Tax Department"],
    ["epfo-claim.xyz", "EPFO"],
    ["phone-pe.com", "PhonePe"],
    ["icici-kyc.xyz", "ICICI Bank"],
    ["dhl-delivery.top", "DHL"],
    ["dhlexpress-tracking.xyz", "DHL"],
    ["fedex-redelivery.xyz", "FedEx"],
    ["sbicard-verify.xyz", "SBI"],
    ["amaz0n-offers.xyz", "Amazon"],
    ["fiipkart-sale.com", "Flipkart"],
    ["amazn.in", "Amazon"],
    ["hdfcc.com", "HDFC Bank"],
    ["sb1.xyz", "SBI"],
  ])("flags %s as a %s lookalike", async (hostname, brandName) => {
    const findings = await runRule(
      lookalikeDomainRule,
      `Open https://${hostname}/login`,
    );
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe(`${brandName} lookalike domain`);
    expect(findings[0].weight).toBe(40);
    expect(findings[0].strong).toBe(true);
  });

  it.each([
    "https://paytm.com/",
    "https://www.amazon.in/orders",
    "https://onlinesbi.sbi/",
    "https://netbanking.hdfcbank.com/",
    "https://www.icicibank.com/",
    "https://www.flipkart.com/",
    "https://www.indiapost.gov.in/track",
    "https://www.dhl.com/in-en/home.html",
    "https://www.fedex.com/en-in/home.html",
    "https://www.incometax.gov.in/iec/foportal/",
    "https://www.epfindia.gov.in/site_en/",
    "https://play.google.com/store/apps/details?id=com.example",
    "https://amzn.to/abc",
    "https://www.phonepe.com/",
    "https://www.airtel.in/",
    "https://www.jio.com/",
    "https://www.irctc.co.in/",
    "https://www.licindia.in/",
  ])("does not flag official domain %s", async (url) => {
    expect(await runRule(lookalikeDomainRule, `Visit ${url}`)).toEqual([]);
  });

  it.each([
    "https://kubernetes.io/docs",
    "https://public.com/",
    "https://license.com/",
    "https://example.com/paytm-kyc",
    "https://notbrand.example.org/",
    "http://192.168.10.20/pay",
  ])("does not flag unrelated link %s", async (url) => {
    expect(await runRule(lookalikeDomainRule, `Visit ${url}`)).toEqual([]);
  });

  it("flags punycode (encoded) hostnames as a strong signal", async () => {
    const findings = await runRule(
      lookalikeDomainRule,
      "Login at https://xn--pytm-kyc.com/login",
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      title: "Encoded lookalike domain",
      weight: 34,
      strong: true,
    });
    expect(findings[0].evidence[0]).toContain("xn--pytm-kyc.com");
  });

  it("returns one finding per suspicious link", async () => {
    const findings = await runRule(
      lookalikeDomainRule,
      "http://paytm-offer.xyz and http://phonepe-win.top",
    );
    expect(findings).toHaveLength(2);
    expect(findings.map((item) => item.title)).toEqual([
      "Paytm lookalike domain",
      "PhonePe lookalike domain",
    ]);
  });
});
