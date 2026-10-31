import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";

const QuickDumpBar = forwardRef(function QuickDumpBar({ onAddThought }, ref) {
  const [thoughtInput, setThoughtInput] = useState("");
  const inputRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);

  useEffect(() => {
    if (!showConfirmation) return undefined;
    const timeout = window.setTimeout(() => setShowConfirmation(false), 2400);
    return () => window.clearTimeout(timeout);
  }, [showConfirmation]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = thoughtInput.trim();
    if (!text || isSaving) return;

    setIsSaving(true);
    setErrorMessage("");
    try {
      await onAddThought(text);
      setThoughtInput("");
      setShowConfirmation(true);
    } catch {
      setErrorMessage("Could not save that thought. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="quick-dump" aria-label="Quick thought capture">
      <div className="quick-dump-heading">
        <span className="quick-dump-kicker">Quick capture</span>
        <span className="quick-dump-hint">Save it now. Review it later.</span>
      </div>
      <form className="quick-dump-form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          className="thought-input"
          type="text"
          value={thoughtInput}
          onChange={(event) => setThoughtInput(event.target.value)}
          placeholder="Capture a fleeting thought..."
          aria-label="Fleeting thought"
        />
        <button className="button button-thought" type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Send"}
        </button>
      </form>
      {showConfirmation && (
        <span className="dump-confirmation" role="status">
          ✓ Sent to Fleeting Inbox
        </span>
      )}
      {errorMessage && <span className="dump-error" role="alert">{errorMessage}</span>}
    </section>
  );
});

export default QuickDumpBar;
