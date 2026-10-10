import React from "react";

function Note({ id, title, content, priority, onDelete }) {
  const priorityLabels = {
    1: "Low",
    2: "Medium",
    3: "High"
  };

  return (
    <div className="note-card">
      <div className="note-header">
        <h3>{title || "Untitled Task"}</h3>
        <span className={`priority-tag priority-${priority || 2}`}>
          {priorityLabels[priority] || "Normal"}
        </span>
      </div>
      {content && <p>{content}</p>}
      <button onClick={() => onDelete(id)} className="delete-btn">
        Delete
      </button>
    </div>
  );
}

export default Note;