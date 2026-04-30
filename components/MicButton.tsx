"use client";

type Props = {
  isListening: boolean;
  onToggle: () => void;
  size?: "lg" | "md";
  disabled?: boolean;
  label?: string;
};

export function MicButton({
  isListening,
  onToggle,
  size = "lg",
  disabled = false,
  label,
}: Props) {
  const dim = size === "lg" ? "w-32 h-32" : "w-20 h-20";
  const icon = size === "lg" ? "w-12 h-12" : "w-8 h-8";
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={isListening}
      aria-label={
        label || (isListening ? "Stop recording" : "Start recording")
      }
      className={`relative ${dim} rounded-full grid place-items-center transition shadow-soft text-white disabled:opacity-50 disabled:cursor-not-allowed ${
        isListening ? "bg-alert-red mic-pulse" : "bg-teal-700 hover:bg-teal-800"
      }`}
    >
      <svg
        className={icon}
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
    </button>
  );
}
