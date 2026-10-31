import { useState } from "react";
import CustomSelect from "./CustomSelect";

function TaskModal({ mode, onClose, onSubmit }) {
  const isSchedule = mode === "schedule";
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState(isSchedule ? 2 : 3);
  const [scheduledDate, setScheduledDate] = useState(isSchedule ? new Date().toISOString().split("T")[0] : "");
  const [startTime, setStartTime] = useState("09:00");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);
  const [description, setDescription] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    await onSubmit({
      title: title.trim(),
      description,
      priority: Number(priority),
      scheduled_date: scheduledDate || null,
      start_time: isSchedule ? startTime : null,
      estimated_pomodoros: Number(estimatedPomodoros),
    });
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="compact-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <h2 id="task-modal-title">{isSchedule ? "New timeblock" : "New task"}</h2>
          <button className="micro-icon-button" onClick={onClose} title="Close">✕</button>
        </div>
        <form className="compact-form" onSubmit={handleSubmit}>
          <input className="form-control" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={isSchedule ? "Block title" : "Task title"} autoFocus required />
          <input className="form-control" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Optional context" />
          <div className="compact-form-grid">
            <CustomSelect className="form-control" value={priority} onChange={setPriority} aria-label="Priority"
              options={[1, 2, 3, 4, 5].map((value) => ({ value, label: `Priority ${value}` }))} />
            <CustomSelect className="form-control" value={estimatedPomodoros} onChange={setEstimatedPomodoros} aria-label="Estimated sprints"
              options={[1, 2, 3, 4].map((value) => ({ value, label: `${value} sprint${value > 1 ? "s" : ""}` }))} />
          </div>
          {isSchedule && (
            <div className="compact-form-grid">
              <input className="form-control" type="date" value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} />
              <input className="form-control" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
            </div>
          )}
          <div className="modal-actions">
            <button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit">Create</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskModal;
