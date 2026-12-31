import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import CustomSelect from "./CustomSelect";
import AudioControls from "./components/AudioControls";
import { useAudioContext } from "./context/AudioContext";
import { logSession } from "./api/client";

const TIMER_KEY = "focuskeeper_timer";
const FOCUS_KEY = "focuskeeper_focus_minutes";
const BREAK_KEY = "focuskeeper_break_minutes";
const focusPresets = [25, 45, 60];

function storedMinutes(key, fallback, minimum, maximum) {
  const value = Number(localStorage.getItem(key));
  return Number.isInteger(value) && value >= minimum && value <= maximum ? value : fallback;
}

function readTimer(focusMinutes) {
  try {
    const saved = JSON.parse(localStorage.getItem(TIMER_KEY) || "null");
    if (!saved || (saved.mode !== "focus" && saved.mode !== "break")) {
      return { mode: "focus", secondsLeft: focusMinutes * 60, isRunning: false, targetEnd: null };
    }
    const remaining = saved.isRunning && Number.isFinite(saved.targetEnd)
      ? Math.max(0, Math.ceil((saved.targetEnd - Date.now()) / 1000))
      : Number(saved.secondsLeft);
    return {
      mode: saved.mode,
      secondsLeft: Number.isFinite(remaining) && remaining >= 0 ? remaining : focusMinutes * 60,
      isRunning: Boolean(saved.isRunning && Number.isFinite(saved.targetEnd)),
      targetEnd: Number.isFinite(saved.targetEnd) ? saved.targetEnd : null,
    };
  } catch {
    return { mode: "focus", secondsLeft: focusMinutes * 60, isRunning: false, targetEnd: null };
  }
}

function chime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.07, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.4);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.4);
    oscillator.addEventListener("ended", () => { void context.close(); }, { once: true });
  } catch (error) {
    console.warn("Audio notification is unavailable.", error);
  }
}

export default function PomodoroView({ activeFocusTask, onSessionComplete, isPomodoroRoute, onRunningChange }) {
  const { activePreset, isPlaying: isAudioPlaying, resumeAudio, selectPreset } = useAudioContext();
  const [focusLength, setFocusLength] = useState(() => storedMinutes(FOCUS_KEY, 25, 5, 90));
  const [breakLength, setBreakLength] = useState(() => storedMinutes(BREAK_KEY, 5, 1, 30));
  const [initialTimer] = useState(() => readTimer(storedMinutes(FOCUS_KEY, 25, 5, 90)));
  const [mode, setMode] = useState(initialTimer.mode);
  const [secondsLeft, setSecondsLeft] = useState(initialTimer.secondsLeft);
  const [isRunning, setIsRunning] = useState(initialTimer.isRunning);
  const [targetEnd, setTargetEnd] = useState(initialTimer.targetEnd);
  const [showSettings, setShowSettings] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notice, setNotice] = useState("");
  const completionKey = useRef(null);

  useEffect(() => {
    localStorage.setItem(FOCUS_KEY, String(focusLength));
    localStorage.setItem(BREAK_KEY, String(breakLength));
  }, [focusLength, breakLength]);

  useEffect(() => {
    localStorage.setItem(TIMER_KEY, JSON.stringify({ mode, secondsLeft, isRunning, targetEnd }));
  }, [isRunning, mode, secondsLeft, targetEnd]);

  useEffect(() => {
    onRunningChange(isRunning);
  }, [isRunning, onRunningChange]);

  useEffect(() => {
    if (!isRunning || !targetEnd) return undefined;
    const updateCountdown = () => setSecondsLeft(Math.max(0, Math.ceil((targetEnd - Date.now()) / 1000)));
    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, targetEnd]);

  const finishSprint = useCallback(async () => {
    if (mode === "focus") {
      try {
        await logSession({
          duration_minutes: focusLength,
          mode: "pomodoro",
          completed: true,
          todo_id: activeFocusTask?.id ?? null,
        });
        if (activeFocusTask) onSessionComplete(activeFocusTask.id);
        setNotice("Focus sprint complete. Your session has been logged.");
      } catch (error) {
        setNotice(`Sprint complete, but logging failed: ${error.message}`);
      }
    } else {
      setNotice("Break complete. Ready for another focus sprint?");
    }
  }, [activeFocusTask, focusLength, mode, onSessionComplete]);

  useEffect(() => {
    if (!isRunning || secondsLeft > 0 || completionKey.current === targetEnd) return undefined;
    const completedTarget = targetEnd;
    const timeout = window.setTimeout(() => {
      if (completionKey.current === completedTarget) return;
      completionKey.current = completedTarget;
      setIsRunning(false);
      setTargetEnd(null);
      if (soundEnabled) chime();
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(mode === "focus" ? "Focus sprint complete" : "Break complete", {
          body: mode === "focus" ? "Your focus session is complete." : "Ready to focus again?",
        });
      }
      if (mode === "focus") {
        setNotice("Focus sprint complete. Logging your session…");
        void finishSprint();
        setMode("break");
        setSecondsLeft(breakLength * 60);
      } else {
        setMode("focus");
        setSecondsLeft(focusLength * 60);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [breakLength, finishSprint, focusLength, isRunning, mode, secondsLeft, soundEnabled, targetEnd]);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(""), 8000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function chooseFocusPreset(minutes) {
    if (isRunning || mode !== "focus") return;
    setFocusLength(minutes);
    setSecondsLeft(minutes * 60);
    setTargetEnd(null);
  }

  function switchMode(nextMode) {
    if (isRunning) return;
    setMode(nextMode);
    setTargetEnd(null);
    setSecondsLeft((nextMode === "focus" ? focusLength : breakLength) * 60);
  }

  function reset() {
    setIsRunning(false);
    setTargetEnd(null);
    setSecondsLeft((mode === "focus" ? focusLength : breakLength) * 60);
    completionKey.current = null;
    setNotice("");
  }

  const startOrPause = useCallback(async () => {
    if (isRunning) {
      setSecondsLeft(Math.max(0, Math.ceil(((targetEnd || Date.now()) - Date.now()) / 1000)));
      setIsRunning(false);
      setTargetEnd(null);
      return;
    }
    if (mode === "focus") {
      if (activePreset && !isAudioPlaying) void selectPreset(activePreset);
      else void resumeAudio();
    }
    if ("Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch (error) {
        console.warn("Notification permission could not be requested.", error);
      }
    }
    completionKey.current = null;
    setTargetEnd(Date.now() + secondsLeft * 1000);
    setIsRunning(true);
  }, [activePreset, isAudioPlaying, isRunning, mode, resumeAudio, secondsLeft, selectPreset, targetEnd]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  if (!isPomodoroRoute && !isRunning) {
    return notice ? <div className="timer-global-notice" role="status">{notice}</div> : null;
  }
  if (isRunning) {
    return (
      <section className="focus-sprint-strip" aria-label={`${mode === "focus" ? "Focus sprint" : "Break"} in progress`}>
        <span className="focus-sprint-indicator" aria-hidden="true" />
        <strong className="focus-sprint-title">{mode === "focus" ? "Focus Sprint" : "Break"}</strong>
        <strong className="focus-sprint-countdown" role="timer" aria-live="off">{formattedTime}</strong>
        <span className="focus-sprint-task" title={activeFocusTask?.title || "No task pinned"}>
          {activeFocusTask?.title || "No task pinned"}
        </span>
        <div className="focus-sprint-actions">
          <button className="button button-secondary button-small" type="button" onClick={() => void startOrPause()}>Pause</button>
          <button className="button button-secondary button-small" type="button" onClick={reset}>Reset</button>
          <Link className="button button-primary button-small" to="/pomodoro">Focus page</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="timer-workspace" aria-label="Focus timer">
      <div className="timer-panel surface-card">
        <div className="timer-panel-heading">
          <div><p className="eyebrow">{mode === "focus" ? "Deep work" : "Recovery"}</p><h1>{mode === "focus" ? "Focus Sprint" : "Rest & Reset"}</h1></div>
          <button className="icon-button" type="button" onClick={() => setShowSettings((open) => !open)} aria-label="Timer settings" title="Timer settings">⚙</button>
        </div>
        {activeFocusTask && mode === "focus" && <div className="timer-task-pin"><span aria-hidden="true">◆</span><span>{activeFocusTask.title}</span></div>}
        {!isRunning && (
          <>
            <div className="timer-mode-switch" role="group" aria-label="Timer mode">
              <button type="button" className={mode === "focus" ? "active" : ""} onClick={() => switchMode("focus")}>Focus</button>
              <button type="button" className={mode === "break" ? "active" : ""} onClick={() => switchMode("break")}>Break</button>
            </div>
            {mode === "focus" ? (
              <div className="timer-presets" aria-label="Focus length presets">
                {focusPresets.map((preset) => (
                  <button type="button" className={focusLength === preset ? "active" : ""} key={preset} onClick={() => chooseFocusPreset(preset)}>{preset}m</button>
                ))}
              </div>
            ) : (
              <div className="break-length-picker">
                <span>Break length</span>
                <CustomSelect value={breakLength} onChange={(value) => { setBreakLength(value); setSecondsLeft(value * 60); }} options={[5, 10, 15].map((value) => ({ value, label: `${value} minutes` }))} aria-label="Break length" />
              </div>
            )}
          </>
        )}
        <div className={`timer-readout${isRunning ? " timer-readout-compact" : ""}`} role="timer" aria-live="off">{formattedTime}</div>
        {isRunning && <p className="timer-running-caption">Sprint in progress{activeFocusTask ? ` · ${activeFocusTask.title}` : ""}</p>}
        <div className="timer-actions">
          <button className="button button-primary timer-start-button" type="button" onClick={() => void startOrPause()}>
            {isRunning ? "Pause" : mode === "focus" ? "Start Focus" : "Start Break"}
          </button>
          <button className="button button-secondary" type="button" onClick={reset}>Reset</button>
        </div>
        <label className="sound-setting"><input type="checkbox" checked={soundEnabled} onChange={(event) => setSoundEnabled(event.target.checked)} /> Play a completion chime</label>
        {showSettings && !isRunning && (
          <div className="timer-settings">
            <h2>Background sound</h2>
            <AudioControls variant="panel" />
            <h2>Custom timer lengths</h2>
            <label className="form-label">Focus minutes
              <input className="form-control" type="number" min="5" max="90" value={focusLength} onChange={(event) => {
                const value = Math.max(5, Math.min(90, Number(event.target.value) || 5));
                setFocusLength(value);
                if (mode === "focus") setSecondsLeft(value * 60);
              }} />
            </label>
            <label className="form-label">Break minutes
              <input className="form-control" type="number" min="1" max="30" value={breakLength} onChange={(event) => {
                const value = Math.max(1, Math.min(30, Number(event.target.value) || 1));
                setBreakLength(value);
                if (mode === "break") setSecondsLeft(value * 60);
              }} />
            </label>
          </div>
        )}
        {notice && <p className="timer-notice" role="status">{notice}</p>}
      </div>
    </section>
  );
}
