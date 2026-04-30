export type Patient = {
  id: string;
  name: string;
  age: number;
  conditions: string[];
  medications: string[];
  allergies: string[];
  lastVisitDate: string;
};

export type LogEntryType =
  | "voice"
  | "symptom"
  | "medication"
  | "vital"
  | "mood"
  | "question";

export type Vital = {
  bpSystolic?: number;
  bpDiastolic?: number;
  glucose?: number;
  pain?: number;
  mood?: number;
  sleepHours?: number;
  weight?: number;
};

export type LogEntry = {
  id: string;
  createdAt: string;
  type: LogEntryType;
  text?: string;
  transcript?: string;
  followUps?: { question: string; answer: string }[];
  tags?: string[];
  vital?: Vital;
  medication?: { name: string; taken: boolean; sideEffects?: string };
  mood?: number;
  question?: string;
};

export type Visit = {
  id: string;
  date: string;
  transcript: string;
  summary: VisitSummary;
};

export type VisitSummary = {
  chiefComplaint: string;
  hpi: string;
  relevantHistory: string;
  assessment: string;
  plan: string;
};

export type ClinicalAlerts = {
  redFlags: string[];
  missedMedications: string[];
  worseningTrends: string[];
  highRiskValues: string[];
};

export type SinceLastVisit = {
  newSymptoms: string[];
  symptomSeverity: string;
  medicationAdherence: string;
  sideEffects: string[];
  homeMeasurements: string;
  erVisitsHospitalizations: string;
};

export type TrendPoint = { date: string; value: number };

export type TrendDashboard = {
  weight: TrendPoint[];
  bpSystolic: TrendPoint[];
  bpDiastolic: TrendPoint[];
  glucose: TrendPoint[];
  pain: TrendPoint[];
  mood: TrendPoint[];
  sleep: TrendPoint[];
};

export type PatientSnapshot = {
  name: string;
  age: number;
  conditions: string[];
  medications: string[];
  allergies: string[];
  lastVisitDate: string;
};

export type Brief = {
  generatedAt: string;
  patientSnapshot: PatientSnapshot;
  sinceLastVisit: SinceLastVisit;
  currentConcerns: string[];
  clinicalAlerts: ClinicalAlerts;
  visitTranscriptSummary: VisitSummary;
  trendDashboard: TrendDashboard;
};

export type GapCheckResult = {
  followUps: string[];
};
