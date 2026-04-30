import type { LogEntry } from "@/lib/types";

const TYPE_LABEL: Record<LogEntry["type"], string> = {
  voice: "Voice",
  symptom: "Symptom",
  medication: "Medication",
  vital: "Vitals",
  mood: "Mood",
  question: "Question",
};

const TYPE_COLOR: Record<LogEntry["type"], string> = {
  voice: "bg-teal-50 text-teal-800",
  symptom: "bg-amber-50 text-amber-800",
  medication: "bg-indigo-50 text-indigo-800",
  vital: "bg-sky-50 text-sky-800",
  mood: "bg-pink-50 text-pink-800",
  question: "bg-violet-50 text-violet-800",
};

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function vitalLine(e: LogEntry) {
  const v = e.vital;
  if (!v) return null;
  const parts: string[] = [];
  if (v.bpSystolic !== undefined && v.bpDiastolic !== undefined)
    parts.push(`BP ${v.bpSystolic}/${v.bpDiastolic}`);
  if (v.glucose !== undefined) parts.push(`glucose ${v.glucose}`);
  if (v.pain !== undefined) parts.push(`pain ${v.pain}/10`);
  if (v.mood !== undefined) parts.push(`mood ${v.mood}/5`);
  if (v.sleepHours !== undefined) parts.push(`sleep ${v.sleepHours}h`);
  if (v.weight !== undefined) parts.push(`weight ${v.weight}lb`);
  return parts.join(" · ");
}

export function EntryItem({ entry }: { entry: LogEntry }) {
  const isRedFlag = (entry.tags || []).includes("red-flag");
  return (
    <li
      className={`px-4 py-3 border-b border-ink-100 last:border-b-0 ${
        isRedFlag ? "bg-red-50/40" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <span className={`badge ${TYPE_COLOR[entry.type]}`}>
          {TYPE_LABEL[entry.type]}
        </span>
        <div className="flex-1 min-w-0">
          {entry.type === "vital" && (
            <p className="text-sm text-ink-700">{vitalLine(entry)}</p>
          )}
          {entry.type === "voice" && (
            <p className="text-sm text-ink-700">
              {entry.text || entry.transcript}
            </p>
          )}
          {entry.type === "symptom" && (
            <p className="text-sm text-ink-700">{entry.text}</p>
          )}
          {entry.type === "medication" && entry.medication && (
            <p className="text-sm text-ink-700">
              <span className="font-medium">{entry.medication.name}</span> —{" "}
              {entry.medication.taken ? "taken" : "missed"}
              {entry.medication.sideEffects &&
              entry.medication.sideEffects !== "—"
                ? ` · side effects: ${entry.medication.sideEffects}`
                : ""}
            </p>
          )}
          {entry.type === "mood" && (
            <p className="text-sm text-ink-700">Mood: {entry.mood}/5</p>
          )}
          {entry.type === "question" && (
            <p className="text-sm text-ink-700 italic">
              “{entry.question}”
            </p>
          )}
          {entry.followUps && entry.followUps.length > 0 && (
            <ul className="mt-2 space-y-1">
              {entry.followUps.map((f, i) => (
                <li key={i} className="text-xs text-ink-500">
                  <span className="font-medium text-ink-700">Q:</span>{" "}
                  {f.question}{" "}
                  <span className="font-medium text-ink-700">A:</span>{" "}
                  {f.answer}
                </li>
              ))}
            </ul>
          )}
          {entry.tags && entry.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {entry.tags.map((t) => (
                <span
                  key={t}
                  className={`text-[11px] rounded-full px-2 py-0.5 ${
                    t === "red-flag"
                      ? "bg-red-100 text-red-800"
                      : "bg-ink-100 text-ink-700"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        <time className="text-xs text-ink-500 whitespace-nowrap">
          {formatTime(entry.createdAt)}
        </time>
      </div>
    </li>
  );
}
