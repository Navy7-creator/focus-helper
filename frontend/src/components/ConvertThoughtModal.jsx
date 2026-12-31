import { useState } from "react";
import CustomSelect from "./CustomSelect";

function ConvertThoughtModal({ thought, onSubmit, onClose }) {
  const [taskTitle, setTaskTitle] = useState(thought.text);
  const [taskDescription, setTaskDescription] = useState("");
  const [priority, setPriority] = useState(2);
  const [scheduledDate, setScheduledDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!taskTitle.trim()) return;

    setError("");
    setSaving(true);
    try {
      await onSubmit({
        title: taskTitle.trim(),
        description: taskDescription,
        priority: Number(priority),
        scheduled_date: scheduledDate || null,
        start_time: startTime || null,
        estimated_pomodoros: Number(estimatedPomodoros),
      });
    } catch (err) {
      setError(err.message || "Could not convert this thought. It is still in your inbox.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="convert-thought-title">
        <div className="modal-heading">
          <h2 id="convert-thought-title">Convert to Todo</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="form-label">
            Task Title
            <input className="form-control" type="text" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} required />
          </label>
          <label className="form-label">
            Description / Sub-notes
            <textarea className="form-control" rows="3" value={taskDescription} onChange={(event) => setTaskDescription(event.target.value)} />
          </label>
          <div className="form-grid">
            <label className="form-label">
              Priority
              <CustomSelect className="form-control" value={priority} onChange={setPriority} options={[
                { value: 1, label: "Low (1)" }, { value: 2, label: "Normal (2)" },
                { value: 3, label: "Important (3)" }, { value: 4, label: "Urgent (4)" },
                { value: 5, label: "Critical (5)" },
              ]} />
            </label>
            <label className="form-label">
              Scheduled Date
              <input className="form-control" type="date" value={scheduledDate} onChange={(event) => setScheduledDate(event.target.value)} />
            </label>
            <label className="form-label">
              Start Time
              <input className="form-control" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} />
            </label>
          </div>
          <label className="form-label">
            Estimated Pomodoros
            <CustomSelect className="form-control" value={estimatedPomodoros} onChange={setEstimatedPomodoros} options={[
              { value: 1, label: "1 Sprint (25m)" }, { value: 2, label: "2 Sprints (50m)" },
              { value: 3, label: "3 Sprints (75m)" }, { value: 4, label: "4 Sprints (100m)" },
            ]} />
          </label>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Add to Tasks"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ConvertThoughtModal;
