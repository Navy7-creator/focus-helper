import { useState } from "react";
import CustomSelect from "./CustomSelect";

function PlannerView({ tasks, onAddTask, onSelectFocusTask }) {
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);
  const priority = 2;

  const todayStr = new Date().toISOString().split("T")[0];

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) return;

    onAddTask({
      title,
      description: "",
      priority: Number(priority),
      complete: false,
      scheduled_date: todayStr,
      start_time: startTime,
      estimated_pomodoros: Number(estimatedPomodoros),
    });

    setTitle("");
  }

  // Filter tasks for today and sort chronologically by time
  const todayTasks = (tasks || [])
    .filter((t) => !t.scheduled_date || t.scheduled_date === todayStr)
    .sort((a, b) => (a.start_time || "00:00").localeCompare(b.start_time || "00:00"));

  return (
    <section className="feature-section">
      <h2 className="section-title">📅 Today's Timeblock Schedule</h2>

      {/* Quick Block Scheduler */}
      <form onSubmit={handleSubmit} className="planner-form">
        <input
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          className="form-control planner-time-input"
        />
        <input
          type="text"
          placeholder="Block title (e.g., Code Backend)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="form-control planner-title-input"
        />
        <CustomSelect
          value={estimatedPomodoros}
          onChange={setEstimatedPomodoros}
          className="form-control planner-sprint-input"
          options={[1, 2, 3, 4].map((value) => ({ value, label: `${value} Sprint${value > 1 ? "s" : ""} (${value * 25}m)` }))}
        />
        <button type="submit" className="add-btn">
          Schedule Block
        </button>
      </form>

      {/* Timeblocked Timeline */}
      <div className="planner-timeline">
        {todayTasks.length === 0 ? (
          <p className="empty-state">No scheduled blocks for today yet.</p>
        ) : (
          todayTasks.map((task) => (
            <div
              key={task.id}
              className="planner-block"
            >
              <div className="planner-block-main">
                <span className="planner-block-time">
                  {task.start_time || "--:--"}
                </span>
                <span className={task.complete ? "planner-block-title task-complete" : "planner-block-title"}>
                  {task.title}
                </span>
              </div>
              <div className="planner-block-actions">
                <small className="planner-sprint-count">
                  🍅 {task.actual_pomodoros || 0} / {task.estimated_pomodoros || 1}
                </small>
                {onSelectFocusTask && !task.complete && (
                  <button
                    onClick={() => onSelectFocusTask(task)}
                    className="button button-focus-small"
                  >
                    Focus Now
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default PlannerView;