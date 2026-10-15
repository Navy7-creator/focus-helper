import { useCallback, useState, useEffect } from "react";
import { logSession } from "../api/client";

function PomodoroView({ activeFocusTask, onSessionComplete }) {
  // Load saved durations (in minutes) or fallback to defaults
  const [focusLength, setFocusLength] = useState(() => {
    return Number(localStorage.getItem("pomodoro_focus_min")) || 25;
  });
  const [breakLength, setBreakLength] = useState(() => {
    return Number(localStorage.getItem("pomodoro_break_min")) || 5;
  });

  // Mode: "focus" | "break"
  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(focusLength * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Sync timer when focusLength changes and timer is idle
  useEffect(() => {
    if (!isRunning && mode === "focus") {
      const syncTimer = setTimeout(() => setSecondsLeft(focusLength * 60), 0);
      return () => clearTimeout(syncTimer);
    }
  }, [focusLength, mode, isRunning]);

  // Sync timer when breakLength changes and timer is idle
  useEffect(() => {
    if (!isRunning && mode === "break") {
      const syncTimer = setTimeout(() => setSecondsLeft(breakLength * 60), 0);
      return () => clearTimeout(syncTimer);
    }
  }, [breakLength, mode, isRunning]);

  // Save settings to localStorage whenever adjusted
  useEffect(() => {
    localStorage.setItem("pomodoro_focus_min", focusLength);
    localStorage.setItem("pomodoro_break_min", breakLength);
  }, [focusLength, breakLength]);

  // Record completed focus interval to PostgreSQL
  const logCompletedSprint = useCallback(async (duration) => {
    try {
      await logSession({
        duration_minutes: duration,
        mode: "pomodoro",
        completed: true,
        todo_id: activeFocusTask ? activeFocusTask.id : null,
      });

      if (onSessionComplete && activeFocusTask) {
        onSessionComplete(activeFocusTask.id);
      }
    } catch (err) {
      console.error("Failed to log focus sprint:", err);
    }
  }, [activeFocusTask, onSessionComplete]);

  // Countdown Interval
  useEffect(() => {
    let timer = null;
    if (isRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      const completion = setTimeout(() => {
        setIsRunning(false);
        if (mode === "focus") {
          logCompletedSprint(focusLength);
          alert("Focus session complete! Time for a break.");
          setMode("break");
          setSecondsLeft(breakLength * 60);
        } else {
          alert("Break is over! Ready to focus again?");
          setMode("focus");
          setSecondsLeft(focusLength * 60);
        }
      }, 0);
      return () => clearTimeout(completion);
    }
    return () => clearInterval(timer);
  }, [isRunning, secondsLeft, mode, breakLength, focusLength, logCompletedSprint]);

  function switchMode(newMode) {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(newMode === "focus" ? focusLength * 60 : breakLength * 60);
  }

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(mode === "focus" ? focusLength * 60 : breakLength * 60);
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return (
    <section className="feature-section">
      <div className="pomodoro-header-row">
        <h2 className="section-title">
          {mode === "focus" ? "🎯 Focus Sprint" : "☕ Chill & Rest"}
        </h2>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="settings-toggle-btn"
          title="Adjust Timer Lengths"
        >
          ⚙ Settings
        </button>
      </div>

      {/* Pinned Active Focus Goal from Daily Planner */}
      {activeFocusTask && mode === "focus" && (
        <div style={{ textAlign: "center", marginBottom: "14px" }}>
          <span
            style={{
              background: "#312e81",
              color: "#c7d2fe",
              padding: "6px 16px",
              borderRadius: "9999px",
              fontSize: "0.85rem",
              fontWeight: "600",
            }}
          >
            🎯 Active Goal: {activeFocusTask.title}
          </span>
        </div>
      )}

      <div className="pomodoro-wrapper">
        {/* Mode Switcher Tabs */}
        <div className="pomo-mode-selector">
          <button
            className={`pomo-mode-btn ${mode === "focus" ? "active" : ""}`}
            onClick={() => switchMode("focus")}
          >
            Focus ({focusLength}m)
          </button>
          <button
            className={`pomo-mode-btn ${mode === "break" ? "active" : ""}`}
            onClick={() => switchMode("break")}
          >
            Break ({breakLength}m)
          </button>
        </div>

        {/* Big Countdown Timer */}
        <div className={`pomodoro-timer ${mode === "break" ? "timer-break" : ""}`}>
          {formattedTime}
        </div>

        {/* Action Controls */}
        <div className="pomodoro-actions">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`btn-timer ${isRunning ? "btn-pause" : "btn-start"}`}
          >
            {isRunning ? "Pause" : mode === "focus" ? "Start Focus" : "Start Break"}
          </button>
          <button onClick={handleReset} className="btn-timer btn-reset">
            Reset
          </button>
        </div>

        {/* Settings Panel to Increase / Decrease Timer Length */}
        {showSettings && (
          <div className="timer-settings-card">
            <h4>Customize Durations</h4>
            <div className="setting-control-row">
              <label>Focus Length (min):</label>
              <div className="adjuster-buttons">
                <button
                  onClick={() => setFocusLength((m) => Math.max(5, m - 5))}
                  disabled={isRunning}
                >
                  -5
                </button>
                <span>{focusLength}m</span>
                <button
                  onClick={() => setFocusLength((m) => Math.min(90, m + 5))}
                  disabled={isRunning}
                >
                  +5
                </button>
              </div>
            </div>

            <div className="setting-control-row">
              <label>Break Length (min):</label>
              <div className="adjuster-buttons">
                <button
                  onClick={() => setBreakLength((m) => Math.max(1, m - 1))}
                  disabled={isRunning}
                >
                  -1
                </button>
                <span>{breakLength}m</span>
                <button
                  onClick={() => setBreakLength((m) => Math.min(30, m + 1))}
                  disabled={isRunning}
                >
                  +1
                </button>
              </div>
            </div>
            <small className="settings-saved-note">✓ Auto-saved to browser</small>
          </div>
        )}
      </div>
    </section>
  );
}

export default PomodoroView;