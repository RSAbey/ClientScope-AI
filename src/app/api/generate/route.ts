import { NextResponse } from "next/server";

/**
 * Phase 3: Gemini AI proposal generation endpoint.
 * POST /api/generate — Body: { requirements: string }
 */
export async function POST() {
  return NextResponse.json(
    { error: "Not implemented yet. Coming in Phase 3." },
    { status: 501 }
  );
}
