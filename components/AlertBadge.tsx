type Severity = "red" | "amber" | "green";

const STYLES: Record<Severity, string> = {
  red: "bg-red-100 text-red-800 border-red-200",
  amber: "bg-amber-100 text-amber-800 border-amber-200",
  green: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export function AlertBadge({
  severity,
  children,
}: {
  severity: Severity;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`badge border ${STYLES[severity]}`}
      role={severity === "red" ? "status" : undefined}
    >
      <span
        aria-hidden
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          severity === "red"
            ? "bg-red-600"
            : severity === "amber"
              ? "bg-amber-500"
              : "bg-emerald-600"
        }`}
      />
      {children}
    </span>
  );
}
