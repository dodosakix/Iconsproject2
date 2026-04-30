"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { EntryItem } from "@/components/EntryItem";
import { getEntries, getPatient } from "@/lib/store";
import type { LogEntry, Patient } from "@/lib/types";

function todayCheckedIn(entries: LogEntry[]) {
  const today = new Date().toDateString();
  return entries.some(
    (e) =>
      (e.type === "voice" || e.type === "vital") &&
      new Date(e.createdAt).toDateString() === today
  );
}

export default function HomePage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);

  useEffect(() => {
    setPatient(getPatient());
    setEntries(getEntries());
  }, []);

  const recent = [...entries].slice(-6).reverse();
  const checkedIn = todayCheckedIn(entries);
  const greeting = greetingFor(new Date());
  const firstName = (patient?.name || "").split(" ")[0];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-ink-500">{formatDate(new Date())}</p>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting}
            {firstName ? `, ${firstName}` : ""}.
          </h1>
        </div>
        {!patient ? (
          <Link href="/onboarding" className="btn-secondary">
            Set up profile
          </Link>
        ) : (
          <Link href="/onboarding" className="text-sm text-teal-700 hover:underline">
            Edit profile
          </Link>
        )}
      </header>

      <Card>
        <CardHeader
          title={checkedIn ? "Daily check-in complete" : "Today's check-in"}
          subtitle={
            checkedIn
              ? "You've logged something today. Add more anytime."
              : "Tap and talk. CareScribe will ask follow-up questions if anything's missing."
          }
          right={
            checkedIn ? (
              <span className="badge bg-teal-50 text-teal-800">Done today</span>
            ) : (
              <span className="badge bg-amber-50 text-amber-800">Reminder</span>
            )
          }
        />
        <CardBody className="flex flex-col items-center text-center gap-5 pt-2">
          <p className="text-lg text-ink-700 max-w-md">
            How are you feeling today?
          </p>
          <Link
            href="/journal"
            className="relative inline-flex items-center justify-center w-32 h-32 rounded-full bg-teal-700 hover:bg-teal-800 text-white shadow-soft transition"
            aria-label="Open voice journal"
          >
            <svg
              className="w-12 h-12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="3" width="6" height="12" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0" />
              <path d="M12 18v3" />
            </svg>
          </Link>
          <div className="flex flex-wrap gap-2 justify-center">
            <Link href="/vitals" className="btn-secondary">
              Log vitals
            </Link>
            <Link href="/brief" className="btn-ghost">
              Generate visit brief
            </Link>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Recent entries"
          subtitle="The latest items you've logged."
          right={
            <Link href="/history" className="text-sm text-teal-700 hover:underline">
              View all
            </Link>
          }
        />
        <CardBody className="p-0">
          {recent.length === 0 ? (
            <p className="px-5 py-8 text-center text-ink-500 text-sm">
              No entries yet — tap the mic to log how you're feeling.
            </p>
          ) : (
            <ul>
              {recent.map((e) => (
                <EntryItem key={e.id} entry={e} />
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

function greetingFor(d: Date) {
  const h = d.getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function formatDate(d: Date) {
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
