"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPatient, savePatient } from "@/lib/store";
import { Card, CardBody, CardHeader } from "@/components/Card";
import type { Patient } from "@/lib/types";

const empty: Patient = {
  id: "p_local",
  name: "",
  age: 0,
  conditions: [],
  medications: [],
  allergies: [],
  lastVisitDate: new Date().toISOString().slice(0, 10),
};

export default function OnboardingPage() {
  const router = useRouter();
  const [p, setP] = useState<Patient>(empty);
  const [conditions, setConditions] = useState("");
  const [medications, setMedications] = useState("");
  const [allergies, setAllergies] = useState("");

  useEffect(() => {
    const existing = getPatient();
    if (existing) {
      setP(existing);
      setConditions(existing.conditions.join(", "));
      setMedications(existing.medications.join("\n"));
      setAllergies(existing.allergies.join(", "));
    }
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const final: Patient = {
      ...p,
      id: p.id || "p_local",
      age: Number(p.age) || 0,
      conditions: conditions
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      medications: medications
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      allergies: allergies
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      lastVisitDate: new Date(p.lastVisitDate).toISOString(),
    };
    savePatient(final);
    router.push("/");
  }

  const dateValue = p.lastVisitDate
    ? new Date(p.lastVisitDate).toISOString().slice(0, 10)
    : "";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Patient profile</h1>
        <p className="text-ink-500 mt-1">
          Tell us a little about yourself. This stays on your device.
        </p>
      </header>

      <Card>
        <CardHeader title="Basic info" />
        <CardBody>
          <form onSubmit={submit} className="space-y-5">
            <Field label="Full name">
              <input
                type="text"
                required
                value={p.name}
                onChange={(e) => setP({ ...p, name: e.target.value })}
                className="input"
                placeholder="e.g. Maya Chen"
              />
            </Field>
            <Field label="Age">
              <input
                type="number"
                required
                min={0}
                max={120}
                value={p.age || ""}
                onChange={(e) =>
                  setP({ ...p, age: Number(e.target.value) || 0 })
                }
                className="input"
                placeholder="e.g. 21"
              />
            </Field>
            <Field
              label="Conditions"
              hint="Comma-separated. e.g. Asthma, Seasonal allergies"
            >
              <input
                type="text"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                className="input"
              />
            </Field>
            <Field
              label="Medications"
              hint="One per line, include dose if you know it."
            >
              <textarea
                rows={4}
                value={medications}
                onChange={(e) => setMedications(e.target.value)}
                className="input font-mono text-sm"
                placeholder={"Albuterol HFA 90mcg — 2 puffs as needed\nFluticasone 110mcg — 2 puffs twice daily"}
              />
            </Field>
            <Field
              label="Allergies"
              hint="Comma-separated. e.g. Penicillin, Pollen"
            >
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Last visit date">
              <input
                type="date"
                value={dateValue}
                onChange={(e) =>
                  setP({ ...p, lastVisitDate: e.target.value })
                }
                className="input"
              />
            </Field>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary">
                Save profile
              </button>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="btn-ghost"
              >
                Cancel
              </button>
            </div>
          </form>
        </CardBody>
      </Card>

    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="text-sm font-medium text-ink-700 mb-1.5">{label}</div>
      {children}
      {hint && <div className="text-xs text-ink-500 mt-1">{hint}</div>}
    </label>
  );
}
