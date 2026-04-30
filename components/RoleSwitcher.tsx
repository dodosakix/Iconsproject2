"use client";

import { useRouter } from "next/navigation";

export function RoleSwitcher({
  role,
  onChange,
}: {
  role: "patient" | "doctor";
  onChange: (r: "patient" | "doctor") => void;
}) {
  const router = useRouter();

  const set = (r: "patient" | "doctor") => {
    onChange(r);
    router.push(r === "patient" ? "/" : "/doctor");
  };

  return (
    <div
      role="tablist"
      aria-label="Switch demo view"
      className="inline-flex p-1 rounded-full bg-ink-100/70 text-sm"
    >
      <button
        role="tab"
        aria-selected={role === "patient"}
        onClick={() => set("patient")}
        className={`px-3 py-1.5 rounded-full transition ${
          role === "patient"
            ? "bg-white text-teal-800 shadow-sm"
            : "text-ink-500 hover:text-ink-700"
        }`}
      >
        Patient
      </button>
      <button
        role="tab"
        aria-selected={role === "doctor"}
        onClick={() => set("doctor")}
        className={`px-3 py-1.5 rounded-full transition ${
          role === "doctor"
            ? "bg-white text-teal-800 shadow-sm"
            : "text-ink-500 hover:text-ink-700"
        }`}
      >
        Doctor
      </button>
    </div>
  );
}
