import { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-bg-card rounded-2xl shadow-soft border border-ink-100 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 px-5 pt-5">
      <div className="flex-1 min-w-0">
        <h2 className="text-base font-semibold text-ink-900">{title}</h2>
        {subtitle && (
          <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {right}
    </div>
  );
}

export function CardBody({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`px-5 py-5 ${className}`}>{children}</div>;
}
