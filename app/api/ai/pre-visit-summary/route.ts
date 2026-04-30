import { NextResponse } from "next/server";
import { PRE_VISIT_SYSTEM } from "@/lib/ai/prompts";
import { chatJSON } from "@/lib/ai/openai";
import { mockPreVisitSummary } from "@/lib/ai/mocks";
import type { Brief, LogEntry, Patient } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const patient = body?.patient as Patient | undefined;
  const entries = (body?.entries as LogEntry[] | undefined) || [];

  if (!patient) {
    return NextResponse.json(
      { error: "Missing patient" },
      { status: 400 }
    );
  }

  const live = await chatJSON<Brief>(
    PRE_VISIT_SYSTEM,
    JSON.stringify({ patient, entries })
  );
  if (live && live.patientSnapshot) {
    return NextResponse.json({
      ...live,
      generatedAt: new Date().toISOString(),
      source: "openai",
    });
  }
  const mock = mockPreVisitSummary(patient, entries);
  return NextResponse.json({ ...mock, source: "mock" });
}
