import { describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/check/route";
import { MAX_MESSAGE_LENGTH } from "@/lib/limits";

function post(body: string): Promise<Response> {
  return POST(
    new Request("http://localhost/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    }),
  );
}

describe("/api/check", () => {
  it("rejects malformed JSON", async () => {
    const response = await post("{not json");
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: 'Send a JSON body with a "text" field.',
    });
  });

  it("rejects a missing, empty or non-string text field", async () => {
    for (const body of ["{}", '{"text":"   "}', '{"text":42}']) {
      const response = await post(body);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({
        error: "Paste a message or link to check.",
      });
    }
  });

  it("rejects text longer than the shared limit", async () => {
    const response = await post(
      JSON.stringify({ text: "a".repeat(MAX_MESSAGE_LENGTH + 1) }),
    );
    expect(response.status).toBe(413);
    const payload = (await response.json()) as { error: string };
    expect(payload.error).toContain("too long");
  });

  it("returns a live report for a valid message", async () => {
    const response = await post(
      JSON.stringify({
        text: "Your OTP for login is 482913. Do not share it with anyone.",
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const report = (await response.json()) as {
      risk: string;
      score: number;
      findings: unknown[];
      meta: { rulesRun: number; linksFound: number };
      checkedAt: string;
    };
    expect(report.risk).toBe("low");
    expect(report.score).toBe(0);
    expect(report.findings).toEqual([]);
    expect(report.meta.rulesRun).toBe(11);
    expect(report.meta.linksFound).toBe(0);
    expect(Number.isNaN(Date.parse(report.checkedAt))).toBe(false);
  });

  it("answers GET with a helpful 405", async () => {
    const response = GET();
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("POST");
    expect(await response.json()).toEqual({
      error: 'Use POST with a JSON body: { "text": "..." }.',
    });
  });
});
