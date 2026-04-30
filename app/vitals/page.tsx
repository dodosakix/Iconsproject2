"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { newId, saveEntry } from "@/lib/store";
import type { LogEntry, Vital } from "@/lib/types";

const MOOD_EMOJI = ["😞", "🙁", "😐", "🙂", "😄"];

export default function VitalsPage() {
  const router = useRouter();
  const [v, setV] = useState<Vital>({
    pain: 0,
    mood: 3,
    sleepHours: 7,
  });

  function update<K extends keyof Vital>(k: K, val: Vital[K]) {
    setV((prev) => ({ ...prev, [k]: val }));
  }

  function save() {
    const cleaned: Vital = {};
    (Object.keys(v) as (keyof Vital)[]).forEach((k) => {
      const val = v[k];
      if (val !== undefined && val !== null && !Number.isNaN(val))
        (cleaned as any)[k] = val;
    });
    const entry: LogEntry = {
      id: newId("vital"),
      createdAt: new Date().toISOString(),
      type: "vital",
      vital: cleaned,
      tags: ["manual"],
    };
    saveEntry(entry);
    router.push("/history");
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Log vitals</h1>
        <p className="text-ink-500 mt-1">
          Quick entries — only fill in what you have right now.
        </p>
      </header>

      <Card>
        <CardHeader title="How you're feeling" />
        <CardBody className="space-y-6">
          <SliderRow
            label="Pain"
            value={v.pain ?? 0}
            min={0}
            max={10}
            step={1}
            unit="/ 10"
            onChange={(n) => update("pain", n)}
          />
          <div>
            <Label>Mood</Label>
            <div className="flex items-center gap-2 mt-2">
              {MOOD_EMOJI.map((e, i) => {
                const score = i + 1;
                const active = v.mood === score;
                return (
                  <button
                    key={score}
                    type="button"
                    onClick={() => update("mood", score)}
                    aria-pressed={active}
                    aria-label={`Mood ${score} of 5`}
                    className={`text-2xl w-12 h-12 rounded-full grid place-items-center border transition ${
                      active
                        ? "bg-teal-50 border-teal-700"
                        : "border-ink-100 hover:bg-ink-100/50"
                    }`}
                  >
                    {e}
                  </button>
                );
              })}
            </div>
          </div>
          <SliderRow
            label="Sleep last night"
            value={v.sleepHours ?? 7}
            min={0}
            max={12}
            step={0.5}
            unit=" h"
            onChange={(n) => update("sleepHours", n)}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Home measurements" />
        <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NumField
            label="BP — Systolic"
            value={v.bpSystolic}
            onChange={(n) => update("bpSystolic", n)}
            placeholder="e.g. 120"
            unit="mmHg"
          />
          <NumField
            label="BP — Diastolic"
            value={v.bpDiastolic}
            onChange={(n) => update("bpDiastolic", n)}
            placeholder="e.g. 80"
            unit="mmHg"
          />
          <NumField
            label="Glucose"
            value={v.glucose}
            onChange={(n) => update("glucose", n)}
            placeholder="e.g. 95"
            unit="mg/dL"
          />
          <NumField
            label="Weight"
            value={v.weight}
            onChange={(n) => update("weight", n)}
            placeholder="e.g. 132"
            unit="lb"
          />
        </CardBody>
      </Card>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="btn-ghost"
        >
          Cancel
        </button>
        <button type="button" onClick={save} className="btn-primary">
          Save vitals
        </button>
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="text-sm font-medium text-ink-700">{children}</div>;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <span className="text-sm tabular-nums text-ink-700 font-medium">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full mt-2 accent-teal-700"
        aria-label={label}
      />
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
  placeholder,
  unit,
}: {
  label: string;
  value: number | undefined;
  onChange: (n: number | undefined) => void;
  placeholder: string;
  unit: string;
}) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <div className="mt-1.5 flex items-center gap-2">
        <input
          type="number"
          value={value ?? ""}
          onChange={(e) =>
            onChange(e.target.value === "" ? undefined : Number(e.target.value))
          }
          className="input"
          placeholder={placeholder}
        />
        <span className="text-xs text-ink-500 whitespace-nowrap">{unit}</span>
      </div>
    </label>
  );
}
