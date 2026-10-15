import { useState } from "react";
import ConvertThoughtModal from "./ConvertThoughtModal";

function ThoughtsView({ thoughts, onAddThought, onDeleteThought, onConvertToTask }) {
  const [thoughtInput, setThoughtInput] = useState("");
  const [convertingThought, setConvertingThought] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();
    if (!thoughtInput.trim()) return;
    onAddThought(thoughtInput);
    setThoughtInput("");
  }

  return (
    <section className="feature-section">
      <h2 className="section-title">⚡ Fleeting Thoughts Inbox</h2>
      <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "0.85rem", marginBottom: "16px" }}>
        Dump ideas mid-session without breaking focus. Review and promote them to todos when ready.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", maxWidth: "560px", margin: "0 auto 20px auto" }}>
        <input
          type="text"
          value={thoughtInput}
          onChange={(event) => setThoughtInput(event.target.value)}
          placeholder="Dump an idea here..."
          style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "1px solid #293042", background: "#1e2433", color: "#fff" }}
        />
        <button type="submit" className="add-btn">Dump</button>
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "560px", margin: "0 auto" }}>
        {thoughts.length === 0 ? (
          <p style={{ textAlign: "center", color: "#64748b" }}>Your fleeting inbox is clean!</p>
        ) : (
          thoughts.map((thought) => (
            <div key={thought.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1e2433", border: "1px solid #293042", padding: "10px 16px", borderRadius: "8px" }}>
              <span style={{ color: "#f1f5f9" }}>{thought.text}</span>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <small style={{ color: "#64748b", fontSize: "0.75rem" }}>{thought.time}</small>
                <button onClick={() => setConvertingThought(thought)}>Convert to Todo</button>
                <button onClick={() => onDeleteThought(thought.id)} title="Discard">✕</button>
              </div>
            </div>
          ))
        )}
      </div>

      {convertingThought && (
        <ConvertThoughtModal
          thought={convertingThought}
          onSubmit={(task) => {
            onConvertToTask(convertingThought, task);
            setConvertingThought(null);
          }}
          onClose={() => setConvertingThought(null)}
        />
      )}
    </section>
  );
}

export default ThoughtsView;
