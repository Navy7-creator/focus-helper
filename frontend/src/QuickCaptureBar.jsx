import { useEffect, useRef, useState } from "react";

export default function QuickCaptureBar({ onAddThought, isSprintCapture = false }) {
  const [text, setText] = useState("");
  const [confirmation, setConfirmation] = useState(false);
  const [error, setError] = useState("");
  const confirmationTimeout = useRef(null);

  useEffect(() => () => window.clearTimeout(confirmationTimeout.current), []);

  async function submit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    setError("");
    try {
      await onAddThought(text.trim());
      setText("");
      setConfirmation(true);
      window.clearTimeout(confirmationTimeout.current);
      confirmationTimeout.current = window.setTimeout(() => setConfirmation(false), 3500);
    } catch (err) {
      setError(err.message || "Could not save this thought.");
    }
  }

  return (
    <section
      className={`quick-capture-card surface-card${isSprintCapture ? " quick-capture-sprint" : ""}`}
      aria-label="Fleeting thought capture"
    >
      <form className="quick-capture-form" onSubmit={submit}>
        <div className="quick-capture-heading">
          <div>
            <p className="eyebrow">{isSprintCapture ? "During your focus sprint" : "Quick capture"}</p>
            <h2>{isSprintCapture ? "Park a thought and stay focused." : "Get it out of your head."}</h2>
          </div>
        </div>
        <label className="sr-only" htmlFor="quick-capture-text">Capture a thought</label>
        <textarea
          id="quick-capture-text"
          className="form-control quick-capture-input"
          rows="2"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="A thought worth revisiting…"
          required
        />
        {error && <p className="inline-error" role="alert">{error}</p>}
        <div className="capture-footer">
          {confirmation && <span className="confirmation-badge" role="status">Sent to Fleeting Inbox</span>}
          <button className="button button-primary" type="submit">Send to Fleeting Inbox</button>
        </div>
      </form>
    </section>
  );
}
