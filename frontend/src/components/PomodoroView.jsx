import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react";
import { logSession } from "../api/client";

const TIMER_STORAGE_KEY = "pomodoro_timer_state";
const FOCUS_PRESETS = [25, 45, 60];
const BREAK_PRESETS = [5, 15];

function readTimer(focusLength) {
  try {
    const saved = JSON.parse(localStorage.getItem(TIMER_STORAGE_KEY) || "null");
    if (!saved) return { mode: "focus", secondsLeft: focusLength * 60, isRunning: false, targetEnd: null };
    const secondsLeft = saved.isRunning && saved.targetEnd
      ? Math.max(0, Math.ceil((saved.targetEnd - Date.now()) / 1000))
      : Number(saved.secondsLeft);
    return {
      mode: saved.mode === "break" ? "break" : "focus",
      secondsLeft: Number.isFinite(secondsLeft) ? secondsLeft : focusLength * 60,
      isRunning: Boolean(saved.isRunning && saved.targetEnd),
      targetEnd: saved.targetEnd || null,
    };
  } catch {
    return { mode: "focus", secondsLeft: focusLength * 60, isRunning: false, targetEnd: null };
  }
}

function notifyComplete(mode) {
  const title = mode === "focus" ? "Pomodoro Complete" : "Break Complete";
  const body = mode === "focus" ? "Take a 5-minute break!" : "Ready for another focus sprint?";
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body });
  }
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = mode === "focus" ? 660 : 520;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.45);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.45);
  } catch (error) {
    console.debug("Audio chime unavailable:", error);
  }
}

const PomodoroView = forwardRef(function PomodoroView({ activeFocusTask, onSessionComplete, compact = false }, ref) {
  const [focusLength, setFocusLength] = useState(() => Number(localStorage.getItem("pomodoro_focus_min")) || 25);
  const [breakLength, setBreakLength] = useState(() => Number(localStorage.getItem("pomodoro_break_min")) || 5);
  const [initialTimer] = useState(() => readTimer(Number(localStorage.getItem("pomodoro_focus_min")) || 25));
  const [mode, setMode] = useState(initialTimer.mode);
  const [secondsLeft, setSecondsLeft] = useState(initialTimer.secondsLeft);
  const [isRunning, setIsRunning] = useState(initialTimer.isRunning);
  const [targetEnd, setTargetEnd] = useState(initialTimer.targetEnd);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("pomodoro_focus_min", focusLength);
    localStorage.setItem("pomodoro_break_min", breakLength);
  }, [focusLength, breakLength]);

  useEffect(() => {
    localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify({ mode, secondsLeft, isRunning, targetEnd }));
  }, [mode, secondsLeft, isRunning, targetEnd]);

  useEffect(() => {
    if (!isRunning) return undefined;
    const update = () => setSecondsLeft(Math.max(0, Math.ceil((targetEnd - Date.now()) / 1000)));
    update();
    const interval = window.setInterval(update, 250);
    return () => window.clearInterval(interval);
  }, [isRunning, targetEnd]);

  const logCompletedSprint = useCallback(async (duration) => {
    try {
      await logSession({
        duration_minutes: duration,
        mode: "pomodoro",
        completed: true,
        todo_id: activeFocusTask ? activeFocusTask.id : null,
      });
      if (activeFocusTask && onSessionComplete) onSessionComplete(activeFocusTask.id);
    } catch (error) {
      console.error("Failed to log focus sprint:", error);
    }
  }, [activeFocusTask, onSessionComplete]);

  useEffect(() => {
    if (!isRunning || secondsLeft > 0) return undefined;
    const completion = window.setTimeout(() => {
      const completedMode = mode;
      setIsRunning(false);
      setTargetEnd(null);
      setToast(completedMode === "focus"
        ? "🎉 Focus Session Finished! Time for a 5-minute break."
        : "☕ Break finished! Ready for another focus sprint.");
      notifyComplete(completedMode);
      if ("Notification" in window && Notification.permission === "default") {
        void Notification.requestPermission();
      }
      if (completedMode === "focus") {
        void logCompletedSprint(focusLength);
        setMode("break");
        setSecondsLeft(breakLength * 60);
      } else {
        setMode("focus");
        setSecondsLeft(focusLength * 60);
      }
    }, 0);
    return () => window.clearTimeout(completion);
  }, [breakLength, focusLength, isRunning, logCompletedSprint, mode, secondsLeft]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 7000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function chooseDuration(value) {
    if (isRunning) return;
    if (mode === "focus") setFocusLength(value);
    else setBreakLength(value);
    setSecondsLeft(value * 60);
    setTargetEnd(null);
  }

  const startOrPause = useCallback(() => {
    if (isRunning) {
      setSecondsLeft(Math.max(0, Math.ceil((targetEnd - Date.now()) / 1000)));
      setTargetEnd(null);
      setIsRunning(false);
      return;
    }

    if ("Notification" in window && Notification.permission === "default") {
      void Notification.requestPermission();
    }
    setTargetEnd(Date.now() + secondsLeft * 1000);
    setIsRunning(true);
  }, [isRunning, secondsLeft, targetEnd]);

  useImperativeHandle(ref, () => ({ toggle: startOrPause }), [startOrPause]);

  function switchMode(nextMode) {
    if (isRunning) return;
    setMode(nextMode);
    setTargetEnd(null);
    setSecondsLeft(nextMode === "focus" ? focusLength * 60 : breakLength * 60);
  }

  function resetTimer() {
    setIsRunning(false);
    setTargetEnd(null);
    setSecondsLeft(mode === "focus" ? focusLength * 60 : breakLength * 60);
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const presets = mode === "focus" ? FOCUS_PRESETS : BREAK_PRESETS;

  return (
    <section className={`feature-section pomodoro-section ${isRunning ? "pomodoro-section-running" : ""} ${compact ? "pomodoro-section-dashboard" : ""}`}>
      <div className="pomodoro-header-row">
        <h2 className="section-title">{mode === "focus" ? "🎯 Focus Sprint" : "☕ Chill & Rest"}</h2>
        <button className="settings-toggle-btn" onClick={() => setShowSettings((open) => !open)} aria-label="Timer settings">
          ⚙
        </button>
      </div>

      {activeFocusTask && mode === "focus" && (
        <div className="active-goal"><span>🎯 {activeFocusTask.title}</span></div>
      )}

      <div className="pomodoro-wrapper">
        {!isRunning && (
          <div className="timer-controls">
            <div className="pomo-mode-selector" aria-label="Timer mode">
              <button className={`pomo-mode-btn ${mode === "focus" ? "active" : ""}`} onClick={() => switchMode("focus")}>Focus</button>
              <button className={`pomo-mode-btn ${mode === "break" ? "active" : ""}`} onClick={() => switchMode("break")}>Break</button>
            </div>
            <div className="duration-pills" aria-label={`${mode} duration`}>
              {presets.map((preset) => (
                <button
                  key={preset}
                  className={`duration-pill ${((mode === "focus" ? focusLength : breakLength) === preset) ? "active" : ""}`}
                  onClick={() => chooseDuration(preset)}
                >
                  {preset}m
                </button>
              ))}
            </div>
          </div>
        )}
        <div className={`pomodoro-timer ${mode === "break" ? "timer-break" : ""}`}>{formattedTime}</div>
        {isRunning && activeFocusTask && <p className="running-task-label">{activeFocusTask.title}</p>}
        <div className="pomodoro-actions">
          <button className={`button btn-timer ${isRunning ? "btn-pause" : "btn-start"}`} onClick={startOrPause}>
            {isRunning ? "Pause" : mode === "focus" ? "Start Focus" : "Start Break"}
          </button>
          <button className="button btn-timer btn-reset" onClick={resetTimer}>Reset</button>
        </div>

        {showSettings && !isRunning && (
          <div className="timer-settings-card timer-settings-drawer">
            <h4>Fine-tune timer</h4>
            <div className="setting-control-row">
              <label>Focus length</label>
              <div className="adjuster-buttons">
                <button onClick={() => {
                  const next = Math.max(5, focusLength - 5);
                  setFocusLength(next);
                  if (mode === "focus") setSecondsLeft(next * 60);
                }}>-5</button>
                <span>{focusLength}m</span>
                <button onClick={() => {
                  const next = Math.min(90, focusLength + 5);
                  setFocusLength(next);
                  if (mode === "focus") setSecondsLeft(next * 60);
                }}>+5</button>
              </div>
            </div>
            <div className="setting-control-row">
              <label>Break length</label>
              <div className="adjuster-buttons">
                <button onClick={() => {
                  const next = Math.max(1, breakLength - 1);
                  setBreakLength(next);
                  if (mode === "break") setSecondsLeft(next * 60);
                }}>-1</button>
                <span>{breakLength}m</span>
                <button onClick={() => {
                  const next = Math.min(30, breakLength + 1);
                  setBreakLength(next);
                  if (mode === "break") setSecondsLeft(next * 60);
                }}>+1</button>
              </div>
            </div>
          </div>
        )}
      </div>
      {toast && <div className="timer-toast" role="status">{toast}</div>}
    </section>
  );
});

export default PomodoroView;
