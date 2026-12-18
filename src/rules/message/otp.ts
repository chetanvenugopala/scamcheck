import {
  OTP_AFTER_PATTERNS,
  OTP_NEGATION_AFTER_PATTERN,
  OTP_NEGATION_BEFORE_PATTERN,
  OTP_REQUEST_PATTERNS,
} from "@/data/message-signals";
import { asQuote, cleanSnippet } from "@/lib/rule-utils";
import type { Rule } from "../types";

function toGlobal(pattern: RegExp): RegExp {
  return new RegExp(
    pattern.source,
    pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`,
  );
}

/** Position right after the last sentence break before `position`. */
function clauseStart(text: string, position: number): number {
  for (let i = position - 1; i >= 0; i -= 1) {
    const char = text[i];
    if (char === "\n" || char === "!" || char === "?") return i + 1;
    if (char === "." && (i === text.length - 1 || /\s/.test(text[i + 1]))) {
      return i + 1;
    }
  }
  return 0;
}

/**
 * "Do not share your OTP" is a warning, not a request. Check the words
 * between the start of the clause and the request verb.
 */
function isNegatedBefore(text: string, verbPosition: number): boolean {
  const prefix = text.slice(clauseStart(text, verbPosition), verbPosition);
  return OTP_NEGATION_BEFORE_PATTERN.test(prefix);
}

function collectOtpRequests(text: string): string[] {
  const seen = new Set<string>();
  const snippets: string[] = [];

  function add(snippet: string) {
    const key = snippet.toLowerCase();
    if (!snippet || seen.has(key) || snippets.length >= 3) return;
    seen.add(key);
    snippets.push(snippet);
  }

  // Verb first: "share your OTP", "enter the PIN".
  for (const pattern of OTP_REQUEST_PATTERNS) {
    for (const match of text.matchAll(toGlobal(pattern))) {
      if (match.index === undefined) continue;
      if (isNegatedBefore(text, match.index)) continue;
      add(cleanSnippet(match[0]));
    }
  }

  // Secret first: "OTP bhejo", "OTP is 123456, do not share".
  for (const pattern of OTP_AFTER_PATTERNS) {
    for (const match of text.matchAll(toGlobal(pattern))) {
      if (match.index === undefined) continue;
      const verb = match[1];
      if (!verb) continue;

      const verbPosition = match.index + match[0].lastIndexOf(verb);
      if (isNegatedBefore(text, verbPosition)) continue;

      const afterVerb = text.slice(
        verbPosition + verb.length,
        verbPosition + verb.length + 30,
      );
      if (OTP_NEGATION_AFTER_PATTERN.test(afterVerb)) continue;

      add(cleanSnippet(match[0]));
    }
  }

  return snippets;
}

export const otpRequestRule: Rule = {
  id: "message.otp-request",
  title: "OTP, PIN or card-detail request",
  description:
    "Flags requests to share or enter an OTP, PIN, CVV or password, and ignores warnings such as 'do not share your OTP'. A request plus a link is a strong signal.",
  category: "message",
  run(input) {
    const snippets = collectOtpRequests(input.normalizedText);
    if (snippets.length === 0) return [];

    const hasLink = input.links.length > 0;
    const evidence = snippets.map(asQuote);
    if (hasLink) evidence.push("The message also includes a link.");

    return [
      {
        ruleId: otpRequestRule.id,
        title: hasLink
          ? "OTP or PIN request with a link"
          : "OTP or PIN request",
        weight: hasLink ? 40 : 26,
        strong: hasLink,
        reason: hasLink
          ? "Asks for an OTP, PIN or card detail and includes a link. Banks and delivery companies never ask you to share these."
          : "Asks for an OTP, PIN or card detail. Banks and delivery companies never ask you to share these.",
        evidence,
      },
    ];
  },
};
