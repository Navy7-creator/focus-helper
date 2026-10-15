import { useState } from "react";

function ConvertThoughtModal({ thought, onSubmit, onClose }) {
  const [taskTitle, setTaskTitle] = useState(thought.text);
  const [taskDescription, setTaskDescription] = useState("");
  const [priority, setPriority] = useState(2);
  const [startTime, setStartTime] = useState("09:00");
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);

  function handleSubmit(event) {
    event.preventDefault();
    if (!taskTitle.trim()) return;

    onSubmit({
      title: taskTitle,
      description: taskDescription,
      priority: Number(priority),
      start_time: startTime,
      estimated_pomodoros: Number(estimatedPomodoros),
    });
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
      <div style={{ background: "#1e2433", padding: "24px", borderRadius: "12px", width: "100%", maxWidth: "460px", border: "1px solid #293042", boxShadow: "0 10px 25px rgba(0,0,0,0.5)" }}>
        <h3 style={{ margin: "0 0 16px 0", color: "#f8fafc" }}>Convert Thought to Todo</h3>
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <label style={{ color: "#94a3b8" }}>
            Task Title
            <input type="text" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} required style={inputStyle} />
          </label>
          <label style={{ color: "#94a3b8" }}>
            Description / Sub-notes
            <textarea rows="3" value={taskDescription} onChange={(event) => setTaskDescription(event.target.value)} style={inputStyle} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <label style={{ color: "#94a3b8" }}>
              Priority
              <select value={priority} onChange={(event) => setPriority(event.target.value)} style={inputStyle}>
                <option value={1}>Low (1)</option>
                <option value={2}>Normal (2)</option>
                <option value={3}>Important (3)</option>
                <option value={4}>Urgent (4)</option>
                <option value={5}>Critical (5)</option>
              </select>
            </label>
            <label style={{ color: "#94a3b8" }}>
              Start Time
              <input type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} style={inputStyle} />
            </label>
          </div>
          <label style={{ color: "#94a3b8" }}>
            Estimated Pomodoros
            <select value={estimatedPomodoros} onChange={(event) => setEstimatedPomodoros(event.target.value)} style={inputStyle}>
              <option value={1}>1 Sprint (25m)</option>
              <option value={2}>2 Sprints (50m)</option>
              <option value={3}>3 Sprints (75m)</option>
              <option value={4}>4 Sprints (100m)</option>
            </select>
          </label>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "12px" }}>
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit">Add to Tasks</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  marginTop: "4px",
  padding: "8px 12px",
  borderRadius: "6px",
  background: "#0f172a",
  border: "1px solid #334155",
  color: "#fff",
  boxSizing: "border-box",
};

export default ConvertThoughtModal;
