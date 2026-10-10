import React, { useState, useEffect } from "react";

function PomodoroView() {
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let timer = null;
    if (isRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0) {
      setIsRunning(false);
      alert("Pomodoro complete! Take a 5-minute break.");
    }
    return () => clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(25 * 60);
  }

  return (
    <section className="feature-section">
      <h2 className="section-title">Focus Sprint</h2>
      <div className="pomodoro-wrapper">
        <div className="pomodoro-timer">{formattedTime}</div>
        <div className="pomodoro-actions">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`btn-timer ${isRunning ? "btn-pause" : "btn-start"}`}
          >
            {isRunning ? "Pause" : "Start Focus"}
          </button>
          <button onClick={handleReset} className="btn-timer btn-reset">
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}

export default PomodoroView;