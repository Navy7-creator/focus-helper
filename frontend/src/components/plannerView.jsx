import { useState } from "react";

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
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
        <input
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          style={{
            padding: "8px",
            borderRadius: "8px",
            background: "#1e2433",
            color: "#fff",
            border: "1px solid #293042",
          }}
        />
        <input
          type="text"
          placeholder="Block title (e.g., Code Backend)..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{
            flex: 1,
            minWidth: "200px",
            padding: "8px 12px",
            borderRadius: "8px",
            background: "#1e2433",
            color: "#fff",
            border: "1px solid #293042",
          }}
        />
        <select
          value={estimatedPomodoros}
          onChange={(e) => setEstimatedPomodoros(e.target.value)}
          style={{
            padding: "8px",
            borderRadius: "8px",
            background: "#1e2433",
            color: "#fff",
            border: "1px solid #293042",
          }}
        >
          <option value="1">1 Sprint (25m)</option>
          <option value="2">2 Sprints (50m)</option>
          <option value="3">3 Sprints (75m)</option>
          <option value="4">4 Sprints (100m)</option>
        </select>
        <button type="submit" className="add-btn">
          Schedule Block
        </button>
      </form>

      {/* Timeblocked Timeline */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {todayTasks.length === 0 ? (
          <p style={{ textAlign: "center", color: "#94a3b8" }}>No scheduled blocks for today yet.</p>
        ) : (
          todayTasks.map((task) => (
            <div
              key={task.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 14px",
                borderRadius: "8px",
                background: "#1e2433",
                border: "1px solid #293042",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ color: "#60a5fa", fontWeight: "bold", fontFamily: "monospace" }}>
                  {task.start_time || "--:--"}
                </span>
                <span style={{ textDecoration: task.complete ? "line-through" : "none", color: "#f1f5f9" }}>
                  {task.title}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <small style={{ color: "#94a3b8" }}>
                  🍅 {task.actual_pomodoros || 0} / {task.estimated_pomodoros || 1}
                </small>
                {onSelectFocusTask && !task.complete && (
                  <button
                    onClick={() => onSelectFocusTask(task)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      background: "#6366f1",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.75rem",
                      fontWeight: "bold",
                    }}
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