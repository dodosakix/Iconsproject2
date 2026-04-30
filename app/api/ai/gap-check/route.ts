import { NextResponse } from "next/server";
import { GAP_CHECK_SYSTEM } from "@/lib/ai/prompts";
import { chatJSON } from "@/lib/ai/openai";
import { mockGapCheck } from "@/lib/ai/mocks";
import type { GapCheckResult } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const transcript = String(body?.transcript || "").trim();

  const live = await chatJSON<GapCheckResult>(
    GAP_CHECK_SYSTEM,
    JSON.stringify({ transcript })
  );
  if (live && Array.isArray(live.followUps)) {
    return NextResponse.json({
      ...live,
      source: "openai",
    });
  }
  return NextResponse.json({ ...mockGapCheck(transcript), source: "mock" });
}
