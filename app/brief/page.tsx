"use client";

import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { BriefView } from "@/components/BriefView";
import { getBrief, getEntries, getPatient, setBrief } from "@/lib/store";
import type { Brief } from "@/lib/types";

export default function BriefPage() {
  const [brief, setLocalBrief] = useState<Brief | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"openai" | "mock" | null>(null);

  useEffect(() => {
    setLocalBrief(getBrief());
  }, []);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      const patient = getPatient();
      const entries = getEntries();
      if (!patient) {
        setError("Please set up your profile first.");
        return;
      }
      const res = await fetch("/api/ai/pre-visit-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient, entries }),
      });
      const data = (await res.json()) as Brief & {
        source?: "openai" | "mock";
      };
      setSource(data.source ?? null);
      setLocalBrief(data);
      setBrief(data);
    } catch (e) {
      setError("Failed to generate brief. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pre-visit brief</h1>
          <p className="text-ink-500 mt-1">
            One-page summary of everything since your last visit, ready for your
            doctor.
          </p>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="btn-primary"
        >
          {loading
            ? "Generating..."
            : brief
              ? "Regenerate brief"
              : "Generate brief"}
        </button>
      </header>

      {error && (
        <Card>
          <CardBody>
            <p className="text-alert-red text-sm">{error}</p>
          </CardBody>
        </Card>
      )}

      {!brief && !loading && (
        <Card>
          <CardHeader title="No brief yet" subtitle="Click 'Generate brief' to create one from your recent entries." />
          <CardBody className="text-sm text-ink-500">
            CareScribe will roll up your voice journal, vitals, and questions into the standardized format your clinician expects.
          </CardBody>
        </Card>
      )}

      {brief && <BriefView brief={brief} source={source} />}
    </div>
  );
}
