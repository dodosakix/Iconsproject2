"use client";

import type { Brief, LogEntry, Patient } from "./types";
import { SEED_PATIENT, seedEntries } from "./seed";

const KEYS = {
  patient: "cs.patient",
  entries: "cs.entries",
  brief: "cs.brief",
  visits: "cs.visits",
  seeded: "cs.seeded.v1",
};

function isBrowser() {
  return typeof window !== "undefined";
}

export function ensureSeed(): void {
  if (!isBrowser()) return;
  if (localStorage.getItem(KEYS.seeded) === "1") return;
  if (!localStorage.getItem(KEYS.patient)) {
    localStorage.setItem(KEYS.patient, JSON.stringify(SEED_PATIENT));
  }
  if (!localStorage.getItem(KEYS.entries)) {
    localStorage.setItem(KEYS.entries, JSON.stringify(seedEntries()));
  }
  localStorage.setItem(KEYS.seeded, "1");
}

export function getPatient(): Patient | null {
  if (!isBrowser()) return null;
  const raw = localStorage.getItem(KEYS.patient);
  return raw ? (JSON.parse(raw) as Patient) : null;
}

export function savePatient(p: Patient): void {
  if (!isBrowser()) return;
  localStorage.setItem(KEYS.patient, JSON.stringify(p));
}

export function getEntries(): LogEntry[] {
  if (!isBrowser()) return [];
  const raw = localStorage.getItem(KEYS.entries);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as LogEntry[];
    return parsed.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch {
    return [];
  }
}

export function saveEntry(entry: LogEntry): void {
  if (!isBrowser()) return;
  const list = getEntries();
  list.push(entry);
  localStorage.setItem(KEYS.entries, JSON.stringify(list));
}

export function deleteEntry(id: string): void {
  if (!isBrowser()) return;
  const list = getEntries().filter((e) => e.id !== id);
  localStorage.setItem(KEYS.entries, JSON.stringify(list));
}

export function getBrief(): Brief | null {
  if (!isBrowser()) return null;
  const raw = localStorage.getItem(KEYS.brief);
  return raw ? (JSON.parse(raw) as Brief) : null;
}

export function setBrief(brief: Brief): void {
  if (!isBrowser()) return;
  localStorage.setItem(KEYS.brief, JSON.stringify(brief));
}

export function clearAll(): void {
  if (!isBrowser()) return;
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
}

export function newId(prefix = "e"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
