import { describe, expect, it, vi } from "vitest";
import { createRdapLookup } from "@/lib/rdap";

const NOW = Date.parse("2026-12-17T00:00:00.000Z");

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/rdap+json" },
  });
}

const rdapPayload = {
  ldhName: "EXAMPLE.COM",
  events: [
    { eventAction: "registration", eventDate: "2026-12-10T00:00:00Z" },
    { eventAction: "expiration", eventDate: "2027-12-10T00:00:00Z" },
  ],
};

describe("createRdapLookup", () => {
  it("parses the registration date and computes the age in days", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(rdapPayload));
    const lookup = createRdapLookup({
      fetchImpl: fetchMock as unknown as typeof fetch,
      now: () => NOW,
    });

    const result = await lookup("Example.COM");

    expect(result).toEqual({
      status: "ok",
      domain: "example.com",
      registeredAt: "2026-12-10T00:00:00.000Z",
      ageDays: 7,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe("https://rdap.org/domain/example.com");
    expect(init.headers).toMatchObject({ Accept: "application/rdap+json" });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("returns not-found for a 404 response", async () => {
    const fetchMock = vi.fn(async () => new Response("", { status: 404 }));
    const lookup = createRdapLookup({
      fetchImpl: fetchMock as unknown as typeof fetch,
      now: () => NOW,
    });
    await expect(lookup("not-registered.example")).resolves.toEqual({
      status: "not-found",
      domain: "not-registered.example",
    });
  });

  it("falls back gracefully for HTTP errors and missing data", async () => {
    const serverError = createRdapLookup({
      fetchImpl: vi.fn(async () =>
        new Response("", { status: 503 }),
      ) as unknown as typeof fetch,
      now: () => NOW,
    });
    const httpResult = await serverError("example.com");
    expect(httpResult.status).toBe("unavailable");
    expect(httpResult.reason).toContain("HTTP 503");

    const noDate = createRdapLookup({
      fetchImpl: vi.fn(async () =>
        jsonResponse({ events: [{ eventAction: "last changed" }] }),
      ) as unknown as typeof fetch,
      now: () => NOW,
    });
    const missingResult = await noDate("example.com");
    expect(missingResult.status).toBe("unavailable");
    expect(missingResult.reason).toContain("no registration date");

    const badDate = createRdapLookup({
      fetchImpl: vi.fn(async () =>
        jsonResponse({
          events: [{ eventAction: "registration", eventDate: "not-a-date" }],
        }),
      ) as unknown as typeof fetch,
      now: () => NOW,
    });
    expect((await badDate("example.com")).status).toBe("unavailable");
  });

  it("turns network failures and timeouts into unavailable results", async () => {
    const network = createRdapLookup({
      fetchImpl: vi.fn(async () => {
        throw new TypeError("fetch failed");
      }) as unknown as typeof fetch,
      now: () => NOW,
    });
    const networkResult = await network("example.com");
    expect(networkResult.status).toBe("unavailable");
    expect(networkResult.reason).toBe("RDAP lookup failed.");

    const timeout = createRdapLookup({
      fetchImpl: vi.fn(async () => {
        const error = new Error("The operation was aborted due to timeout");
        error.name = "TimeoutError";
        throw error;
      }) as unknown as typeof fetch,
      now: () => NOW,
    });
    const timeoutResult = await timeout("example.com");
    expect(timeoutResult.status).toBe("unavailable");
    expect(timeoutResult.reason).toBe("RDAP lookup timed out.");
  });

  it("caches results per domain and avoids repeated requests", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(rdapPayload));
    const lookup = createRdapLookup({
      fetchImpl: fetchMock as unknown as typeof fetch,
      now: () => NOW,
    });

    await lookup("example.com");
    await lookup("EXAMPLE.com");
    await lookup("example.com");

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects invalid domain input without calling fetch", async () => {
    const fetchMock = vi.fn(async () => jsonResponse(rdapPayload));
    const lookup = createRdapLookup({
      fetchImpl: fetchMock as unknown as typeof fetch,
      now: () => NOW,
    });

    const result = await lookup("bad domain/with/slashes");
    expect(result.status).toBe("unavailable");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
