import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import CustomSelect from "./CustomSelect";

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function PlannerView({ tasks, onAddTask, onSelectFocusTask }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(localDate);
  const [startTime, setStartTime] = useState("09:00");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);
  const [error, setError] = useState("");
  const titleRef = useRef(null);
  const location = useLocation();
  const dayTasks = tasks
    .filter((task) => task.scheduled_date === date)
    .sort((a, b) => (a.start_time || "").localeCompare(b.start_time || ""));

  useEffect(() => {
    if (new URLSearchParams(location.search).has("new")) titleRef.current?.focus();
  }, [location.search]);

  async function submit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    setError("");
    try {
      await onAddTask({ title, description: "", priority: 2, scheduled_date: date, start_time: startTime, estimated_pomodoros: estimatedPomodoros });
      setTitle("");
    } catch (err) {
      setError(err.message || "Could not schedule this block.");
    }
  }

  return (
    <section className="page-stack">
      <div className="page-heading"><div><p className="eyebrow">Plan intentionally</p><h1>Daily Planner</h1></div></div>
      <div className="planner-grid">
        <form className="surface-card planner-form" onSubmit={submit}>
          <p className="eyebrow">New timeblock</p><h2>Make space for it.</h2>
          <label className="form-label">Block title<input ref={titleRef} className="form-control" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Write project brief" required /></label>
          <div className="form-grid">
            <label className="form-label">Date<input className="form-control" type="date" value={date} onChange={(event) => setDate(event.target.value)} required /></label>
            <label className="form-label">Start time<input className="form-control" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required /></label>
          </div>
          <label className="form-label">Estimated sprints
            <CustomSelect value={estimatedPomodoros} onChange={setEstimatedPomodoros} options={[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} sprint${n > 1 ? "s" : ""}` }))} aria-label="Estimated sprints" />
          </label>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit">Create timeblock</button>
        </form>
        <section className="surface-card planner-timeline">
          <div className="card-heading"><div><p className="eyebrow">{date}</p><h2>Your day</h2></div><span className="count-badge">{dayTasks.length} blocks</span></div>
          {dayTasks.length === 0 ? <p className="empty-state">No upcoming blocks.</p> : (
            <div className="timeline-list">
              {dayTasks.map((task) => (
                <article className={`timeline-item${task.complete ? " task-row-complete" : ""}`} key={task.id}>
                  <time>{task.start_time || "—"}</time>
                  <div className="timeline-copy"><strong>{task.title}</strong><span>{task.actual_pomodoros || 0} / {task.estimated_pomodoros || 1} sprints</span></div>
                  {!task.complete && <button className="button button-primary button-small" type="button" onClick={() => onSelectFocusTask(task)}>Focus Now</button>}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
