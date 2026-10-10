import React, { useState, useRef, useEffect } from "react";

function CreateArea({ onAdd }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [note, setNote] = useState({
    title: "",
    content: "",
    priority: 2
  });

  const formRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (formRef.current && !formRef.current.contains(event.target)) {
        if (!note.title && !note.content) {
          setIsExpanded(false);
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [note]);

  function handleChange(event) {
    const { name, value } = event.target;
    setNote((prevNote) => ({
      ...prevNote,
      [name]: value
    }));
  }

  function submitNote(event) {
    event.preventDefault();
    if (!note.title.trim() && !note.content.trim()) return;

    onAdd(note);
    setNote({
      title: "",
      content: "",
      priority: 2
    });
    setIsExpanded(false);
  }

  return (
    <div className="create-area-wrapper">
      <form ref={formRef} className="create-note-form" onSubmit={submitNote}>
        {isExpanded && (
          <input
            name="title"
            value={note.title}
            onChange={handleChange}
            placeholder="Title"
            className="input-title"
            autoFocus
          />
        )}

        <textarea
          name="content"
          value={note.content}
          onChange={handleChange}
          onClick={() => setIsExpanded(true)}
          placeholder={isExpanded ? "Add details, thoughts, or sub-tasks..." : "Capture a task..."}
          rows={isExpanded ? 3 : 1}
          className="input-content"
        />

        {isExpanded && (
          <div className="form-actions">
            <select 
              name="priority" 
              value={note.priority} 
              onChange={handleChange}
              className="priority-select"
            >
              <option value="1">Priority: Low</option>
              <option value="2">Priority: Medium</option>
              <option value="3">Priority: High</option>
            </select>

            <button type="submit" className="add-btn">
              Add
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

export default CreateArea;