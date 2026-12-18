import type {
  DomainAgeLookupResult,
  LookupDomainAge,
} from "@/rules/types";

const DEFAULT_ENDPOINT = "https://rdap.org/domain/";
const DEFAULT_TIMEOUT_MS = 2_500;
const SUCCESS_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const FAILURE_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 250;
const DAY_MS = 86_400_000;

export interface RdapLookupOptions {
  /** Defaults to https://rdap.org/domain/ */
  endpoint?: string;
  /** Abort a slow RDAP response after this many milliseconds. */
  timeoutMs?: number;
  /** Injectable clock, mainly for tests. */
  now?: () => number;
  /** Injectable fetch, mainly for tests. */
  fetchImpl?: typeof fetch;
  successCacheTtlMs?: number;
  failureCacheTtlMs?: number;
}

interface CacheEntry {
  expiresAt: number;
  value: DomainAgeLookupResult;
}

function readRegistrationDate(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null) return null;
  const events = (payload as { events?: unknown }).events;
  if (!Array.isArray(events)) return null;

  for (const event of events) {
    if (typeof event !== "object" || event === null) continue;
    const record = event as { eventAction?: unknown; eventDate?: unknown };
    if (
      typeof record.eventAction === "string" &&
      record.eventAction.toLowerCase() === "registration" &&
      typeof record.eventDate === "string"
    ) {
      return record.eventDate;
    }
  }
  return null;
}

function failure(
  domain: string,
  reason: string,
): DomainAgeLookupResult {
  return { status: "unavailable", domain, reason };
}

/**
 * Creates an RDAP domain-age lookup with a short timeout, graceful failure
 * handling and a small in-memory cache (per server instance).
 *
 * This function never throws. A failed lookup returns status "unavailable".
 */
export function createRdapLookup(options: RdapLookupOptions = {}): LookupDomainAge {
  const endpoint = options.endpoint ?? DEFAULT_ENDPOINT;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const now = options.now ?? (() => Date.now());
  const successTtl = options.successCacheTtlMs ?? SUCCESS_CACHE_TTL_MS;
  const failureTtl = options.failureCacheTtlMs ?? FAILURE_CACHE_TTL_MS;
  const cache = new Map<string, CacheEntry>();

  async function request(domain: string): Promise<DomainAgeLookupResult> {
    if (!/^[a-z0-9.-]+$/i.test(domain) || domain.length > 253) {
      return failure(domain, "Invalid domain name.");
    }

    try {
      const fetchImpl = options.fetchImpl ?? globalThis.fetch;
      const response = await fetchImpl(
        `${endpoint}${encodeURIComponent(domain)}`,
        {
          method: "GET",
          redirect: "follow",
          cache: "no-store",
          headers: {
            Accept: "application/rdap+json",
            "User-Agent": "ScamCheck/1.0 (RDAP domain-age lookup)",
          },
          signal: AbortSignal.timeout(timeoutMs),
        },
      );

      if (response.status === 404) {
        return { status: "not-found", domain };
      }
      if (!response.ok) {
        return failure(domain, `RDAP returned HTTP ${response.status}.`);
      }

      const payload: unknown = await response.json();
      const registrationDate = readRegistrationDate(payload);
      if (!registrationDate) {
        return failure(domain, "RDAP response had no registration date.");
      }

      const registeredMs = Date.parse(registrationDate);
      if (Number.isNaN(registeredMs)) {
        return failure(domain, "RDAP registration date was not valid.");
      }

      return {
        status: "ok",
        domain,
        registeredAt: new Date(registeredMs).toISOString(),
        ageDays: Math.max(0, Math.floor((now() - registeredMs) / DAY_MS)),
      };
    } catch (error) {
      if (
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError")
      ) {
        return failure(domain, "RDAP lookup timed out.");
      }
      return failure(domain, "RDAP lookup failed.");
    }
  }

  return async function lookupDomainAge(domain: string) {
    const key = domain.trim().toLowerCase();
    const cached = cache.get(key);
    if (cached && cached.expiresAt > now()) return cached.value;

    const value = await request(key);
    const ttl = value.status === "unavailable" ? failureTtl : successTtl;

    if (cache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) cache.delete(oldestKey);
    }
    cache.set(key, { value, expiresAt: now() + ttl });
    return value;
  };
}

/** Shared client for the API route. The cache lives only in this process. */
export const defaultLookupDomainAge: LookupDomainAge = createRdapLookup();
