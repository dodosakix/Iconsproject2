import { NextResponse } from "next/server";
import { VISIT_SCRIBE_SYSTEM } from "@/lib/ai/prompts";
import { chatJSON } from "@/lib/ai/openai";
import { mockVisitScribe } from "@/lib/ai/mocks";
import type { VisitSummary } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const transcript = String(body?.transcript || "").trim();

  const live = await chatJSON<VisitSummary>(
    VISIT_SCRIBE_SYSTEM,
    JSON.stringify({ transcript })
  );
  if (live && live.chiefComplaint !== undefined) {
    return NextResponse.json({ ...live, source: "openai" });
  }
  return NextResponse.json({ ...mockVisitScribe(transcript), source: "mock" });
}
