export interface BrandDefinition {
  id: string;
  /** Name shown in reasons and evidence. */
  name: string;
  /** Official domains. A subdomain of one of these domains is also official. */
  domains: string[];
  /**
   * Words or names that should not appear in another domain. Tokens with four
   * or fewer letters must sit at the start of a domain label (for example
   * "sbi" in "sbi-kyc.xyz"); longer tokens may appear anywhere in the host.
   */
  tokens: string[];
  /** Labels used for one- or two-edit typo detection. */
  typoTargets: string[];
}

/**
 * Indian brands and services that scammers imitate often.
 * Add a brand here to protect it. No rule or UI code needs to change.
 */
export const BRANDS: readonly BrandDefinition[] = [
  {
    id: "paytm",
    name: "Paytm",
    domains: ["paytm.com", "paytm.in", "paytmbank.com", "paytmmall.com", "paytmmoney.com"],
    tokens: ["paytm"],
    typoTargets: ["paytm"],
  },
  {
    id: "phonepe",
    name: "PhonePe",
    domains: ["phonepe.com", "phonepe.in"],
    tokens: ["phonepe"],
    typoTargets: ["phonepe"],
  },
  {
    id: "gpay",
    name: "Google Pay",
    domains: ["google.com", "pay.google.com", "gpay.google.com"],
    tokens: ["gpay", "googlepay"],
    typoTargets: [],
  },
  {
    id: "sbi",
    name: "SBI",
    domains: [
      "sbi.co.in",
      "onlinesbi.sbi",
      "onlinesbi.com",
      "sbiyono.sbi",
      "sbicard.com",
      "sbisecurities.in",
      "sbimf.com",
    ],
    tokens: ["sbi", "onlinesbi", "sbicard"],
    typoTargets: ["sbi", "onlinesbi"],
  },
  {
    id: "hdfc",
    name: "HDFC Bank",
    domains: [
      "hdfcbank.com",
      "hdfc.com",
      "hdfclife.com",
      "hdfcsec.com",
      "hdfcmutualfund.com",
      "hdfcergo.com",
    ],
    tokens: ["hdfc", "hdfcbank"],
    typoTargets: ["hdfcbank", "hdfc"],
  },
  {
    id: "icici",
    name: "ICICI Bank",
    domains: [
      "icicibank.com",
      "icici.com",
      "icicidirect.com",
      "icicipru.com",
      "icicilombard.com",
    ],
    tokens: ["icici", "icicibank"],
    typoTargets: ["icicibank", "icici"],
  },
  {
    id: "amazon",
    name: "Amazon",
    domains: [
      "amazon.in",
      "amazon.com",
      "amazon.co.uk",
      "amazon.de",
      "amazon.fr",
      "amazon.ca",
      "amazon.com.au",
      "amazon.sg",
      "amazon.ae",
      "amazon.co.jp",
      "amazon.it",
      "amazon.es",
      "amazon.com.br",
      "amazon.com.mx",
      "amazon.jobs",
      "amazonpay.in",
      "amazonpay.com",
      "amazonaws.com",
      "primevideo.com",
      "audible.in",
      "a.co",
      "amzn.in",
      "amzn.to",
      "amzn.eu",
    ],
    tokens: ["amazon"],
    typoTargets: ["amazon"],
  },
  {
    id: "flipkart",
    name: "Flipkart",
    domains: ["flipkart.com", "flipkart.in", "fkrt.it"],
    tokens: ["flipkart"],
    typoTargets: ["flipkart"],
  },
  {
    id: "indiapost",
    name: "India Post",
    domains: ["indiapost.gov.in"],
    tokens: ["indiapost"],
    typoTargets: ["indiapost"],
  },
  {
    id: "dhl",
    name: "DHL",
    domains: [
      "dhl.com",
      "dhl.de",
      "dhl.co.in",
      "dhl.in",
      "dhl.co.uk",
      "dhl.fr",
      "dhl.com.au",
      "dhl.com.sg",
      "mydhl.com",
      "dhlparcel.com",
    ],
    tokens: ["dhl", "mydhl", "dhlexpress"],
    typoTargets: ["dhl"],
  },
  {
    id: "fedex",
    name: "FedEx",
    domains: [
      "fedex.com",
      "fedex.in",
      "fedex.co.in",
      "fedex.co.uk",
      "fedex.com.au",
      "fedex.ca",
      "fedex.com.mx",
      "fedexoffice.com",
    ],
    tokens: ["fedex"],
    typoTargets: ["fedex"],
  },
  {
    id: "incometax",
    name: "Income Tax Department",
    domains: [
      "incometax.gov.in",
      "incometaxindia.gov.in",
      "incometaxindiaefiling.gov.in",
      "eportal.incometax.gov.in",
      "tin.gov.in",
      "nsdl.co.in",
      "onlineservices.nsdl.com",
      "protean-tinpan.com",
    ],
    tokens: ["incometax", "incometaxindia", "efiling"],
    typoTargets: ["incometax", "incometaxindia"],
  },
  {
    id: "epfo",
    name: "EPFO",
    domains: [
      "epfindia.gov.in",
      "unifiedportal-mem.epfindia.gov.in",
      "passbook.epfindia.gov.in",
    ],
    tokens: ["epfo", "epfindia"],
    typoTargets: ["epfindia", "epfo"],
  },
  {
    id: "airtel",
    name: "Airtel",
    domains: ["airtel.in", "airtel.com"],
    tokens: ["airtel"],
    typoTargets: ["airtel"],
  },
  {
    id: "jio",
    name: "Jio",
    domains: ["jio.com", "myjio.com"],
    tokens: ["jio"],
    typoTargets: ["jio"],
  },
  {
    id: "axis",
    name: "Axis Bank",
    domains: ["axisbank.com"],
    tokens: ["axisbank"],
    typoTargets: ["axisbank"],
  },
  {
    id: "kotak",
    name: "Kotak Mahindra Bank",
    domains: ["kotak.com"],
    tokens: ["kotak", "kotakbank"],
    typoTargets: ["kotak"],
  },
  {
    id: "rbi",
    name: "RBI",
    domains: ["rbi.org.in"],
    tokens: ["rbi"],
    typoTargets: ["rbi"],
  },
  {
    id: "irctc",
    name: "IRCTC",
    domains: ["irctc.co.in", "irctc.com", "irctc.in"],
    tokens: ["irctc"],
    typoTargets: ["irctc"],
  },
  {
    id: "lic",
    name: "LIC",
    domains: ["licindia.in", "licindia.com"],
    tokens: ["licindia", "lic"],
    typoTargets: ["licindia"],
  },
  {
    id: "npci",
    name: "NPCI / UPI",
    domains: ["npci.org.in", "bhimupi.org.in"],
    tokens: ["npci"],
    typoTargets: ["npci"],
  },
  {
    id: "myntra",
    name: "Myntra",
    domains: ["myntra.com"],
    tokens: ["myntra"],
    typoTargets: ["myntra"],
  },
  {
    id: "swiggy",
    name: "Swiggy",
    domains: ["swiggy.com"],
    tokens: ["swiggy"],
    typoTargets: ["swiggy"],
  },
  {
    id: "zomato",
    name: "Zomato",
    domains: ["zomato.com"],
    tokens: ["zomato"],
    typoTargets: ["zomato"],
  },
  {
    id: "uber",
    name: "Uber",
    domains: ["uber.com"],
    tokens: ["uber"],
    typoTargets: [],
  },
  {
    id: "ola",
    name: "Ola",
    domains: ["olacabs.com", "ola.in", "olaelectric.com"],
    tokens: ["olacabs"],
    typoTargets: ["olacabs"],
  },
];
