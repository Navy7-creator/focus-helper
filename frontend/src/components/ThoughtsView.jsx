import { useState } from "react";
import ConvertThoughtModal from "./ConvertThoughtModal";

function ThoughtsView({ thoughts, onDeleteThought, onConvertToTask }) {
  const [convertingThought, setConvertingThought] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  return (
    <section className="feature-section">
      <h2 className="section-title">⚡ Fleeting Thoughts Inbox</h2>
      <p className="section-description">
        Dump ideas mid-session without breaking focus. Review and promote them to todos when ready.
      </p>
      {errorMessage && <p className="inline-error" role="alert">{errorMessage}</p>}

      <div className="thoughts-list">
        {thoughts.length === 0 ? (
          <p className="empty-state">Your fleeting inbox is clean!</p>
        ) : (
          thoughts.map((thought) => (
            <article className="thought-card" key={thought.id}>
              <div className="thought-card-content">
                <span className="thought-card-text">{thought.text}</span>
                <small className="thought-card-time">
                  {new Date(thought.capturedAt).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </small>
              </div>
              <div className="thought-card-actions">
                <button className="button button-thought-outline" onClick={() => setConvertingThought(thought)}>
                  Convert to Todo
                </button>
                <button className="button button-icon button-danger" onClick={() => onDeleteThought(thought.id)} title="Discard">
                  ✕
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {convertingThought && (
        <ConvertThoughtModal
          thought={convertingThought}
          onSubmit={async (task) => {
          try {
            setErrorMessage("");
            await onConvertToTask(convertingThought, task);
            setConvertingThought(null);
          } catch {
            setErrorMessage("Could not convert this thought. Your thought was kept in the inbox.");
          }
          }}
          onClose={() => setConvertingThought(null)}
        />
      )}
    </section>
  );
}

export default ThoughtsView;
