import React from "react";
import CreateArea from "../CreateArea";
import Note from "../Note";

function TodosView({ notes, onAddNote, onDeleteNote }) {
  return (
    <section className="feature-section">
      <h2 className="section-title">Tasks & Todos</h2>
      <CreateArea onAdd={onAddNote} />
      <div className="notes-grid">
        {notes.map((noteItem) => (
          <Note
            key={noteItem.id}
            id={noteItem.id}
            title={noteItem.title}
            content={noteItem.description || noteItem.content}
            priority={noteItem.priority}
            onDelete={onDeleteNote}
          />
        ))}
      </div>
    </section>
  );
}

export default TodosView;