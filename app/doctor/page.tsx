"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { BriefView } from "@/components/BriefView";
import { getBrief, getEntries, getPatient, setBrief } from "@/lib/store";
import type { Brief } from "@/lib/types";

export default function DoctorPage() {
  const [brief, setLocalBrief] = useState<Brief | null>(null);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<"openai" | "mock" | null>(null);

  useEffect(() => {
    const cached = getBrief();
    if (cached) {
      setLocalBrief(cached);
    } else {
      void generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function generate() {
    setLoading(true);
    try {
      const patient = getPatient();
      const entries = getEntries();
      if (!patient) return;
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
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <p className="text-sm text-teal-700 font-medium">Provider view</p>
          <h1 className="text-2xl font-bold tracking-tight">
            Patient chart
          </h1>
          <p className="text-ink-500 mt-1">
            Standardized pre-visit summary. Scan top-to-bottom in under a
            minute.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/visit" className="btn-secondary">
            Start live visit
          </Link>
          <button
            onClick={generate}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? "Refreshing..." : "Refresh chart"}
          </button>
        </div>
      </header>

      {!brief && loading && (
        <Card>
          <CardBody className="py-10 text-center text-ink-500 text-sm">
            Generating chart from latest entries...
          </CardBody>
        </Card>
      )}

      {!brief && !loading && (
        <Card>
          <CardHeader title="No data yet" />
          <CardBody>
            <p className="text-sm text-ink-500">
              Patient hasn't logged anything yet.
            </p>
          </CardBody>
        </Card>
      )}

      {brief && <BriefView brief={brief} source={source} />}
    </div>
  );
}
