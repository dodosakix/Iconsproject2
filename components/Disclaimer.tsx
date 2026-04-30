export function Disclaimer() {
  return (
    <footer className="border-t border-ink-100 bg-white">
      <div className="max-w-5xl mx-auto px-4 py-4 text-xs text-ink-500 leading-relaxed">
        <p>
          <span className="font-semibold text-ink-700">Privacy:</span> This is a
          demo. Data is stored locally in your browser only.
        </p>
        <p>
          <span className="font-semibold text-ink-700">Not medical advice.</span>{" "}
          CareScribe does not diagnose or replace a clinician. In an emergency,
          call 911.
        </p>
      </div>
    </footer>
  );
}
