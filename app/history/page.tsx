"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { EntryItem } from "@/components/EntryItem";
import { getEntries } from "@/lib/store";
import type { LogEntry, LogEntryType } from "@/lib/types";

const FILTERS: { id: "all" | LogEntryType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "voice", label: "Voice" },
  { id: "vital", label: "Vitals" },
  { id: "symptom", label: "Symptoms" },
  { id: "medication", label: "Meds" },
  { id: "question", label: "Questions" },
];

export default function HistoryPage() {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<"all" | LogEntryType>("all");

  useEffect(() => {
    setEntries(getEntries());
  }, []);

  const filtered = useMemo(() => {
    const list =
      filter === "all" ? entries : entries.filter((e) => e.type === filter);
    return [...list].reverse();
  }, [entries, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, LogEntry[]>();
    for (const e of filtered) {
      const day = new Date(e.createdAt).toDateString();
      if (!map.has(day)) map.set(day, []);
      map.get(day)!.push(e);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">History</h1>
        <p className="text-ink-500 mt-1">
          Everything you've logged, newest first.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 text-sm rounded-full border transition ${
              filter === f.id
                ? "bg-teal-700 text-white border-teal-700"
                : "bg-white text-ink-700 border-ink-100 hover:bg-ink-100/50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <Card>
          <CardBody>
            <p className="text-center text-ink-500 py-8 text-sm">
              No entries yet — tap the mic to log how you're feeling.
            </p>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          {grouped.map(([day, list]) => (
            <Card key={day}>
              <CardHeader title={prettyDay(day)} />
              <CardBody className="p-0">
                <ul>
                  {list.map((e) => (
                    <EntryItem key={e.id} entry={e} />
                  ))}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function prettyDay(s: string) {
  const d = new Date(s);
  const today = new Date().toDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}
