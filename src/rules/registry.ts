import type { Rule } from "./types";
import { rawIpRule } from "./link/raw-ip";
import { urlShortenerRule } from "./link/url-shortener";
import { suspiciousTldRule } from "./link/suspicious-tld";
import { newDomainRule } from "./link/new-domain";
import { lookalikeDomainRule } from "./brand/lookalike-domain";
import { urgencyRule } from "./message/urgency";
import { kycExpiryRule } from "./message/kyc";
import { feeRequestRule } from "./message/fee";
import { lotteryPrizeRule } from "./message/lottery";
import { otpRequestRule } from "./message/otp";
import { apkInstallRule } from "./message/apk";

/**
 * The rule registry.
 *
 * To add a detection rule:
 *   1. Create one file that exports a `Rule` (see src/rules/types.ts).
 *   2. Import it here and add it to this array.
 *
 * That is all. Scoring, the API and the UI read `title`, `weight`, `reason`,
 * `evidence` and `strong` from each finding, so they need no other changes.
 */
export const rules: readonly Rule[] = [
  rawIpRule,
  urlShortenerRule,
  suspiciousTldRule,
  newDomainRule,
  lookalikeDomainRule,
  urgencyRule,
  kycExpiryRule,
  feeRequestRule,
  lotteryPrizeRule,
  otpRequestRule,
  apkInstallRule,
];

/** Returns the rules that are not disabled with `enabled: false`. */
export function getEnabledRules(): Rule[] {
  return rules.filter((rule) => rule.enabled !== false);
}
