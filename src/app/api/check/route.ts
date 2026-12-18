import { NextResponse } from "next/server";
import { analyzeMessage } from "@/lib/analyze";
import { MAX_MESSAGE_LENGTH } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * POST /api/check  { "text": "..." }
 *
 * Runs the rule engine on the server, including RDAP domain-age lookups.
 * Nothing is stored on the server.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse('Send a JSON body with a "text" field.', 400);
  }

  const raw =
    typeof payload === "object" &&
    payload !== null &&
    typeof (payload as { text?: unknown }).text === "string"
      ? (payload as { text: string }).text
      : "";
  const text = raw.trim();

  if (!text) {
    return errorResponse("Paste a message or link to check.", 400);
  }
  if (text.length > MAX_MESSAGE_LENGTH) {
    return errorResponse(
      `Message is too long. Keep it under ${MAX_MESSAGE_LENGTH.toLocaleString("en-IN")} characters.`,
      413,
    );
  }

  try {
    const report = await analyzeMessage(text);
    return NextResponse.json(report, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return errorResponse("The check could not run. Please try again.", 500);
  }
}

export function GET() {
  return NextResponse.json(
    { error: 'Use POST with a JSON body: { "text": "..." }.' },
    { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } },
  );
}
