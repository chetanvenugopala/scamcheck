import { describe, expect, it } from "vitest";
import {
  extractLinks,
  extractLinksFromNormalized,
  MAX_EXTRACTED_LINKS,
  normalizeText,
} from "@/lib/extract-links";

describe("normalizeText", () => {
  it("cleans defanged links and zero-width characters", () => {
    expect(normalizeText("hxxps://paytm-kyc[.]xyz/a")).toBe(
      "https://paytm-kyc.xyz/a",
    );
    expect(normalizeText("hxxp://paytm[dot]com")).toBe("http://paytm.com");
    expect(normalizeText("paytm(.)com")).toBe("paytm.com");
    expect(normalizeText("pay\u200Btm.com")).toBe("paytm.com");
  });
});

describe("extractLinks", () => {
  it("extracts full URLs, bare domains, www links and paths", () => {
    const links = extractLinks(
      "Check https://www.amazon.in/orders?id=1, or paytm-kyc.xyz/verify. Also www.example.co.in/path?x=1.",
    );

    expect(links.map((link) => link.hostname)).toEqual([
      "www.amazon.in",
      "paytm-kyc.xyz",
      "www.example.co.in",
    ]);
    expect(links[0].href).toBe("https://www.amazon.in/orders?id=1");
    expect(links[0].registrableDomain).toBe("amazon.in");
    expect(links[0].path).toBe("/orders?id=1");
    expect(links[1].href).toBe("https://paytm-kyc.xyz/verify");
    expect(links[2].href).toBe("https://www.example.co.in/path?x=1");
    expect(links[2].registrableDomain).toBe("example.co.in");
  });

  it("extracts links after defanging them", () => {
    const links = extractLinks(
      "Login at hxxps://hdfcbank-kyc[.]xyz/login or hdfc[dot]com",
    );
    expect(links.map((link) => link.href)).toEqual([
      "https://hdfcbank-kyc.xyz/login",
      "https://hdfc.com/",
    ]);
  });

  it("keeps raw IP hosts and ports out of the hostname", () => {
    const links = extractLinks("Pay at http://192.168.10.20:8080/pay?x=1 now");
    expect(links).toHaveLength(1);
    expect(links[0].hostname).toBe("192.168.10.20");
    expect(links[0].registrableDomain).toBe("192.168.10.20");
    expect(links[0].path).toBe("/pay?x=1");
  });

  it("extracts shortener links with their path", () => {
    const links = extractLinks("Join: http://bit.ly/3xJobNow");
    expect(links[0].hostname).toBe("bit.ly");
    expect(links[0].path).toBe("/3xJobNow");
  });

  it("skips email addresses", () => {
    const links = extractLinks(
      "Write to support@paytm-kyc.xyz or visit help.paytm-kyc.xyz",
    );
    expect(links).toHaveLength(1);
    expect(links[0].hostname).toBe("help.paytm-kyc.xyz");
  });

  it("deduplicates equivalent links", () => {
    const links = extractLinks(
      "https://example.com and https://example.com/ and https://EXAMPLE.com/",
    );
    expect(links).toHaveLength(1);
    expect(links[0].href).toBe("https://example.com/");
  });

  it("returns nothing for normal text, numbers and times", () => {
    expect(
      extractLinks(
        "Your OTP is 482913. Call 9876543210 at 10.30 a.m. Balance Rs. 5,430.00.",
      ),
    ).toEqual([]);
  });

  it("keeps links in order and removes sentence punctuation at the end", () => {
    const links = extractLinks(
      "First https://a.example.com/x), then https://b.example.com/y?!",
    );
    expect(links.map((link) => link.href)).toEqual([
      "https://a.example.com/x",
      "https://b.example.com/y",
    ]);
  });

  it("caps the number of links per message", () => {
    const text = Array.from(
      { length: 14 },
      (_, index) => `https://site${index}.example.com/`,
    ).join(" ");
    expect(extractLinks(text)).toHaveLength(MAX_EXTRACTED_LINKS);
  });

  it("does not treat a non-http scheme as a web link", () => {
    expect(extractLinksFromNormalized("ftp://example.com/file")).toEqual([]);
  });
});
