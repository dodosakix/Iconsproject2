"use client";

import { Card, CardBody, CardHeader } from "./Card";
import { AlertBadge } from "./AlertBadge";
import { TrendChart } from "./TrendChart";
import type { Brief } from "@/lib/types";

export function BriefView({
  brief,
  source,
}: {
  brief: Brief;
  source?: "openai" | "mock" | null;
}) {
  const hasAnyAlert =
    brief.clinicalAlerts.redFlags.length > 0 ||
    brief.clinicalAlerts.missedMedications.length > 0 ||
    brief.clinicalAlerts.worseningTrends.length > 0 ||
    brief.clinicalAlerts.highRiskValues.length > 0;

  return (
    <div className="space-y-5">
      {/* 1. Patient Snapshot */}
      <Card>
        <CardHeader
          title="Patient Snapshot"
          right={
            source && (
              <span className="text-xs text-ink-500">
                AI source: {source === "openai" ? "OpenAI" : "Mock"}
              </span>
            )
          }
        />
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <Row label="Name" value={brief.patientSnapshot.name} />
          <Row label="Age" value={String(brief.patientSnapshot.age)} />
          <Row
            label="Conditions"
            value={brief.patientSnapshot.conditions.join(", ") || "—"}
          />
          <Row
            label="Allergies"
            value={brief.patientSnapshot.allergies.join(", ") || "—"}
          />
          <Row
            label="Last Visit"
            value={
              brief.patientSnapshot.lastVisitDate
                ? new Date(
                    brief.patientSnapshot.lastVisitDate
                  ).toLocaleDateString()
                : "—"
            }
          />
          <Row
            label="Medications"
            value={
              brief.patientSnapshot.medications.length ? (
                <ul className="list-disc list-inside text-ink-700">
                  {brief.patientSnapshot.medications.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              ) : (
                "—"
              )
            }
            stack
          />
        </CardBody>
      </Card>

      {/* 2. Since Last Visit */}
      <Card>
        <CardHeader title="Since Last Visit" />
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
          <Row
            label="New symptoms"
            value={brief.sinceLastVisit.newSymptoms.join(", ") || "—"}
          />
          <Row
            label="Symptom severity"
            value={brief.sinceLastVisit.symptomSeverity || "—"}
          />
          <Row
            label="Medication adherence"
            value={brief.sinceLastVisit.medicationAdherence || "—"}
          />
          <Row
            label="Side effects"
            value={brief.sinceLastVisit.sideEffects.join(", ") || "—"}
          />
          <Row
            label="Home measurements"
            value={brief.sinceLastVisit.homeMeasurements || "—"}
          />
          <Row
            label="ER / Hospitalizations"
            value={brief.sinceLastVisit.erVisitsHospitalizations || "—"}
          />
        </CardBody>
      </Card>

      {/* 3. Current Concerns */}
      <Card>
        <CardHeader
          title="Current Concerns"
          subtitle="Top issues the patient wants addressed."
        />
        <CardBody>
          {brief.currentConcerns.length === 0 ? (
            <p className="text-sm text-ink-500">No concerns logged.</p>
          ) : (
            <ol className="list-decimal list-inside space-y-1 text-sm text-ink-700">
              {brief.currentConcerns.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ol>
          )}
        </CardBody>
      </Card>

      {/* 4. Clinical Alerts */}
      <Card
        className={hasAnyAlert ? "ring-1 ring-red-200" : undefined}
      >
        <CardHeader
          title="Clinical Alerts"
          right={
            hasAnyAlert ? (
              <AlertBadge severity="red">Action recommended</AlertBadge>
            ) : (
              <AlertBadge severity="green">All clear</AlertBadge>
            )
          }
        />
        <CardBody className="space-y-4 text-sm">
          <AlertBlock
            label="Red-flag symptoms"
            items={brief.clinicalAlerts.redFlags}
            severity="red"
          />
          <AlertBlock
            label="Missed medications"
            items={brief.clinicalAlerts.missedMedications}
            severity="amber"
          />
          <AlertBlock
            label="Worsening trends"
            items={brief.clinicalAlerts.worseningTrends}
            severity="amber"
          />
          <AlertBlock
            label="High-risk values"
            items={brief.clinicalAlerts.highRiskValues}
            severity="red"
          />
        </CardBody>
      </Card>

      {/* 5. Visit Transcript Summary */}
      <Card>
        <CardHeader title="Visit Transcript Summary" />
        <CardBody className="space-y-3 text-sm">
          <SummaryLine
            label="Chief complaint"
            value={brief.visitTranscriptSummary.chiefComplaint}
          />
          <SummaryLine label="HPI" value={brief.visitTranscriptSummary.hpi} />
          <SummaryLine
            label="Relevant history"
            value={brief.visitTranscriptSummary.relevantHistory}
          />
          <SummaryLine
            label="Assessment"
            value={brief.visitTranscriptSummary.assessment}
          />
          <SummaryLine label="Plan" value={brief.visitTranscriptSummary.plan} />
        </CardBody>
      </Card>

      {/* 6. Trend Dashboard */}
      <Card>
        <CardHeader
          title="Trend Dashboard"
          subtitle="At-home measurements over the past visit window."
        />
        <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <TrendChart
            title="Blood pressure"
            unit="mmHg"
            data={brief.trendDashboard.bpSystolic}
            secondary={{
              name: "Diastolic",
              data: brief.trendDashboard.bpDiastolic,
              color: "#94A3B8",
            }}
          />
          <TrendChart
            title="Glucose"
            unit="mg/dL"
            data={brief.trendDashboard.glucose}
          />
          <TrendChart
            title="Pain"
            unit="/10"
            data={brief.trendDashboard.pain}
            domain={[0, 10]}
            color="#DC2626"
          />
          <TrendChart
            title="Mood"
            unit="/5"
            data={brief.trendDashboard.mood}
            domain={[1, 5]}
            color="#7C3AED"
          />
          <TrendChart
            title="Sleep"
            unit="hours"
            data={brief.trendDashboard.sleep}
            color="#0EA5E9"
          />
          <TrendChart
            title="Weight"
            unit="lb"
            data={brief.trendDashboard.weight}
            color="#65A30D"
          />
        </CardBody>
      </Card>

      <p className="text-xs text-ink-500 text-center">
        Generated{" "}
        {brief.generatedAt
          ? new Date(brief.generatedAt).toLocaleString()
          : "just now"}
        . Not medical advice.
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  stack,
}: {
  label: string;
  value: React.ReactNode;
  stack?: boolean;
}) {
  return (
    <div className={stack ? "sm:col-span-2" : undefined}>
      <div className="text-ink-500 text-xs uppercase tracking-wide">
        {label}
      </div>
      <div className="text-ink-900 mt-0.5">{value}</div>
    </div>
  );
}

function AlertBlock({
  label,
  items,
  severity,
}: {
  label: string;
  items: string[];
  severity: "red" | "amber" | "green";
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-ink-700 font-medium">{label}</span>
        <AlertBadge severity={items.length === 0 ? "green" : severity}>
          {items.length === 0 ? "None" : `${items.length} flag${items.length === 1 ? "" : "s"}`}
        </AlertBadge>
      </div>
      {items.length > 0 && (
        <ul className="list-disc list-inside space-y-1 text-ink-700">
          {items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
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
