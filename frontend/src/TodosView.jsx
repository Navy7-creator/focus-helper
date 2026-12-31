import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import CustomSelect from "./CustomSelect";

const blankTask = {
  title: "", description: "", priority: 2, scheduled_date: "", start_time: "", estimated_pomodoros: 1,
};

export default function TodosView({ tasks, onAddTask, onUpdateTask, onDeleteTask, onSelectFocusTask }) {
  const [filter, setFilter] = useState("open");
  const [draft, setDraft] = useState(blankTask);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const titleRef = useRef(null);
  const location = useLocation();
  const shownTasks = tasks.filter((task) => filter === "all" || (filter === "open" ? !task.complete : task.complete));

  useEffect(() => {
    if (new URLSearchParams(location.search).has("new")) titleRef.current?.focus();
  }, [location.search]);

  function editTask(task) {
    setDraft({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || 2,
      scheduled_date: task.scheduled_date || "",
      start_time: task.start_time || "",
      estimated_pomodoros: task.estimated_pomodoros || 1,
    });
    setEditingId(task.id);
  }

  async function submit(event) {
    event.preventDefault();
    if (!draft.title.trim()) return;
    setError("");
    try {
      if (editingId) {
        const task = tasks.find((item) => item.id === editingId);
        await onUpdateTask(task, draft);
      } else {
        await onAddTask(draft);
      }
      setDraft(blankTask);
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Could not save this task.");
    }
  }

  async function toggle(task) {
    setError("");
    try {
      await onUpdateTask(task, { complete: !task.complete });
    } catch (err) {
      setError(err.message || "Could not update task status.");
    }
  }

  async function remove(task) {
    setError("");
    try {
      await onDeleteTask(task.id);
    } catch (err) {
      setError(err.message || "Could not delete this task.");
    }
  }

  return (
    <section className="page-stack">
      <div className="page-heading"><div><p className="eyebrow">Execution</p><h1>Tasks & Todos</h1></div></div>
      <div className="task-workspace">
        <form className="surface-card task-form" onSubmit={submit}>
          <div className="card-heading"><div><p className="eyebrow">{editingId ? "Edit task" : "Create"}</p><h2>{editingId ? "Refine the details" : "Add to your deck"}</h2></div></div>
          <label className="form-label">Task title
            <input ref={titleRef} className="form-control" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="What needs your attention?" required />
          </label>
          <label className="form-label">Description
            <textarea className="form-control" rows="3" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Add useful context (optional)" />
          </label>
          <div className="form-grid">
            <label className="form-label">Priority
              <CustomSelect value={draft.priority} onChange={(priority) => setDraft({ ...draft, priority })} options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: `Priority ${n}` }))} aria-label="Priority" />
            </label>
            <label className="form-label">Estimated sprints
              <CustomSelect value={draft.estimated_pomodoros} onChange={(estimated_pomodoros) => setDraft({ ...draft, estimated_pomodoros })} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} sprint${n > 1 ? "s" : ""}` }))} aria-label="Estimated sprints" />
            </label>
          </div>
          <div className="form-grid">
            <label className="form-label">Scheduled date
              <input className="form-control" type="date" value={draft.scheduled_date} onChange={(event) => setDraft({ ...draft, scheduled_date: event.target.value })} />
            </label>
            <label className="form-label">Start time
              <input className="form-control" type="time" value={draft.start_time} onChange={(event) => setDraft({ ...draft, start_time: event.target.value })} />
            </label>
          </div>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <div className="form-actions">
            {editingId && <button type="button" className="button button-secondary" onClick={() => { setDraft(blankTask); setEditingId(null); }}>Cancel edit</button>}
            <button className="button button-primary" type="submit">{editingId ? "Save task" : "Create task"}</button>
          </div>
        </form>
        <div className="task-deck">
          <div className="surface-card task-list-card">
            <div className="card-heading">
              <div><p className="eyebrow">{shownTasks.length} shown</p><h2>Your task deck</h2></div>
              <CustomSelect value={filter} onChange={setFilter} options={[
                { value: "open", label: "Open" }, { value: "completed", label: "Completed" }, { value: "all", label: "All tasks" },
              ]} aria-label="Filter tasks" />
            </div>
            {shownTasks.length === 0 ? <p className="empty-state">No tasks here yet. Add one to get started.</p> : (
              <div className="task-list">
                {shownTasks.map((task) => (
                  <article className={`task-row${task.complete ? " task-row-complete" : ""}`} key={task.id}>
                    <input className="task-checkbox" type="checkbox" checked={Boolean(task.complete)} onChange={() => void toggle(task)} aria-label={`${task.complete ? "Reopen" : "Complete"} ${task.title}`} />
                    <div className="task-row-copy"><strong>{task.title}</strong><span>{task.description || "No description"}{task.scheduled_date ? ` · ${task.scheduled_date}${task.start_time ? ` at ${task.start_time}` : ""}` : ""}</span></div>
                    <span className={`priority-chip priority-${task.priority || 2}`}>P{task.priority || 2}</span>
                    <div className="task-row-actions">
                      {!task.complete && <button type="button" className="button button-quiet" onClick={() => onSelectFocusTask(task)}>Focus</button>}
                      <button type="button" className="button button-quiet" onClick={() => editTask(task)}>Edit</button>
                      <button type="button" className="icon-button danger-button" aria-label={`Delete ${task.title}`} onClick={() => void remove(task)}>×</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
