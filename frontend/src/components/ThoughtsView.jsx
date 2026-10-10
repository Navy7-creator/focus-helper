import React, { useState } from "react";

function ThoughtsView({ thoughts, onAddThought, onDeleteThought }) {
  const [thoughtInput, setThoughtInput] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!thoughtInput.trim()) return;
    onAddThought(thoughtInput);
    setThoughtInput("");
  }

  return (
    <section className="feature-section">
      <h2 className="section-title">Fleeting Thoughts (Quick Dump)</h2>
      <form onSubmit={handleSubmit} className="thought-form">
        <input
          type="text"
          value={thoughtInput}
          onChange={(e) => setThoughtInput(e.target.value)}
          placeholder="Dump thoughts here to stay focused..."
          className="thought-input"
        />
        <button type="submit" className="add-btn">Dump</button>
      </form>

      <div className="thoughts-list">
        {thoughts.map((t) => (
          <div key={t.id} className="thought-pill">
            <span>{t.text}</span>
            <div className="thought-meta">
              <small>{t.time}</small>
              <button onClick={() => onDeleteThought(t.id)} className="delete-btn">✕</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default ThoughtsView;