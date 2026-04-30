"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { RoleSwitcher } from "./RoleSwitcher";
import { Disclaimer } from "./Disclaimer";
import { ensureSeed } from "@/lib/store";

const patientNav = [
  { href: "/", label: "Home" },
  { href: "/journal", label: "Voice Journal" },
  { href: "/vitals", label: "Vitals" },
  { href: "/history", label: "History" },
  { href: "/brief", label: "Pre-Visit Brief" },
];

const doctorNav = [
  { href: "/doctor", label: "Patient Chart" },
  { href: "/visit", label: "Live Visit Scribe" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    ensureSeed();
    const stored = (localStorage.getItem("cs.role") as "patient" | "doctor") || "patient";
    setRole(stored);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem("cs.role", role);
  }, [role, ready]);

  const nav = role === "patient" ? patientNav : doctorNav;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-ink-100">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
          <Link href={role === "patient" ? "/" : "/doctor"} className="flex items-center gap-2">
            <span
              aria-hidden
              className="w-8 h-8 rounded-lg bg-teal-700 text-white grid place-items-center font-bold"
            >
              C
            </span>
            <span className="font-semibold tracking-tight text-ink-900">
              CareScribe
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-1 ml-4">
            {nav.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 text-sm rounded-md transition ${
                    active
                      ? "bg-teal-50 text-teal-800"
                      : "text-ink-700 hover:bg-ink-100/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto">
            <RoleSwitcher role={role} onChange={setRole} />
          </div>
        </div>
        <div className="md:hidden border-t border-ink-100 bg-white">
          <nav className="max-w-5xl mx-auto px-2 py-2 flex gap-1 overflow-x-auto">
            {nav.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 text-sm rounded-md whitespace-nowrap transition ${
                    active
                      ? "bg-teal-50 text-teal-800"
                      : "text-ink-700 hover:bg-ink-100/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">{children}</main>
      <Disclaimer />
    </div>
  );
}
