import { useId } from "react";
import { SOUND_PRESETS, useAudioContext } from "../context/AudioContext";

export default function AudioControls({ variant = "strip" }) {
  const volumeId = useId();
  const lowpassId = useId();
  const {
    activePreset,
    volume,
    lowpassHz,
    isPlaying,
    audioError,
    selectPreset,
    setVolume,
    setLowpassHz,
    stop,
  } = useAudioContext();

  return (
    <section className={`audio-controls audio-controls-${variant}`} aria-label="Background audio">
      <div className="audio-controls-heading">
        <strong>Background sound</strong>
        <span role="status">{isPlaying && activePreset ? `Playing ${SOUND_PRESETS[activePreset].label}` : "Stopped"}</span>
      </div>
      <div className="audio-presets" role="group" aria-label="Sound presets">
        {Object.entries(SOUND_PRESETS).map(([id, preset]) => (
          <button
            className={`audio-preset-button${activePreset === id ? " active" : ""}`}
            type="button"
            key={id}
            aria-pressed={activePreset === id}
            onClick={() => { void selectPreset(id); }}
          >
            {preset.label}
          </button>
        ))}
      </div>
      <label className="audio-slider" htmlFor={volumeId}>
        <span>Volume</span>
        <input
          id={volumeId}
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => setVolume(event.target.value)}
        />
        <span>{Math.round(volume * 100)}%</span>
      </label>
      <details className="audio-settings-drawer">
        <summary>Audio settings</summary>
        <label className="audio-slider" htmlFor={lowpassId}>
          <span>Low-pass filter</span>
          <input
            id={lowpassId}
            type="range"
            min="100"
            max="20000"
            step="100"
            value={lowpassHz}
            onChange={(event) => setLowpassHz(event.target.value)}
          />
          <span>{lowpassHz} Hz</span>
        </label>
      </details>
      <button className="audio-stop-button" type="button" onClick={stop} disabled={!isPlaying}>Stop</button>
      {audioError && <p className="audio-error" role="alert">{audioError}</p>}
    </section>
  );
}
