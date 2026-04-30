"use client";

import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { MicButton } from "@/components/MicButton";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import type { VisitSummary } from "@/lib/types";

const SAMPLE_TRANSCRIPT = `Doctor: Hi Maya, what brings you in today?
Patient: For about a week I've had a worsening cough and chest tightness. Two nights ago I woke up at 3am, couldn't catch my breath, and used my albuterol twice.
Doctor: Any fever or chest pain unrelated to breathing?
Patient: No fever. The chest just feels tight, like a band, especially in the morning.
Doctor: Have you been taking the fluticasone twice daily?
Patient: I missed two evening doses last week. Pollen has been really high.
Doctor: Got it. Lungs sound mildly wheezy on the right. I think this is an asthma exacerbation triggered by allergens and the missed controller doses. We'll step up your fluticasone for two weeks, add montelukast at bedtime, and keep albuterol as a rescue. If you wake up short of breath again, call us right away.
Patient: Okay, that makes sense.`;

export default function VisitPage() {
  const sr = useSpeechRecognition();
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState<VisitSummary | null>(null);
  const [generating, setGenerating] = useState(false);
  const [source, setSource] = useState<"openai" | "mock" | null>(null);

  useEffect(() => {
    if (sr.transcript) setTranscript(sr.transcript);
  }, [sr.transcript]);

  const live =
    sr.isListening && sr.interim
      ? `${transcript} ${sr.interim}`.trim()
      : transcript;

  async function generate() {
    if (!transcript.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/visit-scribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = (await res.json()) as VisitSummary & {
        source?: "openai" | "mock";
      };
      setSource(data.source ?? null);
      setSummary(data);
    } finally {
      setGenerating(false);
    }
  }

  function loadSample() {
    sr.setTranscript(SAMPLE_TRANSCRIPT);
    setTranscript(SAMPLE_TRANSCRIPT);
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm text-teal-700 font-medium">Provider view</p>
        <h1 className="text-2xl font-bold tracking-tight">
          Live visit scribe
        </h1>
        <p className="text-ink-500 mt-1">
          Capture the conversation. CareScribe will draft Chief Complaint, HPI,
          Assessment, and Plan.
        </p>
      </header>

      <Card>
        <CardHeader
          title="Conversation"
          subtitle={
            sr.supported
              ? "Tap the mic to start; tap again to stop."
              : "Voice unavailable in this browser. Type or paste a transcript."
          }
          right={
            <button onClick={loadSample} className="text-sm text-teal-700 hover:underline">
              Load sample
            </button>
          }
        />
        <CardBody className="space-y-4">
          <div className="flex items-center gap-4">
            <MicButton
              size="md"
              isListening={sr.isListening}
              onToggle={() => (sr.isListening ? sr.stop() : sr.start())}
              disabled={!sr.supported}
              label={sr.isListening ? "Stop visit recording" : "Start visit recording"}
            />
            <div className="text-sm">
              {sr.isListening ? (
                <span className="text-alert-red font-medium">
                  ● Recording visit...
                </span>
              ) : (
                <span className="text-ink-500">
                  {sr.supported ? "Ready to record" : "Type below"}
                </span>
              )}
            </div>
          </div>
          <textarea
            rows={10}
            className="input font-mono text-sm"
            value={live}
            onChange={(e) => {
              setTranscript(e.target.value);
              sr.setTranscript(e.target.value);
            }}
            placeholder="Paste or transcribe the patient–physician conversation here..."
            aria-live="polite"
          />
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                sr.reset();
                setTranscript("");
                setSummary(null);
              }}
              className="btn-ghost"
            >
              Clear
            </button>
            <button
              onClick={generate}
              disabled={!transcript.trim() || generating}
              className="btn-primary"
            >
              {generating ? "Generating..." : "Generate visit note"}
            </button>
          </div>
        </CardBody>
      </Card>

      {summary && (
        <Card>
          <CardHeader
            title="Visit note (AI draft)"
            subtitle="Review and edit before signing in your EHR."
            right={
              source && (
                <span className="text-xs text-ink-500">
                  AI source: {source === "openai" ? "OpenAI" : "Mock"}
                </span>
              )
            }
          />
          <CardBody className="space-y-3 text-sm">
            <SummaryLine label="Chief complaint" value={summary.chiefComplaint} />
            <SummaryLine label="HPI" value={summary.hpi} />
            <SummaryLine
              label="Relevant history"
              value={summary.relevantHistory}
            />
            <SummaryLine label="Assessment" value={summary.assessment} />
            <SummaryLine label="Plan" value={summary.plan} />
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-ink-500 text-xs uppercase tracking-wide">
        {label}
      </div>
      <div className="text-ink-900 mt-0.5 leading-relaxed">{value || "—"}</div>
    </div>
  );
}
