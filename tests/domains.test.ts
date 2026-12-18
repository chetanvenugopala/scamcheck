import { describe, expect, it } from "vitest";
import { editDistance } from "@/lib/distance";
import {
  getMainLabel,
  getRegistrableDomain,
  isHostOrSubdomain,
  isIpHostname,
} from "@/lib/domains";

describe("domain helpers", () => {
  it("finds the registrable domain for common suffixes", () => {
    expect(getRegistrableDomain("www.amazon.in")).toBe("amazon.in");
    expect(getRegistrableDomain("paytm-kyc.co.in")).toBe("paytm-kyc.co.in");
    expect(getRegistrableDomain("a.b.example.co.uk")).toBe("example.co.uk");
    expect(getRegistrableDomain("hdfcbank-kyc-update.xyz")).toBe(
      "hdfcbank-kyc-update.xyz",
    );
  });

  it("recognises IPv4 and IPv6 hosts", () => {
    expect(isIpHostname("192.168.1.20")).toBe(true);
    expect(isIpHostname("[2001:db8::1]")).toBe(true);
    expect(isIpHostname("paytm.com")).toBe(false);
  });

  it("matches only the exact host or real subdomains", () => {
    expect(isHostOrSubdomain("paytm.com", "paytm.com")).toBe(true);
    expect(isHostOrSubdomain("www.paytm.com", "paytm.com")).toBe(true);
    expect(isHostOrSubdomain("notpaytm.com", "paytm.com")).toBe(false);
    expect(isHostOrSubdomain("paytm.com.evil.xyz", "paytm.com")).toBe(false);
  });

  it("extracts the main label of a registrable domain", () => {
    expect(getMainLabel("paytm-kyc.co.in")).toBe("paytm-kyc");
    expect(getMainLabel("amazon.in")).toBe("amazon");
  });
});

describe("editDistance", () => {
  it("counts insertions, deletions, substitutions and swaps", () => {
    expect(editDistance("amazon", "amazon")).toBe(0);
    expect(editDistance("amazn", "amazon")).toBe(1);
    expect(editDistance("amaz0n", "amazon")).toBe(1);
    expect(editDistance("amzaon", "amazon")).toBe(1);
    expect(editDistance("flipkart", "flipkrt")).toBe(1);
    expect(editDistance("flipkart", "myntra")).toBeGreaterThan(2);
  });
});
