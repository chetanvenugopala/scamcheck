/**
 * Plain-language signal lists used by the message rules.
 * Rules only decide weight and wording; the vocabulary lives here.
 */

/** Pressure to act quickly. */
export const URGENCY_PATTERNS: readonly RegExp[] = [
  /\burgent(?:ly)?\b/i,
  /\bimmediately\b/i,
  /\bright\s+(?:now|away)\b/i,
  /\bact\s+(?:now|fast|quickly)\b/i,
  /\blast\s+(?:chance|warning|reminder)\b/i,
  /\bfinal\s+(?:notice|warning|reminder)\b/i,
  /\b(?:within|in)\s+(?:the\s+next\s+)?\d+\s*(?:minutes?|mins?|hours?|hrs?|days?)\b/i,
  /\b(?:account|card|sim|policy|connection|service)\s+(?:will\s+be|is\s+about\s+to\s+be|could\s+be)\s+(?:blocked|suspended|deactivated|closed|disconnected)\b/i,
  /\b(?:blocked|suspended|deactivated|disconnected)\s+(?:today|tonight|soon|within|in\s+\d+)\b/i,
  /\b(?:act|respond|reply|pay|update|verify|click|claim|join|call|apply|download|install|book)\s+(?:now|today|immediately|within)\b/i,
  /\bhurry\b/i,
  /\blimited\s+time\b/i,
  /\b(?:expires?|expiring|expired)\s+(?:today|tonight|soon|in\s+\d+)\b/i,
  /\b(?:turant|jaldi|abhi)\b/i,
];

/** KYC, account, SIM or connection expiry and deactivation language. */
export const KYC_EXPIRY_PATTERNS: readonly RegExp[] = [
  /\b(?:update|complete|verify|re-?verify|confirm|link|submit|finish)\b[^.!?\n]{0,30}\b(?:kyc|account|pan|aadhaar|sim|card)\b/i,
  /\b(?:account|card|sim|policy|connection|pan|aadhaar|kyc)\b[^.!?\n]{0,35}\b(?:expir(?:e|es|ed|ing)|block(?:ed)?|suspend(?:ed)?|deactivat(?:e|ed|ion)|disconnect(?:ed)?|clos(?:e|ed)|freez(?:e|ed)|pending|incomplete)\b/i,
  /\b(?:kyc|pan|aadhaar)\b[^.!?\n]{0,25}\b(?:pending|not\s+complete|incomplete|expir(?:e|es|ed|ing)|required|needed)\b/i,
  /\b(?:pan|aadhaar|sim|mobile\s+number)\b[^.!?\n]{0,25}\bnot\s+linked\b/i,
  /\b(?:re-?activate|reactivate)\s+(?:your\s+)?(?:account|sim|card|connection)\b/i,
  /\b(?:electricity|power|gas|water)\s+(?:connection|supply)\b[^.!?\n]{0,30}\b(?:disconnect(?:ed|ion)?|cut|suspend(?:ed)?)\b/i,
];

/** Requests for money: fees, charges, deposits or duties. */
export const FEE_PATTERNS: readonly RegExp[] = [
  /\b(?:registration|joining|processing|handling|documentation|verification|training|delivery|customs|clearance|courier|security|refundable|token|service|convenience)\s+(?:fee|fees|charge|charges|deposit|amount|duty|cost)\b/i,
  /\b(?:pay|deposit|transfer|send|remit|paying)\s+(?:just\s+|only\s+|a\s+|an\s+|the\s+|small\s+|nominal\s+)?(?:rs\.?|₹|inr)\s*[\d,]+/i,
  /\b(?:pay|deposit|transfer|send|remit|paying)\s+(?:just\s+|only\s+|a\s+|an\s+|the\s+|one[-\s]?time\s+|small\s+|nominal\s+)?(?:registration\s+|joining\s+|processing\s+|security\s+|refundable\s+|token\s+)?(?:fee|fees|amount|money|charges?|deposit)\b/i,
  /\bsmall\s+(?:fee|charge|amount)\b/i,
  /\b(?:fee|charges?)\s+(?:of|is|worth)\s+(?:just\s+|only\s+)?(?:rs\.?|₹|inr)?\s*\d[\d,]*\b/i,
];

/** Context that turns a fee into a job or prize scam signal. */
export const JOB_CONTEXT_PATTERNS: readonly RegExp[] = [
  /\b(?:job|jobs|hiring|recruitment|recruiter|vacancy|vacancies)\b/i,
  /\bwork\s+from\s+home\b/i,
  /\bpart[-\s]?time\b/i,
  /\bdata\s+entry\b/i,
  /\btyping\s+(?:job|work)\b/i,
  /\b(?:selected|shortlisted)\s+for\s+(?:the\s+)?(?:post|role|job|position)\b/i,
  /\boffer\s+letter\b/i,
  /\bjoining\s+(?:fee|letter|date)\b/i,
];

export const PRIZE_CONTEXT_PATTERNS: readonly RegExp[] = [
  /\b(?:prize|prizes|lucky\s+draw|lottery|winner|winners|reward|rewards|gift|gifts|hamper|jackpot|cash\s+reward|cashback)\b/i,
];

/** Delivery, loan, refund and utility contexts. Lower risk than job/prize. */
export const OTHER_FEE_CONTEXT_PATTERNS: readonly RegExp[] = [
  /\b(?:parcel|package|shipment|courier|delivery|customs|consignment)\b/i,
  /\b(?:loan|refund|claim|insurance\s+maturity|subsidy|tax\s+refund)\b/i,
  /\b(?:electricity|water|gas|broadband|mobile)\s+(?:bill|connection)\b/i,
];

/** Direct claims that the reader has won something. */
export const LOTTERY_PATTERNS: readonly RegExp[] = [
  /\byou(?:'ve|\s+have)?\s+won\b/i,
  /\byou\s+(?:are|have\s+been)\s+(?:selected|chosen)\s+as\s+(?:a\s+|the\s+)?(?:lucky\s+)?winner\b/i,
  /\bcongratulations[^.!?\n]{0,60}\b(?:won|winner|prize|lottery|lucky\s+draw|jackpot)\b/i,
  /\b(?:lucky\s+winner|lucky\s+draw|lottery|jackpot|bumper\s+prize|mega\s+prize)\b/i,
  /\b(?:cash\s+prize|prize\s+money|winning\s+amount|winnings)\b/i,
  /\bclaim\s+(?:your\s+)?(?:prize|reward|gift|winnings|cash\s+prize|prize\s+money)\b/i,
  /\b(?:free\s+gift|free\s+recharge|free\s+iphone|free\s+smartphone)\b[^.!?\n]{0,35}\b(?:claim|won|winner|congratulations|selected)\b/i,
];

/** OTP / PIN requests where the request verb comes first ("share your OTP"). */
export const OTP_REQUEST_PATTERNS: readonly RegExp[] = [
  /\b(?:share|send|tell|forward|provide|reveal|confirm|enter|type|submit|verify|read\s+out|bhejo|bhej\s+do|batao|batayein)\b[^.!?\n]{0,45}\b(?:otp|o\.t\.p|pin|cvv|mpin|upi\s+pin|atm\s+pin|card\s+number|password)\b/i,
  /\b(?:share|send|tell|forward|provide)\b[^.!?\n]{0,25}\b(?:verification\s+code|security\s+code|login\s+code)\b/i,
];

/**
 * OTP requests where the secret comes first and the verb is in a capture
 * group. The rule uses the group position to check for a nearby negation.
 */
export const OTP_AFTER_PATTERNS: readonly RegExp[] = [
  /\b(?:otp|o\.t\.p|pin|cvv|mpin|upi\s+pin|atm\s+pin|password)\b[^.!?\n]{0,30}\b(share|send|bhejo|bhej\s+do|batao|batayein|forward|provide|confirm|verify|bolo)\b/i,
];

/** "Do not share your OTP" and similar warnings are not requests. */
export const OTP_NEGATION_BEFORE_PATTERN =
  /\b(?:do\s+not|don't|dont|never|not\s+to|avoid|refuse|no\s+one|nobody|kisi\s+ko\s+na|kabhi\s+mat|mat\s+(?:share|bhejo|batana|batao))\b/i;

/** Hindi/Hinglish negation that comes after the verb ("share mat karo"). */
export const OTP_NEGATION_AFTER_PATTERN =
  /^\s*(?:mat\s+(?:karo|karna|dena|bhejna)|na\s+karein?|nahi\s+karna)\b/i;

/** APK side-loading requests. */
export const APK_PATTERNS: readonly RegExp[] = [
  /\b[\w-]+\.apk\b/i,
  /\b(?:download|install|update|open|run|allow|send|share)\b[^.!?\n]{0,45}\bapk\b/i,
  /\bapk\b[^.!?\n]{0,30}\b(?:download|install|open)\b/i,
];

/** Requests to install or update a mobile app. */
export const APP_INSTALL_PATTERNS: readonly RegExp[] = [
  /\b(?:download|install|update|reinstall)\b[^.!?\n]{0,45}\b(?:app|application)\b/i,
  /\b(?:app|application)\b[^.!?\n]{0,30}\b(?:download|install|update)\b[^.!?\n]{0,25}\b(?:link|below|here)\b/i,
];

/** Links on these hosts are normal app-store links, not side-loading. */
export const APP_STORE_HOSTS: readonly string[] = [
  "play.google.com",
  "apps.apple.com",
  "appgallery.huawei.com",
  "galaxystore.samsung.com",
  "apps.microsoft.com",
];
