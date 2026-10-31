
function Note({ id, title, content, priority, complete, onDelete, onToggle }) {
  return (
    <div className={`note-card ${complete ? "note-card-complete" : ""}`}>
      <div className="note-header">
        <label className="note-title-row">
          <input className="task-checkbox" type="checkbox" checked={Boolean(complete)} onChange={onToggle} aria-label={`Complete ${title}`} />
          <h3>{title || "Untitled Task"}</h3>
        </label>
        <span className={`priority-tag priority-${priority || 2}`}>
          P{priority || 2}
        </span>
      </div>
      {content && <p>{content}</p>}
      <button onClick={() => onDelete(id)} className="delete-btn" title={`Delete ${title}`}>
        ✕ Delete
      </button>
    </div>
  );
}

export default Note;