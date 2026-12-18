export interface PatternHit {
  text: string;
  index: number;
}

const MAX_EVIDENCE_SNIPPET = 96;

/** Collapses whitespace and removes list punctuation around a match. */
export function cleanSnippet(value: string, maxLength = MAX_EVIDENCE_SNIPPET): string {
  const cleaned = value
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[,;:.\-–—]+/, "")
    .replace(/[,;:.\-–—]+$/, "");

  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}

export function asQuote(value: string): string {
  return `“${value}”`;
}

/**
 * Returns every match of every pattern with its index. Patterns without the
 * global flag are copied with one, so shared RegExp objects stay stateless.
 */
export function findPatternHits(
  text: string,
  patterns: readonly RegExp[],
): PatternHit[] {
  const hits: PatternHit[] = [];

  for (const pattern of patterns) {
    const flags = pattern.flags.includes("g")
      ? pattern.flags
      : `${pattern.flags}g`;
    const globalPattern = new RegExp(pattern.source, flags);

    for (const match of text.matchAll(globalPattern)) {
      if (match.index === undefined) continue;
      const snippet = cleanSnippet(match[0]);
      if (!snippet) continue;
      hits.push({ text: snippet, index: match.index });
    }
  }

  return hits;
}

/** Unique, readable snippets for evidence lists. */
export function findPatternMatches(
  text: string,
  patterns: readonly RegExp[],
  limit = 3,
): string[] {
  const seen = new Set<string>();
  const snippets: string[] = [];

  for (const hit of findPatternHits(text, patterns)) {
    const key = hit.text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    snippets.push(hit.text);
    if (snippets.length >= limit) break;
  }

  return snippets;
}
