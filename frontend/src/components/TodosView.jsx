import CreateArea from "../CreateArea";
import Note from "../Note";

function TodosView({ notes, onAddNote, onDeleteNote, onToggleComplete }) {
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
            complete={noteItem.complete}
            onToggle={() => onToggleComplete(noteItem)}
          />
        ))}
      </div>
    </section>
  );
}

export default TodosView;