"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { MicButton } from "@/components/MicButton";
import { FollowUpModal } from "@/components/FollowUpModal";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { newId, saveEntry } from "@/lib/store";
import type { GapCheckResult, LogEntry } from "@/lib/types";

export default function JournalPage() {
  const router = useRouter();
  const sr = useSpeechRecognition();
  const [editable, setEditable] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [completedFollowUps, setCompletedFollowUps] = useState<
    { question: string; answer: string }[]
  >([]);
  const [aiSource, setAiSource] = useState<"openai" | "mock" | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (sr.transcript) setEditable(sr.transcript);
  }, [sr.transcript]);

  const fullText = editable || sr.transcript;
  const liveText =
    sr.isListening && sr.interim ? `${fullText} ${sr.interim}`.trim() : fullText;

  function toggleListen() {
    if (!sr.supported) return;
    if (sr.isListening) sr.stop();
    else sr.start();
  }

  async function runGapCheck() {
    if (!fullText.trim()) return;
    setAnalyzing(true);
    try {
      const res = await fetch("/api/ai/gap-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: fullText }),
      });
      const data: GapCheckResult & { source?: "openai" | "mock" } =
        await res.json();
      setAiSource(data.source ?? null);
      setFollowUps(data.followUps || []);
      setShowModal(true);
    } catch {
      setFollowUps([]);
      setShowModal(true);
    } finally {
      setAnalyzing(false);
    }
  }

  function saveAndGo(followUpAnswers: { question: string; answer: string }[]) {
    const tags = inferTags(fullText);
    const entry: LogEntry = {
      id: newId("voice"),
      createdAt: new Date().toISOString(),
      type: "voice",
      transcript: fullText,
      text: fullText.length > 200 ? fullText.slice(0, 197) + "..." : fullText,
      followUps: followUpAnswers.length ? followUpAnswers : undefined,
      tags,
    };
    saveEntry(entry);
    setCompletedFollowUps(followUpAnswers);
    setSaved(true);
    setTimeout(() => router.push("/history"), 600);
  }

  function inferTags(text: string): string[] {
    const t = text.toLowerCase();
    const tags = new Set<string>();
    if (/cough/.test(t)) tags.add("cough");
    if (/chest/.test(t)) tags.add("chest");
    if (/breath|short of breath|sob|wheez/.test(t))
      tags.add("shortness of breath");
    if (/headache/.test(t)) tags.add("headache");
    if (/fever/.test(t)) tags.add("fever");
    if (/inhaler|albuterol/.test(t)) tags.add("albuterol");
    if (/missed|forgot/.test(t)) tags.add("missed-dose");
    if (/(severe|worst|emergency|er|hospital)/.test(t)) tags.add("red-flag");
    return Array.from(tags);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Voice journal</h1>
        <p className="text-ink-500 mt-1">
          Tap and talk. We'll check for missing details before saving.
        </p>
      </header>

      <Card>
        <CardHeader
          title="Tell us how you're feeling"
          subtitle={
            sr.supported
              ? "Speak naturally — symptoms, meds you took, anything new."
              : "Voice input isn't supported in this browser. Type your entry below."
          }
        />
        <CardBody className="flex flex-col items-center gap-5">
          <MicButton
            isListening={sr.isListening}
            onToggle={toggleListen}
            disabled={!sr.supported}
          />
          <div className="text-sm text-ink-500">
            {sr.isListening ? (
              <span className="text-alert-red font-medium">
                ● Recording... tap to stop
              </span>
            ) : sr.supported ? (
              "Tap to start"
            ) : (
              "Voice unavailable — use the textbox"
            )}
          </div>

          <div className="w-full">
            <label className="text-sm font-medium text-ink-700">
              Transcript
            </label>
            <textarea
              rows={6}
              className="input mt-1.5"
              value={liveText}
              onChange={(e) => {
                setEditable(e.target.value);
                sr.setTranscript(e.target.value);
              }}
              placeholder="Your spoken words appear here. You can edit before saving."
              aria-live="polite"
            />
            {sr.error && (
              <p className="text-xs text-alert-red mt-1">
                Mic error: {sr.error}. You can still type.
              </p>
            )}
          </div>

          <div className="w-full flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                sr.reset();
                setEditable("");
                setCompletedFollowUps([]);
                setSaved(false);
              }}
            >
              Clear
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={!fullText.trim() || analyzing}
              onClick={runGapCheck}
            >
              {analyzing ? "Checking..." : "Review & save"}
            </button>
          </div>
        </CardBody>
      </Card>

      {completedFollowUps.length > 0 && (
        <Card>
          <CardHeader
            title="Follow-up answers captured"
            subtitle={
              aiSource === "openai"
                ? "Generated by OpenAI"
                : "Generated by built-in gap-check"
            }
          />
          <CardBody>
            <ul className="space-y-2">
              {completedFollowUps.map((f, i) => (
                <li key={i} className="text-sm">
                  <div className="font-medium text-ink-700">{f.question}</div>
                  <div className="text-ink-500">{f.answer}</div>
                </li>
              ))}
            </ul>
            {saved && (
              <p className="mt-3 text-sm text-teal-700">
                Saved. Redirecting to history...
              </p>
            )}
          </CardBody>
        </Card>
      )}

      <FollowUpModal
        open={showModal}
        questions={followUps}
        onClose={() => {
          setShowModal(false);
          saveAndGo([]);
        }}
        onComplete={(answers) => {
          setShowModal(false);
          saveAndGo(answers);
        }}
      />
    </div>
  );
}
