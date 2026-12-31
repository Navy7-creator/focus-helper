import { useState } from "react";
import ConvertThoughtModal from "./components/ConvertThoughtModal";

export default function ThoughtsView({ thoughts, onDeleteThought, onConvertToTask }) {
  const [convertingThought, setConvertingThought] = useState(null);
  const [error, setError] = useState("");

  async function discard(id) {
    setError("");
    try {
      await onDeleteThought(id);
    } catch (err) {
      setError(err.message || "Could not discard this thought.");
    }
  }

  return (
    <section className="page-stack">
      <div className="page-heading"><div><p className="eyebrow">Capture now, decide later</p><h1>Fleeting Inbox</h1></div></div>
      <section className="surface-card inbox-review">
          <div className="card-heading"><div><p className="eyebrow">Triage</p><h2>Thoughts to revisit</h2></div><span className="count-badge">{thoughts.length}</span></div>
          {error && <p className="inline-error" role="alert">{error}</p>}
          {thoughts.length === 0 ? <p className="empty-state">Your fleeting inbox is clear.</p> : (
            <div className="thought-list">
              {thoughts.map((thought) => (
                <article className="thought-row" key={thought.id}>
                  <div className="thought-content"><p>{thought.text}</p><time dateTime={thought.capturedAt}>{new Date(thought.capturedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</time></div>
                  <div className="thought-actions">
                    <button type="button" className="button button-secondary button-small" onClick={() => setConvertingThought(thought)}>Convert to Todo</button>
                    <button type="button" className="icon-button danger-button" aria-label="Discard thought" onClick={() => void discard(thought.id)}>×</button>
                  </div>
                </article>
              ))}
            </div>
          )}
      </section>
      {convertingThought && (
        <ConvertThoughtModal
          thought={convertingThought}
          onClose={() => setConvertingThought(null)}
          onSubmit={async (task) => {
            await onConvertToTask(convertingThought, task);
            setConvertingThought(null);
          }}
        />
      )}
    </section>
  );
}
