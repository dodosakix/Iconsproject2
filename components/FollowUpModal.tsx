"use client";

import { useEffect, useState } from "react";

type FollowUp = { question: string; answer: string };

export function FollowUpModal({
  open,
  questions,
  onClose,
  onComplete,
}: {
  open: boolean;
  questions: string[];
  onClose: () => void;
  onComplete: (followUps: FollowUp[]) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<FollowUp[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (open) {
      setIdx(0);
      setAnswers([]);
      setDraft("");
    }
  }, [open]);

  if (!open) return null;
  if (questions.length === 0) {
    return (
      <Backdrop onClose={onClose}>
        <h2 className="text-lg font-semibold">No follow-ups needed</h2>
        <p className="text-sm text-ink-500 mt-1">
          Your entry covers the standard fields. You can save it now.
        </p>
        <div className="mt-4 flex justify-end">
          <button onClick={onClose} className="btn-primary">
            Got it
          </button>
        </div>
      </Backdrop>
    );
  }

  const total = questions.length;
  const current = questions[idx];

  function next() {
    const updated = [...answers, { question: current, answer: draft.trim() }];
    setAnswers(updated);
    setDraft("");
    if (idx + 1 < total) {
      setIdx(idx + 1);
    } else {
      onComplete(updated);
    }
  }

  function skip() {
    const updated = [...answers, { question: current, answer: "(skipped)" }];
    setAnswers(updated);
    setDraft("");
    if (idx + 1 < total) {
      setIdx(idx + 1);
    } else {
      onComplete(updated);
    }
  }

  return (
    <Backdrop onClose={onClose}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">A few quick follow-ups</h2>
        <span className="text-xs text-ink-500">
          {idx + 1} / {total}
        </span>
      </div>
      <p className="text-sm text-ink-500 mb-4">
        These help your doctor understand the full picture.
      </p>
      <div className="rounded-xl bg-teal-50 border border-teal-100 px-4 py-3 mb-3">
        <p className="text-ink-900">{current}</p>
      </div>
      <textarea
        autoFocus
        rows={3}
        className="input"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Type your answer..."
      />
      <div className="mt-4 flex justify-end gap-2">
        <button onClick={skip} className="btn-ghost">
          Skip
        </button>
        <button
          onClick={next}
          className="btn-primary"
          disabled={!draft.trim()}
        >
          {idx + 1 === total ? "Finish" : "Next"}
        </button>
      </div>
    </Backdrop>
  );
}

function Backdrop({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center px-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-ink-900/40"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative bg-white rounded-2xl shadow-soft border border-ink-100 w-full max-w-md p-5">
        {children}
      </div>
    </div>
  );
}
