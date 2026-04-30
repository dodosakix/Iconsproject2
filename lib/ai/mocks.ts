import type {
  Brief,
  ClinicalAlerts,
  GapCheckResult,
  LogEntry,
  Patient,
  SinceLastVisit,
  TrendDashboard,
  TrendPoint,
  VisitSummary,
} from "../types";

const STANDARD_FIELDS = [
  {
    key: "severity",
    test: /\b(scale|0-10|0\/10|severity|out of 10|\d+\/10)\b/i,
    question:
      "On a 0–10 scale, how severe is the symptom at its worst right now?",
  },
  {
    key: "duration",
    test: /\b(for|since|hours?|days?|weeks?|minutes?|started|began)\b/i,
    question: "How long has this been going on?",
  },
  {
    key: "location",
    test: /\b(chest|head|stomach|back|arm|leg|throat|abdomen|side|neck|shoulder|knee|ankle|wrist|jaw)\b/i,
    question: "Where exactly do you feel it?",
  },
  {
    key: "triggers",
    test: /\b(after|when|trigger|caused|exercise|food|stress|cold|allergy|pollen|stairs)\b/i,
    question: "Anything that seems to trigger or worsen it?",
  },
  {
    key: "associated",
    test: /\b(also|along with|fever|nausea|cough|breath|dizzy|sweating|vomit|chills|short of breath|sob|wheez)\b/i,
    question:
      "Any other symptoms along with it (fever, nausea, shortness of breath)?",
  },
  {
    key: "medication",
    test: /\b(took|taking|inhaler|albuterol|tylenol|advil|ibuprofen|medication|med|pill|dose)\b/i,
    question: "Have you taken any medication for it, and did it help?",
  },
] as const;

export function mockGapCheck(transcript: string): GapCheckResult {
  if (!transcript || transcript.trim().length < 8) {
    return {
      followUps: [
        "Can you tell me a bit more about how you're feeling today?",
        "Are there any specific symptoms you'd like to log?",
      ],
    };
  }
  const missing = STANDARD_FIELDS.filter((f) => !f.test.test(transcript));
  const followUps = missing.slice(0, 3).map((f) => f.question);
  return { followUps };
}

export function mockVisitScribe(transcript: string): VisitSummary {
  const t = transcript.toLowerCase();
  const mentionsAsthma = /asthma|inhaler|albuterol|wheez/.test(t);
  const mentionsChest = /chest|tightness|breath/.test(t);
  return {
    chiefComplaint: mentionsChest
      ? "Episodes of chest tightness and shortness of breath."
      : "Routine follow-up.",
    hpi: transcript
      ? `Patient reports: ${transcript.slice(0, 380)}${
          transcript.length > 380 ? "…" : ""
        }`
      : "No additional history provided in this visit.",
    relevantHistory: mentionsAsthma
      ? "History of mild persistent asthma; on inhaled corticosteroid + SABA PRN."
      : "See chart for medical history.",
    assessment: mentionsChest
      ? "Likely asthma exacerbation, possibly triggered by allergens. Rule out other cardiopulmonary causes."
      : "Stable; no acute findings discussed.",
    plan:
      "Review controller adherence; consider stepping up controller therapy; reinforce rescue inhaler technique; trigger avoidance counseling; follow up in 2 weeks or sooner if symptoms worsen.",
  };
}

function pushTrend(
  arr: TrendPoint[],
  iso: string,
  value: number | undefined | null
) {
  if (typeof value !== "number" || Number.isNaN(value)) return;
  arr.push({ date: iso, value });
}

function buildTrends(entries: LogEntry[]): TrendDashboard {
  const trends: TrendDashboard = {
    weight: [],
    bpSystolic: [],
    bpDiastolic: [],
    glucose: [],
    pain: [],
    mood: [],
    sleep: [],
  };
  for (const e of entries) {
    const v = e.vital;
    if (!v) continue;
    pushTrend(trends.weight, e.createdAt, v.weight);
    pushTrend(trends.bpSystolic, e.createdAt, v.bpSystolic);
    pushTrend(trends.bpDiastolic, e.createdAt, v.bpDiastolic);
    pushTrend(trends.glucose, e.createdAt, v.glucose);
    pushTrend(trends.pain, e.createdAt, v.pain);
    pushTrend(trends.mood, e.createdAt, v.mood);
    pushTrend(trends.sleep, e.createdAt, v.sleepHours);
  }
  return trends;
}

const RED_FLAG_PATTERNS: { pattern: RegExp; label: string }[] = [
  {
    pattern: /chest (pain|tightness|pressure)/i,
    label: "Chest pain/tightness reported",
  },
  {
    pattern: /(short(ness)? of breath|hard to breathe|can'?t breathe|dyspnea)/i,
    label: "Shortness of breath reported",
  },
  { pattern: /suicidal|self.?harm/i, label: "Mental health red flag" },
  { pattern: /severe headache|worst headache/i, label: "Severe headache" },
  {
    pattern: /(slurred speech|face droop|weakness on one side|stroke)/i,
    label: "Stroke-like symptoms",
  },
  { pattern: /fainted|passed out|syncope/i, label: "Syncope" },
  { pattern: /coughing up blood|hemoptysis/i, label: "Hemoptysis" },
];

function detectRedFlags(entries: LogEntry[]): string[] {
  const found = new Set<string>();
  for (const e of entries) {
    const text = [e.transcript, e.text, e.question].filter(Boolean).join(" ");
    if (!text) continue;
    for (const r of RED_FLAG_PATTERNS) {
      if (r.pattern.test(text)) found.add(r.label);
    }
    (e.tags || []).forEach((tag) => {
      if (tag === "red-flag") found.add("Patient-tagged red flag");
    });
  }
  return Array.from(found);
}

function detectMissedMeds(entries: LogEntry[]): string[] {
  const missed: string[] = [];
  for (const e of entries) {
    if (e.type === "medication" && e.medication && e.medication.taken === false) {
      missed.push(
        `Missed dose: ${e.medication.name} on ${new Date(
          e.createdAt
        ).toLocaleDateString()}`
      );
    }
    if ((e.tags || []).includes("missed-dose") && e.text) {
      missed.push(
        `Missed dose noted: "${e.text}" (${new Date(
          e.createdAt
        ).toLocaleDateString()})`
      );
    }
  }
  return Array.from(new Set(missed));
}

function trend(values: number[]): "rising" | "falling" | "flat" {
  if (values.length < 3) return "flat";
  const first = values.slice(0, Math.ceil(values.length / 2));
  const last = values.slice(Math.floor(values.length / 2));
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  const d = avg(last) - avg(first);
  if (d > 0.6) return "rising";
  if (d < -0.6) return "falling";
  return "flat";
}

function detectWorseningTrends(trends: TrendDashboard): string[] {
  const out: string[] = [];
  const painTrend = trend(trends.pain.map((p) => p.value));
  if (painTrend === "rising") out.push("Pain scores trending upward");
  const bpTrend = trend(trends.bpSystolic.map((p) => p.value));
  if (bpTrend === "rising") out.push("Systolic blood pressure trending upward");
  const sleepTrend = trend(trends.sleep.map((p) => p.value));
  if (sleepTrend === "falling") out.push("Sleep hours declining");
  const moodTrend = trend(trends.mood.map((p) => p.value));
  if (moodTrend === "falling") out.push("Mood trending downward");
  return out;
}

function detectHighRiskValues(trends: TrendDashboard): string[] {
  const out: string[] = [];
  const lastBpS = trends.bpSystolic.at(-1)?.value;
  const lastBpD = trends.bpDiastolic.at(-1)?.value;
  if (lastBpS !== undefined && lastBpS >= 140)
    out.push(`Elevated systolic BP: ${lastBpS}`);
  if (lastBpD !== undefined && lastBpD >= 90)
    out.push(`Elevated diastolic BP: ${lastBpD}`);
  const lastGlucose = trends.glucose.at(-1)?.value;
  if (lastGlucose !== undefined && lastGlucose >= 180)
    out.push(`Elevated glucose: ${lastGlucose}`);
  const lastPain = trends.pain.at(-1)?.value;
  if (lastPain !== undefined && lastPain >= 7)
    out.push(`Severe pain reported: ${lastPain}/10`);
  return out;
}

function extractConcerns(entries: LogEntry[]): string[] {
  const concerns: string[] = [];
  for (const e of [...entries].reverse()) {
    if (e.type === "question" && e.question) concerns.push(e.question);
    if (concerns.length >= 3) break;
  }
  if (concerns.length < 3) {
    for (const e of [...entries].reverse()) {
      const t = e.text || e.transcript;
      if (
        t &&
        /(want|ask|wonder|should i|concern|worry|next time)/i.test(t) &&
        !concerns.includes(t)
      ) {
        concerns.push(t.length > 140 ? t.slice(0, 140) + "…" : t);
        if (concerns.length >= 3) break;
      }
    }
  }
  return concerns.slice(0, 3);
}

function extractNewSymptoms(entries: LogEntry[]): string[] {
  const set = new Set<string>();
  for (const e of entries) {
    (e.tags || []).forEach((t) => {
      if (
        ![
          "morning",
          "post-event",
          "missed-dose",
          "question",
          "concern",
          "red-flag",
        ].includes(t)
      )
        set.add(t);
    });
  }
  return Array.from(set);
}

function severitySummary(trends: TrendDashboard): string {
  const pains = trends.pain.map((p) => p.value);
  if (!pains.length) return "Not reported";
  const max = Math.max(...pains);
  const last = pains.at(-1) ?? 0;
  return `Recent pain ${last}/10 (peak ${max}/10 in window).`;
}

function adherenceSummary(missed: string[]): string {
  if (!missed.length) return "Reported as adherent.";
  return `${missed.length} missed dose${
    missed.length === 1 ? "" : "s"
  } documented in window.`;
}

function homeMeasurementsSummary(trends: TrendDashboard): string {
  const parts: string[] = [];
  if (trends.bpSystolic.length) {
    const last = trends.bpSystolic.at(-1)!.value;
    const lastD = trends.bpDiastolic.at(-1)?.value;
    parts.push(`BP ${last}/${lastD ?? "?"}`);
  }
  if (trends.glucose.length)
    parts.push(`glucose ${trends.glucose.at(-1)!.value}`);
  if (trends.weight.length)
    parts.push(`weight ${trends.weight.at(-1)!.value} lb`);
  if (trends.sleep.length)
    parts.push(`sleep ${trends.sleep.at(-1)!.value} h`);
  return parts.length ? parts.join(", ") : "No home measurements logged.";
}

export function mockPreVisitSummary(
  patient: Patient,
  entries: LogEntry[]
): Brief {
  const trends = buildTrends(entries);
  const redFlags = detectRedFlags(entries);
  const missedMedications = detectMissedMeds(entries);
  const worseningTrends = detectWorseningTrends(trends);
  const highRiskValues = detectHighRiskValues(trends);

  const clinicalAlerts: ClinicalAlerts = {
    redFlags,
    missedMedications,
    worseningTrends,
    highRiskValues,
  };

  const sinceLastVisit: SinceLastVisit = {
    newSymptoms: extractNewSymptoms(entries),
    symptomSeverity: severitySummary(trends),
    medicationAdherence: adherenceSummary(missedMedications),
    sideEffects: [],
    homeMeasurements: homeMeasurementsSummary(trends),
    erVisitsHospitalizations: "None reported.",
  };

  const concatTranscript = entries
    .map((e) => e.transcript || e.text || e.question || "")
    .filter(Boolean)
    .join(" ");
  const visitTranscriptSummary = mockVisitScribe(concatTranscript);

  return {
    generatedAt: new Date().toISOString(),
    patientSnapshot: {
      name: patient.name,
      age: patient.age,
      conditions: patient.conditions,
      medications: patient.medications,
      allergies: patient.allergies,
      lastVisitDate: patient.lastVisitDate,
    },
    sinceLastVisit,
    currentConcerns: extractConcerns(entries),
    clinicalAlerts,
    visitTranscriptSummary,
    trendDashboard: trends,
  };
}
